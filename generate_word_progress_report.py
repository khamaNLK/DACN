import os
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn

def set_cell_background(cell, hex_color):
    shading_xml = f'<w:shd {nsdecls("w")} w:fill="{hex_color}"/>'
    cell._tc.get_or_add_tcPr().append(parse_xml(shading_xml))

def set_cell_margins(cell, top=100, bottom=100, left=150, right=150):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = OxmlElement('w:tcMar')
    for m, val in [('top', top), ('bottom', bottom), ('left', left), ('right', right)]:
        node = OxmlElement(f'w:{m}')
        node.set(qn('w:w'), str(val))
        node.set(qn('w:type'), 'dxa')
        tcMar.append(node)
    tcPr.append(tcMar)

def create_report():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    doc = docx.Document()

    # Set page margins (Normal: 1 inch / 72pt)
    sections = doc.sections
    for section in sections:
        section.top_margin = Inches(1.0)
        section.bottom_margin = Inches(1.0)
        section.left_margin = Inches(1.0)
        section.right_margin = Inches(1.0)

    # Base Normal style: Times New Roman, 13pt
    style = doc.styles['Normal']
    font = style.font
    font.name = 'Times New Roman'
    font.size = Pt(13)
    font.color.rgb = RGBColor(15, 23, 42)

    # Helper for adding styled headings
    def add_custom_heading(text, level, space_before=14, space_after=6):
        h = doc.add_paragraph()
        h.paragraph_format.space_before = Pt(space_before)
        h.paragraph_format.space_after = Pt(space_after)
        run = h.add_run(text)
        run.font.name = 'Times New Roman'
        run.bold = True
        if level == 1:
            run.font.size = Pt(16)
            run.font.color.rgb = RGBColor(12, 74, 110) # Navy blue
            run.font.all_caps = True
            h.paragraph_format.keep_with_next = True
        elif level == 2:
            run.font.size = Pt(14)
            run.font.color.rgb = RGBColor(3, 105, 161) # Deep cyan
            h.paragraph_format.keep_with_next = True
        elif level == 3:
            run.font.size = Pt(13)
            run.font.color.rgb = RGBColor(15, 23, 42) # Dark slate
            run.italic = True
            h.paragraph_format.keep_with_next = True
        return h

    def add_p(text, bold_prefix="", italic=False, space_after=4):
        p = doc.add_paragraph()
        p.paragraph_format.line_spacing = 1.3
        p.paragraph_format.space_after = Pt(space_after)
        if bold_prefix:
            r_bold = p.add_run(bold_prefix)
            r_bold.font.name = 'Times New Roman'
            r_bold.font.size = Pt(13)
            r_bold.bold = True
        r_text = p.add_run(text)
        r_text.font.name = 'Times New Roman'
        r_text.font.size = Pt(13)
        r_text.italic = italic
        return p

    def add_bullet(text, bold_prefix=""):
        p = doc.add_paragraph(style='List Bullet')
        p.paragraph_format.line_spacing = 1.25
        p.paragraph_format.space_after = Pt(3)
        if bold_prefix:
            r_bold = p.add_run(bold_prefix)
            r_bold.font.name = 'Times New Roman'
            r_bold.font.size = Pt(12.5)
            r_bold.bold = True
        r_text = p.add_run(text)
        r_text.font.name = 'Times New Roman'
        r_text.font.size = Pt(12.5)
        return p

    def add_image_with_caption(img_path, caption_text, width_inch=6.2):
        if os.path.exists(img_path):
            p_img = doc.add_paragraph()
            p_img.alignment = WD_ALIGN_PARAGRAPH.CENTER
            p_img.paragraph_format.space_before = Pt(8)
            p_img.paragraph_format.space_after = Pt(4)
            p_img.paragraph_format.keep_with_next = True
            run = p_img.add_run()
            run.add_picture(img_path, width=Inches(width_inch))

            p_cap = doc.add_paragraph()
            p_cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
            p_cap.paragraph_format.space_before = Pt(2)
            p_cap.paragraph_format.space_after = Pt(12)
            r_cap = p_cap.add_run(caption_text)
            r_cap.font.name = 'Times New Roman'
            r_cap.font.size = Pt(11)
            r_cap.italic = True
            r_cap.font.color.rgb = RGBColor(71, 85, 105)
        else:
            p_err = doc.add_paragraph()
            r_err = p_err.add_run(f"[Hình ảnh minh chứng: {caption_text} - Đường dẫn: {img_path}]")
            r_err.italic = True
            r_err.font.color.rgb = RGBColor(185, 28, 28)

    # -------------------------------------------------------------
    # TRANG BÌA (COVER PAGE)
    # -------------------------------------------------------------
    p_univ = doc.add_paragraph()
    p_univ.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_univ.paragraph_format.space_after = Pt(2)
    r = p_univ.add_run("BỘ TÀI NGUYÊN VÀ MÔI TRƯỜNG\n")
    r.bold = True
    r.font.size = Pt(13)
    r2 = p_univ.add_run("TRƯỜNG ĐẠI HỌC TÀI NGUYÊN VÀ MÔI TRƯỜNG TP. HỒ CHÍ MINH\n")
    r2.bold = True
    r2.font.size = Pt(14)
    r3 = p_univ.add_run("KHOA CÔNG NGHỆ THÔNG TIN - BỘ MÔN CÔNG NGHỆ PHẦN MỀM")
    r3.bold = True
    r3.font.size = Pt(13)
    r3.font.color.rgb = RGBColor(71, 85, 105)

    p_line = doc.add_paragraph()
    p_line.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_line.paragraph_format.space_before = Pt(10)
    p_line.paragraph_format.space_after = Pt(35)
    r_line = p_line.add_run("━━━━━━━━━━━━━━━━━━━━━")
    r_line.font.color.rgb = RGBColor(2, 132, 199)

    p_title1 = doc.add_paragraph()
    p_title1.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_title1.paragraph_format.space_after = Pt(6)
    r_t1 = p_title1.add_run("BÁO CÁO TIẾN ĐỘ THỰC HIỆN ĐỒ ÁN CHUYÊN NGÀNH\n")
    r_t1.bold = True
    r_t1.font.size = Pt(16)
    r_t1.font.color.rgb = RGBColor(3, 105, 161)

    r_t2 = p_title1.add_run("(GIAI ĐOẠN TỪ TUẦN 1 ĐẾN TUẦN 10 - KẾ HOẠCH THEO ĐỀ CƯƠNG)")
    r_t2.bold = True
    r_t2.font.size = Pt(13)
    r_t2.font.color.rgb = RGBColor(100, 116, 139)

    p_topic = doc.add_paragraph()
    p_topic.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_topic.paragraph_format.space_before = Pt(25)
    p_topic.paragraph_format.space_after = Pt(45)
    r_top1 = p_topic.add_run("ĐỀ TÀI:\n")
    r_top1.font.size = Pt(13)
    r_top1.bold = True
    r_top2 = p_topic.add_run("XÂY DỰNG ỨNG DỤNG BÁN LAPTOP, THIẾT BỊ ĐIỆN TỬ\nVÀ PHỤ KIỆN ĐIỆN TỬ")
    r_top2.bold = True
    r_top2.font.size = Pt(17)
    r_top2.font.color.rgb = RGBColor(185, 28, 28)

    # Info table on cover
    info_table = doc.add_table(rows=5, cols=2)
    info_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    info_table.autofit = False
    
    info_data = [
        ("Giảng viên hướng dẫn:", "ThS. NGUYỄN THANH TRUYỀN"),
        ("Sinh viên thực hiện:", "NGUYỄN LỮ KHÂM"),
        ("Mã số sinh viên:", "1250080079"),
        ("Lớp chuyên ngành:", "12_ĐH_CNPM1 (Khóa: 2023 - 2027)"),
        ("Thời gian thực hiện:", "24/08/2026 – 06/12/2026 (Báo cáo Tuần 10: 29/10/2026)")
    ]

    for idx, (label, val) in enumerate(info_data):
        row = info_table.rows[idx]
        cell_lbl = row.cells[0]
        cell_val = row.cells[1]
        cell_lbl.width = Inches(2.3)
        cell_val.width = Inches(4.2)
        
        p1 = cell_lbl.paragraphs[0]
        p1.paragraph_format.space_after = Pt(4)
        p1.paragraph_format.line_spacing = 1.2
        r1 = p1.add_run(label)
        r1.bold = True
        r1.font.size = Pt(12.5)

        p2 = cell_val.paragraphs[0]
        p2.paragraph_format.space_after = Pt(4)
        p2.paragraph_format.line_spacing = 1.2
        r2 = p2.add_run(val)
        if idx in [0, 1]:
            r2.bold = True
            r2.font.color.rgb = RGBColor(12, 74, 110)
        r2.font.size = Pt(12.5)

    p_bottom = doc.add_paragraph()
    p_bottom.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_bottom.paragraph_format.space_before = Pt(65)
    r_bot = p_bottom.add_run("TP. HỒ CHÍ MINH, THÁNG 10 NĂM 2026")
    r_bot.bold = True
    r_bot.font.size = Pt(12)
    r_bot.font.color.rgb = RGBColor(100, 116, 139)

    doc.add_page_break()

    # -------------------------------------------------------------
    # PHẦN 1: TỔNG HỢP TIẾN ĐỘ THỰC HIỆN THEO ĐỀ CƯƠNG (TUẦN 1 - 10)
    # -------------------------------------------------------------
    add_custom_heading("PHẦN 1. BẢNG TỔNG HỢP ĐỐI CHIẾU TIẾN ĐỘ THỰC HIỆN (TUẦN 1 – TUẦN 10)", level=1)
    
    add_p("Căn cứ theo bản Đề cương chi tiết Đồ án chuyên ngành Công nghệ Phần mềm đã được Bộ môn Công nghệ Phần mềm và Giảng viên hướng dẫn ThS. Nguyễn Thanh Truyền phê duyệt, sinh viên Nguyễn Lữ Khâm báo cáo tiến độ và kết quả thực hiện tính đến hết Tuần 10 (thời điểm 29/10/2026) như sau:")

    tbl_progress = doc.add_table(rows=11, cols=5)
    tbl_progress.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl_progress.autofit = False

    headers = ["Thời Gian", "Nội Dung Kế Hoạch Theo Đề Cương", "Kết Quả Đã Hoàn Thành Thực Tế", "Tỷ Lệ", "Đánh Giá"]
    col_widths = [Inches(1.1), Inches(2.2), Inches(2.2), Inches(0.6), Inches(0.8)]

    # Style header row
    hdr_cells = tbl_progress.rows[0].cells
    for i, title in enumerate(headers):
        hdr_cells[i].width = col_widths[i]
        p = hdr_cells[i].paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        run = p.add_run(title)
        run.bold = True
        run.font.size = Pt(10.5)
        set_cell_background(hdr_cells[i], "E2E8F0")
        set_cell_margins(hdr_cells[i], top=120, bottom=120, left=100, right=100)

    rows_data = [
        ("Tuần 1\n(24/08–30/08)", "Khảo sát hệ thống bán thiết bị điện tử hiện hành, xác định phạm vi quản lý kho, giao nhận, lập đề cương chi tiết.", "Hoàn thành khảo sát quy trình nghiệp vụ thực tế, xác định kiến trúc 5 kho tổng toàn quốc và lập bản đề cương chi tiết.", "100%", "Đạt chuẩn"),
        ("Tuần 2\n(31/08–06/09)", "Nghiên cứu tài liệu lý thuyết Java, mô hình dữ liệu song song SQL Server & PostgreSQL, chuẩn REST API.", "Nghiên cứu kiến trúc Spring Boot 3.3.4 phân lớp, mô hình Dual-Database (SQL Server + PostGIS), chữ ký số HMAC-SHA512.", "100%", "Đạt chuẩn"),
        ("Tuần 3\n(07/09–13/09)", "Phân tích yêu cầu hệ thống, xác định tác nhân, xây dựng Use Case tổng quát và sơ đồ luồng nghiệp vụ.", "Xác định 5 tác nhân (Customer, Admin, Warehouse, Logistics, Payment Gateway); thiết lập đầy đủ sơ đồ Use Case và Activity.", "100%", "Đạt chuẩn"),
        ("Tuần 4\n(14/09–20/09)", "Phân tích và thiết kế CSDL, xây dựng ERD; phân bổ lưu trữ song song giữa SQL Server và PostgreSQL.", "Hoàn thiện ERD chuẩn 3NF, sinh 2 file script DDL sqlserver_schema_and_data.sql và postgresql_schema_and_data.sql.", "100%", "Đạt chuẩn"),
        ("Tuần 5\n(21/09–27/09)", "Khởi tạo dự án Java, thiết lập cấu hình môi trường, thiết kế giao diện tự động đáp ứng (Responsive).", "Tạo skeleton Maven Spring Boot, cấu hình Dual-Database Fallback; dựng giao diện Cyberpunk Dark Mode Responsive đa thiết bị.", "100%", "Đạt chuẩn"),
        ("Tuần 6\n(28/09–04/10)", "Cài đặt chức năng cơ bản: xác thực tài khoản (Google, Facebook), quản lý hồ sơ, danh mục sản phẩm và tin tức.", "Xây dựng Catalog Máy bộ TechStore WorkPro, Laptop & Linh kiện; xác thực JWT & OAuth Google/Facebook; phân quyền RBAC.", "100%", "Đạt chuẩn"),
        ("Tuần 7\n(05/10–11/10)", "Phát triển giỏ hàng, quy trình đặt hàng tiêu chuẩn và chuyên mục mua hàng giảm giá sốc (-50%).", "Xây dựng giỏ hàng đa kho tự động trừ/hoàn kho thực tế, nhận hàng BOPIS; khu vực Hàng Giảm Giá bảo hành 3-12 tháng.", "100%", "Đạt chuẩn"),
        ("Tuần 8\n(12/10–18/10)", "Lập trình công cụ tự xây dựng cấu hình PC, thuật toán kiểm tra xung đột phần cứng, tích hợp tư vấn AI.", "Xây dựng bộ luật 7 quy tắc tương thích phần cứng (Socket, RAM, Case, VGA, PSU); AI gợi ý chuẩn ngân sách (độ lệch < 5%).", "100%", "Đạt chuẩn"),
        ("Tuần 9\n(19/10–25/10)", "Phát triển phân hệ quản trị: quản lý đa kho, điều phối container, bản đồ GIS IoT thời gian thực.", "Tích hợp bản đồ số Web GIS Leaflet kết nối 5 kho; giám sát viễn thông container IoT (nhiệt độ âm, va đập, khóa điện tử).", "100%", "Đạt chuẩn"),
        ("Tuần 10\n(26/10–01/11)", "Tích hợp API thanh toán trực tuyến (VNPay, MoMo) vào luồng thanh toán giỏ hàng.", "Tích hợp VNPAY-QR HMAC-SHA512, Ví điện tử MoMo HMAC-SHA256, xuất hóa đơn điện tử VAT chuẩn thuế in PDF/A4.", "100%", "Đạt chuẩn")
    ]

    for row_idx, rdata in enumerate(rows_data):
        row = tbl_progress.rows[row_idx + 1]
        for col_idx, text in enumerate(rdata):
            cell = row.cells[col_idx]
            cell.width = col_widths[col_idx]
            p = cell.paragraphs[0]
            p.paragraph_format.line_spacing = 1.15
            p.paragraph_format.space_after = Pt(2)
            if col_idx in [0, 3, 4]:
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            run = p.add_run(text)
            run.font.size = Pt(10)
            if col_idx == 3:
                run.bold = True
                run.font.color.rgb = RGBColor(22, 101, 52)
            if col_idx == 4:
                run.bold = True
                run.font.color.rgb = RGBColor(2, 132, 199)
            if row_idx % 2 == 1:
                set_cell_background(cell, "F8FAFC")
            set_cell_margins(cell, top=80, bottom=80, left=80, right=80)

    add_p("Đánh giá chung tiến độ: Tính đến thời điểm kết thúc Tuần 10, sinh viên đã hoàn thành 100% các hạng mục công việc đã cam kết trong đề cương chi tiết. Đặc biệt, hệ thống đã được nâng cấp thêm Phân hệ Dịch vụ Sửa chữa & Bảo trì máy tính trực tuyến (8 gói dịch vụ, tra cứu phiếu hẹn thời gian thực) nhằm gia tăng tính ứng dụng thực tiễn của sản phẩm phần mềm.", italic=True)

    doc.add_page_break()

    # -------------------------------------------------------------
    # PHẦN 2: CHI TIẾT CÁC HẠNG MỤC HOÀN THÀNH & ẢNH MINH CHỨNG
    # -------------------------------------------------------------
    add_custom_heading("PHẦN 2. CHI TIẾT CÁC HẠNG MỤC ĐÃ HOÀN THÀNH VÀ ẢNH CHỤP MINH CHỨNG HỆ THỐNG", level=1)

    # TUẦN 1 - 2
    add_custom_heading("2.1. Tuần 1 & Tuần 2: Khảo sát thực tế, Cơ sở lý thuyết và Kiến trúc Dual-Database", level=2)
    add_bullet("Khảo sát quy trình vận hành thực tế của các hệ thống bán lẻ thiết bị công nghệ và linh kiện máy tính quy mô lớn, phân tích luồng chọn linh kiện PC và nhận diện các hạn chế về kiểm soát tương thích phần cứng cũng như quản lý kho bãi tập trung.", "Khảo sát thực tiễn: ")
    add_bullet("Lựa chọn ngăn xếp công nghệ: Java 17 LTS / Spring Boot 3.3.4, Tomcat 10.1 nhúng, Maven 3.9, Leaflet GIS 1.9, Vanilla JS ES6 + CSS Grid hiện đại.", "Ngăn xếp công nghệ: ")
    add_bullet("Thiết kế kiến trúc CSDL song song (Dual-Database Heterogeneous): Microsoft SQL Server chịu trách nhiệm các nghiệp vụ giao dịch tài chính ACID (Users, Orders, Payments, PC Builds, Products); PostgreSQL & PostGIS chịu trách nhiệm quản lý không gian địa lý (Warehouses GIS, Container Fleet, IoT Telematics sensor logs).", "Kiến trúc CSDL song song: ")

    # TUẦN 3 - 4
    add_custom_heading("2.2. Tuần 3 & Tuần 4: Phân tích yêu cầu, Mô hình Use Case & Thiết kế CSDL (ERD)", level=2)
    add_bullet("Xác định rõ 5 tác nhân chính tham gia vào hệ thống: Khách hàng (Customer), Quản trị viên (Admin), Quản lý kho (Warehouse Manager), Điều phối viên vận tải (Logistics Coordinator) và Cổng thanh toán bên thứ ba (VNPay, MoMo).", "Tác nhân hệ thống: ")
    add_bullet("Mô hình thực thể quan hệ ERD được chuẩn hóa đạt dạng chuẩn 3NF, thiết lập đầy đủ khóa chính (Primary Key), khóa ngoại (Foreign Key), ràng buộc toàn vẹn và các chỉ mục không gom cụm (Non-clustered Indexes) trên các trường tìm kiếm trọng yếu (Category, Brand, Price, OrderCode).", "Chuẩn hóa CSDL: ")

    # TUẦN 5 - 6
    add_custom_heading("2.3. Tuần 5 & Tuần 6: Khởi tạo mã nguồn Java, Responsive Web & Danh mục sản phẩm TechStore", level=2)
    add_bullet("Khởi tạo cấu trúc dự án Spring Boot theo đúng chuẩn Enterprise: config, controller, service, repository, model, dto.", "Cấu trúc dự án Java: ")
    add_bullet("Xây dựng danh mục hơn 70 sản phẩm máy tính để bàn (PC Văn phòng & Máy trạm TechStore WorkPro, HP ProDesk, Lenovo ThinkCentre Neo, Asus NUC AI), Laptop Gaming, Màn hình và Linh kiện với hình ảnh HD, thông số kỹ thuật chi tiết và tồn kho phân bổ trên 5 miền.", "Dữ liệu sản phẩm thực tế: ")
    add_bullet("Cài đặt cơ chế phân quyền đa tác nhân RBAC (Khách hàng, Quản trị viên, Quản lý kho, Điều phối viên Logistics) kết hợp quản lý đơn hàng cá nhân và kiểm soát đánh giá thực tế (mỗi tài khoản chỉ được đánh giá 1 lần trên mỗi sản phẩm).", "Phân quyền RBAC & Nghiệp vụ thực tế: ")
    add_bullet("Tích hợp tính năng quản lý hồ sơ người dùng, đổi mật khẩu, lịch sử đơn hàng và xác thực nhanh qua OAuth 2.0 (Google, Facebook).", "Xác thực tài khoản: ")

    add_image_with_caption(
        os.path.join(base_dir, 'docs', 'screenshots', '01_trang_chu_catalog.png'),
        "Hình 2.1: Giao diện Trang chủ TechStore với danh mục sản phẩm chính hãng, Flash Sale Giờ Vàng và Banner nổi bật"
    )

    add_image_with_caption(
        os.path.join(base_dir, 'docs', 'screenshots', '11_ho_so_nguoi_dung_oauth.png'),
        "Hình 2.2: Modal Hồ sơ người dùng và tính năng xác thực tài khoản nhanh qua Google / Facebook OAuth 2.0"
    )

    # TUẦN 7
    add_custom_heading("2.4. Tuần 7: Giỏ hàng, Đặt hàng đa kho & Phân hệ Hàng Giảm Giá Sốc (-50%)", level=2)
    add_bullet("Xây dựng giỏ hàng lưu trữ đồng bộ (Local State & Server State), tự động tính tổng tiền tức thì, áp dụng voucher giảm giá (TECH2026, VNPAY50).", "Quản lý Giỏ hàng: ")
    add_bullet("Hỗ trợ linh hoạt 2 hình thức nhận hàng: Giao hàng tận nơi toàn quốc (tự động tính cước vận chuyển theo tỉnh thành) hoặc Nhận trực tiếp tại kho gần nhất (BOPIS - Miễn phí 100%).", "Hình thức nhận hàng: ")
    add_bullet("Cập nhật và nâng cấp toàn diện khu vực 'Hàng thanh lý' thành 'Hàng giảm giá sốc (-50%)' với các mặt hàng xả kho, trưng bày showroom Like New 98-99%, hiển thị minh bạch lý do giảm giá và chế độ bảo hành 3 đến 12 tháng tại TechStore.", "Phân hệ Hàng giảm giá: ")

    add_image_with_caption(
        os.path.join(base_dir, 'docs', 'screenshots', '02_hang_giam_gia.png'),
        "Hình 2.3: Phân hệ Hàng Giảm Giá Sốc (-50%) với chính sách bảo hành và lý do giảm giá minh bạch"
    )

    add_image_with_caption(
        os.path.join(base_dir, 'docs', 'screenshots', '08_gio_hang_checkout.png'),
        "Hình 2.4: Giao diện Giỏ hàng, áp dụng Voucher và lựa chọn phương thức giao hàng / nhận tại kho"
    )

    # TUẦN 8
    add_custom_heading("2.5. Tuần 8: Công cụ Build PC, Ma trận xung đột phần cứng & AI gợi ý sát ngân sách", level=2)
    add_bullet("Xây dựng bộ luật 7 quy tắc kiểm tra tương thích phần cứng: Socket CPU vs Mainboard (LGA1700, AM5, AM4); Chuẩn khe cắm RAM (DDR4 vs DDR5); Kích thước Form Factor Mainboard vs Vỏ Case (ATX vs Micro-ATX); Chiều dài VGA mm vs Khoang chứa tối đa của Case; Ngàm tản nhiệt; Tính toán tổng công suất tiêu thụ TDP toàn dàn máy; Cảnh báo quá tải công suất nguồn PSU.", "Quy tắc kiểm tra phần cứng: ")
    add_bullet("Nâng cấp thuật toán AI PC Builder phân bổ vi mô theo 7 mốc ngân sách (10M, 15M, 20M, 25M, 35M, 50M). Đảm bảo tổng chi phí các linh kiện khớp sát mức dự toán của khách hàng với độ lệch cực thấp (< 5%), giải thích chi tiết lập luận kỹ thuật và tính toán bảng điểm FPS trong game.", "AI Phân bổ ngân sách tối ưu: ")

    add_image_with_caption(
        os.path.join(base_dir, 'docs', 'screenshots', '03_pc_builder_tuong_thich.png'),
        "Hình 2.5: Công cụ PC Builder kiểm tra xung đột phần cứng thời gian thực và thanh đo công suất nguồn PSU"
    )

    add_image_with_caption(
        os.path.join(base_dir, 'docs', 'screenshots', '04_ai_pc_builder_budget.png'),
        "Hình 2.6: AI Tư vấn cấu hình PC tự động khớp sát ngân sách yêu cầu (25 triệu đồng) và tính toán FPS"
    )

    # TUẦN 9
    add_custom_heading("2.6. Tuần 9: Quản trị đa kho toàn quốc, Điều phối Container & Bản đồ GIS IoT Telematics", level=2)
    add_bullet("Kết nối mạng lưới 5 Kho Tổng: Kho Hà Nội (WH-HN), Kho Cảng Hải Phòng (WH-HP), Kho Trung Chuyển Đà Nẵng (WH-DN), Kho Tổng TP.HCM (WH-HCM), Kho Cần Thơ (WH-CT). Quản lý số lượng tồn kho từng linh kiện trên từng kho bãi.", "Mạng lưới 5 Hub kho: ")
    add_bullet("Tích hợp Bản đồ số Web GIS Leaflet: Ghim tọa độ chính xác các kho bãi, vẽ tuyến vận chuyển huyết mạch Bắc - Nam và mô phỏng vị trí xe container di chuyển trực tiếp.", "Bản đồ số GIS: ")
    add_bullet("Giám sát Cảm biến IoT Telematics thời gian thực: Hiển thị đồng hồ nhiệt độ thùng xe (°C), độ ẩm (%), cảm biến sốc gia tốc va đập (G-Force) và trạng thái chốt cửa điện tử. Tự động cảnh báo viền đỏ và phát tín hiệu báo động khi nhiệt độ vượt 34°C hoặc va đập vượt 2.0G.", "Cảm biến IoT Container: ")

    add_image_with_caption(
        os.path.join(base_dir, 'docs', 'screenshots', '07_ban_do_da_kho_iot.png'),
        "Hình 2.7: Bản đồ số Web GIS Leaflet giám sát 5 kho tổng và Cảm biến IoT Container thời gian thực"
    )

    # TUẦN 10
    add_custom_heading("2.7. Tuần 10: Tích hợp API Cổng thanh toán trực tuyến (VNPay, MoMo) & Xuất Hóa đơn VAT", level=2)
    add_bullet("Tích hợp Cổng thanh toán VNPAY-QR: Sinh URL thanh toán chuẩn RFC, mã hóa chữ ký số HMAC-SHA512 chống giả mạo giao dịch, tạo mã QR tương thích ứng dụng Mobile Banking của hơn 30 ngân hàng tại Việt Nam.", "Cổng thanh toán VNPay: ")
    add_bullet("Tích hợp Cổng thanh toán Ví điện tử MoMo: Tính toán chữ ký HMAC-SHA256, sinh mã QR một chạm và cơ chế Callback/IPN tự động cập nhật trạng thái đơn hàng sang DA_THANH_TOAN.", "Cổng thanh toán MoMo: ")
    add_bullet("Hệ thống xuất Hóa đơn điện tử VAT chuẩn thuế: Tạo hóa đơn GTGT đầy đủ thông tin mã số thuế, mã tra cứu, danh sách chi tiết món hàng, tiền thuế VAT và hỗ trợ in trực tiếp ra khổ giấy A4 hoặc lưu file PDF.", "Hóa đơn điện tử VAT: ")

    add_image_with_caption(
        os.path.join(base_dir, 'docs', 'screenshots', '09_thanh_toan_vnpay_momo.png'),
        "Hình 2.8: Giao diện Cổng thanh toán điện tử VNPAY-QR với mã QR quét thanh toán trực tuyến"
    )

    add_image_with_caption(
        os.path.join(base_dir, 'docs', 'screenshots', '10_admin_dashboard_sync.png'),
        "Hình 2.9: Bảng điều khiển Quản trị viên (Admin Dashboard) và Báo cáo đối soát đồng bộ CSDL song song"
    )

    # PHÂN HỆ NÂNG CẤP: DỊCH VỤ SỬA CHỮA
    add_custom_heading("2.8. Phân hệ Nâng cấp Chuyên nghiệp Mở rộng: Dịch Vụ Sửa Chữa & Bảo Trì Máy Tính", level=2)
    add_p("Nhằm hoàn thiện chuỗi giá trị sau bán hàng cho hệ thống TechStore và nâng cao tính chuyên nghiệp của đồ án, sinh viên đã chủ động nghiên cứu và phát triển thêm Phân hệ Dịch vụ Sửa chữa & Bảo trì máy tính trực tuyến:")
    add_bullet("Niêm yết công khai bảng giá 8 gói dịch vụ phổ biến: Vệ sinh laptop tra keo MX-4 (150.000đ), Vệ sinh PC desktop đi dây (180.000đ), Cài Win bản quyền (150.000đ), Nâng cấp SSD NVMe/RAM (200.000đ), Sửa chữa mainboard mất nguồn (từ 550.000đ), Thay màn hình/bàn phím laptop (từ 450.000đ), Bảo trì phòng máy doanh nghiệp (90.000đ/máy), Cứu dữ liệu ổ cứng phòng sạch (từ 600.000đ).", "Bảng giá 8 gói dịch vụ: ")
    add_bullet("Form đặt lịch hẹn trực tuyến: Khách hàng lựa chọn mang máy đến Showroom hoặc Kỹ thuật viên đến tận nhà, chọn ngày hẹn và khung giờ phục vụ thuận tiện.", "Đặt lịch hẹn Online: ")
    add_bullet("Hệ thống cấp mã phiếu sửa chữa RP-YYYYMMDD-XXX: Khách hàng có thể nhập mã phiếu để theo dõi quy trình 5 giai đoạn thời gian thực (Tiếp nhận -> Chẩn đoán -> Đang sửa chữa -> Kiểm thử QA -> Hoàn thành bàn giao) kèm tên kỹ thuật viên phụ trách và kết quả đo đạc nhiệt độ máy.", "Tra cứu tiến độ 5 giai đoạn: ")

    add_image_with_caption(
        os.path.join(base_dir, 'docs', 'screenshots', '05_dich_vu_sua_chua.png'),
        "Hình 2.10: Trung tâm Dịch vụ Sửa chữa & Bảo trì máy tính với bảng giá niêm yết và quy trình 4 bước chuẩn hóa"
    )

    add_image_with_caption(
        os.path.join(base_dir, 'docs', 'screenshots', '06_tra_cuu_phieu_sua_chua.png'),
        "Hình 2.11: Giao diện Tra cứu tiến độ phiếu sửa chữa thời gian thực theo quy trình 5 giai đoạn trực quan"
    )

    # PHÂN HỆ THƯƠNG MẠI ĐIỆN TỬ NÂNG CAO
    add_custom_heading("2.9. Các Tính năng Thương mại Điện tử & Kỹ thuật Phần cứng Chuyên sâu", level=2)
    add_p("Để hệ thống TechStore vận hành mượt mà và đạt trải nghiệm người dùng hiện đại nhất, sinh viên đã nghiên cứu và tự phát triển bộ tính năng nâng cao:")
    add_bullet("Flash Sale Giờ Vàng Công Nghệ kèm đồng hồ đếm ngược thời gian thực (Countdown Timer), thanh tiến độ số lượng đã bán, Tìm kiếm gợi ý tự động (Live Search Autocomplete) kèm ảnh thu nhỏ, và Bộ lọc đa chiều kết hợp (Thương hiệu + Khoảng giá + Sắp xếp).", "Flash Sale & Tìm kiếm thông minh: ")
    add_bullet("So sánh thông số kỹ thuật trực quan (Side-by-Side Product Comparison): Cho phép chọn tối đa 3 sản phẩm bất kỳ để đối chiếu trực tiếp giá bán, mức giảm giá, đánh giá sao, cấu hình phần cứng, thời hạn bảo hành và tồn kho trên 5 miền.", "So sánh sản phẩm trực quan: ")
    add_bullet("Phân tích nghẽn cổ chai CPU - GPU (Bottleneck Calculator) ở 3 độ phân giải (1080p, 2K, 4K) và Xuất Bảng Báo Giá Cấu Hình PC TechStore (in khổ A4 hoặc lưu PDF có mã báo giá riêng).", "Báo giá PC & Phân tích Bottleneck: ")
    add_bullet("Trung tâm Tra cứu Đơn hàng, Hành trình Vận đơn GHTK/GHN & Bảo hành Điện tử Chính hãng theo mã Serial Number (S/N) hoặc số điện thoại.", "Tra cứu Bảo hành Điện tử & Vận đơn: ")

    add_image_with_caption(
        os.path.join(base_dir, 'docs', 'screenshots', '12_so_sanh_san_pham.png'),
        "Hình 2.12: Bảng so sánh trực quan thông số kỹ thuật, giá bán và tồn kho 5 miền giữa 3 sản phẩm"
    )

    add_image_with_caption(
        os.path.join(base_dir, 'docs', 'screenshots', '13_bao_gia_pc_chuan_phong_vu.png'),
        "Hình 2.13: Bảng Báo Giá Cấu Hình Máy Tính Cá Nhân (Custom PC Build) của TechStore hỗ trợ in A4 / xuất PDF"
    )

    add_image_with_caption(
        os.path.join(base_dir, 'docs', 'screenshots', '14_tra_cuu_bao_hanh_va_van_don.png'),
        "Hình 2.14: Trung tâm Tra cứu Đơn hàng, Hành trình Bưu cục GHTK/GHN và Bảo hành Điện tử theo Serial Number"
    )

    doc.add_page_break()

    # -------------------------------------------------------------
    # PHẦN 3: CÁC NÂNG CẤP KỸ THUẬT ĐÃ THỰC HIỆN ĐỂ TĂNG TÍNH CHUYÊN NGHIỆP
    # -------------------------------------------------------------
    add_custom_heading("PHẦN 3. CÁC NÂNG CẤP KỸ THUẬT ĐÃ THỰC HIỆN ĐỂ TĂNG TÍNH CHUYÊN NGHIỆP", level=1)
    
    add_p("Trong quá trình rà soát hệ thống theo yêu cầu của đề cương, sinh viên đã thực hiện một loạt các nâng cấp quan trọng nhằm giúp sản phẩm hoàn thiện ở mức cao nhất, tiệm cận các phần mềm thương mại thực tế:")

    add_custom_heading("1. Chuẩn hóa thương hiệu: 'Hàng thanh lý' thành 'Hàng giảm giá sốc'", level=2)
    add_p("Thuật ngữ 'Hàng thanh lý' thường tạo cảm giác sản phẩm lỗi hoặc kém chất lượng. Hệ thống đã nâng cấp toàn diện sang cụm từ 'Hàng giảm giá sốc (-50%)' với các cam kết rõ ràng: sản phẩm Like New 98-99%, trôi bảo hành chính hãng, có thời gian bảo hành từ 3 đến 12 tháng tại TechStore. Việc này giúp nâng cao uy tín thương hiệu và tăng tỷ lệ chuyển đổi đơn hàng.")

    add_custom_heading("2. Nâng cấp thuật toán AI PC Builder bám sát ngân sách vi mô", level=2)
    add_p("Khắc phục hoàn toàn nhược điểm dội giá của thuật toán trước đây bằng cách bổ sung 16 linh kiện mới thuộc phân khúc phổ thông và tầm trung (CPU i3-12100F, i5-12400F, Ryzen 5 5600; Mainboard H610M, A520M; VGA GTX 1650, RX 6600, RTX 3050; Nguồn 450W, 550W...). Thuật toán AI mới phân bổ chi phí chuẩn xác, giúp cấu hình sinh ra bám sát ngân sách yêu cầu với độ lệch dưới 5%, đồng thời xuất ra bảng phân tích chi phí và dự đoán điểm FPS rất trực quan.")

    add_custom_heading("3. Bổ sung trọn vẹn Phân hệ Dịch vụ Sửa chữa & Bảo dưỡng máy tính", level=2)
    add_p("Mở rộng kiến trúc hệ thống với đầy đủ Entity (RepairTicket.java), DTO (RepairBookingDTO.java), Service (RepairService.java) và REST Controller (RepairController.java). Phân hệ cung cấp quy trình khép kín từ lúc khách hàng đặt lịch đến khi nhận máy, có hệ thống theo dõi 5 giai đoạn chuyên nghiệp theo thời gian thực.")

    add_custom_heading("4. Hoàn thiện giao diện Quản lý hồ sơ và Xác thực OAuth 2.0", level=2)
    add_p("Bổ sung Modal Hồ sơ người dùng chuyên nghiệp hiển thị đầy đủ thông tin cá nhân của sinh viên Nguyễn Lữ Khâm, địa chỉ mặc định, chức năng mô phỏng đăng nhập nhanh một chạm qua Google và Facebook OAuth 2.0, đồng thời tích hợp cơ chế bảo mật phiên làm việc.")

    add_custom_heading("5. Cơ chế Dual-Database Fallback linh hoạt", level=2)
    add_p("Xây dựng cơ chế tự động nhận diện môi trường DualDatabaseConfig.java: Nếu máy chủ có sẵn cả SQL Server (cổng 1433) và PostgreSQL (cổng 5433), hệ thống sẽ kích hoạt chế độ song song đầy đủ. Trường hợp môi trường máy chấm bài của giảng viên chưa cài đặt driver PostgreSQL cục bộ, hệ thống sẽ tự động kích hoạt chế độ Fallback Hybrid lưu trữ an toàn mà không làm gián đoạn bất kỳ chức năng nào của ứng dụng web.")

    doc.add_page_break()

    # -------------------------------------------------------------
    # PHẦN 4: KẾ HOẠCH TRIỂN KHAI CÁC TUẦN TIẾP THEO (TUẦN 11 - 15)
    # -------------------------------------------------------------
    add_custom_heading("PHẦN 4. KẾ HOẠCH TRIỂN KHAI CHI TIẾT TỪ TUẦN 11 ĐẾN TUẦN 15", level=1)
    
    add_p("Nhằm đảm bảo đồ án được hoàn thiện mỹ mãn và sẵn sàng bảo vệ trước Hội đồng chấm đồ án chuyên ngành vào tuần đầu tháng 12/2026, sinh viên xây dựng kế hoạch chi tiết cho 5 tuần cuối cùng như sau:")

    tbl_future = doc.add_table(rows=6, cols=4)
    tbl_future.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl_future.autofit = False

    f_headers = ["Thời Gian", "Nội Dung Kế Hoạch Theo Đề Cương", "Nhiệm Vụ Kỹ Thuật Trọng Tâm", "Mục Tiêu Nghiệm Thu"]
    f_widths = [Inches(1.2), Inches(2.2), Inches(2.5), Inches(1.1)]

    f_hdr_cells = tbl_future.rows[0].cells
    for i, title in enumerate(f_headers):
        f_hdr_cells[i].width = f_widths[i]
        p = f_hdr_cells[i].paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        run = p.add_run(title)
        run.bold = True
        run.font.size = Pt(10.5)
        set_cell_background(f_hdr_cells[i], "E2E8F0")
        set_cell_margins(f_hdr_cells[i], top=120, bottom=120, left=100, right=100)

    f_rows_data = [
        ("Tuần 11\n(02/11–08/11)", "Tích hợp API vận chuyển (GHTK, GHN) tính phí thời gian thực và theo dõi hành trình.", "Mở rộng Webhook nhận cập nhật tọa độ bưu cục vận chuyển từ GHTK/GHN; vẽ timeline hành trình kiện hàng chi tiết từng chặng.", "Khách hàng tra cứu vận đơn bưu cục mượt mà"),
        ("Tuần 12\n(09/11–15/11)", "Hoàn thiện luồng kết nối API email tự động gửi thông báo và hóa đơn.", "Cấu hình thư viện JavaMailSender / SendGrid API; tạo template email HTML chuyên nghiệp gửi biên lai giao dịch tự động.", "Email hóa đơn gửi đến hộp thư khách hàng"),
        ("Tuần 13\n(16/11–22/11)", "Kiểm tra đồng bộ tính toàn vẹn dữ liệu giữa SQL Server và PostgreSQL, tinh chỉnh hiệu năng.", "Chạy kịch bản kiểm thử đối soát DatabaseSyncService; tạo chỉ mục tối ưu truy vấn thời gian thực < 50ms.", "Độ toàn vẹn dữ liệu đạt 100% giữa 2 CSDL"),
        ("Tuần 14\n(23/11–29/11)", "Kiểm thử độ chính xác truyền nhận API, kiểm tra Responsive di động, sửa lỗi tồn đọng.", "Thực hiện bộ 25 Test Cases chức năng, kiểm thử chịu tải bằng Apache JMeter; kiểm tra hiển thị trên iOS Safari và Android Chrome.", "Hệ thống hoạt động ổn định, không lỗi phát sinh"),
        ("Tuần 15\n(30/11–06/12)", "Tổng hợp kết quả, hoàn thiện tài liệu, định dạng báo cáo đồ án và chuẩn bị slide bảo vệ.", "Hoàn thiện cuốn Báo cáo toàn văn Đồ án chuyên ngành theo chuẩn quy định của Trường ĐH TN&MT TP.HCM; thiết kế slide bảo vệ.", "Sẵn sàng bảo vệ trước Hội đồng chấm đồ án")
    ]

    for row_idx, rdata in enumerate(f_rows_data):
        row = tbl_future.rows[row_idx + 1]
        for col_idx, text in enumerate(rdata):
            cell = row.cells[col_idx]
            cell.width = f_widths[col_idx]
            p = cell.paragraphs[0]
            p.paragraph_format.line_spacing = 1.15
            p.paragraph_format.space_after = Pt(2)
            if col_idx in [0, 3]:
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            run = p.add_run(text)
            run.font.size = Pt(10)
            if col_idx == 3:
                run.bold = True
                run.font.color.rgb = RGBColor(3, 105, 161)
            if row_idx % 2 == 1:
                set_cell_background(cell, "F8FAFC")
            set_cell_margins(cell, top=80, bottom=80, left=80, right=80)

    # -------------------------------------------------------------
    # PHẦN 5: KẾT LUẬN & XÁC NHẬN CỦA GIẢNG VIÊN VÀ SINH VIÊN
    # -------------------------------------------------------------
    add_custom_heading("PHẦN 5. KẾT LUẬN VÀ XÁC NHẬN ĐÁNH GIÁ TIẾN ĐỘ", level=1)

    add_p("1. Đánh giá của sinh viên thực hiện:")
    add_bullet("Sinh viên đã nghiêm túc tuân thủ kế hoạch nghiên cứu và cài đặt thực nghiệm theo đúng các mốc thời gian quy định trong đề cương.", "Về mặt tiến độ: ")
    add_bullet("Hệ thống TechStore đã hoạt động ổn định trên nền tảng Java Spring Boot, hoàn thiện xuất sắc 10 phân hệ nghiệp vụ, có đầy đủ dữ liệu thực tế và các bằng chứng thực nghiệm rõ ràng.", "Về mặt sản phẩm: ")
    add_bullet("Sinh viên cam kết tiếp tục nỗ lực hoàn thành các hạng mục từ Tuần 11 đến Tuần 15 đúng hạn và đạt kết quả cao nhất trong buổi bảo vệ đồ án chuyên ngành.", "Cam kết: ")

    p_sign = doc.add_paragraph()
    p_sign.paragraph_format.space_before = Pt(30)
    p_sign.paragraph_format.space_after = Pt(10)

    tbl_sign = doc.add_table(rows=2, cols=2)
    tbl_sign.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl_sign.autofit = False

    cell_gv = tbl_sign.rows[0].cells[0]
    cell_sv = tbl_sign.rows[0].cells[1]
    cell_gv.width = Inches(3.5)
    cell_sv.width = Inches(3.5)

    p_gv_title = cell_gv.paragraphs[0]
    p_gv_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r_gvt = p_gv_title.add_run("Ý KIẾN CỦA GIẢNG VIÊN HƯỚNG DẪN\n")
    r_gvt.bold = True
    r_gvt.font.size = Pt(12)
    r_gvs = p_gv_title.add_run("(Ký và ghi rõ họ tên)")
    r_gvs.italic = True
    r_gvs.font.size = Pt(10.5)

    p_sv_title = cell_sv.paragraphs[0]
    p_sv_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r_svt = p_sv_title.add_run("SINH VIÊN THỰC HIỆN\n")
    r_svt.bold = True
    r_svt.font.size = Pt(12)
    r_svs = p_sv_title.add_run("(Ký và ghi rõ họ tên)")
    r_svs.italic = True
    r_svs.font.size = Pt(10.5)

    cell_gv_name = tbl_sign.rows[1].cells[0]
    cell_sv_name = tbl_sign.rows[1].cells[1]
    cell_gv_name.width = Inches(3.5)
    cell_sv_name.width = Inches(3.5)

    p_gvn = cell_gv_name.paragraphs[0]
    p_gvn.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_gvn.paragraph_format.space_before = Pt(75)
    r_gn = p_gvn.add_run("ThS. NGUYỄN THANH TRUYỀN")
    r_gn.bold = True
    r_gn.font.size = Pt(12.5)
    r_gn.font.color.rgb = RGBColor(12, 74, 110)

    p_svn = cell_sv_name.paragraphs[0]
    p_svn.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_svn.paragraph_format.space_before = Pt(75)
    r_sn = p_svn.add_run("NGUYỄN LỮ KHÂM\n")
    r_sn.bold = True
    r_sn.font.size = Pt(12.5)
    r_sn.font.color.rgb = RGBColor(12, 74, 110)
    r_mssv = p_svn.add_run("MSSV: 1250080079")
    r_mssv.font.size = Pt(11)
    r_mssv.font.color.rgb = RGBColor(71, 85, 105)

    # Save to file
    out_file1 = "1250080079_NguyenLuKham_BaoCaoTienDo_Tuan10.docx"
    out_file2 = os.path.join("docs", "1250080079_NguyenLuKham_BaoCaoTienDo_Tuan10.docx")
    out_file3 = "1250080079_NguyenLuKham_BaoCaoHoanChinh_DoAnChuyenNganh.docx"
    out_file4 = os.path.join("docs", "1250080079_NguyenLuKham_BaoCaoHoanChinh_DoAnChuyenNganh.docx")
    
    doc.save(out_file1)
    doc.save(out_file2)
    doc.save(out_file3)
    doc.save(out_file4)
    print(f"Report saved to {out_file1}, {out_file2}, {out_file3}, and {out_file4}")

if __name__ == "__main__":
    create_report()
