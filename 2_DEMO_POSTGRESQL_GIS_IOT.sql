-- =========================================================================================
-- ĐỒ ÁN CHUYÊN NGÀNH: XÂY DỰNG ỨNG DỤNG BÁN LAPTOP & THIẾT BỊ ĐIỆN TỬ (TECHSTORE)
-- SINH VIÊN: NGUYỄN LỮ KHÂM (MSSV: 1250080079) - GVHD: ThS. NGUYỄN THANH TRUYỀN
-- DEMO CƠ SỞ DỮ LIỆU 2: POSTGRESQL / POSTGIS (:5432)
-- DATABASE: techstore_logistics_gis
-- =========================================================================================

-- =========================================================================================
-- ⚡ MỤC TRỌNG TÂM DEMO: THEO DÕI TỒN KHO KHO BÃI GIS KHI ĐẶT HÀNG TRÊN WEB
-- (Khi khách đặt hàng xuất từ kho miền Nam, kho WH-HCM sẽ tự động trừ tồn kho)
-- =========================================================================================

-- 1. XEM TỒN KHO SẢN PHẨM PC-HP-002 PHÂN BỔ TRÊN CÁC KHO CHIẾN LƯỢC TOÀN QUỐC
SELECT 
    warehouse_code AS "Mã Kho",
    product_id AS "Mã Sản Phẩm",
    quantity AS "TỒN KHO KHẢ DỤNG",
    updated_at AS "Thời Điểm Cập Nhật"
FROM warehouse_inventory
WHERE product_id = 'PC-HP-002'
ORDER BY warehouse_code;

-- =========================================================================================
-- CÁC TRUY VẤN ĐỊNH VỊ GIS & CẢM BIẾN IOT TELEMATICS
-- =========================================================================================

-- 2. TRUY VẤN 5 KHO TỔNG CHIẾN LƯỢC TOÀN QUỐC VÀ TỌA ĐỘ BẢN ĐỒ GIS (WGS84)
SELECT 
    warehouse_code AS "Mã Kho",
    name AS "Tên Kho Tổng",
    region AS "Vùng Miền",
    latitude AS "Vĩ Độ (Lat)",
    longitude AS "Kinh Độ (Lng)",
    total_capacity AS "Sức Chứa (Pallets)",
    current_load AS "Tải Thực Tế (Pallets)"
FROM warehouses_gis;

-- 3. TRUY VẤN DỮ LIỆU CẢM BIẾN IOT TELEMATICS TRÊN ĐỘI XE CONTAINER THỜI GIAN THỰC
SELECT 
    container_code AS "Mã Container",
    plate_number AS "Biển Số Xe",
    driver_name AS "Tài Xế",
    speed_kmh AS "Vận Tốc (km/h)",
    temperature_c AS "Nhiệt Độ Thùng (°C)",
    humidity_pct AS "Độ Ẩm (%)",
    shock_g AS "Lực Va Đập (G-Force)",
    door_status AS "Khóa Điện Tử",
    alert_triggered AS "Cảnh Báo Sự Cố"
FROM container_fleet_iot;

-- 4. TRUY VẤN NHẬT KÝ CHUỖI THỜI GIAN CẢM BIẾN VIỄN THÔNG (IOT TIME-SERIES LOGS)
SELECT 
    log_id AS "Mã Log",
    container_code AS "Mã Xe",
    speed_kmh AS "Tốc Độ",
    temperature_c AS "Nhiệt Độ",
    shock_g AS "Va Đập G",
    door_status AS "Khóa",
    logged_at AS "Thời Điểm Ghi"
FROM iot_sensor_logs
ORDER BY logged_at DESC;
