# THUẬT TOÁN KIỂM TRA TƯƠNG THÍCH VÀ CẢNH BÁO XUNG ĐỘT PHẦN CỨNG (PC BUILDER)
## DỰ ÁN: HỆ THỐNG BÁN LAPTOP & LINH KIỆN ĐIỆN TỬ TECHSTORE
**Sinh viên thực hiện:** Nguyễn Lữ Khâm (MSSV: 1250080079) - Lớp 12_ĐH_CNPM1  
**Giảng viên hướng dẫn:** ThS. Nguyễn Thanh Truyền  

---

## 1. MỤC TIÊU CỦA THUẬT TOÁN
Công cụ tự xây dựng cấu hình máy tính (PC Builder) cho phép khách hàng tự chọn 8 linh kiện chính:
1. Vi Xử Lý (CPU)
2. Bo Mạch Chủ (Mainboard)
3. Bộ Nhớ RAM
4. Card Đồ Họa (VGA / GPU)
5. Ổ Cứng (SSD / NVMe)
6. Bộ Nguồn Máy Tính (PSU)
7. Vỏ Máy Tính (Case)
8. Tản Nhiệt CPU (Cooler)

Thuật toán tự động quét ma trận tương thích sau mỗi lượt người dùng thêm/đổi linh kiện và phát hiện các xung đột phần cứng trước khi khách hàng tiến hành thanh toán.

---

## 2. MA TRẬN VÀ QUY TẮC KIỂM TRA (RULES)

### Quy tắc 1: Khớp Socket giữa CPU và Bo Mạch Chủ
- **Điều kiện kiểm tra:** `cpu.socket.equalsIgnoreCase(mainboard.socket)`
- **Các chuẩn Socket phổ biến:**
  - Intel LGA1700: Dành cho CPU Intel Gen 12, 13, 14 và Mainboard Intel B760, Z790, H610.
  - AMD AM5: Dành cho CPU AMD Ryzen 7000/8000 series và Mainboard B650, X670.
  - AMD AM4: Dành cho CPU AMD Ryzen 3000/5000 series và Mainboard B550, A520.
- **Xử lý vi phạm:** Nếu Socket không khớp, hệ thống gắn cờ `compatible = false` và xuất thông báo lỗi màu đỏ giải thích chi tiết hai chuẩn socket đang bị xung đột.

### Quy tắc 2: Khớp thế hệ RAM giữa Bo Mạch Chủ và Thanh RAM
- **Điều kiện kiểm tra:** `mainboard.ramType.equalsIgnoreCase(ram.ramType)`
- **Các chuẩn RAM:** DDR4 vs DDR5 (chân cắm vật lý và vị trí rãnh khuyết notch hoàn toàn khác nhau, không thể cắm nhầm).
- **Xử lý vi phạm:** Báo lỗi xung đột chuẩn khe cắm RAM.

### Quy tắc 3: Khớp Kích Thước Bo Mạch Chủ và Vỏ Thùng Máy (Form Factor)
- **Chuẩn kích thước bo mạch:** ATX (305 x 244 mm) > Micro-ATX (244 x 244 mm) > Mini-ITX (170 x 170 mm).
- **Quy tắc:**
  - Vỏ Case chuẩn ATX có thể lắp được bo mạch ATX, Micro-ATX và Mini-ITX.
  - Vỏ Case chuẩn Micro-ATX **không thể** lắp vừa bo mạch ATX cỡ lớn.
- **Điều kiện vi phạm:** `mainboard.formFactor == "ATX" && case.formFactor == "Micro-ATX"`.

### Quy tắc 4: Chiều dài Card Đồ Họa và Khoang Lắp Đặt Vỏ Case (VGA Clearance)
- **Điều kiện vi phạm:** `gpu.vgaLengthMm > case.caseMaxVgaLengthMm`.
- **Ví dụ thực tế:** Card RTX 4080 Super dài 342 mm không thể lắp vào thùng máy giới hạn 330 mm vì sẽ bị cấn quạt mặt trước hoặc khung lồng ổ đĩa.

### Quy tắc 5: Tính Toán Công Suất Tiêu Thụ Điện (TDP) và An Toàn Nguồn PSU
Công thức tính tổng điện năng tiêu thụ ước tính ở mức tải đỉnh (Peak Load):
$$\text{TDP}_{\text{Tổng}} = \text{TDP}_{\text{CPU}} + \text{TDP}_{\text{GPU}} + \text{TDP}_{\text{SSD}} + (\text{Số thanh RAM} \times 15\text{W}) + 50\text{W (Mainboard + Quạt RGB + Bơm nước)}$$

Mức công suất nguồn PSU khuyến nghị an toàn (có dự phòng 25% Headroom):
$$\text{PSU}_{\text{Khuyến Nghị}} = \text{TDP}_{\text{Tổng}} + 150\text{W}$$

- **Mức Lỗi Nguy Hiểm (Error):** Khi `selectedPsu.psuWattage < TDP_Tong` $\rightarrow$ Cảnh báo sập nguồn, quá tải, nguy cơ cháy nổ.
- **Mức Cảnh Báo (Warning):** Khi `TDP_Tong <= selectedPsu.psuWattage < PSU_KhuyenNghi` $\rightarrow$ Nhắc nhở người dùng nên nâng cấp nguồn để kéo dài tuổi thọ linh kiện.

---

## 3. THUẬT TOÁN AI TƯ VẤN CẤU HÌNH TỰ ĐỘNG THEO NGÂN SÁCH

Khi người dùng nhập ngân sách $B$ (Ví dụ: 25.000.000đ) và mục đích sử dụng, AI áp dụng trọng số phân bổ tối ưu:

| Mục Đích Sử Dụng | Trọng Số GPU | Trọng Số CPU | Trọng Số RAM & SSD | Trọng Số Main & Nguồn & Case |
| :--- | :---: | :---: | :---: | :---: |
| **Gaming AAA / 2K** | 42% | 23% | 15% | 20% |
| **Gaming Esports** | 35% | 30% | 15% | 20% |
| **Đồ Họa & Render 3D** | 30% | 30% | 22% (Ưu tiên RAM 32GB+) | 18% |
| **Văn Phòng / Học Tập** | 0% (iGPU) | 40% | 30% | 30% |

Sau khi chọn lọc linh kiện theo tỷ lệ ngân sách, AI tự động chuyển bộ linh kiện qua hàm `checkCompatibility()` để đảm bảo đạt 100% độ tương thích trước khi trả về giao diện người dùng.
