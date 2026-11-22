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
        private String carrierCode; // GHTK, GHN, VIETTEL_POST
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
        public double getFee() { return fee; }
        public int getEstimatedHours() { return estimatedHours; }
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

        boolean isLocalCity = destinationCity != null && (
                destinationCity.contains("Hồ Chí Minh") || destinationCity.contains("TP.HCM") || destinationCity.contains("Sài Gòn")
        );

        if (orderValue >= 15000000) {
            options.add(new ShippingRateOption("TECHSTORE_VIP", "TechStore Express Logistics", "Giao Hỏa Tốc Đảm Bảo Linh Kiện", 0, 12, "Miễn phí 100% cho đơn hàng giá trị cao / trọn bộ PC"));
        }

        double ghtkFee = isLocalCity ? 25000 : 45000;
        double ghnFee = isLocalCity ? 28000 : 50000;
        double viettelFee = isLocalCity ? 22000 : 42000;

        options.add(new ShippingRateOption("GHTK", "Giao Hàng Tiết Kiệm (GHTK Express)", "Tiết Kiệm Chuẩn", ghtkFee, isLocalCity ? 24 : 48, "Bảo hiểm linh kiện điện tử có đệm khí chống sốc"));
        options.add(new ShippingRateOption("GHN", "Giao Hàng Nhanh (GHN Logistics)", "Giao Hàng Nhanh Siêu Tốc", ghnFee, isLocalCity ? 12 : 36, "Cam kết giao hàng đúng hẹn, đồng kiểm trước khi nhận"));
        options.add(new ShippingRateOption("VIETTEL_POST", "Viettel Post", "Chuyển Phát Nhanh Bay", viettelFee, isLocalCity ? 24 : 48, "Mạng lưới bưu cục phủ sóng 100% xã/phường trên toàn quốc"));

        return options;
    }

    public TrackingResponse getTrackingHistory(String orderCode) {
        Order order = dataStore.getOrders().get(orderCode);
        TrackingResponse resp = new TrackingResponse();

        String code = order != null ? order.getOrderCode() : orderCode;
        resp.setOrderCode(code);
        resp.setTrackingCode("GHTK-VN-" + Math.abs(code.hashCode() % 1000000));
        resp.setCarrier("Giao Hàng Tiết Kiệm Express (GHTK)");
        resp.setShipperName("Nguyễn Văn Tuấn");
        resp.setShipperPhone("0908.777.666");

        LocalDateTime now = LocalDateTime.now();
        List<TrackingMilestone> list = new ArrayList<>();

        list.add(new TrackingMilestone(now.minusHours(28).format(TIME_FMT), "ĐÃ TIẾP NHẬN ĐƠN", "Kho Tổng Miền Nam (TP.HCM)", "Nhân viên kho TechStore đã đóng gói nguyên seal và dán tem niêm phong chống sốc."));
        list.add(new TrackingMilestone(now.minusHours(20).format(TIME_FMT), "XUẤT KHO TRUNG CHUYỂN", "Hub Logistics Tân Bình", "Container vận chuyển đã nhận kiện hàng, bắt đầu hành trình."));
        list.add(new TrackingMilestone(now.minusHours(8).format(TIME_FMT), "ĐẾN BƯU CỤC PHÁT", "Bưu cục GHTK Quận Tân Bình, TP.HCM", "Kiện hàng đã đến bưu cục gần địa chỉ nhận, đang phân tuyến shipper."));
        list.add(new TrackingMilestone(now.minusHours(2).format(TIME_FMT), "ĐANG GIAO HÀNG", "Khu vực giao: 236B Lê Văn Sỹ", "Shipper Nguyễn Văn Tuấn đang trên đường giao kiện hàng tới quý khách."));

        if (order != null && "HOAN_THANH".equals(order.getOrderStatus())) {
            list.add(new TrackingMilestone(now.minusMinutes(30).format(TIME_FMT), "GIAO THÀNH CÔNG", "236B Lê Văn Sỹ, Phường Tân Sơn Hòa", "Khách hàng đã đồng kiểm và ký nhận kiện hàng đầy đủ."));
            resp.setCurrentStatus("GIAO THÀNH CÔNG");
        } else {
            resp.setCurrentStatus("ĐANG GIAO HÀNG");
        }

        resp.setMilestones(list);
        return resp;
    }
}
