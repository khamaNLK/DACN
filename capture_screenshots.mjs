import puppeteer from 'puppeteer-core';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CHROME_PATH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const SCREENSHOT_DIR = path.join(__dirname, 'docs', 'screenshots');

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function run() {
  console.log('Launching browser...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    defaultViewport: { width: 1140, height: 825, deviceScaleFactor: 2.0 },
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  const applyLargeFontStyle = async () => {
    await page.addStyleTag({
      content: `
        html {
          font-size: 18.5px !important;
        }
        body {
          font-size: 1rem !important;
          color: #0f172a !important;
          font-weight: 500 !important;
        }
        .topbar {
          font-size: 0.92rem !important;
          font-weight: 600 !important;
          color: #1e293b !important;
        }
        .role-badge-pill, .role-select {
          font-size: 0.88rem !important;
          font-weight: 700 !important;
        }
        .nav-btn {
          font-size: 0.96rem !important;
          font-weight: 700 !important;
          padding: 7px 11px !important;
        }
        .main-header {
          position: relative !important;
          padding: 8px 1rem !important;
        }
        .hero-banner {
          padding: 0.9rem 1.3rem !important;
          margin-bottom: 0.8rem !important;
        }
        .hero-content h1 {
          font-size: 1.55rem !important;
          margin-bottom: 0.35rem !important;
        }
        .hero-content p {
          font-size: 0.98rem !important;
          font-weight: 500 !important;
          color: #1e293b !important;
          margin-bottom: 0.55rem !important;
        }
        .hero-badges {
          margin-bottom: 0.55rem !important;
        }
        .hero-pill {
          font-size: 0.94rem !important;
          font-weight: 700 !important;
          padding: 6px 13px !important;
        }
        .prod-cat, .prod-stock, .badge-sm, .slot-cat {
          font-size: 0.88rem !important;
          font-weight: 700 !important;
        }
        .prod-title, .slot-name {
          font-size: 1.04rem !important;
          font-weight: 700 !important;
          line-height: 1.35 !important;
        }
        .prod-specs span {
          font-size: 0.88rem !important;
          font-weight: 600 !important;
          padding: 3px 7px !important;
        }
        .price-current {
          font-size: 1.18rem !important;
          font-weight: 800 !important;
        }
        .price-old {
          font-size: 0.92rem !important;
        }
        .btn-primary, .btn-outline, .btn-accent, .btn-add-cart, .btn-select-part {
          font-size: 0.95rem !important;
          font-weight: 700 !important;
        }
        .sensor-item, .wh-card, .admin-table th, .admin-table td,
        .compare-table th, .compare-table td, .quote-table th, .quote-table td {
          font-size: 0.95rem !important;
          font-weight: 600 !important;
        }
        .form-group label {
          font-size: 0.96rem !important;
          font-weight: 700 !important;
        }
        .form-group input, .form-group select, .form-group textarea {
          font-size: 0.96rem !important;
          font-weight: 600 !important;
        }
        [style*="font-size:0.7"], [style*="font-size: 0.7"],
        [style*="font-size:0.8"], [style*="font-size: 0.8"] {
          font-size: 0.93rem !important;
          font-weight: 600 !important;
        }
      `
    });
  };
  const clearToasts = async () => {
    await page.evaluate(() => {
      document.querySelectorAll('#toastContainer, .toast-msg, [style*="z-index: 9999"]').forEach(el => el.remove());
    });
  };
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));

  console.log('Navigating to http://localhost:8080 ...');
  await page.goto('http://localhost:8080', { waitUntil: 'domcontentloaded' });
  await applyLargeFontStyle();
  await sleep(2500);

  // 1. Home page & Catalog
  console.log('Capturing 01_trang_chu_catalog.png ...');
  await page.evaluate(() => window.scrollTo(0, 125));
  await sleep(400);
  await clearToasts();
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '01_trang_chu_catalog.png') });

  // 2. Clearance / Hàng giảm giá
  console.log('Capturing 02_hang_giam_gia.png ...');
  await page.evaluate(() => { app.navigate('clearance'); window.scrollTo(0, 110); });
  await sleep(1000);
  await clearToasts();
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '02_hang_giam_gia.png') });

  // 3. PC Builder (Compatible 100% + Bottleneck & PSU analysis)
  console.log('Capturing 03_pc_builder_tuong_thich.png ...');
  await page.evaluate(() => { app.navigate('pcbuilder'); window.scrollTo(0, 0); });
  await sleep(800);
  await page.evaluate(async () => {
    document.getElementById('aiBudgetInput').value = '25000000';
    await pcBuilder.submitAIRecommendation();
    window.scrollTo(0, 120);
  });
  await sleep(1200);
  await clearToasts();
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '03_pc_builder_tuong_thich.png') });

  // 4. AI PC Builder modal recommendation
  console.log('Capturing 04_ai_pc_builder_budget.png ...');
  await page.evaluate(() => {
    window.scrollTo(0, 0);
    pcBuilder.openAIModal();
    document.getElementById('aiBudgetInput').value = '25000000';
  });
  await sleep(800);
  await clearToasts();
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '04_ai_pc_builder_budget.png') });
  await page.evaluate(() => app.closeModal('aiBuildModal'));

  // 5. Repair Services (Service catalog & booking form)
  console.log('Capturing 05_dich_vu_sua_chua.png ...');
  await page.evaluate(() => { app.navigate('repair'); window.scrollTo(0, 340); });
  await sleep(1200);
  await clearToasts();
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '05_dich_vu_sua_chua.png') });

  // 6. Repair Ticket Tracking (5-step progress & timeline)
  console.log('Capturing 06_tra_cuu_phieu_sua_chua.png ...');
  await page.evaluate(async () => {
    document.getElementById('repairTrackInput').value = 'RP-20261029-101';
    await app.trackRepairTicket();
    window.scrollTo(0, 390);
  });
  await sleep(1000);
  await clearToasts();
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '06_tra_cuu_phieu_sua_chua.png') });

  // 7. Multi-Warehouse GIS & IoT Telematics (5 Hubs + Leaflet Map + IoT Containers)
  console.log('Capturing 07_ban_do_da_kho_iot.png ...');
  await page.evaluate(async () => {
    app.navigate('warehouses');
    if (window.warehouseMap) {
      await warehouseMap.stepAllContainers();
    }
  });
  await sleep(3200);
  await page.evaluate(() => window.scrollTo(0, 440));
  await sleep(500);
  await clearToasts();
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '07_ban_do_da_kho_iot.png') });

  // 8. Cart & Checkout
  console.log('Capturing 08_gio_hang_checkout.png ...');
  await page.evaluate(() => {
    app.cart = [
      {
        productId: 'PC-TS-006',
        productName: 'PC TechStore WorkPro MT I50248 (Intel Core i5-14400, 16GB RAM, 512GB SSD)',
        price: 16890000,
        quantity: 1,
        imageUrl: 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=500',
        category: 'PC_DESKTOP'
      },
      {
        productId: 'MON-001',
        productName: 'Màn Hình Gaming ASUS TUF VG279Q3A 27 inch (Full HD, Fast IPS, 180Hz)',
        price: 3890000,
        quantity: 1,
        imageUrl: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500',
        category: 'MONITOR'
      }
    ];
    app.saveCartToStorage();
    app.navigate('cart');
  });
  await sleep(1200);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '08_gio_hang_checkout.png') });

  // 9. Payment Modal VNPay
  console.log('Capturing 09_thanh_toan_vnpay_momo.png ...');
  await page.evaluate(async () => {
    const order = {
      orderCode: 'TS-20261116-888',
      totalAmount: 20780000
    };
    payment.currentOrder = order;
    await payment.handleVNPayCheckout(order);
  });
  await sleep(1000);
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '09_thanh_toan_vnpay_momo.png') });

  // 10. Admin Dashboard & Dual-DB Sync
  console.log('Capturing 10_admin_dashboard_sync.png ...');
  await page.evaluate(async () => {
    app.closeModal('paymentGatewayModal');
    app.switchDemoRole('ROLE_ADMIN');
    app.navigate('admin');
    await app.syncDatabases();
  });
  await sleep(2000);
  await clearToasts();
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '10_admin_dashboard_sync.png') });

  // 11. User Profile & OAuth Modal
  console.log('Capturing 11_ho_so_nguoi_dung_oauth.png ...');
  await page.evaluate(() => {
    app.openAuthModal();
  });
  await sleep(800);
  await clearToasts();
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '11_ho_so_nguoi_dung_oauth.png') });
  await page.evaluate(() => app.closeModal('authModal'));

  // 12. Product Comparison Modal (So sánh 3 sản phẩm song song)
  console.log('Capturing 12_so_sanh_san_pham.png ...');
  await page.evaluate(() => {
    app.navigate('home');
    app.clearCompare();
    app.toggleCompare('PC-TS-001');
    app.toggleCompare('PC-TS-006');
    app.toggleCompare('PC-HP-002');
    app.openCompareModal();
  });
  await sleep(1000);
  await clearToasts();
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '12_so_sanh_san_pham.png') });
  await page.evaluate(() => { app.closeModal('compareModal'); app.clearCompare(); });

  // 13. PC Builder Printable Quotation Sheet (Báo giá cấu hình PC TechStore)
  console.log('Capturing 13_bao_gia_pc_chuan_phong_vu.png ...');
  await page.evaluate(() => {
    app.navigate('pcbuilder');
    pcBuilder.openQuotationModal();
  });
  await sleep(1000);
  await clearToasts();
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '13_bao_gia_pc_chuan_phong_vu.png') });
  await page.evaluate(() => app.closeModal('pcQuoteModal'));

  // 14. Electronic Warranty & Order Lookup Center
  console.log('Capturing 14_tra_cuu_bao_hanh_va_van_don.png ...');
  await page.evaluate(() => {
    app.openLookupModal();
  });
  await sleep(600);
  await page.evaluate(async () => {
    document.getElementById('lookupCenterInput').value = 'SN-ASUS-20268899';
    await app.performLookupSearch();
  });
  await sleep(1000);
  await clearToasts();
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, '14_tra_cuu_bao_hanh_va_van_don.png') });

  await browser.close();
  console.log('SUCCESS: All 14 screenshots captured successfully in docs/screenshots/!');
}

run().catch(err => {
  console.error('Error capturing screenshots:', err);
  process.exit(1);
});
