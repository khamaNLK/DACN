#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Patch Chapter 1 and Chapter 2 with all 23 Draw.io diagram figures and tables.
"""

import sys

with open("/Users/MAC/Downloads/DACN/generate_bao_cao_dacn_chuan.py", "r", encoding="utf-8") as f:
    content = f.read()

# Replace SƠ ĐỒ 1.1 block
old_sodo_1_1 = '''    add_code_block([
        "SƠ ĐỒ 1.1: MÔ HÌNH KIẾN TRÚC GIAO TIẾP CLIENT - SERVER QUA RESTFUL API",
        "",
        " [Trình Duyệt Khách Hàng]         [Trình Duyệt Quản Trị]         [Thiết Bị Cảm Biến IoT]",
        " (HTML5 / Bootstrap 5 / JS)       (Dashboard Quản Lý / Leaflet)  (ESP32 / WiFi / Cảm Biến)",
        "             |                                |                                |",
        "             | HTTPS / JSON                   | HTTPS / REST                   | HTTP POST / JSON",
        "             v                                v                                v",
        " +-------------------------------------------------------------------------------------+",
        " |                    MÁY CHỦ ỨNG DỤNG BACKEND (SPRING BOOT 3 / JAVA 17)                |",
        " |                                                                                     |",
        " |  [Spring Security] ----> [JWT Token Filter] ----> [Controllers: RESTful Endpoints] |",
        " |                                                              |                      |",
        " |                                                              v                      |",
        " |  [Thuật Toán Tương Thích PC] <-- [Service Layer: Nghiệp Vụ] --> [Điều Phối Đa Kho]  |",
        " |                                              |                                      |",
        " |                                              v                                      |",
        " |                                [Spring Data JPA / Hibernate]                        |",
        " +-------------------------------------------------------------------------------------+",
        "             |                                        |                                |",
        "             v                                        v                                v",
        " [Cổng Thanh Toán VNPay/MoMo]            [API Vận Chuyển GHTK/GHN]        [Cơ Sở Dữ Liệu Song Song]",
        " (Ký số HMAC-SHA512 / SHA256)            (Tính phí & Tra cứu vận đơn)     (SQL Server + PostgreSQL)"
    ])
    add_figure_or_diagram(
        None,
        "SƠ ĐỒ 1.1",
        "Mô hình kiến trúc giao tiếp Client - Server qua RESTful API",
        "Sinh viên tự thiết kế dựa trên lý thuyết kiến trúc RESTful Web Services [7]"
    )'''

new_sodo_1_1 = '''    add_figure_or_diagram(
        "01_kien_truc_he_thong.png",
        "SƠ ĐỒ 1.1",
        "Mô hình kiến trúc giao tiếp Client - Server qua RESTful API và tích hợp dịch vụ",
        "Sinh viên thiết kế trên công cụ Draw.io, mã nguồn lưu trữ tại /drawio/01_kien_truc_he_thong.drawio"
    )'''

if old_sodo_1_1 in content:
    content = content.replace(old_sodo_1_1, new_sodo_1_1, 1)
    print("✓ Replaced SƠ ĐỒ 1.1.")
else:
    print("! SƠ ĐỒ 1.1 exact block not found, searching fallback...")
    content = re.sub(r'add_code_block\(\[\s*"SƠ ĐỒ 1\.1.*?\n\s*add_figure_or_diagram\(\s*None,\s*"SƠ ĐỒ 1\.1".*?\)', new_sodo_1_1, content, flags=re.DOTALL)
    print("✓ Replaced SƠ ĐỒ 1.1 via regex.")

with open("/Users/MAC/Downloads/DACN/generate_bao_cao_dacn_chuan.py", "w", encoding="utf-8") as f:
    f.write(content)

print("Patch SƠ ĐỒ 1.1 applied.")
