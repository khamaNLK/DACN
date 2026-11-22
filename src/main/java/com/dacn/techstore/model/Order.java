package com.dacn.techstore.model;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class Order {
    private String id;
    private String orderCode;
    private String userId;
    private String customerName;
    private String customerPhone;
    private String customerEmail;
    private String shippingAddress;
    private String shippingCity;
    private String shippingMethod; // "GIAO_TAN_NOI", "NHAN_TAI_KHO"
    private String pickupWarehouseId;
    private String pickupWarehouseName;

    private List<CartItem> items = new ArrayList<>();
    private double subtotal;
    private double shippingFee;
    private double discountAmount;
    private double totalAmount;

    private String voucherCode;
    private String paymentMethod; // "VNPAY", "MOMO", "COD", "BANK_TRANSFER"
    private String paymentStatus; // "CHO_THANH_TOAN", "DA_THANH_TOAN", "THAT_BAI"
    private String paymentTransactionRef;
    private String orderStatus;   // "CHO_XAC_NHAN", "DANG_XU_LY", "DANG_VAN_CHUYEN", "HOAN_THANH", "DA_HUY"

    private String createdAt;
    private String note;

    public Order() {
        this.createdAt = LocalDateTime.now().toString();
    }

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getOrderCode() { return orderCode; }
    public void setOrderCode(String orderCode) { this.orderCode = orderCode; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }

    public String getCustomerPhone() { return customerPhone; }
    public void setCustomerPhone(String customerPhone) { this.customerPhone = customerPhone; }

    public String getCustomerEmail() { return customerEmail; }
    public void setCustomerEmail(String customerEmail) { this.customerEmail = customerEmail; }

    public String getShippingAddress() { return shippingAddress; }
    public void setShippingAddress(String shippingAddress) { this.shippingAddress = shippingAddress; }

    public String getShippingCity() { return shippingCity; }
    public void setShippingCity(String shippingCity) { this.shippingCity = shippingCity; }

    public String getShippingMethod() { return shippingMethod; }
    public void setShippingMethod(String shippingMethod) { this.shippingMethod = shippingMethod; }

    public String getPickupWarehouseId() { return pickupWarehouseId; }
    public void setPickupWarehouseId(String pickupWarehouseId) { this.pickupWarehouseId = pickupWarehouseId; }

    public String getPickupWarehouseName() { return pickupWarehouseName; }
    public void setPickupWarehouseName(String pickupWarehouseName) { this.pickupWarehouseName = pickupWarehouseName; }

    public List<CartItem> getItems() { return items; }
    public void setItems(List<CartItem> items) { this.items = items; }

    public double getSubtotal() { return subtotal; }
    public void setSubtotal(double subtotal) { this.subtotal = subtotal; }

    public double getShippingFee() { return shippingFee; }
    public void setShippingFee(double shippingFee) { this.shippingFee = shippingFee; }

    public double getDiscountAmount() { return discountAmount; }
    public void setDiscountAmount(double discountAmount) { this.discountAmount = discountAmount; }

    public double getTotalAmount() { return totalAmount; }
    public void setTotalAmount(double totalAmount) { this.totalAmount = totalAmount; }

    public String getVoucherCode() { return voucherCode; }
    public void setVoucherCode(String voucherCode) { this.voucherCode = voucherCode; }

    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }

    public String getPaymentStatus() { return paymentStatus; }
    public void setPaymentStatus(String paymentStatus) { this.paymentStatus = paymentStatus; }

    public String getPaymentTransactionRef() { return paymentTransactionRef; }
    public void setPaymentTransactionRef(String paymentTransactionRef) { this.paymentTransactionRef = paymentTransactionRef; }

    public String getOrderStatus() { return orderStatus; }
    public void setOrderStatus(String orderStatus) { this.orderStatus = orderStatus; }

    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }

    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }
}
