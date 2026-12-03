package com.dacn.techstore.controller;

import com.dacn.techstore.model.Category;
import com.dacn.techstore.service.InventoryCategoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.util.*;

@RestController
@CrossOrigin(origins = "*")
public class CategoryInventoryController {

    private static final Set<String> AUTHORIZED_ROLES = Set.of(
            "ROLE_ADMIN",
            "ROLE_WAREHOUSE_MANAGER",
            "ROLE_LOGISTICS"
    );

    @Autowired
    private InventoryCategoryService service;

    private boolean isAuthorized(String roleHeader) {
        return roleHeader != null && AUTHORIZED_ROLES.contains(roleHeader.trim().toUpperCase(Locale.ROOT));
    }

    private ResponseEntity<Map<String, Object>> forbidden() {
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of(
                "success", false,
                "error", "FORBIDDEN_ERP_ACCESS",
                "message", "Truy cập bị từ chối (403): Chức năng quản trị Danh mục, Nhập/Xuất File, Tồn kho & CSDL chỉ dành cho Quản trị viên (Admin), Quản lý kho hoặc Điều phối viên Logistics."
        ));
    }

    // ==================== CATEGORIES ====================

    @GetMapping("/api/categories")
    public ResponseEntity<List<Map<String, Object>>> getCategories() {
        return ResponseEntity.ok(service.getAllCategoriesWithStats());
    }

    @PostMapping("/api/categories")
    public ResponseEntity<?> saveCategory(
            @RequestBody Category category,
            @RequestHeader(value = "X-User-Role", required = false) String role) {
        if (!isAuthorized(role)) return forbidden();
        Map<String, Object> res = service.saveOrUpdateCategory(category);
        return Boolean.TRUE.equals(res.get("success")) ? ResponseEntity.ok(res) : ResponseEntity.badRequest().body(res);
    }

    @DeleteMapping("/api/categories/{code}")
    public ResponseEntity<?> deleteCategory(
            @PathVariable String code,
            @RequestHeader(value = "X-User-Role", required = false) String role) {
        if (!isAuthorized(role)) return forbidden();
        Map<String, Object> res = service.deleteCategory(code);
        return Boolean.TRUE.equals(res.get("success")) ? ResponseEntity.ok(res) : ResponseEntity.badRequest().body(res);
    }

    @PostMapping("/api/categories/import")
    @SuppressWarnings("unchecked")
    public ResponseEntity<?> importCategories(
            @RequestBody Map<String, Object> body,
            @RequestHeader(value = "X-User-Role", required = false) String role) {
        if (!isAuthorized(role)) return forbidden();
        List<Map<String, Object>> rows = (List<Map<String, Object>>) body.get("rows");
        String actor = (String) body.getOrDefault("performedBy", role);
        return ResponseEntity.ok(service.importCategories(rows, actor));
    }

    @GetMapping("/api/categories/export")
    public ResponseEntity<?> exportCategories(
            @RequestHeader(value = "X-User-Role", required = false) String role) {
        if (!isAuthorized(role)) return forbidden();
        byte[] csvBytes = service.exportCategoriesCsv().getBytes(StandardCharsets.UTF_8);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"techstore_danh_muc.csv\"")
                .contentType(MediaType.parseMediaType("text/csv; charset=UTF-8"))
                .body(csvBytes);
    }

    // ==================== PRODUCTS FILE IMPORT / EXPORT ====================

    @PostMapping("/api/products/import")
    @SuppressWarnings("unchecked")
    public ResponseEntity<?> importProducts(
            @RequestBody Map<String, Object> body,
            @RequestHeader(value = "X-User-Role", required = false) String role) {
        if (!isAuthorized(role)) return forbidden();
        List<Map<String, Object>> rows = (List<Map<String, Object>>) body.get("rows");
        String actor = (String) body.getOrDefault("performedBy", role);
        return ResponseEntity.ok(service.importProducts(rows, actor));
    }

    @GetMapping("/api/products/export")
    public ResponseEntity<?> exportProducts(
            @RequestHeader(value = "X-User-Role", required = false) String role) {
        if (!isAuthorized(role)) return forbidden();
        byte[] csvBytes = service.exportProductsCsv().getBytes(StandardCharsets.UTF_8);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"techstore_mat_hang_5_kho.csv\"")
                .contentType(MediaType.parseMediaType("text/csv; charset=UTF-8"))
                .body(csvBytes);
    }

    // ==================== INVENTORY STOCK QUANTITY MANAGEMENT ====================

    @GetMapping("/api/inventory/stock")
    public ResponseEntity<?> getInventoryStock(
            @RequestParam(required = false, defaultValue = "ALL") String category,
            @RequestParam(required = false, defaultValue = "ALL") String status,
            @RequestParam(required = false, defaultValue = "") String query,
            @RequestHeader(value = "X-User-Role", required = false) String role) {
        if (!isAuthorized(role)) return forbidden();
        return ResponseEntity.ok(service.getInventorySnapshot(category, status, query));
    }

    @PutMapping("/api/inventory/stock/{productId}")
    @SuppressWarnings("unchecked")
    public ResponseEntity<?> updateProductStock(
            @PathVariable String productId,
            @RequestBody Map<String, Object> body,
            @RequestHeader(value = "X-User-Role", required = false) String role) {
        if (!isAuthorized(role)) return forbidden();
        Map<String, Integer> whStock = new LinkedHashMap<>();
        Object rawMap = body.get("warehouseStock");
        if (rawMap instanceof Map<?, ?> m) {
            for (Map.Entry<?, ?> e : m.entrySet()) {
                if (e.getKey() != null && e.getValue() != null) {
                    whStock.put(String.valueOf(e.getKey()), ((Number) e.getValue()).intValue());
                }
            }
        }
        Integer threshold = body.get("reorderThreshold") != null ? ((Number) body.get("reorderThreshold")).intValue() : null;
        String changeType = (String) body.getOrDefault("changeType", "ADJUST_MANUAL");
        String note = (String) body.getOrDefault("note", "");
        String actor = (String) body.getOrDefault("performedBy", role);
        Map<String, Object> res = service.updateProductStock(productId, whStock, threshold, changeType, note, actor);
        return Boolean.TRUE.equals(res.get("success")) ? ResponseEntity.ok(res) : ResponseEntity.badRequest().body(res);
    }

    @PostMapping("/api/inventory/import-stock")
    @SuppressWarnings("unchecked")
    public ResponseEntity<?> importStock(
            @RequestBody Map<String, Object> body,
            @RequestHeader(value = "X-User-Role", required = false) String role) {
        if (!isAuthorized(role)) return forbidden();
        List<Map<String, Object>> rows = (List<Map<String, Object>>) body.get("rows");
        String actor = (String) body.getOrDefault("performedBy", role);
        return ResponseEntity.ok(service.importStockAdjustments(rows, actor));
    }

    @GetMapping("/api/inventory/export")
    public ResponseEntity<?> exportInventory(
            @RequestHeader(value = "X-User-Role", required = false) String role) {
        if (!isAuthorized(role)) return forbidden();
        byte[] csvBytes = service.exportInventoryCsv().getBytes(StandardCharsets.UTF_8);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"techstore_bao_cao_ton_kho.csv\"")
                .contentType(MediaType.parseMediaType("text/csv; charset=UTF-8"))
                .body(csvBytes);
    }

    @GetMapping("/api/inventory/movements")
    public ResponseEntity<?> getMovements(
            @RequestParam(required = false, defaultValue = "50") int limit,
            @RequestHeader(value = "X-User-Role", required = false) String role) {
        if (!isAuthorized(role)) return forbidden();
        return ResponseEntity.ok(service.getStockMovements(Math.max(1, Math.min(200, limit))));
    }

    @GetMapping("/api/inventory/reorder-suggestions")
    public ResponseEntity<?> getReorderSuggestions(
            @RequestHeader(value = "X-User-Role", required = false) String role) {
        if (!isAuthorized(role)) return forbidden();
        return ResponseEntity.ok(service.getReorderSuggestions());
    }

    @PostMapping("/api/inventory/auto-restock")
    @SuppressWarnings("unchecked")
    public ResponseEntity<?> executeAutoRestock(
            @RequestBody(required = false) Map<String, Object> body,
            @RequestHeader(value = "X-User-Role", required = false) String role) {
        if (!isAuthorized(role)) return forbidden();
        List<String> ids = body != null ? (List<String>) body.get("productIds") : null;
        String actor = body != null ? (String) body.getOrDefault("performedBy", role) : role;
        return ResponseEntity.ok(service.executeAutoRestock(ids, actor));
    }

    // ==================== LIVE DUAL-DB SCHEMA REPRESENTATION ====================

    @GetMapping("/api/admin/database/schema")
    public ResponseEntity<?> getDatabaseSchema(
            @RequestHeader(value = "X-User-Role", required = false) String role) {
        if (!isAuthorized(role)) return forbidden();
        return ResponseEntity.ok(service.getDatabaseSchemaRepresentation());
    }
}
