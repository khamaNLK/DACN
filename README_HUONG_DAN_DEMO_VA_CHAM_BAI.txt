================================================================================
HỒ SƠ NỘP ĐỒ ÁN CHUYÊN NGÀNH CÔNG NGHỆ PHẦN MỀM - NĂM HỌC 2026 - 2027
================================================================================
Trường       : Đại học Tài nguyên và Môi trường TP.HCM (HCMUNRE)
Khoa         : Công nghệ Thông tin
Sinh viên    : Nguyễn Lữ Khâm
MSSV         : 1250080079 - Lớp: 12_ĐH_CNPM1
GVHD         : ThS. Nguyễn Thanh Truyền
Đề tài       : Xây dựng ứng dụng thương mại điện tử kinh doanh thiết bị công nghệ,
               công cụ tự xây dựng cấu hình PC (AI Build PC) và giám sát mạng lưới
               đa kho GIS / Container IoT (TechStore)
WebApp Live  : https://khamanlk.github.io/DACN/  (Hoạt động cố định 24/7 — Hỗ trợ cài PWA)
Tải App APK  : https://khamanlk.github.io/DACN/downloads/TechStore-Android.apk
GitHub Repo  : https://github.com/khamaNLK/DACN
================================================================================

1. CẤU TRÚC THƯ MỤC NỘP BÀI
--------------------------------------------------------------------------------
- 01_BaoCao_HoanChinh/
    + 1250080079_NguyenLuKham_BaoCaoHoanChinh_DoAnChuyenNganh.pdf  (Bản PDF hoàn chỉnh 108 trang, mục lục & số trang khớp 100%)
    + 1250080079_NguyenLuKham_BaoCaoHoanChinh_DoAnChuyenNganh.docx (Bản Word gốc chuẩn quy cách Khoa CNTT)

- 02_Source_Code_Demo/
    + TechStore_SourceCode_Full.zip   (Mã nguồn sạch đầy đủ: Spring Boot 3.3.4 Java 17 + Frontend PWA + Android App + Draw.io + Docker + Deploy configs)
    + TechStore_WebApp_MoTrucTiep/    (Bản WebApp PWA có thể chạy độc lập bằng trình duyệt hoặc deploy 1 chạm lên Netlify/Vercel)

- 03_UngDung_Android/
    + TechStore-Android.apk           (Ứng dụng Android chính thức đã ký số v2+v3, tương thích Android 7.0 - 15, hỗ trợ liên kết trực tiếp Backend Spring Boot hoặc chạy chế độ Cloud 24/7)

- 04_CSDL_Database_Scripts/
    + sqlserver_schema_and_data.sql   (Schema & dữ liệu giao dịch OLTP trên Microsoft SQL Server)
    + postgresql_schema_and_data.sql  (Schema & dữ liệu không gian đa kho GIS & IoT trên PostgreSQL/PostGIS)
    + 1_DEMO_SQLSERVER_TRANSACTIONS.sql & 2_DEMO_POSTGRESQL_GIS_IOT.sql (Truy vấn kiểm chứng)
    + DUAL_DATABASE_ARCHITECTURE.md   (Tài liệu kiến trúc CSDL song song)

2. HƯỚNG DẪN CHẠY DEMO NHANH (2 CÁCH)
--------------------------------------------------------------------------------
► Cách 1 — Chạy đầy đủ Java Spring Boot 3.3.4 Backend + WebApp:
   Bước 1: Giải nén file `02_Source_Code_Demo/TechStore_SourceCode_Full.zip`
   Bước 2: Mở Terminal tại thư mục giải nén và chạy:
           mvn spring-boot:run
           (Hoặc: mvn clean package -DskipTests && java -jar target/techstore-app-1.0.0.jar)
   Bước 3: Mở trình duyệt truy cập: http://localhost:8080
   * Lưu ý: Ứng dụng hỗ trợ chế độ Dual-Database Resilient (tự đồng bộ SQL Server :1433 & PostgreSQL :5432 nếu bật Docker `docker compose up -d`, đồng thời chạy mượt ngay cả khi chưa bật Docker DB).

► Cách 2 — Xem nhanh WebApp không cần cài Java/Maven (hoặc Deploy Cloud 24/7):
   - Mở thư mục `02_Source_Code_Demo/TechStore_WebApp_MoTrucTiep/` bằng Live Server / kéo thả vào https://app.netlify.com/drop
   - Hệ thống tích hợp sẵn Dual-Mode Cloud Engine tự động vận hành đủ 100% tính năng & lưu trữ dữ liệu bền vững.

► Cách 3 — Cài đặt App trên điện thoại Android:
   - Chép file `03_UngDung_Android/TechStore-Android.apk` vào điện thoại Android và cài đặt trực tiếp.
   - Bấm vào badge trạng thái kết nối góc trên để nhập địa chỉ Server Spring Boot (LAN hoặc HTTPS) nếu muốn đồng bộ trực tiếp với máy chủ.

3. TÀI KHOẢN KIỂM THỬ PHÂN QUYỀN (RBAC) & TÍNH NĂNG NỔI BẬT
--------------------------------------------------------------------------------
- Khách hàng (ROLE_CUSTOMER)         : khachhang    / 123456
  -> Mua sắm, giỏ hàng, Voucher (TECH2026, VNPAY50, MOMOFIRST), VNPAY-QR / MoMo,
     AI Build PC kiểm tra 7 quy tắc xung đột, đặt lịch sửa chữa, đánh giá 1 lần/SP.
  -> BỊ CHẶN TRUY CẬP phân hệ Đa kho nội bộ & IoT (ẩn trên menu + trả về HTTP 403).

- Quản trị viên ERP (ROLE_ADMIN)     : admin        / admin123
  -> Toàn quyền Quản trị hệ thống, biểu đồ phân tích Chart.js, đối soát 2 CSDL,
     và mở khóa Trung tâm Đa kho GIS & Giám sát Container IoT.

- Quản lý Kho tổng (ROLE_WAREHOUSE_MANAGER) : kho_hanoi / kho123
  -> Xem tồn kho chi tiết 5 kho vùng, điều chuyển hàng liên kho, giám sát IoT.

- Điều phối Logistics (ROLE_LOGISTICS)      : logistics_dn / logistics123
  -> Giám sát bản đồ Web GIS Leaflet 4 xe Container, xử lý & hiệu chỉnh ngưỡng IoT.

4. HẠN MỨC CẢNH BÁO CẢM BIẾN IoT CHUẨN VẬN TẢI (JEDEC / IEC 60068-2)
--------------------------------------------------------------------------------
- Quá nhiệt khoang hàng (Overheat)   : > 45.0°C (phù hợp khí hậu nhiệt đới VN & giới hạn pin Li-Ion)
- Nhiệt độ quá thấp (Low Temp)       : < 5.0°C
- Độ ẩm cao (High Humidity)          : > 80.0% RH (ngăn ngừa ngưng tụ hơi ẩm trên bo mạch PCB)
- Va đập / Rung chấn mạnh (G-Force)  : > 3.5G (tránh báo động giả khi qua gờ giảm tốc đường bộ VN)
- An ninh cửa thùng (Door Tamper)    : Cảnh báo tức thì khi chốt cửa mở lúc xe đang lăn bánh
* Nhân sự có thẩm quyền có thể hiệu chỉnh động các hạn mức trên trực tiếp ngay trên giao diện bản đồ IoT (PUT /api/iot/thresholds).
================================================================================
