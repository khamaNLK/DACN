package com.dacn.techstore.controller;

import com.dacn.techstore.dto.IoTTrackingDTO;
import com.dacn.techstore.model.Container;
import com.dacn.techstore.model.Warehouse;
import com.dacn.techstore.service.IoTContainerService;
import com.dacn.techstore.service.MultiWarehouseService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin(origins = "*")
public class WarehouseContainerController {

    @Autowired
    private MultiWarehouseService warehouseService;

    @Autowired
    private IoTContainerService iotContainerService;

    // --- WAREHOUSE ENDPOINTS ---
    @GetMapping("/api/warehouses")
    public ResponseEntity<List<Warehouse>> getAllWarehouses() {
        return ResponseEntity.ok(warehouseService.getAllWarehouses());
    }

    @GetMapping("/api/warehouses/{code}/inventory")
    public ResponseEntity<List<Map<String, Object>>> getWarehouseInventory(@PathVariable String code) {
        return ResponseEntity.ok(warehouseService.getWarehouseInventory(code));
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

    @PostMapping("/api/warehouses/transfer-stock")
    public ResponseEntity<Map<String, Object>> transferStock(@RequestBody Map<String, Object> req) {
        String productId = (String) req.get("productId");
        String fromCode = (String) req.get("fromWarehouseCode");
        String toCode = (String) req.get("toWarehouseCode");
        int qty = ((Number) req.getOrDefault("quantity", 0)).intValue();

        boolean ok = warehouseService.transferStock(productId, fromCode, toCode, qty);
        return ResponseEntity.ok(Map.of("success", ok, "message", ok ? "Điều chuyển hàng hóa giữa các kho thành công!" : "Lỗi điều chuyển: Số lượng tồn kho không đủ hoặc mã kho không hợp lệ"));
    }

    // --- IOT CONTAINER TELEMETICS ENDPOINTS ---
    @GetMapping("/api/iot/overview")
    public ResponseEntity<IoTTrackingDTO.IoTNetworkOverview> getIoTOverview() {
        return ResponseEntity.ok(iotContainerService.getNetworkOverview());
    }

    @GetMapping("/api/iot/containers")
    public ResponseEntity<List<Container>> getContainers() {
        return ResponseEntity.ok(iotContainerService.getAllContainers());
    }

    @GetMapping("/api/iot/containers/{code}")
    public ResponseEntity<?> getContainerDetail(@PathVariable String code) {
        Container c = iotContainerService.getContainerByCode(code);
        if (c == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(c);
    }

    @PostMapping("/api/iot/containers/{code}/step")
    public ResponseEntity<?> stepSimulation(@PathVariable String code) {
        Container c = iotContainerService.stepSimulation(code);
        if (c == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(c);
    }

    @PostMapping("/api/iot/containers/{code}/anomaly")
    public ResponseEntity<?> triggerAnomaly(@PathVariable String code, @RequestBody Map<String, String> body) {
        String anomalyType = body.getOrDefault("anomalyType", "OVERHEAT");
        Container c = iotContainerService.triggerAnomaly(code, anomalyType);
        if (c == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(c);
    }
}
