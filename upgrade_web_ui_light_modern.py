#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Chuyển đổi giao diện TechStore sang phong cách Tối giản & Hiện đại (Minimalist & Modern Light Theme):
- Sáng sủa, thanh lịch, nền trắng & slate-50 siêu sạch
- Thẻ sản phẩm bóng đổ nhẹ (subtle shadow), viền mỏng hairline #e2e8f0
- Typo hiện đại chuẩn SF Pro / Inter với độ tương phản cao (#0f172a)
- Header, Hero Banner, PC Builder, Modals, GIS Dashboard đồng bộ phong cách tối giản
"""

import os
import re

CSS_PATH = "src/main/resources/static/css/style.css"
HTML_PATH = "src/main/resources/static/index.html"
JS_APP_PATH = "src/main/resources/static/js/app.js"
JS_PC_PATH = "src/main/resources/static/js/pcbuilder.js"
JS_PAY_PATH = "src/main/resources/static/js/payment.js"
JS_MAP_PATH = "src/main/resources/static/js/warehouse-map.js"

# 1. READ STYLE.CSS
with open(CSS_PATH, "r", encoding="utf-8") as f:
    css = f.read()

# Replace :root
old_root_pattern = r':root\s*\{[^}]+\}'
new_root = ''':root {
  --primary: #0284c7;
  --primary-hover: #0369a1;
  --primary-glow: rgba(2, 132, 199, 0.2);
  --primary-light: #e0f2fe;
  --secondary: #0f172a;
  --accent: #10b981;
  --accent-warn: #f59e0b;
  --accent-danger: #ef4444;
  --accent-purple: #6366f1;
  --bg-dark: #f8fafc;
  --bg-body: #f8fafc;
  --bg-card: #ffffff;
  --bg-card-hover: #f8fafc;
  --bg-input: #ffffff;
  --bg-subtle: #f1f5f9;
  --text-main: #0f172a;
  --text-muted: #64748b;
  --text-subtle: #94a3b8;
  --border-color: #e2e8f0;
  --border-focus: #0284c7;
  --shadow-sm: 0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px 0 rgba(0, 0, 0, 0.03);
  --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.06), 0 2px 4px -2px rgba(0, 0, 0, 0.04);
  --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.07), 0 4px 6px -4px rgba(0, 0, 0, 0.03);
  --shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.08), 0 8px 10px -6px rgba(0, 0, 0, 0.03);
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --font-sans: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", "Segoe UI", Roboto, sans-serif;
}'''
css = re.sub(old_root_pattern, new_root, css, count=1)

# Body background
css = css.replace('background-color: var(--bg-dark);', 'background-color: #f8fafc;')
css = css.replace('color: var(--text-main);', 'color: #0f172a;')

# Topbar
css = re.sub(r'\.topbar\s*\{[^}]+\}', '''.topbar {
  background: #ffffff;
  border-bottom: 1px solid #e2e8f0;
  font-size: 0.82rem;
  padding: 6px 1rem;
  color: #475569;
}''', css)

css = css.replace('background: #060911;', 'background: #ffffff;')
css = css.replace('border-bottom: 1px solid rgba(255, 255, 255, 0.07);', 'border-bottom: 1px solid #e2e8f0;')

# Role badge pill
css = css.replace('background: linear-gradient(135deg, #0284c7, #6366f1);', 'background: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd;')

# Role select
css = css.replace('color: #38bdf8;', 'color: #0284c7;')

# Main Header
css = re.sub(r'\.main-header\s*\{[^}]+\}', '''.main-header {
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(16px);
  position: sticky;
  top: 0;
  z-index: 100;
  border-bottom: 1px solid #e2e8f0;
  padding: 12px 1rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.03);
}''', css)

# Logo brand
css = css.replace('color: white;', 'color: #0f172a;')
css = css.replace('color: #38bdf8;', 'color: #0284c7;')

# Search Input
css = re.sub(r'\.search-input\s*\{[^}]+\}', '''.search-input {
  width: 100%;
  background: #f8fafc;
  border: 1px solid #cbd5e1;
  padding: 10px 45px 10px 16px;
  border-radius: 10px;
  color: #0f172a;
  font-size: 0.9rem;
  outline: none;
  transition: all 0.2s ease;
}''', css)

# Navigation Bar
css = re.sub(r'\.nav-bar\s*\{[^}]+\}', '''.nav-bar {
  background: #ffffff;
  border-bottom: 1px solid #e2e8f0;
  padding: 0 1rem;
}''', css)

# Hero Banner
css = re.sub(r'\.hero-banner\s*\{[^}]+\}', '''.hero-banner {
  background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 45%, #ffffff 100%);
  border: 1px solid #bae6fd;
  border-radius: 16px;
  padding: 38px 32px;
  margin-bottom: 30px;
  box-shadow: 0 4px 20px -2px rgba(2, 132, 199, 0.08);
  position: relative;
  overflow: hidden;
}''', css)

css = css.replace('color: #94a3b8;', 'color: #64748b;')

# Product Card
css = re.sub(r'\.product-card\s*\{[^}]+\}', '''.product-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  position: relative;
}''', css)

css = css.replace('.product-card:hover {', '''.product-card:hover {
  transform: translateY(-4px);
  border-color: #cbd5e1;
  box-shadow: 0 12px 24px -4px rgba(0, 0, 0, 0.08);''')

# Modals
css = css.replace('background: var(--bg-card);', 'background: #ffffff;')
css = css.replace('background: #111827;', 'background: #ffffff;')
css = css.replace('background: #0f172a;', 'background: #ffffff;')
css = css.replace('background: #1e293b;', 'background: #f8fafc;')
css = css.replace('border-bottom: 1px solid var(--border-color);', 'border-bottom: 1px solid #e2e8f0;')

# PC Builder slot cards
css = css.replace('background: var(--bg-card);', 'background: #ffffff;')
css = css.replace('background: rgba(0, 0, 0, 0.25);', 'background: #f8fafc;')

# Compatibility banner
css = css.replace('background: rgba(16, 185, 129, 0.15);', 'background: #ecfdf5;')
css = css.replace('border-color: #10b981;', 'border: 1px solid #a7f3d0;')
css = css.replace('color: #a7f3d0;', 'color: #065f46;')

# Footer
css = re.sub(r'\.main-footer\s*\{[^}]+\}', '''.main-footer {
  background: #ffffff;
  border-top: 1px solid #e2e8f0;
  padding: 45px 1rem 25px;
  margin-top: 50px;
  color: #64748b;
}''', css)

with open(CSS_PATH, "w", encoding="utf-8") as f:
    f.write(css)

print("✓ Upgraded style.css with Minimalist Modern Light theme.")

# 2. UPDATE INDEX.HTML INLINE STYLES
with open(HTML_PATH, "r", encoding="utf-8") as f:
    html = f.read()

# Replace dark hero banner inline styles
html = html.replace('style="background: linear-gradient(135deg, #451a03 0%, #7f1d1d 50%, #b91c1c 100%);"',
                    'style="background: linear-gradient(135deg, #fff1f2 0%, #ffe4e6 50%, #ffffff 100%); border: 1px solid #fecdd3;"')
html = html.replace('style="background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0369a1 100%);"',
                    'style="background: linear-gradient(135deg, #f0fdfa 0%, #ccfbf1 50%, #ffffff 100%); border: 1px solid #99f6e4;"')
html = html.replace('color: #fef08a;', 'color: #b91c1c;')
html = html.replace('color: white;', 'color: #0f172a;')
html = html.replace('background: #0f172a;', 'background: #ffffff;')

with open(HTML_PATH, "w", encoding="utf-8") as f:
    f.write(html)

print("✓ Upgraded index.html inline styles.")

# 3. UPDATE JS TEMPLATES (Replace dark inline text colors)
for path in [JS_APP_PATH, JS_PC_PATH, JS_PAY_PATH, JS_MAP_PATH]:
    with open(path, "r", encoding="utf-8") as f:
        js = f.read()
    js = js.replace('color: white;', 'color: #0f172a;')
    js = js.replace('color: #fff;', 'color: #0f172a;')
    js = js.replace('background: #0f172a;', 'background: #ffffff; color: #0f172a;')
    js = js.replace('background: #1e293b;', 'background: #f8fafc;')
    js = js.replace('background: rgba(0,0,0,0.28);', 'background: #f8fafc; border: 1px solid #e2e8f0;')
    with open(path, "w", encoding="utf-8") as f:
        f.write(js)
    print(f"✓ Upgraded {path}")

print("\nAll Web UI files successfully updated to bright minimalist modern theme!")
