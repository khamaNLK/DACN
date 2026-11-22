#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Full Diagram Generator (Font Size 13 - 13.5pt Edition):
- Uses a compact 4:3 physical canvas (figsize=(8.0, 5.8), dpi=300) so that 13.0pt - 13.5pt fonts
  render at true ~13pt physical scale when inserted at 16.0 cm x 11.6 cm (1/2 A4 page) in Word.
- All text inside boxes, ellipses, diamonds, lifelines, and arrows is sized 12.5pt - 13.5pt,
  concisely formatted so zero text ever overflows a box or overlaps an arrow.
- No duplicate "SƠ ĐỒ X.Y" titles inside the image.
"""

import os
import xml.etree.ElementTree as ET
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.patches as patches
from matplotlib.patches import FancyBboxPatch, Rectangle, Circle, Polygon

DRAWIO_DIR = "/Users/MAC/Downloads/DACN/drawio"
IMAGES_DIR = "/Users/MAC/Downloads/DACN/docs/diagrams"
os.makedirs(DRAWIO_DIR, exist_ok=True)
os.makedirs(IMAGES_DIR, exist_ok=True)

# ----------------- XML Helpers (.drawio) -----------------
def new_drawio(title):
    mxfile = ET.Element('mxfile', host='app.diagrams.net', version='24.0.0', type='device')
    diag = ET.SubElement(mxfile, 'diagram', id='diag_' + title.replace(' ', '_'), name=title)
    model = ET.SubElement(diag, 'mxGraphModel', dx='1200', dy='880', grid='1', gridSize='10',
                          guides='1', tooltips='1', connect='1', arrows='1', fold='1', page='1',
                          pageScale='1', pageWidth='1169', pageHeight='860', background='#ffffff')
    root = ET.SubElement(model, 'root')
    ET.SubElement(root, 'mxCell', id='0')
    ET.SubElement(root, 'mxCell', id='1', parent='0')
    return mxfile, root

def save_drawio_file(mxfile, name):
    p = os.path.join(DRAWIO_DIR, f"{name}.drawio")
    tree = ET.ElementTree(mxfile)
    ET.indent(tree, space="  ", level=0)
    tree.write(p, encoding='utf-8', xml_declaration=True)
    return p

def add_xml_node(root, cid, val, style, x, y, w, h, parent='1'):
    c = ET.SubElement(root, 'mxCell', id=str(cid), value=val, style=style, parent=str(parent), vertex='1')
    ET.SubElement(c, 'mxGeometry', x=str(x), y=str(y), width=str(w), height=str(h), **{'as': 'geometry'})
    return c

def add_xml_edge(root, cid, src, tgt, val="", style="edgeStyle=orthogonalEdgeStyle;rounded=0;html=1;strokeColor=#000000;strokeWidth=1.5;endArrow=classic;fontSize=14;"):
    c = ET.SubElement(root, 'mxCell', id=str(cid), value=val, style=style, parent='1', edge='1', source=str(src), target=str(tgt))
    ET.SubElement(c, 'mxGeometry', relative='1', **{'as': 'geometry'})
    return c

# ----------------- Matplotlib Helpers (13 - 13.5pt Edition) -----------------
def setup_canvas(w=8.6, h=6.24, dpi=300):
    fig, ax = plt.subplots(figsize=(w, h), dpi=dpi)
    fig.subplots_adjust(left=0.008, right=0.992, top=0.992, bottom=0.008)
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 100)
    ax.axis('off')
    return fig, ax

def draw_box(ax, x, y, w, h, text, bg='#ffffff', stroke='#000000', lw=1.7, fontsize=13.0, bold=True, rounded=True, align='center'):
    if rounded:
        box = FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.25,rounding_size=1.3",
                             facecolor=bg, edgecolor=stroke, linewidth=lw)
    else:
        box = Rectangle((x, y), w, h, facecolor=bg, edgecolor=stroke, linewidth=lw)
    ax.add_patch(box)
    weight = 'bold' if bold else 'normal'
    if align == 'left':
        ax.text(x + 1.2, y + h/2, text, ha='left', va='center', fontsize=fontsize,
                fontweight=weight, color='#000000', multialignment='left', linespacing=1.22)
    else:
        ax.text(x + w/2, y + h/2, text, ha='center', va='center', fontsize=fontsize,
                fontweight=weight, color='#000000', multialignment='center', linespacing=1.22)

def draw_class_box(ax, x, y, w, h, header_text, body_text, fontsize_hdr=13.2, fontsize_body=12.6, header_ratio=0.30, body_align='left'):
    """Draws a UML class/table box with large 13pt header and 12.6-13pt body text."""
    outer = Rectangle((x, y), w, h, facecolor='#ffffff', edgecolor='#000000', linewidth=1.7)
    ax.add_patch(outer)
    hdr_h = h * header_ratio
    hdr_rect = Rectangle((x, y + h - hdr_h), w, hdr_h, facecolor='#e2e8f0', edgecolor='#000000', linewidth=1.5)
    ax.add_patch(hdr_rect)
    ax.text(x + w/2, y + h - hdr_h/2, header_text, ha='center', va='center',
            fontsize=fontsize_hdr, fontweight='bold', color='#000000', multialignment='center', linespacing=1.16)
    ax.text(x + w/2, y + (h - hdr_h)/2, body_text, ha='center', va='center',
            fontsize=fontsize_body, fontweight='bold', color='#000000', multialignment=body_align, linespacing=1.24)

def draw_oval(ax, x, y, w, h, text, bg='#ffffff', stroke='#000000', lw=1.7, fontsize=12.8, bold=True):
    ellipse = patches.Ellipse((x + w/2, y + h/2), w, h, facecolor=bg, edgecolor=stroke, linewidth=lw)
    ax.add_patch(ellipse)
    weight = 'bold' if bold else 'normal'
    ax.text(x + w/2, y + h/2, text, ha='center', va='center', fontsize=fontsize,
            fontweight=weight, color='#000000', multialignment='center', linespacing=1.18)

def draw_actor(ax, x, y, label, scale=1.1, fontsize=13.0):
    head = Circle((x, y + 4.8*scale), 2.0*scale, facecolor='#ffffff', edgecolor='#000000', lw=1.7)
    ax.add_patch(head)
    ax.plot([x, x], [y + 2.8*scale, y - 2.2*scale], color='#000000', lw=1.7)
    ax.plot([x - 2.8*scale, x + 2.8*scale], [y + 1.0*scale, y + 1.0*scale], color='#000000', lw=1.7)
    ax.plot([x, x - 2.2*scale], [y - 2.2*scale, y - 6.0*scale], color='#000000', lw=1.7)
    ax.plot([x, x + 2.2*scale], [y - 2.2*scale, y - 6.0*scale], color='#000000', lw=1.7)
    ax.text(x, y - 7.2*scale, label, ha='center', va='top', fontsize=fontsize,
            fontweight='bold', color='#000000', linespacing=1.18)

def draw_arrow(ax, x1, y1, x2, y2, label="", dashed=False, lw=1.6, label_pos=0.5, label_offset=(0, 2.2), fontsize=12.5):
    ls = '--' if dashed else '-'
    ax.annotate("", xy=(x2, y2), xytext=(x1, y1),
                arrowprops=dict(arrowstyle="->,head_width=0.38,head_length=0.58", color="#000000", lw=lw, ls=ls,
                                shrinkA=1.5, shrinkB=1.5))
    if label:
        lx = x1 + (x2 - x1) * label_pos + label_offset[0]
        ly = y1 + (y2 - y1) * label_pos + label_offset[1]
        ax.text(lx, ly, label, fontsize=fontsize, fontweight='bold', ha='center', va='center', color='#000000',
                bbox=dict(boxstyle='round,pad=0.14', facecolor='#ffffff', edgecolor='none'))

def draw_diamond(ax, x, y, w, h, text, fontsize=12.6):
    pts = [[x + w/2, y + h], [x + w, y + h/2], [x + w/2, y], [x, y + h/2]]
    diamond = Polygon(pts, closed=True, facecolor='#f8fafc', edgecolor='#000000', lw=1.7)
    ax.add_patch(diamond)
    ax.text(x + w/2, y + h/2, text, ha='center', va='center', fontsize=fontsize,
            fontweight='bold', color='#000000', multialignment='center', linespacing=1.16)

def save_fig(fig, filename):
    p = os.path.join(IMAGES_DIR, f"{filename}.png")
    fig.savefig(p, facecolor='#ffffff', dpi=300)
    plt.close(fig)
    return p

# =========================================================================
# DIAGRAM 1: KIẾN TRÚC HỆ THỐNG (SƠ ĐỒ 1.1) - FONTSIZE 13 - 13.5pt
# =========================================================================
def build_diag_01():
    name = "01_kien_truc_he_thong"
    mx, root = new_drawio("Kiến trúc Hệ thống TechStore")
    add_xml_node(root, 10, "TẦNG GIAO DIỆN CLIENT", "rounded=1;whiteSpace=wrap;html=1;fontSize=15;fontStyle=1;", 40, 40, 260, 140)
    save_drawio_file(mx, name)

    fig, ax = setup_canvas()
    # Top Left: Client Tier
    draw_class_box(ax, 0.8, 53, 28.5, 44,
                   "TẦNG GIAO DIỆN\n(CLIENT TIER)",
                   "• Web SPA Responsive\n• Mobile & Tablet UI\n• Thiết bị IoT ESP32\n• Quản trị Admin ERP",
                   fontsize_hdr=13.2, fontsize_body=12.6, header_ratio=0.30)
    # Top Middle: API Gateway
    draw_class_box(ax, 35.8, 53, 28.4, 44,
                   "CỔNG API GATEWAY\n& BẢO MẬT",
                   "• Nginx Reverse Proxy\n• Cloudflare SSL/TLS\n• Bộ lọc CORS & Rate\n• Định tuyến & Cache",
                   fontsize_hdr=13.2, fontsize_body=12.6, header_ratio=0.30)
    # Top Right: Spring Boot Application Tier
    draw_class_box(ax, 70.7, 53, 28.5, 44,
                   "TẦNG ỨNG DỤNG\n(SPRING BOOT 3)",
                   "• Spring Security JWT\n• RESTful Controllers\n• 7 Luật Build PC\n• Điều phối Đa kho",
                   fontsize_hdr=13.2, fontsize_body=12.6, header_ratio=0.30)
    # Bottom Left: External Services
    draw_class_box(ax, 0.8, 3, 55.2, 39,
                   "DỊCH VỤ ĐỐI TÁC BÊN THỨ BA\n(EXTERNAL PARTNER APIs)",
                   "• Thanh toán VNPAY-QR & Ví MoMo (HMAC)\n• Vận chuyển Giao Hàng Nhanh (GHN)\n• Xác thực Google OAuth 2.0 & Tư vấn AI\n• Trạm thu phát IoT & Bản đồ số GIS",
                   fontsize_hdr=13.0, fontsize_body=12.6, header_ratio=0.30)
    # Bottom Right: Dual Database Tier
    draw_class_box(ax, 63.5, 3, 35.7, 39,
                   "CƠ SỞ DỮ LIỆU KÉP\n(DUAL-DATABASE)",
                   "1. SQL Server 2022:\n  • Giao dịch OLTP ACID\n2. PostgreSQL + PostGIS:\n  • Đa kho GIS & IoT Logs",
                   fontsize_hdr=13.0, fontsize_body=12.6, header_ratio=0.30)

    # Arrows
    draw_arrow(ax, 29.3, 79, 35.8, 79, "HTTPS", label_offset=(0, 3.8), fontsize=12.2)
    draw_arrow(ax, 35.8, 68, 29.3, 68, "JSON", dashed=True, label_offset=(0, -4.0), fontsize=12.2)
    draw_arrow(ax, 64.2, 79, 70.7, 79, "Proxy", label_offset=(0, 3.8), fontsize=12.2)
    draw_arrow(ax, 70.7, 68, 64.2, 68, "Result", dashed=True, label_offset=(0, -4.0), fontsize=12.2)
    draw_arrow(ax, 84.5, 53, 84.5, 42, "JDBC Pool", label_offset=(0, 0), fontsize=12.6)
    draw_arrow(ax, 63.5, 22, 56.0, 22, "REST", label_offset=(0, 3.8), fontsize=12.2)
    draw_arrow(ax, 30, 42, 72, 53, "Webhook IPN / OAuth", dashed=True, label_offset=(-4, 3.0), fontsize=12.4)
    save_fig(fig, name)

# =========================================================================
# DIAGRAM 2: SƠ ĐỒ NGỮ CẢNH HỆ THỐNG - DFD MỨC 0 (SƠ ĐỒ 2.1)
# =========================================================================
def build_diag_02():
    name = "02_so_do_ngu_canh_context_dfd0"
    mx, root = new_drawio("Sơ đồ Ngữ cảnh Hệ thống TechStore")
    save_drawio_file(mx, name)

    fig, ax = setup_canvas()
    # Center process circle/oval
    draw_oval(ax, 31, 31, 38, 38, "0.0\nHỆ THỐNG\nTHƯƠNG MẠI ĐIỆN TỬ\n& ĐA KHO TECHSTORE", bg='#f8fafc', fontsize=13.2, bold=True)

    # 4 External Entities at corners
    draw_box(ax, 0.8, 76, 28.5, 21, "KHÁCH HÀNG\n(Cá nhân & DN)", bg='#e2e8f0', fontsize=13.2, bold=True, rounded=False)
    draw_box(ax, 0.8, 3,  28.5, 21, "BAN QUẢN TRỊ &\nTHỦ KHO VÙNG", bg='#e2e8f0', fontsize=13.2, bold=True, rounded=False)
    draw_box(ax, 70.7, 76, 28.5, 21, "THIẾT BỊ IoT\n(Container ESP32)", bg='#e2e8f0', fontsize=13.2, bold=True, rounded=False)
    draw_box(ax, 70.7, 3,  28.5, 21, "ĐỐI TÁC NGOÀI\n(VNPAY, MoMo, GHN)", bg='#e2e8f0', fontsize=13.0, bold=True, rounded=False)

    # Top-Left <-> Center
    draw_arrow(ax, 29.3, 88, 43, 68, "Đặt hàng,\nBuild PC", label_pos=0.46, label_offset=(3.5, 4.0), fontsize=12.2)
    draw_arrow(ax, 32, 57, 15, 76, "Hóa đơn, Báo giá", dashed=True, label_pos=0.55, label_offset=(-5.5, -4.0), fontsize=12.4)

    # Bottom-Left <-> Center
    draw_arrow(ax, 15, 24, 32, 43, "Nhập xuất, Duyệt", label_pos=0.55, label_offset=(-5.5, 4.0), fontsize=12.4)
    draw_arrow(ax, 43, 32, 29.3, 12, "Báo cáo,\nTồn kho", dashed=True, label_pos=0.54, label_offset=(3.5, -4.0), fontsize=12.2)

    # Top-Right <-> Center
    draw_arrow(ax, 70.7, 88, 57, 68, "Nhiệt, Ẩm,\nTọa độ GPS", label_pos=0.46, label_offset=(-3.5, 4.0), fontsize=12.2)
    draw_arrow(ax, 68, 57, 85, 76, "Cấu hình ngưỡng", dashed=True, label_pos=0.55, label_offset=(5.5, -4.0), fontsize=12.4)

    # Bottom-Right <-> Center
    draw_arrow(ax, 68, 43, 85, 24, "Tạo QR / Vận đơn", label_pos=0.55, label_offset=(5.5, 4.0), fontsize=12.4)
    draw_arrow(ax, 70.7, 12, 57, 32, "Kết quả IPN,\nVận đơn", dashed=True, label_pos=0.46, label_offset=(-3.5, -4.0), fontsize=12.2)
    save_fig(fig, name)

# =========================================================================
# DIAGRAM 3: SƠ ĐỒ PHÂN RÃ CHỨC NĂNG - FDD (SƠ ĐỒ 2.2)
# =========================================================================
def build_diag_03():
    name = "03_phan_ra_chuc_nang_fdd"
    mx, root = new_drawio("Sơ đồ Phân rã Chức năng FDD")
    save_drawio_file(mx, name)

    fig, ax = setup_canvas()
    # Root node at top (wide box w=86 so 13.5pt title fits with generous margin)
    draw_box(ax, 7, 84, 86, 13, "HỆ THỐNG THƯƠNG MẠI ĐIỆN TỬ & ĐA KHO TECHSTORE", bg='#e2e8f0', fontsize=13.5, bold=True, rounded=False)

    # Trunk lines
    ax.plot([50, 50], [84, 79], color='#000000', lw=1.8)
    ax.plot([16.75, 83.25], [79, 79], color='#000000', lw=1.8)

    # Row 1: Modules 1, 2, 3 (y = 43..75)
    row1 = [
        (1, 43, 31.5, 32, "1. TÀI KHOẢN & RBAC",
         "• Đăng ký / Đăng nhập\n• Xác thực JWT & OAuth\n• Phân quyền 4 vai trò\n• Hồ sơ & Đơn cá nhân"),
        (34.25, 43, 31.5, 32, "2. SẢN PHẨM & LỌC",
         "• Danh mục 79 mặt hàng\n• Hàng thanh lý (-50%)\n• So sánh 3 sản phẩm\n• Đánh giá 1 lần / SP"),
        (67.5, 43, 31.5, 32, "3. ĐẶT HÀNG & TT",
         "• Giỏ hàng & Voucher\n• Trừ / Hoàn tồn kho\n• Cổng VNPAY & MoMo\n• Hóa đơn điện tử VAT"),
    ]
    for x, y, w, h, hdr, body in row1:
        ax.plot([x + w/2, x + w/2], [79, y + h], color='#000000', lw=1.7)
        draw_class_box(ax, x, y, w, h, hdr, body, fontsize_hdr=13.0, fontsize_body=12.5, header_ratio=0.25)

    # Connector from Row 1 down to Row 2
    ax.plot([50, 50], [43, 39], color='#000000', lw=1.8)
    ax.plot([16.75, 83.25], [39, 39], color='#000000', lw=1.8)

    # Row 2: Modules 4, 5, 6 (y = 3..35)
    row2 = [
        (1, 3, 31.5, 32, "4. BUILD PC & AI",
         "• Chọn 8 khe linh kiện\n• Kiểm tra 7 quy tắc\n• Tính Nguồn & Nghẽn PC\n• AI tư vấn & In A4"),
        (34.25, 3, 31.5, 32, "5. QUẢN TRỊ ĐA KHO",
         "• Quản lý 5 kho vùng\n• Định tuyến kho xuất\n• Điều chuyển liên kho\n• Đồng bộ 2 CSDL 100%"),
        (67.5, 3, 31.5, 32, "6. IoT GIS & DỊCH VỤ",
         "• Bản đồ số WebGIS\n• Giám sát 4 Container\n• Cảnh báo nhiệt & sốc\n• Đặt lịch sửa chữa PC"),
    ]
    for x, y, w, h, hdr, body in row2:
        ax.plot([x + w/2, x + w/2], [39, y + h], color='#000000', lw=1.7)
        draw_class_box(ax, x, y, w, h, hdr, body, fontsize_hdr=13.0, fontsize_body=12.5, header_ratio=0.25)

    save_fig(fig, name)

# =========================================================================
# DIAGRAM 4: SƠ ĐỒ USE CASE TỔNG QUÁT (SƠ ĐỒ 2.3)
# =========================================================================
def build_diag_04():
    name = "04_use_case_tong_quat"
    mx, root = new_drawio("Use Case Tổng quát TechStore")
    save_drawio_file(mx, name)

    fig, ax = setup_canvas()
    # System boundary box
    draw_box(ax, 16, 1.5, 68, 96, "", bold=False, rounded=False)
    ax.text(50, 93.8, "«system» TechStore E-Commerce & Multi-Warehouse", fontsize=13.2, fontweight='bold', ha='center')

    # Left Actors
    draw_actor(ax, 7.5, 73, "Khách\nvãng lai", scale=1.05, fontsize=12.8)
    draw_actor(ax, 7.5, 27, "Khách\nthành viên", scale=1.05, fontsize=12.8)

    # Right Actors
    draw_actor(ax, 92.5, 73, "Quản lý\nkho & IoT", scale=1.05, fontsize=12.8)
    draw_actor(ax, 92.5, 27, "Quản trị\n(Admin)", scale=1.05, fontsize=12.8)

    # 10 Use Cases in 2 columns x 5 rows inside boundary (w = 31, h = 13.5)
    cases = [
        (17.5, 76, 31, 13.5, "UC01: Tìm kiếm, Lọc\n& So sánh SP"),
        (17.5, 58.5, 31, 13.5, "UC02: Tự dựng PC\n& AI Tư vấn"),
        (17.5, 41, 31, 13.5, "UC03: Đăng nhập\nJWT & OAuth 2.0"),
        (17.5, 23.5, 31, 13.5, "UC04: Giỏ hàng &\nĐặt hàng đa kho"),
        (17.5, 6,  31, 13.5, "UC05: Hàng Thanh lý\n& Đặt lịch sửa"),

        (51.5, 76, 31, 13.5, "UC06: Quản lý 5 kho\n& Điều chuyển"),
        (51.5, 58.5, 31, 13.5, "UC07: Giám sát IoT\n& Bản đồ GIS"),
        (51.5, 41, 31, 13.5, "UC08: Thanh toán QR\nVNPAY / MoMo"),
        (51.5, 23.5, 31, 13.5, "UC09: Đánh giá SP\n(1 lần / SP)"),
        (51.5, 6,  31, 13.5, "UC10: Quản trị ERP\n& Đồng bộ CSDL"),
    ]
    for x, y, w, h, t in cases:
        draw_oval(ax, x, y, w, h, t, fontsize=12.6, bold=True)

    # Guest links
    draw_arrow(ax, 12, 76, 17.5, 82)
    draw_arrow(ax, 12, 72, 17.5, 65)
    draw_arrow(ax, 12, 68, 17.5, 48)

    # Member links
    draw_arrow(ax, 12, 32, 17.5, 46)
    draw_arrow(ax, 12, 28, 17.5, 30)
    draw_arrow(ax, 12, 23, 17.5, 13)

    # Include links between columns
    draw_arrow(ax, 48.5, 31, 51.5, 46, dashed=True)
    draw_arrow(ax, 48.5, 29, 51.5, 30, dashed=True)

    # Warehouse Manager links
    draw_arrow(ax, 88, 75, 82.5, 82)
    draw_arrow(ax, 88, 70, 82.5, 65)

    # Admin links
    draw_arrow(ax, 88, 33, 82.5, 63)
    draw_arrow(ax, 88, 30, 82.5, 48)
    draw_arrow(ax, 88, 27, 82.5, 30)
    draw_arrow(ax, 88, 23, 82.5, 13)

    save_fig(fig, name)

# =========================================================================
# HELPER FOR SUBSYSTEM USE CASE DIAGRAMS (DIAGRAMS 5, 6, 7, 8, 9)
# =========================================================================
def render_subsystem_usecase(name, drawio_title, left_actor, right_actor, cases, left_links, right_links, rel_links):
    mx, root = new_drawio(drawio_title)
    save_drawio_file(mx, name)

    fig, ax = setup_canvas()
    draw_box(ax, 14.5, 2, 71, 96, "", bold=False, rounded=False)
    ax.text(50, 93.8, "«subsystem» TechStore System Boundary", fontsize=13.2, fontweight='bold', ha='center')

    draw_actor(ax, 6.8, 52, left_actor, scale=1.08, fontsize=12.8)
    draw_actor(ax, 93.2, 52, right_actor, scale=1.08, fontsize=12.8)

    for x, y, w, h, t in cases:
        draw_oval(ax, x, y, w, h, t, fontsize=12.6, bold=True)

    for (x1, y1, x2, y2) in left_links:
        draw_arrow(ax, x1, y1, x2, y2)
    for (x1, y1, x2, y2) in right_links:
        draw_arrow(ax, x1, y1, x2, y2)
    for (x1, y1, x2, y2, lbl, offset) in rel_links:
        draw_arrow(ax, x1, y1, x2, y2, lbl, dashed=True, label_offset=offset, fontsize=12.0)

    save_fig(fig, name)

# DIAGRAM 5: USE CASE MUA HÀNG & THANH TOÁN (SƠ ĐỒ 2.4)
def build_diag_05():
    cases = [
        (16, 72.5, 28.5, 16, "UC-05.1: Quản lý\nGiỏ hàng"),
        (55.5, 72.5, 28.5, 16, "UC-05.2: Áp dụng\nMã Voucher"),
        (16, 49.5, 28.5, 16, "UC-05.3: Chọn\nGiao / Nhận kho"),
        (55.5, 49.5, 28.5, 16, "UC-05.4: Chọn Cổng\nThanh toán QR"),
        (16, 26.5, 28.5, 16, "UC-05.5: Đặt hàng\n& Trừ tồn kho"),
        (55.5, 26.5, 28.5, 16, "UC-05.6: Xác thực\nChữ ký IPN"),
        (33,   4.5,  34, 15.5, "UC-05.7: Tra cứu Đơn\n& In Hóa đơn VAT"),
    ]
    left_links = [(11.2, 56, 16, 80.5), (11.2, 53, 16, 57.5), (11.2, 49, 16, 34.5), (11.2, 45, 33, 12.5)]
    right_links = [(88.8, 54, 84, 57.5), (88.8, 49, 84, 34.5)]
    rel_links = [
        (55.5, 80.5, 44.5, 80.5, "«extend»", (0, 3.8)),
        (44.5, 34.5, 55.5, 34.5, "«include»", (0, 3.8)),
    ]
    render_subsystem_usecase(
        "05_use_case_mua_hang_thanh_toan", "Use Case Mua hàng & Thanh toán",
        "Khách\nhàng", "VNPAY &\nMoMo", cases, left_links, right_links, rel_links
    )

# DIAGRAM 6: USE CASE TỰ XÂY DỰNG CẤU HÌNH BUILD PC (SƠ ĐỒ 2.5)
def build_diag_06():
    cases = [
        (16, 72.5, 28.5, 16, "UC-06.1: Chọn 8 khe\nLinh kiện PC"),
        (55.5, 72.5, 28.5, 16, "UC-06.2: Kiểm tra\n7 Luật Xung đột"),
        (16, 49.5, 28.5, 16, "UC-06.3: Tính TDP\n& Nguồn PSU"),
        (55.5, 49.5, 28.5, 16, "UC-06.4: AI Tư vấn\ntheo Ngân sách"),
        (16, 26.5, 28.5, 16, "UC-06.5: Tính Nghẽn\nBottleneck %"),
        (55.5, 26.5, 28.5, 16, "UC-06.6: Thêm Dàn\nPC vào Giỏ"),
        (33,   4.5,  34, 15.5, "UC-06.7: Xuất Báo giá\nChuẩn In A4 / PDF"),
    ]
    left_links = [(11.2, 56, 16, 80.5), (11.2, 53, 16, 57.5), (11.2, 49, 16, 34.5), (11.2, 45, 33, 12.5)]
    right_links = [(88.8, 52, 84, 57.5)]
    rel_links = [
        (44.5, 80.5, 55.5, 80.5, "«include»", (0, 3.8)),
        (55.5, 57.5, 44.5, 57.5, "«extend»", (0, 3.8)),
        (44.5, 34.5, 55.5, 34.5, "«extend»", (0, 3.8)),
    ]
    render_subsystem_usecase(
        "06_use_case_build_pc", "Use Case Build PC",
        "Khách\nhàng", "Trợ lý\nAI PC", cases, left_links, right_links, rel_links
    )

# DIAGRAM 7: USE CASE QUẢN TRỊ ĐA KHO HÀNG (SƠ ĐỒ 2.6)
def build_diag_07():
    cases = [
        (16, 72.5, 28.5, 16, "UC-07.1: Tồn kho\n5 Kho vùng miền"),
        (55.5, 72.5, 28.5, 16, "UC-07.2: Nhập hàng\n& Phân bổ Kho"),
        (16, 49.5, 28.5, 16, "UC-07.3: Xuất kho &\nHoàn kho Hủy đơn"),
        (55.5, 49.5, 28.5, 16, "UC-07.4: Điều chuyển\nHàng Liên kho"),
        (16, 26.5, 28.5, 16, "UC-07.5: Định tuyến\nKho gần nhất"),
        (55.5, 26.5, 28.5, 16, "UC-07.6: Cảnh báo\nSức chứa Pallet"),
        (33,   4.5,  34, 15.5, "UC-07.7: Đối soát\nĐồng bộ 2 CSDL"),
    ]
    left_links = [(11.2, 56, 16, 80.5), (11.2, 53, 16, 57.5), (11.2, 49, 16, 34.5), (11.2, 45, 33, 12.5)]
    right_links = [(88.8, 56, 84, 80.5), (88.8, 53, 84, 57.5), (88.8, 49, 84, 34.5), (88.8, 45, 67, 12.5)]
    rel_links = [
        (44.5, 57.5, 55.5, 57.5, "«extend»", (0, 3.8)),
        (30.25, 42.5, 30.25, 49.5, "«include»", (8.2, 0)),
    ]
    render_subsystem_usecase(
        "07_use_case_quan_ly_da_kho", "Use Case Quản trị Đa kho",
        "Quản lý\nkho", "Quản trị\n(Admin)", cases, left_links, right_links, rel_links
    )

# DIAGRAM 8: USE CASE GIÁM SÁT IOT CONTAINER & WEBGIS (SƠ ĐỒ 2.7)
def build_diag_08():
    cases = [
        (16, 72.5, 28.5, 16, "UC-08.1: Xác thực\nMã Container IoT"),
        (55.5, 72.5, 28.5, 16, "UC-08.2: Thu nhận\nNhiệt, Ẩm, Sốc"),
        (16, 49.5, 28.5, 16, "UC-08.3: Lưu Tọa độ\nPostGIS Spatial"),
        (55.5, 49.5, 28.5, 16, "UC-08.4: Hiển thị Xe\ntrên Bản đồ GIS"),
        (16, 26.5, 28.5, 16, "UC-08.5: Phát hiện\nNhiệt >34°C / >2G"),
        (55.5, 26.5, 28.5, 16, "UC-08.6: Báo động\n& Xử lý từ xa"),
        (33,   4.5,  34, 15.5, "UC-08.7: Truy xuất\nNhật ký Hành trình"),
    ]
    left_links = [(11.2, 56, 16, 80.5), (11.2, 53, 16, 57.5), (11.2, 49, 16, 34.5)]
    right_links = [(88.8, 56, 84, 80.5), (88.8, 53, 84, 57.5), (88.8, 49, 84, 34.5), (88.8, 45, 67, 12.5)]
    rel_links = [
        (44.5, 80.5, 55.5, 80.5, "«include»", (0, 3.8)),
        (44.5, 34.5, 55.5, 34.5, "«include»", (0, 3.8)),
    ]
    render_subsystem_usecase(
        "08_use_case_giam_sat_iot_gis", "Use Case Giám sát IoT & WebGIS",
        "Cảm biến\nESP32", "Điều phối\n& Admin", cases, left_links, right_links, rel_links
    )

# DIAGRAM 9: USE CASE DỊCH VỤ SỬA CHỮA & ĐÁNH GIÁ (SƠ ĐỒ 2.8)
def build_diag_09():
    cases = [
        (16, 72.5, 28.5, 16, "UC-09.1: Đặt lịch\nSửa chữa & Bảo trì"),
        (55.5, 72.5, 28.5, 16, "UC-09.2: Cập nhật\nTiến độ kỹ thuật"),
        (16, 49.5, 28.5, 16, "UC-09.3: Tra cứu\nPhiếu sửa 5 bước"),
        (55.5, 49.5, 28.5, 16, "UC-09.4: Tra cứu\nBảo hành Serial"),
        (16, 26.5, 28.5, 16, "UC-09.5: Đánh giá\n(1 lần / SP)"),
        (55.5, 26.5, 28.5, 16, "UC-09.6: Chặn gửi\nĐánh giá lặp"),
        (33,   4.5,  34, 15.5, "UC-09.7: Tính Điểm\nSao & Nhãn Đã mua"),
    ]
    left_links = [(11.2, 56, 16, 80.5), (11.2, 53, 16, 57.5), (11.2, 49, 16, 34.5)]
    right_links = [(88.8, 56, 84, 80.5), (88.8, 53, 84, 57.5), (88.8, 49, 84, 34.5), (88.8, 45, 67, 12.5)]
    rel_links = [
        (44.5, 80.5, 55.5, 80.5, "«include»", (0, 3.8)),
        (44.5, 34.5, 55.5, 34.5, "«include»", (0, 3.8)),
    ]
    render_subsystem_usecase(
        "09_use_case_dich_vu_sua_chua_danh_gia", "Use Case Dịch vụ Sửa chữa & Đánh giá",
        "Khách\nhàng", "Kỹ thuật\n& Admin", cases, left_links, right_links, rel_links
    )

# =========================================================================
# DIAGRAM 10: BIỂU ĐỒ LỚP PHÂN TÍCH BCE (SƠ ĐỒ 2.9)
# =========================================================================
def build_diag_10():
    name = "10_bieu_do_lop_phan_tich_bce"
    mx, root = new_drawio("Biểu đồ Lớp Phân tích BCE")
    save_drawio_file(mx, name)

    fig, ax = setup_canvas()
    # Column headers
    draw_box(ax, 1,  90, 30, 8, "GIAO DIỆN (BOUNDARY)", bg='#cbd5e1', fontsize=12.4, bold=True, rounded=False)
    draw_box(ax, 35, 90, 30, 8, "ĐIỀU KHIỂN (CONTROL)", bg='#cbd5e1', fontsize=12.4, bold=True, rounded=False)
    draw_box(ax, 69, 90, 30, 8, "THỰC THỂ (ENTITY)", bg='#cbd5e1', fontsize=12.4, bold=True, rounded=False)

    # Row 1: Order & Payment
    draw_class_box(ax, 1, 61, 30, 26, "«boundary»\nOrderCheckoutView",
                   "+ renderCart()\n+ selectShipping()\n+ showVNPayQR()", fontsize_hdr=13.0, fontsize_body=12.5, header_ratio=0.36)
    draw_class_box(ax, 35, 61, 30, 26, "«control»\nOrderService",
                   "+ createOrder()\n+ deductStock()\n+ restoreStock()", fontsize_hdr=13.0, fontsize_body=12.5, header_ratio=0.36)
    draw_class_box(ax, 69, 61, 30, 26, "«entity»\nOrder & OrderItem",
                   "- orderCode: String\n- total: Decimal\n- whCode: String", fontsize_hdr=13.0, fontsize_body=12.5, header_ratio=0.36)

    # Row 2: Build PC & Compatibility
    draw_class_box(ax, 1, 32, 30, 26, "«boundary»\nPCBuilderView",
                   "+ select8Slots()\n+ renderAlerts()\n+ printQuoteA4()", fontsize_hdr=13.0, fontsize_body=12.5, header_ratio=0.36)
    draw_class_box(ax, 35, 32, 30, 26, "«control»\nPCBuilderService",
                   "+ check7Rules()\n+ calcPsuWatt()\n+ aiRecommend()", fontsize_hdr=13.0, fontsize_body=12.5, header_ratio=0.36)
    draw_class_box(ax, 69, 32, 30, 26, "«entity»\nProduct & Spec",
                   "- sku, name: String\n- socket, ram: String\n- tdpWatt: Int", fontsize_hdr=13.0, fontsize_body=12.5, header_ratio=0.36)

    # Row 3: Multi-Warehouse GIS & IoT
    draw_class_box(ax, 1, 3, 30, 26, "«boundary»\nWarehouseGISView",
                   "+ renderMapGIS()\n+ streamIoTData()\n+ transferStock()", fontsize_hdr=13.0, fontsize_body=12.5, header_ratio=0.36)
    draw_class_box(ax, 35, 3, 30, 26, "«control»\nWarehouseIoTService",
                   "+ transferStock()\n+ checkIoTAlert()\n+ syncDualDB()", fontsize_hdr=13.0, fontsize_body=12.5, header_ratio=0.36)
    draw_class_box(ax, 69, 3, 30, 26, "«entity»\nWarehouse & IoT",
                   "- whCode: String\n- lat, lng: Double\n- tempC, shockG", fontsize_hdr=13.0, fontsize_body=12.5, header_ratio=0.36)

    # Horizontal arrows
    for y_mid in [74, 45, 16]:
        draw_arrow(ax, 31, y_mid, 35, y_mid)
        draw_arrow(ax, 65, y_mid, 69, y_mid)

    save_fig(fig, name)

# =========================================================================
# DIAGRAM 11: BIỂU ĐỒ TRẠNG THÁI ĐƠN HÀNG & IOT (SƠ ĐỒ 2.10)
# =========================================================================
def build_diag_11():
    name = "11_bieu_do_trang_thai_state_machine"
    mx, root = new_drawio("Biểu đồ Trạng thái Đơn hàng & IoT")
    save_drawio_file(mx, name)

    fig, ax = setup_canvas()
    # Top Box: Order Lifecycle
    draw_box(ax, 0.8, 52, 98.4, 46.5, "", bg='#ffffff', stroke='#64748b', lw=1.4, rounded=False)
    ax.text(50, 94.5, "1. VÒNG ĐỜI TRẠNG THÁI ĐƠN HÀNG (ORDER LIFECYCLE)", fontsize=13.2, fontweight='bold', ha='center')

    c_start = Circle((3.5, 79), 1.7, facecolor='#000000', edgecolor='#000000')
    ax.add_patch(c_start)

    draw_box(ax, 8.0,  69, 20.0, 20, "CHO_XU_LY\n(Trừ tồn kho\ntại kho vùng)", bg='#f8fafc', fontsize=12.2, bold=True)
    draw_box(ax, 32.0, 69, 22.0, 20, "DA_THANH_TOAN\n(Xác thực QR\nVNPAY / MoMo)", bg='#f8fafc', fontsize=12.2, bold=True)
    draw_box(ax, 58.0, 69, 18.0, 20, "DANG_GIAO\n(Vận đơn\nGHTK / GHN)", bg='#f8fafc', fontsize=12.2, bold=True)
    draw_box(ax, 80.0, 69, 18.0, 20, "HOAN_THANH\n(Mở Review\n& Bảo hành)", bg='#e2e8f0', fontsize=12.2, bold=True)

    # Cancelled state
    draw_box(ax, 34.0, 53.5, 34.0, 11.5, "DA_HUY (Hoàn trả tồn kho)", bg='#fff1f2', fontsize=12.5, bold=True)

    draw_arrow(ax, 5.2, 79, 8.0, 79)
    draw_arrow(ax, 28.0, 79, 32.0, 79)
    draw_arrow(ax, 54.0, 79, 58.0, 79)
    draw_arrow(ax, 76.0, 79, 80.0, 79)
    draw_arrow(ax, 18.0, 69, 34.0, 59.2, "Hủy đơn", dashed=True, label_offset=(-5.5, -2.5), fontsize=12.2)

    # Bottom Box: IoT Device Lifecycle
    draw_box(ax, 0.8, 1.5, 98.4, 46.5, "", bg='#ffffff', stroke='#64748b', lw=1.4, rounded=False)
    ax.text(50, 44, "2. VÒNG ĐỜI TRẠNG THÁI CONTAINER IOT (TELEMATICS)", fontsize=13.2, fontweight='bold', ha='center')

    c_start2 = Circle((3.5, 20), 1.7, facecolor='#000000', edgecolor='#000000')
    ax.add_patch(c_start2)

    draw_box(ax, 8.0,  10, 20.0, 20, "KHOI_HANH\n(Nạp lộ trình\n& Khóa cửa)", bg='#f8fafc', fontsize=12.2, bold=True)
    draw_box(ax, 32.0, 10, 22.0, 20, "VAN_CHUYEN\n(Truyền GPS,\nNhiệt, Ẩm)", bg='#f8fafc', fontsize=12.2, bold=True)
    draw_box(ax, 58.0, 10, 18.5, 20, "CANH_BAO\n(Nhiệt >34°C\nSốc >2.0G)", bg='#fff1f2', fontsize=12.2, bold=True)
    draw_box(ax, 80.5, 10, 17.5, 20, "CAP_BEN\n(Nhập kho\nan toàn)", bg='#e2e8f0', fontsize=12.2, bold=True)

    draw_arrow(ax, 5.2, 20, 8.0, 20)
    draw_arrow(ax, 28.0, 20, 32.0, 20)
    draw_arrow(ax, 54.0, 23, 58.0, 23)
    draw_arrow(ax, 58.0, 16, 54.0, 16, dashed=True)
    ax.plot([43, 43, 89.2], [30, 36.5, 36.5], color='#000000', lw=1.6)
    draw_arrow(ax, 89.2, 36.5, 89.2, 30)
    ax.text(66, 39.5, "Đến kho đích (100% lộ trình)", fontsize=12.5, fontweight='bold', ha='center', va='center')

    save_fig(fig, name)

# =========================================================================
# DIAGRAM 12: ACTIVITY ĐẶT HÀNG & THANH TOÁN (SƠ ĐỒ 2.11)
# =========================================================================
def build_diag_12():
    name = "12_activity_dat_hang_thanh_toan"
    mx, root = new_drawio("Activity Đặt hàng & Thanh toán")
    save_drawio_file(mx, name)

    fig, ax = setup_canvas()
    c_start = Circle((3.5, 84), 1.8, facecolor='#000000', edgecolor='#000000')
    ax.add_patch(c_start)

    draw_box(ax, 8.5, 74, 26.5, 20, "1. Kiểm tra Giỏ\n& Áp mã Voucher", bg='#f8fafc', fontsize=12.8, bold=True)
    draw_box(ax, 38.5, 74, 27.5, 20, "2. Chọn Giao tận nơi\nhoặc Nhận tại kho\n& Tính phí GHTK", bg='#f8fafc', fontsize=12.6, bold=True)
    draw_box(ax, 69.5, 74, 28.5, 20, "3. Trừ Tồn kho vùng\n(SQL & PostgreSQL)\n& Lưu đơn hàng", bg='#f8fafc', fontsize=12.6, bold=True)

    draw_arrow(ax, 5.3, 84, 8.5, 84)
    draw_arrow(ax, 35.0, 84, 38.5, 84)
    draw_arrow(ax, 66.0, 84, 69.5, 84)

    # Middle flow: Decision Payment Method
    draw_diamond(ax, 70, 40, 28, 24, "Chọn Hình thức\nThanh toán?", fontsize=12.4)
    draw_arrow(ax, 84, 74, 84, 64)

    # Branch COD
    draw_box(ax, 37, 42, 27, 20, "4a. Ghi nhận COD\n& Cấp mã vận đơn", bg='#f8fafc', fontsize=12.8, bold=True)
    draw_arrow(ax, 70, 52, 64, 52, "COD", label_offset=(0, 3.6), fontsize=12.2)

    # Branch VNPAY / MoMo
    draw_box(ax, 68, 6, 30, 22, "4b. Ký số HMAC &\nHiển thị Mã QR\nVNPAY / MoMo", bg='#f8fafc', fontsize=12.8, bold=True)
    draw_arrow(ax, 84, 40, 84, 28, "QR", label_offset=(4.5, 0), fontsize=12.5)

    # Diamond IPN Verification
    draw_diamond(ax, 36, 5, 26, 24, "Chữ ký IPN\nHợp lệ (00)?", fontsize=12.4)
    draw_arrow(ax, 68, 17, 62, 17)

    # Cancel / Restore stock
    draw_box(ax, 2, 6, 27, 22, "5b. Hủy đơn hàng\n& Tự động Hoàn trả\nTồn kho vùng", bg='#fff1f2', fontsize=12.6, bold=True)
    draw_arrow(ax, 36, 17, 29, 17, "Hủy", dashed=True, label_offset=(0, 3.6), fontsize=12.2)

    # Success Final
    draw_box(ax, 2, 42, 28, 20, "5a. Đã Thanh toán\nXuất Hóa đơn VAT", bg='#ecfdf5', fontsize=12.8, bold=True)
    draw_arrow(ax, 49, 29, 16, 42, "OK (00)", label_offset=(6, 2.8), fontsize=12.2)
    draw_arrow(ax, 37, 52, 30, 52)

    save_fig(fig, name)

# =========================================================================
# DIAGRAM 13: ACTIVITY KIỂM TRA 7 QUY TẮC BUILD PC (SƠ ĐỒ 2.12)
# =========================================================================
def build_diag_13():
    name = "13_activity_kiem_tra_7_quy_tac_build_pc"
    mx, root = new_drawio("Activity Kiểm tra 7 quy tắc Build PC")
    save_drawio_file(mx, name)

    fig, ax = setup_canvas()
    c_start = Circle((3.0, 50), 1.8, facecolor='#000000', edgecolor='#000000')
    ax.add_patch(c_start)

    draw_box(ax, 7.0, 36, 18.0, 28, "Tiếp nhận\n8 Linh kiện\nBuild PC &\nĐọc dữ liệu\nspecs_json", bg='#e2e8f0', fontsize=12.5, bold=True)
    draw_arrow(ax, 4.8, 50, 7.0, 50)

    # 4 Parallel rule blocks filling y = 3..97 with generous width w=36
    rules = [
        (28.5, 76, 35.5, 20, "Luật 1 & 2 (Socket & RAM):\n• Socket CPU == Mainboard\n• Chuẩn RAM khớp Main"),
        (28.5, 52, 35.5, 20, "Luật 3 & 4 (Kích thước):\n• Form Mainboard <= Case\n• Chiều dài VGA <= Case"),
        (28.5, 28, 35.5, 20, "Luật 5 & 6 (Tản & Nguồn):\n• Ngàm Tản khớp Socket\n• PSU >= (TDP+75)*1.25"),
        (28.5, 4,  35.5, 20, "Luật 7 (Nghẽn cổ chai):\n• Tỷ số CPU / GPU Tier\n• Độ nghẽn 1080p/2K/4K"),
    ]
    for x, y, w, h, t in rules:
        draw_box(ax, x, y, w, h, t, bg='#f8fafc', fontsize=12.2, bold=True)
        draw_arrow(ax, 25.0, 50, x, y + h/2)

    # Decision Diamond
    draw_diamond(ax, 67.5, 37, 21.0, 26, "Phát hiện\nXung đột?", fontsize=12.5)
    for x, y, w, h, _ in rules:
        draw_arrow(ax, x + w, y + h/2, 67.5, 50)

    # Conflict branch (Top Right)
    draw_box(ax, 68.5, 73, 29.5, 23, "Phát Cảnh báo Đỏ\nChỉ rõ cặp xung đột\n& Gợi ý đổi linh kiện", bg='#fff1f2', fontsize=12.5, bold=True)
    draw_arrow(ax, 78.0, 63, 83.2, 73, "Có lỗi", label_offset=(5, 0), fontsize=12.2)

    # Compatible branch (Bottom Right)
    draw_box(ax, 68.5, 4, 29.5, 23, "Tương thích 100%\nƯớc tính điểm FPS &\nXuất Báo giá In A4", bg='#ecfdf5', fontsize=12.5, bold=True)
    draw_arrow(ax, 78.0, 37, 83.2, 27, "Hợp lệ", label_offset=(5, 0), fontsize=12.2)

    save_fig(fig, name)

# =========================================================================
# DIAGRAM 14: ACTIVITY ĐIỀU PHỐI ĐA KHO & KHÓA LẠC QUAN (SƠ ĐỒ 2.13)
# =========================================================================
def build_diag_14():
    name = "14_activity_dieu_phoi_da_kho_optimistic_lock"
    mx, root = new_drawio("Activity Điều phối Đa kho & Khóa lạc quan")
    save_drawio_file(mx, name)

    fig, ax = setup_canvas()
    c_start = Circle((4.5, 84), 2.0, facecolor='#000000', edgecolor='#000000')
    ax.add_patch(c_start)

    draw_box(ax, 10, 74, 25, 20, "1. Nhận Đơn hàng\n& Tỉnh/Thành nhận\nhoặc Kho BOPIS", bg='#f8fafc', fontsize=12.8, bold=True)
    draw_box(ax, 39, 74, 27, 20, "2. Định tuyến Kho\ngần nhất (WH-HCM,\nHN, DN, HP, CT)", bg='#f8fafc', fontsize=12.8, bold=True)
    draw_box(ax, 70, 74, 28, 20, "3. Đọc Tồn kho vùng\n& Số hiệu Version\n(Khóa lạc quan)", bg='#f8fafc', fontsize=12.8, bold=True)

    draw_arrow(ax, 6.5, 84, 10, 84)
    draw_arrow(ax, 35, 84, 39, 84)
    draw_arrow(ax, 66, 84, 70, 84)

    # Decision Stock >= Qty
    draw_diamond(ax, 70, 40, 28, 24, "Tồn kho vùng\n>= Số lượng?", fontsize=12.5)
    draw_arrow(ax, 84, 74, 84, 64)

    # Fallback neighbor warehouse
    draw_box(ax, 36, 42, 28, 20, "4b. Trừ phần thiếu\nsang Kho lân cận &\nĐiều chuyển bù", bg='#fffbeb', fontsize=12.6, bold=True)
    draw_arrow(ax, 70, 52, 64, 52, "Thiếu", dashed=True, label_offset=(0, 3.6), fontsize=12.2)
    draw_arrow(ax, 50, 62, 82, 74, "Kho kế tiếp", dashed=True, label_offset=(-6, 2.8), fontsize=12.2)

    # Atomic Update with Optimistic Lock
    draw_box(ax, 67, 5, 31, 23, "4a. Trừ tồn kho Atomic:\nSET stock = stock - qty,\nversion = version + 1", bg='#f8fafc', fontsize=12.6, bold=True)
    draw_arrow(ax, 84, 40, 84, 28, "Đủ", label_offset=(4.5, 0), fontsize=12.5)

    # Verify rows affected == 1
    draw_diamond(ax, 35, 4, 26, 25, "Cập nhật OK\n(Rows == 1)?", fontsize=12.5)
    draw_arrow(ax, 67, 16.5, 61, 16.5)

    # Complete
    draw_box(ax, 2, 5, 27, 23, "5. Đồng bộ 2 CSDL\n(total_stock) &\nHoàn tất Xuất kho", bg='#ecfdf5', fontsize=12.8, bold=True)
    draw_arrow(ax, 35, 16.5, 29, 16.5, "OK", label_offset=(0, 3.6), fontsize=12.2)

    save_fig(fig, name)

# =========================================================================
# DIAGRAM 15: ACTIVITY TELEMETRY IOT & CẢNH BÁO (SƠ ĐỒ 2.14)
# =========================================================================
def build_diag_15():
    name = "15_activity_telemetry_iot_canh_bao"
    mx, root = new_drawio("Activity Telemetry IoT & Cảnh báo")
    save_drawio_file(mx, name)

    fig, ax = setup_canvas()
    c_start = Circle((3.5, 83), 1.8, facecolor='#000000', edgecolor='#000000')
    ax.add_patch(c_start)

    draw_box(ax, 8.5, 73, 27.0, 20, "1. Cảm biến đọc GPS,\nNhiệt độ, Độ ẩm\n& Gia tốc Sốc (G)", bg='#f8fafc', fontsize=12.5, bold=True)
    draw_box(ax, 39.0, 73, 27.0, 20, "2. Đóng gói JSON\nkèm Mã Container\n(Chu kỳ 3.5 giây)", bg='#f8fafc', fontsize=12.5, bold=True)
    draw_box(ax, 69.5, 73, 28.5, 20, "3. Lưu Tọa độ GPS\nGEOMETRY(Point)\nvào PostgreSQL", bg='#f8fafc', fontsize=12.5, bold=True)

    draw_arrow(ax, 5.3, 83, 8.5, 83)
    draw_arrow(ax, 35.5, 83, 39.0, 83)
    draw_arrow(ax, 66.0, 83, 69.5, 83)

    # Threshold check diamond
    draw_diamond(ax, 33.5, 34, 33.0, 28, "Nhiệt > 34°C\nHOẶC\nSốc > 2.0G?", fontsize=12.5)
    draw_arrow(ax, 83.7, 73, 66.5, 48, "Kiểm tra", label_offset=(7, 3.0), fontsize=12.2)

    # Danger Alert branch (Left)
    draw_box(ax, 2, 38, 26.5, 21, "4a. Bật Cờ Báo động\nĐổi Marker Đỏ trên\nBản đồ WebGIS", bg='#fff1f2', fontsize=12.5, bold=True)
    draw_arrow(ax, 33.5, 48, 28.5, 48, "Vượt", label_offset=(0, 3.6), fontsize=12.2)

    draw_box(ax, 2, 5, 26.5, 21, "5a. Điều phối viên\nKhắc phục từ xa &\nGhi nhật ký Sự cố", bg='#fffbeb', fontsize=12.5, bold=True)
    draw_arrow(ax, 15.25, 38, 15.25, 26)

    # Safe branch (Bottom Right)
    draw_box(ax, 67, 5, 31, 21, "4b. Giữ Marker Xanh\nCập nhật % Lộ trình\nlên Bản đồ Leaflet", bg='#ecfdf5', fontsize=12.5, bold=True)
    draw_arrow(ax, 50, 34, 82.5, 26, "An toàn", label_offset=(8, 2.8), fontsize=12.2)
    draw_arrow(ax, 28.5, 15.5, 67, 15.5, "Đã xử lý", dashed=True, label_offset=(0, 3.6), fontsize=12.2)

    save_fig(fig, name)

# =========================================================================
# HELPER FOR SEQUENCE DIAGRAMS (DIAGRAMS 16, 17, 18, 19, 20) - 12.5-13pt
# =========================================================================
def render_sequence_diagram(name, drawio_title, roles, messages):
    mx, root = new_drawio(drawio_title)
    save_drawio_file(mx, name)

    fig, ax = setup_canvas()
    box_w = 18.6
    for x, label in roles:
        draw_box(ax, x - box_w/2, 87, box_w, 11.5, label, bg='#e2e8f0', fontsize=12.4, bold=True, rounded=False)
        ax.plot([x, x], [87, 11.5], color='#334155', lw=1.5, ls='--')
        act_rect = Rectangle((x - 0.9, 13), 1.8, 72.5, facecolor='#f1f5f9', edgecolor='#000000', lw=1.1)
        ax.add_patch(act_rect)
        draw_box(ax, x - box_w/2, 1, box_w, 10.5, label, bg='#e2e8f0', fontsize=12.2, bold=True, rounded=False)

    n = len(messages)
    for idx, (x1, x2, text, is_dashed) in enumerate(messages):
        y = 81.5 - idx * (65.5 / max(1, n - 1))
        if x1 == x2:
            if x1 >= 65:
                ax.plot([x1 - 0.9, x1 - 5.8, x1 - 5.8, x1 - 1.1], [y + 1.2, y + 1.2, y - 1.8, y - 1.8], color='#000000', lw=1.5)
                ax.annotate("", xy=(x1 - 0.9, y - 1.8), xytext=(x1 - 2.5, y - 1.8),
                            arrowprops=dict(arrowstyle="->", color="#000000", lw=1.5))
                ax.text(x1 - 6.4, y - 0.3, text, fontsize=12.4, fontweight='bold', ha='right', va='center',
                        bbox=dict(boxstyle='round,pad=0.14', facecolor='#ffffff', edgecolor='none'))
            else:
                ax.plot([x1 + 0.9, x1 + 5.8, x1 + 5.8, x1 + 1.1], [y + 1.2, y + 1.2, y - 1.8, y - 1.8], color='#000000', lw=1.5)
                ax.annotate("", xy=(x1 + 0.9, y - 1.8), xytext=(x1 + 2.5, y - 1.8),
                            arrowprops=dict(arrowstyle="->", color="#000000", lw=1.5))
                ax.text(x1 + 6.4, y - 0.3, text, fontsize=12.4, fontweight='bold', ha='left', va='center',
                        bbox=dict(boxstyle='round,pad=0.14', facecolor='#ffffff', edgecolor='none'))
        else:
            start_x = x1 + 0.9 if x2 > x1 else x1 - 0.9
            end_x = x2 - 0.9 if x2 > x1 else x2 + 0.9
            x_off = 5.5 if min(x1, x2) == 10 and max(x1, x2) == 30 and len(text) > 22 else 0
            draw_arrow(ax, start_x, y, end_x, y, text, dashed=is_dashed, label_offset=(x_off, 2.4), fontsize=12.4)

    save_fig(fig, name)

# DIAGRAM 16: SEQUENCE ĐĂNG NHẬP JWT & RBAC (SƠ ĐỒ 2.15)
def build_diag_16():
    roles = [
        (10, "Khách hàng\n(Browser)"),
        (30, "Auth\nController"),
        (50, "Auth\nService"),
        (70, "SQL Server\n(Users)"),
        (90, "JwtToken\nProvider"),
    ]
    messages = [
        (10, 30, "1: POST /api/auth/login", False),
        (30, 50, "2: authenticate(user, pass)", False),
        (50, 70, "3: SELECT * FROM Users", False),
        (70, 50, "4: Trả về User & Role RBAC", True),
        (50, 50, "5: Kiểm tra mật khẩu / OAuth", False),
        (50, 90, "6: generateJwtToken(user)", False),
        (90, 30, "7: Chuỗi JWT HMAC-SHA256", True),
        (30, 10, "8: 200 OK {token, profile}", True),
    ]
    render_sequence_diagram("16_sequence_dang_nhap_jwt_rbac", "Sequence Đăng nhập JWT & RBAC", roles, messages)

# DIAGRAM 17: SEQUENCE ĐẶT HÀNG & XÁC THỰC VNPAY IPN (SƠ ĐỒ 2.16)
def build_diag_17():
    roles = [
        (10, "Khách\nhàng"),
        (30, "CartOrder\nController"),
        (50, "Order\nService"),
        (70, "Payment\nService"),
        (90, "Cổng\nVNPAY"),
    ]
    messages = [
        (10, 30, "1: POST /api/orders (VNPAY)", False),
        (30, 50, "2: createOrderAndDeduct()", False),
        (50, 50, "3: Trừ tồn kho vùng gần nhất", False),
        (50, 70, "4: initVNPayQr(orderCode)", False),
        (70, 90, "5: Ký số HMAC-SHA512", False),
        (90, 10, "6: Hiển thị Mã QR VNPAY", True),
        (90, 70, "7: Callback IPN (Code = 00)", False),
        (70, 50, "8: Cập nhật DA_THANH_TOAN", False),
        (50, 10, "9: Xuất Hóa đơn Điện tử VAT", True),
    ]
    render_sequence_diagram("17_sequence_dat_hang_vnpay_ipn", "Sequence Đặt hàng & VNPAY IPN", roles, messages)

# DIAGRAM 18: SEQUENCE KIỂM TRA TƯƠNG THÍCH BUILD PC (SƠ ĐỒ 2.17)
def build_diag_18():
    roles = [
        (10, "Khách\nhàng"),
        (30, "Giao diện\nBuild PC"),
        (50, "PCBuilder\nController"),
        (70, "PCBuilder\nService"),
        (90, "SQL Server\n(Products)"),
    ]
    messages = [
        (10, 30, "1: Chọn 8 khe linh kiện PC", False),
        (30, 50, "2: POST /check-compatibility", False),
        (50, 70, "3: evaluate7Rules(partIds)", False),
        (70, 90, "4: Truy vấn specs_json", False),
        (90, 70, "5: Socket, RAM, TDP, Case", True),
        (70, 70, "6: Kiểm tra 7 luật & Nguồn PSU", False),
        (70, 70, "7: Tính Bottleneck & Điểm FPS", False),
        (70, 30, "8: Kết quả & Cảnh báo xung đột", True),
        (30, 10, "9: Hiển thị & In Báo giá A4", True),
    ]
    render_sequence_diagram("18_sequence_build_pc_psu_headroom", "Sequence Kiểm tra Build PC", roles, messages)

# DIAGRAM 19: SEQUENCE ĐÁNH GIÁ SẢN PHẨM 1 LẦN DUY NHẤT (SƠ ĐỒ 2.18)
def build_diag_19():
    roles = [
        (10, "Khách\nhàng"),
        (30, "Product\nController"),
        (50, "Product\nService"),
        (70, "Order\nService"),
        (90, "SQL Server\n(Reviews)"),
    ]
    messages = [
        (10, 30, "1: GET /products/{id}/reviews", False),
        (30, 50, "2: hasUserReviewedProduct()", False),
        (50, 90, "3: Kiểm tra UQ(prod, user)", False),
        (90, 10, "4: Trả về alreadyReviewed", True),
        (10, 30, "5: POST /reviews (5 sao)", False),
        (30, 50, "6: Chặn nếu đã đánh giá", False),
        (50, 70, "7: Kiểm tra nhãn Đã mua hàng", False),
        (50, 90, "8: Lưu Review & Tính điểm sao", False),
        (90, 10, "9: Hiển thị & Khóa form lần 2", True),
    ]
    render_sequence_diagram("19_sequence_danh_gia_1_lan_duy_nhat", "Sequence Đánh giá 1 lần duy nhất", roles, messages)

# DIAGRAM 20: SEQUENCE TELEMETRY IOT & WEBGIS LEAFLET (SƠ ĐỒ 2.19)
def build_diag_20():
    roles = [
        (10, "Cảm biến\nContainer"),
        (30, "Warehouse\nController"),
        (50, "IoTContainer\nService"),
        (70, "PostgreSQL\nPostGIS"),
        (90, "Bản đồ\nLeaflet GIS"),
    ]
    messages = [
        (10, 30, "1: Gói tin GPS, Nhiệt, Ẩm, Sốc", False),
        (30, 50, "2: processTelemetry(payload)", False),
        (50, 70, "3: UPDATE Container_Fleet_IoT", False),
        (70, 50, "4: Đã lưu tọa độ PostGIS", True),
        (50, 50, "5: So sánh Nhiệt >34°C / >2G", False),
        (50, 90, "6: Đồng bộ tọa độ & Cảnh báo", True),
        (90, 90, "7: Di chuyển xe & Báo động Đỏ", False),
        (90, 50, "8: Điều phối bấm Khắc phục", False),
        (50, 70, "9: Đặt lại trạng thái An toàn", True),
    ]
    render_sequence_diagram("20_sequence_iot_esp32_webgis_leaflet", "Sequence Telemetry IoT & WebGIS", roles, messages)

# =========================================================================
# DIAGRAM 21: BIỂU ĐỒ LỚP THIẾT KẾ CHI TIẾT (SƠ ĐỒ 2.20 - 13pt)
# =========================================================================
def build_diag_21():
    name = "21_bieu_do_lop_thiet_ke_detailed_class"
    mx, root = new_drawio("Biểu đồ Lớp Thiết kế Chi tiết")
    save_drawio_file(mx, name)

    fig, ax = setup_canvas(8.4, 6.1)
    # Row 1: 3 Core Commerce Classes (w = 31, y = 53..97)
    row1 = [
        (1, 53, 30.5, 44, "«RestController»\nCartOrderController",
         "+ getProducts()\n+ createOrder(req)\n+ cancelOrder(code)\n+ getInvoiceVat()"),
        (34.75, 53, 30.5, 44, "«Service»\nOrder & PaymentSvc",
         "+ createOrder()\n+ deductStock()\n+ restoreStock()\n+ signHmacSha512()"),
        (68.5, 53, 30.5, 44, "«Entity»\nOrder & Product",
         "- orderCode: String\n- total: Double\n- status: String\n- whStock: Map"),
    ]
    for x, y, w, h, hdr, body in row1:
        draw_class_box(ax, x, y, w, h, hdr, body, fontsize_hdr=13.0, fontsize_body=12.6, header_ratio=0.32)

    # Row 2: 3 Core Build PC & GIS IoT Classes (w = 31, y = 3..47)
    row2 = [
        (1, 3, 30.5, 44, "«RestController»\nPC & GISController",
         "+ check7Rules()\n+ aiRecommend()\n+ transferStock()\n+ syncDatabases()"),
        (34.75, 3, 30.5, 44, "«Service»\nPC & WarehouseSvc",
         "+ checkCompatibility()\n+ calcPsuAndFps()\n+ stepContainerIoT()\n+ reconcileDualDB()"),
        (68.5, 3, 30.5, 44, "«Entity»\nWarehouse & IoT",
         "- whCode: String\n- lat, lng: Double\n- tempC: Double\n- shockG: Double"),
    ]
    for x, y, w, h, hdr, body in row2:
        draw_class_box(ax, x, y, w, h, hdr, body, fontsize_hdr=13.0, fontsize_body=12.6, header_ratio=0.32)

    # Arrows
    for y_mid in [75, 25]:
        draw_arrow(ax, 31.5, y_mid, 34.75, y_mid)
        draw_arrow(ax, 65.25, y_mid, 68.5, y_mid)
    draw_arrow(ax, 50, 53, 50, 47, dashed=True)
    draw_arrow(ax, 83.75, 53, 83.75, 47, dashed=True)

    save_fig(fig, name)

# =========================================================================
# DIAGRAM 22: SƠ ĐỒ THỰC THỂ QUAN HỆ ERD (SƠ ĐỒ 2.21 - 13pt)
# =========================================================================
def build_diag_22():
    name = "22_so_do_thuc_the_quan_he_erd"
    mx, root = new_drawio("Sơ đồ Thực thể Quan hệ ERD")
    save_drawio_file(mx, name)

    fig, ax = setup_canvas(8.5, 6.15)
    # Zone 1 header: SQL Server (Left 2 columns: x = 1..65)
    draw_box(ax, 1, 91.5, 64, 7, "MS SQL SERVER (TechStore_Transactions)", bg='#cbd5e1', fontsize=12.8, bold=True, rounded=False)
    # Zone 2 header: PostgreSQL PostGIS (Right column: x = 68..99)
    draw_box(ax, 68, 91.5, 31, 7, "POSTGRESQL POSTGIS", bg='#bae6fd', fontsize=12.8, bold=True, rounded=False)

    # Row 1 (y = 49..89): 3 large tables across
    draw_class_box(ax, 1, 49, 30, 40, "USERS & REVIEWS\n(PK: user_id)",
                   "• username (UQ)\n• full_name, role\n• review_id (PK)\n• UQ(prod, user)\n• rating (1..5 sao)", fontsize_hdr=12.8, fontsize_body=12.4, header_ratio=0.30)
    draw_class_box(ax, 35, 49, 30, 40, "ORDERS & ITEMS\n(PK: order_id)",
                   "• order_code (UQ)\n• user_id (FK)\n• pickup_wh_id\n• total_amount\n• order_status", fontsize_hdr=12.8, fontsize_body=12.4, header_ratio=0.30)
    draw_class_box(ax, 68, 49, 31, 40, "WAREHOUSES_GIS\n(PK: wh_code)",
                   "• name, region\n• lat, lng (WGS84)\n• geom: POINT\n• total_capacity\n• current_load", fontsize_hdr=12.8, fontsize_body=12.4, header_ratio=0.30)

    # Row 2 (y = 2..42): 3 large tables across
    draw_class_box(ax, 1, 2, 30, 40, "PAYMENTS &\nREPAIR_TICKETS",
                   "• transaction_id\n• order_code (FK)\n• hmac_signature\n• ticket_code (PK)\n• status (5 bước)", fontsize_hdr=12.8, fontsize_body=12.4, header_ratio=0.30)
    draw_class_box(ax, 35, 2, 30, 40, "PRODUCTS\n(PK: product_id)",
                   "• sku (UQ), name\n• category, brand\n• price, clearance\n• specs_json (PC)\n• total_stock: Int", fontsize_hdr=12.8, fontsize_body=12.4, header_ratio=0.30)
    draw_class_box(ax, 68, 2, 31, 40, "WH_INVENTORY &\nCONTAINER_IOT",
                   "• wh_code (FK)\n• product_id (FK)\n• quantity: Int\n• temperature_c\n• shock_g, alert", fontsize_hdr=12.8, fontsize_body=12.4, header_ratio=0.30)

    # Clean non-overlapping relationship arrows in the gaps
    draw_arrow(ax, 31, 69, 35, 69, "1:N", label_offset=(0, 3.5), fontsize=12.2)
    draw_arrow(ax, 50, 42, 50, 49, "1:N", label_offset=(4.8, 0), fontsize=12.2)
    draw_arrow(ax, 35, 22, 31, 22, "1:N", label_offset=(0, 3.5), fontsize=12.2)
    draw_arrow(ax, 22, 49, 42, 42, "1:N", label_offset=(4, 2.2), fontsize=12.2)
    draw_arrow(ax, 83.5, 49, 83.5, 42, "1:N", label_offset=(5.2, 0), fontsize=12.2)
    draw_arrow(ax, 65, 22, 68, 22, "1:N", dashed=True, label_offset=(0, 3.5), fontsize=12.2)

    save_fig(fig, name)

# =========================================================================
# DIAGRAM 23: SƠ ĐỒ ĐIỀU HƯỚNG MÀN HÌNH - SITE MAP (SƠ ĐỒ 2.22 - 13pt)
# =========================================================================
def build_diag_23():
    name = "23_so_do_dieu_huong_form_site_map"
    mx, root = new_drawio("Sơ đồ Điều hướng Màn hình Site Map")
    save_drawio_file(mx, name)

    fig, ax = setup_canvas()
    # Root Home Page
    draw_box(ax, 18, 82, 64, 15, "TRANG CHỦ TECHSTORE (#/home)\nFlash Sale • Tìm kiếm Gợi ý • Danh mục Nhanh", bg='#e2e8f0', fontsize=13.2, bold=True)

    ax.plot([50, 50], [82, 75], color='#000000', lw=1.8)
    ax.plot([10, 90], [75, 75], color='#000000', lw=1.8)

    # Tier 1: 5 Main Functional Views (y = 44..69)
    tier1 = [
        (1,  44, 18.4, 25, "Danh mục\n& Thanh lý\n(#/products)"),
        (21, 44, 18.4, 25, "Công cụ\nBuild PC\n(#/pcbuilder)"),
        (41, 44, 18.4, 25, "Giỏ hàng &\nThanh toán\n(#/cart)"),
        (61, 44, 18.4, 25, "Dịch vụ\nSửa chữa\n(#/repair)"),
        (81, 44, 18.0, 25, "Đa kho GIS\n& Quản trị\n(#/admin)"),
    ]
    for x, y, w, h, t in tier1:
        draw_arrow(ax, x + w/2, 75, x + w/2, y + h)
        draw_box(ax, x, y, w, h, t, bg='#f8fafc', fontsize=12.5, bold=True)

    # Tier 2: 5 Sub-views / Modals (y = 4..34)
    tier2 = [
        (1,  4, 18.4, 30, "Chi tiết SP\n• So sánh 3 SP\n• Review 1 lần"),
        (21, 4, 18.4, 30, "Tư vấn AI\n• Check 7 luật\n• Báo giá A4"),
        (41, 4, 18.4, 30, "VNPAY-QR\n• Ví MoMo\n• Hóa đơn VAT"),
        (61, 4, 18.4, 30, "Tra cứu\n• Phiếu 5 bước\n• Bảo hành S/N"),
        (81, 4, 18.0, 30, "WebGIS\n• 4 Container\n• Đồng bộ DB"),
    ]
    for x, y, w, h, t in tier2:
        draw_arrow(ax, x + w/2, 44, x + w/2, y + h)
        draw_box(ax, x, y, w, h, t, bg='#ffffff', fontsize=12.2, bold=True)

    save_fig(fig, name)

if __name__ == "__main__":
    build_diag_01()
    build_diag_02()
    build_diag_03()
    build_diag_04()
    build_diag_05()
    build_diag_06()
    build_diag_07()
    build_diag_08()
    build_diag_09()
    build_diag_10()
    build_diag_11()
    build_diag_12()
    build_diag_13()
    build_diag_14()
    build_diag_15()
    build_diag_16()
    build_diag_17()
    build_diag_18()
    build_diag_19()
    build_diag_20()
    build_diag_21()
    build_diag_22()
    build_diag_23()
    print("ALL 23 DIAGRAMS GENERATED AT 13-13.5PT FONT SIZE!")
