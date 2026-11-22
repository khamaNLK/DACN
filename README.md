# HỆ THỐNG THƯƠNG MẠI ĐIỆN TỬ BÁN LAPTOP, LINH KIỆN & QUẢN TRỊ ĐA KHO IOT TOÀN QUỐC (TECHSTORE)

**TRƯỜNG ĐẠI HỌC TÀI NGUYÊN VÀ MÔI TRƯỜNG TP. HỒ CHÍ MINH**  
**KHOA CÔNG NGHỆ THÔNG TIN - BỘ MÔN CÔNG NGHỆ PHẦN MỀM**  

- **Đề tài:** Xây dựng ứng dụng bán laptop, thiết bị điện tử và phụ kiện điện tử
- **Sinh viên thực hiện:** Nguyễn Lữ Khâm (MSSV: `1250080079`)
- **Lớp:** `12_ĐH_CNPM1` - Khóa: `2023 - 2027`
- **Giảng viên hướng dẫn:** ThS. Nguyễn Thanh Truyền
- **Tiến độ hoàn thành:** **HOÀN THÀNH TOÀN DIỆN TỪ TUẦN 1 ĐẾN TUẦN 15** (Bao gồm Toàn văn báo cáo tốt nghiệp, Slide thuyết trình bảo vệ HTML5, Postman Collection 2.1, 25 Test Cases và Hệ thống mã nguồn hoàn chỉnh)

---

## 🌟 ĐẶC ĐIỂM NỔI BẬT CỦA HỆ THỐNG

1. **Phát triển hoàn toàn bằng ngôn ngữ Java (Spring Boot 3.3.4):**
   - Kiến trúc phân tầng chuyên nghiệp: Controller - Service - DTO - Repository - Model.
   - Biên dịch và vận hành ổn định trên Java 17 LTS đến Java 26.
2. **Kiến trúc Cơ sở dữ liệu song song (Dual-Database Architecture):**
   - **Microsoft SQL Server:** Quản lý giao dịch thương mại điện tử, tài khoản người dùng, đơn hàng, hóa đơn thanh toán và ma trận thông số phần cứng (`database/sqlserver_schema_and_data.sql`).
   - **PostgreSQL & PostGIS:** Quản lý mạng lưới kho không gian địa lý WGS84, dữ liệu tọa độ định vị GPS container và lưu trữ chuỗi thời gian bản ghi cảm biến IoT (`database/postgresql_schema_and_data.sql`).
   - **DataStore Tự Động Resilient:** Tích hợp engine dữ liệu bộ nhớ bền vững giúp ứng dụng khởi chạy demo và chấm thi ngay lập tức mà không phụ thuộc cài đặt máy chủ DB ngoài.
3. **Triển khai đa người dùng (Multi-User Roles):**
   - Hỗ trợ 4 nhóm vai trò người dùng: Khách Hàng (`ROLE_CUSTOMER`), Quản Trị Viên (`ROLE_ADMIN`), Quản Lý Kho Bãi (`ROLE_WAREHOUSE_MANAGER`), Điều Phối Viên Vận Tải (`ROLE_LOGISTICS`).
   - Tích hợp thanh chuyển đổi nhanh vai trò demo ngay trên Topbar.
4. **Giao diện tự động đáp ứng (Responsive Web Design):**
   - Thiết kế chuẩn Mobile-First: Tối ưu từ điện thoại di động (iPhone/Android màn hình 375px), máy tính bảng (iPad 768px - 1024px) đến máy tính để bàn (Desktop 1920px+).
   - Phong cách Cyber Tech Dark Theme hiện đại, trực quan, tải trang nhanh.
5. **Công cụ tự xây dựng cấu hình PC (PC Builder) & Thuật toán cảnh báo xung đột:**
   - Hỗ trợ chọn 8 nhóm linh kiện chính: CPU, Mainboard, RAM, GPU, SSD, Nguồn PSU, Case, Tản nhiệt.
   - Thuật toán kiểm tra xung đột phần cứng tự động:
     * Khớp Socket CPU vs Socket Mainboard (LGA1700, AM5, AM4).
     * Khớp chuẩn RAM DDR4 vs DDR5.
     * Khớp kích thước Bo mạch (ATX, Micro-ATX) với chuẩn hỗ trợ của Vỏ Case.
     * Khớp chiều dài card VGA với khoang chứa tối đa của Vỏ Case.
     * Tự động tính toán tổng công suất tiêu thụ điện TDP và kiểm tra công suất an toàn của nguồn PSU (kèm thanh đo Wattage Meter).
6. **Tích hợp Trí Tuệ Nhân Tạo (AI):**
   - **AI Tự Động Build PC:** Người dùng chỉ cần nhập ngân sách (ví dụ: 16 triệu, 25 triệu, 45 triệu) và mục đích sử dụng (Gaming AAA, Esports, Đồ họa Render 3D, Lập trình AI hay Văn phòng), AI tự động chọn bộ linh kiện tương thích 100%, tính toán số FPS trong game và xuất bài phân tích kỹ thuật!
   - **AI Chatbot Virtual Assistant:** Cửa sổ trợ lý ảo AI nổi góc màn hình giải đáp thắc mắc phần cứng 24/7.
7. **Phân hệ Mạng lưới Đa kho & Định vị Container IoT thời gian thực:**
   - Bản đồ số GIS (Leaflet Maps) hiển thị vị trí 5 Kho Tổng: Hà Nội, Hải Phòng, Đà Nẵng, TP.HCM, Cần Thơ.
   - Xe container di chuyển liên tỉnh trên bản đồ với tọa độ GPS thực tế.
   - Cảm biến IoT gắn trên từng container hiển thị: Nhiệt độ (°C), Độ ẩm (%), Rung chấn (G-Force), Khóa chốt cửa.
   - Bộ phát cảnh báo tự động khi quá nhiệt (> 34°C) hoặc va đập mạnh (> 2G), có nút mô phỏng sự cố để phục vụ kiểm thử và chấm bài.
8. **Phân hệ Hàng Thanh Lý (Clearance / Outlet):**
   - Chuyên mục thanh lý giảm sốc đến 50% với thông tin tình trạng minh bạch (Like New 99%, Hàng trưng bày, Trôi bảo hành) và thời hạn bảo hành cụ thể.
9. **Tích hợp Cổng thanh toán điện tử trực tuyến (VNPay & MoMo):**
   - Cổng VNPay Sandbox với mã hóa chữ ký số chuẩn RFC **HMAC-SHA512** và giao diện quét mã **VNPAY-QR**.
   - Cổng MoMo Sandbox với chữ ký số **HMAC-SHA256**.
   - Hỗ trợ thanh toán tiền mặt khi nhận hàng (COD).

---

## 🚀 HƯỚNG DẪN KHỞI CHẠY HỆ THỐNG

### Yêu cầu môi trường:
- Java JDK 17 trở lên (Hệ thống đã kiểm thử tương thích hoàn hảo trên Java 17 LTS và Java 26).
- Apache Maven 3.8+.

### Cách chạy ứng dụng:
Mở Terminal tại thư mục gốc của dự án (`/Users/MAC/Downloads/DACN`) và chạy lệnh:

```bash
mvn spring-boot:run
```

Sau khi ứng dụng khởi động thành công, mở trình duyệt web và truy cập:
👉 **http://localhost:8080**

---

## 🔑 TÀI KHOẢN KIỂM THỬ DEMO

Hệ thống đã tích hợp sẵn các tài khoản demo (hoặc dùng nút chuyển đổi vai trò trên Topbar):

| Vai Trò (Role) | Tên Đăng Nhập | Mật Khẩu | Họ Tên | Quyền Hạn |
| :--- | :--- | :--- | :--- | :--- |
| **Khách Hàng (Customer)** | `khachhang` | `123456` | Nguyễn Lữ Khâm | Mua sắm, build PC, thanh lý, đặt hàng, trả tiền VNPay/MoMo |
| **Quản Trị Viên (Admin)** | `admin` | `admin123` | Quản Trị Viên Hệ Thống | Xem Dashboard thống kê doanh thu, quản lý toàn bộ đơn hàng |
| **Quản Lý Kho (Warehouse)** | `kho_hanoi` | `kho123` | Trần Đình Trọng | Quản lý kho Hà Nội, điều chuyển hàng giữa các kho |
| **Điều Phối Viên (Logistics)** | `logistics_dn`| `logistics123`| Lê Văn Hùng | Giám sát xe container, theo dõi cảm biến IoT, xử lý sự cố |

---

## 📂 CẤU TRÚC THƯ MỤC DỰ ÁN

```
DACN/
├── pom.xml                                      # Cấu hình thư viện Maven (Spring Boot, mssql-jdbc, postgresql...)
├── README.md                                    # Hướng dẫn chạy và giới thiệu tổng quan đồ án
├── database/
│   ├── sqlserver_schema_and_data.sql            # Script CSDL Microsoft SQL Server (Transactions, Orders, Users)
│   ├── postgresql_schema_and_data.sql           # Script CSDL PostgreSQL & PostGIS (Spatial Logistics & IoT)
│   └── DUAL_DATABASE_ARCHITECTURE.md            # Tài liệu kiến trúc phân tải Dual-Database
├── docs/
│   ├── BAO_CAO_TOAN_VAN_DO_AN_CHUYEN_NGANH.md   # BÁO CÁO TOÀN VĂN ĐỒ ÁN CHUYÊN NGÀNH TỐT NGHIỆP (TUẦN 1 - TUẦN 15)
│   ├── SLIDE_THUYET_TRINH_BAO_VE.html           # BỘ SLIDE THUYẾT TRÌNH BẢO VỆ ĐỀ TÀI TƯƠNG TÁC (15 SLIDES HTML5)
│   ├── POSTMAN_API_COLLECTION.json              # BỘ SƯU TẬP KIỂM THỬ RESTFUL API CHUẨN POSTMAN V2.1
│   ├── KIEM_THU_PHAN_MEM_TEST_CASES.md          # 25 KỊCH BẢN KIỂM THỬ PHẦN MỀM (100% PASSED)
│   ├── BAO_CAO_TIEN_DO_TUAN_1_DEN_10.md         # Báo cáo tiến độ phân kỳ từ Tuần 1 đến Tuần 10
│   ├── API_DOCUMENTATION.md                     # Tài liệu đặc tả toàn bộ RESTful API
│   └── HARDWARE_COMPATIBILITY_RULES.md          # Chi tiết thuật toán kiểm tra xung đột phần cứng & AI
└── src/
    └── main/
        ├── java/com/dacn/techstore/
        │   ├── TechStoreApplication.java        # Lớp khởi chạy Spring Boot
        │   ├── config/                          # Cấu hình Web, CORS, Dual-Database
        │   ├── model/                           # Thực thể dữ liệu (User, Product, Order, Warehouse, Container...)
        │   ├── dto/                             # Data Transfer Objects (Auth, PCBuild, AI, Payment, IoT)
        │   ├── repository/                      # Tầng lưu trữ DataStore
        │   ├── service/                         # Logic nghiệp vụ (Auth, PCBuilder, AI, Warehouse, IoT, Payment...)
        │   └── controller/                      # REST API Endpoints
        └── resources/
            ├── application.yml                  # Cấu hình cổng 8080, tham số DB và VNPay/MoMo
            └── static/                          # Giao diện Frontend Responsive Web
                ├── index.html                   # Giao diện chính Single Page Application
                ├── css/style.css                # CSS Responsive Mobile First, Cyber Tech theme
                └── js/
                    ├── app.js                   # Điều hướng, giỏ hàng, catalog, voucher
                    ├── pcbuilder.js             # Thuật toán tương thích phần cứng & AI Build PC
                    ├── warehouse-map.js         # Bản đồ Leaflet GIS & Cảm biến IoT container
                    ├── payment.js               # Cổng thanh toán VNPay & MoMo
                    └── ai-chat.js               # Trợ lý ảo AI Chatbot
```
