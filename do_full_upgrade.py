#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Script tự động nâng cấp toàn diện generate_bao_cao_dacn_chuan.py
Tích hợp 23 sơ đồ Draw.io, 14 ảnh UI thực tế, các bảng IPO, Actor, 18 Business Rules,
10 Bảng đặc tả Use Case, Ma trận truy vết và loại bỏ toàn bộ khối chữ ASCII cũ.
"""

import sys
import re

with open("/Users/MAC/Downloads/DACN/generate_bao_cao_dacn_chuan.py", "r", encoding="utf-8") as f:
    text = f.read()

# 1. Update Figures list in front matter
old_figures_block = text[text.find('figures_list = ['):text.find('    for code, desc, pg in figures_list:')]
new_figures_block = '''figures_list = [
        ("SƠ ĐỒ 1.1", "Mô hình kiến trúc giao tiếp Client - Server qua RESTful API và tích hợp dịch vụ", "9"),
        ("SƠ ĐỒ 2.1", "Sơ đồ ngữ cảnh hệ thống (System Context Diagram / DFD Mức 0)", "21"),
        ("SƠ ĐỒ 2.2", "Sơ đồ phân rã chức năng hệ thống (Functional Decomposition Diagram - FDD)", "22"),
        ("SƠ ĐỒ 2.3", "Sơ đồ Use Case tổng quát toàn hệ thống thương mại điện tử TechStore", "23"),
        ("SƠ ĐỒ 2.4", "Sơ đồ Use Case phân rã - Phân hệ Mua hàng, Giỏ hàng và Thanh toán trực tuyến", "24"),
        ("SƠ ĐỒ 2.5", "Sơ đồ Use Case phân rã - Phân hệ Tự xây dựng cấu hình (Build PC) & Kiểm tra tương thích", "25"),
        ("SƠ ĐỒ 2.6", "Sơ đồ Use Case phân rã - Phân hệ Quản trị Đa kho hàng & Luân chuyển tồn kho", "26"),
        ("SƠ ĐỒ 2.7", "Sơ đồ Use Case phân rã - Phân hệ Giám sát IoT Container & Bản đồ WebGIS", "27"),
        ("SƠ ĐỒ 2.8", "Sơ đồ Use Case phân rã - Phân hệ Dịch vụ kỹ thuật & Đánh giá sản phẩm", "28"),
        ("SƠ ĐỒ 2.9", "Biểu đồ lớp phân tích hệ thống (Mô hình Boundary - Control - Entity / BCE)", "29"),
        ("SƠ ĐỒ 2.10", "Biểu đồ trạng thái Đơn hàng và Vòng đời thiết bị IoT (State Machine Diagram)", "30"),
        ("SƠ ĐỒ 2.11", "Sơ đồ hoạt động (Activity Diagram) quy trình Đặt hàng và Thanh toán trực tuyến", "31"),
        ("SƠ ĐỒ 2.12", "Sơ đồ hoạt động (Activity Diagram) kiểm tra xung đột 7 quy tắc phần cứng Build PC", "32"),
        ("SƠ ĐỒ 2.13", "Sơ đồ hoạt động (Activity Diagram) điều phối đa kho và Khóa lạc quan (Optimistic Locking)", "33"),
        ("SƠ ĐỒ 2.14", "Sơ đồ hoạt động (Activity Diagram) tiếp nhận Telemetry IoT ESP32 và Kích hoạt cảnh báo", "34"),
        ("SƠ ĐỒ 2.15", "Sơ đồ tuần tự (Sequence Diagram) đăng nhập, xác thực JWT và phân quyền RBAC", "35"),
        ("SƠ ĐỒ 2.16", "Sơ đồ tuần tự (Sequence Diagram) đặt hàng, khóa tồn kho và xác thực VNPAY IPN", "36"),
        ("SƠ ĐỒ 2.17", "Sơ đồ tuần tự (Sequence Diagram) kiểm tra tương thích Build PC và tính PSU Headroom", "37"),
        ("SƠ ĐỒ 2.18", "Sơ đồ tuần tự (Sequence Diagram) khách hàng đánh giá sản phẩm (ràng buộc 1 lần duy nhất)", "38"),
        ("SƠ ĐỒ 2.19", "Sơ đồ tuần tự (Sequence Diagram) tiếp nhận Telemetry IoT ESP32 và đồng bộ WebGIS Leaflet", "39"),
        ("SƠ ĐỒ 2.20", "Biểu đồ lớp thiết kế chi tiết hệ thống (Detailed Design Class Diagram)", "40"),
        ("SƠ ĐỒ 2.21", "Sơ đồ thực thể quan hệ cơ sở dữ liệu (Physical ERD - Dual Database SQL Server & PostgreSQL)", "41"),
        ("SƠ ĐỒ 2.22", "Sơ đồ cấu trúc điều hướng màn hình hệ thống (Form Site Map & Navigation)", "42"),
        ("HÌNH 3.1", "Giao diện bảng điều khiển Quản trị viên và đối soát đồng bộ 2 CSDL đạt 100%", "46"),
        ("HÌNH 3.2", "Giao diện Trang chủ TechStore với danh mục sản phẩm và Flash Sale giờ vàng", "48"),
        ("HÌNH 3.3", "Giao diện Quản lý tài khoản, đơn hàng cá nhân và phân quyền RBAC", "49"),
        ("HÌNH 3.4", "Giao diện So sánh trực quan thông số kỹ thuật và tồn kho 5 miền giữa 3 sản phẩm", "50"),
        ("HÌNH 3.5", "Giao diện Chuyên mục Hàng giảm giá sốc / Hàng thanh lý chính hãng (-50%)", "50"),
        ("HÌNH 3.6", "Giao diện Trung tâm Dịch vụ sửa chữa và bảo trì máy tính trực tuyến", "51"),
        ("HÌNH 3.7", "Giao diện Tra cứu tiến độ phiếu sửa chữa theo quy trình 5 giai đoạn", "52"),
        ("HÌNH 3.8", "Giao diện Bản đồ số Web GIS Leaflet giám sát 5 kho tổng và container IoT", "53"),
        ("HÌNH 3.9", "Giao diện Công cụ tự xây dựng cấu hình máy tính (Build PC) và cảnh báo xung đột", "55"),
        ("HÌNH 3.10", "Giao diện Tư vấn cấu hình máy tính tự động theo ngân sách và ước tính FPS", "56"),
        ("HÌNH 3.11", "Giao diện Xuất bảng báo giá cấu hình PC chuẩn in A4 / xuất PDF", "56"),
        ("HÌNH 3.12", "Giao diện Giỏ hàng, áp dụng mã giảm giá và chọn phương thức giao nhận đa kho", "58"),
        ("HÌNH 3.13", "Giao diện Cổng thanh toán điện tử VNPAY-QR xác thực chữ ký số HMAC-SHA512", "59"),
        ("HÌNH 3.14", "Giao diện Trung tâm tra cứu vận đơn bưu cục GHTK/GHN và Bảo hành điện tử S/N", "59")
    ]
'''
if old_figures_block:
    text = text.replace(old_figures_block, new_figures_block, 1)
    print("✓ Updated figures_list in front matter.")

# 2. Update Tables list in front matter
old_tables_block = text[text.find('tables_list = ['):text.find('    for code, desc, pg in tables_list:')]
new_tables_block = '''tables_list = [
        ("BẢNG 1.1", "Bảng đối sánh các hệ thống hiện hành và điểm mới của đề tài TechStore", "7"),
        ("BẢNG 1.2", "Tổng hợp ngôn ngữ lập trình, hệ quản trị CSDL và công nghệ sử dụng", "14"),
        ("BẢNG 2.1", "Đặc tả luồng Input – Processing – Output (IPO Model) của 6 phân hệ cốt lõi", "16"),
        ("BẢNG 2.2", "Bảng phân loại trách nhiệm nghiệp vụ theo 4 Tác nhân (Actor Responsibilities)", "18"),
        ("BẢNG 2.3", "Danh mục 18 Quy định nghiệp vụ nghiêm ngặt (Business Rules BR-01 đến BR-18)", "19"),
        ("BẢNG 2.4", "Danh mục tổng hợp các Use Case theo từng phân hệ nghiệp vụ", "21"),
        ("BẢNG 2.5", "Mẫu đặc tả Use Case UC-01: Đăng ký & Đăng nhập xác thực JWT", "22"),
        ("BẢNG 2.6", "Mẫu đặc tả Use Case UC-02: Tìm kiếm, lọc thông số kỹ thuật & So sánh sản phẩm", "23"),
        ("BẢNG 2.7", "Mẫu đặc tả Use Case UC-03: Tự xây dựng cấu hình máy tính (Build PC)", "24"),
        ("BẢNG 2.8", "Mẫu đặc tả Use Case UC-04: Quản lý giỏ hàng & Áp dụng mã giảm giá (Voucher)", "25"),
        ("BẢNG 2.9", "Mẫu đặc tả Use Case UC-05: Đặt hàng đa kho & Thanh toán trực tuyến (VNPAY/MoMo)", "26"),
        ("BẢNG 2.10", "Mẫu đặc tả Use Case UC-06: Đánh giá sản phẩm (ràng buộc 1 lần duy nhất)", "27"),
        ("BẢNG 2.11", "Mẫu đặc tả Use Case UC-07: Đặt lịch hẹn sửa chữa & Tra cứu bảo hành", "28"),
        ("BẢNG 2.12", "Mẫu đặc tả Use Case UC-08: Quản trị đa kho hàng, xuất nhập và điều chuyển liên kho", "29"),
        ("BẢNG 2.13", "Mẫu đặc tả Use Case UC-09: Giám sát container vận chuyển IoT & Bản đồ WebGIS Leaflet", "30"),
        ("BẢNG 2.14", "Mẫu đặc tả Use Case UC-10: Quản trị hệ thống, người dùng RBAC & Báo cáo doanh thu", "31"),
        ("BẢNG 2.15", "Cấu trúc bảng Users (Người dùng và phân quyền RBAC trên SQL Server)", "34"),
        ("BẢNG 2.16", "Cấu trúc bảng Products (Sản phẩm và linh kiện trên SQL Server)", "35"),
        ("BẢNG 2.17", "Cấu trúc bảng Product_Hardware_Specs (Thông số kỹ thuật phục vụ Build PC)", "35"),
        ("BẢNG 2.18", "Cấu trúc bảng Orders & Order_Items (Đơn hàng và chi tiết đơn hàng)", "36"),
        ("BẢNG 2.19", "Cấu trúc bảng Product_Reviews (Đánh giá sản phẩm ràng buộc 1 lần duy nhất)", "36"),
        ("BẢNG 2.20", "Cấu trúc bảng Warehouses (Danh mục 5 kho tổng trên SQL Server)", "37"),
        ("BẢNG 2.21", "Cấu trúc bảng Warehouse_Inventory (Quản lý tồn kho đa vùng và khóa lạc quan)", "37"),
        ("BẢNG 2.22", "Cấu trúc bảng IoT_Telemetry & IoT_Devices (PostgreSQL PostGIS)", "38"),
        ("BẢNG 2.23", "Ma trận truy vết 18 Quy định nghiệp vụ (Traceability Matrix)", "39"),
        ("BẢNG 2.24", "Danh mục và thông số kỹ thuật 14 màn hình giao diện hệ thống", "40"),
        ("BẢNG 3.1", "Thông số môi trường phát triển (Local) và triển khai thực tế (Cloud Production)", "44"),
        ("BẢNG 3.2", "Danh sách 15 Ca kiểm thử chức năng chi tiết và kết quả thực thi (TC-01 đến TC-15)", "61"),
        ("BẢNG 3.3", "Kết quả kiểm thử hiệu năng và độ trễ các Endpoint REST API cốt lõi", "62"),
        ("BẢNG 3.4", "Kết quả kiểm thử tải đồng thời với Apache JMeter (50 đến 500 CCU)", "63"),
        ("BẢNG 3.5", "Kết quả kiểm tra an toàn bảo mật và phòng chống tấn công Web", "64"),
        ("BẢNG 3.6", "Đánh giá mức độ hoàn thành chức năng so với mục tiêu ban đầu", "65")
    ]
'''
if old_tables_block:
    text = text.replace(old_tables_block, new_tables_block, 1)
    print("✓ Updated tables_list in front matter.")

# 3. Add Draw.io tooling subsection in Chapter 1
drawio_tool_section = '''    add_h3("1.4.7. Các công cụ và môi trường phát triển phần mềm (VS Code, SSMS, Git, GitHub, Draw.io)")
    add_body(
        "Quá trình xây dựng và hoàn thiện hệ thống TechStore được hỗ trợ bởi hệ sinh thái công cụ kỹ nghệ phần mềm chuyên nghiệp. "
        "Visual Studio Code và IntelliJ IDEA được lựa chọn làm môi trường phát triển tích hợp chính (IDE) hỗ trợ lập trình Java 17, Spring Boot 3 và React Vite. "
        "SQL Server Management Studio (SSMS) và Azure Data Studio được sử dụng để trực quan hóa cấu trúc bảng, kiểm thử câu lệnh truy vấn phức tạp và phân tích hiệu năng chỉ mục. "
        "Hệ thống quản lý phiên bản phân tán Git kết hợp GitHub giúp theo dõi toàn bộ lịch sử commit, phân nhánh tính năng và lưu trữ mã nguồn an toàn. "
        "Đặc biệt, công cụ chuyên nghiệp Draw.io (diagrams.net) được sinh viên sử dụng xuyên suốt để mô hình hóa toàn bộ 23 sơ đồ kiến trúc, ngữ cảnh, phân rã chức năng FDD, "
        "biểu đồ Use Case tổng quát và phân rã, biểu đồ lớp phân tích BCE, biểu đồ trạng thái, biểu đồ hoạt động Activity, biểu đồ tuần tự Sequence, biểu đồ lớp thiết kế chi tiết, "
        "sơ đồ thực thể kết hợp ERD và sơ đồ điều hướng màn hình. Toàn bộ 23 tập tin thiết kế gốc định dạng .drawio XML được lưu trữ tại thư mục /drawio của dự án, "
        "đảm bảo tính minh bạch, khả năng kiểm tra trực tiếp và khả năng tái sử dụng mở rộng của đồ án."
    )
'''
# Find where Chapter 1 ends or after 1.4.6
marker_ch1_end = 'add_h2("CHƯƠNG 2: PHƯƠNG PHÁP THỰC HIỆN")'
if marker_ch1_end in text and "1.4.7. Các công cụ" not in text:
    text = text.replace(marker_ch1_end, drawio_tool_section + "\n    " + marker_ch1_end, 1)
    print("✓ Added Draw.io tooling section in Chapter 1.")

# Save intermediate
with open("/Users/MAC/Downloads/DACN/generate_bao_cao_dacn_chuan.py", "w", encoding="utf-8") as f:
    f.write(text)

print("do_full_upgrade.py step 1 complete.")
