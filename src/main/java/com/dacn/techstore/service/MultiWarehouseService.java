package com.dacn.techstore.service;

import com.dacn.techstore.model.Product;
import com.dacn.techstore.model.StockMovement;
import com.dacn.techstore.model.Warehouse;
import com.dacn.techstore.repository.DataStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class MultiWarehouseService {

    @Autowired
    private DataStore dataStore;

    public List<Warehouse> getAllWarehouses() {
        return new ArrayList<>(dataStore.getWarehouses().values());
    }

    public Warehouse getWarehouseByCode(String code) {
        return dataStore.getWarehouses().get(code);
    }

    public Map<String, Integer> getProductStockDistribution(String productId) {
        Product p = dataStore.getProducts().get(productId);
        if (p == null) return Collections.emptyMap();
        return p.getWarehouseStock();
    }

    public synchronized boolean transferStock(String productId, String fromWarehouseCode, String toWarehouseCode, int quantity) {
        Product p = dataStore.getProducts().get(productId);
        if (p == null || quantity <= 0 || fromWarehouseCode == null || toWarehouseCode == null
                || fromWarehouseCode.equals(toWarehouseCode)
                || !dataStore.getWarehouses().containsKey(fromWarehouseCode)
                || !dataStore.getWarehouses().containsKey(toWarehouseCode)) {
            return false;
        }

        Map<String, Integer> stock = p.getWarehouseStock();
        int currentFrom = stock.getOrDefault(fromWarehouseCode, 0);
        if (currentFrom < quantity) return false;

        int currentTo = stock.getOrDefault(toWarehouseCode, 0);
        stock.put(fromWarehouseCode, currentFrom - quantity);
        stock.put(toWarehouseCode, currentTo + quantity);
        p.setTotalStock(stock.values().stream().mapToInt(Integer::intValue).sum());
        p.setVersion(p.getVersion() + 1);

        String now = LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm"));
        String batch = "TRF-" + System.currentTimeMillis() % 100000;
        dataStore.getStockMovements().add(0, new StockMovement(
                "STK-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(),
                p.getId(), p.getCode(), p.getName(), fromWarehouseCode,
                "TRANSFER_OUT", currentFrom, -quantity, currentFrom - quantity,
                batch, "Điều chuyển sang kho " + toWarehouseCode, "warehouse_mgr", now
        ));
        dataStore.getStockMovements().add(0, new StockMovement(
                "STK-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(),
                p.getId(), p.getCode(), p.getName(), toWarehouseCode,
                "TRANSFER_IN", currentTo, quantity, currentTo + quantity,
                batch, "Nhận hàng điều chuyển từ kho " + fromWarehouseCode, "warehouse_mgr", now
        ));

        // Realistic pallet occupancy delta (~10 devices per shipping pallet)
        int palletDelta = Math.max(1, (int) Math.ceil(quantity / 10.0));
        Warehouse fromWh = dataStore.getWarehouses().get(fromWarehouseCode);
        Warehouse toWh = dataStore.getWarehouses().get(toWarehouseCode);
        if (fromWh != null) {
            fromWh.setOccupiedPallets(Math.max(100, fromWh.getOccupiedPallets() - palletDelta));
        }
        if (toWh != null) {
            toWh.setOccupiedPallets(Math.min(toWh.getCapacityPallets(), toWh.getOccupiedPallets() + palletDelta));
        }
        return true;
    }

    public List<Map<String, Object>> getWarehouseInventory(String warehouseCode) {
        List<Map<String, Object>> result = new ArrayList<>();
        for (Product p : dataStore.getProducts().values()) {
            int qty = p.getWarehouseStock().getOrDefault(warehouseCode, 0);
            if (qty > 0) {
                Map<String, Object> item = new HashMap<>();
                item.put("id", p.getId());
                item.put("code", p.getCode());
                item.put("name", p.getName());
                item.put("category", p.getCategory());
                item.put("brand", p.getBrand());
                item.put("price", p.getPrice());
                item.put("stock", qty);
                result.add(item);
            }
        }
        result.sort((a, b) -> Integer.compare((Integer) b.get("stock"), (Integer) a.get("stock")));
        return result;
    }

    public Map<String, Object> calculateShipping(String warehouseCode, String customerCity, double orderSubtotal) {
        Map<String, Object> res = new HashMap<>();
        Warehouse wh = dataStore.getWarehouses().get(warehouseCode);
        if (wh == null) {
            wh = dataStore.getWarehouses().get("WH-HCM"); // Default to Southern Hub
        }

        double fee = 45000;
        int estimatedDays = 2;
        String carrier = "GHTK (Giao Hàng Tiết Kiệm Express)";

        if (customerCity != null && customerCity.equalsIgnoreCase(wh.getProvince())) {
            fee = 25000;
            estimatedDays = 1;
            carrier = "GHN (Giao Hàng Nhanh Nội Thành - Siêu Tốc Trong Ngày)";
        } else if (orderSubtotal >= 15000000) {
            fee = 0; // Miễn phí giao hàng cho đơn lớn hoặc build PC
            carrier = "TechStore Logistics Express (Miễn phí toàn quốc)";
        }

        res.put("shippingFee", fee);
        res.put("estimatedDays", estimatedDays);
        res.put("carrier", carrier);
        res.put("fromWarehouseName", wh.getName());
        return res;
    }
}
