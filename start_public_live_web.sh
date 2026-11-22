#!/bin/bash
# =========================================================================================
# ĐỒ ÁN CHUYÊN NGÀNH CÔNG NGHỆ PHẦN MỀM - HCMUNRE
# SINH VIÊN: NGUYỄN LỮ KHÂM (MSSV: 1250080079) - GVHD: ThS. NGUYỄN THANH TRUYỀN
# CÔNG CỤ DEPLOY WEB TECHSTORE LÊN INTERNET MIỄN PHÍ 100% (CLOUDFLARE SECURE TUNNEL)
# =========================================================================================

echo "=================================================================="
echo "🚀 ĐANG KHỞI CHẠY HỆ THỐNG TECHSTORE LÊN INTERNET (FREE CLOUD WEB)..."
echo "=================================================================="

# 1. Kiểm tra và khởi động Docker Database nếu cần
echo "👉 1. Kiểm tra Cơ sở dữ liệu Docker (SQL Server & PostgreSQL)..."
docker start sql-server-m2 bloodflow_postgres 2>/dev/null || true

# 2. Kiểm tra Spring Boot Server
if ! lsof -i :8080 > /dev/null 2>&1; then
    echo "👉 2. Spring Boot chưa chạy trên cổng 8080. Đang tự động khởi chạy..."
    nohup mvn spring-boot:run > /tmp/springboot_live.log 2>&1 &
    echo "   Đang chờ Spring Boot khởi động (10 giây)..."
    sleep 10
else
    echo "✅ 2. Spring Boot đang hoạt động sẵn sàng trên cổng 8080."
fi

# 3. Dừng tunnel cũ nếu có
killall cloudflared 2>/dev/null || true
sleep 1

# 4. Khởi động Cloudflare Tunnel bảo mật miễn phí
echo "👉 3. Đang tạo đường hầm bảo mật HTTPS ra toàn cầu..."
TUNNEL_LOG="/tmp/cloudflared_live.log"
rm -f "$TUNNEL_LOG"

/Users/MAC/Downloads/DACN/cloudflared tunnel --url http://localhost:8080 > "$TUNNEL_LOG" 2>&1 &

# Chờ lấy URL
LIVE_URL=""
for i in {1..15}; do
    sleep 1
    LIVE_URL=$(grep -Eo "https://[a-zA-Z0-9-]+\.trycloudflare\.com" "$TUNNEL_LOG" | head -n 1)
    if [ -n "$LIVE_URL" ]; then
        break
    fi
done

echo ""
echo "=================================================================="
if [ -n "$LIVE_URL" ]; then
    echo "🎉 CHÚC MỪNG! HỆ THỐNG ĐÃ ĐƯỢC DEPLOY LÊN WEB THÀNH CÔNG (100% MIỄN PHÍ)!"
    echo "🌐 ĐƯỜNG DẪN TRUY CẬP CÔNG KHAI TOÀN CẦU (PUBLIC HTTPS URL):"
    echo ""
    echo "   👉 $LIVE_URL"
    echo ""
    echo "📱 Bạn có thể gửi đường link này cho Thầy hướng dẫn hoặc mở trực tiếp trên điện thoại!"
    echo "💾 Dữ liệu kết nối trực tiếp với 2 CSDL: SQL Server (:1433) & PostgreSQL (:5432)"
    echo "🛑 Để dừng phát web ra Internet, gõ lệnh: killall cloudflared"
else
    echo "⚠️ Chưa lấy được URL ngay lập tức. Vui lòng kiểm tra lại log tại: $TUNNEL_LOG"
fi
echo "=================================================================="
