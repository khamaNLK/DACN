# -*- coding: utf-8 -*-
"""
Công cụ chạy đối soát và truy vấn trực tiếp song song cả 2 CSDL:
[1] Microsoft SQL Server (:1433) - TechStore_Transactions
[2] PostgreSQL (:5432) - techstore_logistics_gis
"""

import subprocess
import psycopg2

def demo_sqlserver():
    print("=" * 80)
    print("🔵 [1] KẾT QUẢ TRUY VẤN TỪ MICROSOFT SQL SERVER (:1433)")
    print("    DATABASE: TechStore_Transactions")
    print("=" * 80)
    
    java_code = """
import java.sql.*;

public class QueryDemo {
    public static void main(String[] args) {
        String url = "jdbc:sqlserver://localhost:1433;databaseName=TechStore_Transactions;encrypt=false;trustServerCertificate=true";
        try (Connection conn = DriverManager.getConnection(url, "sa", "Khampro321!")) {
            Statement st = conn.createStatement();
            
            System.out.println("--- 1. BẢNG ĐƠN HÀNG MỚI NHẤT TRÊN SQL SERVER (dbo.Orders) ---");
            System.out.printf("%-18s | %-22s | %-16s | %-16s | %-18s\\n", "Mã Đơn Hàng", "Khách Hàng", "Tổng Tiền (VNĐ)", "Trạng Thái", "Thanh Toán");
            System.out.println("--------------------------------------------------------------------------------------------------");
            ResultSet rs = st.executeQuery("SELECT TOP 5 OrderCode, CustomerName, TotalAmount, OrderStatus, PaymentStatus FROM dbo.Orders ORDER BY CreatedAt DESC");
            while(rs.next()) {
                System.out.printf("%-18s | %-22s | %,16.0f | %-16s | %-18s\\n", 
                    rs.getString(1), 
                    rs.getString(2).length() > 22 ? rs.getString(2).substring(0, 19) + "..." : rs.getString(2), 
                    rs.getDouble(3), 
                    rs.getString(4),
                    rs.getString(5));
            }

            System.out.println("\\n--- 2. BẢNG SẢN PHẨM & TỒN KHO THỰC TẾ (dbo.Products) ---");
            System.out.printf("%-12s | %-45s | %-14s | %-10s\\n", "Mã SP", "Tên Sản Phẩm", "Giá Bán (VNĐ)", "Tồn Kho");
            System.out.println("----------------------------------------------------------------------------------------");
            rs = st.executeQuery("SELECT ProductId, ProductName, Price, TotalStock FROM dbo.Products WHERE ProductId IN ('PC-HP-002', 'PC-LEN-001', 'PC-TS-001', 'PC-TS-006')");
            while(rs.next()) {
                System.out.printf("%-12s | %-45s | %,14d | %10d\\n", 
                    rs.getString(1), 
                    rs.getString(2).length() > 45 ? rs.getString(2).substring(0, 42) + "..." : rs.getString(2), 
                    rs.getLong(3), 
                    rs.getInt(4));
            }
            
            System.out.println("\\n--- 3. BẢNG NGƯỜI DÙNG & PHÂN QUYỀN RBAC (dbo.Users) ---");
            System.out.printf("%-10s | %-16s | %-26s | %-22s\\n", "Mã TV", "Tên Đăng Nhập", "Họ Tên", "Vai Trò (Role)");
            System.out.println("----------------------------------------------------------------------------------------");
            rs = st.executeQuery("SELECT UserId, Username, FullName, RoleId FROM dbo.Users");
            while(rs.next()) {
                System.out.printf("%-10s | %-16s | %-26s | %-22s\\n", rs.getString(1), rs.getString(2), rs.getString(3), rs.getString(4));
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
"""
    with open("/tmp/QueryDemo.java", "w", encoding="utf-8") as f:
        f.write(java_code)

    classpath = "/Users/MAC/.m2/repository/com/microsoft/sqlserver/mssql-jdbc/12.8.1.jre11/mssql-jdbc-12.8.1.jre11.jar"
    subprocess.run(["javac", "-cp", classpath, "/tmp/QueryDemo.java"])
    res = subprocess.run(["java", "-cp", "/tmp:" + classpath, "QueryDemo"], capture_output=True, text=True)
    print(res.stdout)


def demo_postgresql():
    print("=" * 80)
    print("🟢 [2] KẾT QUẢ TRUY VẤN TỪ POSTGRESQL / POSTGIS (:5432)")
    print("    DATABASE: techstore_logistics_gis")
    print("=" * 80)
    
    try:
        conn = psycopg2.connect(
            host="localhost",
            port=5432,
            user="bloodflow_admin",
            password="BloodFlow2026!SecureKey",
            dbname="techstore_logistics_gis"
        )
        cur = conn.cursor()
        
        print("--- 1. TỒN KHO PHÂN BỔ THEO KHO BÃI GIS (warehouse_inventory) ---")
        print(f"{'Mã Kho':<8} | {'Mã Sản Phẩm':<14} | {'Số Lượng Tồn Khả Dụng':<24} | {'Cập Nhật Lúc'}")
        print("-" * 75)
        cur.execute("SELECT warehouse_code, product_id, quantity, updated_at FROM warehouse_inventory WHERE product_id = 'PC-HP-002' ORDER BY warehouse_code;")
        for r in cur.fetchall():
            dt_str = r[3].strftime("%Y-%m-%d %H:%M:%S") if r[3] else "N/A"
            print(f"{r[0]:<8} | {r[1]:<14} | {r[2]:>12} chiếc           | {dt_str}")

        print("\n--- 2. BẢNG 5 KHO TỔNG & TỌA ĐỘ BẢN ĐỒ GIS (warehouses_gis) ---")
        print(f"{'Mã Kho':<8} | {'Tên Kho Tổng':<36} | {'Vùng Miền':<16} | {'Tọa Độ (Lat, Lng)':<20} | {'Sức Chứa':<10}")
        print("-" * 100)
        cur.execute("SELECT warehouse_code, name, region, latitude, longitude, total_capacity FROM warehouses_gis;")
        for r in cur.fetchall():
            coords = f"{r[3]:.4f}, {r[4]:.4f}"
            print(f"{r[0]:<8} | {r[1]:<36} | {r[2]:<16} | {coords:<20} | {r[5]:<10}")
            
        print("\n--- 3. BẢNG ĐỘI XE CONTAINER & CẢM BIẾN IOT (container_fleet_iot) ---")
        print(f"{'Mã Xe':<16} | {'Biển Số':<12} | {'Tài Xế':<18} | {'Nhiệt Độ':<10} | {'Va Đập':<10} | {'Tốc Độ':<10} | {'Trạng Thái'}")
        print("-" * 95)
        cur.execute("SELECT container_code, plate_number, driver_name, temperature_c, shock_g, speed_kmh, door_status FROM container_fleet_iot;")
        for r in cur.fetchall():
            print(f"{r[0]:<16} | {r[1]:<12} | {r[2]:<18} | {r[3]:>6.1f} °C   | {r[4]:>6.2f} G   | {r[5]:>5.1f} km/h | {r[6]}")
            
        conn.close()
    except Exception as e:
        print("Lỗi kết nối PostgreSQL:", e)


if __name__ == "__main__":
    demo_sqlserver()
    demo_postgresql()
