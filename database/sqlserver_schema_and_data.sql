-- =========================================================================================
-- ĐỒ ÁN CHUYÊN NGÀNH CÔNG NGHỆ PHẦN MỀM - TRƯỜNG ĐH TÀI NGUYÊN VÀ MÔI TRƯỜNG TP.HCM
-- ĐỀ TÀI: XÂY DỰNG ỨNG DỤNG BÁN LAPTOP, THIẾT BỊ ĐIỆN TỬ VÀ PHỤ KIỆN ĐIỆN TỬ
-- SINH VIÊN: NGUYỄN LỮ KHÂM (MSSV: 1250080079) - LỚP: 12_ĐH_CNPM1
-- GIẢNG VIÊN HƯỚNG DẪN: ThS. NGUYỄN THANH TRUYỀN
-- PHÂN HỆ CSDL 1: MICROSOFT SQL SERVER (TRANSACTIONS, E-COMMERCE, USERS, ORDERS, PC BUILDS)
-- =========================================================================================

USE master;
GO

IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = N'TechStore_Transactions')
BEGIN
    CREATE DATABASE TechStore_Transactions COLLATE Vietnamese_CI_AS;
END
GO

USE TechStore_Transactions;
GO

-- 1. BẢNG PHÂN QUYỀN VÀ NGƯỜI DÙNG (ROLES & USERS)
IF OBJECT_ID('dbo.UserRoles', 'U') IS NOT NULL DROP TABLE dbo.UserRoles;
IF OBJECT_ID('dbo.Users', 'U') IS NOT NULL DROP TABLE dbo.Users;
IF OBJECT_ID('dbo.Roles', 'U') IS NOT NULL DROP TABLE dbo.Roles;

CREATE TABLE dbo.Roles (
    RoleId VARCHAR(30) PRIMARY KEY,
    RoleName NVARCHAR(100) NOT NULL,
    Description NVARCHAR(255) NULL
);

INSERT INTO dbo.Roles (RoleId, RoleName, Description) VALUES
('ROLE_CUSTOMER', N'Khách Hàng', N'Người dùng mua sắm, đặt hàng, build PC'),
('ROLE_ADMIN', N'Quản Trị Viên Hệ Thống', N'Toàn quyền quản trị danh mục, nhân sự, doanh thu'),
('ROLE_WAREHOUSE_MANAGER', N'Quản Lý Kho Bãi', N'Theo dõi tồn kho, xuất nhập hàng, BOPIS'),
('ROLE_LOGISTICS', N'Điều Phối Vận Tải', N'Điều phối container, giám sát cảm biến IoT');

CREATE TABLE dbo.Users (
    UserId VARCHAR(50) PRIMARY KEY,
    Username NVARCHAR(50) NOT NULL UNIQUE,
    PasswordHash NVARCHAR(255) NOT NULL,
    FullName NVARCHAR(100) NOT NULL,
    Email NVARCHAR(100) NOT NULL UNIQUE,
    PhoneNumber VARCHAR(20) NULL,
    Address NVARCHAR(255) NULL,
    RoleId VARCHAR(30) NOT NULL FOREIGN KEY REFERENCES dbo.Roles(RoleId),
    AvatarUrl NVARCHAR(500) NULL,
    IsActive BIT DEFAULT 1,
    AuthProvider NVARCHAR(30) NOT NULL DEFAULT 'LOCAL',
    LastLoginAt DATETIME NULL,
    CreatedAt DATETIME DEFAULT GETDATE()
);

IF OBJECT_ID('dbo.User_Login_Logs', 'U') IS NOT NULL DROP TABLE dbo.User_Login_Logs;
CREATE TABLE dbo.User_Login_Logs (
    LogId NVARCHAR(50) PRIMARY KEY,
    UserId VARCHAR(50) NOT NULL,
    Username NVARCHAR(50) NOT NULL,
    FullName NVARCHAR(100) NULL,
    Email NVARCHAR(100) NULL,
    ActionType NVARCHAR(30) NOT NULL DEFAULT 'LOGIN', -- REGISTER, LOGIN, OAUTH_REGISTER, OAUTH_LOGIN
    AuthProvider NVARCHAR(30) NOT NULL,               -- LOCAL, PASSWORD, GOOGLE, FACEBOOK, DEMO_SWITCH
    RoleId VARCHAR(30) NULL,
    LoginAt DATETIME DEFAULT GETDATE()
);

-- 2. BẢNG DANH MỤC VÀ THƯƠNG HIỆU (CATEGORIES & BRANDS)
IF OBJECT_ID('dbo.Stock_Movements', 'U') IS NOT NULL DROP TABLE dbo.Stock_Movements;
IF OBJECT_ID('dbo.Import_Export_Batches', 'U') IS NOT NULL DROP TABLE dbo.Import_Export_Batches;
IF OBJECT_ID('dbo.OrderItems', 'U') IS NOT NULL DROP TABLE dbo.OrderItems;
IF OBJECT_ID('dbo.PCBuilds', 'U') IS NOT NULL DROP TABLE dbo.PCBuilds;
IF OBJECT_ID('dbo.Products', 'U') IS NOT NULL DROP TABLE dbo.Products;
IF OBJECT_ID('dbo.Categories', 'U') IS NOT NULL DROP TABLE dbo.Categories;
IF OBJECT_ID('dbo.Brands', 'U') IS NOT NULL DROP TABLE dbo.Brands;

CREATE TABLE dbo.Categories (
    CategoryId VARCHAR(30) PRIMARY KEY,
    CategoryName NVARCHAR(100) NOT NULL,
    Description NVARCHAR(255) NULL,
    IconClass VARCHAR(50) NULL,
    DisplayOrder INT DEFAULT 0,
    IsActive BIT DEFAULT 1,
    CreatedAt DATETIME DEFAULT GETDATE()
);

INSERT INTO dbo.Categories (CategoryId, CategoryName, Description, IconClass, DisplayOrder) VALUES
('LAPTOP', N'Laptop & MacBook', N'Máy tính xách tay Gaming, Đồ họa, Văn phòng chính hãng', 'fa-laptop', 1),
('PC_DESKTOP', N'PC Văn Phòng & Đồng Bộ', N'Máy tính để bàn văn phòng, Workstation lắp ráp đồng bộ', 'fa-desktop', 2),
('MONITOR', N'Màn Hình Máy Tính', N'Màn hình Gaming 180Hz-240Hz, đồ họa chuẩn màu IPS/OLED', 'fa-display', 3),
('CPU', N'Bộ Vi Xử Lý (CPU)', N'Vi xử lý Intel Core Gen 12/13/14 & AMD Ryzen AM4/AM5', 'fa-microchip', 4),
('MAINBOARD', N'Bo Mạch Chủ (Mainboard)', N'Bo mạch chủ chipset B760, Z790, B650 hỗ trợ DDR4/DDR5', 'fa-chess-board', 5),
('RAM', N'Bộ Nhớ Trong (RAM)', N'Thanh nhớ DDR4 / DDR5 Bus cao cho PC & Workstation', 'fa-memory', 6),
('GPU', N'Card Đồ Họa (VGA / GPU)', N'Card màn hình NVIDIA GeForce RTX 4000 & AMD Radeon RX', 'fa-vr-cardboard', 7),
('STORAGE', N'Ổ Cứng SSD / HDD', N'Ổ cứng thể rắn NVMe PCIe Gen 4x4 tốc độ cao', 'fa-hard-drive', 8),
('PSU', N'Nguồn Máy Tính (PSU)', N'Bộ nguồn chuẩn 80 Plus Bronze / Gold ATX 3.0', 'fa-bolt', 9),
('CASE', N'Vỏ Máy Tính (Case)', N'Thùng máy Mid-Tower kính cường lực, hỗ trợ VGA dài', 'fa-computer', 10),
('COOLER', N'Tản Nhiệt Khí & Nước AIO', N'Tản nhiệt tháp khí & tản nhiệt nước AIO 240/360mm', 'fa-fan', 11),
('ACCESSORY', N'Gaming Gear & Phụ Kiện', N'Chuột không dây, bàn phím cơ, tai nghe, thiết bị ngoại vi', 'fa-headphones', 12);

CREATE TABLE dbo.Brands (
    BrandId VARCHAR(30) PRIMARY KEY,
    BrandName NVARCHAR(100) NOT NULL,
    OriginCountry NVARCHAR(50) NULL
);

INSERT INTO dbo.Brands (BrandId, BrandName, OriginCountry) VALUES
('TECHSTORE', N'TechStore Vietnam Computer', N'Vietnam'),
('HP', N'HP Inc.', N'USA'),
('LENOVO', N'Lenovo Group Limited', N'Hong Kong'),
('ASUS', N'ASUSTeK Computer Inc.', N'Taiwan'),
('DELL', N'Dell Technologies', N'USA'),
('MSI', N'Micro-Star International', N'Taiwan'),
('APPLE', N'Apple Inc.', N'USA'),
('INTEL', N'Intel Corporation', N'USA'),
('AMD', N'Advanced Micro Devices', N'USA'),
('CORSAIR', N'Corsair Gaming, Inc.', N'USA'),
('KINGSTON', N'Kingston Technology', N'USA'),
('SAMSUNG', N'Samsung Electronics', N'South Korea'),
('SEASONIC', N'Sea Sonic Electronics', N'Taiwan'),
('MONTECH', N'Montech PC', N'Taiwan'),
('DEEPCOOL', N'DeepCool Industries', N'China'),
('NZXT', N'NZXT Inc.', N'USA');

-- 3. BẢNG SẢN PHẨM & THÔNG SỐ TƯƠNG THÍCH PC BUILDER (PRODUCTS)
CREATE TABLE dbo.Products (
    ProductId VARCHAR(50) PRIMARY KEY,
    ProductCode VARCHAR(50) NOT NULL UNIQUE,
    ProductName NVARCHAR(255) NOT NULL,
    CategoryId VARCHAR(30) NOT NULL FOREIGN KEY REFERENCES dbo.Categories(CategoryId),
    BrandId VARCHAR(30) NOT NULL FOREIGN KEY REFERENCES dbo.Brands(BrandId),
    Price DECIMAL(18, 2) NOT NULL,
    OriginalPrice DECIMAL(18, 2) NOT NULL,
    DiscountPercent INT DEFAULT 0,
    Description NVARCHAR(MAX) NULL,
    ImageUrl NVARCHAR(500) NULL,
    TotalStock INT DEFAULT 0 CHECK (TotalStock >= 0),
    ReorderThreshold INT DEFAULT 10 CHECK (ReorderThreshold >= 0),
    Version INT DEFAULT 1, -- Optimistic Locking đồng bộ 2 chiều với PostgreSQL warehouse_inventory
    Rating DECIMAL(3, 2) DEFAULT 5.0,
    ReviewsCount INT DEFAULT 0,
    
    -- Phân hệ Hàng Thanh Lý
    IsClearance BIT DEFAULT 0,
    ClearanceCondition NVARCHAR(100) NULL,
    ClearanceWarrantyMonths INT DEFAULT 0,
    ClearanceReason NVARCHAR(255) NULL,

    -- Thuật toán kiểm tra tương thích phần cứng (PC Builder)
    Socket NVARCHAR(50) NULL,             -- LGA1700, AM5, AM4
    RamType NVARCHAR(50) NULL,            -- DDR4, DDR5
    FormFactor NVARCHAR(50) NULL,         -- ATX, Micro-ATX, Mini-ITX
    TdpWatt INT DEFAULT 0,                -- Công suất TDP (W)
    PsuWattage INT DEFAULT 0,             -- Công suất nguồn cung cấp (W)
    VgaLengthMm INT DEFAULT 0,            -- Chiều dài card màn hình (mm)
    CaseMaxVgaLengthMm INT DEFAULT 0,     -- Khoang chứa VGA tối đa của vỏ case (mm)
    Capacity NVARCHAR(50) NULL,           -- Dung lượng: 16GB, 1TB NVMe...
    CreatedAt DATETIME DEFAULT GETDATE()
);

-- 4. BẢNG KHUYẾN MÃI & MÃ VOUCHER (PROMOTIONS)
IF OBJECT_ID('dbo.Promotions', 'U') IS NOT NULL DROP TABLE dbo.Promotions;
CREATE TABLE dbo.Promotions (
    PromotionId VARCHAR(50) PRIMARY KEY,
    PromoCode VARCHAR(50) NOT NULL UNIQUE,
    Title NVARCHAR(200) NOT NULL,
    Description NVARCHAR(500) NULL,
    DiscountPercent INT NOT NULL,
    MaxDiscountAmount DECIMAL(18, 2) NOT NULL,
    MinOrderAmount DECIMAL(18, 2) NOT NULL,
    ValidUntil DATETIME NOT NULL,
    IsActive BIT DEFAULT 1,
    BannerUrl NVARCHAR(500) NULL
);

-- 5. BẢNG ĐƠN HÀNG VÀ CHI TIẾT ĐƠN HÀNG (ORDERS & ORDER ITEMS)
IF OBJECT_ID('dbo.OrderItems', 'U') IS NOT NULL DROP TABLE dbo.OrderItems;
IF OBJECT_ID('dbo.Orders', 'U') IS NOT NULL DROP TABLE dbo.Orders;

CREATE TABLE dbo.Orders (
    OrderId VARCHAR(50) PRIMARY KEY,
    OrderCode VARCHAR(50) NOT NULL UNIQUE,
    UserId VARCHAR(50) NOT NULL FOREIGN KEY REFERENCES dbo.Users(UserId),
    CustomerName NVARCHAR(100) NOT NULL,
    CustomerPhone VARCHAR(20) NOT NULL,
    CustomerEmail NVARCHAR(100) NULL,
    ShippingAddress NVARCHAR(255) NOT NULL,
    ShippingCity NVARCHAR(100) NOT NULL,
    ShippingMethod VARCHAR(30) NOT NULL, -- GIAO_TAN_NOI, NHAN_TAI_KHO
    PickupWarehouseId VARCHAR(50) NULL,
    PickupWarehouseName NVARCHAR(100) NULL,

    SubtotalAmount DECIMAL(18, 2) NOT NULL,
    ShippingFee DECIMAL(18, 2) DEFAULT 0,
    DiscountAmount DECIMAL(18, 2) DEFAULT 0,
    TotalAmount DECIMAL(18, 2) NOT NULL,

    PromoCode VARCHAR(50) NULL,
    PaymentMethod VARCHAR(30) NOT NULL, -- VNPAY, MOMO, COD, BANK_TRANSFER
    PaymentStatus VARCHAR(30) NOT NULL, -- CHO_THANH_TOAN, DA_THANH_TOAN, THAT_BAI
    PaymentTransactionRef VARCHAR(100) NULL,
    OrderStatus VARCHAR(30) NOT NULL,   -- CHO_XAC_NHAN, DANG_XU_LY, DANG_VAN_CHUYEN, HOAN_THANH, DA_HUY
    CreatedAt DATETIME DEFAULT GETDATE(),
    Note NVARCHAR(500) NULL
);

CREATE TABLE dbo.OrderItems (
    OrderItemId BIGINT IDENTITY(1,1) PRIMARY KEY,
    OrderId VARCHAR(50) NOT NULL FOREIGN KEY REFERENCES dbo.Orders(OrderId),
    ProductId VARCHAR(50) NOT NULL FOREIGN KEY REFERENCES dbo.Products(ProductId),
    ProductName NVARCHAR(255) NOT NULL,
    Price DECIMAL(18, 2) NOT NULL,
    Quantity INT NOT NULL,
    Subtotal DECIMAL(18, 2) NOT NULL,
    ImageUrl NVARCHAR(500) NULL
);

-- 6. BẢNG LƯU TRỮ CẤU HÌNH PC BUILD CỦA KHÁCH HÀNG (PC_BUILDS)
IF OBJECT_ID('dbo.PCBuilds', 'U') IS NOT NULL DROP TABLE dbo.PCBuilds;
CREATE TABLE dbo.PCBuilds (
    BuildId VARCHAR(50) PRIMARY KEY,
    UserId VARCHAR(50) NULL FOREIGN KEY REFERENCES dbo.Users(UserId),
    BuildName NVARCHAR(100) NOT NULL,
    CpuId VARCHAR(50) NULL FOREIGN KEY REFERENCES dbo.Products(ProductId),
    MainboardId VARCHAR(50) NULL FOREIGN KEY REFERENCES dbo.Products(ProductId),
    RamId VARCHAR(50) NULL FOREIGN KEY REFERENCES dbo.Products(ProductId),
    RamQuantity INT DEFAULT 1,
    GpuId VARCHAR(50) NULL FOREIGN KEY REFERENCES dbo.Products(ProductId),
    StorageId VARCHAR(50) NULL FOREIGN KEY REFERENCES dbo.Products(ProductId),
    PsuId VARCHAR(50) NULL FOREIGN KEY REFERENCES dbo.Products(ProductId),
    CaseId VARCHAR(50) NULL FOREIGN KEY REFERENCES dbo.Products(ProductId),
    CoolerId VARCHAR(50) NULL FOREIGN KEY REFERENCES dbo.Products(ProductId),
    TotalWattage INT NOT NULL,
    TotalPrice DECIMAL(18, 2) NOT NULL,
    IsCompatible BIT NOT NULL,
    CreatedAt DATETIME DEFAULT GETDATE()
);

-- 7. CHÈN DỮ LIỆU MẪU BAN ĐẦU
INSERT INTO dbo.Users (UserId, Username, PasswordHash, FullName, Email, PhoneNumber, Address, RoleId, AvatarUrl) VALUES
('USR-001', 'khachhang', '123456', N'Nguyễn Lữ Khâm', 'khamnguyen@techstore.vn', '0909123456', N'236B Lê Văn Sỹ, Phường Tân Sơn Hòa, TP.HCM', 'ROLE_CUSTOMER', 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120'),
('USR-002', 'admin', 'admin123', N'Quản Trị Viên Hệ Thống', 'admin@techstore.vn', '0988776655', N'Tòa nhà TechStore, Q. Tân Bình, TP.HCM', 'ROLE_ADMIN', 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=120'),
('USR-003', 'kho_hanoi', 'kho123', N'Trần Đình Trọng', 'khohn@techstore.vn', '0912334455', N'KCN Thăng Long, Đông Anh, Hà Nội', 'ROLE_WAREHOUSE_MANAGER', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120'),
('USR-004', 'logistics_dn', 'logistics123', N'Lê Văn Hùng', 'logistics@techstore.vn', '0934567890', N'KCN Hòa Khánh, Liên Chiểu, Đà Nẵng', 'ROLE_LOGISTICS', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120');

-- Chèn dữ liệu mẫu PC Văn Phòng & Đồng Bộ (TechStore & Đối tác)
INSERT INTO dbo.Products (ProductId, ProductCode, ProductName, CategoryId, BrandId, Price, OriginalPrice, DiscountPercent, Description, ImageUrl, TotalStock) VALUES
('PC-TS-001', 'PC-TS-HO-I50231', N'PC TechStore Home Office MT I50231 (Intel Core i5-12500, 8GB DDR4, 512GB SSD, Intel UHD 770)', 'PC_DESKTOP', 'TECHSTORE', 12990000, 17990000, 28, N'Máy tính để bàn văn phòng tối ưu xử lý đa nhiệm, Excel dung lượng lớn.', 'https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=500', 25),
('PC-LEN-001', 'PC-LEN-NEO30S', N'PC Lenovo ThinkCentre Neo 30s Gen 5 (Intel Core i5-13420H, 16GB RAM, 512GB SSD, Windows 11)', 'PC_DESKTOP', 'LENOVO', 23790000, 26390000, 10, N'Dòng máy trạm văn phòng doanh nghiệp siêu bền bỉ chuẩn quân đội.', 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=500', 15),
('PC-TS-002', 'PC-TS-HO-IT30230', N'PC TechStore Home Office MT IT30230 (Intel Core i3-14100, 8GB DDR4, 512GB SSD, Free DOS)', 'PC_DESKTOP', 'TECHSTORE', 10490000, 14490000, 28, N'Thế hệ CPU Intel Gen 14 mới nhất với xung nhịp cao, tiết kiệm điện năng.', 'https://images.unsplash.com/photo-1547082299-de196ea013d6?w=500', 30),
('PC-HP-001', 'PC-HP-OMNI-S03', N'PC HP Omnidesk S03-0023d (Intel Core i3-13100, 8GB RAM, 512GB SSD, Windows 11 Home)', 'PC_DESKTOP', 'HP', 16790000, 19990000, 16, N'Thiết kế case mỏng nhỏ gọn thanh lịch, tích hợp sẵn Windows 11 bản quyền.', 'https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=500', 20),
('PC-HP-002', 'PC-HP-PRODESK-G1I', N'PC HP ProDesk 4 SFF G1i (Intel Core Ultra 7-265, 16GB DDR5, 512GB SSD, Windows 11 Pro)', 'PC_DESKTOP', 'HP', 29790000, 37790000, 21, N'Đột phá vi xử lý Intel Core Ultra AI tích hợp NPU, ram DDR5 tốc độ cao.', 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=500', 12),
('PC-DELL-001', 'PC-DELL-PRO-TOWER', N'PC Dell Pro Tower QCT1250 (Intel Core Ultra 5-235, 16GB DDR5, 512GB SSD, Windows 11)', 'PC_DESKTOP', 'DELL', 26790000, 27990000, 4, N'Thùng máy dạng tháp tản nhiệt thông minh, vận hành êm ái 24/7.', 'https://images.unsplash.com/photo-1547082299-de196ea013d6?w=500', 18),
('PC-TS-003', 'PC-TS-HO-A50241', N'PC TechStore Home Office MT A50241 (AMD Ryzen 5 5500GT, 16GB RAM, 512GB SSD, Radeon)', 'PC_DESKTOP', 'TECHSTORE', 12490000, 15490000, 19, N'Hiệu năng đồ họa tích hợp Radeon Vega mạnh mẽ, xử lý Photoshop mượt mà.', 'https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=500', 22),
('PC-ASUS-001', 'PC-ASUS-NUC15', N'PC Asus NUC15CRHU Mini Desktop (Intel Core Ultra 5-225H, 16GB DDR5, 512GB SSD)', 'PC_DESKTOP', 'ASUS', 19790000, 20990000, 6, N'Kích thước siêu nhỏ gọn, hỗ trợ xuất cùng lúc 3 màn hình 4K.', 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=500', 25),
('PC-MSI-001', 'PC-MSI-CUBI-AI', N'PC MSI Cubi NUC AI 1UMG (Intel Core Ultra 5-125H AI NPU, 16GB DDR5, 512GB SSD)', 'PC_DESKTOP', 'MSI', 19990000, 23190000, 14, N'Mini PC văn phòng thông minh tích hợp AI NPU tăng tốc tác vụ họp trực tuyến.', 'https://images.unsplash.com/photo-1547082299-de196ea013d6?w=500', 16),
('PC-TS-004', 'PC-TS-HO-A30237', N'PC TechStore Home Office MT A30237 (AMD Ryzen 3 3200G, 8GB RAM, 256GB SSD, Free DOS)', 'PC_DESKTOP', 'TECHSTORE', 7290000, 10290000, 29, N'Bộ máy tính văn phòng giá rẻ quốc dân dưới 8 triệu đồng.', 'https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=500', 35);

-- 6B. BẢNG LỊCH SỬ NHẬP/XUẤT FILE & SỔ CÁI BIẾN ĐỘNG TỒN KHO (IMPORT_EXPORT_BATCHES & STOCK_MOVEMENTS)
CREATE TABLE dbo.Import_Export_Batches (
    BatchId VARCHAR(50) PRIMARY KEY,
    OperationType VARCHAR(20) NOT NULL, -- IMPORT_PRODUCTS, IMPORT_CATEGORIES, IMPORT_STOCK, EXPORT_CSV
    TargetEntity VARCHAR(30) NOT NULL,  -- PRODUCTS, CATEGORIES, INVENTORY
    FileName NVARCHAR(255) NULL,
    RecordsProcessed INT DEFAULT 0,
    RecordsCreated INT DEFAULT 0,
    RecordsUpdated INT DEFAULT 0,
    RecordsSkipped INT DEFAULT 0,
    PerformedBy NVARCHAR(50) NOT NULL,
    CreatedAt DATETIME DEFAULT GETDATE()
);

CREATE TABLE dbo.Stock_Movements (
    MovementId VARCHAR(50) PRIMARY KEY,
    ProductId VARCHAR(50) NOT NULL FOREIGN KEY REFERENCES dbo.Products(ProductId),
    WarehouseCode VARCHAR(20) NOT NULL, -- Cross-DB Logical FK -> PostgreSQL warehouses_gis(warehouse_code) hoặc ALL_5_WH
    ChangeType VARCHAR(30) NOT NULL,    -- IMPORT_FILE, RESTOCK, EXPORT_OUT, ADJUST_MANUAL, TRANSFER_OUT, TRANSFER_IN, ORDER_DEDUCT
    QtyBefore INT NOT NULL CHECK (QtyBefore >= 0),
    QtyChange INT NOT NULL,
    QtyAfter INT NOT NULL CHECK (QtyAfter >= 0),
    ReferenceBatch VARCHAR(50) NULL,
    Note NVARCHAR(500) NULL,
    PerformedBy NVARCHAR(50) NOT NULL,
    CreatedAt DATETIME DEFAULT GETDATE()
);

-- Chỉ mục tối ưu hiệu năng truy vấn
CREATE NONCLUSTERED INDEX IX_Products_Category ON dbo.Products(CategoryId);
CREATE NONCLUSTERED INDEX IX_Products_Brand ON dbo.Products(BrandId);
CREATE NONCLUSTERED INDEX IX_Products_Price ON dbo.Products(Price);
CREATE NONCLUSTERED INDEX IX_Products_Stock ON dbo.Products(TotalStock, ReorderThreshold);
CREATE NONCLUSTERED INDEX IX_StockMovements_Product ON dbo.Stock_Movements(ProductId, CreatedAt DESC);
CREATE NONCLUSTERED INDEX IX_StockMovements_Batch ON dbo.Stock_Movements(ReferenceBatch);
CREATE NONCLUSTERED INDEX IX_Orders_UserId ON dbo.Orders(UserId);
CREATE NONCLUSTERED INDEX IX_Orders_OrderCode ON dbo.Orders(OrderCode);

INSERT INTO dbo.Import_Export_Batches (BatchId, OperationType, TargetEntity, FileName, RecordsProcessed, RecordsCreated, RecordsUpdated, RecordsSkipped, PerformedBy) VALUES
('BATCH-INIT-2026', 'IMPORT_PRODUCTS', 'PRODUCTS', N'nhap_lo_hang_dau_ky_2026.xlsx', 10, 10, 0, 0, 'admin');

INSERT INTO dbo.Stock_Movements (MovementId, ProductId, WarehouseCode, ChangeType, QtyBefore, QtyChange, QtyAfter, ReferenceBatch, Note, PerformedBy) VALUES
('STK-20261201-001', 'PC-TS-001', 'WH-HCM', 'IMPORT_FILE', 12, 13, 25, 'BATCH-INIT-2026', N'Nhập lô hàng đầu kỳ từ file Excel nhà phân phối', 'admin'),
('STK-20261202-002', 'PC-TS-002', 'WH-HN', 'RESTOCK', 20, 10, 30, 'RESTOCK-HN-1202', N'Bổ sung định mức tồn kho an toàn Kho Tổng Miền Bắc', 'kho_hanoi');

PRINT N'✅ Khởi tạo CSDL SQL Server TechStore_Transactions (bao gồm Categories, Products, Stock_Movements & Import_Export_Batches) thành công 100%!';
GO
