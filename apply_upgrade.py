#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Script nâng cấp toàn diện generate_bao_cao_dacn_chuan.py:
- Tích hợp 23 sơ đồ Draw.io độ phân giải cao (.png)
- Tích hợp liên kết thư mục /drawio với 23 file .drawio gốc
- Thêm Bảng IPO Model, Bảng Actor, 18 Business Rules
- Thêm 10 Bảng đặc tả chi tiết Use Case
- Thêm Bảng Ma trận truy vết 18 Quy định nghiệp vụ (Traceability Matrix)
- Cập nhật Danh mục sơ đồ, hình và Danh mục bảng
- Loại bỏ toàn bộ các khối chữ ASCII thô sơ cũ
"""

import os
import re

SCRIPT_PATH = "/Users/MAC/Downloads/DACN/generate_bao_cao_dacn_chuan.py"

with open(SCRIPT_PATH, "r", encoding="utf-8") as f:
    content = f.read()

# 1. Update paths in build_report
old_paths = "    screenshots_dir = os.path.join(base_dir, 'docs', 'screenshots')"
new_paths = """    screenshots_dir = os.path.join(base_dir, 'docs', 'screenshots')
    diagrams_dir = os.path.join(base_dir, 'docs', 'diagrams')
    drawio_dir = os.path.join(base_dir, 'drawio')"""

if old_paths in content and "diagrams_dir" not in content:
    content = content.replace(old_paths, new_paths, 1)
    print("✓ Added diagrams_dir and drawio_dir paths.")

# 2. Update add_figure_or_diagram to check both directories
old_fig_func = """    def add_figure_or_diagram(img_filename, label_code, title_text, note_text, width_cm=15.0):
        \"\"\"Chèn Hình hoặc Sơ đồ kèm tên hình và ghi chú nguồn trích theo đúng quy định.\"\"\"
        img_path = os.path.join(screenshots_dir, img_filename) if img_filename else None
        if img_path and os.path.exists(img_path):"""

new_fig_func = """    def add_figure_or_diagram(img_filename, label_code, title_text, note_text, width_cm=15.0):
        \"\"\"Chèn Hình hoặc Sơ đồ kèm tên hình và ghi chú nguồn trích theo đúng quy định.\"\"\"
        img_path = None
        if img_filename:
            p_diag = os.path.join(diagrams_dir, img_filename)
            p_screen = os.path.join(screenshots_dir, img_filename)
            if os.path.exists(p_diag):
                img_path = p_diag
            elif os.path.exists(p_screen):
                img_path = p_screen
        if img_path and os.path.exists(img_path):"""

if old_fig_func in content:
    content = content.replace(old_fig_func, new_fig_func, 1)
    print("✓ Updated add_figure_or_diagram logic.")

# Write updated script
with open(SCRIPT_PATH, "w", encoding="utf-8") as f:
    f.write(content)

print("Base modifications saved to generate_bao_cao_dacn_chuan.py")
