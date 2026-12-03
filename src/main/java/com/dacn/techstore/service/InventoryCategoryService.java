package com.dacn.techstore.service;

import com.dacn.techstore.model.Category;
import com.dacn.techstore.model.Product;
import com.dacn.techstore.model.StockMovement;
import com.dacn.techstore.model.Warehouse;
import com.dacn.techstore.repository.DataStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class InventoryCategoryService {

    public static final List<String> WAREHOUSE_CODES = Arrays.asList("WH-HN", "WH-HP", "WH-DN", "WH-HCM", "WH-CT");
    private static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

    @Autowired
    private DataStore dataStore;

    @Autowired(required = false)
    private DatabasePersistenceService databasePersistenceService;

    private String nowStr() {
        return LocalDateTime.now().format(FMT);
    }

    private String normalizeCode(String raw) {
        if (raw == null) return "";
        return raw.trim().toUpperCase(Locale.ROOT)
                .replaceAll("[^A-Z0-9_\\-]", "_")
                .replaceAll("_+", "_")
                .replaceAll("^_|_$", "");
    }

    private String csvCell(Object val) {
        if (val == null) return "";
        String s = String.valueOf(val).replace("\r", " ").replace("\n", " ");
        if (s.contains(",") || s.contains("\"") || s.contains(";")) {
            return "\"" + s.replace("\"", "\"\"") + "\"";
        }
        return s;
    }

    private String pickStr(Map<String, Object> row, String... keys) {
        if (row == null) return "";
        for (String k : keys) {
            for (Map.Entry<String, Object> e : row.entrySet()) {
                if (e.getKey() != null && e.getKey().trim().equalsIgnoreCase(k) && e.getValue() != null) {
                    String s = String.valueOf(e.getValue()).trim();
                    if (!s.isEmpty()) return s;
                }
            }
        }
        return "";
    }

    private double pickDouble(Map<String, Object> row, double defVal, String... keys) {
        String s = pickStr(row, keys);
        if (s.isEmpty()) return defVal;
        try {
            String cleaned = s.replaceAll("[^0-9.\\-]", "");
            return cleaned.isEmpty() ? defVal : Double.parseDouble(cleaned);
        } catch (Exception e) {
            return defVal;
        }
    }

    private int pickInt(Map<String, Object> row, int defVal, String... keys) {
        return (int) Math.round(pickDouble(row, defVal, keys));
    }

    private Map<String, Integer> distributeStockEvenly(int total) {
        int safeTotal = Math.max(0, total);
        Map<String, Integer> map = new LinkedHashMap<>();
        if (safeTotal == 0) {
            for (String wh : WAREHOUSE_CODES) map.put(wh, 0);
            return map;
        }
        // Proportional distribution across 5 regional hubs (HCM 30%, HN 25%, DN 18%, HP 14%, CT 13%)
        int hcm = (int) Math.round(safeTotal * 0.30);
        int hn = (int) Math.round(safeTotal * 0.25);
        int dn = (int) Math.round(safeTotal * 0.18);
        int hp = (int) Math.round(safeTotal * 0.14);
        int ct = Math.max(0, safeTotal - hcm - hn - dn - hp);
        int diff = safeTotal - (hcm + hn + dn + hp + ct);
        hcm = Math.max(0, hcm + diff);

        map.put("WH-HN", hn);
        map.put("WH-HP", hp);
        map.put("WH-DN", dn);
        map.put("WH-HCM", hcm);
        map.put("WH-CT", ct);
        return map;
    }

    private void ensureAllWarehousesPresent(Product p) {
        if (p.getWarehouseStock() == null) {
            p.setWarehouseStock(new LinkedHashMap<>());
        }
        for (String wh : WAREHOUSE_CODES) {
            p.getWarehouseStock().putIfAbsent(wh, 0);
        }
    }

    private void syncAsync() {
        if (databasePersistenceService != null) {
            new Thread(() -> {
                try {
                    databasePersistenceService.syncAllProductsToDatabases();
                } catch (Exception ignored) {}
            }).start();
        }
    }

    // ==================== 1. CATEGORIES CRUD & IMPORT/EXPORT ====================

    public List<Map<String, Object>> getAllCategoriesWithStats() {
        Map<String, Integer> countMap = new HashMap<>();
        Map<String, Integer> stockMap = new HashMap<>();
        Map<String, Double> valueMap = new HashMap<>();

        for (Product p : dataStore.getProducts().values()) {
            String cat = p.getCategory() != null ? p.getCategory().toUpperCase(Locale.ROOT) : "OTHER";
            countMap.merge(cat, 1, Integer::sum);
            stockMap.merge(cat, p.getTotalStock(), Integer::sum);
            valueMap.merge(cat, p.getPrice() * p.getTotalStock(), Double::sum);
        }

        List<Category> sorted = new ArrayList<>(dataStore.getCategories().values());
        sorted.sort(Comparator.comparingInt(Category::getDisplayOrder).thenComparing(Category::getCode));

        List<Map<String, Object>> out = new ArrayList<>();
        for (Category c : sorted) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", c.getId());
            m.put("code", c.getCode());
            m.put("name", c.getName());
            m.put("description", c.getDescription());
            m.put("iconClass", c.getIconClass());
            m.put("displayOrder", c.getDisplayOrder());
            m.put("active", c.isActive());
            m.put("createdAt", c.getCreatedAt());
            m.put("productCount", countMap.getOrDefault(c.getCode(), 0));
            m.put("totalStock", stockMap.getOrDefault(c.getCode(), 0));
            m.put("totalInventoryValue", valueMap.getOrDefault(c.getCode(), 0.0));
            out.add(m);
        }
        return out;
    }

    public Map<String, Object> saveOrUpdateCategory(Category req) {
        String code = normalizeCode(req.getCode() != null ? req.getCode() : req.getId());
        if (code.isEmpty() || req.getName() == null || req.getName().trim().isEmpty()) {
            return Map.of("success", false, "message", "Mã danh mục (CategoryId) và Tên danh mục không được để trống!");
        }
        boolean existed = dataStore.getCategories().containsKey(code);
        Category existing = dataStore.getCategories().get(code);
        int order = req.getDisplayOrder() > 0 ? req.getDisplayOrder()
                : (existing != null ? existing.getDisplayOrder() : dataStore.getCategories().size() + 1);
        String icon = (req.getIconClass() != null && !req.getIconClass().trim().isEmpty())
                ? req.getIconClass().trim() : (existing != null ? existing.getIconClass() : "fa-tags");
        String desc = (req.getDescription() != null && !req.getDescription().trim().isEmpty())
                ? req.getDescription().trim() : "Danh mục thiết bị công nghệ TechStore";

        Category cat = new Category(code, req.getName().trim(), desc, icon, order,
                existing != null ? existing.getCreatedAt() : nowStr());
        cat.setActive(true);
        dataStore.getCategories().put(code, cat);

        return Map.of(
                "success", true,
                "action", existed ? "UPDATED" : "CREATED",
                "message", existed
                        ? "Đã cập nhật danh mục [" + code + "] trong dbo.Categories!"
                        : "Đã thêm danh mục mới [" + code + " - " + cat.getName() + "] vào dbo.Categories!",
                "category", cat
        );
    }

    public Map<String, Object> deleteCategory(String rawCode) {
        String code = normalizeCode(rawCode);
        if (!dataStore.getCategories().containsKey(code)) {
            return Map.of("success", false, "message", "Không tìm thấy danh mục [" + code + "]!");
        }
        long usedBy = dataStore.getProducts().values().stream()
                .filter(p -> code.equalsIgnoreCase(p.getCategory())).count();
        if (usedBy > 0) {
            return Map.of(
                    "success", false,
                    "error", "FK_CONSTRAINT_VIOLATION",
                    "message", "Ràng buộc khóa ngoại (FK_Products_Categories): Không thể xóa danh mục [" + code + "] vì vẫn còn " + usedBy + " sản phẩm đang tham chiếu trong dbo.Products!"
            );
        }
        dataStore.getCategories().remove(code);
        return Map.of("success", true, "message", "Đã xóa danh mục [" + code + "] khỏi dbo.Categories!");
    }

    public Map<String, Object> importCategories(List<Map<String, Object>> rows, String performedBy) {
        if (rows == null || rows.isEmpty()) {
            return Map.of("success", false, "message", "File nhập không có dòng dữ liệu hợp lệ!");
        }
        int created = 0, updated = 0, skipped = 0;
        List<String> errors = new ArrayList<>();
        String batchId = "IMP-CAT-" + (System.currentTimeMillis() % 100000);

        for (int i = 0; i < rows.size(); i++) {
            Map<String, Object> row = rows.get(i);
            String code = normalizeCode(pickStr(row, "code", "categoryId", "category_id", "maDanhMuc", "MaDanhMuc", "id"));
            String name = pickStr(row, "name", "categoryName", "category_name", "tenDanhMuc", "TenDanhMuc");
            String desc = pickStr(row, "description", "moTa", "MoTa");
            String icon = pickStr(row, "iconClass", "icon", "IconClass");
            int order = pickInt(row, 0, "displayOrder", "order", "thuTu", "DisplayOrder");

            if (code.isEmpty() || name.isEmpty()) {
                skipped++;
                errors.add("Dòng " + (i + 2) + ": Thiếu Mã danh mục (CategoryId) hoặc Tên danh mục (CategoryName).");
                continue;
            }
            boolean exists = dataStore.getCategories().containsKey(code);
            Category cat = new Category(
                    code, name,
                    desc.isEmpty() ? "Danh mục nhập từ file (" + batchId + ")" : desc,
                    icon.isEmpty() ? "fa-tags" : icon,
                    order > 0 ? order : (dataStore.getCategories().size() + 1),
                    nowStr()
            );
            dataStore.getCategories().put(code, cat);
            if (exists) updated++; else created++;
        }

        return Map.of(
                "success", true,
                "batchId", batchId,
                "created", created,
                "updated", updated,
                "skipped", skipped,
                "totalProcessed", rows.size(),
                "errors", errors,
                "message", String.format("Nhập file Danh mục hoàn tất [%s]: Thêm mới %d, Cập nhật %d, Bỏ qua %d.", batchId, created, updated, skipped),
                "categories", getAllCategoriesWithStats()
        );
    }

    public String exportCategoriesCsv() {
        StringBuilder sb = new StringBuilder("\uFEFF");
        sb.append("CategoryId,CategoryName,IconClass,DisplayOrder,Description,ProductCount,TotalStock,TotalInventoryValueVND\n");
        for (Map<String, Object> c : getAllCategoriesWithStats()) {
            sb.append(csvCell(c.get("code"))).append(",")
              .append(csvCell(c.get("name"))).append(",")
              .append(csvCell(c.get("iconClass"))).append(",")
              .append(csvCell(c.get("displayOrder"))).append(",")
              .append(csvCell(c.get("description"))).append(",")
              .append(csvCell(c.get("productCount"))).append(",")
              .append(csvCell(c.get("totalStock"))).append(",")
              .append(csvCell(Math.round(((Number) c.get("totalInventoryValue")).doubleValue()))).append("\n");
        }
        return sb.toString();
    }

    // ==================== 2. PRODUCTS IMPORT / EXPORT ====================

    public Map<String, Object> importProducts(List<Map<String, Object>> rows, String performedBy) {
        if (rows == null || rows.isEmpty()) {
            return Map.of("success", false, "message", "File nhập sản phẩm không có dữ liệu!");
        }
        int created = 0, updated = 0, skipped = 0, autoCategories = 0;
        List<String> errors = new ArrayList<>();
        String batchId = "IMP-PRD-" + (System.currentTimeMillis() % 100000);
        String actor = (performedBy == null || performedBy.isEmpty()) ? "admin" : performedBy;
        String ts = nowStr();

        for (int i = 0; i < rows.size(); i++) {
            Map<String, Object> row = rows.get(i);
            String code = pickStr(row, "code", "productCode", "sku", "maSKU", "MaSKU", "ProductCode");
            String name = pickStr(row, "name", "productName", "tenSanPham", "TenSanPham", "ProductName");
            String rawCat = pickStr(row, "category", "categoryId", "danhMuc", "DanhMuc", "CategoryId");
            String brand = pickStr(row, "brand", "brandId", "thuongHieu", "ThuongHieu", "BrandId");
            double price = pickDouble(row, 0, "price", "giaBan", "GiaBan", "Price");
            double origPrice = pickDouble(row, 0, "originalPrice", "giaGoc", "GiaGoc", "OriginalPrice");
            String desc = pickStr(row, "description", "moTa", "MoTa", "Description");
            String img = pickStr(row, "imageUrl", "image", "hinhAnh", "ImageUrl");
            int reorder = pickInt(row, 10, "reorderThreshold", "nguongCanhBao", "ReorderThreshold");

            if (code.isEmpty() || name.isEmpty() || price <= 0) {
                skipped++;
                errors.add("Dòng " + (i + 2) + ": Thiếu Mã SKU (ProductCode), Tên sản phẩm hoặc Giá bán > 0.");
                continue;
            }

            String catCode = normalizeCode(rawCat.isEmpty() ? "ACCESSORY" : rawCat);
            if (!dataStore.getCategories().containsKey(catCode)) {
                dataStore.getCategories().put(catCode, new Category(
                        catCode, catCode.replace("_", " "),
                        "Danh mục tự động tạo khi nhập file (" + batchId + ")",
                        "fa-tags", dataStore.getCategories().size() + 1, ts
                ));
                autoCategories++;
            }

            // Check per-warehouse stock columns first
            boolean hasWarehouseCols = false;
            Map<String, Integer> whStock = new LinkedHashMap<>();
            for (String wh : WAREHOUSE_CODES) {
                String rawQty = pickStr(row, wh, wh.replace("-", "_"), "stock_" + wh);
                if (!rawQty.isEmpty()) hasWarehouseCols = true;
            }
            if (hasWarehouseCols) {
                for (String wh : WAREHOUSE_CODES) {
                    int q = Math.max(0, pickInt(row, 0, wh, wh.replace("-", "_"), "stock_" + wh));
                    whStock.put(wh, q);
                }
            } else {
                int totalStock = Math.max(0, pickInt(row, 20, "totalStock", "stock", "soLuong", "tonKho", "TotalStock", "TonKho"));
                whStock = distributeStockEvenly(totalStock);
            }
            int computedTotal = whStock.values().stream().mapToInt(Integer::intValue).sum();

            // Find existing product by code or id
            Product existing = null;
            for (Product p : dataStore.getProducts().values()) {
                if (code.equalsIgnoreCase(p.getCode()) || code.equalsIgnoreCase(p.getId())) {
                    existing = p;
                    break;
                }
            }

            if (existing != null) {
                int oldTotal = existing.getTotalStock();
                existing.setName(name);
                existing.setCategory(catCode);
                if (!brand.isEmpty()) existing.setBrand(brand.toUpperCase(Locale.ROOT));
                existing.setPrice(price);
                existing.setOriginalPrice(origPrice > price ? origPrice : Math.round(price * 1.12));
                if (existing.getOriginalPrice() > existing.getPrice()) {
                    existing.setDiscountPercent((int) Math.round((existing.getOriginalPrice() - existing.getPrice()) / existing.getOriginalPrice() * 100));
                }
                if (!desc.isEmpty()) existing.setDescription(desc);
                if (!img.isEmpty()) existing.setImageUrl(img);
                existing.setWarehouseStock(whStock);
                existing.setTotalStock(computedTotal);
                existing.setReorderThreshold(Math.max(1, reorder));
                existing.setVersion(existing.getVersion() + 1);
                updated++;

                dataStore.getStockMovements().add(0, new StockMovement(
                        "STK-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(),
                        existing.getId(), existing.getCode(), existing.getName(),
                        "ALL_5_WH", "IMPORT_FILE", oldTotal, computedTotal - oldTotal, computedTotal,
                        batchId, "Cập nhật sản phẩm & tồn kho từ file nhập (" + batchId + ")", actor, ts
                ));
            } else {
                String newId = "PRD-" + (System.currentTimeMillis() % 100000) + "-" + (i + 1);
                double safeOrig = origPrice > price ? origPrice : Math.round(price * 1.12);
                Product np = new Product(
                        newId, code.toUpperCase(Locale.ROOT), name, catCode,
                        brand.isEmpty() ? "TECHSTORE" : brand.toUpperCase(Locale.ROOT),
                        price, safeOrig,
                        desc.isEmpty() ? "Sản phẩm chính hãng nhập lô qua hệ thống TechStore ERP." : desc,
                        img.isEmpty() ? "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500" : img,
                        computedTotal, false
                );
                np.setWarehouseStock(whStock);
                np.setTotalStock(computedTotal);
                np.setReorderThreshold(Math.max(1, reorder));
                np.setVersion(1);
                dataStore.getProducts().put(np.getId(), np);
                created++;

                dataStore.getStockMovements().add(0, new StockMovement(
                        "STK-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(),
                        np.getId(), np.getCode(), np.getName(),
                        "ALL_5_WH", "IMPORT_FILE", 0, computedTotal, computedTotal,
                        batchId, "Nhập mới sản phẩm & phân bổ 5 kho từ file (" + batchId + ")", actor, ts
                ));
            }
        }

        syncAsync();

        return Map.of(
                "success", true,
                "batchId", batchId,
                "created", created,
                "updated", updated,
                "skipped", skipped,
                "autoCreatedCategories", autoCategories,
                "totalProcessed", rows.size(),
                "errors", errors,
                "message", String.format("Nhập file Mặt hàng thành công [%s]: Thêm mới %d, Cập nhật %d, Bỏ qua %d (Tự tạo %d danh mục mới).",
                        batchId, created, updated, skipped, autoCategories)
        );
    }

    public String exportProductsCsv() {
        StringBuilder sb = new StringBuilder("\uFEFF");
        sb.append("ProductId,ProductCode,ProductName,CategoryId,BrandId,Price,OriginalPrice,TotalStock,WH-HN,WH-HP,WH-DN,WH-HCM,WH-CT,ReorderThreshold,Version,Description\n");
        List<Product> list = new ArrayList<>(dataStore.getProducts().values());
        list.sort(Comparator.comparing(Product::getCategory, Comparator.nullsLast(String::compareTo))
                .thenComparing(Product::getCode, Comparator.nullsLast(String::compareTo)));

        for (Product p : list) {
            ensureAllWarehousesPresent(p);
            Map<String, Integer> ws = p.getWarehouseStock();
            sb.append(csvCell(p.getId())).append(",")
              .append(csvCell(p.getCode())).append(",")
              .append(csvCell(p.getName())).append(",")
              .append(csvCell(p.getCategory())).append(",")
              .append(csvCell(p.getBrand())).append(",")
              .append(csvCell(Math.round(p.getPrice()))).append(",")
              .append(csvCell(Math.round(p.getOriginalPrice()))).append(",")
              .append(csvCell(p.getTotalStock())).append(",")
              .append(csvCell(ws.getOrDefault("WH-HN", 0))).append(",")
              .append(csvCell(ws.getOrDefault("WH-HP", 0))).append(",")
              .append(csvCell(ws.getOrDefault("WH-DN", 0))).append(",")
              .append(csvCell(ws.getOrDefault("WH-HCM", 0))).append(",")
              .append(csvCell(ws.getOrDefault("WH-CT", 0))).append(",")
              .append(csvCell(p.getReorderThreshold())).append(",")
              .append(csvCell(p.getVersion())).append(",")
              .append(csvCell(p.getDescription())).append("\n");
        }
        return sb.toString();
    }

    // ==================== 3. INVENTORY STOCK MANAGEMENT ====================

    public Map<String, Object> getInventorySnapshot(String category, String statusFilter, String query) {
        List<Map<String, Object>> items = new ArrayList<>();
        int totalUnits = 0, lowStockCount = 0, outOfStockCount = 0;
        double totalInventoryValue = 0;
        Map<String, Integer> warehouseTotals = new LinkedHashMap<>();
        for (String wh : WAREHOUSE_CODES) warehouseTotals.put(wh, 0);

        List<Product> allProducts = new ArrayList<>(dataStore.getProducts().values());
        allProducts.sort(Comparator.comparingInt(Product::getTotalStock).thenComparing(Product::getCode, Comparator.nullsLast(String::compareTo)));

        for (Product p : allProducts) {
            ensureAllWarehousesPresent(p);
            int sum = p.getWarehouseStock().values().stream().mapToInt(Integer::intValue).sum();
            p.setTotalStock(sum);

            int threshold = Math.max(1, p.getReorderThreshold());
            String st = sum <= 0 ? "OUT_OF_STOCK" : (sum <= threshold ? "LOW_STOCK" : "IN_STOCK");

            totalUnits += sum;
            totalInventoryValue += sum * p.getPrice();
            if ("LOW_STOCK".equals(st)) lowStockCount++;
            if ("OUT_OF_STOCK".equals(st)) outOfStockCount++;
            for (String wh : WAREHOUSE_CODES) {
                warehouseTotals.merge(wh, p.getWarehouseStock().getOrDefault(wh, 0), Integer::sum);
            }

            // Filtering
            if (category != null && !category.isEmpty() && !"ALL".equalsIgnoreCase(category)
                    && !category.equalsIgnoreCase(p.getCategory())) continue;
            if (statusFilter != null && !statusFilter.isEmpty() && !"ALL".equalsIgnoreCase(statusFilter)
                    && !statusFilter.equalsIgnoreCase(st)) continue;
            if (query != null && !query.trim().isEmpty()) {
                String q = query.trim().toLowerCase(Locale.ROOT);
                boolean hit = (p.getName() != null && p.getName().toLowerCase(Locale.ROOT).contains(q))
                        || (p.getCode() != null && p.getCode().toLowerCase(Locale.ROOT).contains(q))
                        || (p.getBrand() != null && p.getBrand().toLowerCase(Locale.ROOT).contains(q));
                if (!hit) continue;
            }

            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", p.getId());
            row.put("code", p.getCode());
            row.put("name", p.getName());
            row.put("category", p.getCategory());
            row.put("brand", p.getBrand());
            row.put("price", p.getPrice());
            row.put("totalStock", sum);
            row.put("warehouseStock", new LinkedHashMap<>(p.getWarehouseStock()));
            row.put("reorderThreshold", threshold);
            row.put("version", p.getVersion());
            row.put("stockStatus", st);
            row.put("inventoryValue", sum * p.getPrice());
            items.add(row);
        }

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("summary", Map.of(
                "totalSkus", allProducts.size(),
                "filteredSkus", items.size(),
                "totalUnits", totalUnits,
                "lowStockCount", lowStockCount,
                "outOfStockCount", outOfStockCount,
                "totalInventoryValue", totalInventoryValue,
                "warehouseTotals", warehouseTotals
        ));
        res.put("items", items);
        return res;
    }

    public Map<String, Object> updateProductStock(
            String productId,
            Map<String, Integer> newWarehouseStock,
            Integer reorderThreshold,
            String changeType,
            String note,
            String performedBy) {

        Product p = dataStore.getProducts().get(productId);
        if (p == null) {
            // Try lookup by product code
            for (Product cand : dataStore.getProducts().values()) {
                if (productId.equalsIgnoreCase(cand.getCode())) {
                    p = cand;
                    break;
                }
            }
        }
        if (p == null) {
            return Map.of("success", false, "message", "Không tìm thấy sản phẩm [" + productId + "]!");
        }
        ensureAllWarehousesPresent(p);

        String actor = (performedBy == null || performedBy.isEmpty()) ? "admin" : performedBy;
        String ts = nowStr();
        String batch = "ADJ-" + (System.currentTimeMillis() % 100000);
        int changes = 0;

        if (newWarehouseStock != null) {
            for (Map.Entry<String, Integer> entry : newWarehouseStock.entrySet()) {
                String wh = entry.getKey();
                if (!WAREHOUSE_CODES.contains(wh)) continue;
                int after = entry.getValue() != null ? entry.getValue() : 0;
                if (after < 0) {
                    return Map.of("success", false, "message", "Ràng buộc CSDL CHECK (quantity >= 0): Số lượng tồn kho tại " + wh + " không được âm!");
                }
                int before = p.getWarehouseStock().getOrDefault(wh, 0);
                if (after != before) {
                    p.getWarehouseStock().put(wh, after);
                    int delta = after - before;
                    String resolvedType = (changeType != null && !changeType.isEmpty()) ? changeType
                            : (delta > 0 ? "RESTOCK" : "EXPORT_OUT");
                    dataStore.getStockMovements().add(0, new StockMovement(
                            "STK-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(),
                            p.getId(), p.getCode(), p.getName(), wh, resolvedType,
                            before, delta, after, batch,
                            (note != null && !note.trim().isEmpty()) ? note.trim() : "Điều chỉnh tồn kho trực tiếp trên Admin ERP",
                            actor, ts
                    ));
                    changes++;
                }
            }
        }

        if (reorderThreshold != null && reorderThreshold >= 0) {
            p.setReorderThreshold(reorderThreshold);
        }

        int newTotal = p.getWarehouseStock().values().stream().mapToInt(Integer::intValue).sum();
        p.setTotalStock(newTotal);
        if (changes > 0) {
            p.setVersion(p.getVersion() + 1);
            syncAsync();
        }

        return Map.of(
                "success", true,
                "message", String.format("Đã cập nhật tồn kho [%s] (Tổng tồn: %d chiếc | Version: v%d | %d kho thay đổi) & đồng bộ Dual-DB!",
                        p.getCode(), newTotal, p.getVersion(), changes),
                "product", p,
                "changesLogged", changes
        );
    }

    public Map<String, Object> importStockAdjustments(List<Map<String, Object>> rows, String performedBy) {
        if (rows == null || rows.isEmpty()) {
            return Map.of("success", false, "message", "File cập nhật tồn kho không có dữ liệu!");
        }
        int applied = 0, skipped = 0;
        List<String> errors = new ArrayList<>();
        String batchId = "IMP-STK-" + (System.currentTimeMillis() % 100000);
        String actor = (performedBy == null || performedBy.isEmpty()) ? "admin" : performedBy;
        String ts = nowStr();

        for (int i = 0; i < rows.size(); i++) {
            Map<String, Object> row = rows.get(i);
            String sku = pickStr(row, "productCode", "code", "sku", "productId", "MaSKU", "ProductCode");
            String wh = pickStr(row, "warehouseCode", "warehouse", "maKho", "WarehouseCode").toUpperCase(Locale.ROOT);
            String mode = pickStr(row, "mode", "loai", "Mode").toUpperCase(Locale.ROOT);
            String note = pickStr(row, "note", "ghiChu", "Note");
            if (mode.isEmpty()) mode = "SET";

            Product target = null;
            for (Product p : dataStore.getProducts().values()) {
                if (sku.equalsIgnoreCase(p.getCode()) || sku.equalsIgnoreCase(p.getId())) {
                    target = p;
                    break;
                }
            }
            if (target == null) {
                skipped++;
                errors.add("Dòng " + (i + 2) + ": Không tìm thấy SKU [" + sku + "] trong dbo.Products.");
                continue;
            }
            ensureAllWarehousesPresent(target);

            // Support wide format (WH-HN, WH-HP, WH-DN, WH-HCM, WH-CT columns) OR narrow format (WarehouseCode + Quantity)
            if (wh.isEmpty()) {
                boolean anyWh = false;
                for (String w : WAREHOUSE_CODES) {
                    String raw = pickStr(row, w, w.replace("-", "_"));
                    if (!raw.isEmpty()) {
                        anyWh = true;
                        int val = Math.max(0, pickInt(row, 0, w, w.replace("-", "_")));
                        int before = target.getWarehouseStock().getOrDefault(w, 0);
                        int after = "ADD".equals(mode) ? (before + val) : ("SUBTRACT".equals(mode) ? Math.max(0, before - val) : val);
                        if (after != before) {
                            target.getWarehouseStock().put(w, after);
                            dataStore.getStockMovements().add(0, new StockMovement(
                                    "STK-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(),
                                    target.getId(), target.getCode(), target.getName(), w,
                                    "IMPORT_FILE", before, after - before, after, batchId,
                                    note.isEmpty() ? "Cập nhật tồn kho từ file (" + mode + ")" : note, actor, ts
                            ));
                        }
                    }
                }
                if (!anyWh) {
                    skipped++;
                    errors.add("Dòng " + (i + 2) + ": Thiếu WarehouseCode hoặc các cột WH-HN..WH-CT.");
                    continue;
                }
            } else {
                if (!WAREHOUSE_CODES.contains(wh)) {
                    skipped++;
                    errors.add("Dòng " + (i + 2) + ": Mã kho [" + wh + "] không tồn tại trong warehouses_gis.");
                    continue;
                }
                int qty = pickInt(row, 0, "quantity", "qty", "soLuong", "Quantity");
                int before = target.getWarehouseStock().getOrDefault(wh, 0);
                int after;
                if ("ADD".equals(mode)) after = before + Math.max(0, qty);
                else if ("SUBTRACT".equals(mode)) after = Math.max(0, before - Math.max(0, qty));
                else after = Math.max(0, qty);

                target.getWarehouseStock().put(wh, after);
                dataStore.getStockMovements().add(0, new StockMovement(
                        "STK-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(),
                        target.getId(), target.getCode(), target.getName(), wh,
                        "ADD".equals(mode) ? "RESTOCK" : ("SUBTRACT".equals(mode) ? "EXPORT_OUT" : "IMPORT_FILE"),
                        before, after - before, after, batchId,
                        note.isEmpty() ? "Nhập file điều chỉnh tồn kho (" + mode + ")" : note, actor, ts
                ));
            }

            target.setTotalStock(target.getWarehouseStock().values().stream().mapToInt(Integer::intValue).sum());
            target.setVersion(target.getVersion() + 1);
            applied++;
        }

        syncAsync();

        return Map.of(
                "success", true,
                "batchId", batchId,
                "applied", applied,
                "skipped", skipped,
                "errors", errors,
                "message", String.format("Nhập file Tồn kho hoàn tất [%s]: Cập nhật %d dòng thành công, bỏ qua %d dòng.", batchId, applied, skipped)
        );
    }

    public String exportInventoryCsv() {
        StringBuilder sb = new StringBuilder("\uFEFF");
        sb.append("ProductCode,ProductName,CategoryId,WH-HN,WH-HP,WH-DN,WH-HCM,WH-CT,TotalStock,ReorderThreshold,StockStatus,InventoryValueVND,Version\n");
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> items = (List<Map<String, Object>>) getInventorySnapshot("ALL", "ALL", "").get("items");
        for (Map<String, Object> item : items) {
            @SuppressWarnings("unchecked")
            Map<String, Integer> ws = (Map<String, Integer>) item.get("warehouseStock");
            sb.append(csvCell(item.get("code"))).append(",")
              .append(csvCell(item.get("name"))).append(",")
              .append(csvCell(item.get("category"))).append(",")
              .append(csvCell(ws.getOrDefault("WH-HN", 0))).append(",")
              .append(csvCell(ws.getOrDefault("WH-HP", 0))).append(",")
              .append(csvCell(ws.getOrDefault("WH-DN", 0))).append(",")
              .append(csvCell(ws.getOrDefault("WH-HCM", 0))).append(",")
              .append(csvCell(ws.getOrDefault("WH-CT", 0))).append(",")
              .append(csvCell(item.get("totalStock"))).append(",")
              .append(csvCell(item.get("reorderThreshold"))).append(",")
              .append(csvCell(item.get("stockStatus"))).append(",")
              .append(csvCell(Math.round(((Number) item.get("inventoryValue")).doubleValue()))).append(",")
              .append(csvCell(item.get("version"))).append("\n");
        }
        return sb.toString();
    }

    public List<StockMovement> getStockMovements(int limit) {
        List<StockMovement> all = new ArrayList<>(dataStore.getStockMovements());
        return all.size() > limit ? all.subList(0, limit) : all;
    }

    // ==================== 4. LIVE DUAL-DATABASE REPRESENTATION ====================

    public Map<String, Object> getDatabaseSchemaRepresentation() {
        List<Product> products = new ArrayList<>(dataStore.getProducts().values());
        List<Map<String, Object>> categories = getAllCategoriesWithStats();
        List<Warehouse> warehouses = new ArrayList<>(dataStore.getWarehouses().values());
        List<StockMovement> movements = getStockMovements(25);

        int matchedProducts = 0;
        int totalPgInvRows = 0;
        List<Map<String, Object>> pgInvSample = new ArrayList<>();
        int invId = 1;
        for (Product p : products) {
            ensureAllWarehousesPresent(p);
            int sum = p.getWarehouseStock().values().stream().mapToInt(Integer::intValue).sum();
            if (sum == p.getTotalStock()) matchedProducts++;
            for (String wh : WAREHOUSE_CODES) {
                totalPgInvRows++;
                if (pgInvSample.size() < 20) {
                    Map<String, Object> r = new LinkedHashMap<>();
                    r.put("inventory_id", invId);
                    r.put("warehouse_code", wh);
                    r.put("product_id", p.getId());
                    r.put("product_code", p.getCode());
                    r.put("quantity", p.getWarehouseStock().getOrDefault(wh, 0));
                    r.put("reorder_threshold", p.getReorderThreshold());
                    r.put("version", p.getVersion());
                    pgInvSample.add(r);
                }
                invId++;
            }
        }

        // Build live sample rows for dbo.Products
        List<Map<String, Object>> sqlProductsSample = products.stream().limit(15).map(p -> {
            Map<String, Object> r = new LinkedHashMap<>();
            r.put("ProductId", p.getId());
            r.put("ProductCode", p.getCode());
            r.put("ProductName", p.getName());
            r.put("CategoryId", p.getCategory());
            r.put("BrandId", p.getBrand());
            r.put("Price", Math.round(p.getPrice()));
            r.put("TotalStock", p.getTotalStock());
            r.put("ReorderThreshold", p.getReorderThreshold());
            r.put("Version", p.getVersion());
            return r;
        }).collect(Collectors.toList());

        List<Map<String, Object>> sqlCategoriesSample = categories.stream().map(c -> {
            Map<String, Object> r = new LinkedHashMap<>();
            r.put("CategoryId", c.get("code"));
            r.put("CategoryName", c.get("name"));
            r.put("IconClass", c.get("iconClass"));
            r.put("DisplayOrder", c.get("displayOrder"));
            r.put("ProductCount_Agg", c.get("productCount"));
            r.put("TotalStock_Agg", c.get("totalStock"));
            return r;
        }).collect(Collectors.toList());

        List<Map<String, Object>> sqlMovementsSample = movements.stream().limit(15).map(m -> {
            Map<String, Object> r = new LinkedHashMap<>();
            r.put("MovementId", m.getId());
            r.put("ProductId", m.getProductId());
            r.put("WarehouseCode", m.getWarehouseCode());
            r.put("ChangeType", m.getChangeType());
            r.put("QtyBefore", m.getQuantityBefore());
            r.put("QtyChange", m.getQuantityChange());
            r.put("QtyAfter", m.getQuantityAfter());
            r.put("ReferenceBatch", m.getReferenceBatch());
            r.put("PerformedBy", m.getPerformedBy());
            r.put("CreatedAt", m.getCreatedAt());
            return r;
        }).collect(Collectors.toList());

        List<Map<String, Object>> pgWarehousesSample = warehouses.stream().map(w -> {
            Map<String, Object> r = new LinkedHashMap<>();
            r.put("warehouse_code", w.getCode());
            r.put("name", w.getName());
            r.put("region", w.getRegion());
            r.put("latitude", w.getLatitude());
            r.put("longitude", w.getLongitude());
            r.put("total_capacity", w.getCapacityPallets());
            r.put("current_load", w.getOccupiedPallets());
            return r;
        }).collect(Collectors.toList());

        // Generate real live SQL statements representing recent operations
        List<String> recentSql = new ArrayList<>();
        if (!categories.isEmpty()) {
            Map<String, Object> lastCat = categories.get(categories.size() - 1);
            recentSql.add(String.format(
                    "-- [SQL Server] Danh mục mới nhất trong dbo.Categories\nMERGE dbo.Categories AS T USING (VALUES ('%s', N'%s', '%s', %s)) AS S(CategoryId, CategoryName, IconClass, DisplayOrder) ON T.CategoryId = S.CategoryId WHEN MATCHED THEN UPDATE SET CategoryName = S.CategoryName WHEN NOT MATCHED THEN INSERT (CategoryId, CategoryName, IconClass, DisplayOrder) VALUES (S.CategoryId, S.CategoryName, S.IconClass, S.DisplayOrder);",
                    lastCat.get("code"), lastCat.get("name"), lastCat.get("iconClass"), lastCat.get("displayOrder")
            ));
        }
        if (!movements.isEmpty()) {
            StockMovement m = movements.get(0);
            recentSql.add(String.format(
                    "-- [PostgreSQL/PostGIS] Cập nhật tồn kho kho bãi (Optimistic Locking + CHECK quantity >= 0)\nINSERT INTO warehouse_inventory (warehouse_code, product_id, quantity, version, updated_at)\nVALUES ('%s', '%s', %d, 1, CURRENT_TIMESTAMP)\nON CONFLICT (warehouse_code, product_id) DO UPDATE SET quantity = EXCLUDED.quantity, version = warehouse_inventory.version + 1, updated_at = CURRENT_TIMESTAMP;",
                    "ALL_5_WH".equals(m.getWarehouseCode()) ? "WH-HCM" : m.getWarehouseCode(), m.getProductId(), m.getQuantityAfter()
            ));
            recentSql.add(String.format(
                    "-- [SQL Server] Đồng bộ tổng tồn & Ghi sổ cái biến động kho (Audit Trail)\nUPDATE dbo.Products SET TotalStock = (SELECT SUM(quantity) FROM pg_link.warehouse_inventory WHERE product_id = '%s'), Version = Version + 1 WHERE ProductId = '%s';\nINSERT INTO dbo.Stock_Movements (MovementId, ProductId, WarehouseCode, ChangeType, QtyBefore, QtyChange, QtyAfter, ReferenceBatch, PerformedBy, Note)\nVALUES ('%s', '%s', '%s', '%s', %d, %d, %d, '%s', '%s', N'%s');",
                    m.getProductId(), m.getProductId(), m.getId(), m.getProductId(), m.getWarehouseCode(),
                    m.getChangeType(), m.getQuantityBefore(), m.getQuantityChange(), m.getQuantityAfter(),
                    m.getReferenceBatch(), m.getPerformedBy(), m.getNote()
            ));
        }

        List<Map<String, Object>> tables = new ArrayList<>();

        tables.add(Map.of(
                "id", "sql_categories",
                "engine", "SQL Server (TechStore_Transactions)",
                "tableName", "dbo.Categories",
                "purpose", "Lưu trữ danh mục mặt hàng gốc, hỗ trợ Import/Export và ràng buộc FK tới dbo.Products",
                "primaryKey", "CategoryId (VARCHAR 30)",
                "foreignKeys", List.of("Được tham chiếu bởi dbo.Products(CategoryId)"),
                "rowCount", categories.size(),
                "columns", List.of(
                        Map.of("name", "CategoryId", "type", "VARCHAR(30)", "key", "PK", "desc", "Mã danh mục chuẩn hóa (VD: LAPTOP, CPU, GPU)"),
                        Map.of("name", "CategoryName", "type", "NVARCHAR(100)", "key", "NOT NULL", "desc", "Tên hiển thị tiếng Việt của danh mục"),
                        Map.of("name", "IconClass", "type", "VARCHAR(50)", "key", "NULL", "desc", "Biểu tượng Font Awesome trên giao diện"),
                        Map.of("name", "DisplayOrder", "type", "INT", "key", "DEFAULT 0", "desc", "Thứ tự ưu tiên hiển thị"),
                        Map.of("name", "Description", "type", "NVARCHAR(255)", "key", "NULL", "desc", "Mô tả chi tiết nhóm thiết bị")
                ),
                "sampleRows", sqlCategoriesSample
        ));

        tables.add(Map.of(
                "id", "sql_products",
                "engine", "SQL Server (TechStore_Transactions)",
                "tableName", "dbo.Products",
                "purpose", "Lưu danh mục sản phẩm, giá bán, tổng tồn kho toàn quốc (TotalStock) & khóa lạc quan Version",
                "primaryKey", "ProductId (VARCHAR 50)",
                "foreignKeys", List.of("CategoryId -> dbo.Categories(CategoryId)", "BrandId -> dbo.Brands(BrandId)"),
                "rowCount", products.size(),
                "columns", List.of(
                        Map.of("name", "ProductId", "type", "VARCHAR(50)", "key", "PK", "desc", "Khóa chính định danh sản phẩm"),
                        Map.of("name", "ProductCode", "type", "VARCHAR(50)", "key", "UNIQUE", "desc", "Mã SKU chuẩn dùng để Import/Export Excel & CSV"),
                        Map.of("name", "ProductName", "type", "NVARCHAR(255)", "key", "NOT NULL", "desc", "Tên sản phẩm / linh kiện đầy đủ"),
                        Map.of("name", "CategoryId", "type", "VARCHAR(30)", "key", "FK", "desc", "Khóa ngoại tham chiếu dbo.Categories"),
                        Map.of("name", "Price", "type", "DECIMAL(18,2)", "key", "CHECK >= 0", "desc", "Giá bán thực tế (VNĐ)"),
                        Map.of("name", "TotalStock", "type", "INT", "key", "SYNCED", "desc", "Tổng tồn kho = SUM(PostgreSQL.warehouse_inventory.quantity)"),
                        Map.of("name", "ReorderThreshold", "type", "INT", "key", "DEFAULT 10", "desc", "Ngưỡng cảnh báo sắp hết hàng"),
                        Map.of("name", "Version", "type", "INT", "key", "OPT_LOCK", "desc", "Phiên bản Khóa lạc quan chống Race Condition khi cập nhật tồn")
                ),
                "sampleRows", sqlProductsSample
        ));

        tables.add(Map.of(
                "id", "sql_stock_movements",
                "engine", "SQL Server (TechStore_Transactions)",
                "tableName", "dbo.Stock_Movements",
                "purpose", "Sổ cái truy vết mọi thao tác Nhập file, Điều chỉnh tồn, Điều chuyển kho & Trừ kho đơn hàng",
                "primaryKey", "MovementId (VARCHAR 50)",
                "foreignKeys", List.of("ProductId -> dbo.Products(ProductId)", "WarehouseCode ~> pg.warehouses_gis(warehouse_code)"),
                "rowCount", dataStore.getStockMovements().size(),
                "columns", List.of(
                        Map.of("name", "MovementId", "type", "VARCHAR(50)", "key", "PK", "desc", "Mã phiếu biến động kho (STK-...)"),
                        Map.of("name", "ProductId", "type", "VARCHAR(50)", "key", "FK", "desc", "Mã sản phẩm biến động"),
                        Map.of("name", "WarehouseCode", "type", "VARCHAR(20)", "key", "CROSS_FK", "desc", "Mã kho tác động (WH-HN..WH-CT / ALL_5_WH)"),
                        Map.of("name", "ChangeType", "type", "VARCHAR(30)", "key", "NOT NULL", "desc", "IMPORT_FILE | RESTOCK | EXPORT_OUT | TRANSFER | ORDER_DEDUCT"),
                        Map.of("name", "QtyBefore / Change / After", "type", "INT", "key", "AUDIT", "desc", "Tồn trước, lượng biến động (+/-), tồn sau"),
                        Map.of("name", "ReferenceBatch", "type", "VARCHAR(50)", "key", "INDEX", "desc", "Mã lô nhập Excel/CSV hoặc mã đơn hàng"),
                        Map.of("name", "PerformedBy", "type", "NVARCHAR(50)", "key", "RBAC", "desc", "Tài khoản có thẩm quyền thực hiện")
                ),
                "sampleRows", sqlMovementsSample
        ));

        tables.add(Map.of(
                "id", "pg_warehouse_inventory",
                "engine", "PostgreSQL / PostGIS (techstore_logistics_gis)",
                "tableName", "warehouse_inventory",
                "purpose", "Lưu chi tiết số lượng tồn thực tế của từng sản phẩm tại từng Kho tổng trong 5 miền",
                "primaryKey", "inventory_id (SERIAL)",
                "foreignKeys", List.of("warehouse_code -> warehouses_gis(warehouse_code)", "product_id ~> sql.dbo.Products(ProductId)"),
                "rowCount", totalPgInvRows,
                "columns", List.of(
                        Map.of("name", "inventory_id", "type", "SERIAL", "key", "PK", "desc", "Khóa chính tự tăng"),
                        Map.of("name", "warehouse_code", "type", "VARCHAR(20)", "key", "FK + UQ", "desc", "Mã kho vùng (WH-HN, WH-HP, WH-DN, WH-HCM, WH-CT)"),
                        Map.of("name", "product_id", "type", "VARCHAR(50)", "key", "CROSS_FK + UQ", "desc", "Khóa logic nối sang SQL Server dbo.Products"),
                        Map.of("name", "quantity", "type", "INTEGER", "key", "CHECK >= 0", "desc", "Số lượng tồn thực tế tại kho (cấm giá trị âm)"),
                        Map.of("name", "reorder_threshold", "type", "INTEGER", "key", "DEFAULT 10", "desc", "Mức tồn tối thiểu cần nhập bổ sung"),
                        Map.of("name", "version", "type", "INTEGER", "key", "OPT_LOCK", "desc", "Version đồng bộ kiểm soát tranh chấp đồng thời")
                ),
                "sampleRows", pgInvSample
        ));

        tables.add(Map.of(
                "id", "pg_warehouses_gis",
                "engine", "PostgreSQL / PostGIS (techstore_logistics_gis)",
                "tableName", "warehouses_gis",
                "purpose", "Lưu tọa độ không gian GIS (Lat/Lng/WKT) & sức chứa Pallet của 5 Hub kho toàn quốc",
                "primaryKey", "warehouse_code (VARCHAR 20)",
                "foreignKeys", List.of("Được tham chiếu bởi warehouse_inventory & container_fleet_iot"),
                "rowCount", warehouses.size(),
                "columns", List.of(
                        Map.of("name", "warehouse_code", "type", "VARCHAR(20)", "key", "PK", "desc", "Mã định danh kho (WH-HN..WH-CT)"),
                        Map.of("name", "name / region", "type", "VARCHAR", "key", "NOT NULL", "desc", "Tên kho & vùng phân phối"),
                        Map.of("name", "latitude / longitude", "type", "DOUBLE PRECISION", "key", "GIS_IDX", "desc", "Tọa độ bản đồ Leaflet / PostGIS"),
                        Map.of("name", "total_capacity / current_load", "type", "INTEGER", "key", "METRIC", "desc", "Sức chứa & mức lấp đầy Pallet thực tế")
                ),
                "sampleRows", pgWarehousesSample
        ));

        List<Map<String, String>> erRelationships = List.of(
                Map.of("from", "dbo.Categories (1)", "to", "dbo.Products (N)", "via", "CategoryId", "type", "SQL Server Foreign Key (ON DELETE RESTRICT)"),
                Map.of("from", "dbo.Products (1)", "to", "dbo.Stock_Movements (N)", "via", "ProductId", "type", "SQL Server Audit Foreign Key"),
                Map.of("from", "dbo.Products (1)", "to", "pg.warehouse_inventory (N)", "via", "ProductId ⇄ product_id", "type", "Cross-DB Logical FK (1 SP -> 5 Kho)"),
                Map.of("from", "pg.warehouses_gis (1)", "to", "pg.warehouse_inventory (N)", "via", "warehouse_code", "type", "PostgreSQL Foreign Key (UNIQUE warehouse_code, product_id)")
        );

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("generatedAt", nowStr());
        result.put("invariantCheck", Map.of(
                "formula", "SQLServer.dbo.Products.TotalStock == SUM(PostgreSQL.warehouse_inventory.quantity)",
                "totalProducts", products.size(),
                "matchedProducts", matchedProducts,
                "totalWarehouseInventoryRows", totalPgInvRows,
                "consistent", matchedProducts == products.size(),
                "integrityPercent", products.isEmpty() ? 100.0 : Math.round((matchedProducts * 1000.0) / products.size()) / 10.0
        ));
        result.put("erRelationships", erRelationships);
        result.put("tables", tables);
        result.put("recentSqlStatements", recentSql);
        return result;
    }

    // ==================== 5. SMART AUTO-REORDER PURCHASE ORDER (AUTO-PO) ====================

    public Map<String, Object> getReorderSuggestions() {
        List<Map<String, Object>> suggestions = new ArrayList<>();
        int totalSuggestedUnits = 0;
        double estimatedCostVnd = 0;

        for (Product p : dataStore.getProducts().values()) {
            ensureAllWarehousesPresent(p);
            int total = p.getWarehouseStock().values().stream().mapToInt(Integer::intValue).sum();
            p.setTotalStock(total);
            int threshold = Math.max(1, p.getReorderThreshold());
            boolean hasEmptyHub = p.getWarehouseStock().values().stream().anyMatch(v -> v <= 1);
            if (total <= threshold || hasEmptyHub) {
                int targetTotal = Math.max(threshold * 2, 20);
                int needTotal = Math.max(5, targetTotal - total);
                Map<String, Integer> addPerWh = distributeStockEvenly(needTotal);
                double unitCost = Math.round(p.getPrice() * 0.72); // Wholesale procurement estimate (~72% retail)
                double lineCost = unitCost * needTotal;
                totalSuggestedUnits += needTotal;
                estimatedCostVnd += lineCost;

                Map<String, Object> row = new LinkedHashMap<>();
                row.put("productId", p.getId());
                row.put("productCode", p.getCode());
                row.put("productName", p.getName());
                row.put("category", p.getCategory());
                row.put("currentStock", total);
                row.put("reorderThreshold", threshold);
                row.put("priority", total <= 0 ? "URGENT_OUT_OF_STOCK" : (total <= threshold ? "HIGH_LOW_STOCK" : "MEDIUM_HUB_IMBALANCE"));
                row.put("suggestedAddQty", needTotal);
                row.put("suggestedDistribution", addPerWh);
                row.put("estimatedUnitCost", unitCost);
                row.put("estimatedLineCost", lineCost);
                suggestions.add(row);
            }
        }
        suggestions.sort(Comparator.comparingInt(a -> (Integer) a.get("currentStock")));

        return Map.of(
                "poCode", "PO-AUTO-" + (System.currentTimeMillis() % 100000),
                "generatedAt", nowStr(),
                "totalSkusNeedingRestock", suggestions.size(),
                "totalSuggestedUnits", totalSuggestedUnits,
                "estimatedProcurementCostVnd", estimatedCostVnd,
                "suggestions", suggestions
        );
    }

    public Map<String, Object> executeAutoRestock(List<String> productIds, String performedBy) {
        Map<String, Object> plan = getReorderSuggestions();
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> suggestions = (List<Map<String, Object>>) plan.get("suggestions");
        String poCode = (String) plan.get("poCode");
        String actor = (performedBy == null || performedBy.isEmpty()) ? "admin" : performedBy;
        String ts = nowStr();

        int restockedSkus = 0;
        int totalAdded = 0;
        Set<String> filterSet = (productIds != null && !productIds.isEmpty()) ? new HashSet<>(productIds) : null;

        for (Map<String, Object> s : suggestions) {
            String pid = (String) s.get("productId");
            if (filterSet != null && !filterSet.contains(pid)) continue;
            Product p = dataStore.getProducts().get(pid);
            if (p == null) continue;
            ensureAllWarehousesPresent(p);
            int beforeTotal = p.getTotalStock();
            @SuppressWarnings("unchecked")
            Map<String, Integer> addDist = (Map<String, Integer>) s.get("suggestedDistribution");
            int addedHere = 0;
            for (String wh : WAREHOUSE_CODES) {
                int add = addDist.getOrDefault(wh, 0);
                if (add > 0) {
                    p.getWarehouseStock().put(wh, p.getWarehouseStock().getOrDefault(wh, 0) + add);
                    addedHere += add;
                }
            }
            if (addedHere > 0) {
                int afterTotal = p.getWarehouseStock().values().stream().mapToInt(Integer::intValue).sum();
                p.setTotalStock(afterTotal);
                p.setVersion(p.getVersion() + 1);
                dataStore.getStockMovements().add(0, new StockMovement(
                        "STK-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(),
                        p.getId(), p.getCode(), p.getName(), "ALL_5_WH", "RESTOCK",
                        beforeTotal, addedHere, afterTotal, poCode,
                        "Nhập bổ sung tự động theo Phiếu đề xuất nhập hàng (" + poCode + ")", actor, ts
                ));
                restockedSkus++;
                totalAdded += addedHere;
            }
        }

        if (restockedSkus > 0) syncAsync();

        return Map.of(
                "success", true,
                "poCode", poCode,
                "restockedSkus", restockedSkus,
                "totalUnitsAdded", totalAdded,
                "message", restockedSkus > 0
                        ? String.format("Đã duyệt Phiếu Nhập Hàng Tự Động [%s]: Nhập bổ sung %d chiếc cho %d mặt hàng trên 5 kho & đồng bộ Dual-DB!", poCode, totalAdded, restockedSkus)
                        : "Tất cả mặt hàng hiện đang đủ định mức tồn kho an toàn!"
        );
    }
}
