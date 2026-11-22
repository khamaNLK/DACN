#!/bin/bash
# =========================================================================
# SCRIPT ĐẨY CODE LÊN GITHUB ĐỂ RENDER.COM TỰ ĐỘNG DEPLOY 24/7
# =========================================================================

echo "=================================================================="
echo "🚀 HƯỚNG DẪN ĐẨY MÃ NGUỒN LÊN GITHUB ĐỂ DEPLOY RENDER.COM"
echo "=================================================================="
echo "1. Mở trình duyệt, truy cập: https://github.com/new"
echo "2. Đặt tên Repository (ví dụ: TechStore-DACN hoặc DACN-TechStore)"
echo "3. Chọn 'Public' và KHÔNG chọn khởi tạo README (để trống)"
echo "4. Nhấn nút 'Create repository'"
echo "5. Copy đường link repo vừa tạo (dạng: https://github.com/khamaNLK/TechStore-DACN.git)"
echo "=================================================================="
echo ""

read -p "👉 Dán đường link GitHub của bạn vào đây: " REPO_URL

if [ -n "$REPO_URL" ]; then
    git remote remove origin 2>/dev/null || true
    git remote add origin "$REPO_URL"
    git branch -M main
    echo "Đang đẩy mã nguồn lên GitHub..."
    git push -u origin main
    if [ $? -eq 0 ]; then
        echo ""
        echo "🎉 ĐÃ PUSH LÊN GITHUB THÀNH CÔNG!"
        echo "Bây giờ bạn chỉ cần vào: https://dashboard.render.com/blueprints"
        echo "Nhấn 'New Blueprint Instance' -> Chọn repo vừa tạo -> Bấm 'Apply' là xong!"
    else
        echo "⚠️ Có lỗi khi push. Vui lòng kiểm tra lại quyền truy cập GitHub."
    fi
else
    echo "Bạn chưa nhập link GitHub."
fi
