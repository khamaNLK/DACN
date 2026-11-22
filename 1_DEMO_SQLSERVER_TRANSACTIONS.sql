-- =========================================================================================
-- ĐỒ ÁN CHUYÊN NGÀNH: XÂY DỰNG ỨNG DỤNG BÁN LAPTOP & THIẾT BỊ ĐIỆN TỬ (TECHSTORE)
-- SINH VIÊN: NGUYỄN LỮ KHÂM (MSSV: 1250080079) - GVHD: ThS. NGUYỄN THANH TRUYỀN
-- DEMO CƠ SỞ DỮ LIỆU 1: MICROSOFT SQL SERVER (:1433)
-- DATABASE: TechStore_Transactions
-- =========================================================================================

USE TechStore_Transactions;
GO

-- =========================================================================================
-- ⚡ MỤC TRỌNG TÂM DEMO CHO THẦY: THEO DÕI THAY ĐỔI DỮ LIỆU KHI ĐẶT HÀNG TRÊN WEB
-- (Bôi đen đoạn dưới này và nhấn Run hoặc F5 trước và sau khi đặt hàng trên Web)
-- =========================================================================================

-- 1. BẢNG ĐƠN HÀNG MỚI NHẤT (Đơn vừa đặt trên Web sẽ xuất hiện ngay ở dòng 1)
SELECT TOP 5 
    OrderCode AS [Mã Đơn Hàng],
    CustomerName AS [Tên Khách Hàng],
    CustomerPhone AS [Số Điện Thoại],
    TotalAmount AS [Tổng Tiền (VNĐ)],
    OrderStatus AS [Trạng Thái Đơn],
    PaymentMethod AS [Phương Thức],
    PaymentStatus AS [Thanh Toán],
    CreatedAt AS [Thời Điểm Đặt]
FROM dbo.Orders
ORDER BY CreatedAt DESC;

-- 2. TỒN KHO THỰC TẾ CỦA SẢN PHẨM (Số lượng tồn sẽ tự động GIẢM TRỪ ngay khi bấm Đặt hàng)
SELECT 
    ProductId AS [Mã Sản Phẩm],
    ProductName AS [Tên Sản Phẩm],
    Price AS [Đơn Giá (VNĐ)],
    TotalStock AS [TỒN KHO HIỆN TẠI]
FROM dbo.Products 
WHERE ProductId = 'PC-HP-002';

-- 3. CHI TIẾT SẢN PHẨM TRONG ĐƠN HÀNG (OrderItems)
SELECT TOP 5
    OrderId AS [Mã Đơn],
    ProductId AS [Mã SP],
    ProductName AS [Tên Sản Phẩm],
    Price AS [Đơn Giá],
    Quantity AS [Số Lượng Mua],
    Subtotal AS [Thành Tiền]
FROM dbo.OrderItems
ORDER BY OrderItemId DESC;
GO

-- =========================================================================================
-- CÁC TRUY VẤN KIỂM TRA HỆ THỐNG KHÁC
-- =========================================================================================

-- 4. BẢNG NGƯỜI DÙNG & PHÂN QUYỀN HỆ THỐNG (RBAC)
SELECT 
    UserId AS [Mã TV],
    Username AS [Tên Đăng Nhập],
    FullName AS [Họ Và Tên],
    RoleId AS [Quyền Hạn],
    Email AS [Email Nhận Hóa Đơn],
    Address AS [Địa Chỉ Nhận Hàng]
FROM dbo.Users;
GO

-- 5. DANH MỤC NGÀNH HÀNG VÀ THƯƠNG HIỆU ĐỐI TÁC
SELECT CategoryId AS [Mã Ngành], CategoryName AS [Tên Ngành Hàng] FROM dbo.Categories;
SELECT BrandId AS [Mã Hãng], BrandName AS [Thương Hiệu], OriginCountry AS [Xuất Xứ] FROM dbo.Brands;
GO
