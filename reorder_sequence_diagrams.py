#!/usr/bin/env python3
# -*- coding: utf-8 -*-

with open("/Users/MAC/Downloads/DACN/generate_bao_cao_dacn_chuan.py", "r", encoding="utf-8") as f:
    text = f.read()

# Currently in text:
# 16_sequence_dang_nhap_jwt_rbac.png (SƠ ĐỒ 2.15)
# 19_sequence_danh_gia_1_lan_duy_nhat.png (SƠ ĐỒ 2.18)
# followed later by:
# 17_sequence_dat_hang_vnpay_ipn.png (SƠ ĐỒ 2.16)
# 18_sequence_build_pc_psu_headroom.png (SƠ ĐỒ 2.17)
# 20_sequence_iot_esp32_webgis_leaflet.png (SƠ ĐỒ 2.19)

# Let's clean this block so that it has 2.15, 2.16, 2.17, 2.18, 2.19 in order!
old_chunk1 = '''    add_figure_or_diagram(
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

new_chunk1 = '''    add_figure_or_diagram(
        "16_sequence_dang_nhap_jwt_rbac.png",
        "SƠ ĐỒ 2.15",
        "Sơ đồ tuần tự (Sequence Diagram) đăng nhập, xác thực JWT và phân quyền RBAC",
        "Sinh viên thiết kế trên Draw.io, lưu trữ tại /drawio/16_sequence_dang_nhap_jwt_rbac.drawio",
        width_cm=15.5
    )
    add_figure_or_diagram(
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
        "19_sequence_danh_gia_1_lan_duy_nhat.png",
        "SƠ ĐỒ 2.18",
        "Sơ đồ tuần tự (Sequence Diagram) khách hàng đánh giá sản phẩm (ràng buộc 1 lần duy nhất)",
        "Sinh viên thiết kế trên Draw.io, lưu trữ tại /drawio/19_sequence_danh_gia_1_lan_duy_nhat.drawio",
        width_cm=15.5
    )
    add_figure_or_diagram(
        "20_sequence_iot_esp32_webgis_leaflet.png",
        "SƠ ĐỒ 2.19",
        "Sơ đồ tuần tự (Sequence Diagram) tiếp nhận Telemetry IoT ESP32 và đồng bộ WebGIS Leaflet",
        "Sinh viên thiết kế trên Draw.io, lưu trữ tại /drawio/20_sequence_iot_esp32_webgis_leaflet.drawio",
        width_cm=15.5
    )'''

old_chunk2 = '''    add_figure_or_diagram(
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

new_chunk2 = '''    add_figure_or_diagram(
        "21_bieu_do_lop_thiet_ke_detailed_class.png",
        "SƠ ĐỒ 2.20",
        "Biểu đồ lớp thiết kế chi tiết hệ thống (Detailed Design Class Diagram)",
        "Sinh viên thiết kế trên Draw.io, lưu trữ tại /drawio/21_bieu_do_lop_thiet_ke_detailed_class.drawio",
        width_cm=15.5
    )'''

if old_chunk1 in text and old_chunk2 in text:
    text = text.replace(old_chunk1, new_chunk1, 1)
    text = text.replace(old_chunk2, new_chunk2, 1)
    print("✓ Reordered sequence diagrams successfully.")

with open("/Users/MAC/Downloads/DACN/generate_bao_cao_dacn_chuan.py", "w", encoding="utf-8") as f:
    f.write(text)

