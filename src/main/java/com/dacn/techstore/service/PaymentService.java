package com.dacn.techstore.service;

import com.dacn.techstore.dto.PaymentDTO;
import com.dacn.techstore.model.Order;
import com.dacn.techstore.repository.DataStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class PaymentService {

    @Autowired
    private DataStore dataStore;

    @Autowired
    private EmailNotificationService emailNotificationService;

    @Autowired
    private DatabasePersistenceService dbPersistenceService;

    // VNPay Sandbox Configuration
    private static final String VNP_TMN_CODE = "TECHSTORE_SANDBOX";
    private static final String VNP_HASH_SECRET = "RAKDAEGSFGAWSGSGSHSRGSRG2026VN";
    private static final String VNP_PAY_URL = "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";

    // MoMo Sandbox Configuration
    private static final String MOMO_PARTNER_CODE = "MOMO_TECHSTORE_2026";
    private static final String MOMO_SECRET_KEY = "at67q2w8asdeffwefewf2026momo";

    public PaymentDTO.PaymentInitResponse createVNPayPaymentUrl(String orderCode, String bankCode) {
        PaymentDTO.PaymentInitResponse resp = new PaymentDTO.PaymentInitResponse();
        Order order = dataStore.getOrders().get(orderCode);
        if (order == null) {
            resp.setSuccess(false);
            resp.setMessage("Không tìm thấy đơn hàng mã: " + orderCode);
            return resp;
        }

        try {
            long amount = (long) (order.getTotalAmount() * 100); // VNPay specifies amount * 100
            String vnp_TxnRef = orderCode + "_" + System.currentTimeMillis();
            String vnp_CreateDate = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));

            Map<String, String> vnp_Params = new TreeMap<>();
            vnp_Params.put("vnp_Version", "2.1.0");
            vnp_Params.put("vnp_Command", "pay");
            vnp_Params.put("vnp_TmnCode", VNP_TMN_CODE);
            vnp_Params.put("vnp_Amount", String.valueOf(amount));
            vnp_Params.put("vnp_CurrCode", "VND");
            if (bankCode != null && !bankCode.isEmpty() && !bankCode.equalsIgnoreCase("ALL")) {
                vnp_Params.put("vnp_BankCode", bankCode);
            }
            vnp_Params.put("vnp_TxnRef", vnp_TxnRef);
            vnp_Params.put("vnp_OrderInfo", "Thanh toan don hang cong nghe TechStore " + orderCode);
            vnp_Params.put("vnp_OrderType", "other");
            vnp_Params.put("vnp_Locale", "vn");
            vnp_Params.put("vnp_ReturnUrl", "http://localhost:8080/#/order-success?orderCode=" + orderCode);
            vnp_Params.put("vnp_IpAddr", "127.0.0.1");
            vnp_Params.put("vnp_CreateDate", vnp_CreateDate);

            // Build hash data and query
            StringBuilder hashData = new StringBuilder();
            StringBuilder query = new StringBuilder();
            for (Map.Entry<String, String> entry : vnp_Params.entrySet()) {
                if (entry.getValue() != null && !entry.getValue().isEmpty()) {
                    if (hashData.length() > 0) {
                        hashData.append('&');
                        query.append('&');
                    }
                    hashData.append(URLEncoder.encode(entry.getKey(), StandardCharsets.US_ASCII.toString()));
                    hashData.append('=');
                    hashData.append(URLEncoder.encode(entry.getValue(), StandardCharsets.US_ASCII.toString()));

                    query.append(URLEncoder.encode(entry.getKey(), StandardCharsets.US_ASCII.toString()));
                    query.append('=');
                    query.append(URLEncoder.encode(entry.getValue(), StandardCharsets.US_ASCII.toString()));
                }
            }

            String vnp_SecureHash = hmacSHA512(VNP_HASH_SECRET, hashData.toString());
            query.append("&vnp_SecureHash=").append(vnp_SecureHash);

            String paymentUrl = VNP_PAY_URL + "?" + query.toString();

            resp.setSuccess(true);
            resp.setPaymentMethod("VNPAY");
            resp.setOrderCode(orderCode);
            resp.setAmount(order.getTotalAmount());
            resp.setPaymentUrl(paymentUrl);
            resp.setTransactionRef(vnp_TxnRef);
            resp.setQrCodeData("00020101021238580010A000000727012800069704540114" + vnp_TxnRef + "5303704540" + (long)order.getTotalAmount() + "5802VN62150811TechStore6304");
            resp.setMessage("Tạo URL thanh toán VNPay Sandbox thành công!");
            return resp;

        } catch (Exception e) {
            resp.setSuccess(false);
            resp.setMessage("Lỗi tạo giao dịch VNPay: " + e.getMessage());
            return resp;
        }
    }

    public PaymentDTO.PaymentInitResponse createMoMoPayment(String orderCode) {
        PaymentDTO.PaymentInitResponse resp = new PaymentDTO.PaymentInitResponse();
        Order order = dataStore.getOrders().get(orderCode);
        if (order == null) {
            resp.setSuccess(false);
            resp.setMessage("Không tìm thấy đơn hàng mã: " + orderCode);
            return resp;
        }

        try {
            String requestId = "MOMO_REQ_" + System.currentTimeMillis();
            String txnRef = "MOMO_TXN_" + orderCode;
            long amount = (long) order.getTotalAmount();
            String rawSignature = "accessKey=" + MOMO_PARTNER_CODE + "&amount=" + amount + "&extraData=&ipnUrl=http://localhost:8080/api/payment/momo-ipn&orderId=" + orderCode + "&orderInfo=Thanh toan MoMo TechStore&partnerCode=" + MOMO_PARTNER_CODE + "&redirectUrl=http://localhost:8080/#/order-success&requestId=" + requestId + "&requestType=captureWallet";
            String signature = hmacSHA256(MOMO_SECRET_KEY, rawSignature);

            String qrData = "2|99|0909123456|TechStore VietNam|khamnguyen@techstore.vn|0|0|" + amount + "|" + orderCode + "|transfer_myqr";

            resp.setSuccess(true);
            resp.setPaymentMethod("MOMO");
            resp.setOrderCode(orderCode);
            resp.setAmount(order.getTotalAmount());
            resp.setPaymentUrl("https://test-payment.momo.vn/v2/gateway/pay?orderId=" + orderCode + "&signature=" + signature);
            resp.setQrCodeData(qrData);
            resp.setTransactionRef(txnRef);
            resp.setMessage("Khởi tạo mã QR và cổng thanh toán MoMo thành công!");
            return resp;

        } catch (Exception e) {
            resp.setSuccess(false);
            resp.setMessage("Lỗi tạo giao dịch MoMo: " + e.getMessage());
            return resp;
        }
    }

    public synchronized boolean confirmPaymentSuccess(String orderCode, String paymentMethod, String txnRef) {
        Order order = dataStore.getOrders().get(orderCode);
        if (order == null) return false;
        // Real-world guard: Do not accept payment for a canceled order
        if ("DA_HUY".equalsIgnoreCase(order.getOrderStatus())) {
            return false;
        }
        // Idempotent callback: already paid -> return true without duplicate email
        if ("DA_THANH_TOAN".equalsIgnoreCase(order.getPaymentStatus())) {
            return true;
        }

        order.setPaymentStatus("DA_THANH_TOAN");
        if ("CHO_XAC_NHAN".equalsIgnoreCase(order.getOrderStatus())) {
            order.setOrderStatus("DANG_XU_LY");
        }
        order.setPaymentMethod(paymentMethod);
        order.setPaymentTransactionRef(txnRef != null ? txnRef : paymentMethod + "-" + System.currentTimeMillis());
        try {
            dbPersistenceService.updateOrderStatusInDb(orderCode, order.getOrderStatus(), order.getPaymentStatus());
            emailNotificationService.sendOrderEmail(orderCode, "PAYMENT_SUCCESS");
        } catch (Exception ignored) {}
        return true;
    }

    private String hmacSHA512(String key, String data) throws Exception {
        Mac hmac = Mac.getInstance("HmacSHA512");
        SecretKeySpec secretKey = new SecretKeySpec(key.getBytes(StandardCharsets.UTF_8), "HmacSHA512");
        hmac.init(secretKey);
        byte[] bytes = hmac.doFinal(data.getBytes(StandardCharsets.UTF_8));
        StringBuilder sb = new StringBuilder();
        for (byte b : bytes) {
            sb.append(String.format("%02x", b));
        }
        return sb.toString();
    }

    private String hmacSHA256(String key, String data) throws Exception {
        Mac hmac = Mac.getInstance("HmacSHA256");
        SecretKeySpec secretKey = new SecretKeySpec(key.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
        hmac.init(secretKey);
        byte[] bytes = hmac.doFinal(data.getBytes(StandardCharsets.UTF_8));
        StringBuilder sb = new StringBuilder();
        for (byte b : bytes) {
            sb.append(String.format("%02x", b));
        }
        return sb.toString();
    }
}
