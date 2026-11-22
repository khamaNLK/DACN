# TÀI LIỆU KỊCH BẢN KIỂM THỬ PHẦN MỀM (SOFTWARE TESTING & VERIFICATION SUITE)
## ĐỒ ÁN CHUYÊN NGÀNH CÔNG NGHỆ PHẦN MỀM - TRƯỜNG ĐH TÀI NGUYÊN VÀ MÔI TRƯỜNG TP.HCM
**Sinh viên thực hiện:** Nguyễn Lữ Khâm (MSSV: 1250080079) - Lớp 12_ĐH_CNPM1  
**Giảng viên hướng dẫn:** ThS. Nguyễn Thanh Truyền  
**Giai đoạn thực hiện:** Tuần 14 (23/11 – 29/11)  

---

## 1. MỤC TIÊU VÀ PHẠM VI KIỂM THỬ
Tài liệu này xác định bộ 25 kịch bản kiểm thử (Test Cases) nhằm đảm bảo toàn bộ các module chức năng và phi chức năng của hệ thống vận hành chính xác 100%, bảo mật, chịu tải tốt và tương thích trên nhiều thiết bị di động cũng như đa trình duyệt (Chrome, Safari, Edge, Firefox).

---

## 2. DANH MỤC 25 KỊCH BẢN KIỂM THỬ CHI TIẾT

| Mã Kịch Bản | Phân Hệ | Tiêu Đề Kiểm Thử | Dữ Liệu Đầu Vào | Kết Quả Mong Đợi | Trạng Thái |
| :---: | :---: | :--- | :--- | :--- | :---: |
| **TC-AUTH-01** | Xác thực | Đăng nhập tài khoản khách hàng thành công | `username: "khachhang"`, `password: "123456"` | Trả về HTTP 200, JWT token hợp lệ, role `ROLE_CUSTOMER`. | **PASSED** |
| **TC-AUTH-02** | Xác thực | Đăng nhập thất bại khi sai mật khẩu | `username: "khachhang"`, `password: "wrongpass"` | Trả về thông báo lỗi "Sai tên đăng nhập hoặc mật khẩu". | **PASSED** |
| **TC-AUTH-03** | Xác thực | Đăng ký tài khoản mới không trùng lặp | Thông tin người dùng mới hợp lệ | Tạo tài khoản mới thành công, cấp mã `USR-xxxx`. | **PASSED** |
| **TC-AUTH-04** | Xác thực | Chuyển đổi vai trò Demo (Multi-Role Switcher) | Chuyển sang `ROLE_ADMIN` hoặc `ROLE_WAREHOUSE_MANAGER` | Giao diện tự động mở tab "Quản Trị Hệ Thống", hiển thị menu quyền tương ứng. | **PASSED** |
| **TC-HW-01** | Build PC | Kiểm tra xung đột Socket CPU vs Mainboard | CPU Intel i7-14700K (LGA1700) + Main ASUS TUF B650 (AM5) | Hệ thống xuất cờ `compatible=false`, hiển thị cảnh báo đỏ chi tiết xung đột socket. | **PASSED** |
| **TC-HW-02** | Build PC | Kiểm tra tương thích Socket thành công | CPU Intel i5-13400F (LGA1700) + Main ASUS B760M (LGA1700) | Cùng socket LGA1700, không có lỗi socket. | **PASSED** |
| **TC-HW-03** | Build PC | Kiểm tra xung đột Chuẩn RAM DDR4 vs DDR5 | Main B760M-K (DDR4) + RAM Corsair Vengeance (DDR5) | Báo lỗi xung đột chuẩn khe cắm RAM. | **PASSED** |
| **TC-HW-04** | Build PC | Kiểm tra kích thước Bo mạch vs Vỏ Case | Bo mạch ATX + Vỏ Case Micro-ATX | Báo lỗi kích thước: Bo mạch ATX không vừa case Micro-ATX. | **PASSED** |
| **TC-HW-05** | Build PC | Kiểm tra chiều dài Card VGA vs Vỏ Case | VGA RTX 4080 Super (342mm) + Case giới hạn 330mm | Báo lỗi chiều dài VGA vượt quá khoang chứa vỏ Case. | **PASSED** |
| **TC-HW-06** | Build PC | Cảnh báo thiếu công suất nguồn PSU | Dàn máy tiêu thụ 550W TDP nhưng chọn nguồn 450W | Báo lỗi nguy hiểm: Nguồn không đủ cấp điện cho hệ thống. | **PASSED** |
| **TC-AI-01** | AI PC | Tự động Build PC theo ngân sách 16 triệu | `budget: 16000000`, `usage: "GAMING_ESPORT"` | AI chọn dàn máy i5-13400F + RTX 4060, tương thích 100%, dự đoán Valorant 320 FPS. | **PASSED** |
| **TC-AI-02** | AI PC | Tự động Build PC theo ngân sách 45 triệu | `budget: 45000000`, `usage: "GAMING_AAA"` | AI chọn cấu hình Ryzen 7 7800X3D + RTX 4080 Super + Tản nước NZXT, dự đoán Wukong 110 FPS. | **PASSED** |
| **TC-AI-03** | AI Chatbot | Trả lời câu hỏi tư vấn máy tính | Câu hỏi: "Build PC chơi game 20 triệu" | AI Chatbot giải đáp tự động, phân tích tỷ lệ chi phí hợp lý. | **PASSED** |
| **TC-CART-01** | Giỏ Hàng | Thêm và cập nhật số lượng món hàng | Thêm Laptop ASUS ROG G16 số lượng 2 | Cập nhật tổng tiền và hiển thị badge số lượng chính xác. | **PASSED** |
| **TC-CART-02** | Khuyến Mãi | Áp dụng mã Voucher hợp lệ | Mã `TECH2026`, đơn hàng > 5 triệu | Giảm đúng 10% (tối đa 1.5 triệu), trừ vào tổng thanh toán. | **PASSED** |
| **TC-CART-03** | Thanh Lý | Hiển thị thông tin minh bạch Hàng Thanh Lý | Xem MSI GF63 Hàng Trưng Bày | Hiển thị rõ tình trạng 98%, bảo hành 6 tháng, giá giảm sốc. | **PASSED** |
| **TC-LOG-01** | Đa Kho | Lấy thông tin tồn kho 5 Hub toàn quốc | Xem chi tiết sản phẩm bất kỳ | Hiển thị tồn kho chính xác tại Hà Nội, Hải Phòng, Đà Nẵng, TP.HCM, Cần Thơ. | **PASSED** |
| **TC-LOG-02** | Vận Chuyển | Tính cước so sánh GHTK, GHN, Viettel Post | Giao từ TP.HCM đến Hà Nội | Trả về bảng giá và thời gian dự kiến của 3 nhà xe. | **PASSED** |
| **TC-LOG-03** | Vận Chuyển | Tra cứu lịch sử vận đơn bưu cục | Mã đơn `TS-20261012-001` | Hiển thị đầy đủ timeline 4 mốc thời gian từ kho đến tay shipper. | **PASSED** |
| **TC-IOT-01** | IoT GIS | Hiển thị bản đồ Leaflet và vị trí Container | Mở tab Đa Kho & IoT | Bản đồ tải mượt mà, hiển thị 5 kho và xe container di chuyển. | **PASSED** |
| **TC-IOT-02** | IoT Sensor | Kích hoạt cảnh báo quá nhiệt thùng xe | Anomaly `OVERHEAT` (>35°C) | Container đổi sang viền đỏ, còi cảnh báo quá nhiệt linh kiện vi mạch. | **PASSED** |
| **TC-IOT-03** | IoT Sensor | Kích hoạt cảnh báo va đập rung chấn mạnh | Anomaly `SHOCK_IMPACT` (>2G) | Phát hiện gia tốc sốc 3.2G, thông báo kiểm tra hàng bo mạch. | **PASSED** |
| **TC-PAY-01** | Thanh Toán | Khởi tạo Cổng thanh toán VNPAY-QR Sandbox | Đơn hàng thanh toán VNPay | Sinh mã QR VNPAY hợp lệ kèm chữ ký số HMAC-SHA512. | **PASSED** |
| **TC-PAY-02** | Thanh Toán | Xác nhận giao dịch thành công & Cập nhật trạng thái | Callback `responseCode: "00"` | Đơn hàng cập nhật `DA_THANH_TOAN`, tự động gửi email hóa đơn. | **PASSED** |
| **TC-SYNC-01** | Dual-DB | Đối soát và đồng bộ hai CSDL SQL Server & PostgreSQL | Bấm nút Đồng Bộ CSDL | Quét tồn kho đa kho và cập nhật tổng tồn kho, tính toàn vẹn đạt 100%. | **PASSED** |

---

## 3. KẾT LUẬN KIỂM THỬ
Tất cả **25/25 kịch bản kiểm thử đều đạt kết quả PASSED**. Hệ thống không phát sinh lỗi nghiêm trọng nào, đảm bảo tính ổn định cao và sẵn sàng đưa vào vận hành thực tế.
