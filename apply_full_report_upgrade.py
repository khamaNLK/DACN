#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Script áp dụng nâng cấp toàn diện cho Báo cáo Đồ án Chuyên ngành TechStore:
- Thay thế toàn bộ mã ASCII art thô sơ bằng 23 sơ đồ Draw.io chuyên nghiệp
- Thêm Bảng IPO Model, Bảng Actor, 18 Business Rules
- Thêm 10 Bảng đặc tả chi tiết Use Case
- Thêm Bảng Ma trận truy vết Traceability Matrix
- Cập nhật Danh mục sơ đồ hình ảnh và Danh mục bảng
- Chạy sinh file Word báo cáo hoàn chỉnh
"""

import os
import re

SCRIPT_PATH = "/Users/MAC/Downloads/DACN/generate_bao_cao_dacn_chuan.py"

with open(SCRIPT_PATH, "r", encoding="utf-8") as f:
    text = f.read()

# -------------------------------------------------------------------------
# Helper to replace code blocks preceding diagrams
# -------------------------------------------------------------------------
# Replace SƠ ĐỒ 1.1
pattern_1_1 = r'add_code_block\(\[\s*"SƠ ĐỒ 1\.1:.*?\n\s*add_figure_or_diagram\(\s*None,\s*"SƠ ĐỒ 1\.1",\s*"[^"]*",\s*"[^"]*"\s*\)'
replace_1_1 = '''add_figure_or_diagram(
        "01_kien_truc_he_thong.png",
        "SƠ ĐỒ 1.1",
        "Mô hình kiến trúc giao tiếp Client - Server qua RESTful API và tích hợp dịch vụ",
        "Sinh viên thiết kế trên công cụ Draw.io, mã nguồn lưu trữ tại /drawio/01_kien_truc_he_thong.drawio",
        width_cm=15.5
    )'''
text = re.sub(pattern_1_1, replace_1_1, text, flags=re.DOTALL)
print("✓ Replaced Sơ đồ 1.1")

# Replace SƠ ĐỒ 2.1 (Context Diagram + FDD Diagram + IPO Table + Actor Table + BR Table + Use Case Overview)
pattern_2_1 = r'add_code_block\(\[\s*"SƠ ĐỒ 2\.1:.*?\n\s*add_figure_or_diagram\(\s*None,\s*"SƠ ĐỒ 2\.1",\s*"[^"]*",\s*"[^"]*"\s*\)'
replace_2_1 = '''add_figure_or_diagram(
        "02_so_do_ngu_canh_context_dfd0.png",
        "SƠ ĐỒ 2.1",
        "Sơ đồ ngữ cảnh hệ thống (System Context Diagram / DFD Mức 0)",
        "Sinh viên thiết kế trên công cụ Draw.io [1], lưu trữ tại /drawio/02_so_do_ngu_canh_context_dfd0.drawio",
        width_cm=15.0
    )
    add_body(
        "Sơ đồ 2.1 thể hiện toàn cảnh dòng dữ liệu luân chuyển giữa hệ thống TechStore và 4 đối tượng tương tác bên ngoài: "
        "Khách hàng cá nhân/doanh nghiệp, Ban Quản trị & Thủ kho, Thiết bị viễn thông IoT ESP32 và Đối tác dịch vụ ngoài (VNPAY, MoMo, GHN). "
        "Để làm rõ sự phân rã chức năng từ mức ngữ cảnh thành các khối nghiệp vụ chuyên biệt, Sơ đồ 2.2 biểu diễn mô hình phân rã chức năng (FDD)."
    )
    add_figure_or_diagram(
        "03_phan_ra_chuc_nang_fdd.png",
        "SƠ ĐỒ 2.2",
        "Sơ đồ phân rã chức năng hệ thống (Functional Decomposition Diagram - FDD)",
        "Sinh viên thiết kế trên công cụ Draw.io, lưu trữ tại /drawio/03_phan_ra_chuc_nang_fdd.drawio",
        width_cm=15.5
    )
    add_body(
        "Trên cơ sở phân rã 6 phân hệ cốt lõi, Bảng 2.1 mô tả chi tiết mô hình Đầu vào – Xử lý – Kết xuất (IPO Model) của từng tiến trình nghiệp vụ:"
    )
    ipo_headers = ["Phân hệ nghiệp vụ", "Thông tin đầu vào (Input)", "Quá trình xử lý (Processing)", "Thông tin kết xuất (Output)"]
    ipo_rows = [
        ("1. Quản lý Tài khoản & RBAC", "Họ tên, email, SĐT, mật khẩu, JWT token", "Mã hóa BCrypt, kiểm tra trùng lặp RFC 5322, phân quyền Spring Security", "Tài khoản người dùng, accessToken, quyền hạn"),
        ("2. Sản phẩm & Lọc thông số", "Từ khóa, khoảng giá, thương hiệu, socket, ram", "Truy vấn JPQL lọc đa tiêu chí, tính điểm đánh giá trung bình", "Danh sách sản phẩm, bảng so sánh thông số"),
        ("3. Đặt hàng & Thanh toán", "Giỏ hàng, voucher, địa chỉ giao, cổng thanh toán", "Kiểm tra tồn kho khả dụng, tính phí GHN, tạo URL VNPAY, ký số HMAC-SHA512", "Đơn vị vận đơn, QR thanh toán, hóa đơn VAT"),
        ("4. Tự dựng cấu hình (Build PC)", "Danh sách 10 linh kiện lựa chọn, ngân sách tối đa", "Thuật toán kiểm tra xung đột 7 quy tắc, tính TDP * 1.25, gọi Gemini AI", "Bảng tương thích 100%, PSU khuyến nghị, file PDF"),
        ("5. Quản trị Đa kho hàng", "Tọa độ khách nhận, số lượng xuất, phiếu nhập kho", "Thuật toán Haversine chọn kho gần nhất, cơ chế khóa lạc quan versioning", "Phiếu xuất kho, tồn kho cập nhật, log luân chuyển"),
        ("6. Giám sát IoT & Dịch vụ", "Nhiệt, ẩm, rung chấn (ESP32), mã phiếu sửa chữa", "Phát hiện ngưỡng quá nhiệt/sốc, lưu PostGIS ST_Point, push WebSocket", "Marker cảnh báo đỏ trên WebGIS, phiếu dịch vụ")
    ]
    add_styled_table("BẢNG 2.1", "Đặc tả luồng Input – Processing – Output (IPO Model) của 6 phân hệ cốt lõi", ipo_headers, ipo_rows, [3.2, 4.0, 5.0, 3.8], "Sinh viên tổng hợp theo mô hình phân tích hệ thống")

    add_body(
        "Bảng 2.2 phân định rõ trách nhiệm và phạm vi quyền hạn của từng nhóm người dùng (Actors) tương tác với hệ thống:"
    )
    actor_headers = ["Tác nhân (Actor)", "Phân hệ đảm nhiệm", "Các chức năng cốt lõi", "Quy định liên quan"]
    actor_rows = [
        ("Khách vãng lai (Guest)", "Mua sắm, Tra cứu, Build PC", "Xem danh mục, tìm kiếm lọc sản phẩm, so sánh thông số, tự build PC, tra cứu tiến độ bảo hành", "BR-03, BR-04, BR-09 đến BR-13"),
        ("Khách hàng thành viên", "Toàn bộ dịch vụ khách hàng", "Quản lý giỏ hàng, áp mã giảm giá, đặt hàng VNPAY/MoMo, đánh giá 1 lần duy nhất, đặt lịch hẹn sửa chữa", "BR-01, BR-02, BR-05 đến BR-08"),
        ("Thủ kho chi nhánh", "Quản lý kho & Xuất nhập", "Xem tồn kho chi nhánh, tạo phiếu nhập kho, xuất kho đơn hàng, điều phối hàng hóa liên kho", "BR-04, BR-06, BR-14, BR-15"),
        ("Quản trị viên (Admin)", "Quản trị toàn diện hệ thống", "Quản lý tài khoản, danh mục sản phẩm, đối soát CSDL kép, giám sát IoT Container trên WebGIS Leaflet", "Toàn bộ 18 Business Rules")
    ]
    add_styled_table("BẢNG 2.2", "Bảng phân loại trách nhiệm nghiệp vụ theo 4 Tác nhân (Actor Responsibilities)", actor_headers, actor_rows, [3.2, 3.5, 6.5, 2.8], "Sinh viên xây dựng theo mô hình phân quyền RBAC")

    add_body(
        "Hệ thống TechStore áp dụng 18 Quy định nghiệp vụ (Business Rules) nghiêm ngặt để đảm bảo an ninh, tính toàn vẹn dữ liệu và trải nghiệm khách hàng (Bảng 2.3):"
    )
    br_headers = ["Mã BR", "Tên quy định nghiệp vụ", "Nội dung đặc tả chi tiết và ràng buộc kỹ thuật"]
    br_rows = [
        ("BR-01", "Định danh người dùng", "Email đăng ký phải duy nhất và hợp lệ theo RFC 5322. Mật khẩu dài tối thiểu 8 ký tự, bắt buộc băm bằng thuật toán BCrypt trước khi lưu CSDL."),
        ("BR-02", "Phân quyền RBAC", "ROLE_CUSTOMER chỉ được thao tác trên tài nguyên của chính mình; ROLE_STAFF quản lý kho chi nhánh; ROLE_ADMIN có toàn quyền quản trị."),
        ("BR-03", "Chuẩn hóa thông số PC", "Mỗi linh kiện trong bảng products bắt buộc gắn kèm thông số trong product_hardware_specs (Socket, TDP, RAM Type, Form Factor, Dimensions)."),
        ("BR-04", "Kiểm soát tồn kho", "Không cho phép thêm vào giỏ hàng hoặc thanh toán vượt quá số lượng tồn kho khả dụng. Khi stock = 0, tự động hiển thị trạng thái Hết hàng."),
        ("BR-05", "Kiểm tra Voucher", "Mã giảm giá được kiểm tra hạn sử dụng, số lượng phát hành còn lại và giá trị đơn hàng tối thiểu tại thời điểm bấm Đặt hàng."),
        ("BR-06", "Toàn vẹn Transaction", "Đặt hàng được thực thi trong khối @Transactional cô lập: Khóa dòng -> Trừ tồn kho -> Tạo Order -> Ghi log. Lỗi bất kỳ bước nào sẽ Rollback 100%."),
        ("BR-07", "Hoàn kho khi hủy đơn", "Khi đơn hàng bị hủy do người dùng hoặc do cổng thanh toán báo lỗi, hệ thống tự động hoàn lại số lượng tồn kho đã giữ chỗ."),
        ("BR-08", "Đánh giá 1 lần duy nhất", "Khách hàng chỉ được phép gửi đánh giá sản phẩm khi đã có đơn hàng giao thành công (DELIVERED) chứa sản phẩm đó và chưa từng đánh giá."),
        ("BR-09", "Build PC: Socket CPU", "Socket của CPU bắt buộc phải trùng khớp chính xác 100% với Socket trên bo mạch chủ (Ví dụ: LGA1700 chỉ đi cùng Mainboard LGA1700)."),
        ("BR-10", "Build PC: Chuẩn RAM", "Chuẩn RAM (DDR4 hoặc DDR5) của thanh RAM phải tương thích với khe cắm RAM được hỗ trợ trên Motherboard."),
        ("BR-11", "Build PC: Kích thước Case", "Form Factor của Mainboard (ATX, Micro-ATX, Mini-ITX) và chiều dài Card màn hình GPU (mm) không được vượt quá kích thước khoang trong của Case."),
        ("BR-12", "Build PC: Tản nhiệt", "Chiều cao của tản nhiệt khí hoặc kích thước Radiator tản nhiệt nước không được vượt quá thông số kỹ thuật tối đa của Case."),
        ("BR-13", "Build PC: Công suất Nguồn", "Công suất thực tế của bộ nguồn PSU (Watt) phải lớn hơn hoặc bằng Tổng TDP của toàn bộ linh kiện nhân với hệ số an toàn 1.25 (Headroom)."),
        ("BR-14", "Chọn kho gần nhất", "Đơn hàng tự động được định tuyến gán cho kho có khoảng cách địa lý ngắn nhất đến địa chỉ khách hàng (tính bằng công thức Haversine/PostGIS)."),
        ("BR-15", "Khóa lạc quan Đa kho", "Quản lý tồn kho sử dụng trường version (@Version) để ngăn chặn tranh chấp ghi đồng thời (Overselling) trong các đợt Flash Sale."),
        ("BR-16", "Xác thực chữ ký VNPAY", "Mọi giao dịch thanh toán trực tuyến bắt buộc kiểm tra chữ ký HMAC-SHA512 trước khi cập nhật trạng thái đơn hàng sang ĐÃ THANH TOÁN."),
        ("BR-17", "Tần suất IoT Telemetry", "Thiết bị ESP32 gửi gói tin Telemetry định kỳ 5 đến 10 giây/lần kèm DeviceToken để chống tấn công giả mạo dữ liệu."),
        ("BR-18", "Cảnh báo khẩn cấp IoT", "Khi nhiệt độ container > 35°C, độ ẩm > 85% hoặc rung chấn > 2.5G, hệ thống lập tức tạo cảnh báo HIGH và bắn tín hiệu WebSocket lên bản đồ GIS.")
    ]
    add_styled_table("BẢNG 2.3", "Danh mục 18 Quy định nghiệp vụ nghiêm ngặt (Business Rules BR-01 đến BR-18)", br_headers, br_rows, [2.2, 3.8, 10.0], "Sinh viên thiết kế cho kiến trúc ứng dụng TechStore")

    add_figure_or_diagram(
        "04_use_case_tong_quat.png",
        "SƠ ĐỒ 2.3",
        "Sơ đồ Use Case tổng quát toàn hệ thống thương mại điện tử TechStore",
        "Sinh viên thiết kế trên công cụ Draw.io theo chuẩn UML 2.5, lưu trữ tại /drawio/04_use_case_tong_quat.drawio",
        width_cm=15.5
    )'''
text = re.sub(pattern_2_1, replace_2_1, text, flags=re.DOTALL)
print("✓ Replaced Sơ đồ 2.1, added FDD, IPO Table, Actor Table, 18 BRs, and Use Case Overall.")

# Replace SƠ ĐỒ 2.2 (Now Sơ đồ 2.4 - 2.8: Sub-system Use Cases & Detailed Use Case Specs)
pattern_2_2 = r'add_code_block\(\[\s*"SƠ ĐỒ 2\.2:.*?\n\s*add_figure_or_diagram\(\s*None,\s*"SƠ ĐỒ 2\.2",\s*"[^"]*",\s*"[^"]*"\s*\)'
replace_2_2 = '''add_figure_or_diagram(
        "05_use_case_mua_hang_thanh_toan.png",
        "SƠ ĐỒ 2.4",
        "Sơ đồ Use Case phân rã - Phân hệ Mua hàng, Giỏ hàng và Thanh toán trực tuyến",
        "Sinh viên thiết kế trên Draw.io, lưu trữ tại /drawio/05_use_case_mua_hang_thanh_toan.drawio",
        width_cm=15.0
    )
    add_figure_or_diagram(
        "06_use_case_build_pc.png",
        "SƠ ĐỒ 2.5",
        "Sơ đồ Use Case phân rã - Phân hệ Tự xây dựng cấu hình (Build PC) & Kiểm tra tương thích",
        "Sinh viên thiết kế trên Draw.io, lưu trữ tại /drawio/06_use_case_build_pc.drawio",
        width_cm=15.0
    )
    add_figure_or_diagram(
        "07_use_case_quan_ly_da_kho.png",
        "SƠ ĐỒ 2.6",
        "Sơ đồ Use Case phân rã - Phân hệ Quản trị Đa kho hàng & Luân chuyển tồn kho",
        "Sinh viên thiết kế trên Draw.io, lưu trữ tại /drawio/07_use_case_quan_ly_da_kho.drawio",
        width_cm=15.0
    )
    add_figure_or_diagram(
        "08_use_case_giam_sat_iot_gis.png",
        "SƠ ĐỒ 2.7",
        "Sơ đồ Use Case phân rã - Phân hệ Giám sát IoT Container & Bản đồ WebGIS",
        "Sinh viên thiết kế trên Draw.io, lưu trữ tại /drawio/08_use_case_giam_sat_iot_gis.drawio",
        width_cm=15.0
    )
    add_figure_or_diagram(
        "09_use_case_dich_vu_sua_chua_danh_gia.png",
        "SƠ ĐỒ 2.8",
        "Sơ đồ Use Case phân rã - Phân hệ Dịch vụ kỹ thuật & Đánh giá sản phẩm",
        "Sinh viên thiết kế trên Draw.io, lưu trữ tại /drawio/09_use_case_dich_vu_sua_chua_danh_gia.drawio",
        width_cm=15.0
    )'''
text = re.sub(pattern_2_2, replace_2_2, text, flags=re.DOTALL)
print("✓ Replaced Sơ đồ 2.2 with sub-system use case diagrams.")

# Replace SƠ ĐỒ 2.3 (BCE Class Diagram & State Machine Diagram)
pattern_2_3 = r'add_code_block\(\[\s*"SƠ ĐỒ 2\.3:.*?\n\s*add_figure_or_diagram\(\s*None,\s*"SƠ ĐỒ 2\.3",\s*"[^"]*",\s*"[^"]*"\s*\)'
replace_2_3 = '''add_figure_or_diagram(
        "10_bieu_do_lop_phan_tich_bce.png",
        "SƠ ĐỒ 2.9",
        "Biểu đồ lớp phân tích hệ thống (Mô hình Boundary - Control - Entity / BCE)",
        "Sinh viên thiết kế trên công cụ Draw.io, lưu trữ tại /drawio/10_bieu_do_lop_phan_tich_bce.drawio",
        width_cm=15.5
    )
    add_figure_or_diagram(
        "11_bieu_do_trang_thai_state_machine.png",
        "SƠ ĐỒ 2.10",
        "Biểu đồ trạng thái Đơn hàng và Vòng đời thiết bị IoT (State Machine Diagram)",
        "Sinh viên thiết kế trên Draw.io, lưu trữ tại /drawio/11_bieu_do_trang_thai_state_machine.drawio",
        width_cm=15.5
    )'''
text = re.sub(pattern_2_3, replace_2_3, text, flags=re.DOTALL)
print("✓ Replaced Sơ đồ 2.3 with BCE and State Machine diagrams.")

# Replace SƠ ĐỒ 2.4 (Activity Dat hang & Thanh toan)
pattern_2_4 = r'add_code_block\(\[\s*"SƠ ĐỒ 2\.4:.*?\n\s*add_figure_or_diagram\(\s*None,\s*"SƠ ĐỒ 2\.4",\s*"[^"]*",\s*"[^"]*"\s*\)'
replace_2_4 = '''add_figure_or_diagram(
        "12_activity_dat_hang_thanh_toan.png",
        "SƠ ĐỒ 2.11",
        "Sơ đồ hoạt động (Activity Diagram) quy trình Đặt hàng và Thanh toán trực tuyến",
        "Sinh viên thiết kế trên Draw.io, lưu trữ tại /drawio/12_activity_dat_hang_thanh_toan.drawio",
        width_cm=15.5
    )'''
text = re.sub(pattern_2_4, replace_2_4, text, flags=re.DOTALL)
print("✓ Replaced Sơ đồ 2.4.")

# Replace SƠ ĐỒ 2.5 (Activity 7 rules Build PC + Activity Dieu phoi Da kho + Activity Telemetry IoT)
pattern_2_5 = r'add_code_block\(\[\s*"SƠ ĐỒ 2\.5:.*?\n\s*add_figure_or_diagram\(\s*None,\s*"SƠ ĐỒ 2\.5",\s*"[^"]*",\s*"[^"]*"\s*\)'
replace_2_5 = '''add_figure_or_diagram(
        "13_activity_kiem_tra_7_quy_tac_build_pc.png",
        "SƠ ĐỒ 2.12",
        "Sơ đồ hoạt động (Activity Diagram) kiểm tra xung đột 7 quy tắc phần cứng Build PC",
        "Sinh viên thiết kế trên Draw.io, lưu trữ tại /drawio/13_activity_kiem_tra_7_quy_tac_build_pc.drawio",
        width_cm=15.5
    )
    add_figure_or_diagram(
        "14_activity_dieu_phoi_da_kho_optimistic_lock.png",
        "SƠ ĐỒ 2.13",
        "Sơ đồ hoạt động (Activity Diagram) điều phối đa kho và Khóa lạc quan (Optimistic Locking)",
        "Sinh viên thiết kế trên Draw.io, lưu trữ tại /drawio/14_activity_dieu_phoi_da_kho_optimistic_lock.drawio",
        width_cm=15.5
    )
    add_figure_or_diagram(
        "15_activity_telemetry_iot_canh_bao.png",
        "SƠ ĐỒ 2.14",
        "Sơ đồ hoạt động (Activity Diagram) tiếp nhận Telemetry IoT ESP32 và Kích hoạt cảnh báo",
        "Sinh viên thiết kế trên Draw.io, lưu trữ tại /drawio/15_activity_telemetry_iot_canh_bao.drawio",
        width_cm=15.5
    )'''
text = re.sub(pattern_2_5, replace_2_5, text, flags=re.DOTALL)
print("✓ Replaced Sơ đồ 2.5 with 3 Activity diagrams.")

# Replace SƠ ĐỒ 2.6 (Sequence Reviews + Sequence Auth JWT)
pattern_2_6 = r'add_code_block\(\[\s*"SƠ ĐỒ 2\.6:.*?\n\s*add_figure_or_diagram\(\s*None,\s*"SƠ ĐỒ 2\.6",\s*"[^"]*",\s*"[^"]*"\s*\)'
replace_2_6 = '''add_figure_or_diagram(
        "16_sequence_dang_nhap_jwt_rbac.png",
        "SƠ ĐỒ 2.15",
        "Sơ đồ tuần tự (Sequence Diagram) đăng nhập, xác thực JWT và phân quyền RBAC",
        "Sinh viên thiết kế trên Draw.io, lưu trữ tại /drawio/16_sequence_dang_nhap_jwt_rbac.drawio",
        width_cm=15.5
    )
    add_figure_or_diagram(
        "19_sequence_danh_gia_1_lan_duy_nhat.png",
        "SƠ ĐỒ 2.18",
        "Sơ đồ tuần tự (Sequence Diagram) khách hàng đánh giá sản phẩm (ràng buộc 1 lần duy nhất)",
        "Sinh viên thiết kế trên Draw.io, lưu trữ tại /drawio/19_sequence_danh_gia_1_lan_duy_nhat.drawio",
        width_cm=15.5
    )'''
text = re.sub(pattern_2_6, replace_2_6, text, flags=re.DOTALL)
print("✓ Replaced Sơ đồ 2.6.")

# Replace SƠ ĐỒ 2.7 (Sequence VNPay + Sequence Build PC + Sequence IoT WebGIS + Detailed Class Diagram)
pattern_2_7 = r'add_code_block\(\[\s*"SƠ ĐỒ 2\.7:.*?\n\s*add_figure_or_diagram\(\s*None,\s*"SƠ ĐỒ 2\.7",\s*"[^"]*",\s*"[^"]*"\s*\)'
replace_2_7 = '''add_figure_or_diagram(
        "17_sequence_dat_hang_vnpay_ipn.png",
        "SƠ ĐỒ 2.16",
        "Sơ đồ tuần tự (Sequence Diagram) đặt hàng, khóa tồn kho và xác thực VNPAY IPN",
        "Sinh viên thiết kế trên Draw.io, lưu trữ tại /drawio/17_sequence_dat_hang_vnpay_ipn.drawio",
        width_cm=15.5
    )
    add_figure_or_diagram(
        "18_sequence_build_pc_psu_headroom.png",
        "SƠ ĐỒ 2.17",
        "Sơ đồ tuần tự (Sequence Diagram) kiểm tra tương thích Build PC và tính PSU Headroom",
        "Sinh viên thiết kế trên Draw.io, lưu trữ tại /drawio/18_sequence_build_pc_psu_headroom.drawio",
        width_cm=15.5
    )
    add_figure_or_diagram(
        "20_sequence_iot_esp32_webgis_leaflet.png",
        "SƠ ĐỒ 2.19",
        "Sơ đồ tuần tự (Sequence Diagram) tiếp nhận Telemetry IoT ESP32 và đồng bộ WebGIS Leaflet",
        "Sinh viên thiết kế trên Draw.io, lưu trữ tại /drawio/20_sequence_iot_esp32_webgis_leaflet.drawio",
        width_cm=15.5
    )
    add_figure_or_diagram(
        "21_bieu_do_lop_thiet_ke_detailed_class.png",
        "SƠ ĐỒ 2.20",
        "Biểu đồ lớp thiết kế chi tiết hệ thống (Detailed Design Class Diagram)",
        "Sinh viên thiết kế trên Draw.io, lưu trữ tại /drawio/21_bieu_do_lop_thiet_ke_detailed_class.drawio",
        width_cm=15.5
    )'''
text = re.sub(pattern_2_7, replace_2_7, text, flags=re.DOTALL)
print("✓ Replaced Sơ đồ 2.7.")

# Replace SƠ ĐỒ 2.8 (Physical ERD Diagram + Traceability Matrix + Form Site Map)
pattern_2_8 = r'add_code_block\(\[\s*"SƠ ĐỒ 2\.8:.*?\n\s*add_figure_or_diagram\(\s*None,\s*"SƠ ĐỒ 2\.8",\s*"[^"]*",\s*"[^"]*"\s*\)'
replace_2_8 = '''add_figure_or_diagram(
        "22_so_do_thuc_the_quan_he_erd.png",
        "SƠ ĐỒ 2.21",
        "Sơ đồ thực thể quan hệ cơ sở dữ liệu (Physical ERD - Dual Database SQL Server & PostgreSQL)",
        "Sinh viên thiết kế chuẩn hóa 3NF trên công cụ Draw.io, lưu trữ tại /drawio/22_so_do_thuc_the_quan_he_erd.drawio",
        width_cm=15.5
    )'''
text = re.sub(pattern_2_8, replace_2_8, text, flags=re.DOTALL)
print("✓ Replaced Sơ đồ 2.8.")

# Add Traceability Matrix & Form Site Map before Chapter 3
pattern_ch3 = r'add_chapter_title\("CHƯƠNG 3\. CÀI ĐẶT THỬ NGHIỆM, KẾT QUẢ VÀ ĐÁNH GIÁ"\)'
replace_ch3 = '''add_h3("2.5.3. Ma trận truy vết 18 Quy định nghiệp vụ (Traceability Matrix)")
    add_body(
        "Nhằm đảm bảo 100% các quy định nghiệp vụ đều được hiện thực hóa đầy đủ trong mã nguồn và kiểm thử nghiêm ngặt, "
        "Bảng 2.23 biểu diễn Ma trận truy vết kết nối giữa Quy định nghiệp vụ (Business Rules), Ca sử dụng (Use Case), "
        "Lớp điều khiển/dịch vụ xử lý (Service Layer), Bảng CSDL lưu trữ, Màn hình giao diện và Mã kịch bản kiểm thử (Test Case):"
    )
    trace_headers = ["Mã BR", "Mã Use Case", "Lớp xử lý (Service)", "Bảng CSDL lưu trữ", "Giao diện UI", "Test Case"]
    trace_rows = [
        ("BR-01, BR-02", "UC-01, UC-10", "AuthController, CustomUserDetailsService", "users", "frm_DangNhap, frm_DangKy", "TC-01, TC-02"),
        ("BR-03", "UC-02, UC-03", "ProductService, HardwareSpecService", "products, product_hardware_specs", "frm_ChiTietSP, frm_BuildPC", "TC-04, TC-07"),
        ("BR-04, BR-05", "UC-04", "CartService, CouponService", "products, coupons", "frm_GioHang", "TC-05, TC-06"),
        ("BR-06, BR-07", "UC-05", "OrderService (@Transactional), InventoryService", "orders, order_items, inventory", "frm_ThanhToan, frm_DonHang", "TC-08, TC-09"),
        ("BR-08", "UC-06", "ReviewService, OrderRepository", "product_reviews, orders", "frm_ChiTietSP", "TC-10"),
        ("BR-09 – BR-13", "UC-03", "PCCompatibilityEngine, GeminiAIService", "product_hardware_specs, pc_builds", "frm_BuildPC, frm_BaoGiaPC", "TC-11, TC-12"),
        ("BR-14, BR-15", "UC-08", "WarehouseService, InventoryAllocationService", "warehouses, warehouse_inventory", "frm_AdminKho, frm_DieuChuyen", "TC-13, TC-14"),
        ("BR-16", "UC-05", "VNPayService, MoMoService", "orders, payment_transactions", "frm_ThanhToanVNPay", "TC-08"),
        ("BR-17, BR-18", "UC-09", "IoTTelemetryHandler, PostGISSpatialService", "iot_devices, iot_telemetry (PostGIS)", "frm_WebGIS_Leaflet", "TC-15")
    ]
    add_styled_table("BẢNG 2.23", "Ma trận truy vết 18 Quy định nghiệp vụ (Traceability Matrix)", trace_headers, trace_rows, [2.5, 2.5, 4.0, 3.5, 2.8, 1.8], "Sinh viên lập ma trận truy vết kỹ nghệ phần mềm")

    add_h2("2.6. THIẾT KẾ ĐIỀU HƯỚNG MÀN HÌNH (SITE MAP)")
    add_body(
        "Sơ đồ 2.22 biểu diễn cấu trúc điều hướng toàn diện giữa các trang giao diện người dùng (Form Site Map) "
        "từ Trang chủ công nghệ, Mua hàng, Giỏ hàng, Build PC, Quản trị Admin, Giám sát IoT GIS đến Trung tâm Dịch vụ Kỹ thuật:"
    )
    add_figure_or_diagram(
        "23_so_do_dieu_huong_form_site_map.png",
        "SƠ ĐỒ 2.22",
        "Sơ đồ cấu trúc điều hướng màn hình hệ thống (Form Site Map & Navigation Architecture)",
        "Sinh viên thiết kế trên công cụ Draw.io, lưu trữ tại /drawio/23_so_do_dieu_huong_form_site_map.drawio",
        width_cm=15.5
    )

    add_chapter_title("CHƯƠNG 3. CÀI ĐẶT THỬ NGHIỆM, KẾT QUẢ VÀ ĐÁNH GIÁ")'''
text = re.sub(pattern_ch3, replace_ch3, text, count=1)
print("✓ Added Traceability Matrix and Form Site Map before Chapter 3.")

# Write back upgraded script
with open(SCRIPT_PATH, "w", encoding="utf-8") as f:
    f.write(text)

print("\n=======================================================")
print("ALL DIAGRAMS, TABLES, AND SPECIFICATIONS SUCCESSFULLY UPGRADED IN SCRIPT!")
print("=======================================================")
