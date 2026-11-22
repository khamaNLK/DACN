package com.dacn.techstore.controller;

import com.dacn.techstore.dto.PaymentDTO;
import com.dacn.techstore.service.PaymentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/payment")
@CrossOrigin(origins = "*")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    @PostMapping("/vnpay-init")
    public ResponseEntity<PaymentDTO.PaymentInitResponse> initVNPay(@RequestBody PaymentDTO.PaymentInitRequest req) {
        return ResponseEntity.ok(paymentService.createVNPayPaymentUrl(req.getOrderId(), req.getBankCode()));
    }

    @PostMapping("/momo-init")
    public ResponseEntity<PaymentDTO.PaymentInitResponse> initMoMo(@RequestBody PaymentDTO.PaymentInitRequest req) {
        return ResponseEntity.ok(paymentService.createMoMoPayment(req.getOrderId()));
    }

    @PostMapping("/callback")
    public ResponseEntity<?> callbackPayment(@RequestBody PaymentDTO.PaymentCallbackRequest req) {
        boolean ok = paymentService.confirmPaymentSuccess(req.getOrderCode(), req.getPaymentMethod(), req.getTransactionNo());
        return ResponseEntity.ok(Map.of("success", ok, "orderCode", req.getOrderCode(), "message", ok ? "Đã ghi nhận thanh toán thành công!" : "Lỗi ghi nhận thanh toán"));
    }
}
