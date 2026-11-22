#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Upgrades generate_bao_cao_dacn_chuan.py to resolve all 11 comments from GVHD (ThS. Nguyễn Thanh Truyền)
and user requirements:
1. Comment 0: Capitalize first letter of each word in thesis title ("Xây Dựng Ứng Dụng Bán Laptop, Thiết Bị Điện Tử Và Phụ Kiện Điện Tử")
   in NHẬN XÉT (Giảng viên hướng dẫn), NHẬN XÉT (Giảng viên phản biện), and quoted references.
2. Comment 1 & Comment 2 & User requirement:
   - Replace the old MỤC LỤC table and literal-dot DANH MỤC SƠ ĐỒ, HÌNH / DANH MỤC BẢNG with standard academic
     Word TOC/TOF/LOT entries using right-aligned dot-leader tab stops (w:pos="9072" w:leader="dot").
   - Attach real OpenXML bookmarks (<w:bookmarkStart>/<w:bookmarkEnd>) to every heading, figure/diagram, and table.
   - Wrap every entry in MỤC LỤC, DANH MỤC SƠ ĐỒ, HÌNH, and DANH MỤC BẢNG in a clickable internal hyperlink
     (<w:hyperlink w:anchor="BM_..." w:history="1">) + dynamic PAGEREF field so clicking jumps directly to the real location.
3. Comment 4: Set all 23 diagrams and 14 figures to 1/2 A4 page (width=16.0 cm, height=11.6 cm).
4. Fix all Chapter 2 section numbers (2.7.4, 2.8) and cross-references.
"""

import re

with open("/Users/MAC/Downloads/DACN/generate_bao_cao_dacn_chuan.py", "r", encoding="utf-8") as f:
    code = f.read()

# 1. Inject Bookmark & Clickable TOC/Index helper functions right after add_run_black
bookmark_helpers = '''
    bm_counter = [100]
    collected_toc = []   # list of (bm_name, title_str, level_int, p_obj)
    collected_figs = []  # list of (bm_name, label_code, title_str, p_obj)
    collected_tbls = []  # list of (bm_name, table_code, title_str, p_obj)

    def attach_bookmark_to_p(p, bm_name, outline_lvl=None):
        bm_counter[0] += 1
        bmid = str(bm_counter[0])
        pPr = p._p.get_or_add_pPr()
        if outline_lvl is not None:
            ol = OxmlElement('w:outlineLvl')
            ol.set(qn('w:val'), str(outline_lvl))
            pPr.append(ol)
        bm_start = OxmlElement('w:bookmarkStart')
        bm_start.set(qn('w:id'), bmid)
        bm_start.set(qn('w:name'), bm_name)
        bm_end = OxmlElement('w:bookmarkEnd')
        bm_end.set(qn('w:id'), bmid)
        pPr.addnext(bm_start)
        p._p.append(bm_end)

    def create_clickable_index_p(bm_name, prefix_bold, main_text, page_str, left_dxa=0, is_bold=False):
        bold_xml = '<w:b/><w:bCs/>' if is_bold else '<w:b w:val="0"/><w:bCs w:val="0"/>'
        rpr_common = (
            '<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" '
            'w:eastAsia="Times New Roman" w:cs="Times New Roman"/>'
            f'{bold_xml}'
            '<w:color w:val="000000"/>'
            '<w:sz w:val="26"/><w:szCs w:val="26"/>'
            '<w:u w:val="none"/>'
        )
        rpr_bold = (
            '<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" '
            'w:eastAsia="Times New Roman" w:cs="Times New Roman"/>'
            '<w:b/><w:bCs/>'
            '<w:color w:val="000000"/>'
            '<w:sz w:val="26"/><w:szCs w:val="26"/>'
            '<w:u w:val="none"/>'
        )
        rpr_dots = (
            '<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" '
            'w:eastAsia="Times New Roman" w:cs="Times New Roman"/>'
            '<w:b w:val="0"/><w:bCs w:val="0"/>'
            '<w:color w:val="000000"/>'
            '<w:sz w:val="26"/><w:szCs w:val="26"/>'
            '<w:u w:val="none"/>'
        )
        esc_prefix = (prefix_bold or "").replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
        esc_main = (main_text or "").replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
        prefix_run_xml = f'<w:r><w:rPr>{rpr_bold}</w:rPr><w:t xml:space="preserve">{esc_prefix}</w:t></w:r>' if esc_prefix else ''
        xml_str = (
            f'<w:p {nsdecls("w")}>'
            '<w:pPr>'
            '<w:tabs><w:tab w:val="right" w:leader="dot" w:pos="9072"/></w:tabs>'
            '<w:spacing w:before="0" w:after="60" w:line="312" w:lineRule="auto"/>'
            f'<w:ind w:left="{left_dxa}" w:right="0"/>'
            '<w:jc w:val="left"/>'
            '</w:pPr>'
            f'<w:hyperlink w:anchor="{bm_name}" w:history="1">'
            f'{prefix_run_xml}'
            f'<w:r><w:rPr>{rpr_common}</w:rPr><w:t xml:space="preserve">{esc_main}</w:t></w:r>'
            f'<w:r><w:rPr>{rpr_dots}</w:rPr><w:tab/></w:r>'
            f'<w:r><w:rPr>{rpr_common}</w:rPr><w:fldChar w:fldCharType="begin"/></w:r>'
            f'<w:r><w:rPr>{rpr_common}</w:rPr><w:instrText xml:space="preserve"> PAGEREF {bm_name} \\h </w:instrText></w:r>'
            f'<w:r><w:rPr>{rpr_common}</w:rPr><w:fldChar w:fldCharType="separate"/></w:r>'
            f'<w:r><w:rPr>{rpr_common}</w:rPr><w:t>{page_str}</w:t></w:r>'
            f'<w:r><w:rPr>{rpr_common}</w:rPr><w:fldChar w:fldCharType="end"/></w:r>'
            '</w:hyperlink>'
            '</w:p>'
        )
        return parse_xml(xml_str)
'''

target_anchor = '''    def add_run_black(p, text, size=13, bold=False, italic=False, underline=False):
        r = p.add_run(text)
        r.font.name = 'Times New Roman'
        r.font.size = Pt(size)
        r.font.bold = bold
        r.font.italic = italic
        r.font.underline = underline
        r.font.color.rgb = BLACK
        return r'''

assert target_anchor in code, "target_anchor not found"
code = code.replace(target_anchor, target_anchor + "\n" + bookmark_helpers, 1)

# 2. Update add_chapter_title, add_h2, add_h3 to automatically register bookmarks for MỤC LỤC
old_headings = '''    def add_chapter_title(text):
        """Tiêu đề Chương / Phần chính: In hoa, In đậm, Size 16, màu đen."""
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.line_spacing = 1.5
        p.paragraph_format.space_before = Pt(12)
        p.paragraph_format.space_after = Pt(12)
        p.paragraph_format.keep_with_next = True
        add_run_black(p, text.upper(), size=16, bold=True)
        return p

    def add_h2(text):
        """Mục lớn trong chương (1.1, 1.2...): In hoa, In đậm, Size 13, màu đen."""
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        p.paragraph_format.line_spacing = 1.5
        p.paragraph_format.space_before = Pt(10)
        p.paragraph_format.space_after = Pt(6)
        p.paragraph_format.keep_with_next = True
        add_run_black(p, text.upper(), size=13, bold=True)
        return p

    def add_h3(text):
        """Tiểu mục cấp 3 (1.1.1, 1.1.2...): In đậm, Size 13, màu đen."""
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        p.paragraph_format.line_spacing = 1.5
        p.paragraph_format.space_before = Pt(8)
        p.paragraph_format.space_after = Pt(4)
        p.paragraph_format.keep_with_next = True
        add_run_black(p, text, size=13, bold=True)
        return p'''

new_headings = '''    def add_chapter_title(text):
        """Tiêu đề Chương / Phần chính: In hoa, In đậm, Size 16, màu đen + Bookmark Mục lục cấp 1."""
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.line_spacing = 1.5
        p.paragraph_format.space_before = Pt(12)
        p.paragraph_format.space_after = Pt(12)
        p.paragraph_format.keep_with_next = True
        add_run_black(p, text.upper(), size=16, bold=True)
        bm_name = f"BM_TOC_{len(collected_toc) + 1}"
        attach_bookmark_to_p(p, bm_name, outline_lvl=0)
        collected_toc.append((bm_name, text.upper(), 1, p))
        return p

    def add_h2(text):
        """Mục lớn trong chương (1.1, 1.2...): In hoa, In đậm, Size 13, màu đen + Bookmark Mục lục cấp 2."""
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        p.paragraph_format.line_spacing = 1.5
        p.paragraph_format.space_before = Pt(10)
        p.paragraph_format.space_after = Pt(6)
        p.paragraph_format.keep_with_next = True
        add_run_black(p, text.upper(), size=13, bold=True)
        bm_name = f"BM_TOC_{len(collected_toc) + 1}"
        attach_bookmark_to_p(p, bm_name, outline_lvl=1)
        is_ch_sub = bool(re.match(r"^[123]\\.[1-9]\\.", text.strip()))
        collected_toc.append((bm_name, text.upper() if is_ch_sub else text, 2, p))
        return p

    def add_h3(text):
        """Tiểu mục cấp 3 (1.1.1, 1.1.2...): In đậm, Size 13, màu đen + Bookmark Mục lục cấp 3."""
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        p.paragraph_format.line_spacing = 1.5
        p.paragraph_format.space_before = Pt(8)
        p.paragraph_format.space_after = Pt(4)
        p.paragraph_format.keep_with_next = True
        add_run_black(p, text, size=13, bold=True)
        if re.match(r"^[123]\\.[1-9]\\.[1-9]\\.", text.strip()):
            bm_name = f"BM_TOC_{len(collected_toc) + 1}"
            attach_bookmark_to_p(p, bm_name, outline_lvl=2)
            collected_toc.append((bm_name, text, 3, p))
        return p'''

assert old_headings in code, "old_headings not found"
code = code.replace(old_headings, new_headings, 1)

# 3. Update add_figure_or_diagram to size every diagram & figure to 1/2 A4 page (16.0 cm x 11.6 cm)
#    and attach a bookmark BM_FIG_... for clickable DANH MỤC SƠ ĐỒ, HÌNH
old_fig_fn = '''    def add_figure_or_diagram(img_filename, label_code, title_text, note_text, width_cm=15.0):
        """Chèn Hình hoặc Sơ đồ kèm tên hình và ghi chú nguồn trích theo đúng quy định."""
        img_path = None
        if img_filename:
            p_diag = os.path.join(diagrams_dir, img_filename)
            p_screen = os.path.join(screenshots_dir, img_filename)
            if os.path.exists(p_diag):
                img_path = p_diag
            elif os.path.exists(p_screen):
                img_path = p_screen
        if img_path and os.path.exists(img_path):
            p_img = doc.add_paragraph()
            p_img.alignment = WD_ALIGN_PARAGRAPH.CENTER
            p_img.paragraph_format.space_before = Pt(8)
            p_img.paragraph_format.space_after = Pt(4)
            p_img.paragraph_format.keep_with_next = True
            run = p_img.add_run()
            run.add_picture(img_path, width=Cm(width_cm))

        p_cap = doc.add_paragraph()
        p_cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_cap.paragraph_format.line_spacing = 1.3
        p_cap.paragraph_format.space_before = Pt(2)
        p_cap.paragraph_format.space_after = Pt(2)
        add_run_black(p_cap, f"{label_code}: ", size=13, bold=True)
        add_run_black(p_cap, title_text, size=13, bold=False)

        p_note = doc.add_paragraph()
        p_note.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_note.paragraph_format.line_spacing = 1.2
        p_note.paragraph_format.space_before = Pt(0)
        p_note.paragraph_format.space_after = Pt(10)
        add_run_black(p_note, f"(Ghi chú / Nguồn: {note_text})", size=11.5, italic=True)'''

new_fig_fn = '''    def add_figure_or_diagram(img_filename, label_code, title_text, note_text, width_cm=16.0):
        """Chèn Hình hoặc Sơ đồ đạt kích thước 1/2 trang A4 (16.0 cm x 11.6 cm) kèm Bookmark điều hướng."""
        img_path = None
        if img_filename:
            p_diag = os.path.join(diagrams_dir, img_filename)
            p_screen = os.path.join(screenshots_dir, img_filename)
            if os.path.exists(p_diag):
                img_path = p_diag
            elif os.path.exists(p_screen):
                img_path = p_screen
        p_img = None
        if img_path and os.path.exists(img_path):
            p_img = doc.add_paragraph()
            p_img.alignment = WD_ALIGN_PARAGRAPH.CENTER
            p_img.paragraph_format.space_before = Pt(10)
            p_img.paragraph_format.space_after = Pt(4)
            p_img.paragraph_format.keep_with_next = True
            run = p_img.add_run()
            run.add_picture(img_path, width=Cm(16.0), height=Cm(11.6))

        p_cap = doc.add_paragraph()
        p_cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_cap.paragraph_format.line_spacing = 1.3
        p_cap.paragraph_format.space_before = Pt(2)
        p_cap.paragraph_format.space_after = Pt(2)
        p_cap.paragraph_format.keep_with_next = True
        add_run_black(p_cap, f"{label_code}: ", size=13, bold=True)
        add_run_black(p_cap, title_text, size=13, bold=False)

        bm_name = f"BM_FIG_{len(collected_figs) + 1}"
        attach_bookmark_to_p(p_img if p_img is not None else p_cap, bm_name)
        collected_figs.append((bm_name, label_code, title_text, p_cap))

        p_note = doc.add_paragraph()
        p_note.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_note.paragraph_format.line_spacing = 1.2
        p_note.paragraph_format.space_before = Pt(0)
        p_note.paragraph_format.space_after = Pt(12)
        add_run_black(p_note, f"(Ghi chú / Nguồn: {note_text})", size=11.5, italic=True)'''

assert old_fig_fn in code, "old_fig_fn not found"
code = code.replace(old_fig_fn, new_fig_fn, 1)

# 4. Update add_styled_table to attach a bookmark BM_TBL_... on every numbered table
old_tbl_fn = '''        p_title = doc.add_paragraph()
        p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_title.paragraph_format.line_spacing = 1.3
        p_title.paragraph_format.space_before = Pt(8)
        p_title.paragraph_format.space_after = Pt(4)
        p_title.paragraph_format.keep_with_next = True
        add_run_black(p_title, f"{table_code}: ", size=13, bold=True)
        add_run_black(p_title, title_text, size=13, bold=False)'''

new_tbl_fn = '''        p_title = doc.add_paragraph()
        p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_title.paragraph_format.line_spacing = 1.3
        p_title.paragraph_format.space_before = Pt(8)
        p_title.paragraph_format.space_after = Pt(4)
        p_title.paragraph_format.keep_with_next = True
        add_run_black(p_title, f"{table_code}: ", size=13, bold=True)
        add_run_black(p_title, title_text, size=13, bold=False)
        if re.match(r"^BẢNG [123]\\.", table_code.strip()):
            bm_name = f"BM_TBL_{len(collected_tbls) + 1}"
            attach_bookmark_to_p(p_title, bm_name)
            collected_tbls.append((bm_name, table_code, title_text, p_title))'''

assert old_tbl_fn in code, "old_tbl_fn not found"
code = code.replace(old_tbl_fn, new_tbl_fn, 1)

# 5. Fix Cover Page line breaks & Comment 0 (Capitalize proper thesis title)
code = code.replace(
    '"ĐỒ ÁN CHUYÊN NGÀNH CÔNG NGHỆ PHẦN MỀM\\nNGÀNH CÔNG NGHỆ THÔNG TIN"',
    '"ĐỒ ÁN CHUYÊN NGÀNH CÔNG NGHỆ PHẦN MỀM \\nNGÀNH CÔNG NGHỆ THÔNG TIN"'
)
code = code.replace(
    '"XÂY DỰNG ỨNG DỤNG BÁN LAPTOP, THIẾT BỊ ĐIỆN TỬ\\nVÀ PHỤ KIỆN ĐIỆN TỬ"',
    '"XÂY DỰNG ỨNG DỤNG BÁN LAPTOP, THIẾT BỊ ĐIỆN TỬ \\nVÀ PHỤ KIỆN ĐIỆN TỬ"'
)
code = code.replace(
    'add_front_heading("NHẬN XÉT", "(giảng viên hướng dẫn)", size=14)',
    'add_front_heading("NHẬN XÉT", "(Giảng viên hướng dẫn)", size=14)'
)
code = code.replace(
    'add_front_heading("NHẬN XÉT", "(giảng viên phản biện)", size=14)',
    'add_front_heading("NHẬN XÉT", "(Giảng viên phản biện)", size=14)'
)
code = code.replace(
    'Tên đề tài: Xây dựng ứng dụng bán laptop, thiết bị điện tử và phụ kiện điện tử.',
    'Tên đề tài: Xây Dựng Ứng Dụng Bán Laptop, Thiết Bị Điện Tử Và Phụ Kiện Điện Tử.'
)
code = code.replace(
    '“Xây dựng ứng dụng bán laptop, thiết bị điện tử và phụ kiện điện tử”',
    '“Xây Dựng Ứng Dụng Bán Laptop, Thiết Bị Điện Tử Và Phụ Kiện Điện Tử”'
)

# 6. Replace MỤC LỤC, DANH MỤC SƠ ĐỒ, HÌNH, and DANH MỤC BẢNG static blocks with placeholder anchors
#    that will be populated dynamically from collected_toc, collected_figs, collected_tbls!
old_toc_and_lists_pattern = re.compile(
    r'    # =========================================================================\n'
    r'    # 8\. TRANG MỤC LỤC \(KHÔNG ĐÁNH SỐ TRANG\)\n'
    r'    # =========================================================================.*?doc\.add_page_break\(\)\n\n'
    r'    # =========================================================================\n'
    r'    # 11\. TRANG KÍ HIỆU CÁC CỤM TỪ VIẾT TẮT',
    re.DOTALL
)

new_toc_and_lists_block = '''    # =========================================================================
    # 8. TRANG MỤC LỤC (ĐIỀU HƯỚNG HYPERLINK & BOOKMARK THỰC TẾ)
    # =========================================================================
    add_front_heading("MỤC LỤC", size=14)
    p_toc_placeholder = doc.add_paragraph()
    doc.add_page_break()

    # =========================================================================
    # 9. TRANG DANH MỤC SƠ ĐỒ, HÌNH (ĐIỀU HƯỚNG HYPERLINK & BOOKMARK THỰC TẾ)
    # =========================================================================
    add_front_heading("DANH MỤC SƠ ĐỒ, HÌNH", size=14)
    p_figs_placeholder = doc.add_paragraph()
    doc.add_page_break()

    # =========================================================================
    # 10. TRANG DANH MỤC BẢNG (ĐIỀU HƯỚNG HYPERLINK & BOOKMARK THỰC TẾ)
    # =========================================================================
    add_front_heading("DANH MỤC BẢNG", size=14)
    p_tbls_placeholder = doc.add_paragraph()
    doc.add_page_break()

    # =========================================================================
    # 11. TRANG KÍ HIỆU CÁC CỤM TỪ VIẾT TẮT'''

assert old_toc_and_lists_pattern.search(code), "old_toc_and_lists_pattern not found"
code = old_toc_and_lists_pattern.sub(new_toc_and_lists_block, code, count=1)

# 7. Make long headings & captions concise (<= 70 chars) so every entry in MỤC LỤC, DANH MỤC SƠ ĐỒ, HÌNH,
#    and DANH MỤC BẢNG fits cleanly on a single line with dot leaders
heading_replacements = {
    'add_h3("1.1.2. Các hệ thống có tích hợp công cụ xây dựng cấu hình máy tính (Build PC)")':
        'add_h3("1.1.2. Các hệ thống tích hợp công cụ xây dựng cấu hình máy tính (Build PC)")',
    'add_h3("2.2.2. Phân nhóm chức năng (Mua sắm, Build PC, Thanh lý, Quản lý kho, Tích hợp API)")':
        'add_h3("2.2.2. Phân nhóm các phân hệ chức năng cốt lõi của hệ thống")',
    'add_h3("2.3.2. Luồng Input – Processing – Output của các tiến trình nghiệp vụ chính")':
        'add_h3("2.3.2. Mô hình Input – Processing – Output các tiến trình nghiệp vụ")',
    'add_h3("2.5.1. Cơ chế phân tải giữa SQL Server (dữ liệu giao dịch) và PostgreSQL (dữ liệu vận hành kho)")':
        'add_h3("2.5.1. Cơ chế phân tải dữ liệu song song giữa SQL Server và PostgreSQL")',
    'add_h3("3.3.1. Chức năng mua sắm, đánh giá 1 lần/sản phẩm, giỏ hàng và mua hàng thanh lý")':
        'add_h3("3.3.1. Chức năng mua sắm, đánh giá 1 lần/sản phẩm và hàng thanh lý")',
}
for k, v in heading_replacements.items():
    assert k in code, f"Heading not found: {k}"
    code = code.replace(k, v)

# Fix Chapter 2 tail section numbering and page break before Chapter 3
old_ch2_tail = '''    doc.add_page_break()

    # =========================================================================
    # CHƯƠNG 3. CÀI ĐẶT THỬ NGHIỆM, KẾT QUẢ VÀ ĐÁNH GIÁ
    # =========================================================================
    add_h3("2.5.3. Ma trận truy vết 18 Quy định nghiệp vụ (Traceability Matrix)")
    add_body(
        "Nhằm đảm bảo 100% các quy định nghiệp vụ đều được hiện thực hóa đầy đủ trong mã nguồn và kiểm thử nghiêm ngặt, "
        "Bảng 2.23 biểu diễn Ma trận truy vết kết nối giữa Quy định nghiệp vụ (Business Rules), Ca sử dụng (Use Case), "
        "Lớp điều khiển/dịch vụ xử lý (Service Layer), Bảng CSDL lưu trữ, Màn hình giao diện và Mã kịch bản kiểm thử (Test Case):"
    )'''

new_ch2_tail = '''    add_h3("2.7.4. Ma trận truy vết 18 Quy định nghiệp vụ (Traceability Matrix)")
    add_body(
        "Nhằm đảm bảo 100% các quy định nghiệp vụ đều được hiện thực hóa đầy đủ trong mã nguồn và kiểm thử nghiêm ngặt, "
        "Bảng 2.24 biểu diễn Ma trận truy vết kết nối giữa Quy định nghiệp vụ (Business Rules), Ca sử dụng (Use Case), "
        "Lớp điều khiển/dịch vụ xử lý (Service Layer), Bảng CSDL lưu trữ, Màn hình giao diện và Mã kịch bản kiểm thử (Test Case):"
    )'''

assert old_ch2_tail in code, "old_ch2_tail not found"
code = code.replace(old_ch2_tail, new_ch2_tail, 1)

code = code.replace(
    'add_h2("2.6. THIẾT KẾ ĐIỀU HƯỚNG MÀN HÌNH (SITE MAP)")',
    'add_h2("2.8. THIẾT KẾ ĐIỀU HƯỚNG MÀN HÌNH (SITE MAP)")'
)
code = code.replace(
    '    add_chapter_title("CHƯƠNG 3. CÀI ĐẶT THỬ NGHIỆM, KẾT QUẢ VÀ ĐÁNH GIÁ")',
    '    doc.add_page_break()\n    add_chapter_title("CHƯƠNG 3. CÀI ĐẶT THỬ NGHIỆM, KẾT QUẢ VÀ ĐÁNH GIÁ")'
)

# Fix Chapter 2 text cross-references
text_ref_fixes = {
    '"Sơ đồ 2.1 và Bảng 2.3 trình bày mô hình Use Case tổng quát thể hiện mối quan hệ giữa các tác nhân và các ca sử dụng trong hệ thống TechStore."':
        '"Sơ đồ 2.1, Sơ đồ 2.2, Sơ đồ 2.3 và các Bảng từ 2.3 đến 2.6 trình bày mô hình ngữ cảnh, phân rã chức năng và Use Case tổng quát thể hiện mối quan hệ giữa các tác nhân và các ca sử dụng trong hệ thống TechStore."',
    '"Trên cơ sở phân rã 6 phân hệ cốt lõi, Bảng 2.1 mô tả chi tiết mô hình Đầu vào – Xử lý – Kết xuất (IPO Model) của từng tiến trình nghiệp vụ:"':
        '"Trên cơ sở phân rã 6 phân hệ cốt lõi, Bảng 2.3 mô tả chi tiết mô hình Đầu vào – Xử lý – Kết xuất (IPO Model) của từng tiến trình nghiệp vụ:"',
    '"Bảng 2.2 phân định rõ trách nhiệm và phạm vi quyền hạn của từng nhóm người dùng (Actors) tương tác với hệ thống:"':
        '"Bảng 2.4 phân định rõ trách nhiệm và phạm vi quyền hạn của từng nhóm người dùng (Actors) tương tác với hệ thống:"',
    '"Hệ thống TechStore áp dụng 18 Quy định nghiệp vụ (Business Rules) nghiêm ngặt để đảm bảo an ninh, tính toàn vẹn dữ liệu và trải nghiệm khách hàng (Bảng 2.3):"':
        '"Hệ thống TechStore áp dụng 18 Quy định nghiệp vụ (Business Rules) nghiêm ngặt để đảm bảo an ninh, tính toàn vẹn dữ liệu và trải nghiệm khách hàng (Bảng 2.5):"',
    '"Nhằm làm sáng tỏ cơ chế xử lý dữ liệu và luồng thông tin giữa các thành phần phần mềm, Bảng 2.3 trình bày chi tiết "':
        '"Nhằm làm sáng tỏ cơ chế xử lý dữ liệu và luồng thông tin giữa các thành phần phần mềm, Bảng 2.7 trình bày chi tiết "',
    '"Đặc tả luồng xử lý Backend của 4 tiến trình nghiệp vụ cốt lõi nghiệp vụ cốt lõi"':
        '"Đặc tả luồng xử lý Backend của 4 tiến trình nghiệp vụ cốt lõi"',
    '"theo thuật toán ưu tiên địa lý như thể hiện ở Sơ đồ 2.3: Nếu khách hàng chọn phương thức Nhận trực tiếp tại kho (BOPIS), "':
        '"theo thuật toán ưu tiên địa lý như thể hiện ở Sơ đồ 2.9 và Sơ đồ 2.10: Nếu khách hàng chọn phương thức Nhận trực tiếp tại kho (BOPIS), "',
    '"Dưới đây là bảng đặc tả chi tiết cho 5 Use Case trọng tâm nhất của hệ thống TechStore (từ Bảng 2.4 đến Bảng 2.8)."':
        '"Dưới đây là bảng đặc tả chi tiết cho 5 Use Case trọng tâm nhất của hệ thống TechStore (từ Bảng 2.8 đến Bảng 2.12)."',
    '"Sơ đồ 2.8 biểu diễn sơ đồ thực thể kết hợp (Entity Relationship Diagram – ERD) của toàn bộ hệ thống và các Bảng từ 2.9 đến 2.18 mô tả chi tiết cấu trúc từng bảng dữ liệu."':
        '"Sơ đồ 2.21 biểu diễn sơ đồ thực thể kết hợp (Entity Relationship Diagram – ERD) của toàn bộ hệ thống và các Bảng từ 2.13 đến 2.22 mô tả chi tiết cấu trúc từng bảng dữ liệu."',
    '"module PCBuilderService được thiết kế dựa trên ma trận 7 quy tắc kiểm tra tương thích phần cứng trình bày tại Bảng 2.19."':
        '"module PCBuilderService được thiết kế dựa trên ma trận 7 quy tắc kiểm tra tương thích phần cứng trình bày tại Bảng 2.23."',
}
for k, v in text_ref_fixes.items():
    assert k in code, f"Text ref not found: {k}"
    code = code.replace(k, v)

# Make figure & table captions concise (<= 68 chars) so every entry in DANH MỤC SƠ ĐỒ, HÌNH & DANH MỤC BẢNG fits on 1 line
concise_captions = {
    '"Mô hình kiến trúc giao tiếp Client - Server qua RESTful API và tích hợp dịch vụ"':
        '"Mô hình kiến trúc giao tiếp Client - Server qua RESTful API"',
    '"Sơ đồ phân rã chức năng hệ thống (Functional Decomposition Diagram - FDD)"':
        '"Sơ đồ phân rã chức năng hệ thống (Functional Decomposition)"',
    '"Sơ đồ Use Case tổng quát toàn hệ thống thương mại điện tử TechStore"':
        '"Sơ đồ Use Case tổng quát toàn hệ thống thương mại TechStore"',
    '"Sơ đồ Use Case phân rã - Phân hệ Mua hàng, Giỏ hàng và Thanh toán trực tuyến"':
        '"Sơ đồ Use Case phân rã - Phân hệ Mua hàng và Thanh toán"',
    '"Sơ đồ Use Case phân rã - Phân hệ Tự xây dựng cấu hình (Build PC) & Kiểm tra tương thích"':
        '"Sơ đồ Use Case phân rã - Phân hệ Tự xây dựng cấu hình PC"',
    '"Sơ đồ Use Case phân rã - Phân hệ Quản trị Đa kho hàng & Luân chuyển tồn kho"':
        '"Sơ đồ Use Case phân rã - Phân hệ Quản trị Đa kho hàng"',
    '"Sơ đồ Use Case phân rã - Phân hệ Giám sát IoT Container & Bản đồ WebGIS"':
        '"Sơ đồ Use Case phân rã - Phân hệ Giám sát IoT và WebGIS"',
    '"Sơ đồ Use Case phân rã - Phân hệ Dịch vụ kỹ thuật & Đánh giá sản phẩm"':
        '"Sơ đồ Use Case phân rã - Phân hệ Dịch vụ kỹ thuật và Đánh giá"',
    '"Biểu đồ lớp phân tích hệ thống (Mô hình Boundary - Control - Entity / BCE)"':
        '"Biểu đồ lớp phân tích hệ thống (Mô hình Boundary-Control-Entity)"',
    '"Biểu đồ trạng thái Đơn hàng và Vòng đời thiết bị IoT (State Machine Diagram)"':
        '"Biểu đồ trạng thái Đơn hàng và Vòng đời thiết bị IoT Container"',
    '"Sơ đồ hoạt động (Activity Diagram) quy trình Đặt hàng và Thanh toán trực tuyến"':
        '"Sơ đồ hoạt động (Activity) quy trình Đặt hàng và Thanh toán"',
    '"Sơ đồ hoạt động (Activity Diagram) kiểm tra xung đột 7 quy tắc phần cứng Build PC"':
        '"Sơ đồ hoạt động (Activity) kiểm tra 7 quy tắc xung đột Build PC"',
    '"Sơ đồ hoạt động (Activity Diagram) điều phối đa kho và Khóa lạc quan (Optimistic Locking)"':
        '"Sơ đồ hoạt động (Activity) điều phối đa kho và Khóa lạc quan"',
    '"Sơ đồ hoạt động (Activity Diagram) tiếp nhận Telemetry IoT ESP32 và Kích hoạt cảnh báo"':
        '"Sơ đồ hoạt động (Activity) tiếp nhận Telemetry IoT và Cảnh báo"',
    '"Sơ đồ tuần tự (Sequence Diagram) đăng nhập, xác thực JWT và phân quyền RBAC"':
        '"Sơ đồ tuần tự (Sequence) đăng nhập, xác thực JWT và phân quyền"',
    '"Sơ đồ tuần tự (Sequence Diagram) đặt hàng, khóa tồn kho và xác thực VNPAY IPN"':
        '"Sơ đồ tuần tự (Sequence) đặt hàng, trừ tồn kho và VNPAY IPN"',
    '"Sơ đồ tuần tự (Sequence Diagram) kiểm tra tương thích Build PC và tính PSU Headroom"':
        '"Sơ đồ tuần tự (Sequence) kiểm tra tương thích phần cứng Build PC"',
    '"Sơ đồ tuần tự (Sequence Diagram) khách hàng đánh giá sản phẩm (ràng buộc 1 lần duy nhất)"':
        '"Sơ đồ tuần tự (Sequence) đánh giá sản phẩm (ràng buộc 1 lần)"',
    '"Sơ đồ tuần tự (Sequence Diagram) tiếp nhận Telemetry IoT ESP32 và đồng bộ WebGIS Leaflet"':
        '"Sơ đồ tuần tự (Sequence) tiếp nhận Telemetry IoT và bản đồ GIS"',
    '"Biểu đồ lớp thiết kế chi tiết hệ thống (Detailed Design Class Diagram)"':
        '"Biểu đồ lớp thiết kế chi tiết hệ thống (Detailed Class Diagram)"',
    '"Sơ đồ thực thể quan hệ cơ sở dữ liệu (Physical ERD - Dual Database SQL Server & PostgreSQL)"':
        '"Sơ đồ thực thể quan hệ CSDL song song (SQL Server & PostgreSQL)"',
    '"Sơ đồ cấu trúc điều hướng màn hình hệ thống (Form Site Map & Navigation Architecture)"':
        '"Sơ đồ cấu trúc điều hướng màn hình hệ thống (Form Site Map)"',
    '"Giao diện bảng điều khiển Quản trị viên và đối soát đồng bộ 2 CSDL đạt 100%"':
        '"Giao diện Quản trị viên và đối soát đồng bộ 2 CSDL đạt 100%"',
    '"Giao diện Trang chủ TechStore với danh mục sản phẩm và Flash Sale giờ vàng"':
        '"Giao diện Trang chủ TechStore và khu vực Flash Sale giờ vàng"',
    '"Giao diện So sánh trực quan thông số kỹ thuật và tồn kho 5 miền giữa 3 sản phẩm"':
        '"Giao diện So sánh trực quan thông số kỹ thuật giữa 3 sản phẩm"',
    '"Giao diện Chuyên mục Hàng giảm giá sốc / Hàng thanh lý chính hãng (-50%)"':
        '"Giao diện Chuyên mục Hàng giảm giá sốc / Hàng thanh lý (-50%)"',
    '"Giao diện Bản đồ số Web GIS Leaflet giám sát 5 kho tổng và container IoT"':
        '"Giao diện Bản đồ số Web GIS Leaflet giám sát 5 kho và đội xe"',
    '"Giao diện Công cụ tự xây dựng cấu hình máy tính (Build PC) và cảnh báo xung đột"':
        '"Giao diện Công cụ tự xây dựng cấu hình máy tính (Build PC)"',
    '"Giao diện Tư vấn cấu hình máy tính tự động theo ngân sách và ước tính FPS"':
        '"Giao diện Tư vấn cấu hình máy tính tự động bằng AI theo ngân sách"',
    '"Giao diện Giỏ hàng, áp dụng mã giảm giá và chọn phương thức giao nhận đa kho"':
        '"Giao diện Giỏ hàng, mã giảm giá và chọn phương thức giao nhận"',
    '"Giao diện Cổng thanh toán điện tử VNPAY-QR xác thực chữ ký số HMAC-SHA512"':
        '"Giao diện Cổng thanh toán VNPAY-QR xác thực chữ ký HMAC-SHA512"',
    '"Giao diện Trung tâm tra cứu vận đơn bưu cục GHTK/GHN và Bảo hành điện tử S/N"':
        '"Giao diện Tra cứu Bảo hành điện tử chính hãng theo mã Serial S/N"',
    '"Đặc tả luồng Input – Processing – Output (IPO Model) của 6 phân hệ cốt lõi"':
        '"Đặc tả luồng Input – Processing – Output của 6 phân hệ cốt lõi"',
    '"Bảng phân loại trách nhiệm nghiệp vụ theo 4 Tác nhân (Actor Responsibilities)"':
        '"Phân loại trách nhiệm nghiệp vụ theo 4 nhóm Tác nhân hệ thống"',
    '"Danh mục 18 Quy định nghiệp vụ nghiêm ngặt (Business Rules BR-01 đến BR-18)"':
        '"Danh mục 18 Quy định nghiệp vụ nghiêm ngặt (BR-01 đến BR-18)"',
    '"Đặc tả Use Case UC02: Đánh giá sản phẩm (ràng buộc 1 lần/tài khoản/sản phẩm)"':
        '"Đặc tả Use Case UC02: Đánh giá sản phẩm (ràng buộc 1 lần/SP)"',
    '"Đặc tả Use Case UC03: Tự xây dựng cấu hình PC và kiểm tra xung đột phần cứng"':
        '"Đặc tả Use Case UC03: Tự xây dựng cấu hình PC và kiểm tra xung đột"',
    '"Đặc tả Use Case UC04: Đặt hàng đa kho, trừ/hoàn tồn kho và thanh toán trực tuyến"':
        '"Đặc tả Use Case UC04: Đặt hàng đa kho, trừ kho và thanh toán QR"',
    '"Đặc tả Use Case UC05: Quản trị đa kho GIS, điều chuyển tồn kho và giám sát IoT"':
        '"Đặc tả Use Case UC05: Quản trị đa kho GIS và giám sát Container"',
    '"Cấu trúc bảng Products (Sản phẩm và thông số phần cứng trên SQL Server)"':
        '"Cấu trúc bảng Products (Sản phẩm và thông số trên SQL Server)"',
    '"Cấu trúc bảng ProductReviews (Đánh giá sản phẩm duy nhất 1 lần/người dùng)"':
        '"Cấu trúc bảng ProductReviews (Đánh giá 1 lần trên SQL Server)"',
    '"Cấu trúc bảng OrderItems (Chi tiết mặt hàng trong đơn trên SQL Server)"':
        '"Cấu trúc bảng OrderItems (Chi tiết mặt hàng trên SQL Server)"',
    '"Cấu trúc bảng PaymentTransactions (Giao dịch VNPay/MoMo trên SQL Server)"':
        '"Cấu trúc bảng PaymentTransactions (Giao dịch trên SQL Server)"',
    '"Cấu trúc bảng Warehouses_GIS (Kho hàng không gian địa lý trên PostgreSQL)"':
        '"Cấu trúc bảng Warehouses_GIS (Kho không gian trên PostgreSQL)"',
    '"Cấu trúc bảng Warehouse_Inventory (Tồn kho phân tán 5 miền trên PostgreSQL)"':
        '"Cấu trúc bảng Warehouse_Inventory (Tồn kho vùng trên PostgreSQL)"',
    '"Cấu trúc bảng Container_Fleet_IoT (Đội xe container và cảm biến trên PostgreSQL)"':
        '"Cấu trúc bảng Container_Fleet_IoT (Container IoT trên PostgreSQL)"',
    '"Các ngưỡng điểm ngắt giao diện tự động đáp ứng (Responsive Breakpoints)"':
        '"Các ngưỡng điểm ngắt giao diện tự động đáp ứng (Breakpoints)"',
    '"Kết quả kiểm thử hiệu năng và khả năng chịu tải cơ sở dữ liệu song song"':
        '"Kết quả kiểm thử hiệu năng và chịu tải cơ sở dữ liệu song song"',
}
for k, v in concise_captions.items():
    assert k in code, f"Caption not found: {k}"
    code = code.replace(k, v)

# 8. Before saving the document, compute page numbers for every bookmark in Section 1 and populate
#    p_toc_placeholder, p_figs_placeholder, p_tbls_placeholder, and enable <w:updateFields w:val="true"/>!
populate_indices_code = '''
    # =========================================================================
    # TÍNH TOÁN SỐ TRANG & ĐIỀN MỤC LỤC, DANH MỤC HÌNH, DANH MỤC BẢNG TỰ ĐỘNG
    # =========================================================================
    body_el = doc._body._body
    PAGE_H_PT = 720.0  # Chiều cao khả dụng trang A4 (25.7 cm ~ 728 pt)
    cur_page = 1
    cur_y = 0.0
    in_sec1 = False
    bm_to_page = {}

    for child in body_el:
        tag = child.tag.split('}')[-1] if '}' in child.tag else child.tag
        if not in_sec1:
            # Section 1 bắt đầu ngay sau thẻ p có chứa sectPr của Section 0
            if tag == 'p' and child.find('.//' + qn('w:sectPr')) is not None:
                in_sec1 = True
                cur_page = 1
                cur_y = 0.0
            continue

        if tag == 'p':
            # Kiểm tra ngắt trang cứng
            for br in child.findall('.//' + qn('w:br')):
                if br.get(qn('w:type')) == 'page':
                    cur_page += 1
                    cur_y = 0.0
            has_img = child.find('.//' + qn('w:drawing')) is not None
            txt = ''.join([t.text for t in child.findall('.//' + qn('w:t')) if t.text])
            if has_img:
                h_est = 335.0  # 11.6 cm image + spacing (~1/2 trang A4)
            else:
                lines = max(1, (len(txt) // 85) + 1)
                h_est = lines * 21.0 + 6.0

            if cur_y + h_est > PAGE_H_PT and cur_y > 40.0:
                cur_page += 1
                cur_y = 0.0

            for bms in child.findall('.//' + qn('w:bookmarkStart')):
                bname = bms.get(qn('w:name'))
                if bname:
                    bm_to_page[bname] = cur_page

            cur_y += h_est

        elif tag == 'tbl':
            rows = child.findall('.//' + qn('w:tr'))
            for r in rows:
                r_txt = ''.join([t.text for t in r.findall('.//' + qn('w:t')) if t.text])
                r_lines = max(1, (len(r_txt) // 95) + 1)
                rh = r_lines * 16.5 + 8.0
                if cur_y + rh > PAGE_H_PT:
                    cur_page += 1
                    cur_y = rh
                else:
                    cur_y += rh

    # Điền các dòng MỤC LỤC có gắn Hyperlink & PAGEREF tới đúng Bookmark
    toc_parent = p_toc_placeholder._p.getparent()
    toc_idx = toc_parent.index(p_toc_placeholder._p)
    for bm_name, title_str, lvl, _ in collected_toc:
        pg = str(bm_to_page.get(bm_name, 1))
        left_dxa = 0 if lvl == 1 else (284 if lvl == 2 else 567)
        is_b = (lvl == 1)
        new_p = create_clickable_index_p(bm_name, "", title_str, pg, left_dxa=left_dxa, is_bold=is_b)
        toc_parent.insert(toc_idx, new_p)
        toc_idx += 1
    toc_parent.remove(p_toc_placeholder._p)

    # Điền các dòng DANH MỤC SƠ ĐỒ, HÌNH có gắn Hyperlink & PAGEREF tới đúng Bookmark
    fig_parent = p_figs_placeholder._p.getparent()
    fig_idx = fig_parent.index(p_figs_placeholder._p)
    for bm_name, label_code, title_str, _ in collected_figs:
        pg = str(bm_to_page.get(bm_name, 1))
        new_p = create_clickable_index_p(bm_name, f"{label_code}: ", title_str, pg, left_dxa=0, is_bold=False)
        fig_parent.insert(fig_idx, new_p)
        fig_idx += 1
    fig_parent.remove(p_figs_placeholder._p)

    # Điền các dòng DANH MỤC BẢNG có gắn Hyperlink & PAGEREF tới đúng Bookmark
    tbl_parent = p_tbls_placeholder._p.getparent()
    tbl_idx = tbl_parent.index(p_tbls_placeholder._p)
    for bm_name, table_code, title_str, _ in collected_tbls:
        pg = str(bm_to_page.get(bm_name, 1))
        new_p = create_clickable_index_p(bm_name, f"{table_code}: ", title_str, pg, left_dxa=0, is_bold=False)
        tbl_parent.insert(tbl_idx, new_p)
        tbl_idx += 1
    tbl_parent.remove(p_tbls_placeholder._p)

    # Bật cờ updateFields trong settings.xml để Word tự động đồng bộ số trang PAGEREF khi mở file
    settings_el = doc.settings.element
    if settings_el.find(qn('w:updateFields')) is None:
        uf = OxmlElement('w:updateFields')
        uf.set(qn('w:val'), 'true')
        settings_el.append(uf)
'''

save_anchor = '    out_paths = ['
assert save_anchor in code, "save_anchor not found"
code = code.replace(save_anchor, populate_indices_code + "\n" + save_anchor, 1)

with open("/Users/MAC/Downloads/DACN/generate_bao_cao_dacn_chuan.py", "w", encoding="utf-8") as f:
    f.write(code)

print("SUCCESSFULLY UPGRADED generate_bao_cao_dacn_chuan.py!")
