package com.dacn.techstore.service;

import com.dacn.techstore.dto.RepairBookingDTO;
import com.dacn.techstore.model.RepairTicket;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@Service
public class RepairService {

    private final Map<String, RepairBookingDTO.RepairPackageInfo> packageCatalog = new LinkedHashMap<>();
    private final Map<String, RepairTicket> tickets = new ConcurrentHashMap<>();
    private final AtomicInteger counter = new AtomicInteger(100);

    public RepairService() {
        seedPackages();
        seedInitialTickets();
    }

    private void seedPackages() {
        packageCatalog.put("PKG-01", new RepairBookingDTO.RepairPackageInfo(
                "PKG-01", "Vệ Sinh Laptop & Tra Keo Tản Nhiệt MX-4 / Kim Loại Lỏng", "VE_SINH",
                150000, "30 - 45 Phút", "3 Tháng",
                "Tháo máy vệ sinh bụi bẩn quạt tản, tra keo tản nhiệt Arctic MX-4 chính hãng giúp giảm 10 - 20°C nhiệt độ CPU/GPU.",
                "fa-fan"
        ));

        packageCatalog.put("PKG-02", new RepairBookingDTO.RepairPackageInfo(
                "PKG-02", "Vệ Sinh PC Desktop, Thổi Bụi & Đi Lại Dây Nguồn Gọn Gàng", "VE_SINH",
                180000, "45 - 60 Phút", "3 Tháng",
                "Thổi bụi áp lực cao các linh kiện mainboard, vga, nguồn. Tra keo làm mát và bó gọn dây cáp tăng đối lưu không khí.",
                "fa-desktop"
        ));

        packageCatalog.put("PKG-03", new RepairBookingDTO.RepairPackageInfo(
                "PKG-03", "Cài Đặt Windows 11 Bản Quyền & Phần Mềm Thiết Kế / Văn Phòng", "PHAN_MEM",
                150000, "30 - 45 Phút", "1 Tháng",
                "Cài win sạch (Clean Install), kích hoạt bản quyền kỹ thuật số, cài full driver chính hãng và Office, PDF, Chrome, Unikey...",
                "fa-laptop-code"
        ));

        packageCatalog.put("PKG-04", new RepairBookingDTO.RepairPackageInfo(
                "PKG-04", "Nâng Cấp SSD M.2 NVMe / RAM Lấy Ngay (Hỗ Trợ Chuyển Dữ Liệu)", "NANG_CAP",
                200000, "20 - 30 Phút", "36 Tháng (Linh kiện)",
                "Clone toàn bộ hệ điều hành và dữ liệu sang ổ cứng SSD mới mà không mất dữ liệu, máy chạy nhanh gấp 10 lần.",
                "fa-microchip"
        ));

        packageCatalog.put("PKG-05", new RepairBookingDTO.RepairPackageInfo(
                "PKG-05", "Sửa Chữa Mainboard Laptop / PC Mất Nguồn, Chập Nguồn, Không Lên Màn", "PHAN_CUNG",
                550000, "1 - 2 Ngày", "6 Tháng",
                "Đo đạc sơ đồ schematic, sửa mạch sạc, IC nguồn, tụ chập, thay thế linh kiện SMD chuẩn kỹ thuật.",
                "fa-screwdriver-wrench"
        ));

        packageCatalog.put("PKG-06", new RepairBookingDTO.RepairPackageInfo(
                "PKG-06", "Thay Màn Hình, Bàn Phím, Pin Laptop Chính Hãng Chuẩn Hãng", "PHAN_CUNG",
                450000, "30 - 60 Phút", "12 Tháng",
                "Thay linh kiện zin chính hãng 100% cho Dell, ASUS, Lenovo, MSI, HP, MacBook. Test cẩn thận trước mặt khách.",
                "fa-laptop"
        ));

        packageCatalog.put("PKG-07", new RepairBookingDTO.RepairPackageInfo(
                "PKG-07", "Bảo Trì Phòng Máy Doanh Nghiệp, Trường Học, Dàn Game Net (Từ 10 Máy)", "BAO_TRI",
                90000, "Theo Hợp Đồng", "Bảo hành định kỳ",
                "Vệ sinh, tối ưu hệ điều hành bootrom, kiểm tra dây mạng lan, nguồn điện, cam kết hệ thống hoạt động liên tục 24/7.",
                "fa-network-wired"
        ));

        packageCatalog.put("PKG-08", new RepairBookingDTO.RepairPackageInfo(
                "PKG-08", "Cứu Dữ Liệu Ổ Cứng Hỏng Cơ, Chết Chip, Format Nhầm / Xóa Nhầm", "CUU_DU_LIEU",
                600000, "1 - 3 Ngày", "Bảo mật 100%",
                "Phục hồi dữ liệu phòng sạch tiêu chuẩn quốc tế, trích xuất hình ảnh, tài liệu kế toán, file đồ họa quan trọng.",
                "fa-database"
        ));
    }

    private void seedInitialTickets() {
        RepairTicket t1 = new RepairTicket(
                "RP-20261029-101",
                "Trần Văn Hưng",
                "0912345678",
                "hung.tran@gmail.com",
                "LAPTOP",
                "Laptop ASUS TUF Gaming F15",
                "PKG-01",
                "Vệ Sinh Laptop & Tra Keo Tản Nhiệt MX-4",
                150000,
                "Máy dùng 2 năm chưa vệ sinh, quạt kêu to và nhiệt độ chơi game lên 95 độ C dẫn đến tụt xung giật lag.",
                "TAI_SHOWROOM",
                "Showroom TechStore Quận 10, TP.HCM",
                "29/10/2026",
                "09:30 - 11:30",
                "KIEM_THU_QA",
                "Đã vệ sinh sạch bụi cánh quạt, tra keo MX-4 xịn. Nhiệt độ full load Furmark giảm từ 95°C xuống 73°C cực mát. Đang hoàn thiện bàn giao.",
                "KTV. Lê Hoàng Nam",
                "Linh kiện nguyên bản, không cong vênh. Đã bàn giao tem bảo hành 3 tháng.",
                "29/10/2026 09:35",
                "29/10/2026 11:15"
        );
        tickets.put(t1.getId(), t1);

        RepairTicket t2 = new RepairTicket(
                "RP-20261029-102",
                "Nguyễn Thị Mai",
                "0987654321",
                "mai.nguyen@company.vn",
                "PC_DESKTOP",
                "PC Đồ Họa Core i7 12700 / RTX 3060",
                "PKG-05",
                "Sửa Chữa Mainboard Laptop / PC Mất Nguồn",
                550000,
                "Máy bật không lên nguồn, quạt nguồn quay nhích nhẹ rồi tắt ngúm sau khi bị chập điện văn phòng.",
                "TAN_NOI",
                "Số 45 Điện Biên Phủ, Phường Đa Kao, Quận 1, TP.HCM",
                "29/10/2026",
                "14:00 - 16:00",
                "DANG_SUA_CHUA",
                "Kỹ thuật viên đã kiểm tra phát hiện chập tụ 12V trên đường cấp nguồn CPU của Mainboard B660. Đang thay thế linh kiện SMD.",
                "KTV. Nguyễn Vũ Long",
                "Cần kiểm tra lại bộ nguồn trước khi cấp điện thử nghiệm.",
                "29/10/2026 14:10",
                "30/10/2026 10:00"
        );
        tickets.put(t2.getId(), t2);
    }

    public List<RepairBookingDTO.RepairPackageInfo> getAllPackages() {
        return new ArrayList<>(packageCatalog.values());
    }

    public RepairTicket bookTicket(RepairBookingDTO.BookingRequest req) {
        if (req == null || req.getCustomerName() == null || req.getCustomerName().trim().length() < 2) {
            throw new IllegalArgumentException("Vui lòng nhập họ tên khách hàng (tối thiểu 2 ký tự)!");
        }
        String phone = req.getPhoneNumber() != null ? req.getPhoneNumber().trim().replaceAll("[\\s.\\-]", "") : "";
        if (!phone.matches("^0[0-9]{9,10}$")) {
            throw new IllegalArgumentException("Số điện thoại liên hệ không hợp lệ (phải bắt đầu bằng 0 và gồm 10–11 chữ số)!");
        }
        String receiveMethod = (req.getReceiveMethod() != null && !req.getReceiveMethod().isEmpty())
                ? req.getReceiveMethod().trim().toUpperCase(Locale.ROOT) : "TAI_SHOWROOM";
        if ("TAN_NOI".equals(receiveMethod) && (req.getCustomerAddress() == null || req.getCustomerAddress().trim().length() < 5)) {
            throw new IllegalArgumentException("Vui lòng nhập đầy đủ địa chỉ nhà / văn phòng để kỹ thuật viên đến tận nơi!");
        }

        String dateStr = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String ticketId = "RP-" + dateStr + "-" + counter.incrementAndGet();

        RepairBookingDTO.RepairPackageInfo pkg = packageCatalog.get(req.getPackageId());
        String pkgName = pkg != null ? pkg.getName() : "Dịch vụ kiểm tra chẩn đoán kỹ thuật";
        double cost = pkg != null ? pkg.getPrice() : 100000;
        String devType = req.getDeviceType() != null ? req.getDeviceType().toUpperCase(Locale.ROOT) : "PC_DESKTOP";
        String assignedKtv = "LAPTOP".equals(devType) ? "KTV. Lê Hoàng Nam (Chuyên Laptop)" : "KTV. Nguyễn Vũ Long (Chuyên PC & Mainboard)";

        String formattedNow = LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm"));

        RepairTicket ticket = new RepairTicket(
                ticketId,
                req.getCustomerName().trim(),
                phone,
                req.getEmail() != null ? req.getEmail().trim() : "",
                devType,
                (req.getDeviceBrandModel() != null && !req.getDeviceBrandModel().trim().isEmpty()) ? req.getDeviceBrandModel().trim() : "Thiết bị máy tính cá nhân",
                req.getPackageId(),
                pkgName,
                cost,
                req.getIssueDescription() != null ? req.getIssueDescription().trim() : "",
                receiveMethod,
                (req.getCustomerAddress() != null && !req.getCustomerAddress().trim().isEmpty()) ? req.getCustomerAddress().trim() : "Tiếp nhận tại Showroom TechStore",
                (req.getAppointmentDate() != null && !req.getAppointmentDate().trim().isEmpty()) ? req.getAppointmentDate().trim() : "Hôm nay",
                (req.getAppointmentSlot() != null && !req.getAppointmentSlot().trim().isEmpty()) ? req.getAppointmentSlot().trim() : "Giờ hành chính (08:30 - 17:30)",
                "TIEP_NHAN",
                "Yêu cầu đã được tiếp nhận lên hệ thống. Bộ phận Kỹ thuật TechStore sẽ liên hệ khách hàng xác nhận lịch trong 15 phút.",
                assignedKtv,
                "Đã khởi tạo phiếu sửa chữa online và phân công " + assignedKtv + ".",
                formattedNow,
                "Dự kiến trong vòng 24h sau khi nhận máy"
        );

        tickets.put(ticketId, ticket);
        return ticket;
    }

    public RepairTicket getTicketByCode(String code) {
        if (code == null) return null;
        String clean = code.trim().toUpperCase(Locale.ROOT);
        return tickets.get(clean);
    }

    public List<RepairTicket> getAllTickets() {
        List<RepairTicket> list = new ArrayList<>(tickets.values());
        list.sort((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()));
        return list;
    }

    public RepairTicket updateTicketStatus(String id, String status, String statusMessage) {
        if (id == null) return null;
        RepairTicket tk = tickets.get(id.trim().toUpperCase(Locale.ROOT));
        if (tk == null) tk = tickets.get(id.trim());
        if (tk == null) return null;
        if (status != null && !status.trim().isEmpty()) {
            tk.setStatus(status.trim().toUpperCase(Locale.ROOT));
        }
        if (statusMessage != null && !statusMessage.trim().isEmpty()) {
            tk.setStatusMessage(statusMessage.trim());
        }
        return tk;
    }
}
