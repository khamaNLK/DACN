package com.dacn.techstore.service;

import com.dacn.techstore.model.Order;
import com.dacn.techstore.repository.DataStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class ShippingCarrierService {

    @Autowired
    private DataStore dataStore;

    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("HH:mm dd/MM/yyyy");

    public static class ShippingRateOption {
        private String carrierCode;
        private String carrierName;
        private String serviceName;
        private double fee;
        private int estimatedHours;
        private String note;

        public ShippingRateOption(String carrierCode, String carrierName, String serviceName, double fee, int estimatedHours, String note) {
            this.carrierCode = carrierCode;
            this.carrierName = carrierName;
            this.serviceName = serviceName;
            this.fee = fee;
            this.estimatedHours = estimatedHours;
            this.note = note;
        }

        public String getCarrierCode() { return carrierCode; }
        public String getCarrierName() { return carrierName; }
        public String getServiceName() { return serviceName; }
        public String getServiceType() { return serviceName; }
        public double getFee() { return fee; }
        public double getTotalFee() { return fee; }
        public int getEstimatedHours() { return estimatedHours; }
        public String getEstimatedDelivery() {
            return estimatedHours <= 12 ? "Trong ngày (" + estimatedHours + "h)"
                    : (estimatedHours <= 24 ? "1 ngày" : (estimatedHours / 24) + " - " + (estimatedHours / 24 + 1) + " ngày");
        }
        public String getNote() { return note; }
    }

    public static class TrackingMilestone {
        private String timestamp;
        private String statusText;
        private String location;
        private String description;

        public TrackingMilestone(String timestamp, String statusText, String location, String description) {
            this.timestamp = timestamp;
            this.statusText = statusText;
            this.location = location;
            this.description = description;
        }

        public String getTimestamp() { return timestamp; }
        public String getStatusText() { return statusText; }
        public String getLocation() { return location; }
        public String getDescription() { return description; }
    }

    public static class TrackingResponse {
        private String trackingCode;
        private String orderCode;
        private String carrier;
        private String currentStatus;
        private String shipperName;
        private String shipperPhone;
        private List<TrackingMilestone> milestones = new ArrayList<>();

        public String getTrackingCode() { return trackingCode; }
        public void setTrackingCode(String trackingCode) { this.trackingCode = trackingCode; }
        public String getOrderCode() { return orderCode; }
        public void setOrderCode(String orderCode) { this.orderCode = orderCode; }
        public String getCarrier() { return carrier; }
        public void setCarrier(String carrier) { this.carrier = carrier; }
        public String getCurrentStatus() { return currentStatus; }
        public void setCurrentStatus(String currentStatus) { this.currentStatus = currentStatus; }
        public String getShipperName() { return shipperName; }
        public void setShipperName(String shipperName) { this.shipperName = shipperName; }
        public String getShipperPhone() { return shipperPhone; }
        public void setShipperPhone(String shipperPhone) { this.shipperPhone = shipperPhone; }
        public List<TrackingMilestone> getMilestones() { return milestones; }
        public void setMilestones(List<TrackingMilestone> milestones) { this.milestones = milestones; }
    }

    public List<ShippingRateOption> compareCarrierRates(String fromWarehouseCode, String destinationCity, double weightKg, double orderValue) {
        List<ShippingRateOption> options = new ArrayList<>();
        String cityLow = destinationCity != null ? destinationCity.toLowerCase(Locale.ROOT) : "";

        // All 5 regional hub cities benefit from local nearest-hub fulfillment!
        boolean isHubCity = cityLow.contains("hồ chí minh") || cityLow.contains("tp.hcm") || cityLow.contains("hà nội")
                || cityLow.contains("đà nẵng") || cityLow.contains("hải phòng") || cityLow.contains("cần thơ");
        double weightSurcharge = weightKg > 5.0 ? Math.round((weightKg - 5.0) * 4000) : 0;

        if (orderValue >= 15000000) {
            options.add(new ShippingRateOption("TECHSTORE_VIP", "TechStore Express Logistics", "Giao Hỏa Tốc Đảm Bảo Linh Kiện", 0, isHubCity ? 6 : 24, "Miễn phí 100% cho đơn hàng giá trị cao từ 15 triệu / trọn bộ PC"));
        }

        double ghtkFee = (isHubCity ? 25000 : 45000) + weightSurcharge;
        double ghnFee = (isHubCity ? 28000 : 50000) + weightSurcharge;
        double viettelFee = (isHubCity ? 22000 : 42000) + weightSurcharge;

        options.add(new ShippingRateOption("GHTK", "Giao Hàng Tiết Kiệm (GHTK Express)", "Tiết Kiệm Chuẩn", ghtkFee, isHubCity ? 24 : 48, "Bảo hiểm linh kiện điện tử có đệm khí chống sốc"));
        options.add(new ShippingRateOption("GHN", "Giao Hàng Nhanh (GHN Logistics)", "Giao Hàng Nhanh Siêu Tốc", ghnFee, isHubCity ? 12 : 36, "Cam kết giao hàng đúng hẹn, đồng kiểm trước khi nhận"));
        options.add(new ShippingRateOption("VIETTEL_POST", "Viettel Post", "Chuyển Phát Nhanh Bay", viettelFee, isHubCity ? 24 : 48, "Mạng lưới bưu cục phủ sóng 100% xã/phường trên toàn quốc"));

        return options;
    }

    public TrackingResponse getTrackingHistory(String orderCode) {
        Order order = dataStore.getOrders().get(orderCode);
        TrackingResponse resp = new TrackingResponse();

        String code = order != null ? order.getOrderCode() : orderCode;
        String whName = (order != null && order.getPickupWarehouseName() != null && !order.getPickupWarehouseName().isEmpty())
                ? order.getPickupWarehouseName() : "Kho Tổng Miền Nam (TP. Hồ Chí Minh)";
        String shipAddr = (order != null && order.getShippingAddress() != null && !order.getShippingAddress().isEmpty())
                ? order.getShippingAddress() : "TP. Hồ Chí Minh";
        String shipCity = (order != null && order.getShippingCity() != null && !order.getShippingCity().isEmpty())
                ? order.getShippingCity() : "TP. Hồ Chí Minh";
        String status = (order != null && order.getOrderStatus() != null) ? order.getOrderStatus().toUpperCase(Locale.ROOT) : "CHO_XAC_NHAN";
        boolean isBopis = order != null && "NHAN_TAI_KHO".equalsIgnoreCase(order.getShippingMethod());

        resp.setOrderCode(code);
        resp.setTrackingCode((isBopis ? "BOPIS-TS-" : "GHTK-VN-") + Math.abs(code.hashCode() % 1000000));
        resp.setCarrier(isBopis ? "Nhận trực tiếp tại Kho TechStore (BOPIS)" : "Giao Hàng Tiết Kiệm Express (GHTK)");
        resp.setShipperName(isBopis ? "Nhân viên Quầy Giao Nhận Kho" : "Nguyễn Văn Tuấn");
        resp.setShipperPhone(isBopis ? "1800 6868" : "0908.777.666");

        LocalDateTime now = LocalDateTime.now();
        List<TrackingMilestone> list = new ArrayList<>();

        list.add(new TrackingMilestone(
                order != null && order.getCreatedAt() != null ? order.getCreatedAt() : now.minusHours(12).format(TIME_FMT),
                "ĐÃ TIẾP NHẬN ĐƠN HÀNG",
                whName,
                "Hệ thống TechStore đã tiếp nhận đơn hàng #" + code + " và giữ chỗ tồn kho tự động."
        ));

        if ("DA_HUY".equals(status)) {
            list.add(new TrackingMilestone(now.format(TIME_FMT), "ĐƠN HÀNG ĐÃ HỦY", whName,
                    "Đơn hàng đã được hủy và toàn bộ số lượng sản phẩm đã được hoàn trả lại kho xuất."));
            resp.setCurrentStatus("ĐÃ HỦY ĐƠN");
            resp.setMilestones(list);
            return resp;
        }

        if ("CHO_XAC_NHAN".equals(status)) {
            resp.setCurrentStatus("CHỜ XÁC NHẬN & ĐÓNG GÓI");
            resp.setMilestones(list);
            return resp;
        }

        list.add(new TrackingMilestone(now.minusHours(6).format(TIME_FMT), "ĐANG ĐÓNG GÓI & KIỂM TRA KHO", whName,
                "Nhân viên kho đã quét mã vạch SKU, kiểm tra ngoại quan, dán tem bảo hành điện tử và niêm phong chống sốc."));

        if ("DANG_XU_LY".equals(status)) {
            resp.setCurrentStatus(isBopis ? "SẴN SÀNG NHẬN TẠI KHO" : "ĐANG XỬ LÝ TẠI KHO");
            resp.setMilestones(list);
            return resp;
        }

        if (!isBopis) {
            list.add(new TrackingMilestone(now.minusHours(3).format(TIME_FMT), "ĐÃ BÀN GIAO ĐƠN VỊ VẬN CHUYỂN",
                    "Trung tâm trung chuyển " + shipCity,
                    "Kiện hàng đã xuất kho " + whName + " và bàn giao cho hãng vận chuyển GHTK Express."));
            list.add(new TrackingMilestone(now.minusHours(1).format(TIME_FMT), "ĐANG GIAO ĐẾN KHÁCH HÀNG",
                    shipAddr,
                    "Shipper Nguyễn Văn Tuấn đang trên đường giao kiện hàng tới địa chỉ nhận."));
        }

        if ("HOAN_THANH".equals(status)) {
            list.add(new TrackingMilestone(now.minusMinutes(15).format(TIME_FMT),
                    isBopis ? "ĐÃ BÀN GIAO TẠI KHO" : "GIAO HÀNG THÀNH CÔNG",
                    isBopis ? whName : shipAddr,
                    "Khách hàng đã đồng kiểm sản phẩm nguyên seal và hoàn tất ký nhận điện tử."));
            resp.setCurrentStatus("HOÀN THÀNH");
        } else {
            resp.setCurrentStatus("ĐANG VẬN CHUYỂN");
        }

        resp.setMilestones(list);
        return resp;
    }
}
