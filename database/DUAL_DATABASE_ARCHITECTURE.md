# KIẾN TRÚC PHÂN TẢI CƠ SỞ DỮ LIỆU SONG SONG (DUAL-DATABASE ARCHITECTURE)
## DỰ ÁN: HỆ THỐNG BÁN LAPTOP, LINH KIỆN ĐIỆN TỬ & ĐIỀU PHỐI ĐA KHO IOT TOÀN QUỐC
**Trường Đại học Tài nguyên và Môi trường TP.HCM - Khoa Công nghệ Thông tin**  
**Sinh viên thực hiện:** Nguyễn Lữ Khâm (MSSV: 1250080079)  
**Giảng viên hướng dẫn:** ThS. Nguyễn Thanh Truyền  

---

## 1. ĐẶT VẤN ĐỀ VÀ CƠ SỞ KHOA HỌC
Trong các hệ thống thương mại điện tử quy mô chuỗi bán lẻ công nghệ kết hợp vận hành chuỗi cung ứng (Supply Chain Management - SCM) trên toàn quốc, việc dồn toàn bộ dữ liệu vào một hệ quản trị cơ sở dữ liệu (DBMS) duy nhất thường gặp các nút thắt cổ chai:
1. **Xung đột giữa dữ liệu giao dịch tài chính (OLTP)** đòi hỏi tính nhất quán nghiêm ngặt (ACID) với **dữ liệu định vị không gian (GIS) và dữ liệu cảm biến IoT viễn thông thời gian thực** có tần suất ghi (write-heavy) rất lớn.
2. Dữ liệu cảm biến IoT (nhiệt độ thùng hàng, gia tốc rung chấn G-Force, tọa độ GPS) được gửi về liên tục theo chu kỳ mỗi vài giây, nếu lưu chung với bảng đơn hàng tài chính sẽ làm phình to log giao dịch và gây khóa bảng (table lock/deadlock).

Do đó, đồ án áp dụng kiến trúc phân tách cơ sở dữ liệu song song (**Dual-Database Heterogeneous Architecture**):
- **Phân hệ 1: Microsoft SQL Server** đảm nhiệm phân hệ Thương mại điện tử & Giao dịch người dùng (E-Commerce & Financial Transactions).
- **Phân hệ 2: PostgreSQL kết hợp PostGIS** đảm nhiệm phân hệ Quản lý mạng lưới đa kho, Định vị container và Giám sát cảm biến IoT (Spatial Logistics & IoT Telematics).

---

## 2. PHÂN BỔ TRÁCH NHIỆM GIỮA HAI HỆ QUẢN TRỊ CSDL

```
                         ┌───────────────────────────────────────────┐
                         │      TECHSTORE JAVA BACKEND SYSTEM        │
                         │             (Spring Boot)                 │
                         └─────────────────────┬─────────────────────┘
                                               │
                      ┌────────────────────────┴────────────────────────┐
                      │                                                 │
                      ▼                                                 ▼
        ┌───────────────────────────┐                     ┌───────────────────────────┐
        │   MICROSOFT SQL SERVER    │                     │   POSTGRESQL + POSTGIS    │
        │   (Database Giao Dịch)    │                     │    (Database Không Gian)   │
        ├───────────────────────────┤                     ├───────────────────────────┤
        │ • Users, Roles, Auth      │                     │ • Warehouses (Point Geom) │
        │ • Products, Categories    │                     │ • Containers (LineString) │
        │ • Orders, OrderItems      │                     │ • IoTTelematicsRecords    │
        │ • Payments (VNPay/MoMo)   │                     │ • Spatial Distance Queries│
        │ • PCBuilds, HardwareSpecs │                     │ • StockDistribution       │
        │ • Promotions, Vouchers    │                     │ • Geofencing Alarms       │
        └───────────────────────────┘                     └───────────────────────────┘
```

### 2.1. Phân hệ Microsoft SQL Server (`TechStore_Transactions`)
- **Mục đích:** Đảm bảo độ tin cậy và toàn vẹn dữ liệu ở mức độ cao nhất cho giao dịch tiền tệ và tài khoản người dùng.
- **Các bảng chính:**
  - `Users`, `Roles`, `UserRoles`: Quản lý danh tính và phân quyền người dùng (Customer, Admin, Warehouse Manager, Logistics).
  - `Products`, `Categories`, `Brands`: Lưu trữ catalog sản phẩm, thông số phần cứng phục vụ thuật toán kiểm tra xung đột PC Builder (Socket, RamType, FormFactor, TDP, PSU wattage).
  - `Orders`, `OrderItems`: Quản lý giỏ hàng, thông tin thanh toán, mã đơn hàng.
  - `Promotions`: Quản lý mã voucher giảm giá, hạn sử dụng, ngưỡng đơn hàng tối thiểu.
  - `PCBuilds`: Lưu trữ các cấu hình máy tính do khách hàng tự ráp hoặc do AI đề xuất.

### 2.2. Phân hệ PostgreSQL + PostGIS (`techstore_logistics_gis`)
- **Mục đích:** Xử lý dữ liệu tọa độ không gian địa lý (GIS), tính toán khoảng cách địa lý theo độ cong Trái Đất (WGS84 SRID 4326), và ghi nhận dữ liệu chuỗi thời gian (time-series) của cảm biến viễn thông IoT.
- **Các bảng chính:**
  - `warehouses`: Tọa độ 5 kho tổng trên toàn quốc (Hà Nội, Hải Phòng, Đà Nẵng, TP.HCM, Cần Thơ), lưu trữ dưới dạng `GEOMETRY(Point, 4326)`.
  - `containers`: Đội xe container vận chuyển liên tỉnh trên Quốc lộ 1A và Cao tốc Bắc Nam.
  - `iot_telematics_records`: Ghi nhận nhật ký cảm biến nhiệt độ (°C), độ ẩm (%), gia tốc chấn động (G-Force), tình trạng khóa chốt cửa điện tử và cờ cảnh báo bất thường.
  - `stock_distribution`: Tồn kho vật lý thực tế tại từng chi nhánh kho trên toàn quốc.

---

## 3. CƠ CHẾ ĐỒNG BỘ VÀ NHẤT QUÁN DỮ LIỆU (DATA SYNCHRONIZATION)

Hệ thống áp dụng mô hình nhất quán cuối cùng (**Eventual Consistency**) thông qua cơ chế Transactional Outbox Pattern kết hợp Spring Service Bridge:

1. **Khi khách hàng tạo đơn hàng (Checkout):**
   - Đơn hàng được ghi nhận và sinh mã đơn hàng trong **SQL Server**.
   - Event `OrderCreatedEvent` được bắn sang Service tầng kho để gọi PostgreSQL cập nhật giảm lượng tồn kho khả dụng (`reserved_quantity`) tại kho được chọn nhận hàng (ví dụ: `WH-HCM`).
2. **Khi Container luân chuyển hàng giữa 2 kho bãi đến nơi (Status: ARRIVED):**
   - Sự kiện cập nhật hoàn tất hành trình trong **PostgreSQL** kích hoạt cập nhật đồng bộ tổng tồn kho `total_stock` của sản phẩm bên **SQL Server**.
3. **Cơ chế Fallback Resilient:**
   - Ứng dụng tích hợp `DataStore` đồng bộ 2 chiều (In-Memory Persistent Cache), cho phép hệ thống vận hành liên tục mượt mà ngay cả khi môi trường demo hoặc máy chấm bài chưa cài sẵn 2 máy chủ DB cùng lúc.
