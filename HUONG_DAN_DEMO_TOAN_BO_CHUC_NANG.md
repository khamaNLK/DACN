# HƯỚNG DẪN DEMO TOÀN BỘ CHỨC NĂNG HỆ THỐNG TECHSTORE
**Đồ án Chuyên ngành Công nghệ Phần mềm — Trường Đại học Tài nguyên và Môi trường TP.HCM**

- **Tên đề tài:** Xây dựng ứng dụng bán Laptop, thiết bị điện tử và phụ kiện điện tử tích hợp AI Build PC, Quản trị Đa kho GIS & Giám sát Container IoT (**TechStore**)
- **Sinh viên thực hiện:** Nguyễn Lữ Khâm — **MSSV:** `1250080079` — **Lớp:** `12_ĐH_CNPM1`
- **Giảng viên hướng dẫn:** ThS. Nguyễn Thanh Truyền

---

## I. THÔNG TIN CHUẨN BỊ & ĐƯỜNG DẪN TRUY CẬP NHANH

### 1. Các nền tảng chạy thực tế (100% đồng bộ tính năng)
| Nền tảng | Địa chỉ / Tệp tin | Ghi chú khi trình diễn |
| :--- | :--- | :--- |
| **WebApp Cloud 24/7 (Online)** | https://khamanlk.github.io/DACN/ | Luôn trực tuyến 24/7, hoạt động cả trên điện thoại & máy giảng viên không cần cài môi trường |
| **Full-Stack Spring Boot (Local)** | `http://localhost:8080` | Chạy lệnh: `java -jar target/techstore-app-1.0.0.jar` (hoặc `mvn spring-boot:run`) |
| **Ứng dụng Android Native (APK)** | `android-app/TechStore-Android.apk` | Cài trực tiếp lên điện thoại Android; hỗ trợ chuyển đổi kết nối LAN Spring Boot ⇄ Cloud 24/7 |
| **Mã nguồn & Tài liệu (GitHub)** | https://github.com/khamaNLK/DACN | Đầy đủ mã nguồn Java Spring Boot, Frontend PWA, SQL Server, PostgreSQL, Android, File mẫu |
| **Bộ File Mẫu Nhập Dữ Liệu** | `sample-import-files/` | 11 file `.xlsx`, `.csv`, `.json` chuẩn sẵn sàng kéo thả demo ngay |

### 2. Bộ 4 tài khoản phân quyền (RBAC) dùng để Demo
| Vai trò | Tên đăng nhập | Mật khẩu | Quyền hạn chính |
| :--- | :--- | :--- | :--- |
| **Khách hàng** (`ROLE_CUSTOMER`) | `khachhang` | `123456` | Mua sắm, Build PC AI, Giỏ hàng, Thanh toán, Đánh giá (1 lần/SP), Đặt lịch sửa chữa. **Bị chặn 403** với Đa kho IoT & Quản trị ERP |
| **Quản trị viên ERP** (`ROLE_ADMIN`) | `admin` | `admin123` | Toàn quyền: Dashboard, Duyệt đơn, Nhập/Xuất File Excel/CSV, Danh mục, Tồn kho 5 miền, Bản đồ IoT, Cấu hình ngưỡng IoT, Dual-DB Inspector |
| **Quản lý Kho Tổng** (`ROLE_WAREHOUSE_MANAGER`) | `kho_hanoi` | `kho123` | Quản lý tồn kho 5 miền, điều chuyển hàng liên kho, giám sát bản đồ GIS & IoT, nhập/xuất file kho |
| **Điều phối Logistics** (`ROLE_LOGISTICS`) | `logistics_dn` | `logistics123` | Giám sát đội xe Container IoT, cấu hình ngưỡng cảnh báo cảm biến, xử lý sự cố vận tải |

### 3. Các mã mẫu cần nhớ khi Demo (Cheat Sheet)
- **Mã giảm giá (Voucher):** `TECH2026` (Giảm 10% tối đa 1,5tr), `VNPAY50` (Giảm 500K qua VNPAY), `MOMOFIRST` (Giảm 200K qua MoMo), `BUILDPCFREE` (Tặng 300K ship dàn PC).
- **Mã đơn hàng tra cứu / xuất VAT:** `TS-20261012-001`, `TS-20261110-002`.
- **Mã bảo hành điện tử:** SĐT `0909123456` hoặc Serial `SN-ASUS-20268899`.
- **Mã phiếu sửa chữa 5 giai đoạn:** `RP-20261029-101`, `RP-20261029-102`.

---

## II. KỊCH BẢN DEMO TỪNG BƯỚC (12 PHÂN HỆ — TỔNG THỜI GIAN ~12 PHÚT)

### BƯỚC 1: Tổng quan Giao diện Thương mại, PWA, Dark/Light Mode & Tìm kiếm (1 phút)
1. Mở trang chủ https://khamanlk.github.io/DACN/ (hoặc `http://localhost:8080`).
2. **Điểm nhấn cần chỉ cho giảng viên:**
   - Thanh Topbar hiển thị trạng thái kết nối thực tế (`Spring Boot Live API` hoặc `Cloud WebApp 24/7`), nút **Cài App (PWA)**, nút chuyển **Giao diện Sáng / Tối (Dark Mode)**.
   - Khối **Flash Sale** có đồng hồ đếm ngược thời gian thực; thanh tìm kiếm thông minh (**Live Autocomplete**) gõ thử `RTX` hoặc `ASUS` → hiện gợi ý tức thì kèm giá và tổng tồn kho 5 miền.
   - Bấm biểu tượng **Trái tim (Wishlist)** trên 1–2 sản phẩm → mở danh sách Yêu thích trên header.
   - Bấm nút **So sánh** trên 2–3 sản phẩm → thanh so sánh nổi dưới đáy hiện lên → bấm **So Sánh Chi Tiết Ngay** để xem bảng so sánh thông số kỹ thuật song song.
   - Giới thiệu nhanh các trang **Hàng Giảm Giá (-50% Clearance)**, **Khuyến Mãi & Voucher**, **Tin Tức Công Nghệ**.
   - Thu nhỏ cửa sổ trình duyệt (hoặc mở trên điện thoại/App Android APK) để chứng minh giao diện **Responsive** + thanh điều hướng dưới cùng giống App di động thực thụ.

---

### BƯỚC 2: Xác thực Tài khoản, Chi tiết Sản phẩm & Ràng buộc Đánh giá 1 lần (1 phút)
1. Bấm vào nút tài khoản góc trên bên phải để mở cửa sổ **Hồ sơ / Đăng nhập / Đăng ký**:
   - Giới thiệu hỗ trợ đăng nhập bằng tài khoản/mật khẩu, đăng ký tài khoản mới, đăng nhập nhanh **OAuth 2.0 (Google / Facebook)** mô phỏng, và cập nhật hồ sơ cá nhân.
2. Bấm mở **Chi tiết 1 sản phẩm bất kỳ**:
   - Chỉ bảng **Tồn kho khả dụng tại 5 kho tổng Bắc – Trung – Nam** (`WH-HN`, `WH-HP`, `WH-DN`, `WH-HCM`, `WH-CT`).
   - Demo **Công cụ Tính Trả Góp 0% Lãi Suất** ngay trong cửa sổ chi tiết: thử chọn Trả trước (`0% / 20% / 30% / 50%`) và Kỳ hạn (`3 / 6 / 9 / 12 tháng`) → tự động tính tiền trả trước và số tiền góp mỗi tháng.
   - Kéo xuống phần **Đánh giá khách hàng**: chọn số sao, nhập nhận xét và bấm **Gửi Đánh Giá** → hệ thống tính lại điểm sao trung bình ngay lập tức.
   - Thử gửi đánh giá **lần thứ 2** trên cùng sản phẩm → hệ thống **chặn cứng** và thông báo *"Mỗi tài khoản chỉ được đánh giá 1 lần duy nhất cho mỗi sản phẩm"* (chống spam đánh giá ảo).

---

### BƯỚC 3: Công cụ Tự Xây Dựng Cấu Hình PC — AI Build PC & 7 Quy tắc Xung đột (2 phút)
> *Đây là phân hệ kỹ thuật nổi bật giúp ghi điểm cao về thuật toán nghiệp vụ.*
1. Chuyển sang tab **Build PC & AI Tư Vấn** (`#/pcbuilder`).
2. **Demo bắt lỗi xung đột phần cứng trực tiếp:**
   - Chọn **CPU Intel Core i5-13400F** (Socket `LGA1700`) và **Mainboard AMD B650M** (Socket `AM5`) → Hộp kiểm tra lập tức báo **LỖI ĐỎ: Xung đột Socket vật lý (`LGA1700` ≠ `AM5`)**.
   - Tiếp tục thử ghép **Mainboard DDR5** với **RAM DDR4**, hoặc chọn **Nguồn PSU công suất thấp hơn tổng TDP** → Hệ thống cảnh báo đầy đủ cả 7 quy tắc (Socket, Chuẩn RAM, Form Factor Case/Mainboard, Chiều dài VGA/Case, Tản nhiệt, Công suất PSU khuyến nghị, Độ nghẽn cổ chai Bottleneck).
3. **Demo AI Tự Động Build PC theo Ngân sách:**
   - Nhập ngân sách `25000000` (25 triệu VNĐ), chọn hãng CPU ưu tiên (Intel / AMD / Bất kỳ), bấm **AI Tự Động Build PC**.
   - Hệ thống tự lắp trọn bộ **8 linh kiện tương thích 100%**, hiển thị **lập luận kỹ thuật**, **ước tính FPS từng game** (`Valorant`, `CS2`, `Black Myth: Wukong`, `Cyberpunk 2077`) và **thanh tải công suất PSU**.
4. Bấm **Xuất Báo Giá PC (Chuẩn in A4 / PDF)** để xem phiếu báo giá chuyên nghiệp, sau đó bấm **Thêm Trọn Bộ Vào Giỏ Hàng**.

---

### BƯỚC 4: Trợ lý AI Tech Assistant (30 giây)
1. Bấm biểu tượng **AI Chat** ở góc dưới bên phải màn hình.
2. Gõ hỏi nhanh: *"Tư vấn build PC 20 triệu"* hoặc *"Có mã giảm giá nào không?"* → AI phản hồi tức thì đúng ngữ cảnh hệ thống TechStore.

---

### BƯỚC 5: Giỏ hàng Đa kho, Thanh toán VNPAY-QR / MoMo, Hóa đơn VAT & Bảo hành (1,5 phút)
1. Vào **Giỏ Hàng** (`#/cart`):
   - Đổi **Phương thức nhận hàng** giữa:
     - **Giao hàng tận nơi:** tự động so sánh phí & thời gian giao của **GHTK Express / GHN / Viettel Post** theo tỉnh thành (đơn từ 15 triệu tự động **Miễn phí vận chuyển**).
     - **Nhận trực tiếp tại Kho (BOPIS):** chọn 1 trong 5 kho gần nhất → miễn phí ship 0đ.
   - **Chọn nhanh Voucher (1-Click):** bên dưới ô nhập mã hiển thị sẵn các mã khuyến mãi khả dụng kèm số tiền giảm dự tính (`TECH2026`, `VNPAY50`, `MOMOFIRST`, `BUILDPCFREE`) → bấm 1 chạm để áp dụng ngay (tự kiểm tra đơn tối thiểu & tự tính lại khi đổi số lượng giỏ hàng).
2. Chọn phương thức **Cổng VNPAY-QR** (hoặc **Ví MoMo**) → bấm **Tiến Hành Đặt Hàng & Thanh Toán**:
   - Hiển thị cửa sổ mã QR thanh toán kèm chữ ký số **HMAC-SHA512 / HMAC-SHA256** → bấm **Xác Nhận Đã Thanh Toán** → Đơn hàng chuyển `DA_THANH_TOAN` và **tự động trừ tồn kho tại đúng kho xuất hàng**.
3. Bấm nút **Tra cứu Đơn hàng & Bảo hành** trên header (biểu tượng chiếc khiên):
   - Tra cứu mã đơn vừa đặt hoặc `TS-20261012-001` → bấm **Xem Hành Trình Bưu Cục (GHTK/GHN)** và **Xuất Hóa Đơn VAT Điện Tử** (có dấu ký số điện tử).
   - Tra cứu mã Serial `SN-ASUS-20268899` hoặc SĐT `0909123456` → xem **Chứng nhận Bảo hành Điện tử chính hãng 36 tháng**.
   - *(Tùy chọn)* Vào **Đơn Hàng Của Tôi** bấm **Hủy đơn** để chứng minh hệ thống tự động **hoàn trả lại tồn kho** vào đúng kho đã trừ.

---

### BƯỚC 6: Trung tâm Dịch vụ Sửa chữa & Theo dõi 5 Giai đoạn (1 phút)
1. Vào tab **Dịch Vụ Sửa Chữa** (`#/repair`).
2. Chọn 1 gói dịch vụ (VD: *Vệ sinh Laptop & Tra keo Arctic MX-4 — 150.000đ*), thử đổi giữa *Mang tới Showroom* và *Kỹ thuật viên đến tận nhà*, điền thông tin và bấm **Đặt Lịch Sửa Chữa** → sinh mã phiếu `RP-...`.
3. Nhập mã mẫu `RP-20261029-101` vào ô **Tra cứu tiến độ phiếu sửa chữa** → hiển thị thanh **Stepper 5 giai đoạn** (*Tiếp nhận → Chẩn đoán → Đang sửa chữa → Kiểm thử QA → Bàn giao*) kèm ghi chú kỹ thuật viên.

---

### BƯỚC 7: Kiểm chứng Phân quyền Bảo mật RBAC (Chặn Khách hàng xem IoT & ERP) (1 phút)
1. Khi vẫn đang đăng nhập vai trò **Khách hàng (`ROLE_CUSTOMER`)**:
   - Chỉ rõ cho giảng viên: 2 mục **Đa Kho IoT** và **Quản Trị ERP** được **ẩn hoàn toàn** khỏi thanh menu.
   - Cố tình truy cập thẳng đường dẫn `#/warehouses` hoặc `#/admin` → Giao diện hiển thị **Màn hình chặn quyền RBAC** và mọi REST API backend (`/api/iot/*`, `/api/inventory/*`, `/api/admin/database/*`) đều trả mã **HTTP 403 Forbidden**.
2. Bấm **Đăng nhập nhanh Admin** (hoặc đăng nhập `admin` / `admin123`) → Thanh menu lập tức hiện đầy đủ **Đa Kho IoT** và **Quản Trị ERP**.

---

### BƯỚC 8: Bản đồ Đa Kho Web GIS Leaflet & Giám sát Đội xe Container IoT (1,5 phút)
1. Vào tab **Đa Kho IoT** (`#/warehouses`):
   - Thử đổi các lớp bản đồ số **Web GIS Leaflet**: *Bản đồ Đường phố*, *Bản đồ Hành chính*, *Ảnh Vệ tinh*.
   - Chỉ **5 Kho Tổng chiến lược** (`WH-HN`, `WH-HP`, `WH-DN`, `WH-HCM`, `WH-CT`) và **4 Tuyến xe Container đang chạy**.
2. Bấm vào 1 thẻ **Kho Tổng** (VD: `WH-HCM`) → xem danh sách tồn kho chi tiết tại kho đó và demo chức năng **Điều chuyển hàng liên kho** (VD: chuyển 2 chiếc từ `WH-HCM` → `WH-CT`).
3. **Hạn mức cảnh báo cảm biến IoT hợp lý & tùy chỉnh động:**
   - Chỉ bảng cấu hình ngưỡng chuẩn vận tải linh kiện điện tử Việt Nam: **Quá nhiệt `> 45°C`**, **Độ ẩm `> 80% RH`**, **Va đập `> 3.5G`**, **Khóa cửa điện tử**.
   - Thử chỉnh ngưỡng (VD đổi nhiệt độ sang `40°C`) và bấm **Lưu Ngưỡng** → hệ thống đánh giá lại cảnh báo ngay lập tức.
   - Chọn 1 xe Container, bấm **Di Chuyển GPS (+1 bước)** và bấm thử các nút giả lập **Quá nhiệt / Va đập mạnh / Mở cửa trái phép / Khắc phục an toàn** để xem bản đồ & cảnh báo thay đổi thời gian thực.

---

### BƯỚC 9: Quản trị ERP — Nhập/Xuất File (`.xlsx` / `.csv` / `.json`) & Quản lý Danh mục (2 phút)
> *Phân hệ mới nâng cấp chuyên sâu cho nghiệp vụ kho & danh mục.*
1. Vào **Quản Trị ERP** (`#/admin`):
   - **Tab 1 — Tổng Quan & Đơn Hàng:** chỉ KPI doanh thu, **2 biểu đồ Chart.js** (Tỷ lệ lấp đầy 5 kho PostGIS & Cơ cấu tồn kho danh mục), bảng duyệt trạng thái đơn hàng, nút **Xuất Báo cáo Doanh Thu & Đơn Hàng (`.xlsx` / `.csv`)**, Nhật ký Email SMTP và Phiếu sửa chữa.
2. Chuyển sang **Tab 2 — Nhập/Xuất File & Danh Mục**:
   - **Demo Quản lý Sản phẩm ERP trực tiếp:** bảng Danh sách Mặt hàng cho phép tìm nhanh, bấm **Sửa giá**, bấm **Bật/Tắt nhãn Hàng Thanh Lý** hoặc **Xóa mặt hàng**.
   - **Demo Nhập Danh mục mới từ Excel:**
     - Chọn radio **Danh mục (Categories)** → kéo thả file `sample-import-files/3_nhap_danh_muc_moi.xlsx` vào khung tải lên.
     - Chỉ bảng **Xem trước (Preview)** → bấm **Xác Nhận Nhập Vào CSDL** → 5 danh mục mới (`NETWORKING`, `WEBCAM_AUDIO`, `TABLET_OFFICE`, `GAMING_CHAIR`, `UPS_POWER`) lập tức xuất hiện trong bảng `dbo.Categories` và tự đồng bộ sang bộ lọc cửa hàng!
   - **Demo Nhập Mặt hàng hàng loạt từ Excel:**
     - Chọn radio **Mặt hàng (Products + 5 Kho)** → tải lên file `sample-import-files/1_nhap_mat_hang_5_kho.xlsx` (hoặc file tiêu đề tiếng Việt `2_nhap_mat_hang_tieu_de_tieng_viet.xlsx`) → xem Preview → bấm **Xác Nhận Nhập Vào CSDL** → 6 sản phẩm mới kèm tồn kho 5 miền được lưu ngay vào hệ thống.
   - **Demo Ràng buộc Khóa ngoại (`FK_Products_Categories`):**
     - Ở bảng Quản lý Danh mục bên dưới, thử bấm nút **Xóa (Thùng rác)** ở danh mục `LAPTOP` (đang chứa sản phẩm) → hệ thống **chặn xóa** và báo rõ lỗi ràng buộc khóa ngoại `FK_Products_Categories`!
   - **Demo Xuất File Excel / CSV / JSON:**
     - Bấm nút **Xuất `.XLSX`** hoặc **`.CSV`** ở Trung tâm Xuất File (Mặt hàng, Danh mục, Báo cáo Tồn kho) → tải ngay file Excel chuẩn UTF-8 mở tiếng Việt không lỗi font.

---

### BƯỚC 10: Quản lý Số lượng Tồn kho 5 Miền & Sổ cái Biến động (`Stock_Movements`) (1,5 phút)
1. Chuyển sang **Tab 3 — Quản Lý Tồn Kho 5 Miền**:
   - Chỉ 4 thẻ KPI: **Tổng SKU**, **Tổng số lượng tồn 5 miền**, **Tổng giá trị tồn kho (VNĐ)**, **Cảnh báo Sắp hết / Hết hàng**.
   - Dùng bộ lọc tìm kiếm mã vừa nhập (VD `NET-ASUS-AX86U`) hoặc lọc trạng thái **Sắp hết hàng**.
   - **Sửa tồn kho trực tiếp:** thay đổi số lượng ô `WH-HN` hoặc bấm nút **`+10`** nhập nhanh vào `WH-HCM` → bấm **Lưu**:
     - Tổng tồn `TotalStock` tự động cộng lại từ 5 kho.
     - Chỉ số khóa lạc quan **Version** tự động tăng (`v1 → v2`).
   - Quay lại Tab 2 nhập thêm file `sample-import-files/4_cap_nhat_ton_kho_5_mien.xlsx` (chọn radio **Cập nhật Tồn kho**) để trình diễn 3 chế độ `ADD` (nhập kho), `SET` (kiểm kê), `SUBTRACT` (xuất kho).
   - **Demo Đề Xuất Nhập Hàng Tự Động (Smart Auto-PO):** bấm nút **Đề Xuất Nhập Hàng (Auto-PO)** → hệ thống tự quét các sản phẩm sắp hết / mất cân bằng kho, tính số lượng cần bổ sung cho 5 kho và tổng vốn dự kiến → cho phép **Xuất Excel Phiếu PO** hoặc bấm **Duyệt Nhập Kho 1-Click** (tự tăng tồn 5 kho, tăng `Version` và ghi Sổ cái).
   - Kéo xuống bảng **Sổ Cái Biến Động Tồn Kho (`dbo.Stock_Movements`)**: chỉ từng bản ghi kiểm toán lưu đủ *Mã phiếu, Thời gian, Sản phẩm, Kho, Nghiệp vụ (`IMPORT_FILE` / `RESTOCK` / `EXPORT_OUT` / `TRANSFER` / `ORDER_DEDUCT` / `ORDER_RESTORE`), Tồn trước → Biến động (+/-) → Tồn sau, Mã lô, Người thực hiện*.
   - **Tab 5 — Voucher & Phân Quyền RBAC:** cho phép Admin tạo mới / bật-tắt / xóa mã giảm giá (`dbo.Promotions`) và xem danh sách tài khoản, phân công vai trò RBAC (`ROLE_CUSTOMER`, `ROLE_WAREHOUSE_MANAGER`, `ROLE_LOGISTICS`, `ROLE_ADMIN`) trực tiếp trên bảng `dbo.Users`.

---

### BƯỚC 11: Trình duyệt Thể Hiện Cơ Sở Dữ Liệu Song Song (Dual-DB Inspector) (1,5 phút)
> *Điểm nhấn cực mạnh chứng minh hiểu sâu về thiết kế Cơ sở dữ liệu.*
1. Chuyển sang **Tab 4 — Thể Hiện Cơ Sở Dữ Liệu (Dual-DB)**:
   - Chỉ vào **Banner Toàn vẹn Dual-DB (100% Nhất quán)**:
     `SQLServer.dbo.Products.TotalStock == SUM(PostgreSQL.warehouse_inventory.quantity)`
   - Giải thích **4 Quan hệ Thực thể (ER Relationships)**:
     1. `dbo.Categories (1) → dbo.Products (N)` qua `CategoryId` (SQL Server FK `ON DELETE RESTRICT`).
     2. `dbo.Products (1) → dbo.Stock_Movements (N)` qua `ProductId` (Sổ cái Audit SQL Server).
     3. `dbo.Products (1) → pg.warehouse_inventory (N)` qua `ProductId ⇄ product_id` (Cross-DB Logical FK: 1 SP phân bổ ra 5 kho).
     4. `pg.warehouses_gis (1) → pg.warehouse_inventory (N)` qua `warehouse_code` (PostgreSQL FK + `UNIQUE(warehouse_code, product_id)` + `CHECK(quantity >= 0)`).
   - Bấm lần lượt từng bảng: **`dbo.Categories`**, **`dbo.Products`**, **`dbo.Stock_Movements`**, **`warehouse_inventory`**, **`warehouses_gis`** → giảng viên nhìn thấy trực tiếp cả **cấu trúc DDL (PK/FK/UNIQUE/CHECK/OPT_LOCK)** lẫn **dữ liệu thật vừa nhập từ file Excel ở Bước 9 & 10**!
   - Chỉ khung **Câu lệnh SQL Thực thi Tương ứng** ở cuối trang: hiển thị câu lệnh `MERGE` (SQL Server), `INSERT ... ON CONFLICT DO UPDATE` (PostgreSQL) và `INSERT INTO dbo.Stock_Movements`.
2. Bấm nút **Đồng Bộ 2 CSDL (SQL Server ⇄ PostgreSQL)** ở góc trên cùng bên phải để chạy đối soát toàn hệ thống đạt **100% toàn vẹn**.

---

### BƯỚC 12: Trình diễn Ứng dụng Android (APK) liên kết Dự án (30 giây)
1. Mở ứng dụng **TechStore** đã cài từ file `TechStore-Android.apk` trên điện thoại Android.
2. Cho giảng viên thấy giao diện chạy mượt như App Native, nhấn vào nhãn trạng thái trên thanh đầu trang (`Android App`) để mở hộp thoại **Cấu hình Kết nối Máy chủ Backend**:
   - Có thể nhập địa chỉ IP LAN máy chủ Spring Boot (`http://<IP-máy-tính>:8080`) để đồng bộ đơn hàng & kho thời gian thực với laptop, hoặc để trống để chạy độc lập 24/7.

---

## III. TỔNG HỢP BỘ CÂU HỎI PHẢN BIỆN & GỢI Ý TRẢ LỜI NHANH

1. **Hỏi: Tại sao hệ thống lại dùng song song 2 CSDL SQL Server và PostgreSQL?**
   - *Trả lời:* Mỗi hệ quản trị tối ưu cho 1 bài toán khác nhau: **SQL Server** đảm nhận nghiệp vụ giao dịch OLTP cốt lõi (Người dùng, Danh mục, Sản phẩm, Đơn hàng, Hóa đơn, Sổ cái `Stock_Movements`) cần tính ACID chặt chẽ; trong khi **PostgreSQL / PostGIS** tối ưu cho dữ liệu không gian địa lý GIS (tọa độ 5 kho `warehouses_gis`, tồn kho phân tán `warehouse_inventory`) và dữ liệu chuỗi thời gian từ cảm biến IoT (`container_fleet_iot`, `iot_sensor_logs`). Hai CSDL luôn giữ bất biến `dbo.Products.TotalStock = SUM(warehouse_inventory.quantity)`.
2. **Hỏi: Khi nhiều người cùng mua hàng hoặc 2 quản lý kho cùng nhập file cập nhật tồn kho 1 sản phẩm thì tránh sai số / âm kho bằng cách nào?**
   - *Trả lời:* Hệ thống áp dụng kết hợp 3 lớp bảo vệ: (1) Ràng buộc mức CSDL `CHECK (quantity >= 0)` trên cả SQL Server & PostgreSQL cấm số lượng âm; (2) **Khóa lạc quan (Optimistic Locking)** qua cột `Version` tự động tăng sau mỗi lần ghi để phát hiện xung đột đồng thời; (3) Cơ chế đối soát `DatabaseSyncService` và Sổ cái truy vết `dbo.Stock_Movements`.
3. **Hỏi: Nếu file Excel nhập sản phẩm chứa mã Danh mục mới chưa có trong hệ thống, hoặc quản trị viên cố xóa danh mục đang có sản phẩm thì hệ thống xử lý thế nào?**
   - *Trả lời:* Khi nhập file sản phẩm, nếu `CategoryId` chưa tồn tại trong `dbo.Categories`, hệ thống tự động tạo trước bản ghi danh mục tương ứng rồi mới thêm sản phẩm để bảo toàn khóa ngoại `FK_Products_Categories`. Ngược lại, khi xóa danh mục đang còn sản phẩm tham chiếu, hệ thống áp dụng quy tắc `ON DELETE RESTRICT`, từ chối xóa và thông báo rõ số lượng sản phẩm đang phụ thuộc.
4. **Hỏi: Tại sao phần IoT & Quản trị kho lại yêu cầu phân quyền RBAC ở cả Frontend và Backend?**
   - *Trả lời:* Tọa độ xe container chở linh kiện giá trị hàng chục tỷ đồng, cảm biến khóa cửa và số liệu tồn kho nội bộ là dữ liệu nhạy cảm của doanh nghiệp. Ẩn trên giao diện chỉ là lớp trải nghiệm (UX); bảo mật thật sự nằm ở Backend (`WarehouseContainerController`, `CategoryInventoryController`) kiểm tra vai trò qua header `X-User-Role`, trả về `HTTP 403 Forbidden` nếu khách hàng gọi API trực tiếp.
5. **Hỏi: Tại sao web vẫn chạy được đầy đủ tính năng trên GitHub Pages (https://khamanlk.github.io/DACN/) kể cả khi tắt server Java trên laptop?**
   - *Trả lời:* Em xây dựng mô-đun **Dual-Mode Cloud API Engine (`cloud-api-engine.js`)**. Khi mở web, engine tự động kiểm tra kết nối `/api/admin/system-info`: nếu máy chủ Java Spring Boot đang chạy thì chuyển tiếp 100% yêu cầu vào Spring Boot thật; nếu đang chạy trên Cloud tĩnh (GitHub Pages) hoặc mất mạng trên App Android PWA, engine tự động xử lý đầy đủ nghiệp vụ với dữ liệu đồng nhất lưu trên `localStorage`.
