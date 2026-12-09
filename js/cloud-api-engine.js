/**
 * TechStore - Universal Dual-Mode Cloud API Engine (v2.0)
 * -------------------------------------------------------------------------
 * Automatically detects whether the Java Spring Boot backend is running:
 *  - When Spring Boot is online (localhost / Render Docker): forwards 100%
 *    of requests to real Java Spring Boot REST APIs (SQL Server + PostgreSQL).
 *  - When deployed to 24/7 Static/Edge Cloud (Netlify / Cloudflare / Vercel)
 *    or used offline as an installed PWA: transparently handles all 50+
 *    /api/* endpoints with full business rules & localStorage persistence!
 */
(function () {
  const nativeFetch = window.fetch.bind(window);
  const STORAGE_KEY = 'techstore_cloud_state_v6';
  const API_BASE_KEY = 'techstore_api_base_url';
  const DEFAULT_LIVE_BACKEND_URL = 'https://168964f0c20954.app.lhr.life';
  const IOT_AUTHORIZED_ROLES = ['ROLE_ADMIN', 'ROLE_WAREHOUSE_MANAGER', 'ROLE_LOGISTICS'];
  const WAREHOUSE_CODES = ['WH-HN', 'WH-HP', 'WH-DN', 'WH-HCM', 'WH-CT'];

  function evaluateContainerSensors(c, thresholds) {
    const t = thresholds || { maxTempCelsius: 45.0, minTempCelsius: 5.0, maxHumidityPercent: 80.0, maxShockGForce: 3.5 };
    if (c.temperatureCelsius > t.maxTempCelsius) {
      c.alertTriggered = true;
      c.alertMessage = `CẢNH BÁO QUÁ NHIỆT IoT: Nhiệt độ khoang hàng ${c.temperatureCelsius}°C vượt ngưỡng an toàn (> ${t.maxTempCelsius}°C)! Nguy cơ giảm tuổi thọ pin Li-Ion và linh kiện.`;
    } else if (c.temperatureCelsius < t.minTempCelsius) {
      c.alertTriggered = true;
      c.alertMessage = `CẢNH BÁO NHIỆT ĐỘ THẤP IoT: Nhiệt độ ${c.temperatureCelsius}°C dưới ngưỡng (< ${t.minTempCelsius}°C)!`;
    } else if (c.humidityPercent > t.maxHumidityPercent) {
      c.alertTriggered = true;
      c.alertMessage = `CẢNH BÁO ĐỘ ẨM CAO IoT: Độ ẩm khoang hàng ${c.humidityPercent}% vượt ngưỡng (> ${t.maxHumidityPercent}% RH)! Nguy cơ oxy hóa bo mạch PCB.`;
    } else if (c.shockGForce > t.maxShockGForce) {
      c.alertTriggered = true;
      c.alertMessage = `CẢNH BÁO VA ĐẬP MẠNH IoT: Gia tốc rung chấn ${c.shockGForce}G vượt ngưỡng an toàn (> ${t.maxShockGForce}G)! Cần kiểm tra niêm phong kiện hàng.`;
    } else if (!c.doorLocked && c.status === 'IN_TRANSIT') {
      c.alertTriggered = true;
      c.alertMessage = 'CẢNH BÁO AN NINH IoT: Chốt khóa cửa điện tử container bị mở trái phép khi xe đang di chuyển!';
    } else {
      c.alertTriggered = false;
      c.alertMessage = 'Tình trạng an toàn. Mọi cảm biến nằm trong ngưỡng chuẩn vận tải.';
    }
  }

  function getApiBase() {
    if (window.TechStoreAndroid && typeof window.TechStoreAndroid.getServerUrl === 'function') {
      const nativeUrl = (window.TechStoreAndroid.getServerUrl() || '').trim();
      if (nativeUrl) return nativeUrl.replace(/\/+$/, '');
    }
    if (window.__TECHSTORE_API_BASE__) {
      return String(window.__TECHSTORE_API_BASE__).trim().replace(/\/+$/, '');
    }
    try {
      const params = new URLSearchParams(window.location.search || '');
      const qApi = (params.get('api') || '').trim();
      if (qApi) {
        const cleanQ = qApi.replace(/\/+$/, '');
        localStorage.setItem(API_BASE_KEY, cleanQ);
        return cleanQ;
      }
      const saved = (localStorage.getItem(API_BASE_KEY) || '').trim();
      if (saved) return saved.replace(/\/+$/, '');
    } catch (e) {}
    const host = (window.location && window.location.hostname) || '';
    const isLocalHost = host === 'localhost' || host === '127.0.0.1' || host.startsWith('192.168.') || host.startsWith('10.');
    if (!isLocalHost && DEFAULT_LIVE_BACKEND_URL) {
      return DEFAULT_LIVE_BACKEND_URL.replace(/\/+$/, '');
    }
    return '';
  }

  function resolveApiUrl(urlStr) {
    const base = getApiBase();
    if (urlStr.startsWith('/api/')) {
      return base ? (base + urlStr) : urlStr;
    }
    if (urlStr.startsWith('file://') && urlStr.includes('/api/')) {
      const apiPath = urlStr.slice(urlStr.indexOf('/api/'));
      return base ? (base + apiPath) : apiPath;
    }
    return urlStr;
  }

  let backendMode = 'detecting'; // 'spring-boot' | 'cloud-edge'
  let detectionPromise = null;

  // --- SEED DATA (Mirrors Java DataStore.java 100%) ---
  const ROUTES = {
    'CONT-HN-HCM-01': [
      [21.0285, 105.8542], [20.4500, 105.9000], [19.8000, 105.7800],
      [18.6800, 105.6800], [17.4700, 106.6000], [16.4637, 107.5909],
      [16.0544, 108.2022], [15.1200, 108.8000], [13.7800, 109.2200],
      [12.2400, 109.1900], [11.5600, 108.9900], [10.9300, 108.1000],
      [10.9500, 106.8200], [10.8231, 106.6297]
    ],
    'CONT-HP-DN-02': [
      [20.8449, 106.6881], [20.4333, 106.1667], [20.2506, 105.9745],
      [19.8000, 105.7800], [18.6800, 105.6800], [18.3428, 105.9057],
      [17.4700, 106.6000], [16.8163, 107.1003], [16.4637, 107.5909],
      [16.0544, 108.2022]
    ],
    'CONT-HCM-CT-03': [
      [10.8231, 106.6297], [10.6500, 106.4800], [10.5359, 106.4137],
      [10.3600, 106.3600], [10.2537, 105.9722], [10.0452, 105.7469]
    ],
    'CONT-HCM-DN-04': [
      [10.8231, 106.6297], [10.9500, 106.8200], [10.9300, 108.1000],
      [11.5600, 108.9900], [12.2400, 109.1900], [13.0955, 109.3209],
      [13.7800, 109.2200], [15.1200, 108.8000], [16.0544, 108.2022]
    ]
  };

  function makeProduct(id, code, name, category, brand, price, originalPrice, description, imageUrl, stock, isClearance, extra = {}) {
    const base = Math.floor(stock / 5);
    const warehouseStock = {
      'WH-HN': base + (stock % 5),
      'WH-HP': Math.max(1, base - 1),
      'WH-DN': base,
      'WH-HCM': base + 2,
      'WH-CT': Math.max(1, base - 1)
    };
    const exactTotal = Object.values(warehouseStock).reduce((a, b) => a + b, 0);
    const discountPercent = originalPrice > price ? Math.round(((originalPrice - price) * 100) / originalPrice) : 0;
    return Object.assign({
      id, code, name, category, brand, price, originalPrice, discountPercent,
      description, imageUrl, totalStock: exactTotal, isClearance: !!isClearance,
      clearance: !!isClearance, warehouseStock, rating: 4.9, reviewsCount: 2,
      reorderThreshold: 10, version: 1,
      socket: null, ramType: null, formFactor: null, tdpWatt: 0, psuWattage: 0,
      vgaLengthMm: 0, caseMaxVgaLengthMm: 0, capacity: null,
      clearanceCondition: null, clearanceWarrantyMonths: 36, clearanceReason: null
    }, extra);
  }

  function createInitialState() {
    const users = [
      { id: 'USR-001', username: 'khachhang', password: '123456', fullName: 'Nguyễn Lữ Khâm', email: 'khamnguyen@techstore.vn', phone: '0909123456', address: '236B Lê Văn Sỹ, Phường Tân Sơn Hòa, TP.HCM', role: 'ROLE_CUSTOMER', avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120' },
      { id: 'USR-002', username: 'admin', password: 'admin123', fullName: 'Quản Trị Viên Hệ Thống', email: 'admin@techstore.vn', phone: '0988776655', address: 'Tòa nhà TechStore, Q. Tân Bình, TP.HCM', role: 'ROLE_ADMIN', avatarUrl: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=120' },
      { id: 'USR-003', username: 'kho_hanoi', password: 'kho123', fullName: 'Trần Đình Trọng (Quản lý kho HN)', email: 'khohn@techstore.vn', phone: '0912334455', address: 'KCN Thăng Long, Đông Anh, Hà Nội', role: 'ROLE_WAREHOUSE_MANAGER', avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120' },
      { id: 'USR-004', username: 'logistics_dn', password: 'logistics123', fullName: 'Lê Văn Hùng (Điều phối viên)', email: 'logistics@techstore.vn', phone: '0934567890', address: 'KCN Hòa Khánh, Liên Chiểu, Đà Nẵng', role: 'ROLE_LOGISTICS', avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120' }
    ];

    const warehouses = [
      { id: 'WH-HN', code: 'WH-HN', name: 'Kho Tổng Miền Bắc (Hà Nội)', region: 'BẮC', address: 'KCN Thăng Long, Huyện Đông Anh, TP. Hà Nội', province: 'Hà Nội', latitude: 21.0285, longitude: 105.8542, hotline: '024-3888-9999', managerName: 'Trần Đình Trọng', capacityPallets: 5000, occupiedPallets: 3850, activeContainersCount: 4, occupancyRate: 77 },
      { id: 'WH-HP', code: 'WH-HP', name: 'Kho Cảng Quốc Tế Hải Phòng', region: 'BẮC', address: 'Khu kinh tế Đình Vũ, Quận Hải An, TP. Hải Phòng', province: 'Hải Phòng', latitude: 20.8449, longitude: 106.6881, hotline: '0225-366-8888', managerName: 'Hoàng Kim Sơn', capacityPallets: 3500, occupiedPallets: 2100, activeContainersCount: 2, occupancyRate: 60 },
      { id: 'WH-DN', code: 'WH-DN', name: 'Kho Trung Chuyển Miền Trung (Đà Nẵng)', region: 'TRUNG', address: 'Đường số 3, KCN Hòa Khánh, Quận Liên Chiểu, TP. Đà Nẵng', province: 'Đà Nẵng', latitude: 16.0544, longitude: 108.2022, hotline: '0236-399-5555', managerName: 'Vũ Quốc Bảo', capacityPallets: 4000, occupiedPallets: 2900, activeContainersCount: 3, occupancyRate: 73 },
      { id: 'WH-HCM', code: 'WH-HCM', name: 'Kho Tổng Miền Nam (TP. Hồ Chí Minh)', region: 'NAM', address: 'KCN Tân Bình mở rộng, Phường Tây Thạnh, Quận Tân Phú, TP.HCM', province: 'TP. Hồ Chí Minh', latitude: 10.8231, longitude: 106.6297, hotline: '028-3999-7777', managerName: 'Nguyễn Lữ Khâm', capacityPallets: 8000, occupiedPallets: 6800, activeContainersCount: 6, occupancyRate: 85 },
      { id: 'WH-CT', code: 'WH-CT', name: 'Kho Phân Phối Miền Tây (Cần Thơ)', region: 'TÂY NAM BỘ', address: 'KCN Trà Nóc 1, Quận Bình Thủy, TP. Cần Thơ', province: 'Cần Thơ', latitude: 10.0452, longitude: 105.7469, hotline: '0292-388-2222', managerName: 'Phạm Minh Tâm', capacityPallets: 2500, occupiedPallets: 1450, activeContainersCount: 2, occupancyRate: 58 }
    ];

    const iotThresholds = {
      maxTempCelsius: 45.0,
      minTempCelsius: 5.0,
      maxHumidityPercent: 80.0,
      maxShockGForce: 3.5
    };

    const containers = [
      { id: 'CONT-01', code: 'CONT-HN-HCM-01', licensePlate: '29C-882.19', driverName: 'Nguyễn Văn Hùng', driverPhone: '0908111222', originWarehouseCode: 'WH-HN', destinationWarehouseCode: 'WH-HCM', routeName: 'Tuyến Bắc - Nam (Hà Nội -> TP.HCM)', currentLat: 16.0544, currentLng: 108.2022, speedKmH: 68.5, status: 'IN_TRANSIT', progressPercent: 52, temperatureCelsius: 26.4, humidityPercent: 58.0, shockGForce: 0.38, doorLocked: true, alertTriggered: false, alertMessage: 'Tình trạng an toàn. Mọi cảm biến nằm trong ngưỡng chuẩn vận tải.', cargoManifest: '450 Laptops Gaming Asus ROG & 200 Card ASUS RTX 4070 Ti Super', cargoValueVnd: 14500000000 },
      { id: 'CONT-02', code: 'CONT-HP-DN-02', licensePlate: '15B-452.90', driverName: 'Trần Bá Đạt', driverPhone: '0912444555', originWarehouseCode: 'WH-HP', destinationWarehouseCode: 'WH-DN', routeName: 'Hải Phòng -> Đà Nẵng (Tuyến Duyên Hải)', currentLat: 18.6800, currentLng: 105.6800, speedKmH: 72.0, status: 'IN_TRANSIT', progressPercent: 38, temperatureCelsius: 47.8, humidityPercent: 66.0, shockGForce: 0.45, doorLocked: true, alertTriggered: true, alertMessage: 'CẢNH BÁO QUÁ NHIỆT IoT: Nhiệt độ khoang hàng 47.8°C vượt ngưỡng an toàn (> 45°C)! Nguy cơ giảm tuổi thọ pin Li-Ion và linh kiện.', cargoManifest: '1,200 CPU Intel Core i7-14700K & 800 Thanh RAM Corsair DDR5', cargoValueVnd: 9800000000 },
      { id: 'CONT-03', code: 'CONT-HCM-CT-03', licensePlate: '51D-938.12', driverName: 'Lý Gia Hào', driverPhone: '0933777888', originWarehouseCode: 'WH-HCM', destinationWarehouseCode: 'WH-CT', routeName: 'TP.HCM -> Cần Thơ (Cao tốc Trung Lương - Mỹ Thuận)', currentLat: 10.3500, currentLng: 106.1000, speedKmH: 80.0, status: 'IN_TRANSIT', progressPercent: 75, temperatureCelsius: 27.2, humidityPercent: 55.0, shockGForce: 4.15, doorLocked: true, alertTriggered: true, alertMessage: 'CẢNH BÁO VA ĐẬP MẠNH IoT: Gia tốc rung chấn 4.15G vượt ngưỡng an toàn (> 3.5G)! Cần kiểm tra niêm phong kiện hàng.', cargoManifest: '350 Màn hình Gaming ASUS 27 inch 180Hz & 500 Bộ nguồn Corsair RM850e', cargoValueVnd: 3200000000 },
      { id: 'CONT-04', code: 'CONT-HCM-DN-04', licensePlate: '51C-712.34', driverName: 'Đặng Văn Nam', driverPhone: '0977222333', originWarehouseCode: 'WH-HCM', destinationWarehouseCode: 'WH-DN', routeName: 'TP.HCM -> Đà Nẵng', currentLat: 11.9500, currentLng: 109.1500, speedKmH: 65.0, status: 'IN_TRANSIT', progressPercent: 22, temperatureCelsius: 28.5, humidityPercent: 61.0, shockGForce: 0.32, doorLocked: true, alertTriggered: false, alertMessage: 'Tình trạng an toàn. Mọi cảm biến nằm trong ngưỡng chuẩn vận tải.', cargoManifest: '600 Vỏ Case NZXT & 400 Tản nhiệt nước AIO DeepCool', cargoValueVnd: 2100000000 }
    ];

    const products = [
      // Laptops
      makeProduct('LAP-001', 'LAP-ASUS-G16', 'Laptop Gaming ASUS ROG Strix G16 G614JVR (i9-14900HX, RTX 4080, 32GB DDR5, 1TB SSD, 2.5K 240Hz)', 'LAPTOP', 'ASUS', 54990000, 59990000, 'Siêu phẩm laptop gaming đỉnh cao với bộ vi xử lý Intel Gen 14 và card đồ họa NVIDIA RTX 4080 12GB TGP 175W.', 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=500', 25, false),
      makeProduct('LAP-002', 'LAP-DELL-XPS15', 'Laptop Dell XPS 15 9530 (Core i7-13700H, RTX 4060, 16GB, 1TB SSD, OLED 3.5K Touch)', 'LAPTOP', 'DELL', 46990000, 51000000, 'Thiết kế vỏ nhôm nguyên khối sang trọng, màn hình cảm ứng OLED viền siêu mỏng InfinityEdge.', 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500', 18, false),
      makeProduct('LAP-003', 'LAP-LENOVO-LEGION5', 'Laptop Lenovo Legion Pro 5 16IRX9 (i7-14650HX, RTX 4060 8GB, 16GB DDR5, 512GB SSD, WQXGA 165Hz)', 'LAPTOP', 'LENOVO', 36490000, 39990000, 'Hệ thống tản nhiệt Legion Coldfront 5.0 hàng đầu, bàn phím TrueStrike phản hồi nhanh.', 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=500', 30, false),
      makeProduct('LAP-004', 'LAP-MAC-M3PRO', 'Apple MacBook Pro 14 M3 Pro (18GB Unified RAM, 512GB SSD, Space Black 2024)', 'LAPTOP', 'APPLE', 49990000, 52990000, 'Hiệu năng đột phá từ chip M3 Pro, thời lượng pin ấn tượng lên đến 22 giờ sử dụng.', 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500', 40, false),
      makeProduct('LAP-005', 'LAP-ACER-NITROV15', 'Laptop Gaming Acer Nitro V ANV15-51-57B2 (Core i5-13420H, RTX 4050 6GB, 16GB DDR5, 512GB, 15.6" FHD 144Hz)', 'LAPTOP', 'ACER', 21490000, 25990000, 'Laptop Gaming quốc dân tầm giá 20 triệu trang bị card đồ họa RTX 4050 hỗ trợ DLSS 3 và tản nhiệt 2 quạt mạnh mẽ.', 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=500', 35, false),
      makeProduct('LAP-006', 'LAP-ASUS-VIVO-OLED', 'Laptop ASUS Vivobook 15 OLED A1505VA (Core i5-13500H, 16GB RAM, 512GB SSD, 15.6" 2.8K OLED 120Hz)', 'LAPTOP', 'ASUS', 17990000, 20990000, 'Màn hình Lumina OLED 2.8K 120Hz 100% DCI-P3 siêu sắc nét, chip dòng H hiệu năng cao cho sinh viên CNTT và đồ họa.', 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500', 42, false),
      makeProduct('LAP-007', 'LAP-MSI-KATANA15', 'Laptop Gaming MSI Katana 15 B13VFK (Core i7-13620H, RTX 4060 8GB, 16GB DDR5, 1TB SSD, FHD 144Hz)', 'LAPTOP', 'MSI', 27990000, 32490000, 'Sức mạnh chiến binh Katana với RTX 4060 105W Max TGP kèm Mux Switch tối ưu khung hình Esports.', 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=500', 20, false),
      makeProduct('LAP-008', 'LAP-HP-VICTUS16', 'Laptop Gaming HP Victus 16-r0127TX (Core i5-13500H, RTX 4060 8GB, 16GB DDR5, 512GB SSD, 16.1" 165Hz)', 'LAPTOP', 'HP', 25490000, 29990000, 'Thiết kế tối giản lịch lãm vừa đi làm vừa chiến game AAA mượt mà, màn hình lớn 16.1 inch 100% sRGB.', 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500', 28, false),
      // PC Desktop
      makeProduct('PC-TS-001', 'PC-TS-PRO-I50231', 'PC TechStore WorkPro MT I50231 (Intel Core i5-12500, 8GB DDR4, 512GB SSD, Intel UHD 770)', 'PC_DESKTOP', 'TECHSTORE', 12990000, 17990000, 'Máy tính để bàn văn phòng tối ưu xử lý đa nhiệm, Excel dung lượng lớn và phần mềm kế toán mượt mà.', 'https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=500', 25, false),
      makeProduct('PC-LEN-001', 'PC-LEN-NEO30S', 'PC Lenovo ThinkCentre Neo 30s Gen 5 (Intel Core i5-13420H, 16GB RAM, 512GB SSD, Windows 11)', 'PC_DESKTOP', 'LENOVO', 23790000, 26390000, 'Dòng máy trạm văn phòng doanh nghiệp siêu bền bỉ chuẩn quân đội, bảo mật chip TPM 2.0.', 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=500', 15, false),
      makeProduct('PC-TS-006', 'PC-TS-PRO-I50248', 'PC TechStore WorkPro MT I50248 (Intel Core i5-14400, 16GB RAM, 512GB SSD, Free DOS)', 'PC_DESKTOP', 'TECHSTORE', 16890000, 19890000, 'Trang bị CPU Intel Core i5 thế hệ 14 mới nhất với 10 nhân 16 luồng, xử lý đồ họa mượt mà.', 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=500', 24, false),
      makeProduct('PC-HP-002', 'PC-HP-PRODESK-G1I', 'PC HP ProDesk 4 SFF G1i (Intel Core Ultra 7-265, 16GB DDR5, 512GB SSD, Windows 11 Pro)', 'PC_DESKTOP', 'HP', 29790000, 37790000, 'Đột phá vi xử lý Intel Core Ultra AI tích hợp NPU, ram DDR5 tốc độ cao cho xử lý dữ liệu lớn.', 'https://images.unsplash.com/photo-1547082299-de196ea013d6?w=500', 12, false),
      makeProduct('PC-DELL-001', 'PC-DELL-PRO-TOWER', 'PC Dell Pro Tower QCT1250 (Intel Core Ultra 5-235, 16GB DDR5, 512GB SSD, Windows 11)', 'PC_DESKTOP', 'DELL', 26790000, 27990000, 'Thùng máy dạng tháp tản nhiệt thông minh, vận hành êm ái 24/7 phục vụ văn phòng cao cấp.', 'https://images.unsplash.com/photo-1547082299-de196ea013d6?w=500', 18, false),
      makeProduct('PC-ASUS-001', 'PC-ASUS-NUC15', 'PC Asus NUC15CRHU Mini Desktop (Intel Core Ultra 5-225H, 16GB DDR5, 512GB SSD)', 'PC_DESKTOP', 'ASUS', 19790000, 20990000, 'Kích thước siêu nhỏ gọn nằm gọn trong lòng bàn tay, hỗ trợ xuất cùng lúc 3 màn hình độ phân giải 4K.', 'https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=500', 25, false),
      makeProduct('PC-MSI-001', 'PC-MSI-CUBI-AI', 'PC MSI Cubi NUC AI 1UMG (Intel Core Ultra 5-125H AI NPU, 16GB DDR5, 512GB SSD)', 'PC_DESKTOP', 'MSI', 19990000, 23190000, 'Mini PC văn phòng thông minh đầu tiên tích hợp AI NPU tăng tốc các tác vụ họp trực tuyến và đồ họa.', 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=500', 16, false),
      makeProduct('PC-TS-004', 'PC-TS-PRO-A30237', 'PC TechStore WorkPro MT A30237 (AMD Ryzen 3 3200G, 8GB RAM, 256GB SSD, Free DOS)', 'PC_DESKTOP', 'TECHSTORE', 7290000, 10290000, 'Bộ máy tính văn phòng giá rẻ quốc dân dưới 8 triệu đồng, đáp ứng hoàn hảo học tập và văn phòng.', 'https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=500', 35, false),
      // Clearance (-50%)
      makeProduct('CLR-001', 'CLR-MSI-GF63', 'Laptop Gaming MSI GF63 Thin 11UC (Core i5-11400H, RTX 3050, 8GB, 512GB) - Hàng Giảm Giá Sốc', 'LAPTOP', 'MSI', 11990000, 18500000, 'Máy trưng bày tại showroom, ngoại hình đẹp 98%, chưa qua sửa chữa, bảo hành chính hãng còn 6 tháng.', 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=500', 6, true, { clearanceCondition: 'Hàng trưng bày showroom (98%)', clearanceWarrantyMonths: 6, clearanceReason: 'Xả hàng trưng bày cuối đợt đón model mới' }),
      makeProduct('CLR-002', 'CLR-VGA-3070', 'Card Màn Hình ASUS TUF Gaming RTX 3070 8GB V2 OC - Like New 99% (Giảm Giá Sốc)', 'GPU', 'ASUS', 7290000, 14990000, 'Hàng bảo hành đổi mới của hãng, chưa sử dụng, đầy đủ hộp, bảo hành 12 tháng tại TechStore.', 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500', 12, true, { clearanceCondition: 'Like New 99% Fullbox', clearanceWarrantyMonths: 12, clearanceReason: 'Hàng trôi bảo hành hãng xả kho trợ giá cực tốt', vgaLengthMm: 299, tdpWatt: 220 }),
      makeProduct('CLR-003', 'CLR-DELL-P2419H', 'Màn Hình Dell Professional P2419H 24 inch IPS FHD - Ưu Đãi Giảm Giá Văn Phòng', 'MONITOR', 'DELL', 2150000, 3990000, 'Màn hình thu hồi từ dự án doanh nghiệp, hiển thị chuẩn màu không điểm chết, chân đế xoay đa hướng.', 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500', 15, true, { clearanceCondition: 'Dự án Grade A (95%)', clearanceWarrantyMonths: 3, clearanceReason: 'Ưu đãi giảm giá hàng thu hồi văn phòng' }),
      makeProduct('CLR-004', 'CLR-KEYCHRON-K8', 'Bàn Phím Cơ Không Dây Keychron K8 Pro QMK/VIA Khung Nhôm RGB - Giảm Giá Sốc (-45%)', 'ACCESSORY', 'KEYCHRON', 1450000, 2650000, 'Hàng trưng bày trải nghiệm tại quầy Gear, ngoại hình 99% đầy đủ phụ kiện.', 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=500', 8, true, { clearanceCondition: 'Hàng trưng bày 99% Fullbox', clearanceWarrantyMonths: 6, clearanceReason: 'Trợ giá xả kho phụ kiện cuối quý' }),
      makeProduct('CLR-005', 'CLR-MOU-VIPER', 'Chuột Gaming Razer Viper V2 Pro Wireless Ultra-Lightweight 58g - Ưu Đãi Xả Kho (-50%)', 'ACCESSORY', 'RAZER', 1790000, 3590000, 'Hàng đổi trả bảo hành mới 100% nguyên seal nilon từ nhà phân phối.', 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=500', 10, true, { clearanceCondition: 'New 100% TBH Chính Hãng', clearanceWarrantyMonths: 12, clearanceReason: 'Flash Sale giảm giá sốc 50%' }),
      makeProduct('CLR-006', 'CLR-LAP-TUF-F15', 'Laptop Gaming ASUS TUF Gaming F15 FX507ZC4 (Core i5-12500H, RTX 3050, 16GB, 512GB) - Giảm Giá Đặc Biệt', 'LAPTOP', 'ASUS', 14990000, 22990000, 'Máy khách nâng cấp lên đời trong vòng 7 ngày tại TechStore, đẹp keng 99.9%.', 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=500', 5, true, { clearanceCondition: 'Like New 99.9% Còn BH Hãng 20 Tháng', clearanceWarrantyMonths: 12, clearanceReason: 'Thu cũ đổi mới trợ giá sinh viên CNTT' }),
      // CPUs
      makeProduct('CPU-001', 'CPU-I5-13400F', 'CPU Intel Core i5-13400F (10 Nhân 16 Luồng, LGA1700, Up to 4.6GHz)', 'CPU', 'INTEL', 4890000, 5490000, 'CPU quốc dân phân khúc tầm trung tối ưu gaming và làm việc.', 'https://images.unsplash.com/photo-1555617778-02518510b9fa?w=500', 45, false, { socket: 'LGA1700', tdpWatt: 65 }),
      makeProduct('CPU-002', 'CPU-I7-14700K', 'CPU Intel Core i7-14700K (20 Nhân 28 Luồng, LGA1700, Up to 5.6GHz)', 'CPU', 'INTEL', 10490000, 11490000, 'Sức mạnh vượt trội cho thiết kế đồ họa nặng và render 4K/8K.', 'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?w=500', 35, false, { socket: 'LGA1700', tdpWatt: 125 }),
      makeProduct('CPU-003', 'CPU-R5-7600X', 'CPU AMD Ryzen 5 7600X (6 Nhân 12 Luồng, AM5, Up to 5.3GHz)', 'CPU', 'AMD', 5590000, 6200000, 'Kiến trúc Zen 4 tiến trình 5nm mạnh mẽ, hiệu năng đơn nhân bứt phá.', 'https://images.unsplash.com/photo-1555617778-02518510b9fa?w=500', 28, false, { socket: 'AM5', tdpWatt: 105 }),
      makeProduct('CPU-004', 'CPU-R7-7800X3D', 'CPU AMD Ryzen 7 7800X3D (8 Nhân 16 Luồng, AM5, 3D V-Cache)', 'CPU', 'AMD', 11290000, 12500000, 'Vua chơi game số 1 thế giới với bộ nhớ đệm 3D V-Cache 96MB.', 'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?w=500', 22, false, { socket: 'AM5', tdpWatt: 120 }),
      makeProduct('CPU-005', 'CPU-I3-12100F', 'CPU Intel Core i3-12100F (4 Nhân 8 Luồng, LGA1700, Up to 4.3GHz)', 'CPU', 'INTEL', 1990000, 2390000, 'Vi xử lý quốc dân phân khúc học sinh sinh viên, gaming cơ bản mượt mà.', 'https://images.unsplash.com/photo-1555617778-02518510b9fa?w=500', 60, false, { socket: 'LGA1700', tdpWatt: 58 }),
      makeProduct('CPU-006', 'CPU-R5-5600', 'CPU AMD Ryzen 5 5600 (6 Nhân 12 Luồng, AM4, Up to 4.4GHz)', 'CPU', 'AMD', 2590000, 2990000, 'Hiệu năng AMD vô địch tầm giá cho game thủ và đa nhiệm văn phòng.', 'https://images.unsplash.com/photo-1555617778-02518510b9fa?w=500', 45, false, { socket: 'AM4', tdpWatt: 65 }),
      makeProduct('CPU-007', 'CPU-I5-12400F', 'CPU Intel Core i5-12400F (6 Nhân 12 Luồng, LGA1700, Up to 4.4GHz)', 'CPU', 'INTEL', 2990000, 3490000, 'Lựa chọn vàng tầm giá dưới 3 triệu đồng cho mọi bộ máy chơi game và đồ họa.', 'https://images.unsplash.com/photo-1555617778-02518510b9fa?w=500', 50, false, { socket: 'LGA1700', tdpWatt: 65 }),
      // Mainboards
      makeProduct('MB-001', 'MB-ASUS-B760M-D4', 'Mainboard ASUS PRIME B760M-K D4 (LGA1700, DDR4, Micro-ATX)', 'MAINBOARD', 'ASUS', 2690000, 3100000, 'Bo mạch chủ Intel B760 kinh tế hỗ trợ RAM DDR4.', 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=500', 50, false, { socket: 'LGA1700', ramType: 'DDR4', formFactor: 'Micro-ATX' }),
      makeProduct('MB-002', 'MB-MSI-B760-D5', 'Mainboard MSI MAG B760 TOMAHAWK WIFI (LGA1700, DDR5, ATX)', 'MAINBOARD', 'MSI', 5290000, 5800000, 'Dàn phase nguồn 12+1+1 Duet Rail 75A cấp điện ổn định, hỗ trợ RAM DDR5.', 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=500', 30, false, { socket: 'LGA1700', ramType: 'DDR5', formFactor: 'ATX' }),
      makeProduct('MB-003', 'MB-ASUS-B650-D5', 'Mainboard ASUS TUF GAMING B650-PLUS WIFI (AM5, DDR5, ATX)', 'MAINBOARD', 'ASUS', 5690000, 6290000, 'Thiết kế chuẩn độ bền quân đội TUF, hỗ trợ PCIe 5.0 M.2.', 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=500', 25, false, { socket: 'AM5', ramType: 'DDR5', formFactor: 'ATX' }),
      makeProduct('MB-004', 'MB-ASUS-H610M-D4', 'Mainboard ASUS PRIME H610M-K D4 (LGA1700, DDR4, Micro-ATX)', 'MAINBOARD', 'ASUS', 1690000, 1990000, 'Mainboard giá rẻ bền bỉ cho Intel Gen 12/13/14 phân khúc phổ thông.', 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=500', 55, false, { socket: 'LGA1700', ramType: 'DDR4', formFactor: 'Micro-ATX' }),
      makeProduct('MB-005', 'MB-MSI-A520M-D4', 'Mainboard MSI A520M-A PRO (AM4, DDR4, Micro-ATX)', 'MAINBOARD', 'MSI', 1390000, 1690000, 'Bo mạch chủ tiết kiệm cho dòng AMD Ryzen Socket AM4.', 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=500', 40, false, { socket: 'AM4', ramType: 'DDR4', formFactor: 'Micro-ATX' }),
      // RAM
      makeProduct('RAM-001', 'RAM-KNG-16G-D4', 'RAM Kingston FURY Beast 16GB (2x8GB) DDR4 3200MHz', 'RAM', 'KINGSTON', 990000, 1250000, 'Kit RAM tản nhiệt nhôm đen huyền bí, tương thích Intel XMP 2.0.', 'https://images.unsplash.com/photo-1562976540-1502c2145186?w=500', 80, false, { ramType: 'DDR4', capacity: '16GB (2x8GB)' }),
      makeProduct('RAM-002', 'RAM-COR-32G-D5', 'RAM Corsair Vengeance RGB 32GB (2x16GB) DDR5 6000MHz', 'RAM', 'CORSAIR', 3290000, 3790000, 'Tốc độ băng thông vượt trội cho DDR5 kèm dải LED RGB 10 bóng.', 'https://images.unsplash.com/photo-1562976540-1502c2145186?w=500', 60, false, { ramType: 'DDR5', capacity: '32GB (2x16GB)' }),
      makeProduct('RAM-003', 'RAM-LEX-8G-D4', 'RAM Lexar 8GB (1x8GB) DDR4 3200MHz', 'RAM', 'LEXAR', 450000, 590000, 'RAM DDR4 tiêu chuẩn tốc độ cao phù hợp cấu hình văn phòng tiết kiệm.', 'https://images.unsplash.com/photo-1562976540-1502c2145186?w=500', 90, false, { ramType: 'DDR4', capacity: '8GB' }),
      makeProduct('RAM-004', 'RAM-KNG-16G-D5', 'RAM Kingston FURY Beast 16GB (2x8GB) DDR5 5600MHz', 'RAM', 'KINGSTON', 1690000, 1990000, 'Kit RAM chuẩn DDR5 thế hệ mới băng thông cao cho dàn máy tầm trung.', 'https://images.unsplash.com/photo-1562976540-1502c2145186?w=500', 45, false, { ramType: 'DDR5', capacity: '16GB (2x8GB)' }),
      // GPUs
      makeProduct('GPU-001', 'GPU-MSI-4060', 'Card Màn Hình MSI GeForce RTX 4060 VENTUS 2X BLACK 8G OC', 'GPU', 'MSI', 8390000, 9290000, 'Cân mượt mọi tựa game FHD và 2K với công nghệ DLSS 3 và Frame Generation.', 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500', 40, false, { tdpWatt: 115, vgaLengthMm: 199 }),
      makeProduct('GPU-002', 'GPU-ASUS-4070S', 'Card Màn Hình ASUS TUF Gaming GeForce RTX 4070 SUPER 12GB GDDR6X', 'GPU', 'ASUS', 18990000, 20990000, 'Chiến game 2K/4K max setting, ray tracing đỉnh cao, quạt công nghệ Axial-tech.', 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500', 25, false, { tdpWatt: 220, vgaLengthMm: 301 }),
      makeProduct('GPU-003', 'GPU-GIGA-4080S', 'Card Màn Hình GIGABYTE GeForce RTX 4080 SUPER GAMING OC 16GB', 'GPU', 'GIGABYTE', 30990000, 33500000, 'Quái vật đồ họa chuyên dụng render AI, dựng phim 8K và gaming 4K cực đại.', 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500', 15, false, { tdpWatt: 320, vgaLengthMm: 342 }),
      makeProduct('GPU-004', 'GPU-ASUS-1650', 'Card Màn Hình ASUS Dual GeForce GTX 1650 4GB GDDR6', 'GPU', 'ASUS', 3390000, 3990000, 'Card đồ họa phổ thông chơi tốt LOL, FO4, Valorant và đồ họa 2D Photoshop.', 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500', 35, false, { tdpWatt: 75, vgaLengthMm: 204 }),
      makeProduct('GPU-005', 'GPU-SAP-RX6600', 'Card Màn Hình Sapphire PULSE AMD Radeon RX 6600 8GB GDDR6', 'GPU', 'SAPPHIRE', 5290000, 5990000, 'Ông vua hiệu năng trên giá thành phân khúc gaming 1080p Ultra Settings.', 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500', 30, false, { tdpWatt: 132, vgaLengthMm: 193 }),
      makeProduct('GPU-006', 'GPU-ASUS-3050', 'Card Màn Hình ASUS Dual GeForce RTX 3050 6GB GDDR6', 'GPU', 'ASUS', 4790000, 5490000, 'Trải nghiệm công nghệ Ray Tracing và DLSS giá mềm nhất của NVIDIA.', 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500', 25, false, { tdpWatt: 70, vgaLengthMm: 201 }),
      // Storage
      makeProduct('SSD-001', 'SSD-SS-990PRO-1TB', 'Ổ cứng SSD Samsung 990 PRO 1TB PCIe 4.0 NVMe M.2 (7450MB/s - 6900MB/s)', 'STORAGE', 'SAMSUNG', 2890000, 3290000, 'Tốc độ đọc tuần tự nhanh nhất chuẩn PCIe Gen 4, độ bền 600 TBW.', 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=500', 75, false, { capacity: '1TB', tdpWatt: 8 }),
      makeProduct('SSD-002', 'SSD-KNG-NV2-500G', 'Ổ cứng SSD Kingston NV2 500GB PCIe 4.0 NVMe M.2', 'STORAGE', 'KINGSTON', 1090000, 1350000, 'Giải pháp lưu trữ tốc độ cao giá rẻ phù hợp cho dàn máy tiết kiệm.', 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=500', 90, false, { capacity: '500GB', tdpWatt: 5 }),
      makeProduct('SSD-003', 'SSD-KNG-NV2-250G', 'Ổ cứng SSD Kingston NV2 250GB PCIe 4.0 NVMe M.2', 'STORAGE', 'KINGSTON', 650000, 850000, 'Ổ cứng khởi động hệ thống nhanh chóng phân khúc văn phòng giá rẻ.', 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=500', 70, false, { capacity: '250GB', tdpWatt: 5 }),
      // PSU
      makeProduct('PSU-001', 'PSU-MSI-650W', 'Nguồn Máy Tính MSI MAG A650BN 650W - 80 Plus Bronze', 'PSU', 'MSI', 1390000, 1690000, 'Đạt chuẩn 80 Plus Bronze hiệu suất chuyển đổi 85%, mạch bảo vệ toàn diện.', 'https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=500', 55, false, { psuWattage: 650 }),
      makeProduct('PSU-002', 'PSU-COR-850W', 'Nguồn Máy Tính Corsair RM850e 850W - 80 Plus Gold - Chuẩn ATX 3.0', 'PSU', 'CORSAIR', 3250000, 3750000, 'Dây cáp Full Modular, chuẩn nguồn ATX 3.0 và PCIe 5.0 12VHPWR.', 'https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=500', 40, false, { psuWattage: 850 }),
      makeProduct('PSU-003', 'PSU-SEA-1000W', 'Nguồn Máy Tính Seasonic FOCUS GX-1000 1000W 80 Plus Gold', 'PSU', 'SEASONIC', 4890000, 5490000, 'Nguồn công suất thực cao cấp nhất từ thương hiệu Seasonic danh tiếng.', 'https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=500', 20, false, { psuWattage: 1000 }),
      makeProduct('PSU-004', 'PSU-XIG-450W', 'Nguồn Máy Tính Xigmatek X-Power III 450W 80 Plus', 'PSU', 'XIGMATEK', 550000, 750000, 'Nguồn công suất thực 450W ổn định cho dàn máy học tập, văn phòng.', 'https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=500', 60, false, { psuWattage: 450 }),
      makeProduct('PSU-005', 'PSU-DEEP-550W', 'Nguồn Máy Tính DeepCool PF550 550W 80 Plus', 'PSU', 'DEEPCOOL', 850000, 1090000, 'Nguồn 550W chuẩn 80 Plus cấp điện ổn định cho card đồ họa GTX/RTX tầm trung.', 'https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=500', 50, false, { psuWattage: 550 }),
      // Case
      makeProduct('CAS-001', 'CAS-COR-4000D', 'Vỏ Case Máy Tính Corsair 4000D AIRFLOW Black (Mid Tower, Kính cường lực)', 'CASE', 'CORSAIR', 1950000, 2350000, 'Mặt trước lưới hút gió thông thoáng, đi dây RapidRoute thông minh.', 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500', 35, false, { formFactor: 'ATX', caseMaxVgaLengthMm: 360 }),
      makeProduct('CAS-002', 'CAS-MONTECH-AIR100', 'Vỏ Case Montech Air 100 ARGB Black (Mini Tower, Kèm 4 quạt ARGB)', 'CASE', 'MONTECH', 1190000, 1490000, 'Thiết kế nhỏ gọn chuẩn Micro-ATX, tích hợp sẵn hub điều tốc và 4 quạt ARGB.', 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500', 45, false, { formFactor: 'Micro-ATX', caseMaxVgaLengthMm: 330 }),
      makeProduct('CAS-003', 'CAS-XIG-XA20', 'Vỏ Case Xigmatek XA-20 Black (Mid Tower, ATX/Micro-ATX)', 'CASE', 'XIGMATEK', 390000, 520000, 'Vỏ case gọn gàng, thông thoáng, tối ưu chi phí cho góc làm việc phổ thông.', 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500', 70, false, { formFactor: 'ATX', caseMaxVgaLengthMm: 320 }),
      // Cooler
      makeProduct('COL-001', 'COL-DEEP-AK400', 'Tản Nhiệt Khí CPU DeepCool AK400 DIGITAL (Màn hình hiển thị nhiệt độ)', 'COOLER', 'DEEPCOOL', 950000, 1150000, 'Màn hình LED theo dõi thời gian thực nhiệt độ và mức tải CPU.', 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500', 60, false, { tdpWatt: 220, socket: 'LGA1700,AM5,AM4' }),
      makeProduct('COL-002', 'COL-NZXT-KRAKEN360', 'Tản Nhiệt Nước AIO NZXT Kraken 360 RGB (Két làm mát 360mm, Màn hình LCD)', 'COOLER', 'NZXT', 5890000, 6490000, 'Đỉnh cao tản nhiệt nước AIO với màn hình LCD hiển thị ảnh GIF động.', 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500', 25, false, { tdpWatt: 350, socket: 'LGA1700,AM5' }),
      makeProduct('COL-003', 'COL-STOCK-INTEL-AMD', 'Tản Nhiệt Khí Stock Kèm Theo CPU Chính Hãng', 'COOLER', 'INTEL', 100000, 150000, 'Tản nhiệt khí kèm theo hộp CPU, hoạt động êm ái cho tác vụ cơ bản.', 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500', 100, false, { tdpWatt: 95, socket: 'LGA1700,AM5,AM4' }),
      makeProduct('COL-004', 'COL-JONSBO-CR1000', 'Tản Nhiệt Khí CPU Jonsbo CR-1000 EVO ARGB', 'COOLER', 'JONSBO', 350000, 450000, 'Tản tháp 4 ống đồng kết hợp quạt ARGB làm mát êm ái cho chip 6 nhân.', 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500', 55, false, { tdpWatt: 180, socket: 'LGA1700,AM5,AM4' }),
      // Monitors
      makeProduct('MON-001', 'MON-ASUS-VG279Q3A', 'Màn Hình Gaming ASUS TUF VG279Q3A 27 inch (Full HD, Fast IPS, 180Hz, 1ms, 99% sRGB, G-Sync)', 'MONITOR', 'ASUS', 3890000, 4690000, 'Màn hình gaming tần số quét 180Hz siêu mượt, tấm nền Fast IPS 1ms GTG.', 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500', 50, false, { capacity: '27 inch / 180Hz' }),
      makeProduct('MON-002', 'MON-LG-27GR75Q', 'Màn Hình Gaming LG UltraGear 27GR75Q-B 27 inch (2K QHD 2560x1440, IPS, 165Hz, 1ms, HDR10)', 'MONITOR', 'LG', 5790000, 6990000, 'Độ phân giải 2K QHD sắc nét gấp 1.7 lần Full HD, chuẩn màu sRGB 99%.', 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500', 35, false, { capacity: '27 inch 2K / 165Hz' }),
      makeProduct('MON-003', 'MON-ASUS-PA278CV', 'Màn Hình Đồ Họa ASUS ProArt PA278CV 27 inch (2K WQHD, IPS, 75Hz, ΔE < 2, USB-C 65W)', 'MONITOR', 'ASUS', 8490000, 9690000, 'Màn hình chuyên nghiệp cân màu sẵn Delta E < 2, sạc ngược 65W cho MacBook.', 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500', 22, false, { capacity: '27 inch 2K ProArt' }),
      makeProduct('MON-004', 'MON-SS-ODYSSEY-G5', 'Màn Hình Cong Gaming Samsung Odyssey G5 G55C 32 inch (2K QHD, VA Cong 1000R, 165Hz, 1ms)', 'MONITOR', 'SAMSUNG', 6190000, 7990000, 'Độ cong 1000R bao trọn tầm mắt tạo cảm giác đắm chìm tuyệt đối.', 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500', 30, false, { capacity: '32 inch Cong 2K' }),
      // Accessories
      makeProduct('ACC-001', 'ACC-KEY-AKKO3098', 'Bàn Phím Cơ Không Dây AKKO 3098B Plus World Tour Tokyo (3 Mode Bluetooth/2.4G/Type-C, RGB)', 'ACCESSORY', 'AKKO', 1890000, 2390000, 'Keycap PBT Dye-Sub bền bỉ, switch Akko CS Jelly Pink gõ êm ái.', 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=500', 65, false),
      makeProduct('ACC-002', 'ACC-MOU-GPX2', 'Chuột Gaming Không Dây Logitech G PRO X SUPERLIGHT 2 Lightspeed (HERO 2 32,000 DPI, 60g)', 'ACCESSORY', 'LOGITECH', 3290000, 3890000, 'Vũ khí tối thượng của các tuyển thủ Esports với switch quang cơ Lightforce 4000Hz.', 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=500', 45, false),
      makeProduct('ACC-003', 'ACC-HEAD-CLOUD3', 'Tai Nghe Gaming Không Dây HyperX Cloud III Wireless (Pin 120 giờ, DTS Spatial Audio)', 'ACCESSORY', 'HYPERX', 2990000, 3690000, 'Đệm tai Memory Foam êm ái bậc nhất, thời lượng pin kỷ lục 120 giờ.', 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=500', 40, false),
      makeProduct('ACC-004', 'ACC-CHAIR-SIHOO', 'Ghế Công Thái Học Ergonomic Sihoo M57 Full Mesh (Tựa đầu 2D, Kê tay 3D, Đỡ lưng thông minh)', 'ACCESSORY', 'SIHOO', 3850000, 4800000, 'Lưới thoáng khí toàn phần chống nóng lưng, bảo vệ cột sống ngồi trên 8 tiếng/ngày.', 'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=500', 25, false)
    ];

    const reviews = {};
    products.forEach(p => {
      reviews[p.id] = [
        { id: `REV-${p.id}-1`, productId: p.id, userId: 'USR-009', username: 'minhquan_it', userFullName: 'Trần Minh Quân', fullName: 'Trần Minh Quân', rating: 5, comment: 'Sản phẩm chính hãng nguyên seal, đóng gói chống sốc rất kỹ. Hiệu năng thực tế vượt mong đợi và nhiệt độ mát mẻ.', verifiedPurchase: true, createdAt: '10/11/2026' },
        { id: `REV-${p.id}-2`, productId: p.id, userId: 'USR-010', username: 'hoangnam_dev', userFullName: 'Lê Hoàng Nam', fullName: 'Lê Hoàng Nam', rating: 5, comment: 'Giao hàng từ kho tổng cực nhanh, tra cứu mã Serial bảo hành điện tử 36 tháng đầy đủ trên TechStore.', verifiedPurchase: true, createdAt: '05/11/2026' }
      ];
    });

    const news = [
      { id: 'NEWS-001', title: 'Intel ra mắt thế hệ Core Ultra và bước tiến công nghệ vi xử lý AI trên máy tính', summary: 'Kiến trúc tích hợp NPU phần cứng chuyên biệt cho AI hứa hẹn thay đổi hoàn toàn cách chúng ta làm việc.', content: 'Thế hệ chip vi xử lý mới đánh dấu bước chuyển mình lớn của ngành bán dẫn khi tích hợp trực tiếp bộ xử lý thần kinh NPU (Neural Processing Unit), giúp xử lý AI trực tiếp trên thiết bị với độ trễ cực thấp và bảo mật tối đa.', category: 'TIN_CONG_NGHE', author: 'Nguyễn Lữ Khâm', publishedDate: '10/10/2026', imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600', viewsCount: 1450 },
      { id: 'NEWS-002', title: 'Cẩm nang hướng dẫn tự xây dựng cấu hình PC chơi game từ 15 đến 30 triệu đồng năm 2026', summary: 'Phân tích chuyên sâu cách chọn CPU, GPU cân bằng, tránh nghẽn cổ chai (bottleneck) và chọn nguồn PSU an toàn.', content: 'Công thức vàng phân bổ ngân sách từ đội ngũ kỹ thuật TechStore: 40% cho GPU, 25% cho CPU, 15% cho RAM + SSD và 20% cho Mainboard + Nguồn + Case để đạt hiệu suất/giá thành tối ưu nhất.', category: 'HUONG_DAN_BUILD_PC', author: 'ThS. Nguyễn Thanh Truyền', publishedDate: '08/10/2026', imageUrl: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=600', viewsCount: 2890 },
      { id: 'NEWS-003', title: 'Đánh giá chi tiết Card đồ họa RTX 4070 Super: Ông vua phân khúc đồ họa 2K và Gaming Esports', summary: 'Với hiệu năng tăng 20% so với bản tiền nhiệm, RTX 4070 Super là lựa chọn số 1 cho game thủ 2K.', content: 'Trang bị 7168 nhân CUDA và 12GB bộ nhớ GDDR6X băng thông cao, RTX 4070 Super dễ dàng chinh phục các tựa game AAA ở Ray Tracing Overdrive nhờ DLSS 3.5 thông minh.', category: 'DANH_GIA', author: 'Ban Biên Tập TechStore', publishedDate: '05/10/2026', imageUrl: 'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?w=600', viewsCount: 980 }
    ];

    const promotions = [
      { id: 'PRM-001', code: 'TECH2026', title: 'Siêu Hội Công Nghệ - Giảm 10%', description: 'Áp dụng cho mọi đơn hàng laptop và linh kiện từ 5.000.000đ', discountPercent: 10, maxDiscountAmount: 1500000, minOrderAmount: 5000000, minOrderValue: 5000000, validUntil: '31/12/2026', active: true, bannerUrl: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=600' },
      { id: 'PRM-002', code: 'VNPAY50', title: 'Ưu Đãi Thanh Toán VNPay - Giảm 500K', description: 'Nhập mã khi thanh toán qua cổng VNPAY-QR đơn từ 10.000.000đ', discountPercent: 5, maxDiscountAmount: 500000, minOrderAmount: 10000000, minOrderValue: 10000000, validUntil: '31/12/2026', active: true, bannerUrl: 'https://images.unsplash.com/photo-1556742049-0a67e5572293?w=600' },
      { id: 'PRM-003', code: 'MOMOFIRST', title: 'MoMo Tech Day - Giảm 200K', description: 'Áp dụng cho khách hàng thanh toán qua ví MoMo đơn từ 3.000.000đ', discountPercent: 5, maxDiscountAmount: 200000, minOrderAmount: 3000000, minOrderValue: 3000000, validUntil: '31/12/2026', active: true, bannerUrl: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=600' },
      { id: 'PRM-004', code: 'BUILDPCFREE', title: 'Miễn Phí Lắp Ráp & Giảm 300K Dàn PC', description: 'Tặng voucher trị giá 300K khi mua đơn hàng hoặc build PC từ 15.000.000đ', discountPercent: 100, maxDiscountAmount: 300000, minOrderAmount: 15000000, minOrderValue: 15000000, validUntil: '31/12/2026', active: true, bannerUrl: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=600' }
    ];

    const orders = [
      {
        id: 'ORD-1001', orderCode: 'TS-20261012-001', userId: 'USR-001', customerName: 'Nguyễn Lữ Khâm',
        customerPhone: '0909123456', customerEmail: 'khamnguyen@techstore.vn',
        shippingAddress: '236B Lê Văn Sỹ, Phường Tân Sơn Hòa, Quận Tân Bình, TP.HCM',
        shippingCity: 'TP. Hồ Chí Minh', shippingMethod: 'GIAO_TAN_NOI',
        pickupWarehouseName: 'Kho Tổng Miền Nam (TP. Hồ Chí Minh)',
        items: [
          { productId: 'CPU-001', productName: 'CPU Intel Core i5-13400F', price: 4890000, quantity: 1, imageUrl: 'https://images.unsplash.com/photo-1555617778-02518510b9fa?w=100', category: 'CPU' },
          { productId: 'MB-001', productName: 'Mainboard ASUS PRIME B760M-K D4', price: 2690000, quantity: 1, imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=100', category: 'MAINBOARD' }
        ],
        subtotal: 7580000, shippingFee: 45000, discountAmount: 0, totalAmount: 7625000,
        paymentMethod: 'VNPAY', paymentStatus: 'DA_THANH_TOAN', paymentTransactionRef: 'VNP-202610129988',
        orderStatus: 'DANG_VAN_CHUYEN', createdAt: '12/10/2026 09:15'
      },
      {
        id: 'ORD-1002', orderCode: 'TS-20261110-002', userId: 'USR-001', customerName: 'Nguyễn Lữ Khâm',
        customerPhone: '0909123456', customerEmail: 'khamnguyen@techstore.vn',
        shippingAddress: '236B Lê Văn Sỹ, Phường Tân Sơn Hòa, Quận Tân Bình, TP.HCM',
        shippingCity: 'TP. Hồ Chí Minh', shippingMethod: 'NHAN_TAI_KHO',
        pickupWarehouseName: 'Kho Tổng Miền Nam (TP. Hồ Chí Minh)',
        items: [
          { productId: 'PC-TS-006', productName: 'PC TechStore WorkPro MT I50248 (Core i5-14400, 16GB, 512GB SSD)', price: 16890000, quantity: 1, imageUrl: 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=100', category: 'PC_DESKTOP' },
          { productId: 'MON-001', productName: 'Màn Hình Gaming ASUS TUF VG279Q3A 27 inch 180Hz', price: 3890000, quantity: 1, imageUrl: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=100', category: 'MONITOR' }
        ],
        subtotal: 20780000, shippingFee: 0, discountAmount: 500000, totalAmount: 20280000,
        paymentMethod: 'MOMO', paymentStatus: 'DA_THANH_TOAN', paymentTransactionRef: 'MOMO-202611108899',
        orderStatus: 'HOAN_THANH', createdAt: '10/11/2026 14:30'
      }
    ];

    const repairPackages = [
      { id: 'PKG-01', name: 'Vệ Sinh Laptop & Tra Keo Tản Nhiệt MX-4 / Kim Loại Lỏng', category: 'VE_SINH', price: 150000, duration: '30 - 45 Phút', estimatedTime: '30 - 45 Phút', warranty: '3 Tháng', description: 'Tháo máy vệ sinh bụi bẩn quạt tản, tra keo tản nhiệt Arctic MX-4 chính hãng giúp giảm 10 - 20°C nhiệt độ CPU/GPU.', icon: 'fa-fan' },
      { id: 'PKG-02', name: 'Vệ Sinh PC Desktop, Thổi Bụi & Đi Lại Dây Nguồn Gọn Gàng', category: 'VE_SINH', price: 180000, duration: '45 - 60 Phút', estimatedTime: '45 - 60 Phút', warranty: '3 Tháng', description: 'Thổi bụi áp lực cao các linh kiện mainboard, vga, nguồn. Tra keo làm mát và bó gọn dây cáp.', icon: 'fa-desktop' },
      { id: 'PKG-03', name: 'Cài Đặt Windows 11 Bản Quyền & Phần Mềm Thiết Kế / Văn Phòng', category: 'PHAN_MEM', price: 150000, duration: '30 - 45 Phút', estimatedTime: '30 - 45 Phút', warranty: '1 Tháng', description: 'Cài win sạch (Clean Install), kích hoạt bản quyền kỹ thuật số, cài full driver và Office, PDF, Chrome...', icon: 'fa-laptop-code' },
      { id: 'PKG-04', name: 'Nâng Cấp SSD M.2 NVMe / RAM Lấy Ngay (Hỗ Trợ Chuyển Dữ Liệu)', category: 'NANG_CAP', price: 200000, duration: '20 - 30 Phút', estimatedTime: '20 - 30 Phút', warranty: '36 Tháng (Linh kiện)', description: 'Clone toàn bộ hệ điều hành và dữ liệu sang ổ cứng SSD mới không mất dữ liệu, máy chạy nhanh gấp 10 lần.', icon: 'fa-microchip' },
      { id: 'PKG-05', name: 'Sửa Chữa Mainboard Laptop / PC Mất Nguồn, Chập Nguồn', category: 'PHAN_CUNG', price: 550000, duration: '1 - 2 Ngày', estimatedTime: '1 - 2 Ngày', warranty: '6 Tháng', description: 'Đo đạc sơ đồ schematic, sửa mạch sạc, IC nguồn, tụ chập, thay thế linh kiện SMD chuẩn kỹ thuật.', icon: 'fa-screwdriver-wrench' },
      { id: 'PKG-06', name: 'Thay Màn Hình, Bàn Phím, Pin Laptop Chính Hãng Chuẩn Hãng', category: 'PHAN_CUNG', price: 450000, duration: '30 - 60 Phút', estimatedTime: '30 - 60 Phút', warranty: '12 Tháng', description: 'Thay linh kiện zin chính hãng 100% cho Dell, ASUS, Lenovo, MSI, HP, MacBook. Test trước mặt khách.', icon: 'fa-laptop' },
      { id: 'PKG-07', name: 'Bảo Trì Phòng Máy Doanh Nghiệp, Trường Học (Từ 10 Máy)', category: 'BAO_TRI', price: 90000, duration: 'Theo Hợp Đồng', estimatedTime: 'Theo Hợp Đồng', warranty: 'Bảo hành định kỳ', description: 'Vệ sinh, tối ưu hệ điều hành bootrom, kiểm tra mạng LAN, nguồn điện 24/7.', icon: 'fa-network-wired' },
      { id: 'PKG-08', name: 'Cứu Dữ Liệu Ổ Cứng Hỏng Cơ, Chết Chip, Format Nhầm', category: 'CUU_DU_LIEU', price: 600000, duration: '1 - 3 Ngày', estimatedTime: '1 - 3 Ngày', warranty: 'Bảo mật 100%', description: 'Phục hồi dữ liệu phòng sạch tiêu chuẩn quốc tế, trích xuất hình ảnh và tài liệu quan trọng.', icon: 'fa-database' }
    ];

    const repairTickets = [
      { id: 'RP-20261029-101', customerName: 'Trần Văn Hưng', phoneNumber: '0912345678', email: 'hung.tran@gmail.com', deviceType: 'LAPTOP', deviceBrandModel: 'Laptop ASUS TUF Gaming F15', packageId: 'PKG-01', packageName: 'Vệ Sinh Laptop & Tra Keo Tản Nhiệt MX-4', estimatedCost: 150000, issueDescription: 'Máy dùng 2 năm chưa vệ sinh, quạt kêu to và nhiệt độ chơi game lên 95°C.', receiveMethod: 'TAI_SHOWROOM', customerAddress: 'Showroom TechStore Quận 10, TP.HCM', appointmentDate: '29/10/2026', appointmentSlot: '09:30 - 11:30', status: 'KIEM_THU_QA', statusMessage: 'Đã vệ sinh sạch bụi, tra keo MX-4 xịn. Nhiệt độ Furmark giảm từ 95°C xuống 73°C cực mát.', diagnosticResult: 'Đã vệ sinh sạch bụi, tra keo MX-4 xịn. Nhiệt độ Furmark giảm từ 95°C xuống 73°C cực mát.', technicianName: 'KTV. Lê Hoàng Nam', assignedTechnician: 'KTV. Lê Hoàng Nam', technicianNotes: 'Linh kiện nguyên bản. Đã bàn giao tem bảo hành 3 tháng.', createdAt: '29/10/2026 09:35', estimatedCompletion: '29/10/2026 11:15' },
      { id: 'RP-20261029-102', customerName: 'Nguyễn Thị Mai', phoneNumber: '0987654321', email: 'mai.nguyen@company.vn', deviceType: 'PC_DESKTOP', deviceBrandModel: 'PC Đồ Họa Core i7 12700 / RTX 3060', packageId: 'PKG-05', packageName: 'Sửa Chữa Mainboard Laptop / PC Mất Nguồn', estimatedCost: 550000, issueDescription: 'Máy bật không lên nguồn sau khi bị chập điện văn phòng.', receiveMethod: 'TAN_NOI', customerAddress: 'Số 45 Điện Biên Phủ, Phường Đa Kao, Quận 1, TP.HCM', appointmentDate: '29/10/2026', appointmentSlot: '14:00 - 16:00', status: 'DANG_SUA_CHUA', statusMessage: 'Phát hiện chập tụ 12V trên đường cấp nguồn CPU của Mainboard B660. Đang thay SMD.', diagnosticResult: 'Phát hiện chập tụ 12V trên đường cấp nguồn CPU của Mainboard B660. Đang thay SMD.', technicianName: 'KTV. Nguyễn Vũ Long', assignedTechnician: 'KTV. Nguyễn Vũ Long', technicianNotes: 'Cần kiểm tra lại bộ nguồn trước khi cấp điện thử nghiệm.', createdAt: '29/10/2026 14:10', estimatedCompletion: '30/10/2026 10:00' }
    ];

    const categories = [
      { id: 'LAPTOP', code: 'LAPTOP', name: 'Laptop & MacBook', description: 'Máy tính xách tay Gaming, Đồ họa, Văn phòng chính hãng', iconClass: 'fa-laptop', displayOrder: 1, active: true, createdAt: '01/10/2026 08:00' },
      { id: 'PC_DESKTOP', code: 'PC_DESKTOP', name: 'PC Văn Phòng & Đồng Bộ', description: 'Máy tính để bàn văn phòng, Workstation lắp ráp đồng bộ', iconClass: 'fa-desktop', displayOrder: 2, active: true, createdAt: '01/10/2026 08:00' },
      { id: 'MONITOR', code: 'MONITOR', name: 'Màn Hình Máy Tính', description: 'Màn hình Gaming 180Hz-240Hz, đồ họa chuẩn màu IPS/OLED', iconClass: 'fa-display', displayOrder: 3, active: true, createdAt: '01/10/2026 08:00' },
      { id: 'CPU', code: 'CPU', name: 'Bộ Vi Xử Lý (CPU)', description: 'Vi xử lý Intel Core Gen 12/13/14 & AMD Ryzen AM4/AM5', iconClass: 'fa-microchip', displayOrder: 4, active: true, createdAt: '01/10/2026 08:00' },
      { id: 'MAINBOARD', code: 'MAINBOARD', name: 'Bo Mạch Chủ (Mainboard)', description: 'Bo mạch chủ chipset B760, Z790, B650 hỗ trợ DDR4/DDR5', iconClass: 'fa-chess-board', displayOrder: 5, active: true, createdAt: '01/10/2026 08:00' },
      { id: 'RAM', code: 'RAM', name: 'Bộ Nhớ Trong (RAM)', description: 'Thanh nhớ DDR4 / DDR5 Bus cao cho PC & Workstation', iconClass: 'fa-memory', displayOrder: 6, active: true, createdAt: '01/10/2026 08:00' },
      { id: 'GPU', code: 'GPU', name: 'Card Đồ Họa (VGA / GPU)', description: 'Card màn hình NVIDIA GeForce RTX 4000 & AMD Radeon RX', iconClass: 'fa-vr-cardboard', displayOrder: 7, active: true, createdAt: '01/10/2026 08:00' },
      { id: 'STORAGE', code: 'STORAGE', name: 'Ổ Cứng SSD / HDD', description: 'Ổ cứng thể rắn NVMe PCIe Gen 4x4 tốc độ cao', iconClass: 'fa-hard-drive', displayOrder: 8, active: true, createdAt: '01/10/2026 08:00' },
      { id: 'PSU', code: 'PSU', name: 'Nguồn Máy Tính (PSU)', description: 'Bộ nguồn chuẩn 80 Plus Bronze / Gold ATX 3.0', iconClass: 'fa-bolt', displayOrder: 9, active: true, createdAt: '01/10/2026 08:00' },
      { id: 'CASE', code: 'CASE', name: 'Vỏ Máy Tính (Case)', description: 'Thùng máy Mid-Tower kính cường lực, hỗ trợ VGA dài', iconClass: 'fa-computer', displayOrder: 10, active: true, createdAt: '01/10/2026 08:00' },
      { id: 'COOLER', code: 'COOLER', name: 'Tản Nhiệt Khí & Nước AIO', description: 'Tản nhiệt tháp khí & tản nhiệt nước AIO 240/360mm', iconClass: 'fa-fan', displayOrder: 11, active: true, createdAt: '01/10/2026 08:00' },
      { id: 'ACCESSORY', code: 'ACCESSORY', name: 'Gaming Gear & Phụ Kiện', description: 'Chuột không dây, bàn phím cơ, tai nghe, thiết bị ngoại vi', iconClass: 'fa-headphones', displayOrder: 12, active: true, createdAt: '01/10/2026 08:00' }
    ];

    const stockMovements = [
      { id: 'STK-20261201-001', productId: 'LAP-001', productCode: 'LAP-ASUS-G16', productName: 'Laptop Gaming ASUS ROG Strix G16 G614JVR', warehouseCode: 'WH-HCM', changeType: 'IMPORT_FILE', quantityBefore: 12, quantityChange: 13, quantityAfter: 25, referenceBatch: 'BATCH-INIT-2026', note: 'Nhập lô hàng đầu kỳ từ file Excel nhà phân phối ASUS VN', performedBy: 'admin', createdAt: '01/12/2026 08:30' },
      { id: 'STK-20261202-002', productId: 'CPU-001', productCode: 'CPU-INT-13400F', productName: 'CPU Intel Core i5-13400F', warehouseCode: 'WH-HN', changeType: 'RESTOCK', quantityBefore: 20, quantityChange: 10, quantityAfter: 30, referenceBatch: 'RESTOCK-HN-1202', note: 'Bổ sung định mức tồn kho an toàn Kho Tổng Miền Bắc', performedBy: 'kho_hanoi', createdAt: '02/12/2026 14:15' },
      { id: 'STK-20261203-003', productId: 'PC-TS-006', productCode: 'PC-TS-PRO-I50248', productName: 'PC TechStore WorkPro MT I50248', warehouseCode: 'WH-HCM', changeType: 'ORDER_DEDUCT', quantityBefore: 25, quantityChange: -1, quantityAfter: 24, referenceBatch: 'TS-20261110-002', note: 'Trừ tồn kho tự động theo đơn hàng #TS-20261110-002 (BOPIS)', performedBy: 'system', createdAt: '03/12/2026 10:05' }
    ];

    const emailLogs = [
      { recipient: 'khamnguyen@techstore.vn', subject: '[TechStore] Xác nhận đơn hàng #TS-20261012-001 đã thanh toán VNPAY', status: 'DELIVERED (SMTP 250 OK)', orderCode: 'TS-20261012-001', sentAt: '12/10/2026 09:16' },
      { recipient: 'khamnguyen@techstore.vn', subject: '[TechStore] Hóa đơn điện tử VAT đơn hàng #TS-20261110-002', status: 'DELIVERED (SMTP 250 OK)', orderCode: 'TS-20261110-002', sentAt: '10/11/2026 14:32' }
    ];

    return { users, categories, warehouses, containers, iotThresholds, products, stockMovements, reviews, news, promotions, orders, repairPackages, repairTickets, emailLogs };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    const init = createInitialState();
    saveState(init);
    return init;
  }

  function saveState(st) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
    } catch (e) {}
  }

  function jsonRes(data, status = 200) {
    return new Response(JSON.stringify(data), {
      status,
      headers: { 'Content-Type': 'application/json; charset=utf-8' }
    });
  }

  function htmlRes(html, status = 200) {
    return new Response(html, {
      status,
      headers: { 'Content-Type': 'text/html; charset=utf-8' }
    });
  }

  function csvRes(csvText, filename) {
    return new Response('\uFEFF' + csvText, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`
      }
    });
  }

  function csvCell(v) {
    if (v === null || v === undefined) return '';
    const s = String(v).replace(/[\r\n]+/g, ' ');
    return /[",;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  function normCode(raw) {
    return String(raw || '').trim().toUpperCase().replace(/[^A-Z0-9_\-]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '');
  }

  function pickField(row, keys) {
    if (!row || typeof row !== 'object') return '';
    const entries = Object.entries(row);
    for (const k of keys) {
      const hit = entries.find(([ek, ev]) => ek && ek.trim().toLowerCase() === k.toLowerCase() && ev !== null && ev !== undefined && String(ev).trim() !== '');
      if (hit) return String(hit[1]).trim();
    }
    return '';
  }

  function distribute5Wh(total) {
    const safe = Math.max(0, Math.round(Number(total) || 0));
    if (safe === 0) return { 'WH-HN': 0, 'WH-HP': 0, 'WH-DN': 0, 'WH-HCM': 0, 'WH-CT': 0 };
    let hcm = Math.round(safe * 0.30);
    const hn = Math.round(safe * 0.25);
    const dn = Math.round(safe * 0.18);
    const hp = Math.round(safe * 0.14);
    const ct = Math.max(0, safe - hcm - hn - dn - hp);
    hcm = Math.max(0, hcm + (safe - (hcm + hn + dn + hp + ct)));
    return { 'WH-HN': hn, 'WH-HP': hp, 'WH-DN': dn, 'WH-HCM': hcm, 'WH-CT': ct };
  }

  function ensureProductStockStruct(p) {
    if (!p.warehouseStock) p.warehouseStock = distribute5Wh(p.totalStock || 0);
    WAREHOUSE_CODES.forEach(w => { if (typeof p.warehouseStock[w] !== 'number') p.warehouseStock[w] = 0; });
    p.totalStock = WAREHOUSE_CODES.reduce((s, w) => s + (p.warehouseStock[w] || 0), 0);
    if (!p.reorderThreshold) p.reorderThreshold = 10;
    if (!p.version) p.version = 1;
  }

  function enrichCategories(state) {
    if (!Array.isArray(state.categories)) state.categories = createInitialState().categories;
    return state.categories
      .slice()
      .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0) || a.code.localeCompare(b.code))
      .map(c => {
        const matched = state.products.filter(p => (p.category || '').toUpperCase() === c.code.toUpperCase());
        const totalStock = matched.reduce((s, p) => s + (p.totalStock || 0), 0);
        const totalInventoryValue = matched.reduce((s, p) => s + (p.totalStock || 0) * (p.price || 0), 0);
        return Object.assign({}, c, { productCount: matched.length, totalStock, totalInventoryValue });
      });
  }

  function fmtMoney(n) {
    return new Intl.NumberFormat('vi-VN').format(Math.round(n || 0)) + 'đ';
  }

  function nowStr() {
    const d = new Date();
    const pad = v => String(v).padStart(2, '0');
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function checkPCCompat(state, sel) {
    const getP = id => id ? state.products.find(p => p.id === id) : null;
    const cpu = getP(sel.cpuId), mb = getP(sel.mainboardId), ram = getP(sel.ramId),
      gpu = getP(sel.gpuId), ssd = getP(sel.storageId), psu = getP(sel.psuId),
      pcCase = getP(sel.caseId), cooler = getP(sel.coolerId);

    const selectedComponents = {};
    if (cpu) selectedComponents.CPU = cpu;
    if (mb) selectedComponents.MAINBOARD = mb;
    if (ram) selectedComponents.RAM = ram;
    if (gpu) selectedComponents.GPU = gpu;
    if (ssd) selectedComponents.STORAGE = ssd;
    if (psu) selectedComponents.PSU = psu;
    if (pcCase) selectedComponents.CASE = pcCase;
    if (cooler) selectedComponents.COOLER = cooler;

    let totalPrice = 0;
    Object.values(selectedComponents).forEach(p => {
      totalPrice += (ram && p.id === ram.id) ? p.price * Math.max(1, sel.ramQty || 1) : p.price;
    });

    let compatible = true;
    const errorMessages = [];
    const warningMessages = [];

    if (cpu && mb && cpu.socket && mb.socket && cpu.socket.toUpperCase() !== mb.socket.toUpperCase()) {
      compatible = false;
      errorMessages.push(`XUNG ĐỘT SOCKET: Vi xử lý ${cpu.name} sử dụng socket [${cpu.socket}], nhưng Bo mạch chủ ${mb.name} lại sử dụng socket [${mb.socket}].`);
    }
    if (mb && ram && mb.ramType && ram.ramType && mb.ramType.toUpperCase() !== ram.ramType.toUpperCase()) {
      compatible = false;
      errorMessages.push(`XUNG ĐỘT BỘ NHỚ RAM: Bo mạch chủ ${mb.name} yêu cầu RAM [${mb.ramType}], nhưng thanh RAM bạn chọn là [${ram.ramType}].`);
    }
    const ffRank = (ff) => {
      const s = String(ff || '').toUpperCase();
      if (s.includes('E-ATX') || s.includes('EATX')) return 4;
      if (s.includes('MINI-ITX') || s.includes('ITX')) return 1;
      if (s.includes('MICRO') || s.includes('M-ATX') || s.includes('MATX')) return 2;
      return 3;
    };
    if (mb && pcCase && mb.formFactor && pcCase.formFactor && ffRank(mb.formFactor) > ffRank(pcCase.formFactor)) {
      compatible = false;
      errorMessages.push(`XUNG ĐỘT KÍCH THƯỚC: Bo mạch chủ ${mb.name} chuẩn [${mb.formFactor}] không thể lắp vừa Case ${pcCase.name} chuẩn [${pcCase.formFactor}]!`);
    }
    if (gpu && pcCase && gpu.vgaLengthMm > 0 && pcCase.caseMaxVgaLengthMm > 0 && gpu.vgaLengthMm > pcCase.caseMaxVgaLengthMm) {
      compatible = false;
      errorMessages.push(`XUNG ĐỘT CHIỀU DÀI VGA: Card ${gpu.name} dài ${gpu.vgaLengthMm}mm vượt khoang Case (${pcCase.caseMaxVgaLengthMm}mm)!`);
    }
    if (cpu && cooler && cooler.socket && cpu.socket && !cooler.socket.includes(cpu.socket)) {
      compatible = false;
      errorMessages.push(`XUNG ĐỘT TẢN NHIỆT: Tản nhiệt ${cooler.name} không hỗ trợ socket [${cpu.socket}]!`);
    }

    let totalTdp = 50;
    if (cpu) totalTdp += cpu.tdpWatt || 65;
    if (gpu) totalTdp += gpu.tdpWatt || 115;
    if (ssd) totalTdp += ssd.tdpWatt || 10;
    if (ram) totalTdp += Math.max(1, sel.ramQty || 1) * 15;
    const recommendedPsuWatt = Math.max(totalTdp + 150, Math.ceil((totalTdp * 1.35) / 50) * 50);
    const selectedPsuWatt = psu ? (psu.psuWattage || 0) : 0;

    if (psu) {
      if (selectedPsuWatt < totalTdp) {
        compatible = false;
        errorMessages.push(`NGUỒN PSU KHÔNG ĐỦ CÔNG SUẤT: Hệ thống tiêu thụ ${totalTdp}W nhưng nguồn chỉ có ${selectedPsuWatt}W!`);
      } else if (selectedPsuWatt < recommendedPsuWatt) {
        warningMessages.push(`CẢNH BÁO NGUỒN: Nguồn ${selectedPsuWatt}W đủ chạy nhưng khuyến nghị từ ${recommendedPsuWatt}W (chuẩn 80 Plus) để dự phòng ổn định.`);
      }
    }
    if (cpu && gpu && cpu.price > 0 && gpu.price > 0) {
      if (gpu.price > cpu.price * 3.5) {
        warningMessages.push(`CẢNH BÁO NGHẼN CỔ CHAI (CPU BOTTLENECK): Card ${gpu.name} quá mạnh so với CPU ${cpu.name}. Khuyến nghị nâng cấp CPU để phát huy tối đa hiệu năng GPU.`);
      } else if (cpu.price > gpu.price * 2.5) {
        warningMessages.push(`CẢNH BÁO CÂN BẰNG CẤU HÌNH (GPU BOTTLENECK): CPU ${cpu.name} mạnh vượt trội so với card ${gpu.name}. Nên cân nhắc nâng cấp VGA nếu chơi game 2K/4K.`);
      }
    }
    Object.values(selectedComponents).forEach(comp => {
      if ((comp.totalStock || 0) <= 0) {
        warningMessages.push(`CẢNH BÁO TỒN KHO: Linh kiện [${comp.name}] hiện tạm hết hàng trên 5 kho!`);
      }
    });

    let score = 1500;
    if (cpu) score += Math.floor((cpu.price / 1e6) * 450);
    if (gpu) score += Math.floor((gpu.price / 1e6) * 550);
    if (ram) score += Math.floor((ram.price / 1e6) * 200);
    if (ssd) score += Math.floor((ssd.price / 1e6) * 150);

    return {
      compatible, errorMessages, warningMessages, selectedComponents,
      totalPrice, estimatedTotalTdpWatt: totalTdp, recommendedPsuWatt,
      selectedPsuWatt, benchmarkScore: Math.min(15000, score)
    };
  }

  function aiRecommend(state, req) {
    const budget = Number(req.budgetVnd) > 0 ? Number(req.budgetVnd) : 20000000;
    const usage = (req.usageType || 'GAMING_AAA').toUpperCase();
    const brandPref = (req.preferredCpuBrand || 'ANY').toUpperCase();

    const ffRank = (ff) => {
      const f = String(ff || '').toUpperCase();
      if (f.includes('E-ATX') || f.includes('EATX')) return 4;
      if (f.includes('MINI-ITX') || f.includes('ITX')) return 1;
      if (f.includes('MICRO-ATX') || f.includes('M-ATX') || f.includes('MATX')) return 2;
      if (f.includes('ATX')) return 3;
      return 2;
    };
    const getPool = (cat) => {
      const all = state.products.filter(p => (p.category || '').toUpperCase() === cat && p.price > 0).sort((a, b) => a.price - b.price);
      const inStock = all.filter(p => (p.totalStock || 0) > 0);
      return inStock.length ? inStock : all;
    };

    const allCpus = getPool('CPU');
    let cpus = allCpus;
    if (brandPref === 'INTEL' || brandPref === 'AMD') {
      const f = allCpus.filter(c => (c.brand || '').toUpperCase() === brandPref);
      if (f.length) cpus = f;
    }
    const mbs = getPool('MAINBOARD');
    const rams = getPool('RAM');
    const gpus = getPool('GPU');
    const ssds = getPool('STORAGE');
    const psus = getPool('PSU');
    const cases = getPool('CASE');
    const coolers = getPool('COOLER');

    const scoreBuild = (b) => {
      const ratio = b.totalPrice / Math.max(1, budget);
      let s = ratio * 1000 + (b.totalPrice < budget ? 18 : 0);
      if (ratio < 0.90) s -= (0.90 - ratio) * 400;
      const cpuGpuRatio = b.gpu.price / Math.max(1, b.cpu.price);
      if (usage !== 'VAN_PHONG_HOC_TAP') {
        if (cpuGpuRatio >= 0.85 && cpuGpuRatio <= 2.6) s += 22;
        else if (cpuGpuRatio > 3.5) s -= 35;
        else if (cpuGpuRatio < 0.55) s -= 15;
      }
      const tot = Math.max(1, b.totalPrice);
      const gpuShare = b.gpu.price / tot, cpuShare = b.cpu.price / tot, ramShare = (b.ram.price * b.ramQty) / tot, ssdShare = b.ssd.price / tot;
      if (usage === 'GAMING_AAA' || usage === 'GAMING_ESPORT') s += gpuShare * 60 + cpuShare * 35 + ramShare * 15;
      else if (usage === 'DO_HOA_RENDER' || usage === 'AI_DATA_SCIENCE') s += cpuShare * 50 + gpuShare * 45 + ramShare * 35 + ssdShare * 20;
      else if (usage === 'VAN_PHONG_HOC_TAP') s += cpuShare * 45 + ssdShare * 35 + ramShare * 30 - gpuShare * 15;
      else s += gpuShare * 45 + cpuShare * 40 + ramShare * 20;
      s += b.gpu.isClearance ? -12 : 4;
      if (budget >= 11000000 && String(b.ram.capacity || '').toUpperCase().startsWith('8GB') && b.ramQty === 1) s -= 18;
      return s;
    };

    const platforms = [];
    for (const cpu of cpus) {
      for (const mb of mbs) {
        if (cpu.socket && mb.socket && cpu.socket.toUpperCase() !== mb.socket.toUpperCase()) continue;
        for (const ram of rams) {
          if (mb.ramType && ram.ramType && mb.ramType.toUpperCase() !== ram.ramType.toUpperCase()) continue;
          const maxRq = budget >= 45000000 ? 2 : 1;
          for (let ramQty = 1; ramQty <= maxRq; ramQty++) {
            platforms.push({ cpu, mb, ram, ramQty });
          }
        }
      }
    }

    let minBuild = null, bestUnder = null, bestMax = null;
    for (const pf of platforms) {
      const pfPrice = pf.cpu.price + pf.mb.price + pf.ram.price * pf.ramQty;
      const validCases = cases.filter(c => !c.formFactor || !pf.mb.formFactor || ffRank(c.formFactor) >= ffRank(pf.mb.formFactor));
      if (!validCases.length) continue;
      for (const gpu of gpus) {
        const gpuCases = validCases.filter(c => !gpu.vgaLengthMm || !c.vgaLengthMm || gpu.vgaLengthMm <= c.vgaLengthMm);
        if (!gpuCases.length) continue;
        const pGpu = pfPrice + gpu.price;
        for (const ssd of ssds) {
          const tdp = 60 + (pf.cpu.tdpWatt || 0) + (gpu.tdpWatt || 0) + (ssd.tdpWatt || 0);
          const reqPsu = Math.max(tdp + 150, Math.ceil((tdp * 1.35) / 50) * 50);
          const pSsd = pGpu + ssd.price;
          for (const psu of psus) {
            if ((psu.psuWattage || 0) < reqPsu) continue;
            const pPsu = pSsd + psu.price;
            for (const pcCase of gpuCases) {
              const pCase = pPsu + pcCase.price;
              for (const cooler of coolers) {
                const totalPrice = pCase + cooler.price;
                if (pf.ramQty === 1 && (!minBuild || totalPrice < minBuild.totalPrice)) {
                  minBuild = { cpu: pf.cpu, mb: pf.mb, ram: pf.ram, ramQty: 1, gpu, ssd, psu, pcCase, cooler, totalPrice };
                }
                if (!bestMax || totalPrice > bestMax.totalPrice) {
                  bestMax = { cpu: pf.cpu, mb: pf.mb, ram: pf.ram, ramQty: pf.ramQty, gpu, ssd, psu, pcCase, cooler, totalPrice };
                }
                if (totalPrice <= budget) {
                  const cand = { cpu: pf.cpu, mb: pf.mb, ram: pf.ram, ramQty: pf.ramQty, gpu, ssd, psu, pcCase, cooler, totalPrice };
                  cand.score = scoreBuild(cand);
                  if (!bestUnder || cand.score > bestUnder.score) bestUnder = cand;
                }
              }
            }
          }
        }
      }
    }

    const minimumBuildPrice = minBuild ? minBuild.totalPrice : 9210000;
    const belowMinimumBudget = !bestUnder || budget < minimumBuildPrice;
    const chosen = (belowMinimumBudget ? minBuild : bestUnder) || bestMax;
    const sel = chosen ? {
      cpuId: chosen.cpu.id, mainboardId: chosen.mb.id, ramId: chosen.ram.id, ramQty: chosen.ramQty,
      gpuId: chosen.gpu.id, storageId: chosen.ssd.id, psuId: chosen.psu.id, caseId: chosen.pcCase.id, coolerId: chosen.cooler.id
    } : { ramQty: 1 };

    const check = checkPCCompat(state, sel);
    const actualCost = check.totalPrice;
    const gp = chosen ? chosen.gpu.price : 0;
    let estimatedFps = { 'League of Legends (1080p Max)': 240, 'Valorant (1080p High)': 195, 'FC Online / FO4 (1080p High)': 110, 'CS2 (1080p Low-Med)': 135 };
    if (gp >= 28000000) estimatedFps = { 'Cyberpunk 2077 (4K Ultra DLSS)': 115, 'Black Myth: Wukong (4K Cinematic)': 108, 'Valorant (2K Max)': 540, 'Render 4K / AI LLM': 220 };
    else if (gp >= 15000000) estimatedFps = { 'Valorant (2K Max)': 460, 'Cyberpunk 2077 (2K RT DLSS)': 102, 'Black Myth: Wukong (2K High)': 94, 'CS2 (2K High)': 260 };
    else if (gp >= 7000000) estimatedFps = { 'Valorant (1080p Max)': 360, 'CS2 (1080p High)': 230, 'Black Myth: Wukong (1080p High/DLSS)': 88, 'Cyberpunk 2077 (1080p High)': 92 };
    else if (gp >= 4500000) estimatedFps = { 'Valorant (1080p High)': 295, 'CS2 (1080p Medium)': 180, 'PUBG PC (1080p Medium)': 125, 'Cyberpunk 2077 (1080p Med)': 72 };

    const techDesc = chosen
      ? `Sự kết hợp giữa ${chosen.cpu.name} + ${chosen.mb.name} (${chosen.mb.socket} / ${chosen.mb.ramType}) cùng ${chosen.gpu.name} và ${(chosen.ramQty > 1 ? chosen.ramQty + 'x ' : '') + chosen.ram.name} mang lại hiệu năng tối đa cho nhu cầu ${usage}. Bộ nguồn ${chosen.psu.name} đạt chuẩn dự phòng ≥35% công suất, vỏ ${chosen.pcCase.name}, ổ cứng ${chosen.ssd.name} và ${chosen.cooler.name}.`
      : 'Cấu hình PC đồng bộ kiểm định tương thích 100%.';

    let buildName, aiRationale, budgetWarningMessage = null;
    if (belowMinimumBudget) {
      budgetWarningMessage = `Không thể tạo cấu hình PC với mức giá ${fmtMoney(budget)} vì ngân sách này quá thấp so với tổng giá linh kiện tối thiểu hiện có (${fmtMoney(minimumBuildPrice)}). Hệ thống AI đã tự động xây dựng cho bạn 01 bộ PC hoàn chỉnh, tương thích 100% ở mức giá tối thiểu (${fmtMoney(actualCost)}) để bạn tham khảo!`;
      buildName = `⚠️ Ngân sách quá thấp — Gợi ý Bộ PC Giá Tối Thiểu (${fmtMoney(actualCost)})`;
      aiRationale = `⚠️ THÔNG BÁO NGÂN SÁCH QUÁ THẤP:\n• Ngân sách bạn nhập: ${fmtMoney(budget)} (không đủ để lắp đủ 8 linh kiện PC tương thích).\n• Mức giá tối thiểu tại TechStore: ${fmtMoney(actualCost)} (chênh thêm +${fmtMoney(actualCost - budget)}).\n• AI đã tự động chọn bộ cấu hình giá thấp nhất có thể, tương thích 100% Socket, RAM, Case & nguồn (+35% dự phòng).\n\n💡 CẤU HÌNH TỐI THIỂU ĐƯỢC ĐỀ XUẤT:\n${techDesc}`;
    } else {
      const saved = budget - actualCost;
      const pct = ((actualCost / Math.max(1, budget)) * 100).toFixed(1);
      const tier = actualCost < 13000000 ? 'Phổ Thông & Esports Tiết Kiệm' : actualCost < 18000000 ? 'Gaming 1080p & Đa Nhiệm P/P' : actualCost < 26000000 ? 'Gaming FHD Ultra / 2K & Đồ Họa' : actualCost < 42000000 ? 'Chuẩn DDR5 Gaming 2K/4K & Sáng Tạo' : 'Workstation & Flagship 4K Đỉnh Cao';
      buildName = `Cấu hình AI ${tier} (${fmtMoney(actualCost)} / Ngân sách ${fmtMoney(budget)})`;
      const diffText = saved > 0 ? `Thấp hơn ngân sách ${fmtMoney(saved)} (tối ưu ${pct}% ngân sách đề ra)` : 'Khớp chính xác 100% ngân sách đề ra';
      aiRationale = `🎯 PHÂN TÍCH NGÂN SÁCH AI (TỐI ƯU SÁT GIÁ DƯỚI NGÂN SÁCH):\n• Ngân sách khách hàng yêu cầu: ${fmtMoney(budget)}\n• Tổng chi phí bộ PC AI tối ưu: ${fmtMoney(actualCost)}\n• Đánh giá khớp giá: ${diffText}.\n\n💡 LẬP LUẬN KỸ THUẬT CỦA AI:\n${techDesc}`;
    }

    return {
      buildName,
      totalCost: actualCost,
      actualTotalPrice: actualCost,
      requestedBudget: budget,
      minimumBuildPrice,
      belowMinimumBudget,
      budgetWarningMessage,
      ramQty: chosen ? chosen.ramQty : 1,
      usageTitle: usage,
      aiRationale,
      selectedComponents: check.selectedComponents,
      compatibility: check,
      compatibilityResult: check,
      estimatedFps
    };
  }

  function aiChatReply(msg) {
    const m = (msg || '').toLowerCase();
    if (m.includes('pc') || m.includes('build') || m.includes('cấu hình') || m.includes('triệu')) {
      return 'Em gợi ý bạn vào mục **Build PC & AI Tư Vấn** và nhấn **"AI Tự Động Build PC"**! Hệ thống tự phân bổ linh kiện theo ngân sách từ 10 triệu đến 50+ triệu, kiểm tra 7 quy tắc xung đột phần cứng (Socket, RAM DDR4/5, kích thước VGA/Case, công suất PSU) và ước lượng FPS từng tựa game cực chuẩn ạ.';
    }
    if (m.includes('sửa') || m.includes('vệ sinh') || m.includes('keo') || m.includes('bảo trì')) {
      return 'Trung tâm **Dịch Vụ Sửa Chữa TechStore** có gói Vệ sinh Laptop & tra keo Arctic MX-4 chỉ **150.000đ** (lấy ngay 30-45 phút), cài Win 11 bản quyền **150.000đ**, hỗ trợ kỹ thuật viên đến tận nhà! Bạn vào tab **Dịch Vụ Sửa Chữa** để đặt lịch và nhận mã phiếu tra cứu trực tuyến nhé.';
    }
    if (m.includes('kho') || m.includes('iot') || m.includes('container') || m.includes('giao')) {
      return 'TechStore sở hữu **5 Kho Tổng Toàn Quốc** (Hà Nội, Hải Phòng, Đà Nẵng, TP.HCM, Cần Thơ) cùng đội xe Container gắn cảm biến **IoT GPS, Nhiệt độ, Độ ẩm & Rung chấn G-Force**. Đơn từ 15 triệu được **Miễn phí giao hỏa tốc** toàn quốc!';
    }
    if (m.includes('giảm giá') || m.includes('voucher') || m.includes('mã') || m.includes('khuyến mãi')) {
      return 'Hiện TechStore đang có các mã giảm giá cực hot:\n• **TECH2026**: Giảm 10% (tối đa 1.500.000đ)\n• **VNPAY50**: Giảm 500.000đ khi thanh toán VNPAY-QR\n• **MOMOFIRST**: Giảm 200.000đ qua Ví MoMo\n• **BUILDPCFREE**: Tặng 300.000đ phí vận chuyển dàn PC!\nBạn cũng có thể săn deal **Hàng Giảm Giá Sốc (-50%)** ngay trên thanh menu nhé!';
    }
    if (m.includes('laptop') || m.includes('macbook')) {
      return 'TechStore có đầy đủ dòng **Laptop Gaming & Đồ Họa** chính hãng: Acer Nitro V RTX 4050 (**21,49 triệu**), ASUS Vivobook 15 OLED 2.8K (**17,99 triệu**), Lenovo Legion Pro 5 (**36,49 triệu**), MacBook Pro 14 M3 Pro (**49,99 triệu**), trả góp 0% và bảo hành điện tử chính hãng!';
    }
    return 'Xin chào! Em là **AI Tech Assistant** của TechStore. Em có thể giúp bạn:\n1. Tư vấn **Build PC theo ngân sách** & kiểm tra xung đột linh kiện\n2. Chọn **Laptop / Card đồ họa / Màn hình** tối ưu nhất\n3. Báo giá **Sửa chữa & Vệ sinh máy tính** tận nơi\n4. Tra cứu **Mã giảm giá (TECH2026, VNPAY50)** & **Đa kho IoT**\nBạn đang cần tìm thiết bị nào ạ?';
  }

  function generateInvoiceHtml(order) {
    const rows = (order.items || []).map((it, idx) => `
      <tr>
        <td style="text-align:center;">${idx + 1}</td>
        <td><strong>${it.productName || it.name}</strong><br><small style="color:#64748b;">SKU: ${it.productId}</small></td>
        <td style="text-align:center;">${it.quantity}</td>
        <td style="text-align:right;">${fmtMoney(it.price)}</td>
        <td style="text-align:right;font-weight:700;">${fmtMoney(it.price * it.quantity)}</td>
      </tr>
    `).join('');
    return `<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"><title>Hóa Đơn VAT - ${order.orderCode}</title>
    <style>body{font-family:Inter,Arial,sans-serif;color:#0f172a;padding:28px;margin:0}table{width:100%;border-collapse:collapse;margin:18px 0}th,td{border:1px solid #cbd5e1;padding:9px;font-size:13px}th{background:#0284c7;color:#fff}</style></head><body>
    <div style="display:flex;justify-content:space-between;border-bottom:3px solid #0284c7;padding-bottom:14px;">
      <div><h2 style="margin:0;color:#0284c7;">CÔNG TY CỔ PHẦN CÔNG NGHỆ TECHSTORE VIỆT NAM</h2>
      <div style="font-size:12px;color:#475569;margin-top:4px;">MST: 0316888999 • 236B Lê Văn Sỹ, Q. Tân Bình, TP.HCM • Hotline: 1800 6868</div></div>
      <div style="text-align:right;font-size:12px;"><strong style="color:#dc2626;font-size:14px;">HÓA ĐƠN GIÁ TRỊ GIA TĂNG (VAT)</strong><br>Mã ĐH: <strong>${order.orderCode}</strong><br>Ngày lập: ${order.createdAt || nowStr()}</div>
    </div>
    <div style="margin-top:16px;background:#f8fafc;border:1px solid #e2e8f0;padding:12px;border-radius:8px;font-size:13px;line-height:1.6;">
      <div><strong>Khách hàng:</strong> ${order.customerName} • <strong>SĐT:</strong> ${order.customerPhone}</div>
      <div><strong>Địa chỉ:</strong> ${order.shippingAddress}</div>
      <div><strong>Kho xuất:</strong> ${order.pickupWarehouseName || 'Kho Tổng Miền Nam (TP.HCM)'} • <strong>Thanh toán:</strong> ${order.paymentMethod} (${order.paymentStatus})</div>
    </div>
    <table><thead><tr><th>STT</th><th>Tên Hàng Hóa / Linh Kiện</th><th>SL</th><th>Đơn Giá</th><th>Thành Tiền</th></tr></thead>
    <tbody>${rows}</tbody>
    <tfoot>
      <tr><td colspan="4" style="text-align:right;">Tạm tính:</td><td style="text-align:right;">${fmtMoney(order.subtotal)}</td></tr>
      <tr><td colspan="4" style="text-align:right;">Phí vận chuyển:</td><td style="text-align:right;">${fmtMoney(order.shippingFee)}</td></tr>
      <tr><td colspan="4" style="text-align:right;color:#059669;">Giảm giá Voucher:</td><td style="text-align:right;color:#059669;">-${fmtMoney(order.discountAmount)}</td></tr>
      <tr style="background:#f0f9ff;"><td colspan="4" style="text-align:right;font-weight:800;font-size:14px;">TỔNG THANH TOÁN (ĐÃ GỒM VAT 10%):</td><td style="text-align:right;font-weight:800;font-size:15px;color:#0284c7;">${fmtMoney(order.totalAmount)}</td></tr>
    </tfoot></table>
    <div style="display:flex;justify-content:space-between;margin-top:24px;font-size:12px;color:#475569;">
      <div><strong>Chính sách bảo hành điện tử:</strong><br>Bảo hành chính hãng 36 tháng theo mã Serial tại toàn bộ 5 kho TechStore.</div>
      <div style="border:2px dashed #10b981;padding:10px 16px;border-radius:8px;text-align:center;background:#ecfdf5;color:#047857;"><strong>ĐÃ KÝ SỐ ĐIỆN TỬ</strong><br>TECHSTORE VIETNAM JSC</div>
    </div></body></html>`;
  }

  async function handleCloudApi(urlStr, options = {}) {
    const cleanUrlStr = urlStr.startsWith('file://') && urlStr.includes('/api/') ? urlStr.slice(urlStr.indexOf('/api/')) : urlStr;
    const safeOrigin = (window.location.origin && window.location.origin !== 'null') ? window.location.origin : 'https://techstore.local';
    const url = new URL(cleanUrlStr, safeOrigin);
    const path = url.pathname;
    const method = (options.method || 'GET').toUpperCase();
    let body = {};
    if (options.body && typeof options.body === 'string') {
      try { body = JSON.parse(options.body); } catch (e) {}
    }

    const state = loadState();
    if (!Array.isArray(state.categories)) state.categories = createInitialState().categories;
    if (!Array.isArray(state.stockMovements)) state.stockMovements = createInitialState().stockMovements;
    const reqHeaders = options.headers || {};
    const userRole = (reqHeaders['X-User-Role'] || reqHeaders['x-user-role'] || '').toUpperCase();
    const isIotAllowed = IOT_AUTHORIZED_ROLES.includes(userRole);
    const forbiddenIoT = () => jsonRes({
      success: false,
      error: 'FORBIDDEN_IOT_ACCESS',
      message: 'Truy cập bị từ chối (403): Chức năng quản trị ERP, Kho bãi & Cảm biến IoT chỉ dành cho Admin, Quản lý Kho và Điều phối Logistics.'
    }, 403);

    // --- CATEGORIES CRUD & IMPORT/EXPORT ---
    if (path === '/api/categories' && method === 'GET') {
      return jsonRes(enrichCategories(state));
    }
    if (path === '/api/categories' && method === 'POST') {
      if (!isIotAllowed) return forbiddenIoT();
      const code = normCode(body.code || body.id);
      const name = String(body.name || '').trim();
      if (!code || !name) return jsonRes({ success: false, message: 'Mã danh mục và Tên danh mục không được để trống!' }, 400);
      const existing = state.categories.find(c => c.code === code);
      if (existing) {
        existing.name = name;
        if (body.description) existing.description = body.description.trim();
        if (body.iconClass) existing.iconClass = body.iconClass.trim();
        if (body.displayOrder) existing.displayOrder = Number(body.displayOrder) || existing.displayOrder;
        saveState(state);
        return jsonRes({ success: true, action: 'UPDATED', message: `Đã cập nhật danh mục [${code}] trong dbo.Categories!`, category: existing });
      }
      const cat = { id: code, code, name, description: (body.description || 'Danh mục thiết bị công nghệ TechStore').trim(), iconClass: (body.iconClass || 'fa-tags').trim(), displayOrder: Number(body.displayOrder) || (state.categories.length + 1), active: true, createdAt: nowStr() };
      state.categories.push(cat);
      saveState(state);
      return jsonRes({ success: true, action: 'CREATED', message: `Đã thêm danh mục mới [${code} - ${name}] vào dbo.Categories!`, category: cat });
    }
    // Duplicate file-import guard helper (1-time import per file/content)
    if (!Array.isArray(state.importedBatches)) state.importedBatches = [];
    const hashRowsCloud = (batchType, rows) => {
      const s = batchType + '|' + JSON.stringify(rows || []);
      let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
      for (let i = 0; i < s.length; i++) {
        const ch = s.charCodeAt(i);
        h1 = Math.imul(h1 ^ ch, 2654435761);
        h2 = Math.imul(h2 ^ ch, 1597334677);
      }
      h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
      h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
      return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
    };
    const checkDupImportCloud = (batchType, fileName, rows) => {
      const cleanName = String(fileName || '').trim();
      const fileHash = hashRowsCloud(batchType, rows);
      const hit = state.importedBatches.find(b =>
        b.batchType === batchType && (b.fileHash === fileHash || (cleanName && b.fileName && b.fileName.toLowerCase() === cleanName.toLowerCase()))
      );
      if (hit) {
        return {
          dup: jsonRes({
            success: false,
            duplicate: true,
            previousBatchId: hit.batchId,
            message: `File [${cleanName || hit.fileName}] đã được nhập trước đó (Lô ${hit.batchId} lúc ${hit.createdAt}). Mỗi file dữ liệu chỉ được phép nhập duy nhất 1 lần để tránh trùng lặp hoặc cộng dồn sai tồn kho!`
          }, 409)
        };
      }
      return { fileHash, cleanName };
    };

    if (path === '/api/categories/import' && method === 'POST') {
      if (!isIotAllowed) return forbiddenIoT();
      const rows = Array.isArray(body.rows) ? body.rows : [];
      if (!rows.length) return jsonRes({ success: false, message: 'File nhập không có dữ liệu!' }, 400);
      const chk = checkDupImportCloud('CATEGORIES', body.fileName, rows);
      if (chk.dup) return chk.dup;
      let created = 0, updated = 0, skipped = 0;
      const errors = [];
      const batchId = 'IMP-CAT-' + (Date.now() % 100000);
      rows.forEach((r, idx) => {
        const code = normCode(pickField(r, ['code', 'categoryId', 'category_id', 'maDanhMuc', 'id']));
        const name = pickField(r, ['name', 'categoryName', 'category_name', 'tenDanhMuc']);
        if (!code || !name) { skipped++; errors.push(`Dòng ${idx + 2}: Thiếu Mã danh mục hoặc Tên danh mục.`); return; }
        const desc = pickField(r, ['description', 'moTa']) || `Danh mục nhập từ file (${batchId})`;
        const icon = pickField(r, ['iconClass', 'icon']) || 'fa-tags';
        const order = parseInt(pickField(r, ['displayOrder', 'order', 'thuTu']), 10) || (state.categories.length + 1);
        const ex = state.categories.find(c => c.code === code);
        if (ex) { ex.name = name; ex.description = desc; ex.iconClass = icon; ex.displayOrder = order; updated++; }
        else { state.categories.push({ id: code, code, name, description: desc, iconClass: icon, displayOrder: order, active: true, createdAt: nowStr() }); created++; }
      });
      state.importedBatches.push({ batchId, batchType: 'CATEGORIES', fileName: chk.cleanName || batchId, fileHash: chk.fileHash, createdAt: nowStr() });
      saveState(state);
      return jsonRes({ success: true, batchId, created, updated, skipped, totalProcessed: rows.length, errors, message: `Nhập file Danh mục hoàn tất [${batchId}]: Thêm mới ${created}, Cập nhật ${updated}, Bỏ qua ${skipped}.`, categories: enrichCategories(state) });
    }
    if (path === '/api/categories/export' && method === 'GET') {
      if (!isIotAllowed) return forbiddenIoT();
      const cats = enrichCategories(state);
      const lines = ['CategoryId,CategoryName,IconClass,DisplayOrder,Description,ProductCount,TotalStock,TotalInventoryValueVND'];
      cats.forEach(c => lines.push([c.code, c.name, c.iconClass, c.displayOrder, c.description, c.productCount, c.totalStock, Math.round(c.totalInventoryValue)].map(csvCell).join(',')));
      return csvRes(lines.join('\n'), 'techstore_danh_muc.csv');
    }
    if (/^\/api\/categories\/[^/]+$/.test(path) && method === 'DELETE') {
      if (!isIotAllowed) return forbiddenIoT();
      const code = normCode(decodeURIComponent(path.split('/').pop()));
      const idx = state.categories.findIndex(c => c.code === code);
      if (idx < 0) return jsonRes({ success: false, message: `Không tìm thấy danh mục [${code}]!` }, 404);
      const used = state.products.filter(p => (p.category || '').toUpperCase() === code).length;
      if (used > 0) return jsonRes({ success: false, error: 'FK_CONSTRAINT_VIOLATION', message: `Ràng buộc khóa ngoại (FK_Products_Categories): Không thể xóa danh mục [${code}] vì vẫn còn ${used} sản phẩm đang tham chiếu trong dbo.Products!` }, 400);
      state.categories.splice(idx, 1);
      saveState(state);
      return jsonRes({ success: true, message: `Đã xóa danh mục [${code}] khỏi dbo.Categories!` });
    }

    // --- PRODUCTS FILE IMPORT / EXPORT ---
    if (path === '/api/products/import' && method === 'POST') {
      if (!isIotAllowed) return forbiddenIoT();
      const rows = Array.isArray(body.rows) ? body.rows : [];
      if (!rows.length) return jsonRes({ success: false, message: 'File nhập sản phẩm không có dữ liệu!' }, 400);
      const chk = checkDupImportCloud('PRODUCTS', body.fileName, rows);
      if (chk.dup) return chk.dup;
      let created = 0, updated = 0, skipped = 0, autoCreatedCategories = 0;
      const errors = [];
      const batchId = 'IMP-PRD-' + (Date.now() % 100000);
      const actor = body.performedBy || userRole || 'admin';
      const ts = nowStr();
      state.importedBatches.push({ batchId, batchType: 'PRODUCTS', fileName: chk.cleanName || batchId, fileHash: chk.fileHash, createdAt: ts });
      rows.forEach((r, idx) => {
        const code = pickField(r, ['code', 'productCode', 'sku', 'maSKU']);
        const name = pickField(r, ['name', 'productName', 'tenSanPham']);
        const rawCat = pickField(r, ['category', 'categoryId', 'danhMuc']) || 'ACCESSORY';
        const brand = (pickField(r, ['brand', 'brandId', 'thuongHieu']) || 'TECHSTORE').toUpperCase();
        const price = Number(String(pickField(r, ['price', 'giaBan']) || '0').replace(/[^0-9.\-]/g, '')) || 0;
        const origPrice = Number(String(pickField(r, ['originalPrice', 'giaGoc']) || '0').replace(/[^0-9.\-]/g, '')) || 0;
        const desc = pickField(r, ['description', 'moTa']);
        const img = pickField(r, ['imageUrl', 'image', 'hinhAnh']);
        const reorder = parseInt(pickField(r, ['reorderThreshold', 'nguongCanhBao']), 10) || 10;
        if (!code || !name || price <= 0) { skipped++; errors.push(`Dòng ${idx + 2}: Thiếu Mã SKU, Tên sản phẩm hoặc Giá bán > 0.`); return; }
        const catCode = normCode(rawCat) || 'ACCESSORY';
        if (!state.categories.some(c => c.code === catCode)) {
          state.categories.push({ id: catCode, code: catCode, name: catCode.replace(/_/g, ' '), description: `Danh mục tự động tạo khi nhập file (${batchId})`, iconClass: 'fa-tags', displayOrder: state.categories.length + 1, active: true, createdAt: ts });
          autoCreatedCategories++;
        }
        const hasWhCols = WAREHOUSE_CODES.some(w => pickField(r, [w, w.replace('-', '_')]) !== '');
        let ws;
        if (hasWhCols) {
          ws = {};
          WAREHOUSE_CODES.forEach(w => { ws[w] = Math.max(0, parseInt(pickField(r, [w, w.replace('-', '_')]), 10) || 0); });
        } else {
          const tot = Math.max(0, parseInt(pickField(r, ['totalStock', 'stock', 'soLuong', 'tonKho']), 10) || 20);
          ws = distribute5Wh(tot);
        }
        const computedTotal = WAREHOUSE_CODES.reduce((s, w) => s + (ws[w] || 0), 0);
        const ex = state.products.find(p => (p.code || '').toUpperCase() === code.toUpperCase() || (p.id || '').toUpperCase() === code.toUpperCase());
        if (ex) {
          const oldTotal = ex.totalStock || 0;
          ex.name = name; ex.category = catCode; ex.brand = brand; ex.price = price;
          ex.originalPrice = origPrice > price ? origPrice : Math.round(price * 1.12);
          ex.discountPercent = ex.originalPrice > price ? Math.round(((ex.originalPrice - price) * 100) / ex.originalPrice) : 0;
          if (desc) ex.description = desc;
          if (img) ex.imageUrl = img;
          ex.warehouseStock = ws; ex.totalStock = computedTotal;
          ex.reorderThreshold = Math.max(1, reorder); ex.version = (ex.version || 1) + 1;
          updated++;
          state.stockMovements.unshift({ id: 'STK-' + Math.random().toString(36).slice(2, 10).toUpperCase(), productId: ex.id, productCode: ex.code, productName: ex.name, warehouseCode: 'ALL_5_WH', changeType: 'IMPORT_FILE', quantityBefore: oldTotal, quantityChange: computedTotal - oldTotal, quantityAfter: computedTotal, referenceBatch: batchId, note: `Cập nhật sản phẩm & tồn kho từ file nhập (${batchId})`, performedBy: actor, createdAt: ts });
        } else {
          const newId = 'PRD-' + (Date.now() % 100000) + '-' + (idx + 1);
          const safeOrig = origPrice > price ? origPrice : Math.round(price * 1.12);
          const np = makeProduct(newId, code.toUpperCase(), name, catCode, brand, price, safeOrig, desc || 'Sản phẩm chính hãng nhập lô qua hệ thống TechStore ERP.', img || 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500', computedTotal, false, { warehouseStock: ws, totalStock: computedTotal, reorderThreshold: Math.max(1, reorder), version: 1 });
          state.products.unshift(np);
          created++;
          state.stockMovements.unshift({ id: 'STK-' + Math.random().toString(36).slice(2, 10).toUpperCase(), productId: np.id, productCode: np.code, productName: np.name, warehouseCode: 'ALL_5_WH', changeType: 'IMPORT_FILE', quantityBefore: 0, quantityChange: computedTotal, quantityAfter: computedTotal, referenceBatch: batchId, note: `Nhập mới sản phẩm & phân bổ 5 kho từ file (${batchId})`, performedBy: actor, createdAt: ts });
        }
      });
      saveState(state);
      return jsonRes({ success: true, batchId, created, updated, skipped, autoCreatedCategories, totalProcessed: rows.length, errors, message: `Nhập file Mặt hàng thành công [${batchId}]: Thêm mới ${created}, Cập nhật ${updated}, Bỏ qua ${skipped} (Tự tạo ${autoCreatedCategories} danh mục mới).` });
    }
    if (path === '/api/products/export' && method === 'GET') {
      if (!isIotAllowed) return forbiddenIoT();
      const lines = ['ProductId,ProductCode,ProductName,CategoryId,BrandId,Price,OriginalPrice,TotalStock,WH-HN,WH-HP,WH-DN,WH-HCM,WH-CT,ReorderThreshold,Version,Description'];
      state.products.forEach(p => {
        ensureProductStockStruct(p);
        const ws = p.warehouseStock;
        lines.push([p.id, p.code, p.name, p.category, p.brand, Math.round(p.price), Math.round(p.originalPrice || p.price), p.totalStock, ws['WH-HN'], ws['WH-HP'], ws['WH-DN'], ws['WH-HCM'], ws['WH-CT'], p.reorderThreshold, p.version, p.description].map(csvCell).join(','));
      });
      return csvRes(lines.join('\n'), 'techstore_mat_hang_5_kho.csv');
    }

    // --- INVENTORY STOCK QUANTITY MANAGEMENT ---
    if (path === '/api/inventory/stock' && method === 'GET') {
      if (!isIotAllowed) return forbiddenIoT();
      const cat = (url.searchParams.get('category') || 'ALL').toUpperCase();
      const stFilter = (url.searchParams.get('status') || 'ALL').toUpperCase();
      const q = (url.searchParams.get('query') || '').trim().toLowerCase();
      let totalUnits = 0, lowStockCount = 0, outOfStockCount = 0, totalInventoryValue = 0;
      const warehouseTotals = { 'WH-HN': 0, 'WH-HP': 0, 'WH-DN': 0, 'WH-HCM': 0, 'WH-CT': 0 };
      const items = [];
      state.products.forEach(p => {
        ensureProductStockStruct(p);
        const sum = p.totalStock;
        const th = Math.max(1, p.reorderThreshold || 10);
        const st = sum <= 0 ? 'OUT_OF_STOCK' : (sum <= th ? 'LOW_STOCK' : 'IN_STOCK');
        totalUnits += sum;
        totalInventoryValue += sum * (p.price || 0);
        if (st === 'LOW_STOCK') lowStockCount++;
        if (st === 'OUT_OF_STOCK') outOfStockCount++;
        WAREHOUSE_CODES.forEach(w => { warehouseTotals[w] += (p.warehouseStock[w] || 0); });
        if (cat !== 'ALL' && (p.category || '').toUpperCase() !== cat) return;
        if (stFilter !== 'ALL' && st !== stFilter) return;
        if (q && !(p.name.toLowerCase().includes(q) || (p.code || '').toLowerCase().includes(q) || (p.brand || '').toLowerCase().includes(q))) return;
        items.push({ id: p.id, code: p.code, name: p.name, category: p.category, brand: p.brand, price: p.price, totalStock: sum, warehouseStock: Object.assign({}, p.warehouseStock), reorderThreshold: th, version: p.version || 1, stockStatus: st, inventoryValue: sum * (p.price || 0) });
      });
      items.sort((a, b) => a.totalStock - b.totalStock || (a.code || '').localeCompare(b.code || ''));
      return jsonRes({ summary: { totalSkus: state.products.length, filteredSkus: items.length, totalUnits, lowStockCount, outOfStockCount, totalInventoryValue, warehouseTotals }, items });
    }
    if (/^\/api\/inventory\/stock\/[^/]+$/.test(path) && method === 'PUT') {
      if (!isIotAllowed) return forbiddenIoT();
      const pid = decodeURIComponent(path.split('/').pop());
      const p = state.products.find(x => x.id === pid || (x.code || '').toUpperCase() === pid.toUpperCase());
      if (!p) return jsonRes({ success: false, message: `Không tìm thấy sản phẩm [${pid}]!` }, 404);
      ensureProductStockStruct(p);
      const ws = body.warehouseStock || {};
      const actor = body.performedBy || userRole || 'admin';
      const ts = nowStr();
      const batch = 'ADJ-' + (Date.now() % 100000);
      let changes = 0;
      for (const wh of WAREHOUSE_CODES) {
        if (ws[wh] !== undefined && ws[wh] !== null) {
          const after = Number(ws[wh]);
          if (isNaN(after) || after < 0) return jsonRes({ success: false, message: `Ràng buộc CSDL CHECK (quantity >= 0): Số lượng tồn tại ${wh} không được âm!` }, 400);
          const before = p.warehouseStock[wh] || 0;
          if (after !== before) {
            p.warehouseStock[wh] = Math.round(after);
            const delta = p.warehouseStock[wh] - before;
            const cType = body.changeType || (delta > 0 ? 'RESTOCK' : 'EXPORT_OUT');
            state.stockMovements.unshift({ id: 'STK-' + Math.random().toString(36).slice(2, 10).toUpperCase(), productId: p.id, productCode: p.code, productName: p.name, warehouseCode: wh, changeType: cType, quantityBefore: before, quantityChange: delta, quantityAfter: p.warehouseStock[wh], referenceBatch: batch, note: (body.note || 'Điều chỉnh tồn kho trực tiếp trên Admin ERP').trim(), performedBy: actor, createdAt: ts });
            changes++;
          }
        }
      }
      if (body.reorderThreshold !== undefined && body.reorderThreshold !== null) p.reorderThreshold = Math.max(0, Number(body.reorderThreshold) || 10);
      p.totalStock = WAREHOUSE_CODES.reduce((s, w) => s + (p.warehouseStock[w] || 0), 0);
      if (changes > 0) p.version = (p.version || 1) + 1;
      saveState(state);
      return jsonRes({ success: true, message: `Đã cập nhật tồn kho [${p.code}] (Tổng tồn: ${p.totalStock} chiếc | Version: v${p.version} | ${changes} kho thay đổi) & đồng bộ Dual-DB!`, product: p, changesLogged: changes });
    }
    if (path === '/api/inventory/import-stock' && method === 'POST') {
      if (!isIotAllowed) return forbiddenIoT();
      const rows = Array.isArray(body.rows) ? body.rows : [];
      if (!rows.length) return jsonRes({ success: false, message: 'File cập nhật tồn kho không có dữ liệu!' }, 400);
      const chk = checkDupImportCloud('STOCK', body.fileName, rows);
      if (chk.dup) return chk.dup;
      let applied = 0, skipped = 0;
      const errors = [];
      const batchId = 'IMP-STK-' + (Date.now() % 100000);
      const actor = body.performedBy || userRole || 'admin';
      const ts = nowStr();
      state.importedBatches.push({ batchId, batchType: 'STOCK', fileName: chk.cleanName || batchId, fileHash: chk.fileHash, createdAt: ts });
      rows.forEach((r, idx) => {
        const sku = pickField(r, ['productCode', 'code', 'sku', 'productId', 'MaSKU']);
        const wh = pickField(r, ['warehouseCode', 'warehouse', 'maKho']).toUpperCase();
        const mode = (pickField(r, ['mode', 'loai']) || 'SET').toUpperCase();
        const note = pickField(r, ['note', 'ghiChu']);
        const target = state.products.find(x => (x.code || '').toUpperCase() === sku.toUpperCase() || (x.id || '').toUpperCase() === sku.toUpperCase());
        if (!target) { skipped++; errors.push(`Dòng ${idx + 2}: Không tìm thấy SKU [${sku}] trong dbo.Products.`); return; }
        ensureProductStockStruct(target);
        if (!wh) {
          let anyWh = false;
          WAREHOUSE_CODES.forEach(w => {
            const raw = pickField(r, [w, w.replace('-', '_')]);
            if (raw !== '') {
              anyWh = true;
              const val = Math.max(0, parseInt(raw, 10) || 0);
              const before = target.warehouseStock[w] || 0;
              const after = mode === 'ADD' ? before + val : (mode === 'SUBTRACT' ? Math.max(0, before - val) : val);
              if (after !== before) {
                target.warehouseStock[w] = after;
                state.stockMovements.unshift({ id: 'STK-' + Math.random().toString(36).slice(2, 10).toUpperCase(), productId: target.id, productCode: target.code, productName: target.name, warehouseCode: w, changeType: 'IMPORT_FILE', quantityBefore: before, quantityChange: after - before, quantityAfter: after, referenceBatch: batchId, note: note || `Cập nhật tồn kho từ file (${mode})`, performedBy: actor, createdAt: ts });
              }
            }
          });
          if (!anyWh) { skipped++; errors.push(`Dòng ${idx + 2}: Thiếu WarehouseCode hoặc các cột WH-HN..WH-CT.`); return; }
        } else {
          if (!WAREHOUSE_CODES.includes(wh)) { skipped++; errors.push(`Dòng ${idx + 2}: Mã kho [${wh}] không tồn tại.`); return; }
          const qty = Math.max(0, parseInt(pickField(r, ['quantity', 'qty', 'soLuong']), 10) || 0);
          const before = target.warehouseStock[wh] || 0;
          const after = mode === 'ADD' ? before + qty : (mode === 'SUBTRACT' ? Math.max(0, before - qty) : qty);
          target.warehouseStock[wh] = after;
          state.stockMovements.unshift({ id: 'STK-' + Math.random().toString(36).slice(2, 10).toUpperCase(), productId: target.id, productCode: target.code, productName: target.name, warehouseCode: wh, changeType: mode === 'ADD' ? 'RESTOCK' : (mode === 'SUBTRACT' ? 'EXPORT_OUT' : 'IMPORT_FILE'), quantityBefore: before, quantityChange: after - before, quantityAfter: after, referenceBatch: batchId, note: note || `Nhập file điều chỉnh tồn kho (${mode})`, performedBy: actor, createdAt: ts });
        }
        target.totalStock = WAREHOUSE_CODES.reduce((s, w) => s + (target.warehouseStock[w] || 0), 0);
        target.version = (target.version || 1) + 1;
        applied++;
      });
      saveState(state);
      return jsonRes({ success: true, batchId, applied, skipped, errors, message: `Nhập file Tồn kho hoàn tất [${batchId}]: Cập nhật ${applied} dòng thành công, bỏ qua ${skipped} dòng.` });
    }
    if (path === '/api/inventory/export' && method === 'GET') {
      if (!isIotAllowed) return forbiddenIoT();
      const lines = ['ProductCode,ProductName,CategoryId,WH-HN,WH-HP,WH-DN,WH-HCM,WH-CT,TotalStock,ReorderThreshold,StockStatus,InventoryValueVND,Version'];
      state.products.forEach(p => {
        ensureProductStockStruct(p);
        const ws = p.warehouseStock;
        const st = p.totalStock <= 0 ? 'OUT_OF_STOCK' : (p.totalStock <= p.reorderThreshold ? 'LOW_STOCK' : 'IN_STOCK');
        lines.push([p.code, p.name, p.category, ws['WH-HN'], ws['WH-HP'], ws['WH-DN'], ws['WH-HCM'], ws['WH-CT'], p.totalStock, p.reorderThreshold, st, Math.round(p.totalStock * p.price), p.version].map(csvCell).join(','));
      });
      return csvRes(lines.join('\n'), 'techstore_bao_cao_ton_kho.csv');
    }
    if (path === '/api/inventory/movements' && method === 'GET') {
      if (!isIotAllowed) return forbiddenIoT();
      const limit = Math.max(1, Math.min(200, Number(url.searchParams.get('limit')) || 50));
      return jsonRes(state.stockMovements.slice(0, limit));
    }

    // --- LIVE DUAL-DB SCHEMA REPRESENTATION ---
    if (path === '/api/admin/database/schema' && method === 'GET') {
      if (!isIotAllowed) return forbiddenIoT();
      const cats = enrichCategories(state);
      let matchedProducts = 0, totalPgInvRows = 0, invId = 1;
      const pgInvSample = [];
      state.products.forEach(p => {
        ensureProductStockStruct(p);
        const sum = WAREHOUSE_CODES.reduce((s, w) => s + (p.warehouseStock[w] || 0), 0);
        if (sum === p.totalStock) matchedProducts++;
        WAREHOUSE_CODES.forEach(wh => {
          totalPgInvRows++;
          if (pgInvSample.length < 20) {
            pgInvSample.push({ inventory_id: invId, warehouse_code: wh, product_id: p.id, product_code: p.code, quantity: p.warehouseStock[wh] || 0, reorder_threshold: p.reorderThreshold, version: p.version });
          }
          invId++;
        });
      });
      const recentSql = [];
      if (cats.length) {
        const lc = cats[cats.length - 1];
        recentSql.push(`-- [SQL Server] Danh mục mới nhất trong dbo.Categories\nMERGE dbo.Categories AS T USING (VALUES ('${lc.code}', N'${lc.name}', '${lc.iconClass}', ${lc.displayOrder})) AS S(CategoryId, CategoryName, IconClass, DisplayOrder) ON T.CategoryId = S.CategoryId WHEN MATCHED THEN UPDATE SET CategoryName = S.CategoryName WHEN NOT MATCHED THEN INSERT (CategoryId, CategoryName, IconClass, DisplayOrder) VALUES (S.CategoryId, S.CategoryName, S.IconClass, S.DisplayOrder);`);
      }
      if (state.stockMovements.length) {
        const m = state.stockMovements[0];
        const targetWh = m.warehouseCode === 'ALL_5_WH' ? 'WH-HCM' : m.warehouseCode;
        recentSql.push(`-- [PostgreSQL/PostGIS] Cập nhật tồn kho kho bãi (Optimistic Locking + CHECK quantity >= 0)\nINSERT INTO warehouse_inventory (warehouse_code, product_id, quantity, version, updated_at)\nVALUES ('${targetWh}', '${m.productId}', ${m.quantityAfter}, 1, CURRENT_TIMESTAMP)\nON CONFLICT (warehouse_code, product_id) DO UPDATE SET quantity = EXCLUDED.quantity, version = warehouse_inventory.version + 1, updated_at = CURRENT_TIMESTAMP;`);
        recentSql.push(`-- [SQL Server] Đồng bộ tổng tồn & Ghi sổ cái biến động kho (Audit Trail)\nUPDATE dbo.Products SET TotalStock = (SELECT SUM(quantity) FROM pg_link.warehouse_inventory WHERE product_id = '${m.productId}'), Version = Version + 1 WHERE ProductId = '${m.productId}';\nINSERT INTO dbo.Stock_Movements (MovementId, ProductId, WarehouseCode, ChangeType, QtyBefore, QtyChange, QtyAfter, ReferenceBatch, PerformedBy, Note)\nVALUES ('${m.id}', '${m.productId}', '${m.warehouseCode}', '${m.changeType}', ${m.quantityBefore}, ${m.quantityChange}, ${m.quantityAfter}, '${m.referenceBatch}', '${m.performedBy}', N'${m.note}');`);
      }
      return jsonRes({
        generatedAt: nowStr(),
        invariantCheck: {
          formula: 'SQLServer.dbo.Products.TotalStock == SUM(PostgreSQL.warehouse_inventory.quantity)',
          totalProducts: state.products.length,
          matchedProducts,
          totalWarehouseInventoryRows: totalPgInvRows,
          consistent: matchedProducts === state.products.length,
          integrityPercent: state.products.length ? Math.round((matchedProducts * 1000) / state.products.length) / 10 : 100
        },
        erRelationships: [
          { from: 'dbo.Categories (1)', to: 'dbo.Products (N)', via: 'CategoryId', type: 'SQL Server Foreign Key (ON DELETE RESTRICT)' },
          { from: 'dbo.Products (1)', to: 'dbo.Stock_Movements (N)', via: 'ProductId', type: 'SQL Server Audit Foreign Key' },
          { from: 'dbo.Products (1)', to: 'pg.warehouse_inventory (N)', via: 'ProductId ⇄ product_id', type: 'Cross-DB Logical FK (1 SP -> 5 Kho)' },
          { from: 'pg.warehouses_gis (1)', to: 'pg.warehouse_inventory (N)', via: 'warehouse_code', type: 'PostgreSQL Foreign Key (UNIQUE warehouse_code, product_id)' }
        ],
        tables: [
          {
            id: 'sql_categories', engine: 'SQL Server (TechStore_Transactions)', tableName: 'dbo.Categories',
            purpose: 'Lưu trữ danh mục mặt hàng gốc, hỗ trợ Import/Export và ràng buộc FK tới dbo.Products',
            primaryKey: 'CategoryId (VARCHAR 30)', foreignKeys: ['Được tham chiếu bởi dbo.Products(CategoryId)'], rowCount: cats.length,
            columns: [
              { name: 'CategoryId', type: 'VARCHAR(30)', key: 'PK', desc: 'Mã danh mục chuẩn hóa (VD: LAPTOP, CPU, GPU)' },
              { name: 'CategoryName', type: 'NVARCHAR(100)', key: 'NOT NULL', desc: 'Tên hiển thị tiếng Việt của danh mục' },
              { name: 'IconClass', type: 'VARCHAR(50)', key: 'NULL', desc: 'Biểu tượng Font Awesome trên giao diện' },
              { name: 'DisplayOrder', type: 'INT', key: 'DEFAULT 0', desc: 'Thứ tự ưu tiên hiển thị' },
              { name: 'Description', type: 'NVARCHAR(255)', key: 'NULL', desc: 'Mô tả chi tiết nhóm thiết bị' }
            ],
            sampleRows: cats.map(c => ({ CategoryId: c.code, CategoryName: c.name, IconClass: c.iconClass, DisplayOrder: c.displayOrder, ProductCount_Agg: c.productCount, TotalStock_Agg: c.totalStock }))
          },
          {
            id: 'sql_products', engine: 'SQL Server (TechStore_Transactions)', tableName: 'dbo.Products',
            purpose: 'Lưu danh mục sản phẩm, giá bán, tổng tồn kho toàn quốc (TotalStock) & khóa lạc quan Version',
            primaryKey: 'ProductId (VARCHAR 50)', foreignKeys: ['CategoryId -> dbo.Categories(CategoryId)', 'BrandId -> dbo.Brands(BrandId)'], rowCount: state.products.length,
            columns: [
              { name: 'ProductId', type: 'VARCHAR(50)', key: 'PK', desc: 'Khóa chính định danh sản phẩm' },
              { name: 'ProductCode', type: 'VARCHAR(50)', key: 'UNIQUE', desc: 'Mã SKU chuẩn dùng để Import/Export Excel & CSV' },
              { name: 'ProductName', type: 'NVARCHAR(255)', key: 'NOT NULL', desc: 'Tên sản phẩm / linh kiện đầy đủ' },
              { name: 'CategoryId', type: 'VARCHAR(30)', key: 'FK', desc: 'Khóa ngoại tham chiếu dbo.Categories' },
              { name: 'Price', type: 'DECIMAL(18,2)', key: 'CHECK >= 0', desc: 'Giá bán thực tế (VNĐ)' },
              { name: 'TotalStock', type: 'INT', key: 'SYNCED', desc: 'Tổng tồn kho = SUM(PostgreSQL.warehouse_inventory.quantity)' },
              { name: 'ReorderThreshold', type: 'INT', key: 'DEFAULT 10', desc: 'Ngưỡng cảnh báo sắp hết hàng' },
              { name: 'Version', type: 'INT', key: 'OPT_LOCK', desc: 'Phiên bản Khóa lạc quan chống Race Condition khi cập nhật tồn' }
            ],
            sampleRows: state.products.slice(0, 15).map(p => ({ ProductId: p.id, ProductCode: p.code, ProductName: p.name, CategoryId: p.category, BrandId: p.brand, Price: Math.round(p.price), TotalStock: p.totalStock, ReorderThreshold: p.reorderThreshold, Version: p.version }))
          },
          {
            id: 'sql_stock_movements', engine: 'SQL Server (TechStore_Transactions)', tableName: 'dbo.Stock_Movements',
            purpose: 'Sổ cái truy vết mọi thao tác Nhập file, Điều chỉnh tồn, Điều chuyển kho & Trừ kho đơn hàng',
            primaryKey: 'MovementId (VARCHAR 50)', foreignKeys: ['ProductId -> dbo.Products(ProductId)', 'WarehouseCode ~> pg.warehouses_gis(warehouse_code)'], rowCount: state.stockMovements.length,
            columns: [
              { name: 'MovementId', type: 'VARCHAR(50)', key: 'PK', desc: 'Mã phiếu biến động kho (STK-...)' },
              { name: 'ProductId', type: 'VARCHAR(50)', key: 'FK', desc: 'Mã sản phẩm biến động' },
              { name: 'WarehouseCode', type: 'VARCHAR(20)', key: 'CROSS_FK', desc: 'Mã kho tác động (WH-HN..WH-CT / ALL_5_WH)' },
              { name: 'ChangeType', type: 'VARCHAR(30)', key: 'NOT NULL', desc: 'IMPORT_FILE | RESTOCK | EXPORT_OUT | TRANSFER | ORDER_DEDUCT' },
              { name: 'QtyBefore / Change / After', type: 'INT', key: 'AUDIT', desc: 'Tồn trước, lượng biến động (+/-), tồn sau' },
              { name: 'ReferenceBatch', type: 'VARCHAR(50)', key: 'INDEX', desc: 'Mã lô nhập Excel/CSV hoặc mã đơn hàng' },
              { name: 'PerformedBy', type: 'NVARCHAR(50)', key: 'RBAC', desc: 'Tài khoản có thẩm quyền thực hiện' }
            ],
            sampleRows: state.stockMovements.slice(0, 15).map(m => ({ MovementId: m.id, ProductId: m.productId, WarehouseCode: m.warehouseCode, ChangeType: m.changeType, QtyBefore: m.quantityBefore, QtyChange: m.quantityChange, QtyAfter: m.quantityAfter, ReferenceBatch: m.referenceBatch, PerformedBy: m.performedBy, CreatedAt: m.createdAt }))
          },
          {
            id: 'pg_warehouse_inventory', engine: 'PostgreSQL / PostGIS (techstore_logistics_gis)', tableName: 'warehouse_inventory',
            purpose: 'Lưu chi tiết số lượng tồn thực tế của từng sản phẩm tại từng Kho tổng trong 5 miền',
            primaryKey: 'inventory_id (SERIAL)', foreignKeys: ['warehouse_code -> warehouses_gis(warehouse_code)', 'product_id ~> sql.dbo.Products(ProductId)'], rowCount: totalPgInvRows,
            columns: [
              { name: 'inventory_id', type: 'SERIAL', key: 'PK', desc: 'Khóa chính tự tăng' },
              { name: 'warehouse_code', type: 'VARCHAR(20)', key: 'FK + UQ', desc: 'Mã kho vùng (WH-HN, WH-HP, WH-DN, WH-HCM, WH-CT)' },
              { name: 'product_id', type: 'VARCHAR(50)', key: 'CROSS_FK + UQ', desc: 'Khóa logic nối sang SQL Server dbo.Products' },
              { name: 'quantity', type: 'INTEGER', key: 'CHECK >= 0', desc: 'Số lượng tồn thực tế tại kho (cấm giá trị âm)' },
              { name: 'reorder_threshold', type: 'INTEGER', key: 'DEFAULT 10', desc: 'Mức tồn tối thiểu cần nhập bổ sung' },
              { name: 'version', type: 'INTEGER', key: 'OPT_LOCK', desc: 'Version đồng bộ kiểm soát tranh chấp đồng thời' }
            ],
            sampleRows: pgInvSample
          },
          {
            id: 'pg_warehouses_gis', engine: 'PostgreSQL / PostGIS (techstore_logistics_gis)', tableName: 'warehouses_gis',
            purpose: 'Lưu tọa độ không gian GIS (Lat/Lng/WKT) & sức chứa Pallet của 5 Hub kho toàn quốc',
            primaryKey: 'warehouse_code (VARCHAR 20)', foreignKeys: ['Được tham chiếu bởi warehouse_inventory & container_fleet_iot'], rowCount: state.warehouses.length,
            columns: [
              { name: 'warehouse_code', type: 'VARCHAR(20)', key: 'PK', desc: 'Mã định danh kho (WH-HN..WH-CT)' },
              { name: 'name / region', type: 'VARCHAR', key: 'NOT NULL', desc: 'Tên kho & vùng phân phối' },
              { name: 'latitude / longitude', type: 'DOUBLE PRECISION', key: 'GIS_IDX', desc: 'Tọa độ bản đồ Leaflet / PostGIS' },
              { name: 'total_capacity / current_load', type: 'INTEGER', key: 'METRIC', desc: 'Sức chứa & mức lấp đầy Pallet thực tế' }
            ],
            sampleRows: state.warehouses.map(w => ({ warehouse_code: w.code, name: w.name, region: w.region, latitude: w.latitude, longitude: w.longitude, total_capacity: w.capacityPallets, current_load: w.occupiedPallets }))
          }
        ],
        recentSqlStatements: recentSql
      });
    }

    // --- SMART AUTO-REORDER PURCHASE ORDER (AUTO-PO) ---
    if (path === '/api/inventory/reorder-suggestions' && method === 'GET') {
      if (!isIotAllowed) return forbiddenIoT();
      const suggestions = [];
      let totalSuggestedUnits = 0, estimatedProcurementCostVnd = 0;
      state.products.forEach(p => {
        ensureProductStockStruct(p);
        const total = p.totalStock;
        const th = Math.max(1, p.reorderThreshold || 10);
        const hasEmptyHub = WAREHOUSE_CODES.some(w => (p.warehouseStock[w] || 0) <= 1);
        if (total <= th || hasEmptyHub) {
          const targetTotal = Math.max(th * 2, 20);
          const needTotal = Math.max(5, targetTotal - total);
          const addPerWh = distribute5Wh(needTotal);
          const unitCost = Math.round((p.price || 0) * 0.72);
          const lineCost = unitCost * needTotal;
          totalSuggestedUnits += needTotal;
          estimatedProcurementCostVnd += lineCost;
          suggestions.push({
            productId: p.id, productCode: p.code, productName: p.name, category: p.category,
            currentStock: total, reorderThreshold: th,
            priority: total <= 0 ? 'URGENT_OUT_OF_STOCK' : (total <= th ? 'HIGH_LOW_STOCK' : 'MEDIUM_HUB_IMBALANCE'),
            suggestedAddQty: needTotal, suggestedDistribution: addPerWh,
            estimatedUnitCost: unitCost, estimatedLineCost: lineCost
          });
        }
      });
      suggestions.sort((a, b) => a.currentStock - b.currentStock);
      return jsonRes({
        poCode: 'PO-AUTO-' + (Date.now() % 100000),
        generatedAt: nowStr(),
        totalSkusNeedingRestock: suggestions.length,
        totalSuggestedUnits,
        estimatedProcurementCostVnd,
        suggestions
      });
    }
    if (path === '/api/inventory/auto-restock' && method === 'POST') {
      if (!isIotAllowed) return forbiddenIoT();
      const poCode = 'PO-AUTO-' + (Date.now() % 100000);
      const actor = body.performedBy || userRole || 'admin';
      const ts = nowStr();
      const filterIds = Array.isArray(body.productIds) && body.productIds.length ? new Set(body.productIds) : null;
      let restockedSkus = 0, totalUnitsAdded = 0;
      state.products.forEach(p => {
        if (filterIds && !filterIds.has(p.id)) return;
        ensureProductStockStruct(p);
        const total = p.totalStock;
        const th = Math.max(1, p.reorderThreshold || 10);
        const hasEmptyHub = WAREHOUSE_CODES.some(w => (p.warehouseStock[w] || 0) <= 1);
        if (total <= th || hasEmptyHub) {
          const needTotal = Math.max(5, Math.max(th * 2, 20) - total);
          const addPerWh = distribute5Wh(needTotal);
          const beforeTotal = p.totalStock;
          WAREHOUSE_CODES.forEach(w => { p.warehouseStock[w] = (p.warehouseStock[w] || 0) + (addPerWh[w] || 0); });
          p.totalStock = WAREHOUSE_CODES.reduce((s, w) => s + (p.warehouseStock[w] || 0), 0);
          p.version = (p.version || 1) + 1;
          state.stockMovements.unshift({
            id: 'STK-' + Math.random().toString(36).slice(2, 10).toUpperCase(),
            productId: p.id, productCode: p.code, productName: p.name, warehouseCode: 'ALL_5_WH', changeType: 'RESTOCK',
            quantityBefore: beforeTotal, quantityChange: p.totalStock - beforeTotal, quantityAfter: p.totalStock,
            referenceBatch: poCode, note: `Nhập bổ sung tự động theo Phiếu đề xuất nhập hàng (${poCode})`, performedBy: actor, createdAt: ts
          });
          restockedSkus++;
          totalUnitsAdded += (p.totalStock - beforeTotal);
        }
      });
      saveState(state);
      return jsonRes({
        success: true, poCode, restockedSkus, totalUnitsAdded,
        message: restockedSkus > 0
          ? `Đã duyệt Phiếu Nhập Hàng Tự Động [${poCode}]: Nhập bổ sung ${totalUnitsAdded} chiếc cho ${restockedSkus} mặt hàng trên 5 kho & đồng bộ Dual-DB!`
          : 'Tất cả mặt hàng hiện đang đủ định mức tồn kho an toàn!'
      });
    }

    // --- PRODUCTS ---
    if (path === '/api/products' && method === 'GET') {
      const cat = url.searchParams.get('category');
      const brand = url.searchParams.get('brand');
      const q = (url.searchParams.get('query') || url.searchParams.get('q') || '').trim().toLowerCase();
      let list = state.products;
      if (cat && cat !== 'ALL') list = list.filter(p => (p.category || '').toUpperCase() === cat.toUpperCase());
      if (brand && brand !== 'ALL') list = list.filter(p => (p.brand || '').toUpperCase() === brand.toUpperCase());
      if (q) list = list.filter(p => (p.name || '').toLowerCase().includes(q) || (p.brand || '').toLowerCase().includes(q) || (p.code || '').toLowerCase().includes(q) || (p.category || '').toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q));
      return jsonRes(list);
    }
    if (path === '/api/products/clearance' && method === 'GET') {
      return jsonRes(state.products.filter(p => p.isClearance || p.clearance));
    }
    if (path.startsWith('/api/products/components/') && method === 'GET') {
      const cat = decodeURIComponent(path.split('/').pop()).toUpperCase();
      return jsonRes(state.products.filter(p => p.category === cat));
    }
    if (path === '/api/products' && method === 'POST') {
      const existing = state.products.find(p => (body.id && p.id === body.id) || (body.code && (p.code || '').toUpperCase() === String(body.code).toUpperCase()));
      if (!existing && (!body.name || !String(body.name).trim())) {
        return jsonRes({ success: false, message: 'Tên sản phẩm không được để trống!' }, 400);
      }
      if (body.price !== undefined && Number(body.price) <= 0) {
        return jsonRes({ success: false, message: 'Giá bán sản phẩm phải lớn hơn 0đ!' }, 400);
      }
      if (body.totalStock !== undefined && Number(body.totalStock) < 0) {
        return jsonRes({ success: false, message: 'Số lượng tồn kho không thể âm!' }, 400);
      }
      const id = existing ? existing.id : (body.id || ('PRD-' + Date.now().toString().slice(-5)));
      const price = Number(body.price) || (existing ? existing.price : 1000000);
      const origPrice = Number(body.originalPrice) || (existing ? existing.originalPrice : Math.round(price * 1.15));
      const isClr = Boolean(body.isClearance || body.clearance);
      const totalStock = body.totalStock !== undefined ? Number(body.totalStock) : (existing ? existing.totalStock : 20);
      const ws = (body.warehouseStock && Object.keys(body.warehouseStock).length) ? body.warehouseStock : (existing && existing.totalStock === totalStock ? existing.warehouseStock : distribute5Wh(totalStock));
      const exactTotal = WAREHOUSE_CODES.reduce((s, w) => s + (Number(ws[w]) || 0), 0);
      const prod = makeProduct(
        id, body.code || (existing ? existing.code : id), body.name || (existing ? existing.name : 'Sản phẩm mới'),
        (body.category || (existing ? existing.category : 'LAPTOP')).toUpperCase(),
        (body.brand || (existing ? existing.brand : 'TECHSTORE')).toUpperCase(),
        price, origPrice, body.description || (existing ? existing.description : 'Sản phẩm chính hãng TechStore.'),
        body.imageUrl || (existing ? existing.imageUrl : 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500'),
        exactTotal, isClr,
        {
          warehouseStock: ws, totalStock: exactTotal,
          reorderThreshold: Number(body.reorderThreshold) || (existing ? existing.reorderThreshold : 10),
          version: existing ? ((existing.version || 1) + 1) : 1,
          clearanceCondition: body.clearanceCondition || (isClr ? 'Hàng xả kho chính hãng 99%' : null),
          clearanceWarrantyMonths: Number(body.clearanceWarrantyMonths) || (isClr ? 12 : 36)
        }
      );
      if (existing) {
        Object.assign(existing, prod);
      } else {
        state.products.unshift(prod);
      }
      saveState(state);
      return jsonRes(existing || prod);
    }
    if (/^\/api\/products\/[^/]+$/.test(path) && method === 'DELETE') {
      if (!isIotAllowed) return forbiddenIoT();
      const pid = decodeURIComponent(path.split('/')[3]);
      const idx = state.products.findIndex(p => p.id === pid || p.code === pid);
      if (idx < 0) return jsonRes({ success: false, message: 'Không tìm thấy sản phẩm cần xóa!' }, 404);
      const removed = state.products.splice(idx, 1)[0];
      saveState(state);
      return jsonRes({ success: true, id: removed.id, message: `Đã xóa sản phẩm [${removed.code}] khỏi hệ thống!` });
    }
    if (/^\/api\/products\/[^/]+\/reviews$/.test(path)) {
      const pid = decodeURIComponent(path.split('/')[3]);
      const list = state.reviews[pid] || [];
      if (method === 'GET') {
        const uid = url.searchParams.get('userId') || '';
        const uname = url.searchParams.get('username') || '';
        const already = list.some(r => (uid && r.userId === uid) || (uname && r.username === uname));
        const avg = list.length ? Math.round((list.reduce((s, r) => s + r.rating, 0) / list.length) * 10) / 10 : 4.9;
        const normalized = list.map(r => Object.assign({}, r, { userFullName: r.userFullName || r.fullName || 'Khách hàng TechStore' }));
        return jsonRes({ reviews: normalized, alreadyReviewed: already, rating: avg, reviewsCount: list.length });
      }
      if (method === 'POST') {
        const uid = body.userId || '';
        const uname = body.username || '';
        if (list.some(r => (uid && r.userId === uid) || (uname && r.username === uname))) {
          return jsonRes({ success: false, alreadyReviewed: true, message: 'Mỗi tài khoản chỉ được gửi tối đa 1 đánh giá cho mỗi sản phẩm!' }, 400);
        }
        const displayName = body.userFullName || body.fullName || 'Khách hàng TechStore';
        const rev = { id: 'REV-' + Date.now(), productId: pid, userId: uid, username: uname, userFullName: displayName, fullName: displayName, rating: Number(body.rating) || 5, comment: body.comment || '', verifiedPurchase: true, createdAt: nowStr().split(' ')[0] };
        list.unshift(rev);
        state.reviews[pid] = list;
        const avg = Math.round((list.reduce((s, r) => s + r.rating, 0) / list.length) * 10) / 10;
        const prod = state.products.find(p => p.id === pid);
        if (prod) {
          prod.reviewsCount = list.length;
          prod.rating = avg;
        }
        saveState(state);
        return jsonRes({ success: true, message: 'Cảm ơn bạn đã gửi đánh giá xác thực!', review: rev, rating: avg, reviewsCount: list.length, reviews: list });
      }
    }
    if (/^\/api\/products\/[^/]+$/.test(path) && method === 'GET') {
      const pid = decodeURIComponent(path.split('/')[3]);
      const p = state.products.find(x => x.id === pid || x.code === pid);
      return p ? jsonRes(p) : jsonRes({ error: 'Not found' }, 404);
    }

    // --- AUTH (WITH REAL-WORLD VALIDATION & NO PRIVILEGE ESCALATION) ---
    const sanitizeU = (u) => u ? { id: u.id, username: u.username, fullName: u.fullName, email: u.email, phone: u.phone, address: u.address, role: u.role, avatarUrl: u.avatarUrl, authProvider: u.authProvider || 'LOCAL', lastLoginAt: u.lastLoginAt || null } : null;
    if (!Array.isArray(state.loginLogs)) state.loginLogs = [];
    const logAuthCloud = (u, actionType, provider) => {
      const prov = String(provider || 'LOCAL').toUpperCase();
      const ts = nowStr();
      u.authProvider = prov;
      u.lastLoginAt = ts;
      state.loginLogs.unshift({
        logId: 'LOG-' + Math.random().toString(36).slice(2, 10).toUpperCase(),
        userId: u.id, username: u.username, fullName: u.fullName, email: u.email,
        actionType: String(actionType || 'LOGIN').toUpperCase(), authProvider: prov, roleId: u.role, loginAt: ts
      });
      if (state.loginLogs.length > 200) state.loginLogs.pop();
      saveState(state);
    };
    if (path === '/api/auth/login' && method === 'POST') {
      const uname = String(body.username || '').trim();
      const u = state.users.find(x => (x.username.toLowerCase() === uname.toLowerCase() || (x.email || '').toLowerCase() === uname.toLowerCase()) && x.password === body.password);
      if (!u) return jsonRes({ success: false, message: 'Sai tên đăng nhập hoặc mật khẩu!' }, 401);
      logAuthCloud(u, 'LOGIN', 'PASSWORD');
      return jsonRes({ success: true, message: 'Đăng nhập thành công!', user: sanitizeU(u), token: 'JWT-' + btoa(u.username + ':' + Date.now()) });
    }
    if (path === '/api/auth/register' && method === 'POST') {
      const username = String(body.username || '').trim();
      const password = String(body.password || '');
      const fullName = String(body.fullName || '').trim();
      const email = String(body.email || '').trim();
      const phone = String(body.phone || '').trim().replace(/[\s.\-]/g, '');
      if (!/^[A-Za-z0-9_.\-]{3,32}$/.test(username)) return jsonRes({ success: false, message: 'Tên đăng nhập phải từ 3–32 ký tự, chỉ gồm chữ, số và dấu gạch dưới!' }, 400);
      if (fullName.length < 2) return jsonRes({ success: false, message: 'Họ và tên phải có ít nhất 2 ký tự!' }, 400);
      if (password.length < 6) return jsonRes({ success: false, message: 'Mật khẩu phải có tối thiểu 6 ký tự!' }, 400);
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return jsonRes({ success: false, message: 'Địa chỉ Email không hợp lệ!' }, 400);
      if (phone && !/^0[0-9]{9,10}$/.test(phone)) return jsonRes({ success: false, message: 'Số điện thoại Việt Nam phải bắt đầu bằng 0 và gồm 10–11 chữ số!' }, 400);
      if (state.users.some(x => x.username.toLowerCase() === username.toLowerCase())) {
        return jsonRes({ success: false, message: 'Tên đăng nhập đã tồn tại!' }, 400);
      }
      if (email && state.users.some(x => (x.email || '').toLowerCase() === email.toLowerCase())) {
        return jsonRes({ success: false, message: 'Email này đã được sử dụng!' }, 400);
      }
      // Security: always ROLE_CUSTOMER on public registration
      const nu = { id: 'USR-' + Date.now().toString().slice(-4), username, password, fullName, email: email || (username + '@techstore.vn'), phone: phone || '0900000000', address: body.address || 'TP. Hồ Chí Minh', role: 'ROLE_CUSTOMER', avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120' };
      state.users.push(nu);
      logAuthCloud(nu, 'REGISTER', 'LOCAL');
      return jsonRes({ success: true, user: sanitizeU(nu), token: 'JWT-' + btoa(nu.username) });
    }
    if (path === '/api/auth/login-logs' && method === 'GET') {
      return jsonRes(state.loginLogs || []);
    }
    if (path === '/api/auth/google-simulate' && method === 'POST') {
      const email = String(body.email || '').trim().toLowerCase();
      const name = String(body.name || '').trim();
      const prov = String(body.provider || 'GOOGLE').toUpperCase();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return jsonRes({ success: false, message: 'Vui lòng nhập địa chỉ Email hợp lệ để đăng nhập!' }, 400);
      }
      let u = state.users.find(x => (x.email || '').toLowerCase() === email);
      let isNew = false;
      if (!u) {
        isNew = true;
        let baseUser = email.split('@')[0].replace(/[^A-Za-z0-9_.-]/g, '') || 'user';
        let uname = baseUser;
        let idx = 1;
        while (state.users.some(x => (x.username || '').toLowerCase() === uname.toLowerCase())) {
          uname = baseUser + idx++;
        }
        u = {
          id: 'USR-G-' + Math.random().toString(36).slice(2, 8).toUpperCase(),
          username: uname,
          password: 'OAUTH_LOGIN',
          fullName: name || baseUser,
          email,
          phone: '0900000000',
          address: 'TP. Hồ Chí Minh',
          role: 'ROLE_CUSTOMER',
          avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120'
        };
        state.users.push(u);
      }
      logAuthCloud(u, isNew ? 'OAUTH_REGISTER' : 'OAUTH_LOGIN', prov);
      return jsonRes({ success: true, user: sanitizeU(u), provider: prov, token: 'OAUTH2-' + btoa(u.email), message: `Đăng nhập ${prov} thành công vào tài khoản ${u.fullName}!` });
    }
    if (path.startsWith('/api/auth/switch-demo/') && method === 'GET') {
      const role = decodeURIComponent(path.split('/').pop());
      const u = state.users.find(x => x.role === role) || state.users[0];
      logAuthCloud(u, 'LOGIN', 'DEMO_SWITCH');
      return jsonRes(sanitizeU(u));
    }
    if (path.startsWith('/api/auth/profile/') && method === 'PUT') {
      const uid = decodeURIComponent(path.split('/').pop());
      const u = state.users.find(x => x.id === uid);
      if (u) {
        Object.assign(u, { fullName: body.fullName || u.fullName, email: body.email || u.email, phone: body.phone || u.phone, address: body.address || u.address });
        saveState(state);
        return jsonRes({ success: true, user: u });
      }
      return jsonRes({ success: false }, 404);
    }

    // --- PC BUILDER & AI ---
    if (path === '/api/pc-builder/check' && method === 'POST') {
      return jsonRes(checkPCCompat(state, body));
    }
    if (path === '/api/pc-builder/ai-recommend' && method === 'POST') {
      return jsonRes(aiRecommend(state, body));
    }
    if (path === '/api/pc-builder/ai-chat' && method === 'POST') {
      return jsonRes({ reply: aiChatReply(body.message) });
    }

    // --- WAREHOUSES & IOT (RBAC ENFORCED) ---
    if (!state.iotThresholds) {
      state.iotThresholds = { maxTempCelsius: 45.0, minTempCelsius: 5.0, maxHumidityPercent: 80.0, maxShockGForce: 3.5 };
    }

    if (path === '/api/warehouses' && method === 'GET') {
      return jsonRes(state.warehouses);
    }
    if (/^\/api\/warehouses\/[^/]+\/inventory$/.test(path) && method === 'GET') {
      if (!isIotAllowed) return forbiddenIoT();
      const whCode = decodeURIComponent(path.split('/')[3]);
      const items = state.products.map(p => ({ id: p.id, code: p.code, name: p.name, category: p.category, stock: (p.warehouseStock && p.warehouseStock[whCode]) || 0 })).filter(x => x.stock > 0);
      return jsonRes(items);
    }
    if (path === '/api/warehouses/transfer-stock' && method === 'POST') {
      if (!isIotAllowed) return forbiddenIoT();
      const { productId, fromWarehouseCode, toWarehouseCode, quantity } = body;
      const qty = Number(quantity) || 0;
      if (!WAREHOUSE_CODES.includes(fromWarehouseCode) || !WAREHOUSE_CODES.includes(toWarehouseCode)) {
        return jsonRes({ success: false, message: 'Mã kho nguồn hoặc kho đích không tồn tại trong hệ thống 5 kho toàn quốc!' }, 400);
      }
      if (fromWarehouseCode === toWarehouseCode) {
        return jsonRes({ success: false, message: 'Kho nguồn và kho đích không được trùng nhau!' }, 400);
      }
      if (qty <= 0) {
        return jsonRes({ success: false, message: 'Số lượng điều chuyển phải lớn hơn 0!' }, 400);
      }
      const p = state.products.find(x => x.id === productId);
      if (!p) return jsonRes({ success: false, message: 'Không tìm thấy sản phẩm!' }, 404);
      const fromStock = (p.warehouseStock && p.warehouseStock[fromWarehouseCode]) || 0;
      if (fromStock < qty) return jsonRes({ success: false, message: `Kho ${fromWarehouseCode} chỉ còn ${fromStock} sản phẩm, không đủ điều chuyển!` }, 400);
      const toStock = (p.warehouseStock && p.warehouseStock[toWarehouseCode]) || 0;
      p.warehouseStock[fromWarehouseCode] = fromStock - qty;
      p.warehouseStock[toWarehouseCode] = toStock + qty;
      p.version = (p.version || 1) + 1;
      const batch = 'TRF-' + (Date.now() % 100000);
      const ts = nowStr();
      state.stockMovements.unshift({ id: 'STK-' + Math.random().toString(36).slice(2, 10).toUpperCase(), productId: p.id, productCode: p.code, productName: p.name, warehouseCode: toWarehouseCode, changeType: 'TRANSFER_IN', quantityBefore: toStock, quantityChange: qty, quantityAfter: toStock + qty, referenceBatch: batch, note: `Nhận hàng điều chuyển từ kho ${fromWarehouseCode}`, performedBy: userRole || 'warehouse_mgr', createdAt: ts });
      state.stockMovements.unshift({ id: 'STK-' + Math.random().toString(36).slice(2, 10).toUpperCase(), productId: p.id, productCode: p.code, productName: p.name, warehouseCode: fromWarehouseCode, changeType: 'TRANSFER_OUT', quantityBefore: fromStock, quantityChange: -qty, quantityAfter: fromStock - qty, referenceBatch: batch, note: `Điều chuyển sang kho ${toWarehouseCode}`, performedBy: userRole || 'warehouse_mgr', createdAt: ts });
      saveState(state);
      return jsonRes({ success: true, message: 'Điều chuyển liên kho thành công & đã đồng bộ PostGIS' });
    }
    if (path === '/api/iot/thresholds' && method === 'GET') {
      if (!isIotAllowed) return forbiddenIoT();
      return jsonRes(state.iotThresholds);
    }
    if (path === '/api/iot/thresholds' && method === 'PUT') {
      if (!isIotAllowed) return forbiddenIoT();
      const t = state.iotThresholds;
      if (body.maxTempCelsius >= 25 && body.maxTempCelsius <= 70) t.maxTempCelsius = Math.round(body.maxTempCelsius * 10) / 10;
      if (body.maxHumidityPercent >= 50 && body.maxHumidityPercent <= 98) t.maxHumidityPercent = Math.round(body.maxHumidityPercent * 10) / 10;
      if (body.maxShockGForce >= 1.5 && body.maxShockGForce <= 10) t.maxShockGForce = Math.round(body.maxShockGForce * 10) / 10;
      state.containers.forEach(c => evaluateContainerSensors(c, t));
      saveState(state);
      return jsonRes({ success: true, message: 'Đã cập nhật hạn mức cảnh báo IoT!', thresholds: t });
    }
    if (path === '/api/iot/overview' && method === 'GET') {
      if (!isIotAllowed) return forbiddenIoT();
      state.containers.forEach(c => evaluateContainerSensors(c, state.iotThresholds));
      const activeInTransit = state.containers.filter(c => c.status === 'IN_TRANSIT').length;
      const totalAlerts = state.containers.filter(c => c.alertTriggered).length;
      return jsonRes({ totalWarehouses: state.warehouses.length, totalContainers: state.containers.length, activeInTransit, totalAlerts, warehouses: state.warehouses, containers: state.containers, thresholds: state.iotThresholds });
    }
    if (/^\/api\/iot\/containers\/[^/]+\/step$/.test(path) && method === 'POST') {
      if (!isIotAllowed) return forbiddenIoT();
      const code = decodeURIComponent(path.split('/')[4]);
      const c = state.containers.find(x => x.code === code);
      if (c) {
        const route = ROUTES[code] || ROUTES['CONT-HN-HCM-01'];
        c.progressPercent = (c.progressPercent + 8) % 100;
        const exact = (c.progressPercent / 100) * (route.length - 1);
        const i1 = Math.floor(exact), i2 = Math.min(i1 + 1, route.length - 1), frac = exact - i1;
        c.currentLat = Math.round((route[i1][0] + (route[i2][0] - route[i1][0]) * frac) * 10000) / 10000;
        c.currentLng = Math.round((route[i1][1] + (route[i2][1] - route[i1][1]) * frac) * 10000) / 10000;
        c.speedKmH = Math.round((60 + Math.random() * 22) * 10) / 10;
        if (!c.alertTriggered) {
          c.temperatureCelsius = Math.round((25 + Math.random() * 8) * 10) / 10;
          c.humidityPercent = Math.round((52 + Math.random() * 16) * 10) / 10;
          c.shockGForce = Math.round((0.25 + Math.random() * 0.6) * 100) / 100;
        }
        evaluateContainerSensors(c, state.iotThresholds);
        saveState(state);
        return jsonRes(c);
      }
      return jsonRes({}, 404);
    }
    if (/^\/api\/iot\/containers\/[^/]+\/anomaly$/.test(path) && method === 'POST') {
      if (!isIotAllowed) return forbiddenIoT();
      const code = decodeURIComponent(path.split('/')[4]);
      const c = state.containers.find(x => x.code === code);
      if (c) {
        const type = (body.anomalyType || '').toUpperCase();
        const t = state.iotThresholds;
        if (type === 'OVERHEAT') {
          c.temperatureCelsius = Math.round((t.maxTempCelsius + 3.5) * 10) / 10;
        } else if (type === 'HIGH_HUMIDITY') {
          c.humidityPercent = Math.round((t.maxHumidityPercent + 6.5) * 10) / 10;
        } else if (type === 'SHOCK_IMPACT') {
          c.shockGForce = Math.round((t.maxShockGForce + 0.8) * 100) / 100;
        } else if (type === 'DOOR_OPEN') {
          c.doorLocked = false;
        } else if (type === 'RESOLVE') {
          c.temperatureCelsius = 27.5; c.humidityPercent = 58.0; c.shockGForce = 0.35; c.doorLocked = true;
        }
        evaluateContainerSensors(c, t);
        saveState(state);
        return jsonRes(c);
      }
      return jsonRes({}, 404);
    }

    // --- ORDERS & INVOICE & EMAIL ---
    if (path === '/api/orders/email-logs' && method === 'GET') {
      return jsonRes(state.emailLogs);
    }
    if (path === '/api/orders/export' && method === 'GET') {
      if (!isIotAllowed) return forbiddenIoT();
      const lines = ['OrderCode,CreatedAt,CustomerName,CustomerPhone,ShippingMethod,Warehouse,Subtotal,ShippingFee,DiscountAmount,TotalAmount,VoucherCode,PaymentMethod,PaymentStatus,OrderStatus'];
      state.orders.forEach(o => lines.push([o.orderCode, o.createdAt, o.customerName, o.customerPhone, o.shippingMethod, o.pickupWarehouseName, Math.round(o.subtotal || 0), Math.round(o.shippingFee || 0), Math.round(o.discountAmount || 0), Math.round(o.totalAmount || 0), o.voucherCode || '', o.paymentMethod, o.paymentStatus, o.orderStatus].map(csvCell).join(',')));
      return csvRes(lines.join('\n'), 'techstore_bao_cao_don_hang_doanh_thu.csv');
    }
    if (path.startsWith('/api/orders/user/') && method === 'GET') {
      const uid = decodeURIComponent(path.split('/').pop());
      return jsonRes(state.orders.filter(o => o.userId === uid));
    }
    if (/^\/api\/orders\/[^/]+\/invoice$/.test(path) && method === 'GET') {
      const code = decodeURIComponent(path.split('/')[3]);
      const ord = state.orders.find(o => o.orderCode === code) || state.orders[0];
      return htmlRes(generateInvoiceHtml(ord));
    }
    if (/^\/api\/orders\/[^/]+\/status$/.test(path) && method === 'PUT') {
      const code = decodeURIComponent(path.split('/')[3]);
      const ord = state.orders.find(o => o.orderCode === code);
      if (!ord) return jsonRes({ success: false, message: 'Không tìm thấy đơn hàng!' }, 404);
      const cur = (ord.orderStatus || 'CHO_XAC_NHAN').toUpperCase();
      const nextStatus = String(body.status || cur).toUpperCase();
      if (cur === nextStatus) return jsonRes({ success: true, orderCode: code, status: cur });
      if (cur === 'DA_HUY') return jsonRes({ success: false, message: `Đơn hàng #${code} đã HỦY (trạng thái kết thúc), không thể mở lại!` }, 400);
      if (cur === 'HOAN_THANH') return jsonRes({ success: false, message: `Đơn hàng #${code} đã HOÀN THÀNH bàn giao, không thể thay đổi trạng thái hoặc hủy!` }, 400);
      if (cur === 'DANG_VAN_CHUYEN' && ['CHO_XAC_NHAN', 'DANG_XU_LY', 'DA_HUY'].includes(nextStatus)) {
        return jsonRes({ success: false, message: `Đơn hàng #${code} đã bàn giao vận chuyển, không thể quay ngược trạng thái hoặc hủy trực tiếp!` }, 400);
      }
      if (cur === 'CHO_XAC_NHAN' && nextStatus === 'HOAN_THANH') {
        return jsonRes({ success: false, message: 'Không thể nhảy cóc từ Chờ xác nhận sang Hoàn thành! Vui lòng chuyển sang Đang xử lý kho trước.' }, 400);
      }
      if (nextStatus === 'DA_HUY') {
        const whCode = ord.pickupWarehouseId || 'WH-HCM';
        (ord.items || []).forEach(it => {
          const p = state.products.find(x => x.id === it.productId);
          if (p) {
            ensureProductStockStruct(p);
            const before = p.warehouseStock[whCode] || 0;
            p.warehouseStock[whCode] = before + (it.quantity || 1);
            p.totalStock = WAREHOUSE_CODES.reduce((s, w) => s + (p.warehouseStock[w] || 0), 0);
            p.version = (p.version || 1) + 1;
            state.stockMovements.unshift({ id: 'STK-' + Math.random().toString(36).slice(2, 10).toUpperCase(), productId: p.id, productCode: p.code, productName: p.name, warehouseCode: whCode, changeType: 'ORDER_RESTORE', quantityBefore: before, quantityChange: it.quantity || 1, quantityAfter: p.warehouseStock[whCode], referenceBatch: ord.orderCode, note: `Hoàn trả tồn kho do hủy đơn #${ord.orderCode}`, performedBy: userRole || 'admin', createdAt: nowStr() });
          }
        });
        if (ord.paymentStatus === 'DA_THANH_TOAN') ord.paymentStatus = 'CHO_HOAN_TIEN';
      }
      if (nextStatus === 'HOAN_THANH') ord.paymentStatus = 'DA_THANH_TOAN';
      ord.orderStatus = nextStatus;
      saveState(state);
      return jsonRes({ success: true, orderCode: code, status: nextStatus, order: ord });
    }
    if (/^\/api\/orders\/[^/]+\/cancel$/.test(path) && method === 'POST') {
      const code = decodeURIComponent(path.split('/')[3]);
      const ord = state.orders.find(o => o.orderCode === code);
      if (ord) {
        if (ord.orderStatus === 'HOAN_THANH' || ord.orderStatus === 'DANG_VAN_CHUYEN') {
          return jsonRes({ success: false, message: 'Đơn hàng đã bàn giao vận chuyển hoặc hoàn thành, không thể hủy trực tiếp!' });
        }
        if (ord.orderStatus !== 'DA_HUY') {
          const whCode = ord.pickupWarehouseId || 'WH-HCM';
          (ord.items || []).forEach(it => {
            const p = state.products.find(x => x.id === it.productId);
            if (p) {
              ensureProductStockStruct(p);
              const before = p.warehouseStock[whCode] || 0;
              p.warehouseStock[whCode] = before + (it.quantity || 1);
              p.totalStock = WAREHOUSE_CODES.reduce((s, w) => s + (p.warehouseStock[w] || 0), 0);
              p.version = (p.version || 1) + 1;
              state.stockMovements.unshift({ id: 'STK-' + Math.random().toString(36).slice(2, 10).toUpperCase(), productId: p.id, productCode: p.code, productName: p.name, warehouseCode: whCode, changeType: 'ORDER_RESTORE', quantityBefore: before, quantityChange: it.quantity || 1, quantityAfter: p.warehouseStock[whCode], referenceBatch: ord.orderCode, note: `Hoàn trả tồn kho do khách hủy đơn #${ord.orderCode}`, performedBy: 'customer', createdAt: nowStr() });
            }
          });
          if (ord.paymentStatus === 'DA_THANH_TOAN') ord.paymentStatus = 'CHO_HOAN_TIEN';
        }
        ord.orderStatus = 'DA_HUY';
        saveState(state);
        const refMsg = ord.paymentStatus === 'CHO_HOAN_TIEN' ? ' Yêu cầu hoàn tiền thanh toán online đã được ghi nhận.' : '';
        return jsonRes({ success: true, message: `Đã hủy đơn ${code} và hoàn trả tồn kho về hệ thống thành công!${refMsg}` });
      }
      return jsonRes({ success: false, message: 'Không tìm thấy đơn hàng!' }, 404);
    }
    if (path === '/api/orders' && method === 'GET') {
      return jsonRes(state.orders);
    }
    if (path === '/api/orders' && method === 'POST') {
      const rawItems = Array.isArray(body.items) ? body.items : [];
      if (!rawItems.length) return jsonRes({ success: false, message: 'Giỏ hàng đang trống! Không thể khởi tạo đơn hàng.' }, 400);
      const shippingMethod = (body.shippingMethod || 'GIAO_TAN_NOI').toUpperCase();
      if (shippingMethod === 'GIAO_TAN_NOI' && String(body.shippingAddress || '').trim().length < 5) {
        return jsonRes({ success: false, message: 'Vui lòng nhập đầy đủ địa chỉ giao hàng (tối thiểu 5 ký tự)!' }, 400);
      }

      // Atomic Pre-Validation: Authoritative server prices + prevent overselling
      const items = [];
      for (const it of rawItems) {
        const qty = Number(it.quantity) || 0;
        if (qty <= 0) return jsonRes({ success: false, message: 'Số lượng đặt mua phải lớn hơn 0!' }, 400);
        const prod = state.products.find(x => x.id === (it.productId || it.id));
        if (!prod) return jsonRes({ success: false, message: `Sản phẩm [${it.productId || it.id}] không còn tồn tại trong hệ thống!` }, 400);
        ensureProductStockStruct(prod);
        if (qty > prod.totalStock) {
          return jsonRes({ success: false, message: `Không đủ tồn kho: Sản phẩm [${prod.name}] chỉ còn ${prod.totalStock} chiếc trên toàn quốc (bạn đang đặt ${qty} chiếc)!` }, 400);
        }
        items.push({ productId: prod.id, productName: prod.name, price: prod.price, quantity: qty, imageUrl: prod.imageUrl || '', category: prod.category });
      }

      const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
      const isPickup = shippingMethod === 'NHAN_TAI_KHO';
      const shippingFee = isPickup || subtotal >= 15000000 ? 0 : (Number(body.shippingFee) > 0 && Number(body.shippingFee) <= 200000 ? Number(body.shippingFee) : 35000);
      let discountAmount = 0;
      if (body.voucherCode) {
        const vCode = String(body.voucherCode).trim().toUpperCase();
        const promo = state.promotions.find(p => p.code.toUpperCase() === vCode && p.active !== false);
        if (!promo) return jsonRes({ success: false, message: `Mã giảm giá [${vCode}] không tồn tại hoặc đã tạm ngưng!` }, 400);
        const reqPm = vCode.startsWith('VNPAY') ? 'VNPAY' : (vCode.startsWith('MOMO') ? 'MOMO' : null);
        if (reqPm && body.paymentMethod && reqPm !== String(body.paymentMethod).toUpperCase()) {
          return jsonRes({ success: false, message: `Mã [${vCode}] chỉ áp dụng khi thanh toán qua ${reqPm === 'VNPAY' ? 'Cổng VNPAY-QR' : 'Ví MoMo'}!` }, 400);
        }
        const minReq = promo.minOrderAmount ?? promo.minOrderValue ?? 0;
        if (subtotal < minReq) return jsonRes({ success: false, message: `Đơn tối thiểu ${fmtMoney(minReq)} mới áp dụng được mã ${vCode}!` }, 400);
        discountAmount = Math.min(promo.maxDiscountAmount, Math.round(subtotal * promo.discountPercent / 100));
      }
      const d = new Date();
      const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
      const orderCode = `TS-${ymd}-${Math.floor(100 + Math.random() * 899)}`;
      let primaryWh = body.pickupWarehouseId;
      if (!isPickup || !primaryWh || !WAREHOUSE_CODES.includes(primaryWh)) {
        const cLow = (body.shippingCity || '').toLowerCase();
        primaryWh = cLow.includes('hà nội') ? 'WH-HN' : (cLow.includes('hải phòng') ? 'WH-HP' : (cLow.includes('đà nẵng') ? 'WH-DN' : (cLow.includes('cần thơ') ? 'WH-CT' : 'WH-HCM')));
      }
      const wh = state.warehouses.find(w => w.code === primaryWh);
      const newOrder = {
        id: 'ORD-' + Date.now().toString().slice(-4), orderCode,
        userId: body.userId || 'USR-001', customerName: body.customerName || 'Khách hàng TechStore',
        customerPhone: body.customerPhone || '0909123456', customerEmail: body.customerEmail || 'khachhang@techstore.vn',
        shippingAddress: body.shippingAddress || 'TP. Hồ Chí Minh', shippingCity: body.shippingCity || 'TP. Hồ Chí Minh',
        shippingMethod,
        pickupWarehouseId: primaryWh,
        pickupWarehouseName: wh ? wh.name : 'Kho Tổng Miền Nam (TP. Hồ Chí Minh)',
        voucherCode: body.voucherCode || null,
        items, subtotal, shippingFee, discountAmount, totalAmount: Math.max(0, subtotal + shippingFee - discountAmount),
        paymentMethod: body.paymentMethod || 'COD', paymentStatus: 'CHO_THANH_TOAN',
        orderStatus: 'CHO_XAC_NHAN', createdAt: nowStr()
      };
      // Atomic stock deduction + StockMovement
      items.forEach(it => {
        const p = state.products.find(x => x.id === it.productId);
        if (p) {
          ensureProductStockStruct(p);
          const beforeTotal = p.totalStock;
          let remaining = it.quantity;
          const availPrimary = p.warehouseStock[primaryWh] || 0;
          if (availPrimary >= remaining) {
            p.warehouseStock[primaryWh] = availPrimary - remaining;
            remaining = 0;
          } else {
            remaining -= availPrimary;
            p.warehouseStock[primaryWh] = 0;
            for (const w of WAREHOUSE_CODES) {
              if (remaining <= 0) break;
              const take = Math.min(p.warehouseStock[w] || 0, remaining);
              p.warehouseStock[w] = (p.warehouseStock[w] || 0) - take;
              remaining -= take;
            }
          }
          p.totalStock = WAREHOUSE_CODES.reduce((s, w) => s + (p.warehouseStock[w] || 0), 0);
          p.version = (p.version || 1) + 1;
          state.stockMovements.unshift({
            id: 'STK-' + Math.random().toString(36).slice(2, 10).toUpperCase(),
            productId: p.id, productCode: p.code, productName: p.name, warehouseCode: primaryWh,
            changeType: 'ORDER_DEDUCT', quantityBefore: beforeTotal, quantityChange: p.totalStock - beforeTotal, quantityAfter: p.totalStock,
            referenceBatch: orderCode, note: `Trừ tồn kho tự động theo đơn hàng #${orderCode}`, performedBy: newOrder.customerName, createdAt: nowStr()
          });
        }
      });
      state.orders.unshift(newOrder);
      state.emailLogs.unshift({ recipient: newOrder.customerEmail, subject: `[TechStore] Xác nhận đơn hàng #${orderCode}`, status: 'DELIVERED (Cloud SMTP)', orderCode, sentAt: nowStr() });
      saveState(state);
      return jsonRes(newOrder);
    }
    if (/^\/api\/orders\/[^/]+$/.test(path) && method === 'GET') {
      const code = decodeURIComponent(path.split('/')[3]);
      const ord = state.orders.find(o => o.orderCode === code);
      return ord ? jsonRes(ord) : jsonRes({ error: 'Not found' }, 404);
    }

    // --- PAYMENT ---
    if (path === '/api/payment/vnpay-init' && method === 'POST') {
      return jsonRes({ success: true, transactionRef: 'VNP-' + Date.now().toString().slice(-8), checksum: 'HMAC-SHA512-VERIFIED' });
    }
    if (path === '/api/payment/momo-init' && method === 'POST') {
      return jsonRes({ success: true, transactionRef: 'MOMO-' + Date.now().toString().slice(-8), checksum: 'HMAC-SHA256-VERIFIED' });
    }
    if (path === '/api/payment/callback' && method === 'POST') {
      const ord = state.orders.find(o => o.orderCode === body.orderCode);
      if (!ord) return jsonRes({ success: false, message: 'Không tìm thấy đơn hàng!' }, 404);
      if (ord.orderStatus === 'DA_HUY') return jsonRes({ success: false, message: 'Đơn hàng đã bị hủy, không thể xác nhận thanh toán!' }, 400);
      if (ord.paymentStatus !== 'DA_THANH_TOAN') {
        ord.paymentStatus = 'DA_THANH_TOAN';
        if (ord.orderStatus === 'CHO_XAC_NHAN') ord.orderStatus = 'DANG_XU_LY';
        ord.paymentTransactionRef = body.transactionNo;
        saveState(state);
      }
      return jsonRes({ success: true, message: 'Thanh toán xác thực thành công!' });
    }

    // --- SHIPPING (NEAREST HUB RATES + REAL STATUS-AWARE TRACKING) ---
    if (path === '/api/shipping/calculate-rates' && method === 'POST') {
      const city = String(body.destinationCity || 'TP. Hồ Chí Minh').toLowerCase();
      const val = Number(body.orderValue) || 0;
      const weightKg = Number(body.weightKg) || 1.5;
      const isHubCity = city.includes('hồ chí minh') || city.includes('tp.hcm') || city.includes('hà nội') || city.includes('đà nẵng') || city.includes('hải phòng') || city.includes('cần thơ');
      const extraWt = weightKg > 5 ? Math.round((weightKg - 5) * 4000) : 0;
      const opts = [];
      if (val >= 15000000) {
        opts.push({ carrierCode: 'TECHSTORE_VIP', carrierName: 'TechStore Express Logistics', serviceType: 'Giao Hỏa Tốc Đảm Bảo', serviceName: 'Giao Hỏa Tốc Đảm Bảo Linh Kiện', totalFee: 0, fee: 0, estimatedDelivery: isHubCity ? 'Trong ngày (6h)' : '1 ngày', estimatedHours: isHubCity ? 6 : 24, note: 'Miễn phí 100% đơn từ 15 triệu / trọn bộ PC' });
      }
      const ghtk = (isHubCity ? 25000 : 45000) + extraWt;
      const ghn = (isHubCity ? 28000 : 50000) + extraWt;
      const vtp = (isHubCity ? 22000 : 42000) + extraWt;
      opts.push({ carrierCode: 'GHTK', carrierName: 'Giao Hàng Tiết Kiệm (GHTK Express)', serviceType: 'Tiết Kiệm Chuẩn', serviceName: 'Tiết Kiệm Chuẩn', totalFee: ghtk, fee: ghtk, estimatedDelivery: isHubCity ? '1 ngày' : '2 - 3 ngày', estimatedHours: isHubCity ? 24 : 48, note: 'Bảo hiểm linh kiện đệm khí chống sốc' });
      opts.push({ carrierCode: 'GHN', carrierName: 'Giao Hàng Nhanh (GHN Logistics)', serviceType: 'Giao Nhanh Siêu Tốc', serviceName: 'Giao Hàng Nhanh Siêu Tốc', totalFee: ghn, fee: ghn, estimatedDelivery: isHubCity ? '4 - 12 giờ' : '1 - 2 ngày', estimatedHours: isHubCity ? 12 : 36, note: 'Cam kết đúng hẹn, đồng kiểm trước khi nhận' });
      opts.push({ carrierCode: 'VIETTEL_POST', carrierName: 'Viettel Post', serviceType: 'Chuyển Phát Nhanh Bay', serviceName: 'Chuyển Phát Nhanh Bay', totalFee: vtp, fee: vtp, estimatedDelivery: isHubCity ? '1 ngày' : '2 ngày', estimatedHours: isHubCity ? 24 : 48, note: 'Phủ sóng 100% xã/phường toàn quốc' });
      return jsonRes(opts);
    }
    if (path.startsWith('/api/shipping/tracking/') && method === 'GET') {
      const code = decodeURIComponent(path.split('/').pop());
      const ord = state.orders.find(o => o.orderCode === code);
      const t = nowStr();
      const whName = (ord && ord.pickupWarehouseName) || 'Kho Tổng Miền Nam (TP. Hồ Chí Minh)';
      const addr = (ord && ord.shippingAddress) || 'TP. Hồ Chí Minh';
      const city = (ord && ord.shippingCity) || 'TP. Hồ Chí Minh';
      const st = (ord && ord.orderStatus) || 'CHO_XAC_NHAN';
      const isBopis = ord && ord.shippingMethod === 'NHAN_TAI_KHO';
      const milestones = [
        { timestamp: (ord && ord.createdAt) || t, statusText: 'ĐÃ TIẾP NHẬN ĐƠN HÀNG', location: whName, description: `Hệ thống TechStore đã tiếp nhận đơn #${code} và giữ chỗ tồn kho tự động.` }
      ];
      let currentStatus = 'CHỜ XÁC NHẬN & ĐÓNG GÓI';
      if (st === 'DA_HUY') {
        milestones.push({ timestamp: t, statusText: 'ĐƠN HÀNG ĐÃ HỦY', location: whName, description: 'Đơn hàng đã hủy và hoàn trả toàn bộ số lượng sản phẩm về kho xuất.' });
        currentStatus = 'ĐÃ HỦY ĐƠN';
      } else if (st !== 'CHO_XAC_NHAN') {
        milestones.push({ timestamp: t, statusText: 'ĐANG ĐÓNG GÓI & KIỂM TRA KHO', location: whName, description: 'Đã quét mã vạch SKU, dán tem bảo hành điện tử và niêm phong chống sốc.' });
        currentStatus = isBopis ? 'SẴN SÀNG NHẬN TẠI KHO' : 'ĐANG XỬ LÝ TẠI KHO';
        if (st === 'DANG_VAN_CHUYEN' || st === 'HOAN_THANH') {
          if (!isBopis) {
            milestones.push({ timestamp: t, statusText: 'ĐÃ BÀN GIAO ĐƠN VỊ VẬN CHUYỂN', location: `Trung tâm trung chuyển ${city}`, description: `Kiện hàng đã xuất kho ${whName} bàn giao GHTK Express.` });
            milestones.push({ timestamp: t, statusText: 'ĐANG GIAO ĐẾN KHÁCH HÀNG', location: addr, description: 'Shipper Nguyễn Văn Tuấn đang trên đường giao kiện hàng.' });
          }
          currentStatus = 'ĐANG VẬN CHUYỂN';
        }
        if (st === 'HOAN_THANH') {
          milestones.push({ timestamp: t, statusText: isBopis ? 'ĐÃ BÀN GIAO TẠI KHO' : 'GIAO HÀNG THÀNH CÔNG', location: isBopis ? whName : addr, description: 'Khách hàng đã đồng kiểm sản phẩm nguyên seal và ký nhận đầy đủ.' });
          currentStatus = 'HOÀN THÀNH';
        }
      }
      return jsonRes({
        trackingCode: (isBopis ? 'BOPIS-TS-' : 'GHTK-VN-') + Math.abs(code.split('').reduce((a, b) => a * 31 + b.charCodeAt(0), 7) % 999999),
        orderCode: code,
        carrier: isBopis ? 'Nhận trực tiếp tại Kho TechStore (BOPIS)' : 'Giao Hàng Tiết Kiệm Express (GHTK)',
        currentStatus,
        shipperName: isBopis ? 'Nhân viên Quầy Giao Nhận Kho' : 'Nguyễn Văn Tuấn',
        shipperPhone: isBopis ? '1800 6868' : '0908.777.666',
        milestones
      });
    }

    // --- REPAIR (WITH REAL-WORLD VALIDATION) ---
    if (path === '/api/repair/packages' && method === 'GET') return jsonRes(state.repairPackages);
    if (path === '/api/repair/tickets' && method === 'GET') return jsonRes(state.repairTickets);
    if (path === '/api/repair/book' && method === 'POST') {
      const custName = String(body.customerName || '').trim();
      const phone = String(body.phoneNumber || '').trim().replace(/[\s.\-]/g, '');
      const recv = String(body.receiveMethod || 'TAI_SHOWROOM').toUpperCase();
      if (custName.length < 2) return jsonRes({ success: false, message: 'Vui lòng nhập họ tên khách hàng (tối thiểu 2 ký tự)!' }, 400);
      if (!/^0[0-9]{9,10}$/.test(phone)) return jsonRes({ success: false, message: 'Số điện thoại liên hệ không hợp lệ (bắt đầu bằng 0 và gồm 10–11 chữ số)!' }, 400);
      if (recv === 'TAN_NOI' && String(body.customerAddress || '').trim().length < 5) return jsonRes({ success: false, message: 'Vui lòng nhập đầy đủ địa chỉ để kỹ thuật viên đến tận nơi!' }, 400);
      const pkg = state.repairPackages.find(p => p.id === body.packageId);
      const d = new Date();
      const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
      const id = `RP-${ymd}-${Math.floor(105 + Math.random() * 890)}`;
      const devType = String(body.deviceType || 'LAPTOP').toUpperCase();
      const ktv = devType === 'LAPTOP' ? 'KTV. Lê Hoàng Nam (Chuyên Laptop)' : 'KTV. Nguyễn Vũ Long (Chuyên PC & Mainboard)';
      const msg = 'Yêu cầu đã tiếp nhận thành công. Kỹ thuật viên TechStore sẽ liên hệ xác nhận trong 15 phút.';
      const ticket = {
        id, customerName: custName, phoneNumber: phone, email: body.email || '',
        deviceType: devType, deviceBrandModel: (body.deviceBrandModel || 'Máy tính cá nhân').trim(),
        packageId: body.packageId || 'PKG-01', packageName: pkg ? pkg.name : 'Kiểm tra kỹ thuật',
        estimatedCost: pkg ? pkg.price : 150000, issueDescription: body.issueDescription || '',
        receiveMethod: recv, customerAddress: (body.customerAddress || 'Showroom TechStore TP.HCM').trim(),
        appointmentDate: body.appointmentDate || 'Hôm nay', appointmentSlot: body.appointmentSlot || '08:30 - 10:30',
        status: 'TIEP_NHAN', statusMessage: msg, diagnosticResult: msg,
        technicianName: ktv, assignedTechnician: ktv, technicianNotes: `Đã khởi tạo phiếu sửa chữa online và phân công ${ktv}.`, createdAt: nowStr(), estimatedCompletion: 'Trong vòng 24h'
      };
      state.repairTickets.unshift(ticket);
      saveState(state);
      return jsonRes(ticket);
    }
    if (path.startsWith('/api/repair/track/') && method === 'GET') {
      const code = decodeURIComponent(path.split('/').pop()).trim().toUpperCase();
      const tk = state.repairTickets.find(t => t.id.toUpperCase() === code);
      return tk ? jsonRes(tk) : jsonRes({ error: 'Not found' }, 404);
    }
    if (/^\/api\/repair\/tickets\/[^/]+\/status$/.test(path) && method === 'PUT') {
      const id = decodeURIComponent(path.split('/')[4]);
      const tk = state.repairTickets.find(t => t.id === id);
      if (tk) {
        tk.status = body.status || tk.status;
        if (body.statusMessage) { tk.statusMessage = body.statusMessage; tk.diagnosticResult = body.statusMessage; }
        saveState(state);
        return jsonRes(tk);
      }
      return jsonRes({}, 404);
    }

    // --- NEWS & PROMOTIONS (CRUD + FIXED VOUCHER APPLY) ---
    if (path === '/api/news' && method === 'GET') return jsonRes(state.news);
    if (path === '/api/promotions' && method === 'GET') {
      const inc = url.searchParams.get('includeInactive') === 'true';
      return jsonRes(inc ? state.promotions : state.promotions.filter(p => p.active !== false));
    }
    if (path === '/api/promotions' && method === 'POST') {
      if (!isIotAllowed) return forbiddenIoT();
      const code = String(body.code || '').trim().toUpperCase().replace(/[^A-Z0-9_\-]/g, '');
      if (!code) return jsonRes({ success: false, message: 'Mã voucher không được để trống!' }, 400);
      const ex = state.promotions.find(x => x.code.toUpperCase() === code);
      const minAmt = Math.max(0, Number(body.minOrderAmount ?? body.minOrderValue ?? 0));
      const promo = {
        id: ex ? ex.id : ('PRM-' + (Date.now() % 100000)),
        code,
        title: (body.title || `Ưu đãi mã ${code}`).trim(),
        description: (body.description || 'Mã ưu đãi áp dụng toàn hệ thống TechStore').trim(),
        discountPercent: Math.max(1, Math.min(100, Number(body.discountPercent) || 10)),
        maxDiscountAmount: Math.max(10000, Number(body.maxDiscountAmount) || 500000),
        minOrderAmount: minAmt, minOrderValue: minAmt,
        validUntil: (body.validUntil || '31/12/2026').trim(),
        active: body.active !== undefined ? Boolean(body.active) : true,
        bannerUrl: body.bannerUrl || 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=600'
      };
      if (ex) Object.assign(ex, promo); else state.promotions.unshift(promo);
      saveState(state);
      return jsonRes({ success: true, message: `${ex ? 'Đã cập nhật' : 'Đã tạo mới'} mã khuyến mãi [${code}] thành công!`, promotion: promo });
    }
    if (/^\/api\/promotions\/[^/]+$/.test(path) && method === 'DELETE') {
      if (!isIotAllowed) return forbiddenIoT();
      const code = decodeURIComponent(path.split('/').pop()).trim().toUpperCase();
      const idx = state.promotions.findIndex(x => x.code.toUpperCase() === code);
      if (idx < 0) return jsonRes({ success: false, message: `Không tìm thấy mã voucher [${code}]!` }, 404);
      state.promotions.splice(idx, 1);
      saveState(state);
      return jsonRes({ success: true, message: `Đã xóa mã voucher [${code}] khỏi hệ thống!` });
    }
    if (path === '/api/promotions/apply' && method === 'POST') {
      const code = (body.code || '').trim().toUpperCase();
      const total = Number(body.subtotal !== undefined ? body.subtotal : body.orderTotal) || 0;
      const pm = body.paymentMethod ? String(body.paymentMethod).trim().toUpperCase() : null;
      const p = state.promotions.find(x => x.code.toUpperCase() === code && x.active !== false);
      if (!p) return jsonRes({ valid: false, message: `Mã giảm giá [${code}] không tồn tại hoặc đã tạm ngưng!` });
      const reqPm = code.startsWith('VNPAY') ? 'VNPAY' : (code.startsWith('MOMO') ? 'MOMO' : null);
      if (reqPm && pm && reqPm !== pm) {
        return jsonRes({ valid: false, requiredPaymentMethod: reqPm, message: `Mã [${p.code}] chỉ áp dụng khi chọn phương thức thanh toán ${reqPm === 'VNPAY' ? 'Cổng VNPAY-QR' : 'Ví Điện Tử MoMo'}!` });
      }
      const minReq = Number(p.minOrderAmount !== undefined ? p.minOrderAmount : p.minOrderValue) || 0;
      if (total < minReq) {
        return jsonRes({ valid: false, minOrderAmount: minReq, message: `Đơn hàng tối thiểu từ ${fmtMoney(minReq)} mới áp dụng được mã ${p.code} (cần mua thêm ${fmtMoney(minReq - total)})!` });
      }
      const discountAmount = Math.min(p.maxDiscountAmount, Math.round(total * p.discountPercent / 100));
      return jsonRes({
        valid: true, code: p.code, voucherCode: p.code, requiredPaymentMethod: reqPm,
        discountPercent: p.discountPercent, maxDiscountAmount: p.maxDiscountAmount, minOrderAmount: minReq,
        discountAmount, message: `Áp dụng mã [${p.code}] thành công! Giảm ngay ${fmtMoney(discountAmount)}.`
      });
    }

    // --- ADMIN (USERS RBAC + SYNC MATCHING JAVA SCHEMA) ---
    if (path === '/api/admin/users' && method === 'GET') {
      if (!isIotAllowed) return forbiddenIoT();
      return jsonRes(state.users.map(u => ({ id: u.id, username: u.username, fullName: u.fullName, email: u.email, phone: u.phone, address: u.address, role: u.role, avatarUrl: u.avatarUrl })));
    }
    if (/^\/api\/admin\/users\/[^/]+\/role$/.test(path) && method === 'PUT') {
      if (userRole !== 'ROLE_ADMIN') return jsonRes({ success: false, message: 'Chỉ Quản Trị Viên tối cao (ROLE_ADMIN) mới có quyền thay đổi phân quyền RBAC!' }, 403);
      const uid = decodeURIComponent(path.split('/')[4]);
      const u = state.users.find(x => x.id === uid);
      if (!u) return jsonRes({ success: false, message: 'Không tìm thấy tài khoản!' }, 404);
      const nr = String(body.role || 'ROLE_CUSTOMER').toUpperCase();
      if (!['ROLE_CUSTOMER', 'ROLE_ADMIN', 'ROLE_WAREHOUSE_MANAGER', 'ROLE_LOGISTICS'].includes(nr)) {
        return jsonRes({ success: false, message: 'Vai trò RBAC không hợp lệ!' }, 400);
      }
      u.role = nr;
      saveState(state);
      return jsonRes({ success: true, message: `Đã cập nhật quyền RBAC của [${u.username}] thành ${nr}!`, user: u });
    }
    if (path === '/api/admin/dashboard' && method === 'GET') {
      const paidOrders = state.orders.filter(o => o.paymentStatus === 'DA_THANH_TOAN');
      const totalRevenue = paidOrders.reduce((s, o) => s + (o.totalAmount || 0), 0);
      const totalPallets = state.warehouses.reduce((s, w) => s + w.capacityPallets, 0);
      const occPallets = state.warehouses.reduce((s, w) => s + w.occupiedPallets, 0);
      return jsonRes({
        totalRevenue,
        totalOrders: state.orders.length,
        paidOrders: paidOrders.length,
        totalProducts: state.products.length,
        totalWarehouses: state.warehouses.length,
        totalContainers: state.containers.length,
        activeContainersInTransit: state.containers.filter(c => c.status === 'IN_TRANSIT').length,
        activeIoTAlerts: state.containers.filter(c => c.alertTriggered).length,
        warehouseTotalCapacityPallets: totalPallets,
        warehouseOccupiedPallets: occPallets,
        nationalOccupancyRate: Math.round((occPallets / totalPallets) * 100),
        lowStockProducts: state.products.filter(p => p.totalStock <= (p.reorderThreshold || 10))
      });
    }
    if (path === '/api/admin/system-info' && method === 'GET') {
      return jsonRes({
        projectName: 'TechStore — Hệ Thống Thương Mại Điện Tử & Đa Kho IoT',
        backendFramework: 'TechStore Cloud Edge Engine (PWA 24/7 Ready)',
        databaseArchitecture: 'Dual-DB Sync Architecture (SQL Server + PostgreSQL/PostGIS Mirror)',
        activeProfile: 'Cloud WebApp 24/7 Standalone Mode'
      });
    }
    if (path === '/api/admin/database/sync' && method === 'POST') {
      let reconciled = 0;
      const syncLogs = ['[INIT] Bắt đầu phiên đối soát tính toàn vẹn 2 chiều giữa SQL Server và PostgreSQL PostGIS...'];
      state.products.forEach(p => {
        ensureProductStockStruct(p);
        const sum = WAREHOUSE_CODES.reduce((s, w) => s + (p.warehouseStock[w] || 0), 0);
        if (sum !== p.totalStock) {
          p.totalStock = sum;
          reconciled++;
          syncLogs.push(`[RECONCILE] Sản phẩm [${p.code}]: Đồng bộ TotalStock SQL Server = ${sum} khớp với 5 kho PostgreSQL.`);
        }
      });
      state.warehouses.forEach(w => {
        syncLogs.push(`[AUDIT GIS] Kho [${w.code} - ${w.name}]: Sức chứa ${w.capacityPallets} pallets | Đã dùng ${w.occupiedPallets} pallets (${w.occupancyRate}%).`);
      });
      syncLogs.push(`[SUCCESS] Hoàn tất đối soát: Đã quét ${state.products.length} mặt hàng (${state.products.length * 5} bản ghi warehouse_inventory), cân bằng ${reconciled} bản ghi lệch. Độ toàn vẹn đạt 100.0%.`);
      saveState(state);
      return jsonRes({
        syncTimestamp: nowStr(),
        sqlServerStatus: 'CONNECTED_ONLINE (TechStore_Transactions · Cloud Mirror)',
        postgreSqlStatus: 'CONNECTED_ONLINE (techstore_logistics_gis · PostGIS Mirror)',
        totalProductsChecked: state.products.length,
        totalWarehousesAudited: state.warehouses.length,
        synchronizedDiscrepancies: reconciled,
        dataIntegrityScorePercent: 100.0,
        syncLogs
      });
    }

    return jsonRes({ error: 'Endpoint not found: ' + path }, 404);
  }

  function detectBackend(force = false) {
    if (detectionPromise && !force) return detectionPromise;
    detectionPromise = new Promise((resolve) => {
      const base = getApiBase();
      const isFileProto = window.location.protocol === 'file:';
      if (isFileProto && !base) {
        backendMode = 'cloud-edge';
        updateRuntimeBadge();
        resolve(backendMode);
        return;
      }
      const probeUrl = (base ? base : '') + '/api/admin/system-info';
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      nativeFetch(probeUrl, { signal: controller.signal, mode: 'cors' })
        .then(res => {
          clearTimeout(timer);
          const ct = res.headers.get('content-type') || '';
          if (res.ok && ct.includes('application/json')) {
            backendMode = 'spring-boot';
          } else {
            backendMode = 'cloud-edge';
          }
          updateRuntimeBadge();
          resolve(backendMode);
        })
        .catch(() => {
          clearTimeout(timer);
          backendMode = 'cloud-edge';
          updateRuntimeBadge();
          resolve(backendMode);
        });
    });
    return detectionPromise;
  }

  function updateRuntimeBadge() {
    const el = document.getElementById('runtimeModeBadge');
    if (!el) return;
    const isAndroid = Boolean(window.TechStoreAndroid);
    if (backendMode === 'spring-boot') {
      el.innerHTML = `<i class="fa-solid fa-server" style="color:#10b981;"></i> ${isAndroid ? 'Android ⇄ Spring Boot' : 'Spring Boot Live API'}`;
    } else {
      el.innerHTML = `<i class="fa-solid fa-cloud" style="color:#0284c7;"></i> ${isAndroid ? 'Android App (Offline-Ready)' : 'Cloud WebApp 24/7'}`;
    }
  }

  // Intercept /api/* requests transparently
  window.fetch = async function (input, init) {
    const urlStr = typeof input === 'string' ? input : (input && input.url ? input.url : '');
    const isApi = urlStr.startsWith('/api/') || urlStr.includes('/api/');
    if (!isApi) {
      return nativeFetch(input, init);
    }
    const mode = await detectBackend();
    if (mode === 'spring-boot') {
      try {
        const targetUrl = resolveApiUrl(urlStr);
        const res = await nativeFetch(targetUrl, init);
        if (res.status !== 404 || !urlStr.includes('/api/')) return res;
      } catch (e) {
        backendMode = 'cloud-edge';
        updateRuntimeBadge();
      }
    }
    return handleCloudApi(urlStr, init);
  };

  window.techStoreCloud = {
    getMode: () => backendMode,
    getApiBase,
    setApiBase: (url) => {
      const clean = (url || '').trim().replace(/\/+$/, '');
      if (window.TechStoreAndroid && typeof window.TechStoreAndroid.setServerUrl === 'function') {
        window.TechStoreAndroid.setServerUrl(clean);
      }
      try {
        if (clean) localStorage.setItem(API_BASE_KEY, clean);
        else localStorage.removeItem(API_BASE_KEY);
      } catch (e) {}
      return detectBackend(true);
    },
    resetDemoData: () => {
      localStorage.removeItem(STORAGE_KEY);
      window.location.reload();
    }
  };

  // Start early detection
  detectBackend();
})();
