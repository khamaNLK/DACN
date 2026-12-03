# TECHSTORE — HỆ THỐNG THƯƠNG MẠI ĐIỆN TỬ, AI BUILD PC, QUẢN TRỊ ERP ĐA KHO GIS & GIÁM SÁT IOT

**TRƯỜNG ĐẠI HỌC TÀI NGUYÊN VÀ MÔI TRƯỜNG TP. HỒ CHÍ MINH (HCMUNRE)**  
**KHOA CÔNG NGHỆ THÔNG TIN — BỘ MÔN CÔNG NGHỆ PHẦN MỀM**

- **Đề tài:** Xây dựng ứng dụng bán Laptop, thiết bị điện tử và phụ kiện điện tử tích hợp AI Build PC, Quản trị Đa kho GIS & Giám sát Container IoT (**TechStore**)
- **Sinh viên thực hiện:** Nguyễn Lữ Khâm — **MSSV:** `1250080079` — **Lớp:** `12_ĐH_CNPM1`
- **Giảng viên hướng dẫn:** ThS. Nguyễn Thanh Truyền

---

## TRUY CẬP NHANH & TÀI LIỆU BÁO CÁO

| Tài nguyên | Liên kết / Tệp tin |
| :--- | :--- |
| **WebApp Live 24/7 (GitHub Pages)** | https://khamanlk.github.io/DACN/ |
| **Báo cáo Hoàn chỉnh (PDF — 108 trang)** | [`1250080079_NguyenLuKham_BaoCaoHoanChinh_DoAnChuyenNganh.pdf`](./1250080079_NguyenLuKham_BaoCaoHoanChinh_DoAnChuyenNganh.pdf) |
| **Báo cáo Hoàn chỉnh (Word `.docx`)** | [`1250080079_NguyenLuKham_BaoCaoHoanChinh_DoAnChuyenNganh.docx`](./1250080079_NguyenLuKham_BaoCaoHoanChinh_DoAnChuyenNganh.docx) |
| **Hướng dẫn Demo toàn bộ chức năng (PDF / MD)** | [`HUONG_DAN_DEMO_TOAN_BO_CHUC_NANG.pdf`](./HUONG_DAN_DEMO_TOAN_BO_CHUC_NANG.pdf) · [`HUONG_DAN_DEMO_TOAN_BO_CHUC_NANG.md`](./HUONG_DAN_DEMO_TOAN_BO_CHUC_NANG.md) |
| **Ứng dụng Android Native (APK)** | [`android-app/TechStore-Android.apk`](./android-app/TechStore-Android.apk) |
| **Bộ 11 File Mẫu Nhập Dữ Liệu (Excel / CSV / JSON)** | [`sample-import-files/`](./sample-import-files/) |
| **Slide Thuyết trình Bảo vệ (HTML5)** | [`docs/SLIDE_THUYET_TRINH_BAO_VE.html`](./docs/SLIDE_THUYET_TRINH_BAO_VE.html) |

---

## TÍNH NĂNG CỐT LÕI CỦA HỆ THỐNG

1. **Thương mại Điện tử Toàn diện & PWA Responsive (Sáng / Tối):**
   - Danh mục Laptop, PC, Linh kiện, Hàng Thanh Lý (`Clearance`), Tìm kiếm Autocomplete, So sánh 2–3 sản phẩm, Danh sách Yêu thích (`Wishlist`), **Công cụ Tính Trả Góp 0% Lãi Suất**, Đánh giá xác thực (chặn trùng 1 lần/tài khoản/sản phẩm).
   - Giỏ hàng đa kho (Giao hàng GHTK/GHN/Viettel Post hoặc Nhận tại Kho BOPIS miễn phí), **Chọn nhanh Voucher 1-Click**, Thanh toán **VNPAY-QR (HMAC-SHA512)** & **MoMo (HMAC-SHA256)** & **COD**, Xuất Hóa đơn VAT điện tử, Tra cứu Bảo hành theo Serial & Hủy đơn hoàn kho tự động.
2. **Công cụ AI Build PC & 7 Quy tắc Kiểm tra Xung đột Phần cứng:**
   - Tự động bắt lỗi Socket CPU–Mainboard, chuẩn RAM DDR4/DDR5, kích thước Form Factor Case–Mainboard, chiều dài VGA, tản nhiệt, công suất nguồn PSU (`TDP + 150W`) & độ nghẽn cổ chai Bottleneck.
   - **AI Tự động Build PC theo ngân sách** kèm ước tính FPS game, xuất **Bảng báo giá A4 / PDF** và **Chatbot AI Tech Assistant 24/7**.
3. **Bản đồ Đa Kho Web GIS Leaflet & Giám sát Đội xe Container IoT (Bảo mật RBAC 403):**
   - Chỉ hiển thị và cho phép truy cập với vai trò có thẩm quyền (`ROLE_ADMIN`, `ROLE_WAREHOUSE_MANAGER`, `ROLE_LOGISTICS`); trả về `HTTP 403 Forbidden` đối với khách hàng.
   - Bản đồ số 3 lớp hiển thị 5 Kho Tổng (`WH-HN`, `WH-HP`, `WH-DN`, `WH-HCM`, `WH-CT`) và 4 tuyến Container IoT với hạn mức cảnh báo thực tế tùy chỉnh động (`> 45°C`, `> 80% RH`, `> 3.5G`, khóa cửa điện tử).
4. **Quản trị ERP Chuyên sâu, Nhập/Xuất File & Thể Hiện CSDL Song Song (Dual-DB):**
   - **Nhập / Xuất File hàng loạt (`.xlsx`, `.csv` UTF-8 BOM, `.json`)** cho Mặt hàng, Danh mục (`dbo.Categories`) và Cập nhật tồn kho 5 miền kèm bảng xem trước (Preview) và bảo toàn khóa ngoại `FK_Products_Categories`.
   - **Quản lý Số lượng Tồn kho 5 Miền**, **Khóa lạc quan `Version`**, **Đề xuất Nhập hàng Tự động (Smart Auto-PO 1-Click)**, **Sổ cái biến động (`dbo.Stock_Movements`)**, Quản lý Voucher CRUD, Quản lý Tài khoản & Phân quyền RBAC, Xuất Báo cáo Doanh thu Excel.
   - **Trình duyệt Thể hiện CSDL trực tiếp (Dual-DB Inspector):** kiểm chứng bất biến `SQLServer.dbo.Products.TotalStock = SUM(PostgreSQL.warehouse_inventory.quantity)` đạt 100%, xem cấu trúc bảng/dữ liệu sống và câu lệnh SQL sinh tương ứng.
5. **Ứng dụng Android Native (`TechStore-Android.apk`) & Kiến trúc Dual-Mode:**
   - Tự động nhận diện máy chủ **Java Spring Boot** (`:8080` / LAN) hoặc vận hành độc lập 24/7 ở chế độ **Cloud WebApp** (GitHub Pages / PWA Offline-Ready).

---

## HƯỚNG DẪN KHỞI CHẠY LOCAL (JAVA SPRING BOOT)

```bash
# Yêu cầu: Java 17+ và Maven 3.8+
mvn spring-boot:run
```
Mở trình duyệt tại: **http://localhost:8080**

### Tài khoản Demo (RBAC)
| Vai trò | Tài khoản | Mật khẩu |
| :--- | :--- | :--- |
| Khách hàng (`ROLE_CUSTOMER`) | `khachhang` | `123456` |
| Quản trị viên ERP (`ROLE_ADMIN`) | `admin` | `admin123` |
| Quản lý Kho Hà Nội (`ROLE_WAREHOUSE_MANAGER`) | `kho_hanoi` | `kho123` |
| Điều phối Logistics (`ROLE_LOGISTICS`) | `logistics_dn` | `logistics123` |

---

## CẤU TRÚC THƯ MỤC DỰ ÁN

```text
DACN/
├── 1250080079_NguyenLuKham_BaoCaoHoanChinh_DoAnChuyenNganh.pdf   # Báo cáo ĐACN hoàn chỉnh (PDF)
├── 1250080079_NguyenLuKham_BaoCaoHoanChinh_DoAnChuyenNganh.docx  # Báo cáo ĐACN hoàn chỉnh (Word)
├── HUONG_DAN_DEMO_TOAN_BO_CHUC_NANG.pdf                          # Hướng dẫn demo toàn bộ chức năng (PDF)
├── HUONG_DAN_DEMO_TOAN_BO_CHUC_NANG.md                           # Hướng dẫn demo (Markdown)
├── README.md                                                     # Tổng quan dự án
├── pom.xml / Dockerfile / docker-compose.yml                     # Cấu hình build & triển khai
├── src/                                                          # Mã nguồn Backend Spring Boot & Frontend PWA
├── database/                                                     # Script SQL Server + PostgreSQL/PostGIS Dual-DB
├── android-app/                                                  # Mã nguồn ứng dụng Android & TechStore-Android.apk
├── sample-import-files/                                          # 11 file mẫu (.xlsx / .csv / .json) để nhập dữ liệu
└── docs/                                                         # Tài liệu API, Quy tắc Build PC, Test Cases, Postman, Slide
```
