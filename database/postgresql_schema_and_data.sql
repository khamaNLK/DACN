-- =========================================================================================
-- ĐỒ ÁN CHUYÊN NGÀNH CÔNG NGHỆ PHẦN MỀM - TRƯỜNG ĐH TÀI NGUYÊN VÀ MÔI TRƯỜNG TP.HCM
-- ĐỀ TÀI: XÂY DỰNG ỨNG DỤNG BÁN LAPTOP, THIẾT BỊ ĐIỆN TỬ VÀ PHỤ KIỆN ĐIỆN TỬ
-- SINH VIÊN: NGUYỄN LỮ KHÂM (MSSV: 1250080079) - LỚP: 12_ĐH_CNPM1
-- GIẢNG VIÊN HƯỚNG DẪN: ThS. NGUYỄN THANH TRUYỀN
-- PHÂN HỆ CSDL 2: POSTGRESQL (WAREHOUSES GIS, CONTAINER FLEET, IOT TELEMATICS)
-- CỔNG KẾT NỐI: 5432 / 5433 | DATABASE: techstore_logistics_gis
-- =========================================================================================

-- 1. XÓA BẢNG CŨ NẾU ĐÃ TỒN TẠI (THEO THỨ TỰ RÀNG BUỘC)
DROP TABLE IF EXISTS iot_sensor_logs CASCADE;
DROP TABLE IF EXISTS container_fleet_iot CASCADE;
DROP TABLE IF EXISTS inventory_audit_logs CASCADE;
DROP TABLE IF EXISTS warehouse_inventory CASCADE;
DROP TABLE IF EXISTS warehouses_gis CASCADE;

-- 2. BẢNG KHO HÀNG KHÔNG GIAN ĐỊA LÝ (WAREHOUSES_GIS)
CREATE TABLE warehouses_gis (
    warehouse_code VARCHAR(20) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    region VARCHAR(50) NOT NULL,
    address VARCHAR(255) NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    geom_wkt VARCHAR(100) DEFAULT NULL,
    total_capacity INTEGER NOT NULL,
    current_load INTEGER NOT NULL,
    contact_phone VARCHAR(20) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_warehouses_coords ON warehouses_gis(latitude, longitude);

-- 3. BẢNG TỒN KHO PHÂN TÁN THEO 5 MIỀN (WAREHOUSE_INVENTORY)
-- Bất biến Dual-DB: SUM(warehouse_inventory.quantity GROUP BY product_id) == SQLServer.dbo.Products.TotalStock
CREATE TABLE warehouse_inventory (
    inventory_id SERIAL PRIMARY KEY,
    warehouse_code VARCHAR(20) NOT NULL REFERENCES warehouses_gis(warehouse_code) ON DELETE CASCADE,
    product_id VARCHAR(50) NOT NULL, -- Cross-DB Logical FK -> SQLServer.dbo.Products(ProductId)
    quantity INTEGER NOT NULL CHECK (quantity >= 0),
    reorder_threshold INTEGER DEFAULT 10 CHECK (reorder_threshold >= 0),
    version INTEGER NOT NULL DEFAULT 1, -- Optimistic Locking chống Race Condition
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_wh_product UNIQUE (warehouse_code, product_id)
);

CREATE INDEX idx_wh_inv_product ON warehouse_inventory(product_id);
CREATE INDEX idx_wh_inv_wh ON warehouse_inventory(warehouse_code);
CREATE INDEX idx_wh_inv_low_stock ON warehouse_inventory(quantity, reorder_threshold);

-- 3B. BẢNG NHẬT KÝ BIẾN ĐỘNG TỒN KHO PHÂN TÁN (INVENTORY_AUDIT_LOGS)
CREATE TABLE inventory_audit_logs (
    audit_id BIGSERIAL PRIMARY KEY,
    warehouse_code VARCHAR(20) NOT NULL REFERENCES warehouses_gis(warehouse_code) ON DELETE CASCADE,
    product_id VARCHAR(50) NOT NULL,
    change_type VARCHAR(30) NOT NULL, -- IMPORT_FILE, RESTOCK, EXPORT_OUT, ADJUST_MANUAL, TRANSFER_IN, TRANSFER_OUT
    qty_before INTEGER NOT NULL,
    qty_delta INTEGER NOT NULL,
    qty_after INTEGER NOT NULL CHECK (qty_after >= 0),
    batch_ref VARCHAR(50) NULL,
    performed_by VARCHAR(50) NOT NULL,
    note TEXT NULL,
    logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_inv_audit_product ON inventory_audit_logs(product_id, logged_at DESC);

-- 4. BẢNG ĐỘI XE CONTAINER & GIÁM SÁT VIỄN THÔNG IOT (CONTAINER_FLEET_IOT)
CREATE TABLE container_fleet_iot (
    container_code VARCHAR(30) PRIMARY KEY,
    plate_number VARCHAR(20) NOT NULL UNIQUE,
    driver_name VARCHAR(100) NOT NULL,
    driver_phone VARCHAR(20) NOT NULL,
    origin_wh VARCHAR(20) NOT NULL REFERENCES warehouses_gis(warehouse_code),
    dest_wh VARCHAR(20) NOT NULL REFERENCES warehouses_gis(warehouse_code),
    current_lat DOUBLE PRECISION NOT NULL,
    current_lng DOUBLE PRECISION NOT NULL,
    geom_wkt VARCHAR(100) DEFAULT NULL,
    speed_kmh NUMERIC(5, 1) DEFAULT 60.0,
    temperature_c NUMERIC(4, 1) NOT NULL,
    humidity_pct NUMERIC(4, 1) NOT NULL,
    shock_g NUMERIC(4, 2) NOT NULL,
    door_status VARCHAR(20) DEFAULT 'LOCKED_SAFE',
    alert_triggered BOOLEAN DEFAULT FALSE,
    last_ping TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_container_coords ON container_fleet_iot(current_lat, current_lng);

-- 5. BẢNG LỊCH SỬ CHUỖI THỜI GIAN CẢM BIẾN IOT (IOT_SENSOR_LOGS)
CREATE TABLE iot_sensor_logs (
    log_id BIGSERIAL PRIMARY KEY,
    container_code VARCHAR(30) NOT NULL REFERENCES container_fleet_iot(container_code) ON DELETE CASCADE,
    gps_lat DOUBLE PRECISION NOT NULL,
    gps_lng DOUBLE PRECISION NOT NULL,
    speed_kmh NUMERIC(5, 1) NOT NULL,
    temperature_c NUMERIC(4, 1) NOT NULL,
    humidity_pct NUMERIC(4, 1) NOT NULL,
    shock_g NUMERIC(4, 2) NOT NULL,
    door_status VARCHAR(20) NOT NULL,
    alert_type VARCHAR(50) DEFAULT 'NORMAL',
    logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_iot_logs_time ON iot_sensor_logs(logged_at DESC);
CREATE INDEX idx_iot_logs_code ON iot_sensor_logs(container_code);

-- =========================================================================================
-- DỮ LIỆU MẪU KHỞI TẠO (SEED DATA CHO 5 HUB KHO & 4 TUYẾN CONTAINER)
-- =========================================================================================

-- 1. Chèn 5 Kho Tổng Chiến Lược
INSERT INTO warehouses_gis (warehouse_code, name, region, address, latitude, longitude, geom_wkt, total_capacity, current_load, contact_phone) VALUES
('WH-HN', 'Kho Tổng Miền Bắc (Hà Nội)', 'Miền Bắc', 'KCN Thăng Long, Huyện Đông Anh, TP. Hà Nội', 21.0285, 105.8542, 'POINT(105.8542 21.0285)', 5000, 3850, '024.3988.7766'),
('WH-HP', 'Kho Cảng Quốc Tế Hải Phòng', 'Duyên Hải Bắc Bộ', 'Cảng Đình Vũ, Q. Hải An, TP. Hải Phòng', 20.8449, 106.6881, 'POINT(106.6881 20.8449)', 3500, 2100, '022.5388.9900'),
('WH-DN', 'Kho Trung Chuyển Miền Trung (Đà Nẵng)', 'Miền Trung', 'KCN Hòa Khánh, Q. Liên Chiểu, TP. Đà Nẵng', 16.0544, 108.2022, 'POINT(108.2022 16.0544)', 4000, 2900, '023.6377.1122'),
('WH-HCM', 'Kho Tổng Miền Nam (TP. Hồ Chí Minh)', 'Miền Nam', 'KCN Tân Bình, P. Tây Thạnh, Q. Tân Phú, TP.HCM', 10.8231, 106.6297, 'POINT(106.6297 10.8231)', 8000, 6800, '028.3811.2233'),
('WH-CT', 'Kho Phân Phối Miền Tây (Cần Thơ)', 'Tây Nam Bộ', 'KCN Trà Nóc, Q. Bình Thủy, TP. Cần Thơ', 10.0452, 105.7469, 'POINT(105.7469 10.0452)', 2500, 1450, '029.2388.4455');

-- 2. Chèn Đội xe Container IoT
INSERT INTO container_fleet_iot (container_code, plate_number, driver_name, driver_phone, origin_wh, dest_wh, current_lat, current_lng, geom_wkt, speed_kmh, temperature_c, humidity_pct, shock_g, door_status, alert_triggered) VALUES
('CONT-HN-HCM-01', '29C-889.92', 'Trần Đình Trọng', '0912.334.455', 'WH-HN', 'WH-HCM', 16.0544, 108.2022, 'POINT(108.2022 16.0544)', 65.0, 21.4, 45.5, 0.28, 'LOCKED_SAFE', FALSE),
('CONT-HP-DN-02', '15C-667.14', 'Phạm Quốc Bảo', '0933.221.144', 'WH-HP', 'WH-DN', 18.6796, 105.6813, 'POINT(105.6813 18.6796)', 58.0, 20.8, 48.0, 0.19, 'LOCKED_SAFE', FALSE),
('CONT-HCM-CT-03', '51D-992.83', 'Lê Văn Hùng', '0908.776.611', 'WH-HCM', 'WH-CT', 10.3541, 106.3639, 'POINT(106.3639 10.3541)', 52.0, 22.0, 47.2, 0.22, 'LOCKED_SAFE', FALSE),
('CONT-HCM-DN-04', '51D-334.81', 'Võ Hoàng Quân', '0945.112.288', 'WH-HCM', 'WH-DN', 12.2388, 109.1967, 'POINT(109.1967 12.2388)', 62.0, 21.0, 46.0, 0.31, 'LOCKED_SAFE', FALSE);

-- 3. Chèn Tồn kho mẫu cho các sản phẩm chủ lực trên 5 kho
INSERT INTO warehouse_inventory (warehouse_code, product_id, quantity) VALUES
('WH-HN', 'PC-TS-001', 10),
('WH-HP', 'PC-TS-001', 5),
('WH-DN', 'PC-TS-001', 4),
('WH-HCM', 'PC-TS-001', 12),
('WH-CT', 'PC-TS-001', 3),

('WH-HN', 'PC-TS-006', 8),
('WH-HP', 'PC-TS-006', 4),
('WH-DN', 'PC-TS-006', 5),
('WH-HCM', 'PC-TS-006', 15),
('WH-CT', 'PC-TS-006', 4),

('WH-HN', 'CPU-001', 25),
('WH-HP', 'CPU-001', 10),
('WH-DN', 'CPU-001', 15),
('WH-HCM', 'CPU-001', 35),
('WH-CT', 'CPU-001', 8),

('WH-HN', 'GPU-001', 12),
('WH-HP', 'GPU-001', 6),
('WH-DN', 'GPU-001', 8),
('WH-HCM', 'GPU-001', 20),
('WH-CT', 'GPU-001', 5);

-- 4. Chèn Log cảm biến mẫu
INSERT INTO iot_sensor_logs (container_code, gps_lat, gps_lng, speed_kmh, temperature_c, humidity_pct, shock_g, door_status, alert_type) VALUES
('CONT-HN-HCM-01', 16.0544, 108.2022, 65.0, 21.4, 45.5, 0.28, 'LOCKED_SAFE', 'NORMAL'),
('CONT-HP-DN-02', 18.6796, 105.6813, 58.0, 20.8, 48.0, 0.19, 'LOCKED_SAFE', 'NORMAL'),
('CONT-HCM-CT-03', 10.3541, 106.3639, 52.0, 22.0, 47.2, 0.22, 'LOCKED_SAFE', 'NORMAL'),
('CONT-HCM-DN-04', 12.2388, 109.1967, 62.0, 21.0, 46.0, 0.31, 'LOCKED_SAFE', 'NORMAL');
