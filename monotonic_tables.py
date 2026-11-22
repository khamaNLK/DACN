#!/usr/bin/env python3
# -*- coding: utf-8 -*-
import re

with open("/Users/MAC/Downloads/DACN/generate_bao_cao_dacn_chuan.py", "r", encoding="utf-8") as f:
    text = f.read()

# Fix order:
# In section 2.1:
# BẢNG 2.3: IPO Model
# BẢNG 2.4: Actor Responsibilities
# BẢNG 2.5: 18 Business Rules
# BẢNG 2.6: Use Case Overall table
# In section 2.3.2:
# BẢNG 2.7: Đặc tả luồng xử lý Backend của 4 tiến trình
# In section 2.4.1:
# BẢNG 2.8: UC01
# BẢNG 2.9: UC02
# BẢNG 2.10: UC03
# BẢNG 2.11: UC04
# BẢNG 2.12: UC05

# Let's replace the currently mis-numbered:
text = text.replace('add_styled_table("BẢNG 2.5", "Bảng phân loại trách nhiệm', 'add_styled_table("BẢNG 2.4", "Bảng phân loại trách nhiệm')
text = text.replace('add_styled_table("BẢNG 2.6", "Danh mục 18 Quy định nghiệp vụ', 'add_styled_table("BẢNG 2.5", "Danh mục 18 Quy định nghiệp vụ')
text = text.replace('add_styled_table(\n        "BẢNG 2.7",\n        "Danh mục tổng hợp các Use Case', 'add_styled_table(\n        "BẢNG 2.6",\n        "Danh mục tổng hợp các Use Case')
text = text.replace('add_styled_table(\n        "BẢNG 2.4",\n        "Đặc tả luồng xử lý Backend', 'add_styled_table(\n        "BẢNG 2.7",\n        "Đặc tả luồng xử lý Backend')

# Also update front matter tables_list to match exactly
old_tables_block = text[text.find('tables_list = ['):text.find('    for code, desc, pg in tables_list:')]
new_tables_block = '''tables_list = [
        ("BẢNG 1.1", "Bảng đối sánh các hệ thống hiện hành và điểm mới của đề tài TechStore", "7"),
        ("BẢNG 1.2", "Tổng hợp ngôn ngữ lập trình, hệ quản trị CSDL và công nghệ sử dụng", "14"),
        ("BẢNG 2.1", "Danh sách các yêu cầu chức năng của hệ thống TechStore", "16"),
        ("BẢNG 2.2", "Danh sách các tác nhân (Actors) tương tác với hệ thống", "18"),
        ("BẢNG 2.3", "Đặc tả luồng Input – Processing – Output (IPO Model) của 6 phân hệ cốt lõi", "19"),
        ("BẢNG 2.4", "Bảng phân loại trách nhiệm nghiệp vụ theo 4 Tác nhân (Actor Responsibilities)", "20"),
        ("BẢNG 2.5", "Danh mục 18 Quy định nghiệp vụ nghiêm ngặt (Business Rules BR-01 đến BR-18)", "21"),
        ("BẢNG 2.6", "Danh mục tổng hợp các Use Case theo từng phân hệ nghiệp vụ", "22"),
        ("BẢNG 2.7", "Đặc tả luồng xử lý Backend của 4 tiến trình nghiệp vụ cốt lõi", "23"),
        ("BẢNG 2.8", "Mẫu đặc tả Use Case UC01: Đăng nhập, xác thực OAuth 2.0 và quản lý hồ sơ", "24"),
        ("BẢNG 2.9", "Mẫu đặc tả Use Case UC02: Đánh giá sản phẩm (ràng buộc 1 lần/tài khoản/sản phẩm)", "25"),
        ("BẢNG 2.10", "Mẫu đặc tả Use Case UC03: Tự xây dựng cấu hình PC và kiểm tra xung đột phần cứng", "26"),
        ("BẢNG 2.11", "Mẫu đặc tả Use Case UC04: Đặt hàng đa kho, trừ/hoàn tồn kho và thanh toán trực tuyến", "27"),
        ("BẢNG 2.12", "Mẫu đặc tả Use Case UC05: Quản trị đa kho GIS, điều chuyển tồn kho và giám sát IoT", "28"),
        ("BẢNG 2.13", "Cấu trúc bảng Users (Người dùng và phân quyền RBAC trên SQL Server)", "34"),
        ("BẢNG 2.14", "Cấu trúc bảng Products (Sản phẩm và thông số phần cứng trên SQL Server)", "35"),
        ("BẢNG 2.15", "Cấu trúc bảng ProductReviews (Đánh giá sản phẩm duy nhất 1 lần/người dùng)", "35"),
        ("BẢNG 2.16", "Cấu trúc bảng Orders (Đơn đặt hàng và vận chuyển trên SQL Server)", "36"),
        ("BẢNG 2.17", "Cấu trúc bảng OrderItems (Chi tiết mặt hàng trong đơn trên SQL Server)", "36"),
        ("BẢNG 2.18", "Cấu trúc bảng PaymentTransactions (Giao dịch VNPay/MoMo trên SQL Server)", "37"),
        ("BẢNG 2.19", "Cấu trúc bảng RepairTickets (Phiếu dịch vụ sửa chữa trên SQL Server)", "37"),
        ("BẢNG 2.20", "Cấu trúc bảng Warehouses_GIS (Kho hàng không gian địa lý trên PostgreSQL)", "38"),
        ("BẢNG 2.21", "Cấu trúc bảng Warehouse_Inventory (Tồn kho phân tán 5 miền trên PostgreSQL)", "38"),
        ("BẢNG 2.22", "Cấu trúc bảng Container_Fleet_IoT (Đội xe container và cảm biến trên PostgreSQL)", "39"),
        ("BẢNG 2.23", "Ma trận 7 quy tắc kiểm tra xung đột phần cứng trong công cụ Build PC", "40"),
        ("BẢNG 2.24", "Ma trận truy vết 18 Quy định nghiệp vụ (Traceability Matrix)", "41"),
        ("BẢNG 3.1", "Cấu hình môi trường phần cứng và phần mềm cài đặt thực nghiệm", "44"),
        ("BẢNG 3.2", "Các ngưỡng điểm ngắt giao diện tự động đáp ứng (Responsive Breakpoints)", "54"),
        ("BẢNG 3.3", "Kịch bản và kết quả kiểm thử chức năng hệ thống (Black-box Testing)", "61"),
        ("BẢNG 3.4", "Kết quả kiểm thử độ chính xác truyền nhận dữ liệu qua các REST API", "62"),
        ("BẢNG 3.5", "Kết quả kiểm thử hiệu năng và khả năng chịu tải cơ sở dữ liệu song song", "63")
    ]
'''
text = text.replace(old_tables_block, new_tables_block, 1)

with open("/Users/MAC/Downloads/DACN/generate_bao_cao_dacn_chuan.py", "w", encoding="utf-8") as f:
    f.write(text)

print("✓ Monotonic numbering fixed.")
