package com.dacn.techstore.service;

import com.dacn.techstore.model.CartItem;
import com.dacn.techstore.model.Category;
import com.dacn.techstore.model.Container;
import com.dacn.techstore.model.Order;
import com.dacn.techstore.model.Product;
import com.dacn.techstore.model.StockMovement;
import com.dacn.techstore.model.User;
import com.dacn.techstore.repository.DataStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import jakarta.annotation.PostConstruct;
import java.sql.*;
import java.util.List;
import java.util.Map;

@Service
public class DatabasePersistenceService {

    @Autowired
    private DataStore dataStore;

    @Value("${app.datasource.sqlserver.url:jdbc:sqlserver://localhost:1433;databaseName=TechStore_Transactions;encrypt=false;trustServerCertificate=true}")
    private String sqlServerUrl;

    @Value("${app.datasource.sqlserver.username:sa}")
    private String sqlServerUser;

    @Value("${app.datasource.sqlserver.password:Khampro321!}")
    private String sqlServerPass;

    @Value("${app.datasource.postgresql.url:jdbc:postgresql://localhost:5432/techstore_logistics_gis}")
    private String postgresUrl;

    @Value("${app.datasource.postgresql.username:bloodflow_admin}")
    private String postgresUser;

    @Value("${app.datasource.postgresql.password:BloodFlow2026!SecureKey}")
    private String postgresPass;

    private Connection getSqlConnection() throws SQLException {
        return DriverManager.getConnection(sqlServerUrl, sqlServerUser, sqlServerPass);
    }

    private Connection getPgConnection() throws SQLException {
        return DriverManager.getConnection(postgresUrl, postgresUser, postgresPass);
    }

    @PostConstruct
    public void initSyncDatabase() {
        new Thread(() -> {
            try {
                Thread.sleep(1500); // Wait for application bootstrap
                ensureAuthAuditSchema();
                loadUsersFromSqlServer();
                syncAllProductsToDatabases();
                syncSeedOrdersToSqlServer();
                syncStockMovementsToSqlServer();
                System.out.println("✅ [DatabasePersistenceService] Đồng bộ cơ sở dữ liệu Dual-DB khởi tạo thành công!");
            } catch (Exception e) {
                System.err.println("⚠️ [DatabasePersistenceService] Lưu ý khởi tạo DB: " + e.getMessage());
            }
        }).start();
    }

    public synchronized void syncAllProductsToDatabases() {
        // Sync to SQL Server dbo.Categories & dbo.Products
        try (Connection conn = getSqlConnection()) {
            // Sync Categories first to satisfy FK_Products_Categories
            String catCheck = "SELECT COUNT(*) FROM dbo.Categories WHERE CategoryId = ?";
            String catInsert = "INSERT INTO dbo.Categories (CategoryId, CategoryName, IconClass, DisplayOrder) VALUES (?, ?, ?, ?)";
            try (PreparedStatement cc = conn.prepareStatement(catCheck);
                 PreparedStatement ci = conn.prepareStatement(catInsert)) {
                for (Category c : dataStore.getCategories().values()) {
                    cc.setString(1, c.getCode());
                    try (ResultSet rs = cc.executeQuery()) {
                        if (!rs.next() || rs.getInt(1) == 0) {
                            ci.setString(1, c.getCode());
                            ci.setString(2, c.getName());
                            ci.setString(3, c.getIconClass() != null ? c.getIconClass() : "fa-tags");
                            ci.setInt(4, c.getDisplayOrder());
                            ci.executeUpdate();
                        }
                    }
                }
            }

            String checkSql = "SELECT COUNT(*) FROM dbo.Products WHERE ProductId = ?";
            String insertSql = "INSERT INTO dbo.Products (ProductId, ProductCode, ProductName, CategoryId, BrandId, Price, OriginalPrice, Description, ImageUrl, TotalStock, IsClearance, CreatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, GETDATE())";
            String updateSql = "UPDATE dbo.Products SET TotalStock = ?, Price = ? WHERE ProductId = ?";

            try (PreparedStatement checkStmt = conn.prepareStatement(checkSql);
                 PreparedStatement insertStmt = conn.prepareStatement(insertSql);
                 PreparedStatement updateStmt = conn.prepareStatement(updateSql)) {

                for (Product p : dataStore.getProducts().values()) {
                    checkStmt.setString(1, p.getId());
                    try (ResultSet rs = checkStmt.executeQuery()) {
                        if (rs.next() && rs.getInt(1) > 0) {
                            // Update stock
                            updateStmt.setInt(1, p.getTotalStock());
                            updateStmt.setDouble(2, p.getPrice());
                            updateStmt.setString(3, p.getId());
                            updateStmt.executeUpdate();
                        } else {
                            // Insert product
                            String brand = p.getBrand() != null ? p.getBrand().toUpperCase() : "TECHSTORE";
                            if (!brand.matches("TECHSTORE|HP|LENOVO|ASUS|DELL|MSI|APPLE|INTEL|AMD|CORSAIR|KINGSTON|SAMSUNG|SEASONIC|MONTECH|DEEPCOOL|NZXT")) {
                                brand = "TECHSTORE";
                            }
                            String cat = p.getCategory() != null ? p.getCategory().toUpperCase() : "LAPTOP";
                            if (!dataStore.getCategories().containsKey(cat)) {
                                cat = "LAPTOP";
                            }

                            insertStmt.setString(1, p.getId());
                            insertStmt.setString(2, p.getCode() != null ? p.getCode() : p.getId());
                            insertStmt.setString(3, p.getName());
                            insertStmt.setString(4, cat);
                            insertStmt.setString(5, brand);
                            insertStmt.setDouble(6, p.getPrice());
                            insertStmt.setDouble(7, p.getOriginalPrice() > 0 ? p.getOriginalPrice() : p.getPrice());
                            insertStmt.setString(8, p.getDescription());
                            insertStmt.setString(9, p.getImageUrl());
                            insertStmt.setInt(10, p.getTotalStock());
                            insertStmt.setBoolean(11, p.isClearance());
                            insertStmt.executeUpdate();
                        }
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("⚠️ Lỗi đồng bộ SQL Server Products: " + e.getMessage());
        }

        // Sync to PostgreSQL warehouse_inventory
        try (Connection pgConn = getPgConnection()) {
            String pgUpsert = "INSERT INTO warehouse_inventory (warehouse_code, product_id, quantity, updated_at) " +
                              "VALUES (?, ?, ?, CURRENT_TIMESTAMP) " +
                              "ON CONFLICT (warehouse_code, product_id) DO UPDATE SET quantity = EXCLUDED.quantity, updated_at = CURRENT_TIMESTAMP";
            try (PreparedStatement pgStmt = pgConn.prepareStatement(pgUpsert)) {
                for (Product p : dataStore.getProducts().values()) {
                    Map<String, Integer> dist = p.getWarehouseStock();
                    for (Map.Entry<String, Integer> entry : dist.entrySet()) {
                        pgStmt.setString(1, entry.getKey());
                        pgStmt.setString(2, p.getId());
                        pgStmt.setInt(3, entry.getValue());
                        pgStmt.addBatch();
                    }
                }
                pgStmt.executeBatch();
            }
        } catch (Exception e) {
            System.err.println("⚠️ Lỗi đồng bộ PostgreSQL warehouse_inventory: " + e.getMessage());
        }
    }

    public synchronized void syncSeedOrdersToSqlServer() {
        for (Order o : dataStore.getOrders().values()) {
            saveOrder(o);
        }
    }

    public synchronized void saveOrder(Order order) {
        if (order == null || order.getOrderCode() == null) return;

        // 1. Save to SQL Server
        try (Connection conn = getSqlConnection()) {
            String checkOrderSql = "SELECT COUNT(*) FROM dbo.Orders WHERE OrderCode = ?";
            try (PreparedStatement checkOrderStmt = conn.prepareStatement(checkOrderSql)) {
                checkOrderStmt.setString(1, order.getOrderCode());
                try (ResultSet rs = checkOrderStmt.executeQuery()) {
                    if (rs.next() && rs.getInt(1) > 0) {
                        // Already saved, just update status
                        updateOrderStatusInDb(order.getOrderCode(), order.getOrderStatus(), order.getPaymentStatus());
                        return;
                    }
                }
            }

            // Ensure user exists
            String userId = order.getUserId() != null ? order.getUserId() : "USR-001";
            String checkUserSql = "SELECT COUNT(*) FROM dbo.Users WHERE UserId = ?";
            try (PreparedStatement cuStmt = conn.prepareStatement(checkUserSql)) {
                cuStmt.setString(1, userId);
                try (ResultSet rs = cuStmt.executeQuery()) {
                    if (!rs.next() || rs.getInt(1) == 0) {
                        userId = "USR-001"; // Fallback to seeded customer
                    }
                }
            }

            // Insert into dbo.Orders
            String insertOrderSql = "INSERT INTO dbo.Orders (" +
                    "OrderId, OrderCode, UserId, CustomerName, CustomerPhone, CustomerEmail, " +
                    "ShippingAddress, ShippingCity, ShippingMethod, PickupWarehouseId, PickupWarehouseName, " +
                    "SubtotalAmount, ShippingFee, DiscountAmount, TotalAmount, PromoCode, " +
                    "PaymentMethod, PaymentStatus, PaymentTransactionRef, OrderStatus, CreatedAt, Note" +
                    ") VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, GETDATE(), ?)";

            String orderId = order.getId() != null ? order.getId() : "ORD-" + System.currentTimeMillis();

            try (PreparedStatement ordStmt = conn.prepareStatement(insertOrderSql)) {
                ordStmt.setString(1, orderId);
                ordStmt.setString(2, order.getOrderCode());
                ordStmt.setString(3, userId);
                ordStmt.setString(4, order.getCustomerName() != null ? order.getCustomerName() : "Khách Hàng TechStore");
                ordStmt.setString(5, order.getCustomerPhone() != null ? order.getCustomerPhone() : "0909123456");
                ordStmt.setString(6, order.getCustomerEmail() != null ? order.getCustomerEmail() : "customer@techstore.vn");
                ordStmt.setString(7, order.getShippingAddress() != null ? order.getShippingAddress() : "236B Lê Văn Sỹ, TP.HCM");
                ordStmt.setString(8, order.getShippingCity() != null ? order.getShippingCity() : "TP. Hồ Chí Minh");
                ordStmt.setString(9, order.getShippingMethod() != null ? order.getShippingMethod() : "GIAO_TAN_NOI");
                ordStmt.setString(10, order.getPickupWarehouseId() != null ? order.getPickupWarehouseId() : "WH-HCM");
                ordStmt.setString(11, order.getPickupWarehouseName() != null ? order.getPickupWarehouseName() : "Kho Tổng Miền Nam");
                ordStmt.setDouble(12, order.getSubtotal());
                ordStmt.setDouble(13, order.getShippingFee());
                ordStmt.setDouble(14, order.getDiscountAmount());
                ordStmt.setDouble(15, order.getTotalAmount());
                ordStmt.setString(16, order.getVoucherCode());
                ordStmt.setString(17, order.getPaymentMethod() != null ? order.getPaymentMethod() : "COD");
                ordStmt.setString(18, order.getPaymentStatus() != null ? order.getPaymentStatus() : "CHO_THANH_TOAN");
                ordStmt.setString(19, order.getPaymentTransactionRef());
                ordStmt.setString(20, order.getOrderStatus() != null ? order.getOrderStatus() : "CHO_XAC_NHAN");
                ordStmt.setString(21, order.getNote());

                ordStmt.executeUpdate();
            }

            // Insert into dbo.OrderItems and update stock in SQL Server
            String insertItemSql = "INSERT INTO dbo.OrderItems (OrderId, ProductId, ProductName, Price, Quantity, Subtotal, ImageUrl) VALUES (?, ?, ?, ?, ?, ?, ?)";
            String updateStockSql = "UPDATE dbo.Products SET TotalStock = CASE WHEN TotalStock >= ? THEN TotalStock - ? ELSE 0 END WHERE ProductId = ?";

            try (PreparedStatement itemStmt = conn.prepareStatement(insertItemSql);
                 PreparedStatement stockStmt = conn.prepareStatement(updateStockSql)) {

                for (CartItem item : order.getItems()) {
                    // Check if item product exists in dbo.Products
                    ensureProductExistsInSql(conn, item.getProductId(), item.getProductName(), item.getPrice(), item.getImageUrl());

                    itemStmt.setString(1, orderId);
                    itemStmt.setString(2, item.getProductId());
                    itemStmt.setString(3, item.getProductName());
                    itemStmt.setDouble(4, item.getPrice());
                    itemStmt.setInt(5, item.getQuantity());
                    itemStmt.setDouble(6, item.getPrice() * item.getQuantity());
                    itemStmt.setString(7, item.getImageUrl());
                    itemStmt.executeUpdate();

                    // Deduct stock in SQL Server
                    stockStmt.setInt(1, item.getQuantity());
                    stockStmt.setInt(2, item.getQuantity());
                    stockStmt.setString(3, item.getProductId());
                    stockStmt.executeUpdate();
                }
            }

            System.out.printf("💾 [SQL Server] Đã lưu đơn hàng #%s (%s VNĐ) và trừ tồn kho thành công!%n",
                    order.getOrderCode(), String.format("%,.0f", order.getTotalAmount()));

        } catch (Exception e) {
            System.err.println("⚠️ Lỗi lưu đơn hàng vào SQL Server: " + e.getMessage());
        }

        // 2. Update inventory in PostgreSQL
        try (Connection pgConn = getPgConnection()) {
            String whCode = order.getPickupWarehouseId() != null && !order.getPickupWarehouseId().isEmpty() ? order.getPickupWarehouseId() : "WH-HCM";
            String updatePgStock = "UPDATE warehouse_inventory SET quantity = GREATEST(0, quantity - ?), updated_at = CURRENT_TIMESTAMP WHERE warehouse_code = ? AND product_id = ?";

            try (PreparedStatement pgStmt = pgConn.prepareStatement(updatePgStock)) {
                for (CartItem item : order.getItems()) {
                    pgStmt.setInt(1, item.getQuantity());
                    pgStmt.setString(2, whCode);
                    pgStmt.setString(3, item.getProductId());
                    pgStmt.executeUpdate();
                }
            }

            System.out.printf("🗺️ [PostgreSQL] Đã trừ tồn kho kho bãi GIS [%s] cho đơn hàng #%s!%n", whCode, order.getOrderCode());

        } catch (Exception e) {
            System.err.println("⚠️ Lỗi cập nhật tồn kho PostgreSQL: " + e.getMessage());
        }
    }

    private void ensureProductExistsInSql(Connection conn, String productId, String productName, double price, String imageUrl) {
        try {
            String checkSql = "SELECT COUNT(*) FROM dbo.Products WHERE ProductId = ?";
            try (PreparedStatement cStmt = conn.prepareStatement(checkSql)) {
                cStmt.setString(1, productId);
                try (ResultSet rs = cStmt.executeQuery()) {
                    if (rs.next() && rs.getInt(1) > 0) return;
                }
            }

            String insertSql = "INSERT INTO dbo.Products (ProductId, ProductCode, ProductName, CategoryId, BrandId, Price, OriginalPrice, Description, ImageUrl, TotalStock, IsClearance, CreatedAt) " +
                               "VALUES (?, ?, ?, 'PC_DESKTOP', 'TECHSTORE', ?, ?, N'Sản phẩm công nghệ TechStore chính hãng', ?, 20, 0, GETDATE())";
            try (PreparedStatement iStmt = conn.prepareStatement(insertSql)) {
                iStmt.setString(1, productId);
                iStmt.setString(2, productId);
                iStmt.setString(3, productName != null ? productName : productId);
                iStmt.setDouble(4, price > 0 ? price : 1000000);
                iStmt.setDouble(5, price > 0 ? price : 1000000);
                iStmt.setString(6, imageUrl != null ? imageUrl : "https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=500");
                iStmt.executeUpdate();
            }
        } catch (Exception e) {
            System.err.println("⚠️ ensureProductExistsInSql: " + e.getMessage());
        }
    }

    public synchronized void updateOrderStatusInDb(String orderCode, String newStatus, String paymentStatus) {
        try (Connection conn = getSqlConnection()) {
            String sql = "UPDATE dbo.Orders SET OrderStatus = ?, PaymentStatus = COALESCE(?, PaymentStatus) WHERE OrderCode = ?";
            try (PreparedStatement stmt = conn.prepareStatement(sql)) {
                stmt.setString(1, newStatus);
                stmt.setString(2, paymentStatus);
                stmt.setString(3, orderCode);
                stmt.executeUpdate();
                System.out.printf("🔄 [SQL Server] Đã cập nhật trạng thái đơn hàng #%s -> %s%n", orderCode, newStatus);
            }
        } catch (Exception e) {
            System.err.println("⚠️ Lỗi cập nhật OrderStatus SQL Server: " + e.getMessage());
        }
    }

    public synchronized void cancelOrderInDb(String orderCode, List<CartItem> items, String warehouseCode) {
        updateOrderStatusInDb(orderCode, "DA_HUY", null);

        // Restore stock in SQL Server
        if (items != null) {
            try (Connection conn = getSqlConnection()) {
                String restoreSql = "UPDATE dbo.Products SET TotalStock = TotalStock + ? WHERE ProductId = ?";
                try (PreparedStatement stmt = conn.prepareStatement(restoreSql)) {
                    for (CartItem item : items) {
                        stmt.setInt(1, item.getQuantity());
                        stmt.setString(2, item.getProductId());
                        stmt.executeUpdate();
                    }
                }
            } catch (Exception e) {
                System.err.println("⚠️ Lỗi hoàn kho SQL Server: " + e.getMessage());
            }

            // Restore stock in PostgreSQL
            try (Connection pgConn = getPgConnection()) {
                String wh = warehouseCode != null && !warehouseCode.isEmpty() ? warehouseCode : "WH-HCM";
                String pgRestoreSql = "UPDATE warehouse_inventory SET quantity = quantity + ?, updated_at = CURRENT_TIMESTAMP WHERE warehouse_code = ? AND product_id = ?";
                try (PreparedStatement pgStmt = pgConn.prepareStatement(pgRestoreSql)) {
                    for (CartItem item : items) {
                        pgStmt.setInt(1, item.getQuantity());
                        pgStmt.setString(2, wh);
                        pgStmt.setString(3, item.getProductId());
                        pgStmt.executeUpdate();
                    }
                }
            } catch (Exception e) {
                System.err.println("⚠️ Lỗi hoàn kho PostgreSQL: " + e.getMessage());
            }
        }
    }

    public synchronized void syncContainerTelemetry(Container c) {
        if (c == null || c.getCode() == null) return;
        try (Connection pgConn = getPgConnection()) {
            String updateSql = "UPDATE container_fleet_iot SET " +
                    "latitude = ?, longitude = ?, speed_kmh = ?, temperature_c = ?, humidity_pct = ?, " +
                    "shock_g = ?, door_status = ?, alert_triggered = ?, status = ?, last_ping = CURRENT_TIMESTAMP " +
                    "WHERE container_code = ?";
            String doorStatus = c.isDoorLocked() ? "LOCKED_SAFE" : "OPEN_ALARM";
            try (PreparedStatement stmt = pgConn.prepareStatement(updateSql)) {
                stmt.setDouble(1, c.getCurrentLat());
                stmt.setDouble(2, c.getCurrentLng());
                stmt.setDouble(3, c.getSpeedKmH());
                stmt.setDouble(4, c.getTemperatureCelsius());
                stmt.setDouble(5, c.getHumidityPercent());
                stmt.setDouble(6, c.getShockGForce());
                stmt.setString(7, doorStatus);
                stmt.setBoolean(8, c.isAlertTriggered());
                stmt.setString(9, c.getStatus());
                stmt.setString(10, c.getCode());
                stmt.executeUpdate();
            }

            // Log to iot_sensor_logs
            String logSql = "INSERT INTO iot_sensor_logs (container_code, latitude, longitude, speed_kmh, temperature_c, humidity_pct, shock_g, door_status, alert_event, logged_at) " +
                    "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)";
            try (PreparedStatement logStmt = pgConn.prepareStatement(logSql)) {
                logStmt.setString(1, c.getCode());
                logStmt.setDouble(2, c.getCurrentLat());
                logStmt.setDouble(3, c.getCurrentLng());
                logStmt.setDouble(4, c.getSpeedKmH());
                logStmt.setDouble(5, c.getTemperatureCelsius());
                logStmt.setDouble(6, c.getHumidityPercent());
                logStmt.setDouble(7, c.getShockGForce());
                logStmt.setString(8, doorStatus);
                logStmt.setString(9, c.isAlertTriggered() ? "WARNING_ANOMALY" : "NORMAL");
                logStmt.executeUpdate();
            }
        } catch (Exception e) {
            // Silently ignore or log debug
        }
    }

    private volatile boolean authSchemaReady = false;
    private final java.util.List<Map<String, Object>> recentLoginLogsMemory = new java.util.concurrent.CopyOnWriteArrayList<>();

    public synchronized void ensureAuthAuditSchema() {
        try (Connection conn = getSqlConnection();
             Statement st = conn.createStatement()) {
            st.execute(
                "IF COL_LENGTH('dbo.Users', 'AuthProvider') IS NULL " +
                "  ALTER TABLE dbo.Users ADD AuthProvider NVARCHAR(30) NOT NULL DEFAULT 'LOCAL'; " +
                "IF COL_LENGTH('dbo.Users', 'LastLoginAt') IS NULL " +
                "  ALTER TABLE dbo.Users ADD LastLoginAt DATETIME NULL; " +
                "IF OBJECT_ID('dbo.User_Login_Logs', 'U') IS NULL " +
                "  CREATE TABLE dbo.User_Login_Logs (" +
                "    LogId NVARCHAR(50) PRIMARY KEY, " +
                "    UserId VARCHAR(50) NOT NULL, " +
                "    Username NVARCHAR(50) NOT NULL, " +
                "    FullName NVARCHAR(100), " +
                "    Email NVARCHAR(100), " +
                "    ActionType NVARCHAR(30) NOT NULL DEFAULT 'LOGIN', " +
                "    AuthProvider NVARCHAR(30) NOT NULL, " +
                "    RoleId VARCHAR(30), " +
                "    LoginAt DATETIME DEFAULT GETDATE()" +
                "  ); " +
                "IF COL_LENGTH('dbo.User_Login_Logs', 'ActionType') IS NULL " +
                "  ALTER TABLE dbo.User_Login_Logs ADD ActionType NVARCHAR(30) NOT NULL DEFAULT 'LOGIN'; " +
                "IF OBJECT_ID('dbo.Import_Export_Batches', 'U') IS NULL " +
                "  CREATE TABLE dbo.Import_Export_Batches (" +
                "    BatchId NVARCHAR(50) PRIMARY KEY, " +
                "    BatchType NVARCHAR(30) NOT NULL, " +
                "    FileName NVARCHAR(255) NOT NULL, " +
                "    FileHash NVARCHAR(128) NOT NULL, " +
                "    TotalRows INT DEFAULT 0, " +
                "    PerformedBy NVARCHAR(100), " +
                "    CreatedAt DATETIME DEFAULT GETDATE()" +
                "  );"
            );
            authSchemaReady = true;
        } catch (Exception e) {
            System.err.println("⚠️ Lỗi khởi tạo bảng dbo.User_Login_Logs: " + e.getMessage());
        }
    }

    public synchronized void loadUsersFromSqlServer() {
        try (Connection conn = getSqlConnection();
             Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery("SELECT UserId, Username, PasswordHash, FullName, Email, PhoneNumber, Address, RoleId, AvatarUrl FROM dbo.Users")) {
            int loaded = 0;
            while (rs.next()) {
                String uid = rs.getString("UserId");
                if (uid != null && !dataStore.getUsers().containsKey(uid)) {
                    User u = new User(
                            uid,
                            rs.getString("Username"),
                            rs.getString("PasswordHash"),
                            rs.getString("FullName"),
                            rs.getString("Email"),
                            rs.getString("PhoneNumber"),
                            rs.getString("Address"),
                            rs.getString("RoleId"),
                            rs.getString("AvatarUrl")
                    );
                    dataStore.getUsers().put(uid, u);
                    loaded++;
                }
            }
            if (loaded > 0) {
                System.out.println("✅ [DatabasePersistenceService] Đã nạp " + loaded + " tài khoản từ SQL Server dbo.Users.");
            }
        } catch (Exception e) {
            System.err.println("⚠️ Lỗi nạp dbo.Users từ SQL Server: " + e.getMessage());
        }
    }

    public synchronized void saveUser(User u) {
        saveUser(u, "LOCAL");
    }

    public synchronized String saveUser(User u, String authProvider) {
        if (u == null || u.getId() == null) return null;
        if (!authSchemaReady) ensureAuthAuditSchema();
        String prov = (authProvider != null && !authProvider.trim().isEmpty()) ? authProvider.trim().toUpperCase() : "LOCAL";
        String resolvedId = u.getId();
        try (Connection conn = getSqlConnection()) {
            String roleId = u.getRole() != null ? u.getRole().trim().toUpperCase() : "ROLE_CUSTOMER";
            if (!roleId.matches("ROLE_ADMIN|ROLE_CUSTOMER|ROLE_WAREHOUSE_MANAGER|ROLE_LOGISTICS")) {
                roleId = "ROLE_CUSTOMER";
            }
            String safeUsername = u.getUsername() != null ? u.getUsername().trim() : u.getId();
            String safeEmail = (u.getEmail() != null && !u.getEmail().trim().isEmpty()) ? u.getEmail().trim() : (safeUsername + "@techstore.vn");

            // Match existing row by UserId, Username, or Email to prevent UNIQUE key collision
            String checkSql = "SELECT TOP 1 UserId FROM dbo.Users WHERE UserId = ? OR LOWER(Username) = LOWER(?) OR LOWER(Email) = LOWER(?)";
            String existingUserId = null;
            try (PreparedStatement cs = conn.prepareStatement(checkSql)) {
                cs.setString(1, u.getId());
                cs.setString(2, safeUsername);
                cs.setString(3, safeEmail);
                try (ResultSet rs = cs.executeQuery()) {
                    if (rs.next()) {
                        existingUserId = rs.getString("UserId");
                    }
                }
            }
            if (existingUserId != null) {
                resolvedId = existingUserId;
                String upd = "UPDATE dbo.Users SET FullName = ?, PhoneNumber = ?, Address = ?, RoleId = ?, PasswordHash = ?, AuthProvider = ?, LastLoginAt = GETDATE() WHERE UserId = ?";
                try (PreparedStatement ps = conn.prepareStatement(upd)) {
                    ps.setString(1, u.getFullName() != null ? u.getFullName() : safeUsername);
                    ps.setString(2, u.getPhone());
                    ps.setString(3, u.getAddress());
                    ps.setString(4, roleId);
                    ps.setString(5, u.getPassword() != null ? u.getPassword() : "HASHED");
                    ps.setString(6, prov);
                    ps.setString(7, existingUserId);
                    ps.executeUpdate();
                }
            } else {
                String ins = "INSERT INTO dbo.Users (UserId, Username, PasswordHash, FullName, Email, PhoneNumber, Address, RoleId, AvatarUrl, IsActive, AuthProvider, LastLoginAt, CreatedAt) " +
                        "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, GETDATE(), GETDATE())";
                try (PreparedStatement ps = conn.prepareStatement(ins)) {
                    ps.setString(1, u.getId());
                    ps.setString(2, safeUsername);
                    ps.setString(3, u.getPassword() != null ? u.getPassword() : "OAUTH_LOGIN");
                    ps.setString(4, u.getFullName() != null ? u.getFullName() : safeUsername);
                    ps.setString(5, safeEmail);
                    ps.setString(6, u.getPhone());
                    ps.setString(7, u.getAddress());
                    ps.setString(8, roleId);
                    ps.setString(9, u.getAvatar());
                    ps.setString(10, prov);
                    ps.executeUpdate();
                }
            }
            System.out.println("✅ [SQL Server] Đã ghi tài khoản [" + safeUsername + " | " + prov + " | " + roleId + "] vào bảng dbo.Users!");
        } catch (Exception e) {
            System.err.println("⚠️ Lỗi ghi dbo.Users vào SQL Server: " + e.getMessage());
        }
        return resolvedId;
    }

    public synchronized void recordUserLogin(User u, String authProvider) {
        recordUserLogin(u, "LOGIN", authProvider);
    }

    public synchronized void recordUserLogin(User u, String actionType, String authProvider) {
        if (u == null || u.getId() == null) return;
        if (!authSchemaReady) ensureAuthAuditSchema();
        String act = (actionType != null && !actionType.trim().isEmpty()) ? actionType.trim().toUpperCase() : "LOGIN";
        String prov = (authProvider != null && !authProvider.trim().isEmpty()) ? authProvider.trim().toUpperCase() : "LOCAL";
        String resolvedUserId = saveUser(u, prov);
        String logId = "LOG-" + java.util.UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        Map<String, Object> memEntry = new java.util.LinkedHashMap<>();
        memEntry.put("logId", logId);
        memEntry.put("userId", resolvedUserId != null ? resolvedUserId : u.getId());
        memEntry.put("username", u.getUsername());
        memEntry.put("fullName", u.getFullName());
        memEntry.put("email", u.getEmail());
        memEntry.put("actionType", act);
        memEntry.put("authProvider", prov);
        memEntry.put("roleId", u.getRole());
        memEntry.put("loginAt", java.time.LocalDateTime.now().format(java.time.format.DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
        recentLoginLogsMemory.add(0, memEntry);
        if (recentLoginLogsMemory.size() > 200) recentLoginLogsMemory.remove(recentLoginLogsMemory.size() - 1);

        try (Connection conn = getSqlConnection()) {
            String ins = "INSERT INTO dbo.User_Login_Logs (LogId, UserId, Username, FullName, Email, ActionType, AuthProvider, RoleId, LoginAt) " +
                    "VALUES (?, ?, ?, ?, ?, ?, ?, ?, GETDATE())";
            try (PreparedStatement ps = conn.prepareStatement(ins)) {
                ps.setString(1, logId);
                ps.setString(2, resolvedUserId != null ? resolvedUserId : u.getId());
                ps.setString(3, u.getUsername() != null ? u.getUsername() : u.getId());
                ps.setString(4, u.getFullName());
                ps.setString(5, u.getEmail());
                ps.setString(6, act);
                ps.setString(7, prov);
                ps.setString(8, u.getRole());
                ps.executeUpdate();
            }
            System.out.println("✅ [SQL Server] Đã ghi nhật ký [" + act + " / " + prov + "] của [" + u.getEmail() + "] vào dbo.User_Login_Logs!");
        } catch (Exception e) {
            System.err.println("⚠️ Lỗi ghi dbo.User_Login_Logs vào SQL Server: " + e.getMessage());
        }
    }

    public List<Map<String, Object>> getRecentLoginLogs(int limit) {
        int lim = Math.max(1, Math.min(limit, 200));
        if (!authSchemaReady) ensureAuthAuditSchema();
        try (Connection conn = getSqlConnection();
             PreparedStatement ps = conn.prepareStatement(
                     "SELECT TOP (?) LogId, UserId, Username, FullName, Email, ActionType, AuthProvider, RoleId, LoginAt " +
                             "FROM dbo.User_Login_Logs ORDER BY LoginAt DESC")) {
            ps.setInt(1, lim);
            List<Map<String, Object>> list = new java.util.ArrayList<>();
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    Map<String, Object> m = new java.util.LinkedHashMap<>();
                    m.put("logId", rs.getString("LogId"));
                    m.put("userId", rs.getString("UserId"));
                    m.put("username", rs.getString("Username"));
                    m.put("fullName", rs.getString("FullName"));
                    m.put("email", rs.getString("Email"));
                    m.put("actionType", rs.getString("ActionType"));
                    m.put("authProvider", rs.getString("AuthProvider"));
                    m.put("roleId", rs.getString("RoleId"));
                    m.put("loginAt", String.valueOf(rs.getTimestamp("LoginAt")));
                    list.add(m);
                }
            }
            return list;
        } catch (Exception e) {
            return recentLoginLogsMemory.subList(0, Math.min(lim, recentLoginLogsMemory.size()));
        }
    }

    public synchronized void saveStockMovement(StockMovement m) {
        if (m == null || m.getId() == null) return;
        try (Connection conn = getSqlConnection()) {
            String chk = "SELECT COUNT(*) FROM dbo.Stock_Movements WHERE MovementId = ?";
            try (PreparedStatement cs = conn.prepareStatement(chk)) {
                cs.setString(1, m.getId());
                try (ResultSet rs = cs.executeQuery()) {
                    if (rs.next() && rs.getInt(1) > 0) return;
                }
            }
            String ins = "INSERT INTO dbo.Stock_Movements (MovementId, ProductId, ProductCode, ProductName, WarehouseCode, ChangeType, QuantityBefore, QuantityChange, QuantityAfter, ReferenceBatch, Note, PerformedBy, CreatedAt) " +
                    "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, GETDATE())";
            try (PreparedStatement ps = conn.prepareStatement(ins)) {
                ps.setString(1, m.getId());
                ps.setString(2, m.getProductId());
                ps.setString(3, m.getProductCode());
                ps.setString(4, m.getProductName());
                ps.setString(5, m.getWarehouseCode());
                ps.setString(6, m.getChangeType());
                ps.setInt(7, m.getQuantityBefore());
                ps.setInt(8, m.getQuantityChange());
                ps.setInt(9, m.getQuantityAfter());
                ps.setString(10, m.getReferenceBatch());
                ps.setString(11, m.getNote());
                ps.setString(12, m.getPerformedBy());
                ps.executeUpdate();
            }
        } catch (Exception e) {
            System.err.println("⚠️ Lỗi ghi dbo.Stock_Movements vào SQL Server: " + e.getMessage());
        }
    }

    public synchronized void syncStockMovementsToSqlServer() {
        for (StockMovement m : dataStore.getStockMovements()) {
            saveStockMovement(m);
        }
    }

    public synchronized Map<String, String> findImportedBatch(String batchType, String fileHash, String fileName) {
        try (Connection conn = getSqlConnection()) {
            String sql = "SELECT TOP 1 BatchId, FileName, CreatedAt FROM dbo.Import_Export_Batches " +
                    "WHERE BatchType = ? AND (FileHash = ? OR (? <> '' AND LOWER(FileName) = LOWER(?)))";
            try (PreparedStatement ps = conn.prepareStatement(sql)) {
                ps.setString(1, batchType);
                ps.setString(2, fileHash);
                String safeName = fileName != null ? fileName.trim() : "";
                ps.setString(3, safeName);
                ps.setString(4, safeName);
                try (ResultSet rs = ps.executeQuery()) {
                    if (rs.next()) {
                        Map<String, String> hit = new java.util.LinkedHashMap<>();
                        hit.put("batchId", rs.getString("BatchId"));
                        hit.put("fileName", rs.getString("FileName"));
                        hit.put("createdAt", String.valueOf(rs.getTimestamp("CreatedAt")));
                        return hit;
                    }
                }
            }
        } catch (Exception e) {
            // Fallback silently to in-memory map if SQL Server offline
        }
        return null;
    }

    public synchronized void recordImportBatch(String batchId, String batchType, String fileName, String fileHash, int totalRows, String performedBy) {
        try (Connection conn = getSqlConnection()) {
            String ins = "INSERT INTO dbo.Import_Export_Batches (BatchId, BatchType, FileName, FileHash, TotalRows, PerformedBy, CreatedAt) " +
                    "VALUES (?, ?, ?, ?, ?, ?, GETDATE())";
            try (PreparedStatement ps = conn.prepareStatement(ins)) {
                ps.setString(1, batchId);
                ps.setString(2, batchType);
                ps.setString(3, fileName != null ? fileName : batchId);
                ps.setString(4, fileHash);
                ps.setInt(5, totalRows);
                ps.setString(6, performedBy != null ? performedBy : "admin");
                ps.executeUpdate();
            }
            System.out.println("✅ [SQL Server] Đã lưu lô nhập file [" + batchId + " | " + fileName + "] vào dbo.Import_Export_Batches!");
        } catch (Exception e) {
            System.err.println("⚠️ Lỗi ghi dbo.Import_Export_Batches: " + e.getMessage());
        }
    }
}
