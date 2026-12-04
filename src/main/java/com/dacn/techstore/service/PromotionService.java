package com.dacn.techstore.service;

import com.dacn.techstore.model.Promotion;
import com.dacn.techstore.repository.DataStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.text.NumberFormat;
import java.util.*;

@Service
public class PromotionService {

    @Autowired
    private DataStore dataStore;

    private String fmtMoney(double amount) {
        NumberFormat nf = NumberFormat.getInstance(Locale.forLanguageTag("vi-VN"));
        return nf.format(Math.round(amount)) + "đ";
    }

    public List<Promotion> getAllActivePromotions() {
        List<Promotion> list = new ArrayList<>();
        for (Promotion p : dataStore.getPromotions().values()) {
            if (p.isActive()) list.add(p);
        }
        return list;
    }

    public List<Promotion> getAllPromotionsAdmin() {
        return new ArrayList<>(dataStore.getPromotions().values());
    }

    public Map<String, Object> saveOrUpdatePromotion(Promotion req) {
        if (req == null || req.getCode() == null || req.getCode().trim().isEmpty()) {
            return Map.of("success", false, "message", "Mã voucher không được để trống!");
        }
        String code = req.getCode().trim().toUpperCase(Locale.ROOT).replaceAll("[^A-Z0-9_\\-]", "");
        if (code.isEmpty()) {
            return Map.of("success", false, "message", "Mã voucher chỉ gồm chữ cái và số!");
        }
        Promotion existing = dataStore.getPromotions().get(code);
        Promotion p = new Promotion(
                existing != null ? existing.getId() : ("PRM-" + (System.currentTimeMillis() % 100000)),
                code,
                (req.getTitle() != null && !req.getTitle().trim().isEmpty()) ? req.getTitle().trim() : ("Ưu đãi mã " + code),
                (req.getDescription() != null && !req.getDescription().trim().isEmpty()) ? req.getDescription().trim() : "Mã ưu đãi áp dụng toàn hệ thống TechStore",
                Math.max(1, Math.min(100, req.getDiscountPercent() > 0 ? req.getDiscountPercent() : 10)),
                Math.max(10000, req.getMaxDiscountAmount() > 0 ? req.getMaxDiscountAmount() : 500000),
                Math.max(0, req.getMinOrderAmount()),
                (req.getValidUntil() != null && !req.getValidUntil().trim().isEmpty()) ? req.getValidUntil().trim() : "31/12/2026",
                req.isActive(),
                (req.getBannerUrl() != null && !req.getBannerUrl().trim().isEmpty()) ? req.getBannerUrl().trim() : "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=600"
        );
        dataStore.getPromotions().put(code, p);
        return Map.of(
                "success", true,
                "message", (existing != null ? "Đã cập nhật" : "Đã tạo mới") + " mã khuyến mãi [" + code + "] thành công!",
                "promotion", p
        );
    }

    public Map<String, Object> deletePromotion(String rawCode) {
        if (rawCode == null) return Map.of("success", false, "message", "Mã voucher không hợp lệ!");
        String code = rawCode.trim().toUpperCase(Locale.ROOT);
        Promotion removed = dataStore.getPromotions().remove(code);
        if (removed == null) {
            return Map.of("success", false, "message", "Không tìm thấy mã voucher [" + code + "]!");
        }
        return Map.of("success", true, "message", "Đã xóa mã voucher [" + code + "] khỏi hệ thống!");
    }

    public Map<String, Object> applyVoucher(String code, double subtotal) {
        return applyVoucher(code, subtotal, null);
    }

    public Map<String, Object> applyVoucher(String code, double subtotal, String paymentMethod) {
        Map<String, Object> res = new LinkedHashMap<>();
        if (code == null || code.trim().isEmpty()) {
            res.put("valid", false);
            res.put("message", "Vui lòng nhập mã ưu đãi!");
            return res;
        }

        String cleanCode = code.trim().toUpperCase(Locale.ROOT);
        Promotion p = dataStore.getPromotions().get(cleanCode);
        if (p == null || !p.isActive()) {
            res.put("valid", false);
            res.put("message", "Mã giảm giá [" + cleanCode + "] không tồn tại hoặc đã tạm ngưng!");
            return res;
        }

        // Real-world payment-method constraint for gateway-sponsored vouchers
        String requiredPayment = null;
        if (cleanCode.startsWith("VNPAY")) requiredPayment = "VNPAY";
        else if (cleanCode.startsWith("MOMO")) requiredPayment = "MOMO";

        if (requiredPayment != null && paymentMethod != null && !paymentMethod.trim().isEmpty()
                && !requiredPayment.equalsIgnoreCase(paymentMethod.trim())) {
            res.put("valid", false);
            res.put("requiredPaymentMethod", requiredPayment);
            res.put("message", "Mã [" + p.getCode() + "] chỉ áp dụng khi chọn phương thức thanh toán "
                    + ("VNPAY".equals(requiredPayment) ? "Cổng VNPAY-QR" : "Ví Điện Tử MoMo") + "!");
            return res;
        }

        if (subtotal < p.getMinOrderAmount()) {
            double missing = p.getMinOrderAmount() - subtotal;
            res.put("valid", false);
            res.put("minOrderAmount", p.getMinOrderAmount());
            res.put("message", "Đơn hàng tối thiểu từ " + fmtMoney(p.getMinOrderAmount())
                    + " để áp dụng mã " + p.getCode() + " (cần mua thêm " + fmtMoney(missing) + ")!");
            return res;
        }

        double discount = Math.round((subtotal * p.getDiscountPercent()) / 100.0);
        if (discount > p.getMaxDiscountAmount()) {
            discount = p.getMaxDiscountAmount();
        }

        res.put("valid", true);
        res.put("code", p.getCode());
        res.put("voucherCode", p.getCode());
        res.put("requiredPaymentMethod", requiredPayment);
        res.put("discountPercent", p.getDiscountPercent());
        res.put("maxDiscountAmount", p.getMaxDiscountAmount());
        res.put("minOrderAmount", p.getMinOrderAmount());
        res.put("discountAmount", discount);
        res.put("message", "Áp dụng mã [" + p.getCode() + "] thành công! Giảm ngay " + fmtMoney(discount) + ".");
        return res;
    }
}
