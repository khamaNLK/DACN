package com.dacn.techstore.controller;

import com.dacn.techstore.model.Product;
import com.dacn.techstore.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = "*")
public class ProductController {

    @Autowired
    private ProductService productService;

    @GetMapping
    public ResponseEntity<List<Product>> getProducts(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String brand,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false) String query,
            @RequestParam(required = false) Boolean isClearance) {
        return ResponseEntity.ok(productService.getProducts(category, brand, minPrice, maxPrice, query, isClearance));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getProductById(@PathVariable String id) {
        Product p = productService.getProductById(id);
        if (p == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(p);
    }

    @GetMapping("/clearance")
    public ResponseEntity<List<Product>> getClearanceProducts() {
        return ResponseEntity.ok(productService.getClearanceProducts());
    }

    @GetMapping("/components/{category}")
    public ResponseEntity<List<Product>> getComponentsByCategory(@PathVariable String category) {
        return ResponseEntity.ok(productService.getComponentsByCategory(category));
    }

    @PostMapping
    public ResponseEntity<?> createOrUpdateProduct(@RequestBody Product product) {
        try {
            return ResponseEntity.ok(productService.saveOrUpdateProduct(product));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", ex.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteProduct(@PathVariable String id) {
        boolean ok = productService.deleteProduct(id);
        return ResponseEntity.ok(Map.of("success", ok, "id", id));
    }

    @GetMapping("/{id}/reviews")
    public ResponseEntity<Map<String, Object>> getProductReviews(
            @PathVariable String id,
            @RequestParam(required = false) String userId,
            @RequestParam(required = false) String username) {
        Product p = productService.getProductById(id);
        if (p == null) return ResponseEntity.notFound().build();
        boolean alreadyReviewed = productService.hasUserReviewedProduct(id, userId, username);
        return ResponseEntity.ok(Map.of(
                "productId", id,
                "rating", p.getRating(),
                "reviewsCount", p.getReviewsCount(),
                "alreadyReviewed", alreadyReviewed,
                "reviews", productService.getReviewsByProductId(id)
        ));
    }

    @PostMapping("/{id}/reviews")
    public ResponseEntity<Map<String, Object>> submitProductReview(
            @PathVariable String id,
            @RequestBody Map<String, Object> body) {
        String userId = (String) body.get("userId");
        String username = (String) body.get("username");
        String userFullName = (String) body.get("userFullName");
        int rating = body.get("rating") != null ? ((Number) body.get("rating")).intValue() : 5;
        String comment = (String) body.get("comment");
        return ResponseEntity.ok(productService.submitReview(id, userId, username, userFullName, rating, comment));
    }
}
