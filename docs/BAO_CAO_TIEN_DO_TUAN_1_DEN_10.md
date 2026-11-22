# BÁO CÁO TIẾN ĐỘ THỰC HIỆN ĐỒ ÁN CHUYÊN NGÀNH CÔNG NGHỆ PHẦN MỀM
## TỪ TUẦN 1 ĐẾN TUẦN 10 (THEO KẾ HOẠCH ĐỀ CƯƠNG CHI TIẾT)

**TRƯỜNG ĐẠI HỌC TÀI NGUYÊN VÀ MÔI TRƯỜNG TP. HỒ CHÍ MINH**  
**KHOA CÔNG NGHỆ THÔNG TIN**  

- **Đề tài:** Xây dựng ứng dụng bán laptop, thiết bị điện tử và phụ kiện điện tử
- **Giảng viên hướng dẫn:** ThS. Nguyễn Thanh Truyền  
- **Sinh viên thực hiện:** Nguyễn Lữ Khâm  
- **Mã số sinh viên:** 1250080079  
- **Lớp:** 12_ĐH_CNPM1  
- **Khóa học:** 2023 – 2027  
- **Thời gian thực hiện báo cáo:** Giai đoạn từ Tuần 1 đến Tuần 10 (Học kỳ 1 năm học 2026 - 2027)

---

## MỤC LỤC BÁO CÁO TIẾN ĐỘ
1. [Tuần 1: Khảo sát thực tế & Xác định phạm vi đề tài](#tuần-1)
2. [Tuần 2: Cơ sở lý thuyết Java Spring Boot & Kiến trúc Dual-Database](#tuần-2)
3. [Tuần 3: Phân tích yêu cầu, Tác nhân (Actors) & Thiết kế Use Case](#tuần-3)
4. [Tuần 4: Phân tích & Thiết kế CSDL (ERD SQL Server & PostgreSQL)](#tuần-4)
5. [Tuần 5: Khởi tạo mã nguồn Java & Thiết kế giao diện tự động đáp ứng (Responsive)](#tuần-5)
6. [Tuần 6: Cài đặt xác thực tài khoản đa người dùng & Danh mục sản phẩm, Tin tức](#tuần-6)
7. [Tuần 7: Phát triển giỏ hàng, Quy trình đặt hàng & Phân hệ Hàng Thanh Lý](#tuần-7)
8. [Tuần 8: Công cụ Build PC, Thuật toán cảnh báo xung đột phần cứng & Tích hợp AI](#tuần-8)
9. [Tuần 9: Quản trị đa kho toàn quốc, Điều phối Container & Bản đồ GIS IoT thời gian thực](#tuần-9)
10. [Tuần 10: Tích hợp API cổng thanh toán điện tử (VNPay & MoMo Sandbox)](#tuần-10)
11. [Kế hoạch các tuần tiếp theo (Tuần 11 - Tuần 15)](#kế-hoạch-tiếp-theo)

---

<a name="tuần-1"></a>
## TUẦN 1 (24/08 – 30/08): KHẢO SÁT THỰC TẾ & XÁC ĐỊNH PHẠM VI ĐỀ TÀI

### 1.1. Công việc thực hiện
- Khảo sát các hệ thống thương mại điện tử chuyên ngành linh kiện và máy tính nổi tiếng tại Việt Nam (Phong Vũ, GearVN, MemoryZone, Thế Giới Di Động, Hanoicomputer/HACOM).
- Phân tích ưu nhược điểm của các hệ thống hiện hành:
  - *Ưu điểm:* Danh mục phong phú, có công cụ lọc chi tiết theo thương hiệu và khoảng giá.
  - *Hạn chế:* Đa phần các website chưa hỗ trợ tự động cảnh báo xung đột phần cứng nâng cao (ví dụ: công suất nguồn PSU có đủ tải TDP không, card VGA dài có bị cấn vỏ case không), chưa hiển thị dữ liệu tồn kho phân bổ theo từng kho chi nhánh toàn quốc và thiếu công nghệ giám sát chuỗi cung ứng container bằng cảm biến IoT.
- Xác định phạm vi quản lý kho và giao nhận:
  - Mạng lưới 5 kho phân phối trọng điểm đại diện các vùng kinh tế: Kho Tổng Miền Bắc (Hà Nội), Kho Cảng Quốc Tế Hải Phòng, Kho Trung Chuyển Miền Trung (Đà Nẵng), Kho Tổng Miền Nam (TP.HCM), Kho Phân Phối Miền Tây (Cần Thơ).
  - Nghiệp vụ giao hàng tận nơi (Home Delivery) và nhận hàng trực tiếp tại kho gần nhất (BOPIS - Buy Online, Pickup In Store).
- Hoàn thiện bản Đề cương chi tiết đồ án chuyên ngành nộp Bộ môn Công nghệ Phần mềm và Giảng viên hướng dẫn ThS. Nguyễn Thanh Truyền duyệt.

### 1.2. Kết quả đạt được
- Bản Đề cương đồ án chi tiết (đã được duyệt).
- Báo cáo khảo sát quy trình bán lẻ thiết bị công nghệ và quản trị kho bãi thực tế.

---

<a name="tuần-2"></a>
## TUẦN 2 (31/08 – 06/09): CƠ SỞ LÝ THUYẾT JAVA & KIẾN TRÚC DUAL-DATABASE

### 2.1. Công việc thực hiện
- Nghiên cứu kiến trúc phát triển ứng dụng web trên nền tảng **Java (Spring Boot 3.3.x / Java 17+ LTS)** theo mô hình phân lớp chuẩn:
  - `Controller`: Tiếp nhận và điều hướng HTTP Request, tuân thủ chuẩn RESTful.
  - `Service`: Xử lý toàn bộ logic nghiệp vụ (Business Logic), thuật toán kiểm tra tương thích phần cứng, AI heuristic và tính phí vận chuyển.
  - `Repository / Data Layer`: Tầng truy cập dữ liệu với cơ chế chuyển tiếp linh hoạt.
  - `DTO (Data Transfer Object)`: Chuẩn hóa dữ liệu truyền nhận giữa Frontend và Backend.
- Nghiên cứu mô hình cơ sở dữ liệu song song (**Dual-Database Heterogeneous Architecture**):
  - **Microsoft SQL Server:** Hệ quản trị CSDL quan hệ mạnh mẽ, đảm bảo tính toàn vẹn giao dịch tài chính (ACID) cho dữ liệu khách hàng, đơn hàng, hóa đơn thanh toán, danh mục sản phẩm và linh kiện PC Builder.
  - **PostgreSQL & PostGIS:** Hệ quản trị CSDL mã nguồn mở hàng đầu tích hợp mở rộng không gian địa lý PostGIS. Phù hợp tuyệt đối cho lưu trữ dữ liệu bản đồ tọa độ GPS WGS84 (SRID 4326), các tuyến đường luân chuyển container và khối lượng lớn bản ghi viễn thông thời gian thực từ cảm biến IoT (nhiệt độ, độ ẩm, gia tốc rung chấn G-Force).
- Nghiên cứu chuẩn mã hóa chữ ký số:
  - HMAC-SHA512 phục vụ tích hợp Cổng thanh toán quốc gia VNPay.
  - HMAC-SHA256 phục vụ tích hợp Cổng thanh toán Ví điện tử MoMo và JWT Authentication.

### 2.2. Kết quả đạt được
- Báo cáo tổng hợp cơ sở lý thuyết kiến trúc Spring Boot và chuẩn giao tiếp REST API.
- Thiết kế mô hình kiến trúc phân tách CSDL song song giữa SQL Server và PostgreSQL.

---

<a name="tuần-3"></a>
## TUẦN 3 (07/09 – 13/09): PHÂN TÍCH YÊU CẦU, TÁC NHÂN (ACTORS) & THIẾT KẾ USE CASE

### 3.1. Xác định các Tác nhân (Actors)
1. **Khách hàng (Customer):**
   - Đăng ký, đăng nhập tài khoản (hỗ trợ giả lập OAuth Google/Facebook).
   - Tìm kiếm, lọc sản phẩm theo đa tiêu chí.
   - Sử dụng công cụ Build PC: tự chọn linh kiện hoặc sử dụng AI tư vấn cấu hình tối ưu theo ngân sách.
   - Mua sắm sản phẩm tại chuyên mục Hàng Thanh Lý.
   - Thêm vào giỏ hàng, chọn phương thức nhận hàng (Giao tận nơi hoặc Lấy tại kho gần nhất).
   - Thanh toán trực tuyến qua VNPAY-QR, Ví MoMo hoặc tiền mặt (COD).
   - Tra cứu lộ trình vận chuyển container chở hàng trên bản đồ GIS thời gian thực.
2. **Quản trị viên Hệ thống (System Admin):**
   - Quản trị toàn diện danh mục sản phẩm, linh kiện, bài viết công nghệ và mã voucher khuyến mãi.
   - Theo dõi Dashboard thống kê doanh thu, tỷ lệ đơn hàng thành công, tình trạng sức chứa pallet các kho.
3. **Quản lý Kho (Warehouse Manager):**
   - Quản lý tồn kho tại kho chi nhánh (Hà Nội, Hải Phòng, Đà Nẵng, TP.HCM, Cần Thơ).
   - Điều chuyển hàng hóa giữa các kho tổng.
   - Xác nhận đơn hàng khách đến nhận tại kho.
4. **Nhân viên Điều phối Vận tải (Logistics Coordinator):**
   - Theo dõi trạng thái di chuyển của các Container liên tỉnh.
   - Giám sát các chỉ số cảm biến IoT (nhiệt độ, độ ẩm, cảnh báo rung chấn va đập, trạng thái khóa chốt).
   - Tiếp nhận và xử lý các cảnh báo rủi ro an toàn hàng hóa linh kiện điện tử.
5. **Hệ thống bên ngoài (External Systems):**
   - Cổng thanh toán VNPay Sandbox, Cổng thanh toán Ví MoMo.
   - Trạm cảm biến IoT Telematics trên các Container.

### 3.2. Sơ đồ Use Case tổng quát (Mermaid)

```mermaid
flowchart LR
    Customer((Khách Hàng))
    Admin((Quản Trị Viên))
    WarehouseMgr((Quản Lý Kho))
    LogisticsStaff((Điều Phối Viên))
    ExternalPayment((Cổng VNPay/MoMo))

    Customer --> UC_Shop[Tìm kiếm & Mua sắm]
    Customer --> UC_BuildPC[Build PC & AI Tư Vấn]
    Customer --> UC_Clearance[Mua Hàng Thanh Lý]
    Customer --> UC_Cart[Quản lý giỏ hàng & Đặt hàng]
    Customer --> UC_Pay[Thanh toán trực tuyến]
    Customer --> UC_Track[Xem Bản Đồ GIS Vận Chuyển]

    UC_Pay -.-> ExternalPayment

    Admin --> UC_ManageProduct[Quản lý Sản Phẩm & Voucher]
    Admin --> UC_Dashboard[Thống kê Doanh Thu & KPI]

    WarehouseMgr --> UC_Stock[Quản lý Tồn Kho Đa Kho]
    WarehouseMgr --> UC_Transfer[Điều Chuyển Hàng Giữa Các Kho]

    LogisticsStaff --> UC_IoT[Giám sát Cảm Biến IoT & Container]
    LogisticsStaff --> UC_Alert[Xử lý Cảnh Báo Quá Nhiệt / Va Đập]
```

---

<a name="tuần-4"></a>
## TUẦN 4 (14/09 – 20/09): PHÂN TÍCH & THIẾT KẾ CƠ SỞ DỮ LIỆU (ERD)

### 4.1. Thiết kế Mô hình Thực thể Mối quan hệ (ERD)
Hệ thống thiết kế CSDL chuẩn hóa ở dạng chuẩn 3NF:
- **Phân hệ SQL Server (`TechStore_Transactions`):**
  - `Users` (1) --- (n) `Orders`: Một khách hàng có thể đặt nhiều đơn hàng.
  - `Orders` (1) --- (n) `OrderItems`: Một đơn hàng gồm nhiều chi tiết món hàng.
  - `Categories` (1) --- (n) `Products`: Một danh mục chứa nhiều sản phẩm.
  - `Brands` (1) --- (n) `Products`: Một thương hiệu cung cấp nhiều sản phẩm.
  - `Users` (1) --- (n) `PCBuilds`: Một khách hàng có thể lưu nhiều bộ cấu hình máy tính.
- **Phân hệ PostgreSQL & PostGIS (`techstore_logistics_gis`):**
  - `warehouses` (1) --- (n) `stock_distribution`: Quản lý số lượng tồn kho từng linh kiện tại kho.
  - `warehouses` (1) --- (n) `containers`: Kho xuất phát (`origin`) và kho đích (`destination`).
  - `containers` (1) --- (n) `iot_telematics_records`: Mỗi xe container ghi nhận chuỗi bản ghi cảm biến theo thời gian.

### 4.2. File kịch bản CSDL đã hoàn thiện:
1. `database/sqlserver_schema_and_data.sql`: Chứa đầy đủ DDL bảng, chỉ mục và dữ liệu mẫu thực tế của các dòng laptop và 8 nhóm linh kiện PC Builder.
2. `database/postgresql_schema_and_data.sql`: Chứa cấu trúc bảng PostGIS với trường `GEOMETRY(Point, 4326)` và hàm không gian `find_nearest_warehouse()`.
3. `database/DUAL_DATABASE_ARCHITECTURE.md`: Tài liệu đặc tả cơ chế phân tải và đồng bộ 2 chiều.

---

<a name="tuần-5"></a>
## TUẦN 5 (21/09 – 27/09): KHỞI TẠO MÃ NGUỒN JAVA & THIẾT KẾ GIAO DIỆN RESPONSIVE

### 5.1. Công việc thực hiện
- Khởi tạo dự án Spring Boot 3.3.4 với cấu trúc thư mục package chuẩn:
  - `com.dacn.techstore.config`: Cấu hình Web, CORS, Dual-Database.
  - `com.dacn.techstore.model`: Các thực thể dữ liệu (User, Product, Order, Warehouse, Container...).
  - `com.dacn.techstore.dto`: Các lớp truyền nhận dữ liệu REST API.
  - `com.dacn.techstore.repository`: Tầng lưu trữ dữ liệu hiệu năng cao `DataStore`.
  - `com.dacn.techstore.service`: Nghiệp vụ AuthService, ProductService, PCBuilderService, AIPCConsultantService, MultiWarehouseService, IoTContainerService, PaymentService...
  - `com.dacn.techstore.controller`: Các Controller điều hướng REST API.
- Thiết kế hệ thống giao diện tự động đáp ứng (**Responsive Web Design**):
  - Áp dụng nguyên lý Mobile First: Giao diện hiển thị chuẩn xác từ màn hình điện thoại di động (iPhone/Android chiều rộng từ 375px), máy tính bảng (iPad 768px - 1024px) đến màn hình máy tính để bàn (Desktop 1920px+).
  - Bảng màu hiện đại theo phong cách Cyberpunk Tech: Nền tối Deep Dark (`#090d16`), thẻ card màu xám than sang trọng (`#111827`), màu xanh công nghệ neon (`#0284c7`, `#38bdf8`) và các điểm nhấn trạng thái nổi bật (Xanh lá `#10b981` cho tương thích/an toàn, Đỏ `#ef4444` cho xung đột phần cứng và sự cố IoT).

---

<a name="tuần-6"></a>
## TUẦN 6 (28/09 – 04/10): CÀI ĐẶT XÁC THỰC ĐA NGƯỜI DÙNG, SẢN PHẨM & TIN TỨC

### 6.1. Công việc thực hiện
- Cài đặt cơ chế phân quyền đa người dùng với 4 vai trò chính:
  - `ROLE_CUSTOMER`: Khách hàng mua sắm, thanh toán, build PC.
  - `ROLE_ADMIN`: Quản trị viên hệ thống.
  - `ROLE_WAREHOUSE_MANAGER`: Quản lý kho bãi.
  - `ROLE_LOGISTICS`: Điều phối viên vận tải container.
- Tích hợp thanh công cụ chuyển đổi vai trò nhanh trên Topbar (`app.switchDemoRole()`) giúp hội đồng chấm đồ án và giảng viên có thể kiểm thử toàn diện mọi góc độ người dùng chỉ với 1 click chuột.
- Giả lập chức năng đăng nhập tài khoản thông qua Google / Facebook OAuth.
- Hoàn thiện Catalog sản phẩm:
  - Tìm kiếm sản phẩm tức thì (Instant Search) theo tên, thương hiệu, mô tả.
  - Lọc đa tiêu chí theo danh mục (Laptop, CPU, VGA, Mainboard...), thương hiệu (ASUS, DELL, MSI, INTEL, AMD...) và mức giá.
- Phân hệ Tin tức công nghệ (TechNews): Hiển thị các bài viết đánh giá card đồ họa RTX 4070 Super, phân tích chip AI Core Ultra và cẩm nang hướng dẫn tự ráp máy tính.
- Phân hệ Khuyến mãi: Hiển thị các banner voucher giảm giá (mã `TECH2026`, `VNPAY50`, `MOMOFIRST`, `BUILDPCFREE`).

---

<a name="tuần-7"></a>
## TUẦN 7 (05/10 – 11/10): PHÁT TRIỂN GIỎ HÀNG, ĐẶT HÀNG & PHÂN HỆ HÀNG THANH LÝ

### 7.1. Chức năng Giỏ hàng & Đặt hàng
- Quản lý giỏ hàng lưu trữ đồng bộ (Local Storage & Server State):
  - Thêm linh kiện/laptop vào giỏ hàng, tăng/giảm số lượng linh hoạt, tự động tính tổng tiền tức thì.
  - Áp dụng mã voucher giảm giá với cơ chế kiểm tra điều kiện đơn hàng tối thiểu (`minOrderAmount`) và mức giảm tối đa (`maxDiscountAmount`).
- Hỗ trợ 2 phương thức nhận hàng:
  1. **Giao hàng tận nơi toàn quốc:** Tự động tính phí vận chuyển theo khoảng cách kho xuất hàng và địa chỉ khách hàng (mô phỏng API GHTK / GHN). Đơn hàng trên 15.000.000đ được miễn phí vận chuyển.
  2. **Nhận trực tiếp tại Kho (BOPIS):** Khách hàng chọn một trong 5 kho hàng gần nhất để đến nhận máy trực tiếp, miễn phí vận chuyển 100%.

### 7.2. Phân hệ Hàng Thanh Lý (Clearance / Outlet)
- Đáp ứng yêu cầu nghiệp vụ chuyên sâu về bán hàng công nghệ tồn kho và xả kho:
  - Hiển thị rõ tình trạng thực tế: *Hàng trưng bày showroom (98%)*, *Hàng trôi bảo hành Like New 99% Fullbox*, *Thanh lý dự án văn phòng Grade A*.
  - Hiển thị mức giá giảm sốc lên đến 50% so với giá gốc.
  - Ghi chú rõ thời hạn bảo hành chính hãng còn lại (3 đến 12 tháng) và lý do thanh lý rõ ràng, minh bạch với khách hàng.

---

<a name="tuần-8"></a>
## TUẦN 8 (12/10 – 18/10): CÔNG CỤ BUILD PC, THUẬT TOÁN XUNG ĐỘT PHẦN CỨNG & TÍCH HỢP AI

### 8.1. Thuật toán kiểm tra & Cảnh báo xung đột phần cứng
Hệ thống cho phép chọn 8 linh kiện máy tính và kích hoạt thuật toán kiểm tra ma trận tương thích tự động:
1. **Xung đột Socket CPU vs Mainboard:** Ví dụ, nếu người dùng chọn CPU Intel Core i7-14700K (Socket LGA1700) kết hợp với Bo mạch chủ ASUS TUF B650-PLUS (Socket AMD AM5) $\rightarrow$ Hệ thống lập tức khóa nút đặt hàng và hiển thị thông báo lỗi màu đỏ giải thích chi tiết hai chuẩn socket không thể gắn vừa nhau.
2. **Xung đột Chuẩn RAM:** Bo mạch chủ yêu cầu khe RAM DDR5 nhưng người dùng chọn thanh RAM DDR4 $\rightarrow$ Cảnh báo lỗi chân cắm khác biệt.
3. **Xung đột Kích thước Bo mạch và Vỏ Case:** Bo mạch chủ chuẩn ATX cỡ lớn không thể lắp vừa thùng Case chuẩn Micro-ATX nhỏ gọn $\rightarrow$ Cảnh báo cấn khung máy.
4. **Xung đột Chiều dài VGA:** Card màn hình dài 342 mm vượt quá khoang lắp đặt tối đa 330 mm của vỏ Case $\rightarrow$ Cảnh báo cấn quạt tản nhiệt.
5. **Tính toán Công suất nguồn PSU:**
   - Hệ thống tự động cộng dồn công suất tiêu thụ điện TDP của từng linh kiện (CPU + GPU + RAM + SSD + Quạt/Bơm tản nhiệt).
   - Thanh thước đo công suất điện tử (Wattage Meter Bar) hiển thị tỷ lệ tải trực quan.
   - Nếu công suất nguồn PSU nhỏ hơn công suất TDP toàn hệ thống $\rightarrow$ Báo lỗi nguy cơ sập nguồn, quá tải và cháy nổ!
   - Nếu công suất nguồn PSU nhỏ hơn mức khuyến nghị an toàn (+150W headroom) $\rightarrow$ Xuất cảnh báo màu vàng gợi ý nâng cấp nguồn để bảo vệ linh kiện.

### 8.2. Tích hợp Trí Tuệ Nhân Tạo (AI)
1. **AI PC Recommendation Engine:**
   - Khách hàng chỉ cần nhập mức chi phí mong muốn (ví dụ: 16 triệu, 25 triệu, 45 triệu) và mục đích sử dụng (Chiến game AAA 2K/4K, Esports, Thiết kế đồ họa Render 3D, Lập trình AI hay Văn phòng học tập).
   - Thuật toán AI tự động phân bổ tỷ lệ ngân sách chuẩn xác (ưu tiên GPU 40-45% cho Gaming hoặc ưu tiên CPU + RAM 32GB+ cho Đồ họa), chọn trọn bộ 8 linh kiện tương thích 100% chỉ trong 1 giây!
   - AI tự động tính toán bảng dự đoán khung hình trên giây (**FPS**) cho các tựa game nổi tiếng (Valorant, CS2, Cyberpunk 2077, Black Myth: Wukong) và đưa ra bài phân tích kỹ thuật giải thích lý do lựa chọn.
2. **AI Tech Chatbot Virtual Assistant:**
   - Trợ lý ảo AI hoạt động 24/7 dưới dạng cửa sổ chat nổi góc dưới màn hình.
   - Trả lời thông minh các câu hỏi về tư vấn cấu hình, hướng dẫn mua hàng thanh lý, tra cứu tồn kho tại 5 chi nhánh và chính sách thanh toán điện tử.

---

<a name="tuần-9"></a>
## TUẦN 9 (19/10 – 25/10): QUẢN TRỊ ĐA KHO, ĐIỀU PHỐI CONTAINER & BẢN ĐỒ GIS IOT

### 9.1. Mạng lưới Đa kho Toàn quốc
- Thiết lập hệ thống dữ liệu 5 Kho Tổng:
  1. `WH-HN`: Kho Tổng Miền Bắc (KCN Thăng Long, Hà Nội - Tọa độ 21.0285, 105.8542).
  2. `WH-HP`: Kho Cảng Quốc Tế Hải Phòng (Khu Đình Vũ, Hải Phòng - Tọa độ 20.8449, 106.6881).
  3. `WH-DN`: Kho Trung Chuyển Miền Trung (KCN Hòa Khánh, Đà Nẵng - Tọa độ 16.0544, 108.2022).
  4. `WH-HCM`: Kho Tổng Miền Nam (KCN Tân Bình, TP.HCM - Tọa độ 10.8231, 106.6297).
  5. `WH-CT`: Kho Phân Phối Miền Tây (KCN Trà Nóc, Cần Thơ - Tọa độ 10.0452, 105.7469).
- Quản lý phân bổ số lượng tồn kho của từng sản phẩm trên từng kho bãi.
- Hỗ trợ chức năng điều chuyển hàng hóa liên kho (`/api/warehouses/transfer-stock`).

### 9.2. Bản đồ số GIS (Leaflet Maps) & Cảm biến IoT Container
- Tích hợp bản đồ số GIS tương tác thời gian thực:
  - Hiển thị vị trí ghim của 5 kho bãi trên bản đồ toàn cảnh Việt Nam.
  - Vẽ đường tuyến luân chuyển container Bắc - Nam dọc Quốc lộ 1A và Cao tốc.
  - Biểu tượng xe container di chuyển trực tiếp trên bản đồ kèm tọa độ GPS và tốc độ di chuyển (km/h).
- **Tích hợp Cảm biến IoT Telematics:**
  - Đồng hồ hiển thị thời gian thực các chỉ số cảm biến thùng container:
    * Nhiệt độ thùng xe (°C): Ngưỡng an toàn 18°C - 30°C.
    * Độ ẩm không khí (%): Ngưỡng an toàn 40% - 65%.
    * Cảm biến gia tốc rung chấn (G-Force): Ngưỡng an toàn < 1.0G.
    * Cảm biến chốt khóa cửa thùng xe: Báo động nếu cửa mở khi xe đang lăn bánh.
- **Hệ thống Cảnh báo Bất thường Tự động (Anomaly Alert):**
  - Tự động phát còi báo động và viền đỏ khi nhiệt độ vượt 34°C (nguy cơ nóng chảy vi mạch điện tử) hoặc khi phát hiện va đập mạnh > 2.0G (nguy cơ rơi vỡ bo mạch, gãy chân socket).
  - Có các nút test mô phỏng sự cố cảm biến phục vụ buổi bảo vệ đồ án: `Test Cảnh Báo Quá Nhiệt`, `Test Va Đập Rơi Vỡ`, `Khắc Phục Sự Cố`.

---

<a name="tuần-10"></a>
## TUẦN 10 (26/10 – 01/11): TÍCH HỢP CỔNG THANH TOÁN ĐIỆN TỬ (VNPAY & MOMO)

### 10.1. Tích hợp Cổng thanh toán VNPay Sandbox
- Tạo URL thanh toán VNPay chuẩn RFC:
  - Tham số truyền nhận: `vnp_Version=2.1.0`, `vnp_Command=pay`, `vnp_TmnCode`, `vnp_Amount` (nhân 100), `vnp_CurrCode=VND`, `vnp_TxnRef`, `vnp_OrderInfo`, `vnp_ReturnUrl`.
  - Thuật toán ký số bảo mật: Sắp xếp bảng chữ cái các tham số và băm mã hóa một chiều bằng khóa bí mật (**HMAC-SHA512**) để tạo mã `vnp_SecureHash` chống giả mạo dữ liệu giao dịch.
- Giao diện thanh toán VNPay:
  - Hỗ trợ tạo mã **VNPAY-QR** tương thích mọi ứng dụng Mobile Banking của các ngân hàng tại Việt Nam (Vietcombank, Vietinbank, BIDV, Agribank, Techcombank, MBBank...).
  - Xử lý Callback/Webhook tự động cập nhật trạng thái đơn hàng sang `DA_THANH_TOAN` và trạng thái xử lý `DANG_XU_LY`.

### 10.2. Tích hợp Cổng thanh toán Ví MoMo Sandbox
- Xây dựng luồng thanh toán Ví điện tử MoMo:
  - Sinh mã giao dịch MoMo, tính toán chữ ký số **HMAC-SHA256**.
  - Hiển thị giao diện quét mã QR MoMo và chuyển tiếp thanh toán một chạm.
  - Cơ chế tự động kích hoạt IPN cập nhật giao dịch thành công.

### 10.3. Sơ đồ tuần tự Luồng Thanh Toán Trực Tuyến (Mermaid)

```mermaid
sequenceDiagram
    autonumber
    actor User as Khách Hàng
    participant FE as TechStore Web Frontend
    participant BE as Java Spring Boot Backend
    participant Gateway as Cổng VNPay / MoMo Sandbox

    User->>FE: Bấm chọn "Tiến Hành Thanh Toán"
    FE->>BE: POST /api/orders (Tạo đơn hàng & tính tổng tiền)
    BE-->>FE: Trả về mã đơn hàng (TS-20261012-xxx)
    FE->>BE: POST /api/payment/vnpay-init (hoặc momo-init)
    BE->>BE: Tính toán chữ ký bảo mật HMAC-SHA512 / SHA256
    BE-->>FE: Trả về paymentUrl & mã dữ liệu VNPAY-QR
    FE->>User: Hiển thị Modal Cổng Thanh Toán VNPay/MoMo
    User->>Gateway: Quét mã QR thanh toán trên App Ngân hàng
    Gateway-->>BE: Gửi Webhook / IPN xác nhận ResponseCode = "00" (Thành công)
    BE->>BE: Cập nhật PaymentStatus = "DA_THANH_TOAN"
    BE-->>FE: Thông báo thanh toán thành công
    FE->>User: Hiển thị Hóa Đơn Điện Tử & Chuyển sang Theo dõi Đơn hàng
```

---

<a name="kế-hoạch-tiếp-theo"></a>
## KẾ HOẠCH CÁC TUẦN TIẾP THEO (TUẦN 11 ĐẾN TUẦN 15)

Dựa theo Đề cương chi tiết đã đăng ký với Khoa và Nhà trường:
- **Tuần 11 (02/11 – 08/11):** Mở rộng tích hợp API vận chuyển nâng cao (GHTK, GHN Webhook) đồng bộ trạng thái giao hàng từ trạm bưu cục đến tận tay khách hàng.
- **Tuần 12 (09/11 – 15/11):** Cài đặt luồng dịch vụ gửi Email thông báo hóa đơn tự động (JavaMailSender / SendGrid API) để gửi biên lai giao dịch cho khách hàng.
- **Tuần 13 (16/11 – 22/11):** Kiểm tra đồng bộ tính toàn vẹn dữ liệu giữa hai hệ quản trị CSDL SQL Server và PostgreSQL, tinh chỉnh chỉ mục (Indexes) và tối ưu hóa hiệu năng truy vấn.
- **Tuần 14 (23/11 – 29/11):** Tiến hành kiểm thử toàn diện phần mềm: Kiểm thử chức năng (Functional Testing), Kiểm thử chịu tải (Load Testing), Kiểm thử Responsive trên nhiều thiết bị di động thực tế và sửa lỗi tồn đọng.
- **Tuần 15 (30/11 – 06/12):** Hoàn thiện báo cáo đồ án chuyên ngành theo đúng quy chuẩn định dạng văn bản của Trường ĐH Tài Nguyên và Môi Trường TP.HCM, chuẩn bị slide thuyết trình và bảo vệ trước Hội đồng chấm đồ án.

---

**XÁC NHẬN CỦA SINH VIÊN THỰC HIỆN**  
*(Đã hoàn thành các mục tiêu từ Tuần 1 đến Tuần 10 đúng tiến độ và chất lượng yêu cầu)*  
*Sinh viên: Nguyễn Lữ Khâm*
