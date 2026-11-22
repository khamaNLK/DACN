package com.dacn.techstore.controller;

import com.dacn.techstore.model.Promotion;
import com.dacn.techstore.model.TechNews;
import com.dacn.techstore.service.PromotionService;
import com.dacn.techstore.service.TechNewsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin(origins = "*")
public class TechNewsPromotionController {

    @Autowired
    private TechNewsService techNewsService;

    @Autowired
    private PromotionService promotionService;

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
    public ResponseEntity<List<Promotion>> getPromotions() {
        return ResponseEntity.ok(promotionService.getAllActivePromotions());
    }

    @PostMapping("/api/promotions/apply")
    public ResponseEntity<Map<String, Object>> applyVoucher(@RequestBody Map<String, Object> req) {
        String code = (String) req.get("code");
        double subtotal = ((Number) req.getOrDefault("subtotal", 0)).doubleValue();
        return ResponseEntity.ok(promotionService.applyVoucher(code, subtotal));
    }
}
