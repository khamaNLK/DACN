# TÀI LIỆU HỆ THỐNG RESTFUL API (API DOCUMENTATION)
## DỰ ÁN: HỆ THỐNG BÁN LAPTOP & LINH KIỆN ĐIỆN TỬ TECHSTORE
**Sinh viên thực hiện:** Nguyễn Lữ Khâm (MSSV: 1250080079)  
**Giảng viên hướng dẫn:** ThS. Nguyễn Thanh Truyền  

---

## 1. PHÂN HỆ XÁC THỰC VÀ NGƯỜI DÙNG (`/api/auth`)

### 1.1. Đăng nhập hệ thống
- **Method:** `POST /api/auth/login`
- **Request Body:**
```json
{
  "username": "khachhang",
  "password": "123456"
}
```
- **Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "user": {
    "id": "USR-001",
    "username": "khachhang",
    "fullName": "Nguyễn Lữ Khâm",
    "email": "khamnguyen@techstore.vn",
    "role": "ROLE_CUSTOMER"
  },
  "message": "Đăng nhập thành công!"
}
```

### 1.2. Đăng ký tài khoản
- **Method:** `POST /api/auth/register`
- **Request Body:**
```json
{
  "username": "newuser",
  "password": "mypassword123",
  "fullName": "Trần Văn An",
  "email": "an.tran@gmail.com",
  "phone": "0912345678"
}
```

### 1.3. Chuyển đổi vai trò Demo (Multi-Role Switcher)
- **Method:** `GET /api/auth/switch-demo/{role}`
- **Params:** `role` = `ROLE_CUSTOMER` | `ROLE_ADMIN` | `ROLE_WAREHOUSE_MANAGER` | `ROLE_LOGISTICS`

---

## 2. PHÂN HỆ SẢN PHẨM & HÀNG THANH LÝ (`/api/products`)

### 2.1. Lấy danh sách sản phẩm có bộ lọc
- **Method:** `GET /api/products`
- **Query Params:**
  - `category`: `LAPTOP` | `CPU` | `GPU` | `MAINBOARD` | `RAM` | `STORAGE` | `PSU` | `CASE` | `COOLER`
  - `brand`: `ASUS` | `DELL` | `MSI` | `INTEL` | `AMD`
  - `minPrice`: `5000000`
  - `maxPrice`: `50000000`
  - `query`: từ khóa tìm kiếm
  - `isClearance`: `true` | `false`

### 2.2. Lấy danh mục Hàng Thanh Lý (Clearance)
- **Method:** `GET /api/products/clearance`

### 2.3. Lấy linh kiện theo danh mục cho công cụ Build PC
- **Method:** `GET /api/products/components/{category}`

---

## 3. PHÂN HỆ CÔNG CỤ BUILD PC & AI (`/api/pc-builder`)

### 3.1. Kiểm tra xung đột phần cứng
- **Method:** `POST /api/pc-builder/check`
- **Request Body:**
```json
{
  "cpuId": "CPU-001",
  "mainboardId": "MB-001",
  "ramId": "RAM-001",
  "ramQty": 1,
  "gpuId": "GPU-001",
  "storageId": "SSD-002",
  "psuId": "PSU-001",
  "caseId": "CAS-002",
  "coolerId": "COL-001"
}
```
- **Response:**
```json
{
  "compatible": true,
  "errorMessages": [],
  "warningMessages": [],
  "estimatedTotalTdpWatt": 260,
  "recommendedPsuWatt": 410,
  "selectedPsuWatt": 650,
  "totalPrice": 22250000.0,
  "benchmarkScore": 5400
}
```

### 3.2. AI Tự động tư vấn cấu hình PC theo ngân sách
- **Method:** `POST /api/pc-builder/ai-recommend`
- **Request Body:**
```json
{
  "budgetVnd": 25000000,
  "usageType": "GAMING_AAA",
  "preferredCpuBrand": "ANY"
}
```

### 3.3. AI Chatbot trợ lý công nghệ
- **Method:** `POST /api/pc-builder/ai-chat`
- **Request Body:**
```json
{
  "message": "Nên chọn laptop nào để học lập trình CNTT tầm 25 triệu?"
}
```

---

## 4. PHÂN HỆ MẠNG LƯỚI ĐA KHO & ĐỊNH VỊ IOT CONTAINER (`/api/warehouses`, `/api/iot`)

### 4.1. Lấy danh sách 5 Kho Tổng toàn quốc
- **Method:** `GET /api/warehouses`

### 4.2. Tính phí vận chuyển tự động (Mô phỏng GHTK/GHN)
- **Method:** `POST /api/warehouses/calculate-shipping`
- **Request Body:**
```json
{
  "warehouseCode": "WH-HCM",
  "customerCity": "TP. Hồ Chí Minh",
  "orderSubtotal": 7500000
}
```

### 4.3. Lấy tổng quan mạng lưới viễn thông IoT
- **Method:** `GET /api/iot/overview`

### 4.4. Mô phỏng bước di chuyển GPS của Container
- **Method:** `POST /api/iot/containers/{code}/step`

### 4.5. Kích hoạt mô phỏng cảnh báo cảm biến IoT (Quá nhiệt / Va đập)
- **Method:** `POST /api/iot/containers/{code}/anomaly`
- **Request Body:**
```json
{
  "anomalyType": "OVERHEAT"
}
```

---

## 5. PHÂN HỆ THANH TOÁN ĐIỆN TỬ VNPAY & MOMO (`/api/payment`)

### 5.1. Khởi tạo thanh toán VNPAY Sandbox
- **Method:** `POST /api/payment/vnpay-init`
- **Request Body:**
```json
{
  "orderId": "TS-20261012-001",
  "paymentMethod": "VNPAY",
  "bankCode": "VNPAYQR"
}
```

### 5.2. Khởi tạo thanh toán Ví MoMo
- **Method:** `POST /api/payment/momo-init`
- **Request Body:**
```json
{
  "orderId": "TS-20261012-001",
  "paymentMethod": "MOMO"
}
```

### 5.3. Xử lý Callback xác nhận thanh toán thành công
- **Method:** `POST /api/payment/callback`
- **Request Body:**
```json
{
  "orderCode": "TS-20261012-001",
  "paymentMethod": "VNPAY",
  "transactionNo": "VNP_TXN_998811",
  "responseCode": "00"
}
```
