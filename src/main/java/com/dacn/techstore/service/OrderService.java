package com.dacn.techstore.service;

import com.dacn.techstore.model.CartItem;
import com.dacn.techstore.model.Order;
import com.dacn.techstore.model.Product;
import com.dacn.techstore.model.StockMovement;
import com.dacn.techstore.repository.DataStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class OrderService {

    @Autowired
    private DataStore dataStore;

    @Autowired
    private PromotionService promotionService;

    @Autowired
    private MultiWarehouseService warehouseService;

    @Autowired
    private DatabasePersistenceService dbPersistenceService;

    public Order createOrder(Order req) {
        String code = "TS-" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd")) + "-" + (100 + dataStore.getOrders().size() + 1);
        req.setId("ORD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        req.setOrderCode(code);
        req.setCreatedAt(LocalDateTime.now().format(DateTimeFormatter.ofPattern("HH:mm:ss dd/MM/yyyy")));

        // Determine primary fulfillment warehouse
        String primaryWh = req.getPickupWarehouseId();
        if (primaryWh == null || primaryWh.isEmpty()) {
            String city = req.getShippingCity() != null ? req.getShippingCity().toLowerCase(Locale.ROOT) : "";
            if (city.contains("hà nội") || city.contains("bắc")) primaryWh = "WH-HN";
            else if (city.contains("hải phòng") || city.contains("quảng ninh")) primaryWh = "WH-HP";
            else if (city.contains("đà nẵng") || city.contains("huế") || city.contains("trung")) primaryWh = "WH-DN";
            else if (city.contains("cần thơ") || city.contains("tây")) primaryWh = "WH-CT";
            else primaryWh = "WH-HCM";
            req.setPickupWarehouseId(primaryWh);
        }
        if (dataStore.getWarehouses().containsKey(primaryWh)) {
            req.setPickupWarehouseName(dataStore.getWarehouses().get(primaryWh).getName());
        }

        // Validate and deduct stock across warehouses
        double subtotal = 0;
        for (CartItem item : req.getItems()) {
            subtotal += item.getPrice() * item.getQuantity();

            Product p = dataStore.getProducts().get(item.getProductId());
            if (p != null) {
                int oldTotal = p.getTotalStock();
                int needed = item.getQuantity();
                Map<String, Integer> whStock = p.getWarehouseStock();
                int availInPrimary = whStock.getOrDefault(primaryWh, 0);
                if (availInPrimary >= needed) {
                    whStock.put(primaryWh, availInPrimary - needed);
                } else {
                    int remaining = needed - availInPrimary;
                    whStock.put(primaryWh, 0);
                    for (Map.Entry<String, Integer> entry : whStock.entrySet()) {
                        if (remaining <= 0) break;
                        int take = Math.min(entry.getValue(), remaining);
                        entry.setValue(entry.getValue() - take);
                        remaining -= take;
                    }
                }
                int newTotal = whStock.values().stream().mapToInt(Integer::intValue).sum();
                p.setTotalStock(newTotal);
                p.setVersion(p.getVersion() + 1);
                String nowShort = LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm"));
                dataStore.getStockMovements().add(0, new StockMovement(
                        "STK-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(),
                        p.getId(), p.getCode(), p.getName(), primaryWh,
                        "ORDER_DEDUCT", oldTotal, newTotal - oldTotal, newTotal,
                        code, "Trừ tồn kho tự động theo đơn hàng #" + code,
                        req.getCustomerName() != null ? req.getCustomerName() : "customer", nowShort
                ));
            }
        }
        req.setSubtotal(subtotal);

        // Apply voucher if present
        double discount = 0;
        if (req.getVoucherCode() != null && !req.getVoucherCode().trim().isEmpty()) {
            Map<String, Object> vRes = promotionService.applyVoucher(req.getVoucherCode(), subtotal);
            if (Boolean.TRUE.equals(vRes.get("valid"))) {
                discount = (Double) vRes.get("discountAmount");
            }
        }
        req.setDiscountAmount(discount);

        // Calculate shipping
        double shipFee = 0;
        if ("GIAO_TAN_NOI".equalsIgnoreCase(req.getShippingMethod())) {
            Map<String, Object> shipCalc = warehouseService.calculateShipping(req.getPickupWarehouseId(), req.getShippingCity(), subtotal);
            shipFee = ((Number) shipCalc.get("shippingFee")).doubleValue();
        } else {
            shipFee = 0; // BOPIS - nhận tại kho miễn phí ship hoàn toàn
        }
        req.setShippingFee(shipFee);

        double total = Math.max(0, subtotal + shipFee - discount);
        req.setTotalAmount(total);

        // Initial statuses
        if ("COD".equalsIgnoreCase(req.getPaymentMethod())) {
            req.setPaymentStatus("CHO_THANH_TOAN");
            req.setOrderStatus("CHO_XAC_NHAN");
        } else {
            req.setPaymentStatus("CHO_THANH_TOAN");
            req.setOrderStatus("CHO_XAC_NHAN");
        }

        dataStore.getOrders().put(code, req);
        dbPersistenceService.saveOrder(req);
        return req;
    }

    public List<Order> getAllOrders() {
        return new ArrayList<>(dataStore.getOrders().values());
    }

    public Order getOrderByCode(String code) {
        return dataStore.getOrders().get(code);
    }

    public List<Order> getOrdersByUser(String userId) {
        List<Order> res = new ArrayList<>();
        for (Order o : dataStore.getOrders().values()) {
            if (userId != null && userId.equals(o.getUserId())) {
                res.add(o);
            }
        }
        return res;
    }

    public boolean updateOrderStatus(String orderCode, String newStatus) {
        Order o = dataStore.getOrders().get(orderCode);
        if (o != null) {
            if ("DA_HUY".equalsIgnoreCase(newStatus) && !"DA_HUY".equalsIgnoreCase(o.getOrderStatus())) {
                restoreOrderStock(o);
            }
            if ("HOAN_THANH".equalsIgnoreCase(newStatus)) {
                o.setPaymentStatus("DA_THANH_TOAN");
            }
            o.setOrderStatus(newStatus);
            dbPersistenceService.updateOrderStatusInDb(orderCode, newStatus, o.getPaymentStatus());
            return true;
        }
        return false;
    }

    public Map<String, Object> cancelOrder(String orderCode, String reason) {
        Order o = dataStore.getOrders().get(orderCode);
        if (o == null) {
            return Map.of("success", false, "message", "Không tìm thấy đơn hàng #" + orderCode);
        }
        if ("HOAN_THANH".equalsIgnoreCase(o.getOrderStatus()) || "DANG_VAN_CHUYEN".equalsIgnoreCase(o.getOrderStatus())) {
            return Map.of("success", false, "message", "Đơn hàng đã bàn giao vận chuyển hoặc hoàn thành, không thể hủy trực tiếp!");
        }
        if ("DA_HUY".equalsIgnoreCase(o.getOrderStatus())) {
            return Map.of("success", false, "message", "Đơn hàng này đã được hủy trước đó.");
        }
        restoreOrderStock(o);
        o.setOrderStatus("DA_HUY");
        dbPersistenceService.cancelOrderInDb(orderCode, o.getItems(), o.getPickupWarehouseId());
        return Map.of(
                "success", true,
                "orderCode", orderCode,
                "status", "DA_HUY",
                "message", "Đã hủy đơn hàng #" + orderCode + " và hoàn trả tồn kho về hệ thống thành công!"
        );
    }

    private void restoreOrderStock(Order o) {
        String whCode = (o.getPickupWarehouseId() != null && !o.getPickupWarehouseId().isEmpty()) ? o.getPickupWarehouseId() : "WH-HCM";
        String nowShort = LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm"));
        for (CartItem item : o.getItems()) {
            Product p = dataStore.getProducts().get(item.getProductId());
            if (p != null) {
                Map<String, Integer> whStock = p.getWarehouseStock();
                int beforeWh = whStock.getOrDefault(whCode, 0);
                whStock.put(whCode, beforeWh + item.getQuantity());
                p.setTotalStock(whStock.values().stream().mapToInt(Integer::intValue).sum());
                p.setVersion(p.getVersion() + 1);
                dataStore.getStockMovements().add(0, new StockMovement(
                        "STK-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(),
                        p.getId(), p.getCode(), p.getName(), whCode,
                        "ORDER_RESTORE", beforeWh, item.getQuantity(), beforeWh + item.getQuantity(),
                        o.getOrderCode(), "Hoàn trả tồn kho do hủy đơn #" + o.getOrderCode(),
                        "system", nowShort
                ));
            }
        }
    }

    public String exportOrdersCsv() {
        StringBuilder sb = new StringBuilder("\uFEFF");
        sb.append("OrderCode,CreatedAt,CustomerName,CustomerPhone,ShippingMethod,Warehouse,Subtotal,ShippingFee,DiscountAmount,TotalAmount,VoucherCode,PaymentMethod,PaymentStatus,OrderStatus\n");
        for (Order o : getAllOrders()) {
            sb.append(csvEsc(o.getOrderCode())).append(",")
              .append(csvEsc(o.getCreatedAt())).append(",")
              .append(csvEsc(o.getCustomerName())).append(",")
              .append(csvEsc(o.getCustomerPhone())).append(",")
              .append(csvEsc(o.getShippingMethod())).append(",")
              .append(csvEsc(o.getPickupWarehouseName())).append(",")
              .append(Math.round(o.getSubtotal())).append(",")
              .append(Math.round(o.getShippingFee())).append(",")
              .append(Math.round(o.getDiscountAmount())).append(",")
              .append(Math.round(o.getTotalAmount())).append(",")
              .append(csvEsc(o.getVoucherCode())).append(",")
              .append(csvEsc(o.getPaymentMethod())).append(",")
              .append(csvEsc(o.getPaymentStatus())).append(",")
              .append(csvEsc(o.getOrderStatus())).append("\n");
        }
        return sb.toString();
    }

    private String csvEsc(Object v) {
        if (v == null) return "";
        String s = String.valueOf(v).replace("\r", " ").replace("\n", " ");
        return (s.contains(",") || s.contains("\"") || s.contains(";")) ? "\"" + s.replace("\"", "\"\"") + "\"" : s;
    }
}
