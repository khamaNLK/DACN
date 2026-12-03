package com.dacn.techstore.repository;

import com.dacn.techstore.model.*;
import org.springframework.stereotype.Component;

import jakarta.annotation.PostConstruct;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class DataStore {

    private final Map<String, User> users = new ConcurrentHashMap<>();
    private final Map<String, Category> categories = new ConcurrentHashMap<>();
    private final Map<String, Product> products = new ConcurrentHashMap<>();
    private final Map<String, Order> orders = new ConcurrentHashMap<>();
    private final Map<String, Warehouse> warehouses = new ConcurrentHashMap<>();
    private final Map<String, Container> containers = new ConcurrentHashMap<>();
    private final Map<String, TechNews> newsList = new ConcurrentHashMap<>();
    private final Map<String, Promotion> promotions = new ConcurrentHashMap<>();
    private final Map<String, List<Review>> productReviews = new ConcurrentHashMap<>();
    private final List<StockMovement> stockMovements = Collections.synchronizedList(new ArrayList<>());

    // Container route simulation coordinates: North to South waypoints (Hà Nội -> Đà Nẵng -> TP.HCM -> Cần Thơ)
    private final List<double[]> routeHnToHcm = Arrays.asList(
            new double[]{21.0285, 105.8542}, // Hà Nội
            new double[]{20.4500, 105.9000}, // Phủ Lý - Hà Nam
            new double[]{19.8000, 105.7800}, // Thanh Hóa
            new double[]{18.6800, 105.6800}, // Vinh - Nghệ An
            new double[]{17.4700, 106.6000}, // Đồng Hới - Quảng Bình
            new double[]{16.4637, 107.5909}, // Huế
            new double[]{16.0544, 108.2022}, // Đà Nẵng
            new double[]{15.1200, 108.8000}, // Quảng Ngãi
            new double[]{13.7800, 109.2200}, // Quy Nhơn - Bình Định
            new double[]{12.2400, 109.1900}, // Nha Trang - Khánh Hòa
            new double[]{11.5600, 108.9900}, // Phan Rang
            new double[]{10.9300, 108.1000}, // Phan Thiết
            new double[]{10.9500, 106.8200}, // Biên Hòa - Đồng Nai
            new double[]{10.8231, 106.6297}  // TP. Hồ Chí Minh
    );

    private final List<double[]> routeHpToDn = Arrays.asList(
            new double[]{20.8449, 106.6881}, // Hải Phòng
            new double[]{20.4333, 106.1667}, // Nam Định
            new double[]{20.2506, 105.9745}, // Ninh Bình
            new double[]{19.8000, 105.7800}, // Thanh Hóa
            new double[]{18.6800, 105.6800}, // Vinh - Nghệ An
            new double[]{18.3428, 105.9057}, // Hà Tĩnh
            new double[]{17.4700, 106.6000}, // Đồng Hới - Quảng Bình
            new double[]{16.8163, 107.1003}, // Đông Hà - Quảng Trị
            new double[]{16.4637, 107.5909}, // Huế
            new double[]{16.0544, 108.2022}  // Đà Nẵng
    );

    private final List<double[]> routeHcmToCt = Arrays.asList(
            new double[]{10.8231, 106.6297}, // TP. Hồ Chí Minh
            new double[]{10.6500, 106.4800}, // Bến Lức - Long An
            new double[]{10.5359, 106.4137}, // Tân An - Long An
            new double[]{10.3600, 106.3600}, // Mỹ Tho - Tiền Giang
            new double[]{10.2537, 105.9722}, // Vĩnh Long
            new double[]{10.0452, 105.7469}  // Cần Thơ
    );

    private final List<double[]> routeHcmToDn = Arrays.asList(
            new double[]{10.8231, 106.6297}, // TP. Hồ Chí Minh
            new double[]{10.9500, 106.8200}, // Biên Hòa
            new double[]{10.9300, 108.1000}, // Phan Thiết
            new double[]{11.5600, 108.9900}, // Phan Rang
            new double[]{12.2400, 109.1900}, // Nha Trang
            new double[]{13.0955, 109.3209}, // Tuy Hòa - Phú Yên
            new double[]{13.7800, 109.2200}, // Quy Nhơn
            new double[]{15.1200, 108.8000}, // Quảng Ngãi
            new double[]{16.0544, 108.2022}  // Đà Nẵng
    );

    @PostConstruct
    public void init() {
        seedUsers();
        seedCategories();
        seedWarehouses();
        seedContainers();
        seedProducts();
        seedNews();
        seedPromotions();
        seedOrders();
        seedStockMovements();
    }

    private void seedCategories() {
        String ts = "01/10/2026 08:00";
        categories.put("LAPTOP", new Category("LAPTOP", "Laptop & MacBook", "Máy tính xách tay Gaming, Đồ họa, Văn phòng chính hãng", "fa-laptop", 1, ts));
        categories.put("PC_DESKTOP", new Category("PC_DESKTOP", "PC Văn Phòng & Đồng Bộ", "Máy tính để bàn văn phòng, Workstation lắp ráp đồng bộ", "fa-desktop", 2, ts));
        categories.put("MONITOR", new Category("MONITOR", "Màn Hình Máy Tính", "Màn hình Gaming 180Hz-240Hz, đồ họa chuẩn màu IPS/OLED", "fa-display", 3, ts));
        categories.put("CPU", new Category("CPU", "Bộ Vi Xử Lý (CPU)", "Vi xử lý Intel Core Gen 12/13/14 & AMD Ryzen AM4/AM5", "fa-microchip", 4, ts));
        categories.put("MAINBOARD", new Category("MAINBOARD", "Bo Mạch Chủ (Mainboard)", "Bo mạch chủ chipset B760, Z790, B650 hỗ trợ DDR4/DDR5", "fa-chess-board", 5, ts));
        categories.put("RAM", new Category("RAM", "Bộ Nhớ Trong (RAM)", "Thanh nhớ DDR4 / DDR5 Bus cao cho PC & Workstation", "fa-memory", 6, ts));
        categories.put("GPU", new Category("GPU", "Card Đồ Họa (VGA / GPU)", "Card màn hình NVIDIA GeForce RTX 4000 & AMD Radeon RX", "fa-vr-cardboard", 7, ts));
        categories.put("STORAGE", new Category("STORAGE", "Ổ Cứng SSD / HDD", "Ổ cứng thể rắn NVMe PCIe Gen 4x4 tốc độ cao", "fa-hard-drive", 8, ts));
        categories.put("PSU", new Category("PSU", "Nguồn Máy Tính (PSU)", "Bộ nguồn chuẩn 80 Plus Bronze / Gold ATX 3.0", "fa-bolt", 9, ts));
        categories.put("CASE", new Category("CASE", "Vỏ Máy Tính (Case)", "Thùng máy Mid-Tower kính cường lực, hỗ trợ VGA dài", "fa-computer", 10, ts));
        categories.put("COOLER", new Category("COOLER", "Tản Nhiệt Khí & Nước AIO", "Tản nhiệt tháp khí & tản nhiệt nước AIO 240/360mm", "fa-fan", 11, ts));
        categories.put("ACCESSORY", new Category("ACCESSORY", "Gaming Gear & Phụ Kiện", "Chuột không dây, bàn phím cơ, tai nghe, thiết bị ngoại vi", "fa-headphones", 12, ts));
    }

    private void seedStockMovements() {
        stockMovements.add(new StockMovement(
                "STK-20261201-001", "LAP-001", "LAP-ASUS-G16",
                "Laptop Gaming ASUS ROG Strix G16 G614JVR",
                "WH-HCM", "IMPORT_FILE", 12, 13, 25,
                "BATCH-INIT-2026", "Nhập lô hàng đầu kỳ từ file Excel nhà phân phối ASUS VN",
                "admin", "01/12/2026 08:30"
        ));
        stockMovements.add(new StockMovement(
                "STK-20261202-002", "CPU-001", "CPU-INT-13400F",
                "CPU Intel Core i5-13400F",
                "WH-HN", "RESTOCK", 20, 10, 30,
                "RESTOCK-HN-1202", "Bổ sung định mức tồn kho an toàn Kho Tổng Miền Bắc",
                "kho_hanoi", "02/12/2026 14:15"
        ));
        stockMovements.add(new StockMovement(
                "STK-20261203-003", "PC-TS-006", "PC-TS-PRO-I50248",
                "PC TechStore WorkPro MT I50248",
                "WH-HCM", "ORDER_DEDUCT", 25, -1, 24,
                "TS-20261110-002", "Trừ tồn kho tự động theo đơn hàng #TS-20261110-002 (BOPIS)",
                "system", "03/12/2026 10:05"
        ));
    }

    private void seedUsers() {
        users.put("USR-001", new User("USR-001", "khachhang", "123456", "Nguyễn Lữ Khâm", "khamnguyen@techstore.vn", "0909123456", "236B Lê Văn Sỹ, Phường Tân Sơn Hòa, TP.HCM", "ROLE_CUSTOMER", "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120"));
        users.put("USR-002", new User("USR-002", "admin", "admin123", "Quản Trị Viên Hệ Thống", "admin@techstore.vn", "0988776655", "Tòa nhà TechStore, Q. Tân Bình, TP.HCM", "ROLE_ADMIN", "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=120"));
        users.put("USR-003", new User("USR-003", "kho_hanoi", "kho123", "Trần Đình Trọng (Quản lý kho HN)", "khohn@techstore.vn", "0912334455", "KCN Thăng Long, Đông Anh, Hà Nội", "ROLE_WAREHOUSE_MANAGER", "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120"));
        users.put("USR-004", new User("USR-004", "logistics_dn", "logistics123", "Lê Văn Hùng (Điều phối viên)", "logistics@techstore.vn", "0934567890", "KCN Hòa Khánh, Liên Chiểu, Đà Nẵng", "ROLE_LOGISTICS", "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120"));
    }

    private void seedWarehouses() {
        warehouses.put("WH-HN", new Warehouse("WH-HN", "WH-HN", "Kho Tổng Miền Bắc (Hà Nội)", "BẮC", "KCN Thăng Long, Huyện Đông Anh, TP. Hà Nội", "Hà Nội", 21.0285, 105.8542, "024-3888-9999", "Trần Đình Trọng", 5000, 3850, 4));
        warehouses.put("WH-HP", new Warehouse("WH-HP", "WH-HP", "Kho Cảng Quốc Tế Hải Phòng", "BẮC", "Khu kinh tế Đình Vũ, Quận Hải An, TP. Hải Phòng", "Hải Phòng", 20.8449, 106.6881, "0225-366-8888", "Hoàng Kim Sơn", 3500, 2100, 2));
        warehouses.put("WH-DN", new Warehouse("WH-DN", "WH-DN", "Kho Trung Chuyển Miền Trung (Đà Nẵng)", "TRUNG", "Đường số 3, KCN Hòa Khánh, Quận Liên Chiểu, TP. Đà Nẵng", "Đà Nẵng", 16.0544, 108.2022, "0236-399-5555", "Vũ Quốc Bảo", 4000, 2900, 3));
        warehouses.put("WH-HCM", new Warehouse("WH-HCM", "WH-HCM", "Kho Tổng Miền Nam (TP. Hồ Chí Minh)", "NAM", "KCN Tân Bình mở rộng, Phường Tây Thạnh, Quận Tân Phú, TP.HCM", "TP. Hồ Chí Minh", 10.8231, 106.6297, "028-3999-7777", "Nguyễn Lữ Khâm", 8000, 6800, 6));
        warehouses.put("WH-CT", new Warehouse("WH-CT", "WH-CT", "Kho Phân Phối Miền Tây (Cần Thơ)", "TÂY NAM BỘ", "KCN Trà Nóc 1, Quận Bình Thủy, TP. Cần Thơ", "Cần Thơ", 10.0452, 105.7469, "0292-388-2222", "Phạm Minh Tâm", 2500, 1450, 2));
    }

    private void seedContainers() {
        Container c1 = new Container("CONT-01", "CONT-HN-HCM-01", "29C-882.19", "Nguyễn Văn Hùng", "0908111222",
                "WH-HN", "WH-HCM", "Tuyến Bắc - Nam (Hà Nội -> TP.HCM)",
                16.0544, 108.2022, 68.5, "IN_TRANSIT", 52,
                26.4, 58.0, 0.38, true,
                "450 Laptops Gaming Asus ROG & 200 Card ASUS RTX 4070 Ti Super", 14500000000.0);

        Container c2 = new Container("CONT-02", "CONT-HP-DN-02", "15B-452.90", "Trần Bá Đạt", "0912444555",
                "WH-HP", "WH-DN", "Hải Phòng -> Đà Nẵng (Tuyến Duyên Hải)",
                18.6800, 105.6800, 72.0, "IN_TRANSIT", 38,
                47.8, 66.0, 0.45, true, // Overheat alert test (> 45°C)
                "1,200 CPU Intel Core i7-14700K & 800 Thanh RAM Corsair DDR5", 9800000000.0);

        Container c3 = new Container("CONT-03", "CONT-HCM-CT-03", "51D-938.12", "Lý Gia Hào", "0933777888",
                "WH-HCM", "WH-CT", "TP.HCM -> Cần Thơ (Cao tốc Trung Lương - Mỹ Thuận)",
                10.3500, 106.1000, 80.0, "IN_TRANSIT", 75,
                27.2, 55.0, 4.15, true, // Shock impact alert test (> 3.5G)
                "350 Màn hình Gaming ASUS 27 inch 180Hz & 500 Bộ nguồn Corsair RM850e", 3200000000.0);

        Container c4 = new Container("CONT-04", "CONT-HCM-DN-04", "51C-712.34", "Đặng Văn Nam", "0977222333",
                "WH-HCM", "WH-DN", "TP.HCM -> Đà Nẵng",
                11.9500, 109.1500, 65.0, "IN_TRANSIT", 22,
                28.5, 61.0, 0.32, true,
                "600 Vỏ Case NZXT & 400 Tản nhiệt nước AIO DeepCool", 2100000000.0);

        containers.put(c1.getCode(), c1);
        containers.put(c2.getCode(), c2);
        containers.put(c3.getCode(), c3);
        containers.put(c4.getCode(), c4);
    }

    private void seedProducts() {
        // --- LAPTOPS ---
        addProduct(new Product("LAP-001", "LAP-ASUS-G16", "Laptop Gaming ASUS ROG Strix G16 G614JVR (i9-14900HX, RTX 4080, 32GB DDR5, 1TB SSD, 2.5K 240Hz)", "LAPTOP", "ASUS", 54990000, 59990000, "Siêu phẩm laptop gaming đỉnh cao với bộ vi xử lý Intel Gen 14 và card đồ họa NVIDIA RTX 4080 12GB TGP 175W.", "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=500", 25, false));
        addProduct(new Product("LAP-002", "LAP-DELL-XPS15", "Laptop Dell XPS 15 9530 (Core i7-13700H, RTX 4060, 16GB, 1TB SSD, OLED 3.5K Touch)", "LAPTOP", "DELL", 46990000, 51000000, "Thiết kế vỏ nhôm nguyên khối sang trọng, màn hình cảm ứng OLED viền siêu mỏng InfinityEdge.", "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500", 18, false));
        addProduct(new Product("LAP-003", "LAP-LENOVO-LEGION5", "Laptop Lenovo Legion Pro 5 16IRX9 (i7-14650HX, RTX 4060 8GB, 16GB DDR5, 512GB SSD, WQXGA 165Hz)", "LAPTOP", "LENOVO", 36490000, 39990000, "Hệ thống tản nhiệt Legion Coldfront 5.0 hàng đầu, bàn phím TrueStrike phản hồi nhanh.", "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=500", 30, false));
        addProduct(new Product("LAP-004", "LAP-MAC-M3PRO", "Apple MacBook Pro 14 M3 Pro (18GB Unified RAM, 512GB SSD, Space Black 2024)", "LAPTOP", "APPLE", 49990000, 52990000, "Hiệu năng đột phá từ chip M3 Pro, thời lượng pin ấn tượng lên đến 22 giờ sử dụng.", "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500", 40, false));

        // --- PC VĂN PHÒNG & MÁY TRẠM ĐỒNG BỘ CHÍNH HÃNG ---
        addProduct(new Product("PC-TS-001", "PC-TS-PRO-I50231", "PC TechStore WorkPro MT I50231 (Intel Core i5-12500, 8GB DDR4, 512GB SSD, Intel UHD 770)", "PC_DESKTOP", "TECHSTORE", 12990000, 17990000, "Máy tính để bàn văn phòng tối ưu xử lý đa nhiệm, Excel dung lượng lớn và phần mềm kế toán mượt mà.", "https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=500", 25, false));
        addProduct(new Product("PC-LEN-001", "PC-LEN-NEO30S", "PC Lenovo ThinkCentre Neo 30s Gen 5 (Intel Core i5-13420H, 16GB RAM, 512GB SSD, Windows 11)", "PC_DESKTOP", "LENOVO", 23790000, 26390000, "Dòng máy trạm văn phòng doanh nghiệp siêu bền bỉ chuẩn quân đội, bảo mật chip TPM 2.0.", "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=500", 15, false));
        addProduct(new Product("PC-TS-002", "PC-TS-PRO-IT30230", "PC TechStore WorkPro MT IT30230 (Intel Core i3-14100, 8GB DDR4, 512GB SSD, Free DOS)", "PC_DESKTOP", "TECHSTORE", 10490000, 14490000, "Thế hệ CPU Intel Gen 14 mới nhất với xung nhịp cao, tiết kiệm điện năng cho văn phòng hiện đại.", "https://images.unsplash.com/photo-1547082299-de196ea013d6?w=500", 30, false));
        addProduct(new Product("PC-HP-001", "PC-HP-OMNI-S03", "PC HP Omnidesk S03-0023d (Intel Core i3-13100, 8GB RAM, 512GB SSD, Windows 11 Home)", "PC_DESKTOP", "HP", 16790000, 19990000, "Thiết kế case mỏng nhỏ gọn thanh lịch, tích hợp sẵn Windows 11 bản quyền trọn đời.", "https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=500", 20, false));
        addProduct(new Product("PC-HP-002", "PC-HP-PRODESK-G1I", "PC HP ProDesk 4 SFF G1i (Intel Core Ultra 7-265, 16GB DDR5, 512GB SSD, Windows 11 Pro)", "PC_DESKTOP", "HP", 29790000, 37790000, "Đột phá vi xử lý Intel Core Ultra AI tích hợp NPU, ram DDR5 tốc độ cao cho xử lý dữ liệu lớn.", "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=500", 12, false));
        addProduct(new Product("PC-DELL-001", "PC-DELL-PRO-TOWER", "PC Dell Pro Tower QCT1250 (Intel Core Ultra 5-235, 16GB DDR5, 512GB SSD, Windows 11)", "PC_DESKTOP", "DELL", 26790000, 27990000, "Thùng máy dạng tháp tản nhiệt thông minh, vận hành êm ái 24/7 phục vụ văn phòng cao cấp.", "https://images.unsplash.com/photo-1547082299-de196ea013d6?w=500", 18, false));
        addProduct(new Product("PC-TS-003", "PC-TS-PRO-A50241", "PC TechStore WorkPro MT A50241 (AMD Ryzen 5 5500GT, 16GB RAM, 512GB SSD, Radeon)", "PC_DESKTOP", "TECHSTORE", 12490000, 15490000, "Hiệu năng đồ họa tích hợp Radeon Vega mạnh mẽ, xử lý Photoshop và Canva cực kỳ mượt mà.", "https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=500", 22, false));
        addProduct(new Product("PC-ASUS-001", "PC-ASUS-NUC15", "PC Asus NUC15CRHU Mini Desktop (Intel Core Ultra 5-225H, 16GB DDR5, 512GB SSD)", "PC_DESKTOP", "ASUS", 19790000, 20990000, "Kích thước siêu nhỏ gọn nằm gọn trong lòng bàn tay, hỗ trợ xuất cùng lúc 3 màn hình độ phân giải 4K.", "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=500", 25, false));
        addProduct(new Product("PC-MSI-001", "PC-MSI-CUBI-AI", "PC MSI Cubi NUC AI 1UMG (Intel Core Ultra 5-125H AI NPU, 16GB DDR5, 512GB SSD)", "PC_DESKTOP", "MSI", 19990000, 23190000, "Mini PC văn phòng thông minh đầu tiên tích hợp AI NPU tăng tốc các tác vụ họp trực tuyến và đồ họa.", "https://images.unsplash.com/photo-1547082299-de196ea013d6?w=500", 16, false));
        addProduct(new Product("PC-TS-004", "PC-TS-PRO-A30237", "PC TechStore WorkPro MT A30237 (AMD Ryzen 3 3200G, 8GB RAM, 256GB SSD, Free DOS)", "PC_DESKTOP", "TECHSTORE", 7290000, 10290000, "Bộ máy tính văn phòng giá rẻ quốc dân dưới 8 triệu đồng, đáp ứng hoàn hảo học tập và văn phòng.", "https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=500", 35, false));
        addProduct(new Product("PC-HP-003", "PC-HP-OMNI-S042", "PC HP Omnidesk S03-0042d (Intel Core i7-14700, 16GB RAM, 512GB SSD, Windows 11)", "PC_DESKTOP", "HP", 27790000, 32990000, "Sức mạnh vi xử lý Core i7 thế hệ 14 với 20 nhân xử lý, giải pháp hoàn hảo cho văn phòng quản lý cấp cao.", "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=500", 14, false));
        addProduct(new Product("PC-LEN-002", "PC-LEN-NEO50S", "PC Lenovo ThinkCentre Neo 50s Gen 6 (Intel Core Ultra 5 225, 16GB DDR5, 512GB SSD)", "PC_DESKTOP", "LENOVO", 26790000, 29990000, "Thiết kế Small Form Factor tiết kiệm diện tích bàn làm việc, tiêu chuẩn tiết kiệm điện năng xanh Energy Star.", "https://images.unsplash.com/photo-1547082299-de196ea013d6?w=500", 20, false));
        addProduct(new Product("PC-TS-005", "PC-TS-PRO-I50245", "PC TechStore WorkPro MT I50245 (Intel Core i5-12400, 16GB RAM, 512GB SSD, Free DOS)", "PC_DESKTOP", "TECHSTORE", 15790000, 18790000, "Cấu hình chuẩn văn phòng lập trình và thiết kế 2D với 16GB RAM chạy đa nhiệm cực nhanh.", "https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=500", 28, false));
        addProduct(new Product("PC-TS-006", "PC-TS-PRO-I50248", "PC TechStore WorkPro MT I50248 (Intel Core i5-14400, 16GB RAM, 512GB SSD, Free DOS)", "PC_DESKTOP", "TECHSTORE", 16890000, 19890000, "Trang bị CPU Intel Core i5 thế hệ 14 mới nhất với 10 nhân 16 luồng, xử lý đồ họa mượt mà.", "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=500", 24, false));
        addProduct(new Product("PC-TS-007", "PC-TS-PRO-I50249", "PC TechStore WorkPro MT I50249 (Intel Core i5-14400, 16GB RAM, 1TB SSD WD Gen 4)", "PC_DESKTOP", "TECHSTORE", 19090000, 22090000, "Dung lượng lưu trữ siêu khủng 1TB SSD chuẩn Gen 4x4 đọc ghi 5000MB/s.", "https://images.unsplash.com/photo-1547082299-de196ea013d6?w=500", 15, false));
        addProduct(new Product("PC-TS-008", "PC-TS-PRO-MTX-I50238", "PC TechStore WorkPro MTX I50238 (Intel Core i5-14400, Tản Aigo RGB, 16GB, 512GB SSD)", "PC_DESKTOP", "TECHSTORE", 16790000, 19790000, "Tản nhiệt tháp Aigo ICE200 Pro LED RGB giữ nhiệt độ mát mẻ khi làm việc liên tục.", "https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=500", 20, false));
        addProduct(new Product("PC-HP-004", "PC-HP-PRO-TOWER-G9", "PC HP Pro Tower 280 G9 PCI (Intel Core i5-14500, 16GB DDR5, 512GB SSD, Windows 11)", "PC_DESKTOP", "HP", 24790000, 26990000, "Thương hiệu HP danh tiếng, độ ổn định cực cao cùng khả năng nâng cấp linh hoạt trong tương lai.", "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=500", 18, false));
        addProduct(new Product("PC-TS-009", "PC-TS-PRO-A50236", "PC TechStore WorkPro MT A50236 (AMD Ryzen 5 5500GT, 16GB RAM, 1TB SSD Kioxia Gen 3)", "PC_DESKTOP", "TECHSTORE", 13690000, 16690000, "Cấu hình AMD quốc dân giá tốt kèm 1TB SSD lưu trữ tài liệu kế toán thoải mái.", "https://images.unsplash.com/photo-1547082299-de196ea013d6?w=500", 22, false));
        addProduct(new Product("PC-TS-010", "PC-TS-PRO-I30250", "PC TechStore WorkPro MT I30250 (Intel Core i3-14100, Tản Aigo RGB, 16GB, 512GB SSD)", "PC_DESKTOP", "TECHSTORE", 12990000, 15990000, "Dàn máy văn phòng i3 Gen 14 kết hợp 16GB RAM giá cực mềm cho startup.", "https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=500", 30, false));
        addProduct(new Product("PC-LEN-003", "PC-LEN-NEO50T", "PC Lenovo ThinkCentre Neo 50t Gen 6 (Intel Core Ultra 5-225, 16GB DDR5, 512GB SSD)", "PC_DESKTOP", "LENOVO", 24790000, 26990000, "Dòng PC dạng tháp mạnh mẽ dành cho phòng lab đào tạo và văn phòng kỹ thuật.", "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=500", 14, false));

        // --- HÀNG GIẢM GIÁ / CLEARANCE PROMOTIONS ---
        Product clr1 = new Product("CLR-001", "CLR-MSI-GF63", "Laptop Gaming MSI GF63 Thin 11UC (Core i5-11400H, RTX 3050, 8GB, 512GB) - Hàng Giảm Giá Sốc", "LAPTOP", "MSI", 11990000, 18500000, "Máy trưng bày tại showroom, ngoại hình đẹp 98%, chưa qua sửa chữa, bảo hành chính hãng còn 6 tháng.", "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=500", 6, true);
        clr1.setClearanceCondition("Hàng trưng bày showroom (98%)");
        clr1.setClearanceWarrantyMonths(6);
        clr1.setClearanceReason("Xả hàng trưng bày cuối đợt đón model mới - Giảm giá sốc");
        addProduct(clr1);

        Product clr2 = new Product("CLR-002", "CLR-VGA-3070", "Card Màn Hình ASUS TUF Gaming RTX 3070 8GB V2 OC - Like New 99% (Giảm Giá Sốc)", "GPU", "ASUS", 7290000, 14990000, "Hàng bảo hành đổi mới của hãng, chưa sử dụng, đầy đủ hộp, bảo hành 12 tháng tại TechStore.", "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500", 12, true);
        clr2.setClearanceCondition("Like New 99% Fullbox");
        clr2.setClearanceWarrantyMonths(12);
        clr2.setClearanceReason("Hàng trôi bảo hành hãng xả kho trợ giá cực tốt");
        clr2.setVgaLengthMm(299);
        clr2.setTdpWatt(220);
        addProduct(clr2);

        Product clr3 = new Product("CLR-003", "CLR-DELL-P2419H", "Màn Hình Dell Professional P2419H 24 inch IPS FHD - Ưu Đãi Giảm Giá Văn Phòng", "MONITOR", "DELL", 2150000, 3990000, "Màn hình thu hồi từ dự án doanh nghiệp, hiển thị chuẩn màu không điểm chết, chân đế xoay đa hướng.", "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500", 15, true);
        clr3.setClearanceCondition("Dự án Grade A (95%)");
        clr3.setClearanceWarrantyMonths(3);
        clr3.setClearanceReason("Ưu đãi giảm giá hàng thu hồi văn phòng");
        addProduct(clr3);

        // --- PC BUILDER COMPONENTS ---
        // 1. CPU
        Product cpu1 = new Product("CPU-001", "CPU-I5-13400F", "CPU Intel Core i5-13400F (10 Nhân 16 Luồng, LGA1700, Up to 4.6GHz)", "CPU", "INTEL", 4890000, 5490000, "CPU quốc dân phân khúc tầm trung tối ưu gaming và làm việc.", "https://images.unsplash.com/photo-1555617778-02518510b9fa?w=500", 45, false);
        cpu1.setSocket("LGA1700");
        cpu1.setTdpWatt(65);
        addProduct(cpu1);

        Product cpu2 = new Product("CPU-002", "CPU-I7-14700K", "CPU Intel Core i7-14700K (20 Nhân 28 Luồng, LGA1700, Up to 5.6GHz)", "CPU", "INTEL", 10490000, 11490000, "Sức mạnh vượt trội cho thiết kế đồ họa nặng và render 4K/8K.", "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?w=500", 35, false);
        cpu2.setSocket("LGA1700");
        cpu2.setTdpWatt(125);
        addProduct(cpu2);

        Product cpu3 = new Product("CPU-003", "CPU-R5-7600X", "CPU AMD Ryzen 5 7600X (6 Nhân 12 Luồng, AM5, Up to 5.3GHz)", "CPU", "AMD", 5590000, 6200000, "Kiến trúc Zen 4 tiến trình 5nm mạnh mẽ, hiệu năng đơn nhân bứt phá.", "https://images.unsplash.com/photo-1555617778-02518510b9fa?w=500", 28, false);
        cpu3.setSocket("AM5");
        cpu3.setTdpWatt(105);
        addProduct(cpu3);

        Product cpu4 = new Product("CPU-004", "CPU-R7-7800X3D", "CPU AMD Ryzen 7 7800X3D (8 Nhân 16 Luồng, AM5, 3D V-Cache)", "CPU", "AMD", 11290000, 12500000, "Vua chơi game số 1 thế giới với bộ nhớ đệm 3D V-Cache 96MB.", "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?w=500", 22, false);
        cpu4.setSocket("AM5");
        cpu4.setTdpWatt(120);
        addProduct(cpu4);

        Product cpu5 = new Product("CPU-005", "CPU-I3-12100F", "CPU Intel Core i3-12100F (4 Nhân 8 Luồng, LGA1700, Up to 4.3GHz)", "CPU", "INTEL", 1990000, 2390000, "Vi xử lý quốc dân phân khúc học sinh sinh viên, gaming cơ bản mượt mà.", "https://images.unsplash.com/photo-1555617778-02518510b9fa?w=500", 60, false);
        cpu5.setSocket("LGA1700");
        cpu5.setTdpWatt(58);
        addProduct(cpu5);

        Product cpu6 = new Product("CPU-006", "CPU-R5-5600", "CPU AMD Ryzen 5 5600 (6 Nhân 12 Luồng, AM4, Up to 4.4GHz)", "CPU", "AMD", 2590000, 2990000, "Hiệu năng AMD vô địch tầm giá cho game thủ và đa nhiệm văn phòng.", "https://images.unsplash.com/photo-1555617778-02518510b9fa?w=500", 45, false);
        cpu6.setSocket("AM4");
        cpu6.setTdpWatt(65);
        addProduct(cpu6);

        Product cpu7 = new Product("CPU-007", "CPU-I5-12400F", "CPU Intel Core i5-12400F (6 Nhân 12 Luồng, LGA1700, Up to 4.4GHz)", "CPU", "INTEL", 2990000, 3490000, "Lựa chọn vàng tầm giá dưới 3 triệu đồng cho mọi bộ máy chơi game và đồ họa.", "https://images.unsplash.com/photo-1555617778-02518510b9fa?w=500", 50, false);
        cpu7.setSocket("LGA1700");
        cpu7.setTdpWatt(65);
        addProduct(cpu7);

        // 2. MAINBOARD
        Product mb1 = new Product("MB-001", "MB-ASUS-B760M-D4", "Mainboard ASUS PRIME B760M-K D4 (LGA1700, DDR4, Micro-ATX)", "MAINBOARD", "ASUS", 2690000, 3100000, "Bo mạch chủ Intel B760 kinh tế hỗ trợ RAM DDR4.", "https://images.unsplash.com/photo-1518770660439-4636190af475?w=500", 50, false);
        mb1.setSocket("LGA1700");
        mb1.setRamType("DDR4");
        mb1.setFormFactor("Micro-ATX");
        addProduct(mb1);

        Product mb2 = new Product("MB-002", "MB-MSI-B760-D5", "Mainboard MSI MAG B760 TOMAHAWK WIFI (LGA1700, DDR5, ATX)", "MAINBOARD", "MSI", 5290000, 5800000, "Dàn phase nguồn 12+1+1 Duet Rail 75A cấp điện ổn định, hỗ trợ RAM DDR5 7200+MHz.", "https://images.unsplash.com/photo-1518770660439-4636190af475?w=500", 30, false);
        mb2.setSocket("LGA1700");
        mb2.setRamType("DDR5");
        mb2.setFormFactor("ATX");
        addProduct(mb2);

        Product mb3 = new Product("MB-003", "MB-ASUS-B650-D5", "Mainboard ASUS TUF GAMING B650-PLUS WIFI (AM5, DDR5, ATX)", "MAINBOARD", "ASUS", 5690000, 6290000, "Thiết kế chuẩn độ bền quân đội TUF, hỗ trợ PCIe 5.0 M.2.", "https://images.unsplash.com/photo-1518770660439-4636190af475?w=500", 25, false);
        mb3.setSocket("AM5");
        mb3.setRamType("DDR5");
        mb3.setFormFactor("ATX");
        addProduct(mb3);

        Product mb4 = new Product("MB-004", "MB-ASUS-H610M-D4", "Mainboard ASUS PRIME H610M-K D4 (LGA1700, DDR4, Micro-ATX)", "MAINBOARD", "ASUS", 1690000, 1990000, "Mainboard giá rẻ bền bỉ cho Intel Gen 12/13/14 phân khúc phổ thông.", "https://images.unsplash.com/photo-1518770660439-4636190af475?w=500", 55, false);
        mb4.setSocket("LGA1700");
        mb4.setRamType("DDR4");
        mb4.setFormFactor("Micro-ATX");
        addProduct(mb4);

        Product mb5 = new Product("MB-005", "MB-MSI-A520M-D4", "Mainboard MSI A520M-A PRO (AM4, DDR4, Micro-ATX)", "MAINBOARD", "MSI", 1390000, 1690000, "Bo mạch chủ tiết kiệm cho dòng AMD Ryzen Socket AM4.", "https://images.unsplash.com/photo-1518770660439-4636190af475?w=500", 40, false);
        mb5.setSocket("AM4");
        mb5.setRamType("DDR4");
        mb5.setFormFactor("Micro-ATX");
        addProduct(mb5);

        // 3. RAM
        Product ram1 = new Product("RAM-001", "RAM-KNG-16G-D4", "RAM Kingston FURY Beast 16GB (2x8GB) DDR4 3200MHz", "RAM", "KINGSTON", 990000, 1250000, "Kit RAM tản nhiệt nhôm đen huyền bí, tương thích Intel XMP 2.0.", "https://images.unsplash.com/photo-1562976540-1502c2145186?w=500", 80, false);
        ram1.setRamType("DDR4");
        ram1.setCapacity("16GB (2x8GB)");
        addProduct(ram1);

        Product ram2 = new Product("RAM-002", "RAM-COR-32G-D5", "RAM Corsair Vengeance RGB 32GB (2x16GB) DDR5 6000MHz", "RAM", "CORSAIR", 3290000, 3790000, "Tốc độ băng thông vượt trội cho DDR5 kèm dải LED RGB 10 bóng tuyệt đẹp.", "https://images.unsplash.com/photo-1562976540-1502c2145186?w=500", 60, false);
        ram2.setRamType("DDR5");
        ram2.setCapacity("32GB (2x16GB)");
        addProduct(ram2);

        Product ram3 = new Product("RAM-003", "RAM-LEX-8G-D4", "RAM Lexar 8GB (1x8GB) DDR4 3200MHz", "RAM", "LEXAR", 450000, 590000, "RAM DDR4 tiêu chuẩn tốc độ cao phù hợp cấu hình văn phòng tiết kiệm.", "https://images.unsplash.com/photo-1562976540-1502c2145186?w=500", 90, false);
        ram3.setRamType("DDR4");
        ram3.setCapacity("8GB");
        addProduct(ram3);

        Product ram4 = new Product("RAM-004", "RAM-KNG-16G-D5", "RAM Kingston FURY Beast 16GB (2x8GB) DDR5 5600MHz", "RAM", "KINGSTON", 1690000, 1990000, "Kit RAM chuẩn DDR5 thế hệ mới băng thông cao cho dàn máy tầm trung.", "https://images.unsplash.com/photo-1562976540-1502c2145186?w=500", 45, false);
        ram4.setRamType("DDR5");
        ram4.setCapacity("16GB (2x8GB)");
        addProduct(ram4);

        // 4. GPU
        Product gpu1 = new Product("GPU-001", "GPU-MSI-4060", "Card Màn Hình MSI GeForce RTX 4060 VENTUS 2X BLACK 8G OC", "GPU", "MSI", 8390000, 9290000, "Cân mượt mọi tựa game FHD và 2K với công nghệ DLSS 3 và Frame Generation.", "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500", 40, false);
        gpu1.setTdpWatt(115);
        gpu1.setVgaLengthMm(199);
        addProduct(gpu1);

        Product gpu2 = new Product("GPU-002", "GPU-ASUS-4070S", "Card Màn Hình ASUS TUF Gaming GeForce RTX 4070 SUPER 12GB GDDR6X", "GPU", "ASUS", 18990000, 20990000, "Chiến game 2K/4K max setting, ray tracing đỉnh cao, quạt công nghệ Axial-tech.", "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500", 25, false);
        gpu2.setTdpWatt(220);
        gpu2.setVgaLengthMm(301);
        addProduct(gpu2);

        Product gpu3 = new Product("GPU-003", "GPU-GIGA-4080S", "Card Màn Hình GIGABYTE GeForce RTX 4080 SUPER GAMING OC 16GB", "GPU", "GIGABYTE", 30990000, 33500000, "Quái vật đồ họa chuyên dụng render AI, dựng phim 8K và gaming 4K cực đại.", "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500", 15, false);
        gpu3.setTdpWatt(320);
        gpu3.setVgaLengthMm(342);
        addProduct(gpu3);

        Product gpu4 = new Product("GPU-004", "GPU-ASUS-1650", "Card Màn Hình ASUS Dual GeForce GTX 1650 4GB GDDR6", "GPU", "ASUS", 3390000, 3990000, "Card đồ họa phổ thông chơi tốt LOL, FO4, Valorant và đồ họa 2D Photoshop.", "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500", 35, false);
        gpu4.setTdpWatt(75);
        gpu4.setVgaLengthMm(204);
        addProduct(gpu4);

        Product gpu5 = new Product("GPU-005", "GPU-SAP-RX6600", "Card Màn Hình Sapphire PULSE AMD Radeon RX 6600 8GB GDDR6", "GPU", "SAPPHIRE", 5290000, 5990000, "Ông vua hiệu năng trên giá thành phân khúc gaming 1080p Ultra Settings.", "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500", 30, false);
        gpu5.setTdpWatt(132);
        gpu5.setVgaLengthMm(193);
        addProduct(gpu5);

        Product gpu6 = new Product("GPU-006", "GPU-ASUS-3050", "Card Màn Hình ASUS Dual GeForce RTX 3050 6GB GDDR6", "GPU", "ASUS", 4790000, 5490000, "Trải nghiệm công nghệ Ray Tracing và DLSS giá mềm nhất của NVIDIA.", "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500", 25, false);
        gpu6.setTdpWatt(70);
        gpu6.setVgaLengthMm(201);
        addProduct(gpu6);

        // 5. STORAGE
        Product ssd1 = new Product("SSD-001", "SSD-SS-990PRO-1TB", "Ổ cứng SSD Samsung 990 PRO 1TB PCIe 4.0 NVMe M.2 (7450MB/s - 6900MB/s)", "STORAGE", "SAMSUNG", 2890000, 3290000, "Tốc độ đọc tuần tự nhanh nhất chuẩn PCIe Gen 4, độ bền 600 TBW.", "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=500", 75, false);
        ssd1.setCapacity("1TB");
        ssd1.setTdpWatt(8);
        addProduct(ssd1);

        Product ssd2 = new Product("SSD-002", "SSD-KNG-NV2-500G", "Ổ cứng SSD Kingston NV2 500GB PCIe 4.0 NVMe M.2", "STORAGE", "KINGSTON", 1090000, 1350000, "Giải pháp lưu trữ tốc độ cao giá rẻ phù hợp cho dàn máy tiết kiệm.", "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=500", 90, false);
        ssd2.setCapacity("500GB");
        ssd2.setTdpWatt(5);
        addProduct(ssd2);

        Product ssd3 = new Product("SSD-003", "SSD-KNG-NV2-250G", "Ổ cứng SSD Kingston NV2 250GB PCIe 4.0 NVMe M.2", "STORAGE", "KINGSTON", 650000, 850000, "Ổ cứng khởi động hệ thống nhanh chóng phân khúc văn phòng giá rẻ.", "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=500", 70, false);
        ssd3.setCapacity("250GB");
        ssd3.setTdpWatt(5);
        addProduct(ssd3);

        // 6. PSU (NGUỒN)
        Product psu1 = new Product("PSU-001", "PSU-MSI-650W", "Nguồn Máy Tính MSI MAG A650BN 650W - 80 Plus Bronze", "PSU", "MSI", 1390000, 1690000, "Đạt chuẩn 80 Plus Bronze hiệu suất chuyển đổi 85%, mạch bảo vệ toàn diện.", "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=500", 55, false);
        psu1.setPsuWattage(650);
        addProduct(psu1);

        Product psu2 = new Product("PSU-002", "PSU-COR-850W", "Nguồn Máy Tính Corsair RM850e 850W - 80 Plus Gold - Chuẩn ATX 3.0", "PSU", "CORSAIR", 3250000, 3750000, "Dây cáp Full Modular, chuẩn nguồn ATX 3.0 và PCIe 5.0 12VHPWR cho card thế hệ mới.", "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=500", 40, false);
        psu2.setPsuWattage(850);
        addProduct(psu2);

        Product psu3 = new Product("PSU-003", "PSU-SEA-1000W", "Nguồn Máy Tính Seasonic FOCUS GX-1000 1000W 80 Plus Gold", "PSU", "SEASONIC", 4890000, 5490000, "Nguồn công suất thực cao cấp nhất từ thương hiệu Seasonic danh tiếng.", "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=500", 20, false);
        psu3.setPsuWattage(1000);
        addProduct(psu3);

        Product psu4 = new Product("PSU-004", "PSU-XIG-450W", "Nguồn Máy Tính Xigmatek X-Power III 450W 80 Plus", "PSU", "XIGMATEK", 550000, 750000, "Nguồn công suất thực 450W ổn định cho dàn máy học tập, văn phòng.", "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=500", 60, false);
        psu4.setPsuWattage(450);
        addProduct(psu4);

        Product psu5 = new Product("PSU-005", "PSU-DEEP-550W", "Nguồn Máy Tính DeepCool PF550 550W 80 Plus", "PSU", "DEEPCOOL", 850000, 1090000, "Nguồn 550W chuẩn 80 Plus cấp điện ổn định cho card đồ họa GTX/RTX tầm trung.", "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=500", 50, false);
        psu5.setPsuWattage(550);
        addProduct(psu5);

        // 7. CASE (VỎ MÁY TÍNH)
        Product case1 = new Product("CAS-001", "CAS-COR-4000D", "Vỏ Case Máy Tính Corsair 4000D AIRFLOW Black (Mid Tower, Kính cường lực)", "CASE", "CORSAIR", 1950000, 2350000, "Mặt trước lưới hút gió thông thoáng, đi dây RapidRoute thông minh.", "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500", 35, false);
        case1.setFormFactor("ATX");
        case1.setCaseMaxVgaLengthMm(360);
        addProduct(case1);

        Product case2 = new Product("CAS-002", "CAS-MONTECH-AIR100", "Vỏ Case Montech Air 100 ARGB Black (Mini Tower, Kèm 4 quạt ARGB)", "CASE", "MONTECH", 1190000, 1490000, "Thiết kế nhỏ gọn chuẩn Micro-ATX, tích hợp sẵn hub điều tốc và 4 quạt tản nhiệt.", "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500", 45, false);
        case2.setFormFactor("Micro-ATX");
        case2.setCaseMaxVgaLengthMm(330);
        addProduct(case2);

        Product case3 = new Product("CAS-003", "CAS-XIG-XA20", "Vỏ Case Xigmatek XA-20 Black (Mid Tower, ATX/Micro-ATX)", "CASE", "XIGMATEK", 390000, 520000, "Vỏ case gọn gàng, thông thoáng, tối ưu chi phí cho góc làm việc phổ thông.", "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500", 70, false);
        case3.setFormFactor("ATX");
        case3.setCaseMaxVgaLengthMm(320);
        addProduct(case3);

        // 8. COOLER (TẢN NHIỆT)
        Product col1 = new Product("COL-001", "COL-DEEP-AK400", "Tản Nhiệt Khí CPU DeepCool AK400 DIGITAL (Màn hình hiển thị nhiệt độ)", "COOLER", "DEEPCOOL", 950000, 1150000, "Màn hình LED theo dõi thời gian thực nhiệt độ và mức tải CPU.", "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500", 60, false);
        col1.setTdpWatt(220);
        col1.setSocket("LGA1700,AM5,AM4");
        addProduct(col1);

        Product col2 = new Product("COL-002", "COL-NZXT-KRAKEN360", "Tản Nhiệt Nước AIO NZXT Kraken 360 RGB (Két làm mát 360mm, Màn hình LCD)", "COOLER", "NZXT", 5890000, 6490000, "Đỉnh cao tản nhiệt nước AIO với màn hình LCD hiển thị ảnh GIF động theo ý thích.", "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500", 25, false);
        col2.setTdpWatt(350);
        col2.setSocket("LGA1700,AM5");
        addProduct(col2);

        Product col3 = new Product("COL-003", "COL-STOCK-INTEL-AMD", "Tản Nhiệt Khí Stock Kèm Theo CPU Chính Hãng", "COOLER", "INTEL", 100000, 150000, "Tản nhiệt khí kèm theo hộp CPU, hoạt động êm ái cho tác vụ cơ bản.", "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500", 100, false);
        col3.setTdpWatt(95);
        col3.setSocket("LGA1700,AM5,AM4");
        addProduct(col3);

        Product col4 = new Product("COL-004", "COL-JONSBO-CR1000", "Tản Nhiệt Khí CPU Jonsbo CR-1000 EVO ARGB", "COOLER", "JONSBO", 350000, 450000, "Tản tháp 4 ống đồng kết hợp quạt ARGB làm mát êm ái cho chip 6 nhân.", "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500", 55, false);
        col4.setTdpWatt(180);
        col4.setSocket("LGA1700,AM5,AM4");
        addProduct(col4);

        // 9. MORE LAPTOPS (GAMING & ULTRABOOK)
        addProduct(new Product("LAP-005", "LAP-ACER-NITROV15", "Laptop Gaming Acer Nitro V ANV15-51-57B2 (Core i5-13420H, RTX 4050 6GB, 16GB DDR5, 512GB, 15.6\" FHD 144Hz)", "LAPTOP", "ACER", 21490000, 25990000, "Laptop Gaming quốc dân tầm giá 20 triệu trang bị card đồ họa RTX 4050 hỗ trợ DLSS 3 và tản nhiệt 2 quạt mạnh mẽ.", "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=500", 35, false));
        addProduct(new Product("LAP-006", "LAP-ASUS-VIVO-OLED", "Laptop ASUS Vivobook 15 OLED A1505VA (Core i5-13500H, 16GB RAM, 512GB SSD, 15.6\" 2.8K OLED 120Hz)", "LAPTOP", "ASUS", 17990000, 20990000, "Màn hình Lumina OLED 2.8K 120Hz 100% DCI-P3 siêu sắc nét, chip dòng H hiệu năng cao cho sinh viên CNTT và đồ họa.", "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500", 42, false));
        addProduct(new Product("LAP-007", "LAP-MSI-KATANA15", "Laptop Gaming MSI Katana 15 B13VFK (Core i7-13620H, RTX 4060 8GB, 16GB DDR5, 1TB SSD, FHD 144Hz)", "LAPTOP", "MSI", 27990000, 32490000, "Sức mạnh chiến binh Katana với RTX 4060 105W Max TGP kèm Mux Switch tối ưu khung hình Esports.", "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=500", 20, false));
        addProduct(new Product("LAP-008", "LAP-HP-VICTUS16", "Laptop Gaming HP Victus 16-r0127TX (Core i5-13500H, RTX 4060 8GB, 16GB DDR5, 512GB SSD, 16.1\" 165Hz)", "LAPTOP", "HP", 25490000, 29990000, "Thiết kế tối giản lịch lãm vừa đi làm vừa chiến game AAA mượt mà, màn hình lớn 16.1 inch 100% sRGB.", "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500", 28, false));

        // 10. MONITORS (MÀN HÌNH MÁY TÍNH)
        Product mon1 = new Product("MON-001", "MON-ASUS-VG279Q3A", "Màn Hình Gaming ASUS TUF VG279Q3A 27 inch (Full HD, Fast IPS, 180Hz, 1ms, 99% sRGB, G-Sync)", "MONITOR", "ASUS", 3890000, 4690000, "Màn hình gaming tần số quét 180Hz siêu mượt, tấm nền Fast IPS 1ms GTG loại bỏ hoàn toàn bóng mờ.", "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500", 50, false);
        mon1.setCapacity("27 inch / 180Hz");
        addProduct(mon1);

        Product mon2 = new Product("MON-002", "MON-LG-27GR75Q", "Màn Hình Gaming LG UltraGear 27GR75Q-B 27 inch (2K QHD 2560x1440, IPS, 165Hz, 1ms, HDR10)", "MONITOR", "LG", 5790000, 6990000, "Độ phân giải 2K QHD sắc nét gấp 1.7 lần Full HD, chuẩn màu sRGB 99% vừa chơi game vừa thiết kế.", "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500", 35, false);
        mon2.setCapacity("27 inch 2K / 165Hz");
        addProduct(mon2);

        Product mon3 = new Product("MON-003", "MON-ASUS-PA278CV", "Màn Hình Đồ Họa ASUS ProArt PA278CV 27 inch (2K WQHD, IPS, 75Hz, ΔE < 2, Calman Verified, USB-C 65W)", "MONITOR", "ASUS", 8490000, 9690000, "Màn hình chuyên nghiệp cân màu sẵn từ nhà máy với sai lệch màu Delta E < 2, cổng Type-C sạc ngược 65W cho MacBook.", "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500", 22, false);
        mon3.setCapacity("27 inch 2K ProArt");
        addProduct(mon3);

        Product mon4 = new Product("MON-004", "MON-SS-ODYSSEY-G5", "Màn Hình Cong Gaming Samsung Odyssey G5 G55C 32 inch (2K QHD, VA Cong 1000R, 165Hz, 1ms)", "MONITOR", "SAMSUNG", 6190000, 7990000, "Độ cong 1000R bao trọn tầm mắt tạo cảm giác đắm chìm tuyệt đối trong các tựa game đua xe và thế giới mở.", "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500", 30, false);
        mon4.setCapacity("32 inch Cong 2K");
        addProduct(mon4);

        // 11. GAMING GEAR & ACCESSORIES (PHỤ KIỆN)
        addProduct(new Product("ACC-001", "ACC-KEY-AKKO3098", "Bàn Phím Cơ Không Dây AKKO 3098B Plus World Tour Tokyo (3 Mode Bluetooth/2.4G/Type-C, Hotswap, RGB)", "ACCESSORY", "AKKO", 1890000, 2390000, "Keycap PBT Dye-Sub bền bỉ, switch Akko CS Jelly Pink gõ êm ái, lót sẵn foam tiêu âm dày dặn.", "https://images.unsplash.com/photo-1595225476474-87563907a212?w=500", 65, false));
        addProduct(new Product("ACC-002", "ACC-MOU-GPX2", "Chuột Gaming Không Dây Logitech G PRO X SUPERLIGHT 2 Lightspeed (Cảm biến HERO 2 32,000 DPI, Siêu nhẹ 60g)", "ACCESSORY", "LOGITECH", 3290000, 3890000, "Vũ khí tối thượng của các tuyển thủ Esports chuyên nghiệp với switch quang cơ Lightforce và tần số 4000Hz.", "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=500", 45, false));
        addProduct(new Product("ACC-003", "ACC-HEAD-CLOUD3", "Tai Nghe Gaming Không Dây HyperX Cloud III Wireless (Pin 120 giờ, DTS Headphone:X Spatial Audio)", "ACCESSORY", "HYPERX", 2990000, 3690000, "Đệm tai Memory Foam êm ái bậc nhất thế giới, thời lượng pin kỷ lục 120 giờ và micro lọc ồn tháo rời.", "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=500", 40, false));
        addProduct(new Product("ACC-004", "ACC-CHAIR-SIHOO", "Ghế Công Thái Học Ergonomic Sihoo M57 Full Mesh (Tựa đầu 2D, Kê tay 3D, Đỡ lưng thông minh)", "ACCESSORY", "SIHOO", 3850000, 4800000, "Lưới thoáng khí toàn phần chống nóng lưng, bảo vệ cột sống cho lập trình viên và game thủ ngồi trên 8 tiếng/ngày.", "https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=500", 25, false));

        // 12. EXTRA CLEARANCE DEALS (-50%)
        Product clr4 = new Product("CLR-004", "CLR-KEYCHRON-K8", "Bàn Phím Cơ Không Dây Keychron K8 Pro QMK/VIA Khung Nhôm RGB - Giảm Giá Sốc (-45%)", "ACCESSORY", "KEYCHRON", 1450000, 2650000, "Hàng trưng bày trải nghiệm tại quầy Gear, ngoại hình 99% đầy đủ phụ kiện cáp dù và dụng cụ nhổ switch.", "https://images.unsplash.com/photo-1595225476474-87563907a212?w=500", 8, true);
        clr4.setClearanceCondition("Hàng trưng bày 99% Fullbox");
        clr4.setClearanceWarrantyMonths(6);
        clr4.setClearanceReason("Trợ giá xả kho phụ kiện cuối quý - Giảm 45%");
        addProduct(clr4);

        Product clr5 = new Product("CLR-005", "CLR-MOU-VIPER", "Chuột Gaming Razer Viper V2 Pro Wireless Ultra-Lightweight 58g - Ưu Đãi Xả Kho (-50%)", "ACCESSORY", "RAZER", 1790000, 3590000, "Hàng đổi trả bảo hành mới 100% nguyên seal nilon từ nhà phân phối, mắt đọc Focus Pro 30K.", "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=500", 10, true);
        clr5.setClearanceCondition("New 100% TBH Chính Hãng");
        clr5.setClearanceWarrantyMonths(12);
        clr5.setClearanceReason("Chương trình Flash Sale giảm giá sốc 50%");
        addProduct(clr5);

        Product clr6 = new Product("CLR-006", "CLR-LAP-TUF-F15", "Laptop Gaming ASUS TUF Gaming F15 FX507ZC4 (Core i5-12500H, RTX 3050, 16GB, 512GB) - Giảm Giá Đặc Biệt", "LAPTOP", "ASUS", 14990000, 22990000, "Máy khách nâng cấp lên đời trong vòng 7 ngày tại TechStore, đẹp keng 99.9% không vết xước, pin 100% dung lượng.", "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=500", 5, true);
        clr6.setClearanceCondition("Like New 99.9% Còn BH Hãng 20 Tháng");
        clr6.setClearanceWarrantyMonths(12);
        clr6.setClearanceReason("Thu cũ đổi mới trợ giá sinh viên CNTT");
        addProduct(clr6);
    }

    private void addProduct(Product p) {
        // Distribute stock across warehouses
        int base = p.getTotalStock() / 5;
        Map<String, Integer> stockMap = new HashMap<>();
        stockMap.put("WH-HN", base + (p.getTotalStock() % 5));
        stockMap.put("WH-HP", Math.max(1, base - 1));
        stockMap.put("WH-DN", base);
        stockMap.put("WH-HCM", base + 2);
        stockMap.put("WH-CT", Math.max(1, base - 1));
        int exactTotal = stockMap.values().stream().mapToInt(Integer::intValue).sum();
        p.setTotalStock(exactTotal);
        p.setWarehouseStock(stockMap);
        products.put(p.getId(), p);

        // Seed initial verified customer reviews for this product
        List<Review> revs = new ArrayList<>();
        revs.add(new Review(
                "REV-" + p.getId() + "-1", p.getId(), "USR-009", "minhquan_it", "Trần Minh Quân",
                5, "Sản phẩm chính hãng nguyên seal, đóng gói chống sốc rất kỹ. Hiệu năng thực tế vượt mong đợi và nhiệt độ hoạt động mát mẻ.",
                true, "10/11/2026"
        ));
        revs.add(new Review(
                "REV-" + p.getId() + "-2", p.getId(), "USR-010", "hoangnam_dev", "Lê Hoàng Nam",
                5, "Giao hàng từ kho tổng cực nhanh, tra cứu mã Serial bảo hành điện tử 36 tháng đầy đủ trên hệ thống TechStore.",
                true, "05/11/2026"
        ));
        productReviews.put(p.getId(), revs);
    }

    private void seedNews() {
        TechNews n1 = new TechNews("NEWS-001",
                "Intel ra mắt thế hệ Core Ultra và bước tiến công nghệ vi xử lý AI trên máy tính",
                "Kiến trúc tích hợp NPU phần cứng chuyên biệt cho AI hứa hẹn thay đổi hoàn toàn cách chúng ta làm việc trên laptop và PC.",
                "Thế hệ chip vi xử lý mới đánh dấu bước chuyển mình lớn của ngành công nghiệp bán dẫn khi tích hợp trực tiếp bộ xử lý thần kinh NPU (Neural Processing Unit). Điều này giúp các tác vụ nhận diện giọng nói, sinh ảnh AI, xử lý video theo thời gian thực được xử lý trực tiếp trên thiết bị (On-Device AI) mà không cần gửi dữ liệu lên đám mây, vừa tăng tốc độ phản hồi vừa đảm bảo quyền riêng tư người dùng.",
                "TIN_CONG_NGHE", "Nguyễn Lữ Khâm", "10/10/2026", "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600", 1450);

        TechNews n2 = new TechNews("NEWS-002",
                "Cẩm nang hướng dẫn tự xây dựng cấu hình PC chơi game từ 15 đến 30 triệu đồng năm 2026",
                "Phân tích chuyên sâu cách chọn CPU, GPU cân bằng, tránh hiện tượng nghẽn cổ chai (bottleneck) và chọn nguồn PSU an toàn tuyệt đối.",
                "Khi xây dựng cấu hình máy tính cá nhân (Build PC), sai lầm phổ biến nhất của người mới là dồn toàn bộ ngân sách vào card màn hình mà tiết kiệm bộ nguồn hoặc bo mạch chủ. Trong bài viết này, đội ngũ kỹ thuật TechStore sẽ chia sẻ công thức vàng phân bổ ngân sách 40% cho GPU, 25% cho CPU, 15% cho RAM + SSD và 20% cho Mainboard + Nguồn + Case.",
                "HUONG_DAN_BUILD_PC", "ThS. Nguyễn Thanh Truyền", "08/10/2026", "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=600", 2890);

        TechNews n3 = new TechNews("NEWS-003",
                "Đánh giá chi tiết Card đồ họa RTX 4070 Super: Ông vua phân khúc đồ họa 2K và Gaming Esports",
                "Với mức giá hợp lý và hiệu năng tăng 20% so với bản tiền nhiệm, RTX 4070 Super là lựa chọn số 1 cho game thủ.",
                "Trang bị 7168 nhân CUDA và 12GB bộ nhớ GDDR6X băng thông cao, RTX 4070 Super dễ dàng chinh phục các tựa game AAA hạng nặng như Black Myth: Wukong, Cyberpunk 2077 ở thiết lập Ray Tracing Overdrive nhờ công nghệ DLSS 3.5 thông minh.",
                "DANH_GIA", "Ban Biên Tập TechStore", "05/10/2026", "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?w=600", 980);

        newsList.put(n1.getId(), n1);
        newsList.put(n2.getId(), n2);
        newsList.put(n3.getId(), n3);
    }

    private void seedPromotions() {
        promotions.put("TECH2026", new Promotion("PRM-001", "TECH2026", "Siêu Hội Công Nghệ - Giảm 10%", "Áp dụng cho mọi đơn hàng laptop và linh kiện từ 5.000.000đ", 10, 1500000, 5000000, "31/12/2026", true, "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=600"));
        promotions.put("VNPAY50", new Promotion("PRM-002", "VNPAY50", "Ưu Đãi Thanh Toán VNPay - Giảm 500K", "Nhập mã khi thanh toán qua cổng VNPAY-QR đơn từ 10.000.000đ", 5, 500000, 10000000, "31/12/2026", true, "https://images.unsplash.com/photo-1556742049-0a67e5572293?w=600"));
        promotions.put("MOMOFIRST", new Promotion("PRM-003", "MOMOFIRST", "MoMo Tech Day - Giảm 200K", "Áp dụng cho khách hàng thanh toán qua ví MoMo lần đầu", 5, 200000, 3000000, "31/12/2026", true, "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=600"));
        promotions.put("BUILDPCFREE", new Promotion("PRM-004", "BUILDPCFREE", "Miễn Phí Lắp Ráp & Giao Hàng Toàn Quốc Cho Dàn PC", "Tặng voucher trị giá 300K phí vận chuyển khi build trọn bộ PC", 100, 300000, 15000000, "31/12/2026", true, "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=600"));
    }

    private void seedOrders() {
        Order ord = new Order();
        ord.setId("ORD-1001");
        ord.setOrderCode("TS-20261012-001");
        ord.setUserId("USR-001");
        ord.setCustomerName("Nguyễn Lữ Khâm");
        ord.setCustomerPhone("0909123456");
        ord.setCustomerEmail("khamnguyen@techstore.vn");
        ord.setShippingAddress("236B Lê Văn Sỹ, Phường Tân Sơn Hòa, Quận Tân Bình, TP.HCM");
        ord.setShippingCity("TP. Hồ Chí Minh");
        ord.setShippingMethod("GIAO_TAN_NOI");
        ord.setPickupWarehouseName("Kho Tổng Miền Nam (TP. Hồ Chí Minh)");

        CartItem item1 = new CartItem("CPU-001", "CPU Intel Core i5-13400F", 4890000, 1, "https://images.unsplash.com/photo-1555617778-02518510b9fa?w=100", "CPU");
        CartItem item2 = new CartItem("MB-001", "Mainboard ASUS PRIME B760M-K D4", 2690000, 1, "https://images.unsplash.com/photo-1518770660439-4636190af475?w=100", "MAINBOARD");
        ord.getItems().add(item1);
        ord.getItems().add(item2);

        ord.setSubtotal(7580000);
        ord.setShippingFee(45000);
        ord.setDiscountAmount(0);
        ord.setTotalAmount(7625000);
        ord.setPaymentMethod("VNPAY");
        ord.setPaymentStatus("DA_THANH_TOAN");
        ord.setPaymentTransactionRef("VNP-202610129988");
        ord.setOrderStatus("DANG_VAN_CHUYEN");
        orders.put(ord.getOrderCode(), ord);

        Order ord2 = new Order();
        ord2.setId("ORD-1002");
        ord2.setOrderCode("TS-20261110-002");
        ord2.setUserId("USR-001");
        ord2.setCustomerName("Nguyễn Lữ Khâm");
        ord2.setCustomerPhone("0909123456");
        ord2.setCustomerEmail("khamnguyen@techstore.vn");
        ord2.setShippingAddress("236B Lê Văn Sỹ, Phường Tân Sơn Hòa, Quận Tân Bình, TP.HCM");
        ord2.setShippingCity("TP. Hồ Chí Minh");
        ord2.setShippingMethod("NHAN_TAI_KHO");
        ord2.setPickupWarehouseName("Kho Tổng Miền Nam (TP. Hồ Chí Minh)");

        CartItem item3 = new CartItem("PC-TS-006", "PC TechStore WorkPro MT I50248 (Core i5-14400, 16GB, 512GB SSD)", 16890000, 1, "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=100", "PC_DESKTOP");
        CartItem item4 = new CartItem("MON-001", "Màn Hình Gaming ASUS TUF VG279Q3A 27 inch 180Hz", 3890000, 1, "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=100", "MONITOR");
        ord2.getItems().add(item3);
        ord2.getItems().add(item4);

        ord2.setSubtotal(20780000);
        ord2.setShippingFee(0);
        ord2.setDiscountAmount(500000);
        ord2.setTotalAmount(20280000);
        ord2.setPaymentMethod("MOMO");
        ord2.setPaymentStatus("DA_THANH_TOAN");
        ord2.setPaymentTransactionRef("MOMO-202611108899");
        ord2.setOrderStatus("HOAN_THANH");
        orders.put(ord2.getOrderCode(), ord2);
    }

    // Accessors
    public Map<String, User> getUsers() { return users; }
    public Map<String, Category> getCategories() { return categories; }
    public Map<String, Product> getProducts() { return products; }
    public Map<String, Order> getOrders() { return orders; }
    public Map<String, Warehouse> getWarehouses() { return warehouses; }
    public Map<String, Container> getContainers() { return containers; }
    public Map<String, TechNews> getNewsList() { return newsList; }
    public Map<String, Promotion> getPromotions() { return promotions; }
    public Map<String, List<Review>> getProductReviews() { return productReviews; }
    public List<StockMovement> getStockMovements() { return stockMovements; }
    public List<double[]> getRouteHnToHcm() { return routeHnToHcm; }

    public List<double[]> getRouteForContainer(String code) {
        if ("CONT-HP-DN-02".equals(code)) return routeHpToDn;
        if ("CONT-HCM-CT-03".equals(code)) return routeHcmToCt;
        if ("CONT-HCM-DN-04".equals(code)) return routeHcmToDn;
        return routeHnToHcm;
    }
}
