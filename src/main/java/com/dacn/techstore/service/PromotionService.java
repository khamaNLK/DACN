package com.dacn.techstore.service;

import com.dacn.techstore.model.Promotion;
import com.dacn.techstore.repository.DataStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class PromotionService {

    @Autowired
    private DataStore dataStore;

    public List<Promotion> getAllActivePromotions() {
        return new ArrayList<>(dataStore.getPromotions().values());
    }

    public Map<String, Object> applyVoucher(String code, double subtotal) {
        Map<String, Object> res = new HashMap<>();
        if (code == null || code.trim().isEmpty()) {
            res.put("valid", false);
            res.put("message", "Vui lòng nhập mã ưu đãi");
            return res;
        }

        Promotion p = dataStore.getPromotions().get(code.trim().toUpperCase());
        if (p == null || !p.isActive()) {
            res.put("valid", false);
            res.put("message", "Mã giảm giá không tồn tại hoặc đã hết hạn!");
            return res;
        }

        if (subtotal < p.getMinOrderAmount()) {
            res.put("valid", false);
            res.put("message", "Đơn hàng tối thiểu phải từ " + (long)p.getMinOrderAmount() + "đ để áp dụng voucher này!");
            return res;
        }

        double discount = (subtotal * p.getDiscountPercent()) / 100.0;
        if (discount > p.getMaxDiscountAmount()) {
            discount = p.getMaxDiscountAmount();
        }

        res.put("valid", true);
        res.put("voucherCode", p.getCode());
        res.put("discountAmount", discount);
        res.put("message", "Áp dụng mã [" + p.getCode() + "] thành công! Bạn được giảm " + (long)discount + "đ");
        return res;
    }
}
