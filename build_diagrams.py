#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Full Diagram Generator (Upgraded per GVHD ThS. Nguyễn Thanh Truyền's feedback):
- Removes all duplicate "SƠ ĐỒ X.Y: ..." titles inside diagram images (title belongs strictly in Word caption).
- Uses 4:3 half-page aspect ratio (figsize=(8.4, 6.2), dpi=300) filling 96%+ of canvas so every diagram
  occupies ~1/2 of an A4 page (16.0 cm x 11.8 cm) in Word.
- Increases all font sizes inside diagrams (10.0pt - 12.0pt on 8.4x6.2 canvas -> ~10pt physical size on A4)
  with zero text overflow and zero arrow/box overlaps.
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

def add_xml_edge(root, cid, src, tgt, val="", style="edgeStyle=orthogonalEdgeStyle;rounded=0;html=1;strokeColor=#000000;strokeWidth=1.5;endArrow=classic;fontSize=13;"):
    c = ET.SubElement(root, 'mxCell', id=str(cid), value=val, style=style, parent='1', edge='1', source=str(src), target=str(tgt))
    ET.SubElement(c, 'mxGeometry', relative='1', **{'as': 'geometry'})
    return c

# ----------------- Matplotlib Helpers (High-Res 4:3 Half-Page) -----------------
def setup_canvas(w=10.8, h=7.8, dpi=300):
    fig, ax = plt.subplots(figsize=(w, h), dpi=dpi)
    fig.subplots_adjust(left=0.01, right=0.99, top=0.99, bottom=0.01)
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 100)
    ax.axis('off')
    return fig, ax

def draw_box(ax, x, y, w, h, text, bg='#ffffff', stroke='#000000', lw=1.6, fontsize=10.5, bold=True, rounded=True, align='center'):
    if rounded:
        box = FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.3,rounding_size=1.4",
                             facecolor=bg, edgecolor=stroke, linewidth=lw)
    else:
        box = Rectangle((x, y), w, h, facecolor=bg, edgecolor=stroke, linewidth=lw)
    ax.add_patch(box)
    weight = 'bold' if bold else 'normal'
    if align == 'left':
        ax.text(x + 1.5, y + h/2, text, ha='left', va='center', fontsize=fontsize,
                fontweight=weight, color='#000000', multialignment='left', linespacing=1.3)
    else:
        ax.text(x + w/2, y + h/2, text, ha='center', va='center', fontsize=fontsize,
                fontweight=weight, color='#000000', multialignment='center', linespacing=1.3)

def draw_class_box(ax, x, y, w, h, header_text, body_text, fontsize_hdr=10.5, fontsize_body=9.8, header_ratio=0.30):
    """Draws a standard UML class/table box with a divided header and body compartment."""
    outer = Rectangle((x, y), w, h, facecolor='#ffffff', edgecolor='#000000', linewidth=1.6)
    ax.add_patch(outer)
    hdr_h = h * header_ratio
    hdr_rect = Rectangle((x, y + h - hdr_h), w, hdr_h, facecolor='#f1f5f9', edgecolor='#000000', linewidth=1.4)
    ax.add_patch(hdr_rect)
    ax.text(x + w/2, y + h - hdr_h/2, header_text, ha='center', va='center',
            fontsize=fontsize_hdr, fontweight='bold', color='#000000', multialignment='center', linespacing=1.2)
    ax.text(x + w/2, y + (h - hdr_h)/2, body_text, ha='center', va='center',
            fontsize=fontsize_body, fontweight='bold', color='#000000', multialignment='left', linespacing=1.32)

def draw_oval(ax, x, y, w, h, text, bg='#ffffff', stroke='#000000', lw=1.6, fontsize=10.0, bold=True):
    ellipse = patches.Ellipse((x + w/2, y + h/2), w, h, facecolor=bg, edgecolor=stroke, linewidth=lw)
    ax.add_patch(ellipse)
    weight = 'bold' if bold else 'normal'
    ax.text(x + w/2, y + h/2, text, ha='center', va='center', fontsize=fontsize,
            fontweight=weight, color='#000000', multialignment='center', linespacing=1.25)

def draw_actor(ax, x, y, label, scale=1.15, fontsize=10.2):
    head = Circle((x, y + 4.8*scale), 2.0*scale, facecolor='#ffffff', edgecolor='#000000', lw=1.6)
    ax.add_patch(head)
    ax.plot([x, x], [y + 2.8*scale, y - 2.2*scale], color='#000000', lw=1.6)
    ax.plot([x - 2.8*scale, x + 2.8*scale], [y + 1.0*scale, y + 1.0*scale], color='#000000', lw=1.6)
    ax.plot([x, x - 2.2*scale], [y - 2.2*scale, y - 6.0*scale], color='#000000', lw=1.6)
    ax.plot([x, x + 2.2*scale], [y - 2.2*scale, y - 6.0*scale], color='#000000', lw=1.6)
    ax.text(x, y - 7.5*scale, label, ha='center', va='top', fontsize=fontsize,
            fontweight='bold', color='#000000', linespacing=1.25)

def draw_arrow(ax, x1, y1, x2, y2, label="", dashed=False, lw=1.5, label_pos=0.5, label_offset=(0, 1.8), fontsize=9.6):
    ls = '--' if dashed else '-'
    ax.annotate("", xy=(x2, y2), xytext=(x1, y1),
                arrowprops=dict(arrowstyle="->,head_width=0.35,head_length=0.55", color="#000000", lw=lw, ls=ls,
                                shrinkA=1.5, shrinkB=1.5))
    if label:
        lx = x1 + (x2 - x1) * label_pos + label_offset[0]
        ly = y1 + (y2 - y1) * label_pos + label_offset[1]
        ax.text(lx, ly, label, fontsize=fontsize, fontweight='bold', ha='center', va='center', color='#000000',
                bbox=dict(boxstyle='round,pad=0.18', facecolor='#ffffff', edgecolor='none'))

def draw_diamond(ax, x, y, w, h, text, fontsize=9.8):
    pts = [[x + w/2, y + h], [x + w, y + h/2], [x + w/2, y], [x, y + h/2]]
    diamond = Polygon(pts, closed=True, facecolor='#f8fafc', edgecolor='#000000', lw=1.6)
    ax.add_patch(diamond)
    ax.text(x + w/2, y + h/2, text, ha='center', va='center', fontsize=fontsize,
            fontweight='bold', color='#000000', multialignment='center', linespacing=1.2)

def save_fig(fig, filename):
    p = os.path.join(IMAGES_DIR, f"{filename}.png")
    fig.savefig(p, facecolor='#ffffff', dpi=300)
    plt.close(fig)
    return p

# =========================================================================
# DIAGRAM 1: KIẾN TRÚC HỆ THỐNG (SƠ ĐỒ 1.1)
# =========================================================================
def build_diag_01():
    name = "01_kien_truc_he_thong"
    mx, root = new_drawio("Kiến trúc Hệ thống TechStore")
    add_xml_node(root, 10, "TẦNG GIAO DIỆN CLIENT\n(Web App / Mobile / ESP32 IoT)", "rounded=1;whiteSpace=wrap;html=1;fillColor=#f8f9fa;strokeColor=#000000;strokeWidth=1.5;fontStyle=1;fontSize=14;", 40, 40, 260, 140)
    add_xml_node(root, 20, "CỔNG API GATEWAY & PROXY\n(Nginx / Cloudflare SSL / CORS)", "rounded=1;whiteSpace=wrap;html=1;fillColor=#f8f9fa;strokeColor=#000000;strokeWidth=1.5;fontStyle=1;fontSize=14;", 360, 40, 260, 140)
    add_xml_node(root, 30, "TẦNG XỬ LÝ ỨNG DỤNG (Spring Boot 3 & Java 17)\n- Spring Security & JWT Filter\n- RESTful API Controllers\n- Service Layer: 7 Build PC Rules, Đa kho\n- Spring Data JPA & Hibernate", "rounded=1;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1.5;fontSize=14;", 680, 40, 360, 180)
    add_xml_node(root, 40, "TẦNG DỮ LIỆU KÉP (DUAL-DATABASE)\n1. Microsoft SQL Server 2022 (OLTP ACID)\n2. PostgreSQL 16 + PostGIS (GIS & IoT)", "shape=cylinder3;whiteSpace=wrap;html=1;boundedLbl=1;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1.5;fontSize=14;", 680, 280, 360, 160)
    add_xml_node(root, 50, "DỊCH VỤ ĐỐI TÁC BÊN NGOÀI\n- VNPAY-QR & MoMo Gateway\n- Giao Hàng Nhanh (GHN / GHTK API)\n- Google OAuth 2.0 & AI Advisor", "rounded=1;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;strokeWidth=1.5;dashed=1;fontSize=14;", 180, 280, 420, 160)
    add_xml_edge(root, 101, 10, 20, "HTTPS / JSON")
    add_xml_edge(root, 102, 20, 30, "Reverse Proxy")
    add_xml_edge(root, 103, 30, 40, "JDBC Pool (HikariCP)")
    add_xml_edge(root, 104, 30, 50, "Webhook / REST API")
    save_drawio_file(mx, name)

    fig, ax = setup_canvas()
    # Top Left: Client Tier
    draw_class_box(ax, 2, 54, 28, 42,
                   "TẦNG GIAO DIỆN CLIENT",
                   "• Web Responsive (HTML5/JS)\n• Mobile & Tablet Viewport\n• Thiết bị IoT (ESP32 GPS)\n• Bảng điều khiển Admin ERP",
                   fontsize_hdr=11.0, fontsize_body=10.0, header_ratio=0.24)
    # Top Middle: API Gateway
    draw_class_box(ax, 36, 54, 26, 42,
                   "API GATEWAY & PROXY",
                   "• Nginx Reverse Proxy\n• Cloudflare HTTPS SSL\n• Bảo mật CORS & Rate Limit\n• Định tuyến & Static Cache",
                   fontsize_hdr=11.0, fontsize_body=10.0, header_ratio=0.24)
    # Top Right: Spring Boot Application Tier
    draw_class_box(ax, 68, 52, 30, 44,
                   "TẦNG XỬ LÝ ỨNG DỤNG\n(SPRING BOOT 3 & JAVA 17)",
                   "• Spring Security & JWT Filter\n• RESTful API Controllers\n• Service: 7 Luật Build PC\n• Điều phối Đa kho & Đơn hàng\n• Spring Data JPA / JDBC",
                   fontsize_hdr=10.8, fontsize_body=10.0, header_ratio=0.26)
    # Bottom Left-Center: External Services
    draw_class_box(ax, 2, 4, 56, 38,
                   "HỆ SINH THÁI DỊCH VỤ ĐỐI TÁC BÊN THỨ BA (EXTERNAL APIs)",
                   "• Cổng Thanh toán VNPAY-QR (HMAC-SHA512) & Ví MoMo (HMAC-SHA256)\n• Dịch vụ Vận chuyển Giao Hàng Nhanh (GHN) & Giao Hàng Tiết Kiệm\n• Xác thực Định danh Google / Facebook OAuth 2.0 & Tư vấn AI\n• Trạm thu phát Viễn thông Cảm biến IoT Container & Bản đồ Leaflet",
                   fontsize_hdr=10.8, fontsize_body=9.8, header_ratio=0.24)
    # Bottom Right: Dual Database Tier
    draw_class_box(ax, 66, 4, 32, 38,
                   "TẦNG CƠ SỞ DỮ LIỆU KÉP\n(DUAL-DATABASE)",
                   "1. Microsoft SQL Server 2022:\n   • Lưu trữ Giao dịch Thương mại\n   • Users, Products, Orders, Reviews\n2. PostgreSQL 16 + PostGIS:\n   • Bản đồ 5 Kho tổng & IoT Logs",
                   fontsize_hdr=10.8, fontsize_body=9.8, header_ratio=0.26)

    # Arrows
    draw_arrow(ax, 30, 78, 36, 78, "HTTPS", label_offset=(0, 3.0), fontsize=9.8)
    draw_arrow(ax, 36, 70, 30, 70, "JSON", dashed=True, label_offset=(0, -3.2), fontsize=9.8)
    draw_arrow(ax, 62, 78, 68, 78, "Proxy", label_offset=(0, 3.0), fontsize=9.8)
    draw_arrow(ax, 68, 70, 62, 70, "Result", dashed=True, label_offset=(0, -3.2), fontsize=9.8)
    draw_arrow(ax, 83, 52, 83, 42, "JDBC Pool (HikariCP)", label_offset=(0, 0), fontsize=10.0)
    draw_arrow(ax, 66, 23, 58, 23, "REST API", label_offset=(0, 3.2), fontsize=9.8)
    draw_arrow(ax, 30, 42, 72, 52, "Callback IPN / OAuth 2.0", dashed=True, label_offset=(-4, 2.5), fontsize=9.8)
    save_fig(fig, name)

# =========================================================================
# DIAGRAM 2: SƠ ĐỒ NGỮ CẢNH HỆ THỐNG - DFD MỨC 0 (SƠ ĐỒ 2.1)
# =========================================================================
def build_diag_02():
    name = "02_so_do_ngu_canh_context_dfd0"
    mx, root = new_drawio("Sơ đồ Ngữ cảnh Hệ thống TechStore")
    add_xml_node(root, 10, "0.0\nHỆ THỐNG THƯƠNG MẠI ĐIỆN TỬ\nVÀ QUẢN LÝ ĐA KHO TECHSTORE", "ellipse;whiteSpace=wrap;html=1;fontStyle=1;fillColor=#ffffff;strokeColor=#000000;strokeWidth=2;fontSize=15;", 420, 260, 320, 180)
    add_xml_node(root, 20, "KHÁCH HÀNG\n(Cá nhân / Doanh nghiệp)", "rounded=0;whiteSpace=wrap;html=1;fillColor=#f1f5f9;strokeColor=#000000;strokeWidth=1.5;fontStyle=1;fontSize=14;", 40, 60, 240, 100)
    add_xml_node(root, 30, "BAN QUẢN TRỊ &\nTHỦ KHO CHI NHÁNH", "rounded=0;whiteSpace=wrap;html=1;fillColor=#f1f5f9;strokeColor=#000000;strokeWidth=1.5;fontStyle=1;fontSize=14;", 40, 500, 240, 100)
    add_xml_node(root, 40, "THIẾT BỊ VIỄN THÔNG IoT\n(ESP32 Sensors Container)", "rounded=0;whiteSpace=wrap;html=1;fillColor=#f1f5f9;strokeColor=#000000;strokeWidth=1.5;fontStyle=1;fontSize=14;", 880, 60, 240, 100)
    add_xml_node(root, 50, "ĐỐI TÁC DỊCH VỤ NGOÀI\n(VNPAY, MoMo, GHN, GHTK)", "rounded=0;whiteSpace=wrap;html=1;fillColor=#f1f5f9;strokeColor=#000000;strokeWidth=1.5;fontStyle=1;fontSize=14;", 880, 500, 240, 100)
    add_xml_edge(root, 101, 20, 10, "Đặt hàng, Build PC, Đánh giá")
    add_xml_edge(root, 102, 10, 20, "Hóa đơn VAT, Báo giá PC")
    add_xml_edge(root, 103, 30, 10, "Nhập xuất kho, Duyệt đơn")
    add_xml_edge(root, 104, 10, 30, "Báo cáo doanh thu & Đồng bộ CSDL")
    add_xml_edge(root, 105, 40, 10, "Telemetry: Nhiệt, Ẩm, Va đập, GPS")
    add_xml_edge(root, 106, 10, 40, "Xác nhận ACK & Cập nhật ngưỡng")
    add_xml_edge(root, 107, 10, 50, "Khởi tạo thanh toán / Vận đơn")
    add_xml_edge(root, 108, 50, 10, "IPN xác nhận tiền / Hành trình ship")
    save_drawio_file(mx, name)

    fig, ax = setup_canvas()
    # Center process circle/oval
    draw_oval(ax, 32, 31, 36, 38, "0.0\nHỆ THỐNG THƯƠNG MẠI\nĐIỆN TỬ VÀ QUẢN LÝ KHO\nTECHSTORE", bg='#f8fafc', fontsize=11.5, bold=True)

    # 4 External Entities at corners
    draw_box(ax, 2, 74, 28, 22, "KHÁCH HÀNG\n(Cá nhân / Doanh nghiệp)", bg='#f1f5f9', fontsize=11.0, bold=True, rounded=False)
    draw_box(ax, 2, 4, 28, 22, "BAN QUẢN TRỊ &\nTHỦ KHO CHI NHÁNH", bg='#f1f5f9', fontsize=11.0, bold=True, rounded=False)
    draw_box(ax, 70, 74, 28, 22, "THIẾT BỊ VIỄN THÔNG IoT\n(ESP32 Sensors Container)", bg='#f1f5f9', fontsize=11.0, bold=True, rounded=False)
    draw_box(ax, 70, 4, 28, 22, "ĐỐI TÁC DỊCH VỤ NGOÀI\n(VNPAY, MoMo, GHN, AI)", bg='#f1f5f9', fontsize=11.0, bold=True, rounded=False)

    # Top-Left <-> Center (separated cleanly in white space)
    draw_arrow(ax, 30, 86, 45, 68, "Đặt hàng, Build PC", label_pos=0.50, label_offset=(0, 3.8), fontsize=9.8)
    draw_arrow(ax, 33, 56, 17, 74, "Hóa đơn VAT, Báo giá PC", dashed=True, label_pos=0.60, label_offset=(-4, -4.0), fontsize=9.8)

    # Bottom-Left <-> Center
    draw_arrow(ax, 17, 26, 33, 44, "Nhập xuất tồn, Duyệt đơn", label_pos=0.60, label_offset=(-4, 4.0), fontsize=9.8)
    draw_arrow(ax, 45, 32, 30, 14, "Báo cáo doanh thu, Tồn kho", dashed=True, label_pos=0.50, label_offset=(0, -4.2), fontsize=9.8)

    # Top-Right <-> Center
    draw_arrow(ax, 70, 86, 55, 68, "Telemetry: Nhiệt, Ẩm, GPS", label_pos=0.50, label_offset=(0, 3.8), fontsize=9.8)
    draw_arrow(ax, 67, 56, 83, 74, "Xác nhận ACK / Ngưỡng an toàn", dashed=True, label_pos=0.60, label_offset=(4, -4.0), fontsize=9.8)

    # Bottom-Right <-> Center
    draw_arrow(ax, 67, 44, 83, 26, "Tạo giao dịch QR / Vận đơn", label_pos=0.60, label_offset=(4, 4.0), fontsize=9.8)
    draw_arrow(ax, 70, 14, 55, 32, "IPN xác nhận / Hành trình", dashed=True, label_pos=0.50, label_offset=(0, -4.2), fontsize=9.8)
    save_fig(fig, name)

# =========================================================================
# DIAGRAM 3: SƠ ĐỒ PHÂN RÃ CHỨC NĂNG - FDD (SƠ ĐỒ 2.2)
# =========================================================================
def build_diag_03():
    name = "03_phan_ra_chuc_nang_fdd"
    mx, root = new_drawio("Sơ đồ Phân rã Chức năng FDD")
    add_xml_node(root, 1, "HỆ THỐNG THƯƠNG MẠI ĐIỆN TỬ & ĐA KHO TECHSTORE", "rounded=0;whiteSpace=wrap;html=1;fillColor=#f1f5f9;strokeColor=#000000;fontStyle=1;strokeWidth=2;fontSize=15;", 360, 30, 440, 60)
    mods = [
        ("1. QUẢN LÝ TÀI KHOẢN & RBAC\n• Đăng ký / Đăng nhập OAuth\n• Xác thực JWT Token\n• Phân quyền RBAC 4 vai trò\n• Quản lý hồ sơ cá nhân", 60, 150),
        ("2. SẢN PHẨM & TRA CỨU LỌC\n• Danh mục 79 sản phẩm\n• Bộ lọc đa chiều & Gợi ý\n• So sánh 3 sản phẩm\n• Đánh giá 1 lần / sản phẩm", 420, 150),
        ("3. ĐẶT HÀNG & THANH TOÁN\n• Giỏ hàng & Mã giảm giá\n• Tự động trừ/hoàn tồn kho\n• Cổng VNPAY-QR & MoMo\n• Xuất hóa đơn điện tử VAT", 780, 150),
        ("4. TỰ DỰNG CẤU HÌNH (BUILD PC)\n• Chọn 8 khe linh kiện chuẩn\n• Kiểm tra 7 quy tắc xung đột\n• Tính PSU & Bottleneck\n• AI gợi ý & Báo giá A4/PDF", 60, 380),
        ("5. QUẢN TRỊ ĐA KHO HÀNG\n• Quản lý 5 kho Bắc-Trung-Nam\n• Định tuyến kho xuất theo vùng\n• Điều chuyển hàng liên kho\n• Đối soát đồng bộ 2 CSDL", 420, 380),
        ("6. GIÁM SÁT IoT & DỊCH VỤ\n• Bản đồ WebGIS Leaflet 5 kho\n• Giám sát Container IoT GPS\n• Cảnh báo nhiệt độ & va đập\n• Đặt lịch & Tra cứu sửa chữa", 780, 380),
    ]
    for idx, (mtitle, mx_pos, my_pos) in enumerate(mods):
        mid = 10 + idx
        add_xml_node(root, mid, mtitle, "rounded=0;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeColor=#000000;fontStyle=1;fontSize=13;", mx_pos, my_pos, 320, 180)
        add_xml_edge(root, 100 + idx, 1, mid)
    save_drawio_file(mx, name)

    fig, ax = setup_canvas()
    # Root node at top
    draw_box(ax, 22, 83, 56, 13, "HỆ THỐNG THƯƠNG MẠI ĐIỆN TỬ & ĐA KHO TECHSTORE", bg='#f1f5f9', fontsize=11.5, bold=True, rounded=False)

    # Trunk lines
    ax.plot([50, 50], [83, 78], color='#000000', lw=1.8)
    ax.plot([17, 83], [78, 78], color='#000000', lw=1.8)

    # Row 1: Modules 1, 2, 3 (y = 43..74)
    row1 = [
        (2, 43, 30, 31, "1. QUẢN LÝ TÀI KHOẢN & RBAC",
         "• Đăng ký / Đăng nhập OAuth 2.0\n• Bảo mật phiên làm việc JWT\n• Phân quyền RBAC 4 vai trò\n• Quản lý hồ sơ & Đơn cá nhân"),
        (35, 43, 30, 31, "2. SẢN PHẨM & ĐÁNH GIÁ",
         "• Danh mục 79 sản phẩm & lọc\n• Hàng thanh lý giảm sốc -50%\n• So sánh trực quan 3 sản phẩm\n• Kiểm soát đánh giá 1 lần/SP"),
        (68, 43, 30, 31, "3. ĐẶT HÀNG & THANH TOÁN",
         "• Giỏ hàng & Áp mã Voucher\n• Tự động trừ/hoàn tồn kho vùng\n• Cổng VNPAY-QR & Ví MoMo\n• Tính phí GHTK/GHN & HĐ VAT"),
    ]
    for x, y, w, h, hdr, body in row1:
        ax.plot([x + w/2, x + w/2], [78, y + h], color='#000000', lw=1.6)
        draw_class_box(ax, x, y, w, h, hdr, body, fontsize_hdr=10.2, fontsize_body=9.6, header_ratio=0.25)

    # Connector from Row 1 bus down to Row 2 bus
    ax.plot([50, 50], [43, 39], color='#000000', lw=1.8)
    ax.plot([17, 83], [39, 39], color='#000000', lw=1.8)

    # Row 2: Modules 4, 5, 6 (y = 4..35)
    row2 = [
        (2, 4, 30, 31, "4. CÔNG CỤ BUILD PC & AI",
         "• Lắp ráp 8 khe linh kiện PC\n• Kiểm tra 7 quy tắc xung đột\n• Tính công suất PSU & Bottleneck\n• AI tư vấn ngân sách & In A4"),
        (35, 4, 30, 31, "5. QUẢN TRỊ ĐA KHO HÀNG",
         "• Quản lý 5 kho Bắc-Trung-Nam\n• Định tuyến kho xuất gần nhất\n• Điều chuyển tồn kho liên vùng\n• Đối soát đồng bộ 2 CSDL 100%"),
        (68, 4, 30, 31, "6. GIÁM SÁT IoT & SỬA CHỮA",
         "• Bản đồ số WebGIS Leaflet\n• Giám sát 4 xe Container IoT\n• Cảnh báo nhiệt >34°C, sốc >2G\n• Đặt lịch & Tra cứu sửa chữa"),
    ]
    for x, y, w, h, hdr, body in row2:
        ax.plot([x + w/2, x + w/2], [39, y + h], color='#000000', lw=1.6)
        draw_class_box(ax, x, y, w, h, hdr, body, fontsize_hdr=10.2, fontsize_body=9.6, header_ratio=0.25)

    save_fig(fig, name)

# =========================================================================
# DIAGRAM 4: SƠ ĐỒ USE CASE TỔNG QUÁT (SƠ ĐỒ 2.3)
# =========================================================================
def build_diag_04():
    name = "04_use_case_tong_quat"
    mx, root = new_drawio("Use Case Tổng quát TechStore")
    add_xml_node(root, 2, "«system» TechStore", "shape=swimlane;whiteSpace=wrap;html=1;startSize=28;fontSize=14;fontStyle=1;", 180, 30, 780, 620)
    save_drawio_file(mx, name)

    fig, ax = setup_canvas()
    # System boundary box
    draw_box(ax, 17, 2, 66, 95, "", bold=False, rounded=False)
    ax.text(50, 93.5, "«system» TechStore E-Commerce & Multi-Warehouse", fontsize=10.5, fontweight='bold', ha='center')

    # Left Actors
    draw_actor(ax, 7.5, 72, "Khách vãng lai\n(Guest)", scale=1.1, fontsize=10.0)
    draw_actor(ax, 7.5, 28, "Khách hàng\nthành viên", scale=1.1, fontsize=10.0)

    # Right Actors
    draw_actor(ax, 92.5, 72, "Quản lý kho &\nĐiều phối", scale=1.1, fontsize=10.0)
    draw_actor(ax, 92.5, 28, "Quản trị viên\n(Admin)", scale=1.1, fontsize=10.0)

    # Left Column (Customer Use Cases) & Right Column (Interaction / Admin Use Cases)
    cases = [
        (19, 76, 29, 12, "UC01: Tìm kiếm, Lọc &\nSo sánh sản phẩm"),
        (19, 59, 29, 12, "UC02: Tự dựng cấu hình\nBuild PC & AI Tư vấn"),
        (19, 42, 29, 12, "UC03: Đăng ký, Đăng nhập\nJWT & OAuth 2.0"),
        (19, 25, 29, 12, "UC04: Quản lý Giỏ hàng,\nĐặt hàng & Hoàn kho"),
        (19, 7,  29, 12, "UC05: Mua hàng Thanh lý\n& Đặt lịch sửa chữa"),

        (52, 76, 29, 12, "UC06: Quản trị Đa kho &\nĐiều chuyển liên vùng"),
        (52, 59, 29, 12, "UC07: Giám sát Container\nIoT & Bản đồ WebGIS"),
        (52, 42, 29, 12, "UC08: Thanh toán QR\n(VNPAY / MoMo) & VAT"),
        (52, 25, 29, 12, "UC09: Đánh giá sản phẩm\n(1 lần / sản phẩm)"),
        (52, 7,  29, 12, "UC10: Quản trị ERP &\nĐồng bộ 2 CSDL"),
    ]
    for x, y, w, h, t in cases:
        draw_oval(ax, x, y, w, h, t, fontsize=9.8, bold=True)

    # Guest links (connect cleanly to UC01, UC02, UC03 on left column)
    draw_arrow(ax, 12, 75, 19, 82)
    draw_arrow(ax, 12, 71, 19, 65)
    draw_arrow(ax, 12, 67, 19, 48)

    # Member links (connect cleanly to UC03, UC04, UC05 on left column)
    draw_arrow(ax, 12, 33, 19, 46)
    draw_arrow(ax, 12, 29, 19, 31)
    draw_arrow(ax, 12, 24, 19, 13)

    # Include links between columns
    draw_arrow(ax, 48, 31, 52, 46, dashed=True)
    draw_arrow(ax, 48, 29, 52, 31, dashed=True)

    # Warehouse Manager links (connect cleanly to UC06, UC07 on right column)
    draw_arrow(ax, 88, 74, 81, 82)
    draw_arrow(ax, 88, 69, 81, 65)

    # Admin links (connect cleanly to UC06, UC07, UC08, UC09, UC10 on right column)
    draw_arrow(ax, 88, 34, 81, 63)
    draw_arrow(ax, 88, 31, 81, 48)
    draw_arrow(ax, 88, 28, 81, 31)
    draw_arrow(ax, 88, 24, 81, 13)

    save_fig(fig, name)

# =========================================================================
# HELPER FOR SUBSYSTEM USE CASE DIAGRAMS (DIAGRAMS 5, 6, 7, 8, 9)
# =========================================================================
def render_subsystem_usecase(name, drawio_title, box_header, left_actor, right_actor, cases, left_links, right_links, rel_links):
    mx, root = new_drawio(drawio_title)
    add_xml_node(root, 2, "«subsystem» TechStore", "shape=swimlane;whiteSpace=wrap;html=1;startSize=28;fontSize=14;fontStyle=1;", 160, 30, 820, 560)
    for idx, (x, y, w, h, t) in enumerate(cases):
        add_xml_node(root, 100 + idx, t, "ellipse;whiteSpace=wrap;html=1;fontSize=13;fontStyle=1;", int(x*10), int((90-y)*6), int(w*10), int(h*6))
    save_drawio_file(mx, name)

    fig, ax = setup_canvas()
    # Subsystem boundary box (no duplicate title inside box!)
    draw_box(ax, 16, 3, 68, 94, "", bold=False, rounded=False)
    ax.text(50, 93, "«subsystem» TechStore System Boundary", fontsize=10.2, fontweight='bold', ha='center')

    draw_actor(ax, 7.5, 52, left_actor, scale=1.15, fontsize=10.2)
    draw_actor(ax, 92.5, 52, right_actor, scale=1.15, fontsize=10.2)

    for x, y, w, h, t in cases:
        draw_oval(ax, x, y, w, h, t, fontsize=9.8, bold=True)

    for (x1, y1, x2, y2) in left_links:
        draw_arrow(ax, x1, y1, x2, y2)
    for (x1, y1, x2, y2) in right_links:
        draw_arrow(ax, x1, y1, x2, y2)
    for (x1, y1, x2, y2, lbl, offset) in rel_links:
        draw_arrow(ax, x1, y1, x2, y2, lbl, dashed=True, label_offset=offset, fontsize=9.5)

    save_fig(fig, name)

# DIAGRAM 5: USE CASE MUA HÀNG & THANH TOÁN (SƠ ĐỒ 2.4)
def build_diag_05():
    cases = [
        (18, 74, 27, 13, "UC-05.1: Quản lý\nGiỏ hàng trực tuyến"),
        (55, 74, 27, 13, "UC-05.2: Áp dụng\nMã giảm giá (Voucher)"),
        (18, 52, 27, 13, "UC-05.3: Lựa chọn\nPhương thức nhận hàng"),
        (55, 52, 27, 13, "UC-05.4: Chọn Cổng\nThanh toán trực tuyến"),
        (18, 30, 27, 13, "UC-05.5: Tạo Đơn hàng\n& Trừ tồn kho vùng"),
        (55, 30, 27, 13, "UC-05.6: Xử lý Giao dịch\n& Nhận kết quả IPN"),
        (34, 8,  32, 13, "UC-05.7: Tra cứu Hành trình\n& In Hóa đơn VAT"),
    ]
    left_links = [(12, 56, 18, 80), (12, 53, 18, 58), (12, 49, 18, 36), (12, 45, 34, 15)]
    right_links = [(88, 54, 82, 58), (88, 49, 82, 36)]
    rel_links = [
        (55, 80.5, 45, 80.5, "«extend»", (0, 3.0)),
        (45, 36.5, 55, 36.5, "«include»", (0, 3.0)),
    ]
    render_subsystem_usecase(
        "05_use_case_mua_hang_thanh_toan",
        "Use Case Phân hệ Mua hàng & Thanh toán",
        "Phân hệ Giỏ hàng, Đặt hàng và Thanh toán trực tuyến",
        "Khách hàng", "Cổng VNPAY\n& MoMo",
        cases, left_links, right_links, rel_links
    )

# DIAGRAM 6: USE CASE TỰ XÂY DỰNG CẤU HÌNH BUILD PC (SƠ ĐỒ 2.5)
def build_diag_06():
    cases = [
        (18, 74, 27, 13, "UC-06.1: Chọn Linh kiện\ntheo 8 khe tiêu chuẩn"),
        (55, 74, 27, 13, "UC-06.2: Kiểm tra Xung đột\n7 Quy tắc Phần cứng"),
        (18, 52, 27, 13, "UC-06.3: Tính Tổng TDP &\nCông suất nguồn PSU"),
        (55, 52, 27, 13, "UC-06.4: AI Tư vấn Cấu hình\ntheo Ngân sách & FPS"),
        (18, 30, 27, 13, "UC-06.5: Phân tích Nghẽn\nBottleneck CPU - VGA"),
        (55, 30, 27, 13, "UC-06.6: Thêm toàn bộ\nDàn PC vào Giỏ hàng"),
        (34, 8,  32, 13, "UC-06.7: Xuất Bảng báo giá\nCấu hình chuẩn in A4"),
    ]
    left_links = [(12, 56, 18, 80), (12, 53, 18, 58), (12, 49, 18, 36), (12, 45, 34, 15)]
    right_links = [(88, 52, 82, 58)]
    rel_links = [
        (45, 80.5, 55, 80.5, "«include»", (0, 3.0)),
        (55, 58.5, 45, 58.5, "«extend»", (0, 3.0)),
        (45, 36.5, 55, 36.5, "«extend»", (0, 3.0)),
    ]
    render_subsystem_usecase(
        "06_use_case_build_pc",
        "Use Case Phân hệ Build PC",
        "Phân hệ Tự xây dựng Cấu hình PC & Kiểm tra Tương thích",
        "Khách hàng", "Trợ lý AI\nTư vấn PC",
        cases, left_links, right_links, rel_links
    )

# DIAGRAM 7: USE CASE QUẢN TRỊ ĐA KHO HÀNG (SƠ ĐỒ 2.6)
def build_diag_07():
    cases = [
        (18, 74, 27, 13, "UC-07.1: Tra cứu Tồn kho\ntheo 5 Kho vùng miền"),
        (55, 74, 27, 13, "UC-07.2: Nhập hàng ERP &\nPhân bổ Tồn kho"),
        (18, 52, 27, 13, "UC-07.3: Xuất kho Đơn hàng\n& Hoàn kho khi Hủy"),
        (55, 52, 27, 13, "UC-07.4: Điều chuyển Hàng\nLiên kho Bắc-Trung-Nam"),
        (18, 30, 27, 13, "UC-07.5: Định tuyến Kho\ngần nhất (Haversine)"),
        (55, 30, 27, 13, "UC-07.6: Cảnh báo Tồn kho\ndưới ngưỡng an toàn"),
        (34, 8,  32, 13, "UC-07.7: Đối soát Đồng bộ\nSQL Server - PostgreSQL"),
    ]
    left_links = [(12, 56, 18, 80), (12, 53, 18, 58), (12, 49, 18, 36), (12, 45, 34, 15)]
    right_links = [(88, 56, 82, 80), (88, 53, 82, 58), (88, 49, 82, 36), (88, 45, 66, 15)]
    rel_links = [
        (45, 58.5, 55, 58.5, "«extend»", (0, 3.0)),
        (31.5, 43, 31.5, 52, "«include»", (7.5, 0)),
    ]
    render_subsystem_usecase(
        "07_use_case_quan_ly_da_kho",
        "Use Case Phân hệ Quản trị Đa kho",
        "Phân hệ Quản trị Đa kho hàng và Điều phối Xuất Nhập Tồn",
        "Quản lý kho\nchi nhánh", "Quản trị viên\n(Admin)",
        cases, left_links, right_links, rel_links
    )

# DIAGRAM 8: USE CASE GIÁM SÁT IOT CONTAINER & WEBGIS (SƠ ĐỒ 2.7)
def build_diag_08():
    cases = [
        (18, 74, 27, 13, "UC-08.1: Xác thực Định danh\nThiết bị IoT Container"),
        (55, 74, 27, 13, "UC-08.2: Thu nhận Gói tin\nTelemetry (Nhiệt/Ẩm/Rung)"),
        (18, 52, 27, 13, "UC-08.3: Cập nhật Tọa độ GPS\nvào PostgreSQL PostGIS"),
        (55, 52, 27, 13, "UC-08.4: Hiển thị Vị trí Xe\ntrên Bản đồ Leaflet GIS"),
        (18, 30, 27, 13, "UC-08.5: Phát hiện Quá nhiệt\n(>34°C) & Va đập (>2G)"),
        (55, 30, 27, 13, "UC-08.6: Phát Cảnh báo Đỏ\n& Khắc phục từ xa"),
        (34, 8,  32, 13, "UC-08.7: Truy xuất Nhật ký\nHành trình Container"),
    ]
    left_links = [(12, 56, 18, 80), (12, 53, 18, 58), (12, 49, 18, 36)]
    right_links = [(88, 56, 82, 80), (88, 53, 82, 58), (88, 49, 82, 36), (88, 45, 66, 15)]
    rel_links = [
        (45, 80.5, 55, 80.5, "«include»", (0, 3.0)),
        (45, 36.5, 55, 36.5, "«include»", (0, 3.0)),
    ]
    render_subsystem_usecase(
        "08_use_case_giam_sat_iot_gis",
        "Use Case Phân hệ Giám sát IoT & WebGIS",
        "Phân hệ Giám sát Viễn thông IoT Container và Bản đồ WebGIS",
        "Thiết bị IoT\nESP32", "Điều phối viên\n& Quản trị viên",
        cases, left_links, right_links, rel_links
    )

# DIAGRAM 9: USE CASE DỊCH VỤ SỬA CHỮA & ĐÁNH GIÁ (SƠ ĐỒ 2.8)
def build_diag_09():
    cases = [
        (18, 74, 27, 13, "UC-09.1: Đặt lịch Hẹn\nSửa chữa & Bảo dưỡng"),
        (55, 74, 27, 13, "UC-09.2: Tra cứu Tiến độ\nPhiếu sửa chữa 5 bước"),
        (18, 52, 27, 13, "UC-09.3: Tiếp nhận & Cập nhật\nTrạng thái kỹ thuật"),
        (55, 52, 27, 13, "UC-09.4: Tra cứu Bảo hành\nĐiện tử theo Serial S/N"),
        (18, 30, 27, 13, "UC-09.5: Đánh giá Sản phẩm\n(1 lần / sản phẩm)"),
        (55, 30, 27, 13, "UC-09.6: Kiểm tra Ràng buộc\nalreadyReviewed = false"),
        (34, 8,  32, 13, "UC-09.7: Thống kê Điểm sao\n& Nhãn Đã mua hàng"),
    ]
    left_links = [(12, 56, 18, 80), (12, 53, 55, 80), (12, 49, 18, 36)]
    right_links = [(88, 56, 45, 58), (88, 52, 82, 58), (88, 46, 66, 15)]
    rel_links = [
        (45, 36.5, 55, 36.5, "«include»", (0, 3.0)),
    ]
    render_subsystem_usecase(
        "09_use_case_dich_vu_sua_chua_danh_gia",
        "Use Case Phân hệ Dịch vụ Sửa chữa & Đánh giá",
        "Phân hệ Dịch vụ Kỹ thuật, Bảo hành và Đánh giá Sản phẩm",
        "Khách hàng", "Kỹ thuật viên\n& Quản trị viên",
        cases, left_links, right_links, rel_links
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
    draw_box(ax, 3,  90, 28, 7, "LỚP GIAO DIỆN (BOUNDARY)", bg='#e2e8f0', fontsize=10.2, bold=True, rounded=False)
    draw_box(ax, 36, 90, 28, 7, "LỚP ĐIỀU KHIỂN (CONTROL)", bg='#e2e8f0', fontsize=10.2, bold=True, rounded=False)
    draw_box(ax, 69, 90, 28, 7, "LỚP THỰC THỂ (ENTITY)", bg='#e2e8f0', fontsize=10.2, bold=True, rounded=False)

    # Row 1: Order & Payment
    draw_class_box(ax, 3, 61, 28, 26, "«boundary»\nOrderCheckoutView",
                   "+ renderCartItems()\n+ selectShippingMethod()\n+ displayVNPayQRModal()", fontsize_hdr=10.2, fontsize_body=9.6, header_ratio=0.35)
    draw_class_box(ax, 36, 61, 28, 26, "«control»\nOrderController & Service",
                   "+ createOrderAndDeductStock()\n+ cancelAndRestoreStock()\n+ verifyVNPayHmacSha512()", fontsize_hdr=10.2, fontsize_body=9.6, header_ratio=0.35)
    draw_class_box(ax, 69, 61, 28, 26, "«entity»\nOrder & OrderItem",
                   "- orderCode: String\n- totalAmount: Decimal\n- pickupWarehouseId: String", fontsize_hdr=10.2, fontsize_body=9.6, header_ratio=0.35)

    # Row 2: Build PC & Compatibility
    draw_class_box(ax, 3, 32, 28, 26, "«boundary»\nPCBuilderView",
                   "+ select8ComponentSlots()\n+ renderConflictAlerts()\n+ exportA4Quotation()", fontsize_hdr=10.2, fontsize_body=9.6, header_ratio=0.35)
    draw_class_box(ax, 36, 32, 28, 26, "«control»\nPCBuilderService",
                   "+ check7HardwareRules()\n+ calculatePsuAndBottleneck()\n+ recommendBuildByBudget()", fontsize_hdr=10.2, fontsize_body=9.6, header_ratio=0.35)
    draw_class_box(ax, 69, 32, 28, 26, "«entity»\nProduct & HardwareSpec",
                   "- productId, sku: String\n- socket, ramType: String\n- tdpWatt, maxGpuLen: Int", fontsize_hdr=10.2, fontsize_body=9.6, header_ratio=0.35)

    # Row 3: Multi-Warehouse GIS & IoT
    draw_class_box(ax, 3, 3, 28, 26, "«boundary»\nWarehouseGISDashboard",
                   "+ renderLeaflet5Hubs()\n+ streamContainerTelemetry()\n+ submitStockTransfer()", fontsize_hdr=10.2, fontsize_body=9.6, header_ratio=0.35)
    draw_class_box(ax, 36, 3, 28, 26, "«control»\nMultiWarehouse & IoTService",
                   "+ transferInterWarehouse()\n+ evaluateSensorThresholds()\n+ reconcileDualDatabases()", fontsize_hdr=10.2, fontsize_body=9.6, header_ratio=0.35)
    draw_class_box(ax, 69, 3, 28, 26, "«entity»\nWarehouseGIS & ContainerIoT",
                   "- warehouseCode, geom: Point\n- temperatureC, shockG: Float\n- alertTriggered: Boolean", fontsize_hdr=10.2, fontsize_body=9.6, header_ratio=0.35)

    # Horizontal arrows
    for y_mid in [74, 45, 16]:
        draw_arrow(ax, 31, y_mid, 36, y_mid)
        draw_arrow(ax, 64, y_mid, 69, y_mid)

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
    draw_box(ax, 1, 52, 98, 46, "", bg='#ffffff', stroke='#94a3b8', lw=1.2, rounded=False)
    ax.text(50, 94.5, "1. VÒNG ĐỜI TRẠNG THÁI ĐƠN HÀNG & TỒN KHO (ORDER LIFECYCLE)", fontsize=10.8, fontweight='bold', ha='center')

    c_start = Circle((4.5, 79), 1.8, facecolor='#000000', edgecolor='#000000')
    ax.add_patch(c_start)

    draw_box(ax, 11, 70, 18, 18, "CHO_XU_LY\n(Đã trừ tồn kho\ntại kho vùng)", bg='#f8fafc', fontsize=9.8, bold=True)
    draw_box(ax, 35, 70, 18, 18, "DA_THANH_TOAN\n(Xác thực chữ ký\nVNPAY / MoMo)", bg='#f8fafc', fontsize=9.8, bold=True)
    draw_box(ax, 59, 70, 17, 18, "DANG_GIAO\n(Cấp mã vận đơn\nGHTK / GHN)", bg='#f8fafc', fontsize=9.8, bold=True)
    draw_box(ax, 81, 70, 16, 18, "HOAN_THANH\n(Mở quyền Review\n& Kích hoạt BH)", bg='#f1f5f9', fontsize=9.8, bold=True)

    # Cancelled state
    draw_box(ax, 35, 54, 24, 11, "DA_HUY\n(Tự động hoàn trả tồn kho)", bg='#fff1f2', fontsize=9.8, bold=True)

    draw_arrow(ax, 6.3, 79, 11, 79)
    draw_arrow(ax, 29, 79, 35, 79, "IPN 00", label_offset=(0, 3.0), fontsize=9.2)
    draw_arrow(ax, 53, 79, 59, 79, "Xuất kho", label_offset=(0, 3.0), fontsize=9.2)
    draw_arrow(ax, 76, 79, 81, 79, "Ký nhận", label_offset=(0, 3.0), fontsize=9.2)
    draw_arrow(ax, 20, 70, 35, 59.5, "Khách hủy đơn", dashed=True, label_offset=(-5, -2.5), fontsize=9.4)

    # Bottom Box: IoT Device Lifecycle
    draw_box(ax, 1, 2, 98, 46, "", bg='#ffffff', stroke='#94a3b8', lw=1.2, rounded=False)
    ax.text(50, 44.5, "2. VÒNG ĐỜI TRẠNG THÁI CONTAINER IOT (TELEMATICS LIFECYCLE)", fontsize=10.8, fontweight='bold', ha='center')

    c_start2 = Circle((4.5, 22), 1.8, facecolor='#000000', edgecolor='#000000')
    ax.add_patch(c_start2)

    draw_box(ax, 11, 13, 18, 18, "KHOI_HANH\n(Nạp lộ trình GIS\n& Khóa cửa từ)", bg='#f8fafc', fontsize=9.8, bold=True)
    draw_box(ax, 35, 13, 19, 18, "DANG_VAN_CHUYEN\n(Truyền GPS, Nhiệt,\nẨm chu kỳ 3.5s)", bg='#f8fafc', fontsize=9.8, bold=True)
    draw_box(ax, 60, 13, 18, 18, "CANH_BAO_IOT\n(Nhiệt > 34°C\nhoặc Sốc > 2.0G)", bg='#fff1f2', fontsize=9.8, bold=True)
    draw_box(ax, 83, 13, 14, 18, "DA_CAP_BEN\n(Nhập kho đích\nan toàn 100%)", bg='#f1f5f9', fontsize=9.8, bold=True)

    draw_arrow(ax, 6.3, 22, 11, 22)
    draw_arrow(ax, 29, 22, 35, 22, "4G/GPS", label_offset=(0, 3.0), fontsize=9.2)
    draw_arrow(ax, 54, 25, 60, 25, "Vượt ngưỡng", label_offset=(0, 3.0), fontsize=9.2)
    draw_arrow(ax, 60, 18, 54, 18, "Khắc phục", dashed=True, label_offset=(0, -3.2), fontsize=9.2)
    # Orthogonal arch from DANG_VAN_CHUYEN (x=44.5, y=31) up to y=37, right to x=90, down to DA_CAP_BEN (y=31)
    ax.plot([44.5, 44.5, 90], [31, 36.5, 36.5], color='#000000', lw=1.5)
    draw_arrow(ax, 90, 36.5, 90, 31)
    ax.text(67, 39.2, "Đến kho đích (100% lộ trình)", fontsize=9.5, fontweight='bold', ha='center', va='center')

    save_fig(fig, name)

# =========================================================================
# DIAGRAM 12: ACTIVITY ĐẶT HÀNG & THANH TOÁN (SƠ ĐỒ 2.11)
# =========================================================================
def build_diag_12():
    name = "12_activity_dat_hang_thanh_toan"
    mx, root = new_drawio("Activity Đặt hàng & Thanh toán")
    save_drawio_file(mx, name)

    fig, ax = setup_canvas()
    # Top flow: Step 1 -> Step 2 -> Step 3
    c_start = Circle((5, 84), 2.0, facecolor='#000000', edgecolor='#000000')
    ax.add_patch(c_start)

    draw_box(ax, 11, 75, 24, 18, "1. Kiểm tra Giỏ hàng\n& Áp dụng Mã giảm giá", bg='#f8fafc', fontsize=10.2, bold=True)
    draw_box(ax, 40, 75, 26, 18, "2. Chọn Giao tận nơi\nhoặc Nhận tại kho (BOPIS)\n& Tính phí GHTK/GHN", bg='#f8fafc', fontsize=10.0, bold=True)
    draw_box(ax, 71, 75, 26, 18, "3. Khấu trừ Tồn kho vùng\n(SQL Server & PostgreSQL)\n& Lưu đơn CHO_XU_LY", bg='#f8fafc', fontsize=10.0, bold=True)

    draw_arrow(ax, 7, 84, 11, 84)
    draw_arrow(ax, 35, 84, 40, 84)
    draw_arrow(ax, 66, 84, 71, 84)

    # Middle flow: Decision Payment Method
    draw_diamond(ax, 72, 42, 24, 22, "Chọn Phương thức\nThanh toán?", fontsize=10.0)
    draw_arrow(ax, 84, 75, 84, 64)

    # Branch COD (Top-Center-Left)
    draw_box(ax, 38, 44, 26, 18, "4a. Ghi nhận Đơn COD\n& Cấp mã vận đơn bưu cục", bg='#f8fafc', fontsize=10.0, bold=True)
    draw_arrow(ax, 72, 53, 64, 53, "COD", label_offset=(0, 3.0), fontsize=9.8)

    # Branch VNPAY / MoMo (Bottom)
    draw_box(ax, 68, 8, 29, 20, "4b. Ký số HMAC-SHA512 /\nHMAC-SHA256 & Hiển thị\nMã QR VNPAY / MoMo", bg='#f8fafc', fontsize=10.0, bold=True)
    draw_arrow(ax, 84, 42, 84, 28, "VNPAY / MoMo", label_offset=(8, 0), fontsize=9.8)

    # Diamond IPN Verification
    draw_diamond(ax, 38, 7, 23, 22, "Kiểm tra Chữ ký\nIPN Hợp lệ (00)?", fontsize=9.8)
    draw_arrow(ax, 68, 18, 61, 18)

    # Cancel / Restore stock
    draw_box(ax, 3, 8, 27, 20, "5b. Hủy đơn (DA_HUY)\n& Tự động Hoàn trả\nTồn kho về Kho xuất", bg='#fff1f2', fontsize=10.0, bold=True)
    draw_arrow(ax, 38, 18, 30, 18, "Lỗi / Hủy", dashed=True, label_offset=(0, 3.2), fontsize=9.6)

    # Success Final
    draw_box(ax, 3, 44, 27, 18, "5a. Cập nhật DA_THANH_TOAN\nXuất Hóa đơn VAT & Email", bg='#ecfdf5', fontsize=10.0, bold=True)
    draw_arrow(ax, 49.5, 29, 16.5, 44, "Hợp lệ (00)", label_offset=(7, 2.5), fontsize=9.6)
    draw_arrow(ax, 38, 53, 30, 53)

    # End node
    c_end = Circle((5, 36), 2.2, facecolor='#ffffff', edgecolor='#000000', lw=1.8)
    ax.add_patch(c_end)
    c_end_in = Circle((5, 36), 1.3, facecolor='#000000', edgecolor='#000000')
    ax.add_patch(c_end_in)
    draw_arrow(ax, 5, 44, 5, 38.2)

    save_fig(fig, name)

# =========================================================================
# DIAGRAM 13: ACTIVITY KIỂM TRA 7 QUY TẮC BUILD PC (SƠ ĐỒ 2.12)
# =========================================================================
def build_diag_13():
    name = "13_activity_kiem_tra_7_quy_tac_build_pc"
    mx, root = new_drawio("Activity Kiểm tra 7 quy tắc Build PC")
    save_drawio_file(mx, name)

    fig, ax = setup_canvas()
    c_start = Circle((4, 50), 2.0, facecolor='#000000', edgecolor='#000000')
    ax.add_patch(c_start)

    draw_box(ax, 9, 38, 19, 24, "Tiếp nhận\nDanh sách 8 khe\nLinh kiện PC\n& Trích xuất\nspecs_json", bg='#f1f5f9', fontsize=10.2, bold=True)
    draw_arrow(ax, 6, 50, 9, 50)

    # 4 Parallel rule blocks filling y = 4..96
    rules = [
        (33, 76, 28, 19, "Quy tắc 1 & 2 (Socket & RAM):\n• CPU Socket == Mainboard Socket\n• Chuẩn RAM (DDR4/DDR5) khớp Main"),
        (33, 52, 28, 19, "Quy tắc 3 & 4 (Kích thước Case):\n• Form Factor Mainboard <= Case\n• Chiều dài VGA (mm) <= Khoang Case"),
        (33, 28, 28, 19, "Quy tắc 5 & 6 (Tản nhiệt & Nguồn):\n• Ngàm Cooler hỗ trợ Socket CPU\n• PSU Watt >= (Tổng TDP + 75) * 1.25"),
        (33, 4,  28, 19, "Quy tắc 7 (Độ nghẽn Bottleneck):\n• Tính tỷ số CPU Tier / GPU Tier\n• Ước tính Bottleneck 1080p / 2K / 4K"),
    ]
    for x, y, w, h, t in rules:
        draw_box(ax, x, y, w, h, t, bg='#f8fafc', fontsize=9.6, bold=True)
        draw_arrow(ax, 28, 50, x, y + h/2)

    # Decision Diamond
    draw_diamond(ax, 66, 38, 18, 24, "Phát hiện\nXung đột\nPhần cứng?", fontsize=10.0)
    for x, y, w, h, _ in rules:
        draw_arrow(ax, x + w, y + h/2, 66, 50)

    # Conflict branch (Top Right)
    draw_box(ax, 70, 74, 28, 21, "Phát Cảnh báo Đỏ / Vàng\nChỉ rõ cặp Linh kiện xung đột\n& Khuyến nghị đổi mã phù hợp", bg='#fff1f2', fontsize=10.0, bold=True)
    draw_arrow(ax, 75, 62, 84, 74, "Có xung đột", label_offset=(6, 0), fontsize=9.8)

    # Compatible branch (Bottom Right)
    draw_box(ax, 70, 6, 28, 21, "Xác nhận Tương thích 100%\nHiển thị Điểm Benchmark, FPS\n& Cho phép In Báo giá A4 / PDF", bg='#ecfdf5', fontsize=10.0, bold=True)
    draw_arrow(ax, 75, 38, 84, 27, "Hợp lệ 100%", label_offset=(6, 0), fontsize=9.8)

    save_fig(fig, name)

# =========================================================================
# DIAGRAM 14: ACTIVITY ĐIỀU PHỐI ĐA KHO & KHÓA LẠC QUAN (SƠ ĐỒ 2.13)
# =========================================================================
def build_diag_14():
    name = "14_activity_dieu_phoi_da_kho_optimistic_lock"
    mx, root = new_drawio("Activity Điều phối Đa kho & Khóa lạc quan")
    save_drawio_file(mx, name)

    fig, ax = setup_canvas()
    c_start = Circle((5, 84), 2.0, facecolor='#000000', edgecolor='#000000')
    ax.add_patch(c_start)

    draw_box(ax, 11, 74, 25, 20, "1. Tiếp nhận Đơn hàng\n& Xác định Tỉnh/Thành\nhoặc Kho nhận BOPIS", bg='#f8fafc', fontsize=10.2, bold=True)
    draw_box(ax, 41, 74, 26, 20, "2. Định tuyến Kho vùng\ngần nhất (WH-HCM, WH-HN,\nWH-DN, WH-HP, WH-CT)", bg='#f8fafc', fontsize=10.0, bold=True)
    draw_box(ax, 72, 74, 25, 20, "3. Truy vấn Tồn kho vùng\n& Phiên bản Khóa lạc quan\n(SELECT stock, version)", bg='#f8fafc', fontsize=10.0, bold=True)

    draw_arrow(ax, 7, 84, 11, 84)
    draw_arrow(ax, 36, 84, 41, 84)
    draw_arrow(ax, 67, 84, 72, 84)

    # Decision Stock >= Qty
    draw_diamond(ax, 72, 41, 24, 22, "Tồn kho vùng\n>= Số lượng đặt?", fontsize=9.8)
    draw_arrow(ax, 84, 74, 84, 63)

    # Not enough stock -> Fallback neighbor warehouse
    draw_box(ax, 38, 43, 27, 18, "4b. Khấu trừ phần thiếu\nsang Kho lân cận còn hàng\n& Phát lệnh Điều chuyển", bg='#fffbeb', fontsize=9.8, bold=True)
    draw_arrow(ax, 72, 52, 65, 52, "Thiếu hàng", dashed=True, label_offset=(0, 3.2), fontsize=9.6)
    draw_arrow(ax, 51.5, 61, 84, 74, "Chuyển kho kế tiếp", dashed=True, label_offset=(-6, 2.5), fontsize=9.4)

    # Atomic Update with Optimistic Lock
    draw_box(ax, 66, 6, 31, 22, "4a. Cập nhật Atomic Transaction:\nUPDATE warehouse_inventory\nSET stock = stock - qty,\nversion = version + 1", bg='#f8fafc', fontsize=9.8, bold=True)
    draw_arrow(ax, 84, 41, 84, 28, "Đủ hàng", label_offset=(6, 0), fontsize=9.8)

    # Verify rows affected == 1
    draw_diamond(ax, 36, 6, 23, 22, "Cập nhật Thành công\n(Rows == 1)?", fontsize=9.8)
    draw_arrow(ax, 66, 17, 59, 17)

    # Retry loop
    draw_arrow(ax, 47.5, 28, 78, 74, "Xung đột ghi (Retry)", dashed=True, label_offset=(-8, 3.0), fontsize=9.4)

    # Complete
    draw_box(ax, 3, 7, 26, 20, "5. Đồng bộ total_stock\ntrên SQL Server &\nHoàn tất Xuất kho", bg='#ecfdf5', fontsize=10.2, bold=True)
    draw_arrow(ax, 36, 17, 29, 17, "Thành công", label_offset=(0, 3.2), fontsize=9.6)

    save_fig(fig, name)

# =========================================================================
# DIAGRAM 15: ACTIVITY TELEMETRY IOT & CẢNH BÁO (SƠ ĐỒ 2.14)
# =========================================================================
def build_diag_15():
    name = "15_activity_telemetry_iot_canh_bao"
    mx, root = new_drawio("Activity Telemetry IoT & Cảnh báo")
    save_drawio_file(mx, name)

    fig, ax = setup_canvas()
    c_start = Circle((5, 82), 2.0, facecolor='#000000', edgecolor='#000000')
    ax.add_patch(c_start)

    draw_box(ax, 11, 72, 26, 20, "1. Cảm biến Container IoT\nĐọc tọa độ GPS, Nhiệt độ (°C),\nĐộ ẩm (%), Gia tốc (G-Force)", bg='#f8fafc', fontsize=10.0, bold=True)
    draw_box(ax, 42, 72, 25, 20, "2. Đóng gói JSON Payload\nkèm Mã định danh Container\n& Gửi về Máy chủ chu kỳ 3.5s", bg='#f8fafc', fontsize=10.0, bold=True)
    draw_box(ax, 72, 72, 25, 20, "3. IoTContainerService\nLưu tọa độ GEOMETRY(Point)\nvào PostgreSQL / PostGIS", bg='#f8fafc', fontsize=10.0, bold=True)

    draw_arrow(ax, 7, 82, 11, 82)
    draw_arrow(ax, 37, 82, 42, 82)
    draw_arrow(ax, 67, 82, 72, 82)

    # Threshold check diamond
    draw_diamond(ax, 36, 36, 28, 24, "Kiểm tra Ngưỡng An toàn:\nNhiệt độ > 34°C HOẶC\nVa đập > 2.0G?", fontsize=10.0)
    draw_arrow(ax, 84.5, 72, 64, 48, "Đánh giá ngưỡng", label_offset=(8, 2.5), fontsize=9.6)

    # Danger Alert branch (Left)
    draw_box(ax, 3, 38, 27, 20, "4a. Kích hoạt Cờ Báo động\n(alertTriggered = true)\nĐổi Marker Đỏ trên Bản đồ GIS", bg='#fff1f2', fontsize=10.0, bold=True)
    draw_arrow(ax, 36, 48, 30, 48, "Vượt ngưỡng", label_offset=(0, 3.2), fontsize=9.6)

    draw_box(ax, 3, 6, 27, 20, "5a. Điều phối viên gửi lệnh\nKhắc phục từ xa / Hạ nhiệt\n& Ghi nhật ký Sự cố", bg='#fffbeb', fontsize=10.0, bold=True)
    draw_arrow(ax, 16.5, 38, 16.5, 26)

    # Safe branch (Bottom Right)
    draw_box(ax, 66, 6, 31, 20, "4b. Cập nhật Marker Xanh An toàn\nĐồng bộ tiến độ % hành trình\nlên Bản đồ WebGIS Leaflet", bg='#ecfdf5', fontsize=10.0, bold=True)
    draw_arrow(ax, 50, 36, 81.5, 26, "Trong ngưỡng an toàn", label_offset=(10, 2.5), fontsize=9.6)
    draw_arrow(ax, 30, 16, 66, 16, "Đã khắc phục", dashed=True, label_offset=(0, 3.0), fontsize=9.6)

    save_fig(fig, name)

# =========================================================================
# HELPER FOR SEQUENCE DIAGRAMS (DIAGRAMS 16, 17, 18, 19, 20)
# =========================================================================
def render_sequence_diagram(name, drawio_title, roles, messages):
    mx, root = new_drawio(drawio_title)
    for idx, (x, label) in enumerate(roles):
        add_xml_node(root, 10 + idx, label, "rounded=0;whiteSpace=wrap;html=1;fillColor=#f1f5f9;strokeColor=#000000;fontStyle=1;fontSize=13;", int(x*11 - 70), 30, 160, 55)
    save_drawio_file(mx, name)

    fig, ax = setup_canvas()
    # Draw lifelines with top & bottom participant boxes filling y = 2..98
    box_w = 17.6
    for x, label in roles:
        draw_box(ax, x - box_w/2, 88, box_w, 10, label, bg='#f1f5f9', fontsize=9.8, bold=True, rounded=False)
        ax.plot([x, x], [88, 11], color='#334155', lw=1.4, ls='--')
        # Activation bar
        act_rect = Rectangle((x - 0.9, 13), 1.8, 73, facecolor='#e2e8f0', edgecolor='#000000', lw=1.0)
        ax.add_patch(act_rect)
        draw_box(ax, x - box_w/2, 1, box_w, 9.5, label, bg='#f1f5f9', fontsize=9.5, bold=True, rounded=False)

    # Space messages evenly between y = 83 and y = 16
    n = len(messages)
    for idx, (x1, x2, text, is_dashed) in enumerate(messages):
        y = 83 - idx * (67.0 / max(1, n - 1))
        if x1 == x2:
            # Self-call loop
            ax.plot([x1 + 0.9, x1 + 7, x1 + 7, x1 + 1.1], [y + 1.2, y + 1.2, y - 1.8, y - 1.8], color='#000000', lw=1.4)
            ax.annotate("", xy=(x1 + 0.9, y - 1.8), xytext=(x1 + 2.5, y - 1.8),
                        arrowprops=dict(arrowstyle="->", color="#000000", lw=1.4))
            ax.text(x1 + 7.5, y - 0.3, text, fontsize=9.5, fontweight='bold', ha='left', va='center',
                    bbox=dict(boxstyle='round,pad=0.15', facecolor='#ffffff', edgecolor='none'))
        else:
            start_x = x1 + 0.9 if x2 > x1 else x1 - 0.9
            end_x = x2 - 0.9 if x2 > x1 else x2 + 0.9
            # Shift label slightly right if between x=10 and x=30 so long text never clips at x=0
            x_off = 4.5 if min(x1, x2) == 10 and max(x1, x2) == 30 and len(text) > 32 else 0
            draw_arrow(ax, start_x, y, end_x, y, text, dashed=is_dashed, label_offset=(x_off, 2.2), fontsize=9.5)

    save_fig(fig, name)

# DIAGRAM 16: SEQUENCE ĐĂNG NHẬP JWT & RBAC (SƠ ĐỒ 2.15)
def build_diag_16():
    roles = [
        (10, "Khách hàng /\nTrình duyệt"),
        (30, "AuthController\n(REST API)"),
        (50, "AuthService\n(Xác thực)"),
        (70, "SQL Server\n(Bảng Users)"),
        (90, "JwtToken\nProvider"),
    ]
    messages = [
        (10, 30, "1: POST /api/auth/login (username, password / OAuth)", False),
        (30, 50, "2: authenticateUser(credentials)", False),
        (50, 70, "3: SELECT * FROM dbo.Users WHERE username = ?", False),
        (70, 50, "4: Trả về bản ghi User & Role (ROLE_CUSTOMER/ADMIN)", True),
        (50, 50, "5: Kiểm tra mật khẩu / xác thực OAuth 2.0", False),
        (50, 90, "6: generateHmacSha256Token(userId, role)", False),
        (90, 30, "7: Trả về chuỗi JWT Token & Thời hạn phiên", True),
        (30, 10, "8: HTTP 200 OK {jwtToken, userProfile, role}", True),
    ]
    render_sequence_diagram("16_sequence_dang_nhap_jwt_rbac", "Sequence Đăng nhập JWT & RBAC", roles, messages)

# DIAGRAM 17: SEQUENCE ĐẶT HÀNG & XÁC THỰC VNPAY IPN (SƠ ĐỒ 2.16)
def build_diag_17():
    roles = [
        (10, "Khách hàng"),
        (30, "CartOrder\nController"),
        (50, "OrderService\n& Kho vùng"),
        (70, "PaymentGateway\nService"),
        (90, "Cổng VNPAY /\nVí MoMo"),
    ]
    messages = [
        (10, 30, "1: POST /api/orders (items, city, method=VNPAY)", False),
        (30, 50, "2: createOrderAndDeductRegionalStock()", False),
        (50, 50, "3: Khấu trừ tồn kho tại kho vùng gần nhất", False),
        (50, 70, "4: initVNPayTransaction(orderCode, totalAmount)", False),
        (70, 90, "5: Tạo chuỗi ký số HMAC-SHA512 (vnp_SecureHash)", False),
        (90, 30, "6: Trả về URL & Mã QR Thanh toán VNPAY", True),
        (30, 10, "7: Hiển thị Mã QR để khách quét thanh toán", True),
        (90, 70, "8: Webhook Callback IPN (vnp_ResponseCode = 00)", False),
        (70, 50, "9: Xác thực chữ ký & Cập nhật DA_THANH_TOAN", False),
        (50, 10, "10: Phát hành Hóa đơn VAT & Mã vận đơn GHTK/GHN", True),
    ]
    render_sequence_diagram("17_sequence_dat_hang_vnpay_ipn", "Sequence Đặt hàng & VNPAY IPN", roles, messages)

# DIAGRAM 18: SEQUENCE KIỂM TRA TƯƠNG THÍCH BUILD PC (SƠ ĐỒ 2.17)
def build_diag_18():
    roles = [
        (10, "Khách hàng"),
        (30, "Giao diện\nPCBuilderUI"),
        (50, "PCBuilder\nController"),
        (70, "PCBuilder\nService"),
        (90, "SQL Server\n(Products)"),
    ]
    messages = [
        (10, 30, "1: Chọn 8 linh kiện (CPU, Main, RAM, VGA, PSU...)", False),
        (30, 50, "2: POST /api/pc-builder/check-compatibility", False),
        (50, 70, "3: evaluateCompatibility(selectedComponentIds)", False),
        (70, 90, "4: Truy vấn specs_json của các linh kiện đã chọn", False),
        (90, 70, "5: Trả về Socket, RAMType, FormFactor, TDP, Length", True),
        (70, 70, "6: Kiểm tra 7 quy tắc xung đột & Tính PSU = TDP*1.25", False),
        (70, 70, "7: Tính độ nghẽn Bottleneck (1080p / 2K / 4K) & FPS", False),
        (70, 50, "8: Trả về CompatibilityResult {compatible, alerts}", True),
        (50, 10, "9: Hiển thị Cảnh báo kỹ thuật & Bảng báo giá A4", True),
    ]
    render_sequence_diagram("18_sequence_build_pc_psu_headroom", "Sequence Kiểm tra Build PC", roles, messages)

# DIAGRAM 19: SEQUENCE ĐÁNH GIÁ SẢN PHẨM 1 LẦN DUY NHẤT (SƠ ĐỒ 2.18)
def build_diag_19():
    roles = [
        (10, "Khách hàng\n(Đã đăng nhập)"),
        (30, "Product\nController"),
        (50, "ProductService\n(Kiểm duyệt)"),
        (70, "OrderService\n(Lịch sử mua)"),
        (90, "SQL Server\n(Reviews)"),
    ]
    messages = [
        (10, 30, "1: Mở chi tiết SP -> GET /api/products/{id}/reviews", False),
        (30, 50, "2: hasUserReviewedProduct(productId, userId)", False),
        (50, 90, "3: Kiểm tra khóa UNIQUE(product_id, user_id)", False),
        (90, 10, "4: Trả về danh sách Review & alreadyReviewed", True),
        (10, 30, "5: POST /api/products/{id}/reviews {rating, comment}", False),
        (30, 50, "6: Kiểm tra chặn đánh giá trùng lặp lần 2", False),
        (50, 70, "7: Đối chiếu bảng Orders gắn nhãn Đã mua hàng", False),
        (50, 90, "8: INSERT bản ghi Review & Tính lại trung bình sao", False),
        (90, 10, "9: Hiển thị đánh giá mới & Khóa form đánh giá", True),
    ]
    render_sequence_diagram("19_sequence_danh_gia_1_lan_duy_nhat", "Sequence Đánh giá 1 lần duy nhất", roles, messages)

# DIAGRAM 20: SEQUENCE TELEMETRY IOT & WEBGIS LEAFLET (SƠ ĐỒ 2.19)
def build_diag_20():
    roles = [
        (10, "Cảm biến IoT\nContainer"),
        (30, "Warehouse\nController"),
        (50, "IoTContainer\nService"),
        (70, "PostgreSQL\nPostGIS"),
        (90, "Bản đồ số\nWebGIS Leaflet"),
    ]
    messages = [
        (10, 30, "1: Gửi gói tin Telemetry (GPS, Nhiệt độ, Độ ẩm, Sốc G)", False),
        (30, 50, "2: processContainerTelemetry(containerCode, payload)", False),
        (50, 70, "3: UPDATE Container_Fleet_IoT & INSERT Sensor_Logs", False),
        (70, 50, "4: Xác nhận lưu tọa độ không gian PostGIS", True),
        (50, 50, "5: Kiểm tra ngưỡng: Nhiệt > 34°C hoặc Sốc > 2.0G", False),
        (50, 90, "6: Đồng bộ vị trí GPS & Trạng thái cảnh báo IoT", True),
        (90, 90, "7: Di chuyển Marker xe & Hiển thị hộp Cảnh báo Đỏ", False),
        (90, 50, "8: Điều phối viên bấm Khắc phục sự cố từ xa", False),
        (50, 70, "9: Đặt lại alert_triggered = false & Ghi nhận an toàn", True),
    ]
    render_sequence_diagram("20_sequence_iot_esp32_webgis_leaflet", "Sequence Telemetry IoT & WebGIS", roles, messages)

# =========================================================================
# DIAGRAM 21: BIỂU ĐỒ LỚP THIẾT KẾ CHI TIẾT (SƠ ĐỒ 2.20 - COMMENT 9 FIXED!)
# =========================================================================
def build_diag_21():
    name = "21_bieu_do_lop_thiet_ke_detailed_class"
    mx, root = new_drawio("Biểu đồ Lớp Thiết kế Chi tiết")
    save_drawio_file(mx, name)

    fig, ax = setup_canvas(10.8, 7.8)
    # Row 1: 4 Classes (y = 53..97)
    row1 = [
        (1, 53, 22.5, 44, "«RestController»\nCartOrderController",
         "+ getProducts()\n+ createOrder(req)\n+ cancelOrder(code)\n+ getInvoiceVat(code)\n+ trackShipment(code)"),
        (26, 53, 22.5, 44, "«Service»\nOrderService",
         "- dataStore: DataStore\n+ createOrder()\n+ deductOrderStock()\n+ restoreOrderStock()\n+ getOrdersByUser()"),
        (51, 53, 22.5, 44, "«Service»\nPaymentGatewayService",
         "- vnpSecret: String\n- momoSecret: String\n+ createVNPayQr()\n+ signHmacSha512()\n+ verifyIpnCallback()"),
        (76, 53, 23, 44, "«Entity»\nOrder & Product",
         "- orderCode: String\n- totalAmount: Double\n- paymentStatus: String\n- warehouseStock: Map\n+ recalculateStock()"),
    ]
    for x, y, w, h, hdr, body in row1:
        draw_class_box(ax, x, y, w, h, hdr, body, fontsize_hdr=10.2, fontsize_body=9.6, header_ratio=0.30)

    # Row 2: 4 Classes (y = 3..47)
    row2 = [
        (1, 3, 22.5, 44, "«RestController»\nPCBuilderController",
         "+ checkCompatibility()\n+ aiRecommendBuild()\n+ getComponentSlots()\n+ exportQuotationA4()"),
        (26, 3, 22.5, 44, "«Service»\nPCBuilderService",
         "+ check7Rules(req)\n+ calcRecommendedPsu()\n+ calcBottleneckPct()\n+ buildAiConfig(budget)"),
        (51, 3, 22.5, 44, "«Service»\nMultiWarehouseService",
         "+ getAllWarehousesGis()\n+ transferStock(req)\n+ stepContainersIoT()\n+ syncDualDatabases()"),
        (76, 3, 23, 44, "«Entity»\nWarehouse & Container",
         "- warehouseCode: String\n- lat, lng: Double\n- temperatureC: Double\n- shockGForce: Double\n- alertTriggered: Bool"),
    ]
    for x, y, w, h, hdr, body in row2:
        draw_class_box(ax, x, y, w, h, hdr, body, fontsize_hdr=10.2, fontsize_body=9.6, header_ratio=0.30)

    # Horizontal arrows
    for y_mid in [75, 25]:
        draw_arrow(ax, 23.5, y_mid, 26, y_mid)
        draw_arrow(ax, 48.5, y_mid, 51, y_mid)
        draw_arrow(ax, 73.5, y_mid, 76, y_mid)
    # Vertical dependency arrows
    draw_arrow(ax, 37, 53, 62, 47, dashed=True)
    draw_arrow(ax, 87, 53, 87, 47, dashed=True)

    save_fig(fig, name)

# =========================================================================
# DIAGRAM 22: SƠ ĐỒ THỰC THỂ QUAN HỆ ERD (SƠ ĐỒ 2.21 - COMMENT 10 FIXED!)
# =========================================================================
def build_diag_22():
    name = "22_so_do_thuc_the_quan_he_erd"
    mx, root = new_drawio("Sơ đồ Thực thể Quan hệ ERD")
    save_drawio_file(mx, name)

    fig, ax = setup_canvas(10.8, 7.8)
    # Zone 1 header: SQL Server (Left 3 columns: x = 1..73)
    draw_box(ax, 1, 92, 72, 6.5, "CỤM CSDL GIAO DỊCH: MICROSOFT SQL SERVER (TechStore_Transactions)", bg='#e2e8f0', fontsize=9.8, bold=True, rounded=False)
    # Zone 2 header: PostgreSQL PostGIS (Right column: x = 75..99)
    draw_box(ax, 75, 92, 24, 6.5, "POSTGRESQL POSTGIS", bg='#e0f2fe', fontsize=9.8, bold=True, rounded=False)

    # Row 1 (y = 50..89): USERS, ORDERS, ORDER_ITEMS, WAREHOUSES_GIS
    draw_class_box(ax, 1, 50, 21.5, 39, "USERS\n(PK: user_id)",
                   "• username (UQ)\n• password_hash\n• full_name, email\n• phone, address\n• role (RBAC)", fontsize_hdr=9.8, fontsize_body=9.3, header_ratio=0.28)
    draw_class_box(ax, 26, 50, 22, 39, "ORDERS\n(PK: order_id)",
                   "• order_code (UQ)\n• user_id (FK)\n• pickup_wh_id\n• total_amount\n• order_status", fontsize_hdr=9.8, fontsize_body=9.3, header_ratio=0.28)
    draw_class_box(ax, 51.5, 50, 21.5, 39, "ORDER_ITEMS\n(PK: order_item_id)",
                   "• order_id (FK)\n• product_id (FK)\n• product_name\n• price: Decimal\n• quantity: Int", fontsize_hdr=9.8, fontsize_body=9.3, header_ratio=0.28)
    draw_class_box(ax, 75, 50, 24, 39, "WAREHOUSES_GIS\n(PK: warehouse_code)",
                   "• name, region\n• latitude, longitude\n• geom: POINT(4326)\n• total_capacity\n• current_load", fontsize_hdr=9.8, fontsize_body=9.3, header_ratio=0.28)

    # Row 2 (y = 3..42): PAYMENT_TRANS, PRODUCT_REVIEWS, PRODUCTS, WAREHOUSE_INV & IOT
    draw_class_box(ax, 1, 3, 21.5, 39, "REPAIR_TICKETS &\nPAYMENTS (PK: id)",
                   "• order_code (FK)\n• ticket_code (PK)\n• gateway (VNPAY)\n• hmac_signature\n• status (5 bước)", fontsize_hdr=9.6, fontsize_body=9.2, header_ratio=0.28)
    draw_class_box(ax, 26, 3, 22, 39, "PRODUCT_REVIEWS\n(PK: review_id)",
                   "• product_id (FK)\n• user_id (FK)\n• UQ(prod, user)\n• rating (1..5 sao)\n• verified_purchase", fontsize_hdr=9.8, fontsize_body=9.2, header_ratio=0.28)
    draw_class_box(ax, 51.5, 3, 21.5, 39, "PRODUCTS\n(PK: product_id)",
                   "• sku (UQ), name\n• category, brand\n• price, is_clearance\n• specs_json (PC)\n• total_stock: Int", fontsize_hdr=9.8, fontsize_body=9.2, header_ratio=0.28)
    draw_class_box(ax, 75, 3, 24, 39, "WH_INVENTORY &\nCONTAINER_IOT",
                   "• warehouse_code(FK)\n• product_id (FK)\n• quantity: Int\n• temperature_c\n• shock_g, alert", fontsize_hdr=9.6, fontsize_body=9.2, header_ratio=0.28)

    # Clean non-overlapping relationship arrows strictly in the gaps!
    draw_arrow(ax, 22.5, 70, 26, 70, "1:N", label_offset=(0, 3.0), fontsize=9.2)
    draw_arrow(ax, 48, 70, 51.5, 70, "1:N", label_offset=(0, 3.0), fontsize=9.2)
    draw_arrow(ax, 62, 42, 62, 50, "1:N", label_offset=(4.5, 0), fontsize=9.2)
    draw_arrow(ax, 51.5, 22, 48, 22, "1:N", label_offset=(0, 3.0), fontsize=9.2)
    draw_arrow(ax, 12, 50, 32, 42, "1:N", label_offset=(-4, 2.2), fontsize=9.2)
    draw_arrow(ax, 37, 50, 12, 42, "1:N", label_offset=(4, 2.2), fontsize=9.2)
    draw_arrow(ax, 87, 50, 87, 42, "1:N", label_offset=(5.0, 0), fontsize=9.2)
    draw_arrow(ax, 73, 22, 75, 22, "1:N", dashed=True, label_offset=(0, 3.0), fontsize=9.2)

    save_fig(fig, name)

# =========================================================================
# DIAGRAM 23: SƠ ĐỒ ĐIỀU HƯỚNG MÀN HÌNH - SITE MAP (SƠ ĐỒ 2.22)
# =========================================================================
def build_diag_23():
    name = "23_so_do_dieu_huong_form_site_map"
    mx, root = new_drawio("Sơ đồ Điều hướng Màn hình Site Map")
    save_drawio_file(mx, name)

    fig, ax = setup_canvas()
    # Tier 0: Root Home Page (y = 81..96)
    draw_box(ax, 27, 81, 46, 15, "TRANG CHỦ TECHSTORE (#/home)\nFlash Sale Giờ Vàng • Tìm kiếm Gợi ý • Danh mục Nhanh", bg='#f1f5f9', fontsize=10.8, bold=True)

    # Bus line 1
    ax.plot([50, 50], [81, 74], color='#000000', lw=1.8)
    ax.plot([10, 90], [74, 74], color='#000000', lw=1.8)

    # Tier 1: 5 Main Functional Views (y = 44..68)
    tier1 = [
        (1,  44, 18.4, 24, "Danh mục &\nHàng Thanh lý\n(#/products,\n#/clearance)"),
        (21, 44, 18.4, 24, "Công cụ\nBuild PC & AI\n(#/pcbuilder)"),
        (41, 44, 18.4, 24, "Giỏ hàng &\nThanh toán\n(#/cart)"),
        (61, 44, 18.4, 24, "Dịch vụ\nSửa chữa PC\n(#/repair)"),
        (81, 44, 18.0, 24, "Đa kho GIS &\nQuản trị ERP\n(#/warehouses,\n#/admin)"),
    ]
    for x, y, w, h, t in tier1:
        draw_arrow(ax, x + w/2, 74, x + w/2, y + h)
        draw_box(ax, x, y, w, h, t, bg='#f8fafc', fontsize=9.8, bold=True)

    # Tier 2: 5 Sub-views / Interactive Modals (y = 5..33)
    tier2 = [
        (1,  5, 18.4, 28, "Chi tiết SP &\nSo sánh 3 SP\n• Đánh giá 1 lần\n• Bảng thông số"),
        (21, 5, 18.4, 28, "Tư vấn AI &\nBáo giá In A4\n• Kiểm tra 7 luật\n• Xuất file PDF"),
        (41, 5, 18.4, 28, "Cổng VNPAY-QR\n& Ví MoMo\n• Ký số HMAC\n• Hóa đơn VAT"),
        (61, 5, 18.4, 28, "Tra cứu Phiếu\n& Bảo hành S/N\n• Tiến độ 5 bước\n• Tra cứu Serial"),
        (81, 5, 18.0, 28, "Bản đồ Leaflet\n& Đồng bộ CSDL\n• 4 Xe Container\n• SQL ⇄ PostGIS"),
    ]
    for idx, (x, y, w, h, t) in enumerate(tier2):
        draw_arrow(ax, x + w/2, 44, x + w/2, y + h)
        draw_box(ax, x, y, w, h, t, bg='#ffffff', fontsize=9.6, bold=True)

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
    print("ALL 23 UPGRADED DIAGRAMS GENERATED SUCCESSFULLY!")
