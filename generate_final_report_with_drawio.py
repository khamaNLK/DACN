#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
BÁO CÁO ĐỒ ÁN CHUYÊN NGÀNH - BẢN NÂNG CẤP TOÀN DIỆN VỚI 23 SƠ ĐỒ DRAW.IO & 14 ẢNH CHỤP GIAO DIỆN
Trường Đại học Tài nguyên và Môi trường TP.HCM (HCMUNRE) - Khoa CNTT - Bộ môn CNPM
Đề tài: "Xây dựng ứng dụng bán laptop, thiết bị điện tử và phụ kiện điện tử" (TechStore)
Sinh viên thực hiện: Nguyễn Lữ Khâm (MSSV: 1250080079, Lớp: 12_ĐH_CNPM1, Khóa: 2023 - 2027)
Giảng viên hướng dẫn: ThS. Nguyễn Thanh Truyền
"""

import os
import sys
import docx
from docx.shared import Inches, Pt, RGBColor, Cm, Length
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement
from docx.oxml.ns import qn, nsdecls
from docx.oxml import parse_xml

BLACK = RGBColor(0, 0, 0)

def set_cell_margins(cell, top=100, bottom=100, left=140, right=140):
    tc = cell._tc
    tcPr = tc.get_or_add_tcPr()
    tcMar = OxmlElement('w:tcMar')
    for m, val in [('top', top), ('bottom', bottom), ('left', left), ('right', right)]:
        node = OxmlElement(f'w:{m}')
        node.set(qn('w:w'), str(val))
        node.set(qn('w:type'), 'dxa')
        tcMar.append(node)
    tcPr.append(tcMar)

def set_cell_border(cell, **kwargs):
    """kwargs: top, bottom, left, right. val='single', sz='4', color='000000'"""
    tcPr = cell._tc.get_or_add_tcPr()
    tcBorders = OxmlElement('w:tcBorders')
    for edge, border_def in kwargs.items():
        node = OxmlElement(f'w:{edge}')
        for key in ['val', 'color', 'sz', 'space']:
            if key in border_def:
                node.set(qn(f'w:{key}'), str(border_def[key]))
        tcBorders.append(node)
    tcPr.append(tcBorders)

def set_table_borders_black(table):
    tblPr = table._tbl.tblPr
    borders = OxmlElement('w:tblBorders')
    for edge in ['top', 'left', 'bottom', 'right', 'insideH']:
        border = OxmlElement(f'w:{edge}')
        border.set(qn('w:val'), 'single')
        border.set(qn('w:sz'), '4') # 0.5 pt
        border.set(qn('w:space'), '0')
        border.set(qn('w:color'), '000000')
        borders.append(border)
    insideV = OxmlElement('w:insideV')
    insideV.set(qn('w:val'), 'single')
    insideV.set(qn('w:sz'), '4')
    insideV.set(qn('w:space'), '0')
    insideV.set(qn('w:color'), '000000')
    borders.append(insideV)
    tblPr.append(borders)

def add_run_black(paragraph, text, size=13, bold=False, italic=False):
    run = paragraph.add_run(text)
    run.font.name = 'Times New Roman'
    run.font.size = Pt(size)
    run.font.color.rgb = BLACK
    run.bold = bold
    run.italic = italic
    return run

def set_section_page_Setup(section, restart_page_numbering=False):
    section.top_margin = Cm(2.0)
    section.bottom_margin = Cm(2.0)
    section.left_margin = Cm(3.0)
    section.right_margin = Cm(2.0)
    section.header_distance = Cm(1.0)
    section.footer_distance = Cm(1.2)
    
    if restart_page_numbering:
        sectPr = section._sectPr
        pgNumType = sectPr.find(qn('w:pgNumType'))
        if pgNumType is None:
            pgNumType = OxmlElement('w:pgNumType')
            sectPr.append(pgNumType)
        pgNumType.set(qn('w:start'), '1')

def add_footer_with_page_number(section, student_text="Sinh viên thực hiện: Nguyễn Lữ Khâm (MSSV: 1250080079)"):
    footer = section.footer
    footer.is_linked_to_previous = False
    p = footer.paragraphs[0]
    p.text = ""
    p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    p.paragraph_format.line_spacing = 1.0
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(0)
    
    run_info = add_run_black(p, student_text + "\tTrang ", size=10, italic=True)
    
    run_page = p.add_run()
    run_page.font.name = 'Times New Roman'
    run_page.font.size = Pt(10)
    run_page.font.color.rgb = BLACK
    fldSimple = OxmlElement('w:fldSimple')
    fldSimple.set(qn('w:instr'), 'PAGE')
    run_page._r.append(fldSimple)

print("Base setup functions compiled.")
