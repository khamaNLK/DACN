package com.dacn.techstore.controller;

import com.dacn.techstore.model.Order;
import com.dacn.techstore.service.EmailNotificationService;
import com.dacn.techstore.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.util.*;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "*")
public class CartOrderController {

    @Autowired
    private OrderService orderService;

    @Autowired
    private EmailNotificationService emailNotificationService;

    @PostMapping
    public ResponseEntity<Order> createOrder(@RequestBody Order order) {
        Order created = orderService.createOrder(order);
        emailNotificationService.sendOrderEmail(created.getOrderCode(), "ORDER_PLACED");
        return ResponseEntity.ok(created);
    }

    @GetMapping
    public ResponseEntity<List<Order>> getAllOrders() {
        return ResponseEntity.ok(orderService.getAllOrders());
    }

    @GetMapping("/{code}")
    public ResponseEntity<?> getOrderByCode(@PathVariable String code) {
        Order o = orderService.getOrderByCode(code);
        if (o == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(o);
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Order>> getOrdersByUser(@PathVariable String userId) {
        return ResponseEntity.ok(orderService.getOrdersByUser(userId));
    }

    @PutMapping("/{code}/status")
    public ResponseEntity<?> updateStatus(@PathVariable String code, @RequestBody Map<String, String> body) {
        String status = body.get("status");
        boolean ok = orderService.updateOrderStatus(code, status);
        if (ok && "DANG_VAN_CHUYEN".equals(status)) {
            emailNotificationService.sendOrderEmail(code, "DISPATCHED");
        }
        return ResponseEntity.ok(Map.of("success", ok, "orderCode", code, "status", status));
    }

    @PostMapping("/{code}/cancel")
    public ResponseEntity<Map<String, Object>> cancelOrder(@PathVariable String code, @RequestBody(required = false) Map<String, String> body) {
        String reason = body != null ? body.getOrDefault("reason", "Khách hàng yêu cầu hủy đơn") : "Khách hàng yêu cầu hủy đơn";
        return ResponseEntity.ok(orderService.cancelOrder(code, reason));
    }

    @GetMapping(value = "/{code}/invoice", produces = MediaType.TEXT_HTML_VALUE)
    public ResponseEntity<String> getOrderInvoiceHtml(@PathVariable String code) {
        return ResponseEntity.ok(emailNotificationService.generateHtmlInvoice(code));
    }

    @GetMapping("/email-logs")
    public ResponseEntity<List<Map<String, String>>> getEmailLogs() {
        return ResponseEntity.ok(emailNotificationService.getSentEmailLogs());
    }

    @GetMapping("/export")
    public ResponseEntity<?> exportOrdersCsv(
            @RequestHeader(value = "X-User-Role", required = false) String role) {
        if (role == null || !Set.of("ROLE_ADMIN", "ROLE_WAREHOUSE_MANAGER", "ROLE_LOGISTICS").contains(role.trim().toUpperCase(Locale.ROOT))) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("success", false, "message", "Chỉ nhân sự quản trị mới có quyền xuất báo cáo đơn hàng & doanh thu (403)!"));
        }
        byte[] bytes = orderService.exportOrdersCsv().getBytes(StandardCharsets.UTF_8);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"techstore_bao_cao_don_hang_doanh_thu.csv\"")
                .contentType(MediaType.parseMediaType("text/csv; charset=UTF-8"))
                .body(bytes);
    }
}
