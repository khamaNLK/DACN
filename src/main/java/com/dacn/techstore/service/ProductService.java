package com.dacn.techstore.service;

import com.dacn.techstore.model.CartItem;
import com.dacn.techstore.model.Order;
import com.dacn.techstore.model.Product;
import com.dacn.techstore.model.Review;
import com.dacn.techstore.repository.DataStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ProductService {

    @Autowired
    private DataStore dataStore;

    public List<Product> getProducts(String category, String brand, Double minPrice, Double maxPrice, String query, Boolean isClearance) {
        return dataStore.getProducts().values().stream()
                .filter(p -> {
                    if (category != null && !category.isEmpty() && !category.equalsIgnoreCase("ALL")) {
                        if (!p.getCategory().equalsIgnoreCase(category)) return false;
                    }
                    if (brand != null && !brand.isEmpty() && !brand.equalsIgnoreCase("ALL")) {
                        if (!p.getBrand().equalsIgnoreCase(brand)) return false;
                    }
                    if (minPrice != null && p.getPrice() < minPrice) return false;
                    if (maxPrice != null && maxPrice > 0 && p.getPrice() > maxPrice) return false;
                    if (isClearance != null && p.isClearance() != isClearance) return false;
                    if (query != null && !query.trim().isEmpty()) {
                        String q = query.toLowerCase(Locale.ROOT).trim();
                        boolean matches = p.getName().toLowerCase(Locale.ROOT).contains(q)
                                || p.getBrand().toLowerCase(Locale.ROOT).contains(q)
                                || p.getCategory().toLowerCase(Locale.ROOT).contains(q)
                                || p.getDescription().toLowerCase(Locale.ROOT).contains(q);
                        if (!matches) return false;
                    }
                    return true;
                })
                .collect(Collectors.toList());
    }

    public Product getProductById(String id) {
        return dataStore.getProducts().get(id);
    }

    public List<Product> getClearanceProducts() {
        return dataStore.getProducts().values().stream()
                .filter(Product::isClearance)
                .collect(Collectors.toList());
    }

    public List<Product> getComponentsByCategory(String category) {
        return dataStore.getProducts().values().stream()
                .filter(p -> p.getCategory().equalsIgnoreCase(category))
                .collect(Collectors.toList());
    }

    public Product saveOrUpdateProduct(Product product) {
        if (product.getPrice() <= 0) {
            throw new IllegalArgumentException("Giá bán sản phẩm phải lớn hơn 0 VNĐ!");
        }
        if (product.getTotalStock() < 0) {
            throw new IllegalArgumentException("Số lượng tồn kho không được âm!");
        }
        // Upsert by existing id OR matching SKU code (prevent duplicate SKUs)
        Product existing = null;
        if (product.getId() != null && !product.getId().isEmpty()) {
            existing = dataStore.getProducts().get(product.getId());
        }
        if (existing == null && product.getCode() != null && !product.getCode().trim().isEmpty()) {
            for (Product cand : dataStore.getProducts().values()) {
                if (product.getCode().trim().equalsIgnoreCase(cand.getCode())) {
                    existing = cand;
                    product.setId(cand.getId());
                    break;
                }
            }
        }
        if (product.getId() == null || product.getId().isEmpty()) {
            product.setId("PRD-" + System.currentTimeMillis());
        }
        if (product.getWarehouseStock() == null || product.getWarehouseStock().isEmpty()) {
            int safeTot = Math.max(0, product.getTotalStock());
            Map<String, Integer> stockMap = new LinkedHashMap<>();
            if (safeTot == 0) {
                stockMap.put("WH-HN", 0); stockMap.put("WH-HP", 0); stockMap.put("WH-DN", 0); stockMap.put("WH-HCM", 0); stockMap.put("WH-CT", 0);
            } else {
                int hcm = (int) Math.round(safeTot * 0.30);
                int hn = (int) Math.round(safeTot * 0.25);
                int dn = (int) Math.round(safeTot * 0.18);
                int hp = (int) Math.round(safeTot * 0.14);
                int ct = Math.max(0, safeTot - hcm - hn - dn - hp);
                hcm = Math.max(0, hcm + (safeTot - (hcm + hn + dn + hp + ct)));
                stockMap.put("WH-HN", hn); stockMap.put("WH-HP", hp); stockMap.put("WH-DN", dn); stockMap.put("WH-HCM", hcm); stockMap.put("WH-CT", ct);
            }
            product.setWarehouseStock(stockMap);
            product.setTotalStock(stockMap.values().stream().mapToInt(Integer::intValue).sum());
        } else {
            product.setTotalStock(product.getWarehouseStock().values().stream().mapToInt(Integer::intValue).sum());
        }
        if (product.getOriginalPrice() > product.getPrice() && product.getOriginalPrice() > 0) {
            product.setDiscountPercent((int) Math.round((product.getOriginalPrice() - product.getPrice()) / product.getOriginalPrice() * 100));
        }
        if (product.getRating() <= 0) product.setRating(existing != null ? existing.getRating() : 5.0);
        if (existing != null) {
            product.setVersion(existing.getVersion() + 1);
            if (product.getReviewsCount() <= 0) product.setReviewsCount(existing.getReviewsCount());
        }
        dataStore.getProducts().put(product.getId(), product);
        return product;
    }

    public boolean deleteProduct(String id) {
        return dataStore.getProducts().remove(id) != null;
    }

    public List<Review> getReviewsByProductId(String productId) {
        return dataStore.getProductReviews().getOrDefault(productId, new ArrayList<>());
    }

    public boolean hasUserReviewedProduct(String productId, String userId, String username) {
        List<Review> list = dataStore.getProductReviews().get(productId);
        if (list == null) return false;
        for (Review r : list) {
            if (userId != null && !userId.isEmpty() && userId.equalsIgnoreCase(r.getUserId())) {
                return true;
            }
            if (username != null && !username.isEmpty() && username.equalsIgnoreCase(r.getUsername())) {
                return true;
            }
        }
        return false;
    }

    public Map<String, Object> submitReview(String productId, String userId, String username, String userFullName, int rating, String comment) {
        Map<String, Object> res = new HashMap<>();
        Product p = dataStore.getProducts().get(productId);
        if (p == null) {
            res.put("success", false);
            res.put("message", "Không tìm thấy sản phẩm cần đánh giá!");
            return res;
        }

        if (userId == null || userId.trim().isEmpty()) {
            res.put("success", false);
            res.put("requireAuth", true);
            res.put("message", "Vui lòng đăng nhập tài khoản để gửi đánh giá sản phẩm!");
            return res;
        }

        // Strict check: 1 review per user per product
        if (hasUserReviewedProduct(productId, userId, username)) {
            res.put("success", false);
            res.put("alreadyReviewed", true);
            res.put("message", "Mỗi tài khoản khách hàng chỉ được đánh giá 1 lần duy nhất cho mỗi sản phẩm! Bạn đã gửi đánh giá cho sản phẩm này trước đó.");
            return res;
        }

        if (comment == null || comment.trim().length() < 5) {
            res.put("success", false);
            res.put("message", "Vui lòng nhập nội dung nhận xét tối thiểu 5 ký tự.");
            return res;
        }

        int cleanRating = Math.max(1, Math.min(5, rating));

        // Check if user has purchased this product in any order
        boolean verified = false;
        for (Order ord : dataStore.getOrders().values()) {
            if (userId.equalsIgnoreCase(ord.getUserId()) && !"DA_HUY".equalsIgnoreCase(ord.getOrderStatus())) {
                for (CartItem item : ord.getItems()) {
                    if (productId.equalsIgnoreCase(item.getProductId())) {
                        verified = true;
                        break;
                    }
                }
            }
        }

        List<Review> revs = dataStore.getProductReviews().computeIfAbsent(productId, k -> new ArrayList<>());
        Review newRev = new Review(
                "REV-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(),
                productId,
                userId,
                username != null ? username : userId,
                (userFullName != null && !userFullName.isEmpty()) ? userFullName : "Khách hàng TechStore",
                cleanRating,
                comment.trim(),
                verified,
                LocalDateTime.now().format(DateTimeFormatter.ofPattern("HH:mm dd/MM/yyyy"))
        );
        revs.add(0, newRev);

        // Recalculate product rating and reviews count
        int oldCount = p.getReviewsCount();
        double oldTotalScore = p.getRating() * oldCount;
        int newCount = oldCount + 1;
        double newAvg = Math.round(((oldTotalScore + cleanRating) / newCount) * 10.0) / 10.0;
        p.setRating(Math.min(5.0, newAvg));
        p.setReviewsCount(newCount);

        res.put("success", true);
        res.put("review", newRev);
        res.put("rating", p.getRating());
        res.put("reviewsCount", p.getReviewsCount());
        res.put("reviews", revs);
        res.put("message", "Cảm ơn bạn đã đánh giá sản phẩm! Đánh giá của bạn đã được ghi nhận.");
        return res;
    }
}
