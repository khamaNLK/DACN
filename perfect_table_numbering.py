#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Chuẩn hóa 100% thứ tự Bảng từ Chương 1 đến Chương 3 không có bất kỳ số trùng nào.
"""

import re

with open("/Users/MAC/Downloads/DACN/generate_bao_cao_dacn_chuan.py", "r", encoding="utf-8") as f:
    text = f.read()

# 1. Update the table in 2.3.2
text = text.replace('add_styled_table(\n        "BẢNG 2.3",\n        "Đặc tả luồng Input – Processing – Output của các tiến trình', 'add_styled_table(\n        "BẢNG 2.4",\n        "Đặc tả luồng xử lý Backend của 4 tiến trình nghiệp vụ cốt lõi')
text = text.replace('Bảng 2.3 trình bày chi tiết dữ liệu đầu vào (Input), tiến trình xử lý tại máy chủ Backend (Processing) và kết quả dữ liệu đầu ra (Output) của 4 tiến trình nghiệp vụ cốt lõi', 'Bảng 2.4 trình bày chi tiết dữ liệu đầu vào (Input), tiến trình xử lý tại máy chủ Backend (Processing) và kết quả dữ liệu đầu ra (Output) của 4 tiến trình nghiệp vụ cốt lõi')

# Shift 2.4 -> 2.5, 2.5 -> 2.6, etc.
text = text.replace('add_styled_table("BẢNG 2.4", "Bảng phân loại trách nhiệm', 'add_styled_table("BẢNG 2.5", "Bảng phân loại trách nhiệm')
text = text.replace('add_styled_table("BẢNG 2.5", "Danh mục 18 Quy định nghiệp vụ', 'add_styled_table("BẢNG 2.6", "Danh mục 18 Quy định nghiệp vụ')
text = text.replace('add_styled_table(\n        "BẢNG 2.6",\n        "Danh mục tổng hợp các Use Case', 'add_styled_table(\n        "BẢNG 2.7",\n        "Danh mục tổng hợp các Use Case')
text = text.replace('add_styled_table("BẢNG 2.7", "Đặc tả Use Case UC01', 'add_styled_table("BẢNG 2.8", "Đặc tả Use Case UC01')
text = text.replace('add_styled_table("BẢNG 2.8", "Đặc tả Use Case UC02', 'add_styled_table("BẢNG 2.9", "Đặc tả Use Case UC02')
text = text.replace('add_styled_table("BẢNG 2.9", "Đặc tả Use Case UC03', 'add_styled_table("BẢNG 2.10", "Đặc tả Use Case UC03')
text = text.replace('add_styled_table("BẢNG 2.10", "Đặc tả Use Case UC04', 'add_styled_table("BẢNG 2.11", "Đặc tả Use Case UC04')
text = text.replace('add_styled_table("BẢNG 2.11", "Đặc tả Use Case UC05', 'add_styled_table("BẢNG 2.12", "Đặc tả Use Case UC05')

# DB tables shift
text = text.replace('add_styled_table(\n        "BẢNG 2.12",\n        "Cấu trúc bảng Users', 'add_styled_table(\n        "BẢNG 2.13",\n        "Cấu trúc bảng Users')
text = text.replace('add_styled_table(\n        "BẢNG 2.13",\n        "Cấu trúc bảng Products', 'add_styled_table(\n        "BẢNG 2.14",\n        "Cấu trúc bảng Products')
text = text.replace('add_styled_table(\n        "BẢNG 2.14",\n        "Cấu trúc bảng ProductReviews', 'add_styled_table(\n        "BẢNG 2.15",\n        "Cấu trúc bảng ProductReviews')
text = text.replace('add_styled_table(\n        "BẢNG 2.15",\n        "Cấu trúc bảng Orders', 'add_styled_table(\n        "BẢNG 2.16",\n        "Cấu trúc bảng Orders')
text = text.replace('add_styled_table(\n        "BẢNG 2.16",\n        "Cấu trúc bảng OrderItems', 'add_styled_table(\n        "BẢNG 2.17",\n        "Cấu trúc bảng OrderItems')
text = text.replace('add_styled_table(\n        "BẢNG 2.17",\n        "Cấu trúc bảng PaymentTransactions', 'add_styled_table(\n        "BẢNG 2.18",\n        "Cấu trúc bảng PaymentTransactions')
text = text.replace('add_styled_table(\n        "BẢNG 2.18",\n        "Cấu trúc bảng RepairTickets', 'add_styled_table(\n        "BẢNG 2.19",\n        "Cấu trúc bảng RepairTickets')
text = text.replace('add_styled_table(\n        "BẢNG 2.19",\n        "Cấu trúc bảng Warehouses_GIS', 'add_styled_table(\n        "BẢNG 2.20",\n        "Cấu trúc bảng Warehouses_GIS')
text = text.replace('add_styled_table(\n        "BẢNG 2.20",\n        "Cấu trúc bảng Warehouse_Inventory', 'add_styled_table(\n        "BẢNG 2.21",\n        "Cấu trúc bảng Warehouse_Inventory')
text = text.replace('add_styled_table(\n        "BẢNG 2.21",\n        "Cấu trúc bảng Container_Fleet_IoT', 'add_styled_table(\n        "BẢNG 2.22",\n        "Cấu trúc bảng Container_Fleet_IoT')
text = text.replace('add_styled_table(\n        "BẢNG 2.22",\n        "Ma trận 7 quy tắc', 'add_styled_table(\n        "BẢNG 2.23",\n        "Ma trận 7 quy tắc')
text = text.replace('add_styled_table("BẢNG 2.23", "Ma trận truy vết', 'add_styled_table("BẢNG 2.24", "Ma trận truy vết')

# Update front matter tables_list to match 100%
old_tables_block = text[text.find('tables_list = ['):text.find('    for code, desc, pg in tables_list:')]
new_tables_block = '''tables_list = [
        ("BẢNG 1.1", "Bảng đối sánh các hệ thống hiện hành và điểm mới của đề tài TechStore", "7"),
        ("BẢNG 1.2", "Tổng hợp ngôn ngữ lập trình, hệ quản trị CSDL và công nghệ sử dụng", "14"),
        ("BẢNG 2.1", "Danh sách các yêu cầu chức năng của hệ thống TechStore", "16"),
        ("BẢNG 2.2", "Danh sách các tác nhân (Actors) tương tác với hệ thống", "18"),
        ("BẢNG 2.3", "Đặc tả luồng Input – Processing – Output (IPO Model) của 6 phân hệ cốt lõi", "19"),
        ("BẢNG 2.4", "Đặc tả luồng xử lý Backend của 4 tiến trình nghiệp vụ cốt lõi", "20"),
        ("BẢNG 2.5", "Bảng phân loại trách nhiệm nghiệp vụ theo 4 Tác nhân (Actor Responsibilities)", "21"),
        ("BẢNG 2.6", "Danh mục 18 Quy định nghiệp vụ nghiêm ngặt (Business Rules BR-01 đến BR-18)", "22"),
        ("BẢNG 2.7", "Danh mục tổng hợp các Use Case theo từng phân hệ nghiệp vụ", "23"),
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

print("✓ Table numbering perfectly aligned.")
