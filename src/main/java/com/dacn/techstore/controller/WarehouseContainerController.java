package com.dacn.techstore.controller;

import com.dacn.techstore.dto.IoTTrackingDTO;
import com.dacn.techstore.model.Container;
import com.dacn.techstore.model.Warehouse;
import com.dacn.techstore.service.IoTContainerService;
import com.dacn.techstore.service.MultiWarehouseService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@CrossOrigin(origins = "*")
public class WarehouseContainerController {

    private static final Set<String> IOT_AUTHORIZED_ROLES = Set.of(
            "ROLE_ADMIN",
            "ROLE_WAREHOUSE_MANAGER",
            "ROLE_LOGISTICS"
    );

    @Autowired
    private MultiWarehouseService warehouseService;

    @Autowired
    private IoTContainerService iotContainerService;

    private boolean isAuthorizedForIoT(String roleHeader) {
        return roleHeader != null && IOT_AUTHORIZED_ROLES.contains(roleHeader.trim().toUpperCase());
    }

    private ResponseEntity<Map<String, Object>> forbiddenResponse() {
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of(
                "success", false,
                "error", "FORBIDDEN_IOT_ACCESS",
                "message", "Truy cập bị từ chối (403): Phân hệ Đa kho nội bộ & Giám sát Cảm biến IoT chỉ dành cho nhân sự có thẩm quyền (Admin, Quản lý Kho, Điều phối viên Logistics)."
        ));
    }

    // --- PUBLIC WAREHOUSE ENDPOINTS (For Checkout Pickup & Shipping Calculation) ---
    @GetMapping("/api/warehouses")
    public ResponseEntity<List<Warehouse>> getAllWarehouses() {
        return ResponseEntity.ok(warehouseService.getAllWarehouses());
    }

    @GetMapping("/api/warehouses/{code}/stock/{productId}")
    public ResponseEntity<Map<String, Object>> getWarehouseStock(@PathVariable String code, @PathVariable String productId) {
        Map<String, Integer> dist = warehouseService.getProductStockDistribution(productId);
        int qty = dist.getOrDefault(code, 0);
        return ResponseEntity.ok(Map.of("warehouseCode", code, "productId", productId, "stockQuantity", qty));
    }

    @PostMapping("/api/warehouses/calculate-shipping")
    public ResponseEntity<Map<String, Object>> calculateShipping(@RequestBody Map<String, Object> req) {
        String whCode = (String) req.getOrDefault("warehouseCode", "WH-HCM");
        String city = (String) req.getOrDefault("customerCity", "TP. Hồ Chí Minh");
        double amount = ((Number) req.getOrDefault("orderSubtotal", 0)).doubleValue();
        return ResponseEntity.ok(warehouseService.calculateShipping(whCode, city, amount));
    }

    // --- RESTRICTED INTERNAL WAREHOUSE & IOT TELEMETRY ENDPOINTS (RBAC ENFORCED) ---
    @GetMapping("/api/warehouses/{code}/inventory")
    public ResponseEntity<?> getWarehouseInventory(
            @PathVariable String code,
            @RequestHeader(value = "X-User-Role", required = false) String userRole) {
        if (!isAuthorizedForIoT(userRole)) return forbiddenResponse();
        return ResponseEntity.ok(warehouseService.getWarehouseInventory(code));
    }

    @PostMapping("/api/warehouses/transfer-stock")
    public ResponseEntity<Map<String, Object>> transferStock(
            @RequestBody Map<String, Object> req,
            @RequestHeader(value = "X-User-Role", required = false) String userRole) {
        if (!isAuthorizedForIoT(userRole)) return forbiddenResponse();
        String productId = (String) req.get("productId");
        String fromCode = (String) req.get("fromWarehouseCode");
        String toCode = (String) req.get("toWarehouseCode");
        int qty = ((Number) req.getOrDefault("quantity", 0)).intValue();

        boolean ok = warehouseService.transferStock(productId, fromCode, toCode, qty);
        return ResponseEntity.ok(Map.of("success", ok, "message", ok ? "Điều chuyển hàng hóa giữa các kho thành công!" : "Lỗi điều chuyển: Số lượng tồn kho không đủ hoặc mã kho không hợp lệ"));
    }

    @GetMapping("/api/iot/overview")
    public ResponseEntity<?> getIoTOverview(
            @RequestHeader(value = "X-User-Role", required = false) String userRole) {
        if (!isAuthorizedForIoT(userRole)) return forbiddenResponse();
        IoTTrackingDTO.IoTNetworkOverview overview = iotContainerService.getNetworkOverview();
        return ResponseEntity.ok(Map.of(
                "totalWarehouses", overview.getTotalWarehouses(),
                "totalContainers", overview.getTotalContainers(),
                "activeInTransit", overview.getActiveInTransit(),
                "totalAlerts", overview.getTotalAlerts(),
                "warehouses", overview.getWarehouses(),
                "containers", overview.getContainers(),
                "thresholds", iotContainerService.getThresholds()
        ));
    }

    @GetMapping("/api/iot/thresholds")
    public ResponseEntity<?> getThresholds(
            @RequestHeader(value = "X-User-Role", required = false) String userRole) {
        if (!isAuthorizedForIoT(userRole)) return forbiddenResponse();
        return ResponseEntity.ok(iotContainerService.getThresholds());
    }

    @PutMapping("/api/iot/thresholds")
    public ResponseEntity<?> updateThresholds(
            @RequestBody Map<String, Object> body,
            @RequestHeader(value = "X-User-Role", required = false) String userRole) {
        if (!isAuthorizedForIoT(userRole)) return forbiddenResponse();
        double maxTemp = ((Number) body.getOrDefault("maxTempCelsius", Container.MAX_TEMP_CELSIUS)).doubleValue();
        double maxHum = ((Number) body.getOrDefault("maxHumidityPercent", Container.MAX_HUMIDITY_PERCENT)).doubleValue();
        double maxShock = ((Number) body.getOrDefault("maxShockGForce", Container.MAX_SHOCK_GFORCE)).doubleValue();
        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Đã cập nhật ngưỡng cảnh báo cảm biến IoT thành công!",
                "thresholds", iotContainerService.updateThresholds(maxTemp, maxHum, maxShock)
        ));
    }

    @GetMapping("/api/iot/containers")
    public ResponseEntity<?> getContainers(
            @RequestHeader(value = "X-User-Role", required = false) String userRole) {
        if (!isAuthorizedForIoT(userRole)) return forbiddenResponse();
        return ResponseEntity.ok(iotContainerService.getAllContainers());
    }

    @GetMapping("/api/iot/containers/{code}")
    public ResponseEntity<?> getContainerDetail(
            @PathVariable String code,
            @RequestHeader(value = "X-User-Role", required = false) String userRole) {
        if (!isAuthorizedForIoT(userRole)) return forbiddenResponse();
        Container c = iotContainerService.getContainerByCode(code);
        if (c == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(c);
    }

    @PostMapping("/api/iot/containers/{code}/step")
    public ResponseEntity<?> stepSimulation(
            @PathVariable String code,
            @RequestHeader(value = "X-User-Role", required = false) String userRole) {
        if (!isAuthorizedForIoT(userRole)) return forbiddenResponse();
        Container c = iotContainerService.stepSimulation(code);
        if (c == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(c);
    }

    @PostMapping("/api/iot/containers/{code}/anomaly")
    public ResponseEntity<?> triggerAnomaly(
            @PathVariable String code,
            @RequestBody Map<String, String> body,
            @RequestHeader(value = "X-User-Role", required = false) String userRole) {
        if (!isAuthorizedForIoT(userRole)) return forbiddenResponse();
        String anomalyType = body.getOrDefault("anomalyType", "OVERHEAT");
        Container c = iotContainerService.triggerAnomaly(code, anomalyType);
        if (c == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(c);
    }
}
