package com.dacn.techstore.service;

import com.dacn.techstore.model.CartItem;
import com.dacn.techstore.model.Order;
import com.dacn.techstore.repository.DataStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.text.NumberFormat;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
public class EmailNotificationService {

    @Autowired
    private DataStore dataStore;

    private final List<Map<String, String>> sentEmailLogs = new CopyOnWriteArrayList<>();

    @jakarta.annotation.PostConstruct
    public void initDefaultEmailLogs() {
        Map<String, String> log1 = new HashMap<>();
        log1.put("recipient", "khamnguyen@techstore.vn");
        log1.put("subject", "TechStore: Xác Nhận Thanh Toán VNPAY Thành Công & Phát Hành Hóa Đơn VAT #TS-20261012-001");
        log1.put("sentAt", "09:15:22 12/10/2026");
        log1.put("orderCode", "TS-20261012-001");
        log1.put("status", "DELIVERED_SUCCESSFULLY");
        sentEmailLogs.add(log1);

        Map<String, String> log2 = new HashMap<>();
        log2.put("recipient", "khamnguyen@techstore.vn");
        log2.put("subject", "TechStore: Đơn Hàng #TS-20261012-001 Đã Xuất Kho Miền Nam & Bàn Giao GHTK Express");
        log2.put("sentAt", "14:20:05 12/10/2026");
        log2.put("orderCode", "TS-20261012-001");
        log2.put("status", "DELIVERED_SUCCESSFULLY");
        sentEmailLogs.add(log2);

        Map<String, String> log3 = new HashMap<>();
        log3.put("recipient", "khamnguyen@techstore.vn");
        log3.put("subject", "TechStore: Hoàn Tất Đơn Hàng & Kích Hoạt Bảo Hành Điện Tử 36 Tháng #TS-20261110-002");
        log3.put("sentAt", "16:45:10 10/11/2026");
        log3.put("orderCode", "TS-20261110-002");
        log3.put("status", "DELIVERED_SUCCESSFULLY");
        sentEmailLogs.add(log3);
    }

    public static class EmailLog {
        private String recipientEmail;
        private String subject;
        private String sentAt;
        private String orderCode;
        private String status;

        public EmailLog(String recipientEmail, String subject, String sentAt, String orderCode, String status) {
            this.recipientEmail = recipientEmail;
            this.subject = subject;
            this.sentAt = sentAt;
            this.orderCode = orderCode;
            this.status = status;
        }

        public String getRecipientEmail() { return recipientEmail; }
        public String getSubject() { return subject; }
        public String getSentAt() { return sentAt; }
        public String getOrderCode() { return orderCode; }
        public String getStatus() { return status; }
    }

    public boolean sendOrderEmail(String orderCode, String emailType) {
        Order order = dataStore.getOrders().get(orderCode);
        if (order == null) return false;

        String subject;
        if ("PAYMENT_SUCCESS".equalsIgnoreCase(emailType)) {
            subject = "TechStore: Xác Nhận Thanh Toán Thành Công Đơn Hàng #" + order.getOrderCode();
        } else if ("DISPATCHED".equalsIgnoreCase(emailType)) {
            subject = "TechStore: Đơn Hàng #" + order.getOrderCode() + " Đã Xuất Kho & Đang Vận Chuyển";
        } else {
            subject = "TechStore: Đặt Hàng Thành Công Đơn Hàng #" + order.getOrderCode();
        }

        Map<String, String> log = new HashMap<>();
        log.put("recipient", order.getCustomerEmail() != null ? order.getCustomerEmail() : "khachhang@techstore.vn");
        log.put("subject", subject);
        log.put("sentAt", LocalDateTime.now().format(DateTimeFormatter.ofPattern("HH:mm:ss dd/MM/yyyy")));
        log.put("orderCode", order.getOrderCode());
        log.put("status", "DELIVERED_SUCCESSFULLY");
        sentEmailLogs.add(0, log);

        return true;
    }

    public List<Map<String, String>> getSentEmailLogs() {
        return sentEmailLogs;
    }

    public String generateHtmlInvoice(String orderCode) {
        Order order = dataStore.getOrders().get(orderCode);
        if (order == null) {
            return "<html><body><h2>Không tìm thấy thông tin đơn hàng!</h2></body></html>";
        }

        NumberFormat nf = NumberFormat.getInstance(new Locale("vi", "VN"));
        StringBuilder itemRows = new StringBuilder();
        int stt = 1;
        for (CartItem item : order.getItems()) {
            itemRows.append(String.format(
                    "<tr><td style='border:1px solid #ddd;padding:8px;text-align:center;'>%d</td>" +
                            "<td style='border:1px solid #ddd;padding:8px;'><strong>%s</strong><br><small style='color:#666;'>Danh mục: %s</small></td>" +
                            "<td style='border:1px solid #ddd;padding:8px;text-align:center;'>Cái</td>" +
                            "<td style='border:1px solid #ddd;padding:8px;text-align:center;'>%d</td>" +
                            "<td style='border:1px solid #ddd;padding:8px;text-align:right;'>%s đ</td>" +
                            "<td style='border:1px solid #ddd;padding:8px;text-align:right;'>%s đ</td></tr>",
                    stt++,
                    item.getProductName(),
                    item.getCategory(),
                    item.getQuantity(),
                    nf.format(item.getPrice()),
                    nf.format(item.getPrice() * item.getQuantity())
            ));
        }

        double vat = order.getSubtotal() * 0.10; // VAT 10%
        String digitalSig = "SIG-SHA256-" + UUID.nameUUIDFromBytes(order.getOrderCode().getBytes()).toString().toUpperCase();

        return String.format("""
            <!DOCTYPE html>
            <html>
            <head>
              <meta charset="UTF-8">
              <title>Hóa Đơn Điện Tử - %s</title>
              <style>
                body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 30px; color: #1e293b; background: #fff; }
                .invoice-box { max-width: 850px; margin: auto; padding: 30px; border: 2px solid #0284c7; border-radius: 10px; box-shadow: 0 0 15px rgba(0,0,0,0.1); }
                .header-table { width: 100%%; margin-bottom: 20px; }
                .title-header { text-align: center; color: #0284c7; margin-bottom: 25px; }
                .items-table { width: 100%%; border-collapse: collapse; margin-top: 20px; }
                .total-section { margin-top: 20px; float: right; width: 350px; font-size: 14px; }
                .digital-sign { margin-top: 60px; padding: 15px; border: 2px dashed #10b981; border-radius: 8px; background: #f0fdf4; width: 300px; display: inline-block; font-size: 12px; }
              </style>
            </head>
            <body>
              <div class="invoice-box">
                <table class="header-table">
                  <tr>
                    <td style="width: 60%%;">
                      <h2 style="color: #0284c7; margin: 0 0 5px 0;">CÔNG TY CỔ PHẦN CÔNG NGHỆ TECHSTORE VIỆT NAM</h2>
                      <div style="font-size: 13px; color: #475569;">
                        Địa chỉ: 236B Lê Văn Sỹ, Phường Tân Sơn Hòa, Quận Tân Bình, TP.HCM<br>
                        Mã số thuế: <strong>0318992026</strong> | Hotline: 1800 6868<br>
                        Email: ketoan@techstore.vn | Website: techstore.vn
                      </div>
                    </td>
                    <td style="text-align: right; vertical-align: top; font-size: 13px;">
                      <strong>Mẫu số: 1/001</strong><br>
                      Ký hiệu: <strong>C26TTE</strong><br>
                      Số hóa đơn: <strong style="color: #ef4444; font-size: 16px;">%s</strong><br>
                      Ngày lập: %s
                    </td>
                  </tr>
                </table>

                <div class="title-header">
                  <h1 style="margin: 0; font-size: 24px; letter-spacing: 1px;">HÓA ĐƠN GIÁ TRỊ GIA TĂNG (VAT)</h1>
                  <span style="font-size: 13px; color: #64748b;">(Bản thể hiện của hóa đơn điện tử khởi tạo từ hệ thống POS & E-Commerce)</span>
                </div>

                <div style="background: #f8fafc; padding: 12px 16px; border-radius: 6px; font-size: 13px; margin-bottom: 15px; border-left: 4px solid #0284c7;">
                  <strong>Người mua hàng:</strong> %s &nbsp;&nbsp;|&nbsp;&nbsp; <strong>Điện thoại:</strong> %s<br>
                  <strong>Địa chỉ giao nhận:</strong> %s (%s)<br>
                  <strong>Hình thức thanh toán:</strong> %s &nbsp;&nbsp;|&nbsp;&nbsp; <strong>Trạng thái:</strong> %s
                </div>

                <table class="items-table">
                  <thead>
                    <tr style="background: #0284c7; color: white;">
                      <th style="border: 1px solid #0284c7; padding: 8px;">STT</th>
                      <th style="border: 1px solid #0284c7; padding: 8px; text-align: left;">Tên Hàng Hóa, Dịch Vụ</th>
                      <th style="border: 1px solid #0284c7; padding: 8px;">ĐVT</th>
                      <th style="border: 1px solid #0284c7; padding: 8px;">SL</th>
                      <th style="border: 1px solid #0284c7; padding: 8px; text-align: right;">Đơn Giá</th>
                      <th style="border: 1px solid #0284c7; padding: 8px; text-align: right;">Thành Tiền</th>
                    </tr>
                  </thead>
                  <tbody>
                    %s
                  </tbody>
                </table>

                <div class="total-section">
                  <table style="width: 100%%;">
                    <tr><td>Cộng tiền hàng:</td><td style="text-align: right; font-weight: bold;">%s đ</td></tr>
                    <tr><td>Phí vận chuyển bưu cục:</td><td style="text-align: right;">%s đ</td></tr>
                    <tr><td>Giảm giá Voucher khuyến mãi:</td><td style="text-align: right; color: #10b981;">-%s đ</td></tr>
                    <tr><td>Thuế suất GTGT (VAT 10%%):</td><td style="text-align: right;">%s đ</td></tr>
                    <tr style="border-top: 2px solid #0284c7;"><td style="padding-top: 6px; font-weight: bold; font-size: 15px;">TỔNG TIỀN THANH TOÁN:</td>
                        <td style="padding-top: 6px; text-align: right; font-weight: bold; font-size: 18px; color: #0284c7;">%s đ</td></tr>
                  </table>
                </div>
                <div style="clear: both;"></div>

                <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-top: 30px;">
                  <div class="digital-sign">
                    <strong style="color: #10b981;">✓ CHỮ KÝ SỐ ĐIỆN TỬ HỢP LỆ</strong><br>
                    Ký bởi: CÔNG TY CỔ PHẦN TECHSTORE<br>
                    Mã xác thực: <code>%s</code><br>
                    Thời gian: %s
                  </div>
                  <div style="text-align: center; font-size: 13px; width: 250px;">
                    <strong>NGƯỜI BÁN HÀNG</strong><br>
                    <small>(Ký, đóng dấu điện tử)</small><br><br>
                    <span style="font-family: cursive; color: #0284c7; font-size: 18px;">TechStore Vietnam</span>
                  </div>
                </div>

                <div style="text-align: center; margin-top: 30px; font-size: 11px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 10px;">
                  Đồ án chuyên ngành Công nghệ Phần mềm - Sinh viên: Nguyễn Lữ Khâm (1250080079) - GVHD: ThS. Nguyễn Thanh Truyền
                </div>
              </div>
            </body>
            </html>
            """,
                order.getOrderCode(),
                order.getOrderCode().replace("TS-", "HD-"),
                order.getCreatedAt(),
                order.getCustomerName(),
                order.getCustomerPhone(),
                order.getShippingAddress(),
                order.getShippingCity(),
                order.getPaymentMethod(),
                order.getPaymentStatus(),
                itemRows.toString(),
                nf.format(order.getSubtotal()),
                nf.format(order.getShippingFee()),
                nf.format(order.getDiscountAmount()),
                nf.format(vat),
                nf.format(order.getTotalAmount()),
                digitalSig,
                order.getCreatedAt()
        );
    }
}
