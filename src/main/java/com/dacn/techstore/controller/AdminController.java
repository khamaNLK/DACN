package com.dacn.techstore.controller;

import com.dacn.techstore.model.Container;
import com.dacn.techstore.model.Order;
import com.dacn.techstore.model.Product;
import com.dacn.techstore.model.User;
import com.dacn.techstore.model.Warehouse;
import com.dacn.techstore.repository.DataStore;
import com.dacn.techstore.service.DatabasePersistenceService;
import com.dacn.techstore.service.DatabaseSyncService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {

    @Autowired
    private DataStore dataStore;

    @Autowired
    private DatabaseSyncService databaseSyncService;

    @Autowired
    private DatabasePersistenceService databasePersistenceService;

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();

        double totalRevenue = 0;
        int paidOrders = 0;
        for (Order o : dataStore.getOrders().values()) {
            if ("DA_THANH_TOAN".equalsIgnoreCase(o.getPaymentStatus())) {
                totalRevenue += o.getTotalAmount();
                paidOrders++;
            }
        }

        int totalProducts = dataStore.getProducts().size();
        int totalWarehouses = dataStore.getWarehouses().size();
        int totalContainers = dataStore.getContainers().size();

        int activeContainers = 0;
        int activeAlerts = 0;
        for (Container c : dataStore.getContainers().values()) {
            if ("IN_TRANSIT".equalsIgnoreCase(c.getStatus())) activeContainers++;
            if (c.isAlertTriggered()) activeAlerts++;
        }

        int totalPallets = 0;
        int occupiedPallets = 0;
        for (Warehouse wh : dataStore.getWarehouses().values()) {
            totalPallets += wh.getCapacityPallets();
            occupiedPallets += wh.getOccupiedPallets();
        }

        List<Product> lowStock = new ArrayList<>();
        for (Product p : dataStore.getProducts().values()) {
            if (p.getTotalStock() <= 10) {
                lowStock.add(p);
            }
        }

        stats.put("totalRevenue", totalRevenue);
        stats.put("totalOrders", dataStore.getOrders().size());
        stats.put("paidOrders", paidOrders);
        stats.put("totalProducts", totalProducts);
        stats.put("totalWarehouses", totalWarehouses);
        stats.put("totalContainers", totalContainers);
        stats.put("activeContainersInTransit", activeContainers);
        stats.put("activeIoTAlerts", activeAlerts);
        stats.put("warehouseTotalCapacityPallets", totalPallets);
        stats.put("warehouseOccupiedPallets", occupiedPallets);
        stats.put("nationalOccupancyRate", (int) Math.round(((double) occupiedPallets / totalPallets) * 100));
        stats.put("lowStockProducts", lowStock);

        return ResponseEntity.ok(stats);
    }

    @GetMapping("/system-info")
    public ResponseEntity<Map<String, Object>> getSystemInfo() {
        Map<String, Object> info = new HashMap<>();
        info.put("projectName", "Hệ Thống Thương Mại Điện Tử & Quản Trị Đa Kho TechStore");
        info.put("student", "Nguyễn Lữ Khâm - 1250080079 - 12_ĐH_CNPM1");
        info.put("supervisor", "ThS. Nguyễn Thanh Truyền");
        info.put("university", "Trường Đại học Tài nguyên và Môi trường TP.HCM");
        info.put("backendFramework", "Java Spring Boot 3.3.4 (Java 26 / 17 LTS)");
        info.put("databaseArchitecture", "Dual-Database: SQL Server (Giao dịch, Giỏ hàng, Đơn hàng) + PostgreSQL / PostGIS (Mạng lưới Đa kho, IoT Container)");
        info.put("activeProfile", "Production Dual-DB ready & High-Speed In-Memory Resilient DataStore");
        info.put("iotSensorProtocol", "Simulated Telematics (GPS, Nhiệt độ, Độ ẩm, Rung chấn G-Force, Khóa cửa)");
        info.put("paymentGateways", "VNPay (HMAC-SHA512) & MoMo (HMAC-SHA256) Sandbox API");
        info.put("carriersIntegrated", "GHTK Express, GHN Logistics, Viettel Post");
        return ResponseEntity.ok(info);
    }

    @PostMapping("/database/sync")
    public ResponseEntity<DatabaseSyncService.SyncAuditReport> triggerDatabaseSync() {
        return ResponseEntity.ok(databaseSyncService.performReconciliationSync());
    }

    @GetMapping("/users")
    public ResponseEntity<?> listUsers(
            @RequestHeader(value = "X-User-Role", required = false) String role) {
        if (role == null || !Set.of("ROLE_ADMIN", "ROLE_WAREHOUSE_MANAGER", "ROLE_LOGISTICS").contains(role.trim().toUpperCase(Locale.ROOT))) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("success", false, "message", "Chỉ nhân sự quản trị mới có quyền xem danh sách tài khoản (403)!"));
        }
        List<Map<String, Object>> out = new ArrayList<>();
        for (User u : dataStore.getUsers().values()) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", u.getId());
            m.put("username", u.getUsername());
            m.put("fullName", u.getFullName());
            m.put("email", u.getEmail());
            m.put("phone", u.getPhone());
            m.put("address", u.getAddress());
            m.put("role", u.getRole());
            m.put("avatarUrl", u.getAvatar());
            out.add(m);
        }
        return ResponseEntity.ok(out);
    }

    @PutMapping("/users/{userId}/role")
    public ResponseEntity<?> updateUserRole(
            @PathVariable String userId,
            @RequestBody Map<String, String> body,
            @RequestHeader(value = "X-User-Role", required = false) String role) {
        if (role == null || !"ROLE_ADMIN".equalsIgnoreCase(role.trim())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("success", false, "message", "Chỉ Quản Trị Viên tối cao (ROLE_ADMIN) mới có quyền thay đổi phân quyền RBAC!"));
        }
        User u = dataStore.getUsers().get(userId);
        if (u == null) {
            return ResponseEntity.status(404).body(Map.of("success", false, "message", "Không tìm thấy tài khoản " + userId));
        }
        String newRole = body.getOrDefault("role", "ROLE_CUSTOMER").trim().toUpperCase(Locale.ROOT);
        if (!Set.of("ROLE_CUSTOMER", "ROLE_ADMIN", "ROLE_WAREHOUSE_MANAGER", "ROLE_LOGISTICS").contains(newRole)) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Vai trò RBAC không hợp lệ: " + newRole));
        }
        u.setRole(newRole);
        databasePersistenceService.saveUser(u);
        Map<String, Object> safeUser = new LinkedHashMap<>();
        safeUser.put("id", u.getId());
        safeUser.put("username", u.getUsername());
        safeUser.put("fullName", u.getFullName());
        safeUser.put("email", u.getEmail());
        safeUser.put("role", u.getRole());
        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Đã cập nhật quyền RBAC của tài khoản [" + u.getUsername() + "] thành " + newRole + "!",
                "user", safeUser
        ));
    }
}
