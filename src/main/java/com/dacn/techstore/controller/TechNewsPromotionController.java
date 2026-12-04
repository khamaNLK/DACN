package com.dacn.techstore.controller;

import com.dacn.techstore.model.Promotion;
import com.dacn.techstore.model.TechNews;
import com.dacn.techstore.service.PromotionService;
import com.dacn.techstore.service.TechNewsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@CrossOrigin(origins = "*")
public class TechNewsPromotionController {

    private static final Set<String> ADMIN_ROLES = Set.of("ROLE_ADMIN", "ROLE_WAREHOUSE_MANAGER", "ROLE_LOGISTICS");

    @Autowired
    private TechNewsService techNewsService;

    @Autowired
    private PromotionService promotionService;

    private boolean isAuthorized(String role) {
        return role != null && ADMIN_ROLES.contains(role.trim().toUpperCase(Locale.ROOT));
    }

    @GetMapping("/api/news")
    public ResponseEntity<List<TechNews>> getAllNews() {
        return ResponseEntity.ok(techNewsService.getAllNews());
    }

    @GetMapping("/api/news/{id}")
    public ResponseEntity<?> getNewsDetail(@PathVariable String id) {
        TechNews n = techNewsService.getNewsDetail(id);
        if (n == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(n);
    }

    @GetMapping("/api/promotions")
    public ResponseEntity<List<Promotion>> getPromotions(@RequestParam(required = false, defaultValue = "false") boolean includeInactive) {
        return ResponseEntity.ok(includeInactive ? promotionService.getAllPromotionsAdmin() : promotionService.getAllActivePromotions());
    }

    @PostMapping("/api/promotions")
    public ResponseEntity<?> savePromotion(
            @RequestBody Promotion promotion,
            @RequestHeader(value = "X-User-Role", required = false) String role) {
        if (!isAuthorized(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("success", false, "message", "Chỉ Quản trị viên mới có quyền tạo/sửa mã giảm giá (403)!"));
        }
        Map<String, Object> res = promotionService.saveOrUpdatePromotion(promotion);
        return Boolean.TRUE.equals(res.get("success")) ? ResponseEntity.ok(res) : ResponseEntity.badRequest().body(res);
    }

    @DeleteMapping("/api/promotions/{code}")
    public ResponseEntity<?> deletePromotion(
            @PathVariable String code,
            @RequestHeader(value = "X-User-Role", required = false) String role) {
        if (!isAuthorized(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("success", false, "message", "Chỉ Quản trị viên mới có quyền xóa mã giảm giá (403)!"));
        }
        Map<String, Object> res = promotionService.deletePromotion(code);
        return Boolean.TRUE.equals(res.get("success")) ? ResponseEntity.ok(res) : ResponseEntity.badRequest().body(res);
    }

    @PostMapping("/api/promotions/apply")
    public ResponseEntity<Map<String, Object>> applyVoucher(@RequestBody Map<String, Object> req) {
        Object rawCode = req.containsKey("code") ? req.get("code") : req.get("voucherCode");
        String code = rawCode != null ? String.valueOf(rawCode) : null;
        String paymentMethod = req.get("paymentMethod") != null ? String.valueOf(req.get("paymentMethod")) : null;
        Object rawAmt = req.containsKey("subtotal") ? req.get("subtotal") : req.getOrDefault("orderTotal", 0);
        double subtotal = rawAmt instanceof Number ? ((Number) rawAmt).doubleValue() : 0.0;
        return ResponseEntity.ok(promotionService.applyVoucher(code, subtotal, paymentMethod));
    }
}
