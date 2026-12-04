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

    private static final Set<String> VALID_ORDER_STATUSES = Set.of(
            "CHO_XAC_NHAN", "DANG_XU_LY", "DANG_VAN_CHUYEN", "HOAN_THANH", "DA_HUY"
    );

    public synchronized Order createOrder(Order req) {
        if (req == null || req.getItems() == null || req.getItems().isEmpty()) {
            throw new IllegalArgumentException("Giỏ hàng đang trống! Không thể khởi tạo đơn hàng.");
        }
        String shippingMethod = (req.getShippingMethod() != null && !req.getShippingMethod().isEmpty())
                ? req.getShippingMethod().trim().toUpperCase(Locale.ROOT) : "GIAO_TAN_NOI";
        req.setShippingMethod(shippingMethod);

        if ("GIAO_TAN_NOI".equals(shippingMethod)
                && (req.getShippingAddress() == null || req.getShippingAddress().trim().length() < 5)) {
            throw new IllegalArgumentException("Vui lòng nhập đầy đủ địa chỉ giao hàng (tối thiểu 5 ký tự)!");
        }

        // Determine primary fulfillment warehouse based on BOPIS or nearest hub to shipping city
        String primaryWh = req.getPickupWarehouseId();
        if (!"NHAN_TAI_KHO".equals(shippingMethod) || primaryWh == null || !dataStore.getWarehouses().containsKey(primaryWh)) {
            primaryWh = resolveNearestWarehouse(req.getShippingCity());
            req.setPickupWarehouseId(primaryWh);
        }
        if (dataStore.getWarehouses().containsKey(primaryWh)) {
            req.setPickupWarehouseName(dataStore.getWarehouses().get(primaryWh).getName());
        }

        // PHASE 1: Atomic Pre-Validation (Authoritative Server Pricing + Prevent Overselling)
        double subtotal = 0;
        boolean needsInterWarehouseTransfer = false;
        for (CartItem item : req.getItems()) {
            if (item.getQuantity() <= 0) {
                throw new IllegalArgumentException("Số lượng đặt mua phải lớn hơn 0!");
            }
            Product p = dataStore.getProducts().get(item.getProductId());
            if (p == null) {
                throw new IllegalArgumentException("Sản phẩm [" + item.getProductId() + "] không còn tồn tại trong hệ thống!");
            }
            int currentNationalStock = p.getWarehouseStock().values().stream().mapToInt(Integer::intValue).sum();
            p.setTotalStock(currentNationalStock);
            if (item.getQuantity() > currentNationalStock) {
                throw new IllegalArgumentException(String.format(
                        "Không đủ tồn kho: Sản phẩm [%s] chỉ còn %d chiếc trên toàn quốc (bạn đang đặt %d chiếc)!",
                        p.getName(), currentNationalStock, item.getQuantity()
                ));
            }
            if (p.getWarehouseStock().getOrDefault(primaryWh, 0) < item.getQuantity()) {
                needsInterWarehouseTransfer = true;
            }
            // Authoritative server-side price & product info (prevent client-side price tampering)
            item.setPrice(p.getPrice());
            item.setProductName(p.getName());
            item.setCategory(p.getCategory());
            if (p.getImageUrl() != null) item.setImageUrl(p.getImageUrl());
            subtotal += p.getPrice() * item.getQuantity();
        }

        String code = "TS-" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd")) + "-" + (100 + dataStore.getOrders().size() + 1);
        req.setId("ORD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        req.setOrderCode(code);
        req.setCreatedAt(LocalDateTime.now().format(DateTimeFormatter.ofPattern("HH:mm:ss dd/MM/yyyy")));
        req.setSubtotal(subtotal);

        if (needsInterWarehouseTransfer) {
            String notePrefix = (req.getNote() != null && !req.getNote().isEmpty()) ? (req.getNote() + " | ") : "";
            req.setNote(notePrefix + "Hệ thống tự động gom bổ sung tồn kho từ kho vùng lân cận về " + primaryWh);
        }

        // Validate & apply voucher with payment-method rules
        double discount = 0;
        if (req.getVoucherCode() != null && !req.getVoucherCode().trim().isEmpty()) {
            Map<String, Object> vRes = promotionService.applyVoucher(req.getVoucherCode(), subtotal, req.getPaymentMethod());
            if (Boolean.TRUE.equals(vRes.get("valid"))) {
                discount = ((Number) vRes.get("discountAmount")).doubleValue();
                req.setVoucherCode((String) vRes.get("voucherCode"));
            } else {
                throw new IllegalArgumentException((String) vRes.getOrDefault("message", "Mã giảm giá không hợp lệ cho đơn hàng này!"));
            }
        }
        req.setDiscountAmount(discount);

        // Calculate authoritative shipping fee (honor chosen carrier fee when valid)
        double shipFee = 0;
        if ("GIAO_TAN_NOI".equals(shippingMethod)) {
            if (subtotal >= 15000000) {
                shipFee = 0;
            } else if (req.getShippingFee() > 0 && req.getShippingFee() <= 200000) {
                shipFee = req.getShippingFee();
            } else {
                Map<String, Object> shipCalc = warehouseService.calculateShipping(primaryWh, req.getShippingCity(), subtotal);
                shipFee = ((Number) shipCalc.get("shippingFee")).doubleValue();
            }
        }
        req.setShippingFee(shipFee);
        req.setTotalAmount(Math.max(0, subtotal + shipFee - discount));

        // PHASE 2: Atomic Stock Deduction & StockMovement Audit Trail
        String nowShort = LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm"));
        for (CartItem item : req.getItems()) {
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
                dataStore.getStockMovements().add(0, new StockMovement(
                        "STK-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(),
                        p.getId(), p.getCode(), p.getName(), primaryWh,
                        "ORDER_DEDUCT", oldTotal, newTotal - oldTotal, newTotal,
                        code, "Trừ tồn kho tự động theo đơn hàng #" + code,
                        req.getCustomerName() != null ? req.getCustomerName() : "customer", nowShort
                ));
            }
        }

        req.setPaymentStatus("CHO_THANH_TOAN");
        req.setOrderStatus("CHO_XAC_NHAN");

        dataStore.getOrders().put(code, req);
        dbPersistenceService.saveOrder(req);
        return req;
    }

    public String resolveNearestWarehouse(String shippingCity) {
        String city = shippingCity != null ? shippingCity.toLowerCase(Locale.ROOT) : "";
        if (city.contains("hà nội") || city.contains("bắc")) return "WH-HN";
        if (city.contains("hải phòng") || city.contains("quảng ninh")) return "WH-HP";
        if (city.contains("đà nẵng") || city.contains("huế") || city.contains("trung")) return "WH-DN";
        if (city.contains("cần thơ") || city.contains("tây")) return "WH-CT";
        return "WH-HCM";
    }

    public List<Order> getAllOrders() {
        List<Order> list = new ArrayList<>(dataStore.getOrders().values());
        list.sort((a, b) -> String.valueOf(b.getOrderCode()).compareTo(String.valueOf(a.getOrderCode())));
        return list;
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

    public synchronized Map<String, Object> updateOrderStatusValidated(String orderCode, String newStatusRaw) {
        Order o = dataStore.getOrders().get(orderCode);
        if (o == null) {
            return Map.of("success", false, "message", "Không tìm thấy đơn hàng #" + orderCode);
        }
        String cur = o.getOrderStatus() != null ? o.getOrderStatus().toUpperCase(Locale.ROOT) : "CHO_XAC_NHAN";
        String next = newStatusRaw != null ? newStatusRaw.trim().toUpperCase(Locale.ROOT) : "";
        if (!VALID_ORDER_STATUSES.contains(next)) {
            return Map.of("success", false, "message", "Trạng thái đơn hàng không hợp lệ: " + next);
        }
        if (cur.equals(next)) {
            return Map.of("success", true, "orderCode", orderCode, "status", cur, "message", "Trạng thái không thay đổi.");
        }

        // Strict Real-World Order Lifecycle State Machine
        if ("DA_HUY".equals(cur)) {
            return Map.of("success", false, "message", "Đơn hàng #" + orderCode + " đã HỦY (trạng thái kết thúc), không thể mở lại! Khách hàng cần tạo đơn mới.");
        }
        if ("HOAN_THANH".equals(cur)) {
            return Map.of("success", false, "message", "Đơn hàng #" + orderCode + " đã HOÀN THÀNH bàn giao, không thể thay đổi trạng thái hoặc hủy đơn!");
        }
        if ("DANG_VAN_CHUYEN".equals(cur) && ("CHO_XAC_NHAN".equals(next) || "DANG_XU_LY".equals(next) || "DA_HUY".equals(next))) {
            return Map.of("success", false, "message", "Đơn hàng #" + orderCode + " đã bàn giao cho đơn vị vận chuyển, không thể quay ngược trạng thái hoặc hủy trực tiếp!");
        }
        if ("CHO_XAC_NHAN".equals(cur) && "HOAN_THANH".equals(next)) {
            return Map.of("success", false, "message", "Không thể nhảy cóc trực tiếp từ Chờ xác nhận sang Hoàn thành! Vui lòng chuyển qua Đang xử lý kho trước.");
        }

        if ("DA_HUY".equals(next)) {
            restoreOrderStock(o);
            o.setOrderStatus("DA_HUY");
            if ("DA_THANH_TOAN".equalsIgnoreCase(o.getPaymentStatus())) {
                o.setPaymentStatus("CHO_HOAN_TIEN");
            }
            dbPersistenceService.cancelOrderInDb(orderCode, o.getItems(), o.getPickupWarehouseId());
            String refundNote = "CHO_HOAN_TIEN".equals(o.getPaymentStatus()) ? " Yêu cầu hoàn tiền thanh toán online đã được ghi nhận." : "";
            return Map.of("success", true, "orderCode", orderCode, "status", "DA_HUY", "paymentStatus", o.getPaymentStatus(), "message", "Đã hủy đơn #" + orderCode + " và hoàn trả tồn kho!" + refundNote);
        }

        if ("HOAN_THANH".equals(next)) {
            o.setPaymentStatus("DA_THANH_TOAN");
        }
        o.setOrderStatus(next);
        dbPersistenceService.updateOrderStatusInDb(orderCode, next, o.getPaymentStatus());
        return Map.of("success", true, "orderCode", orderCode, "status", next, "message", "Đã cập nhật trạng thái đơn #" + orderCode + " → " + next);
    }

    public boolean updateOrderStatus(String orderCode, String newStatus) {
        return Boolean.TRUE.equals(updateOrderStatusValidated(orderCode, newStatus).get("success"));
    }

    public synchronized Map<String, Object> cancelOrder(String orderCode, String reason) {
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
        if ("DA_THANH_TOAN".equalsIgnoreCase(o.getPaymentStatus())) {
            o.setPaymentStatus("CHO_HOAN_TIEN");
        }
        dbPersistenceService.cancelOrderInDb(orderCode, o.getItems(), o.getPickupWarehouseId());
        String refundNote = "CHO_HOAN_TIEN".equals(o.getPaymentStatus()) ? " Yêu cầu hoàn tiền thanh toán online đã được ghi nhận." : "";
        return Map.of(
                "success", true,
                "orderCode", orderCode,
                "status", "DA_HUY",
                "paymentStatus", o.getPaymentStatus(),
                "message", "Đã hủy đơn hàng #" + orderCode + " và hoàn trả tồn kho về hệ thống thành công!" + refundNote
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
