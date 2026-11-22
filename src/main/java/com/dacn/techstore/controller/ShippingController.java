package com.dacn.techstore.controller;

import com.dacn.techstore.service.ShippingCarrierService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/shipping")
@CrossOrigin(origins = "*")
public class ShippingController {

    @Autowired
    private ShippingCarrierService shippingCarrierService;

    @PostMapping("/calculate-rates")
    public ResponseEntity<List<ShippingCarrierService.ShippingRateOption>> calculateRates(@RequestBody Map<String, Object> req) {
        String fromWh = (String) req.getOrDefault("fromWarehouseCode", "WH-HCM");
        String destCity = (String) req.getOrDefault("destinationCity", "TP. Hồ Chí Minh");
        double weight = ((Number) req.getOrDefault("weightKg", 2.5)).doubleValue();
        double orderValue = ((Number) req.getOrDefault("orderValue", 5000000)).doubleValue();

        return ResponseEntity.ok(shippingCarrierService.compareCarrierRates(fromWh, destCity, weight, orderValue));
    }

    @GetMapping("/tracking/{orderCode}")
    public ResponseEntity<ShippingCarrierService.TrackingResponse> getTracking(@PathVariable String orderCode) {
        return ResponseEntity.ok(shippingCarrierService.getTrackingHistory(orderCode));
    }
}
