#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Script tự động sinh 23 sơ đồ chuẩn Draw.io (.drawio XML) và ảnh độ phân giải cao (.png)
phục vụ Báo cáo Đồ án Chuyên ngành TechStore - Khoa CNTT - HCMUNRE.
Sinh viên thực hiện: Nguyễn Lữ Khâm (MSSV: 1250080079)
GVHD: ThS. Nguyễn Thanh Truyền
"""

import os
import xml.etree.ElementTree as ET
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.patches as patches

DRAWIO_DIR = "/Users/MAC/Downloads/DACN/drawio"
IMAGES_DIR = "/Users/MAC/Downloads/DACN/docs/diagrams"
os.makedirs(DRAWIO_DIR, exist_ok=True)
os.makedirs(IMAGES_DIR, exist_ok=True)

# -------------------------------------------------------------
# DRAW.IO XML GENERATION HELPERS
# -------------------------------------------------------------
def create_drawio(title="Diagram"):
    mxfile = ET.Element('mxfile', host='app.diagrams.net', version='24.0.0', type='device')
    diagram = ET.SubElement(mxfile, 'diagram', id='diag-' + title.lower().replace(' ', '_'), name=title)
    model = ET.SubElement(diagram, 'mxGraphModel', dx='1400', dy='900', grid='1', gridSize='10',
                          guides='1', tooltips='1', connect='1', arrows='1', fold='1', page='1',
                          pageScale='1', pageWidth='1169', pageHeight='827', background='#ffffff', math='0', shadow='0')
    root = ET.SubElement(model, 'root')
    ET.SubElement(root, 'mxCell', id='0')
    ET.SubElement(root, 'mxCell', id='1', parent='0')
    return mxfile, root

def save_drawio(mxfile, filename):
    filepath = os.path.join(DRAWIO_DIR, filename)
    tree = ET.ElementTree(mxfile)
    ET.indent(tree, space="  ", level=0)
    tree.write(filepath, encoding='utf-8', xml_declaration=True)
    print(f"  [Draw.io] Saved: {filepath}")

def add_drawio_cell(root, cell_id, val, style, x, y, w, h, parent='1', vertex='1', edge=None, source=None, target=None):
    attrs = {'id': str(cell_id), 'value': val, 'style': style, 'parent': parent}
    if vertex:
        attrs['vertex'] = '1'
    if edge:
        attrs['edge'] = '1'
        if source: attrs['source'] = str(source)
        if target: attrs['target'] = str(target)
    cell = ET.SubElement(root, 'mxCell', **attrs)
    if x is not None and y is not None:
        ET.SubElement(cell, 'mxGeometry', x=str(x), y=str(y), width=str(w), height=str(h), **{'as': 'geometry'})
    elif edge:
        ET.SubElement(cell, 'mxGeometry', relative='1', **{'as': 'geometry'})
    return cell

print("Draw.io and Diagram generator initialized.")
