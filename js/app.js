/**
 * TechStore - Core Application Frontend Module
 * Sinh vien: Nguyen Lu Kham (MSSV: 1250080079) - DH Tai Nguyen & Moi Truong TP.HCM
 */

const app = {
  currentUser: null,
  cart: [],
  appliedVoucher: null,
  productsCache: [],
  compareList: [],
  wishlist: [],
  deferredInstallPrompt: null,
  charts: {},
  selectedCarrierFee: null,
  flashTimerInterval: null,
  reviewsStore: {},

  init() {
    this.initTheme();
    this.loadCartFromStorage();
    this.loadWishlistFromStorage();
    this.registerPWA();
    this.bindHashRouting();
    this.updateUserUI();
    this.startFlashSaleTimer();
    if (window.adminErp) adminErp.loadCategoriesAndSyncDropdowns();

    // Đóng hộp gợi ý tìm kiếm khi click ra ngoài
    document.addEventListener('click', (e) => {
      const box = document.getElementById('searchSuggestionsBox');
      const searchWrap = document.querySelector('.search-box');
      if (box && searchWrap && !searchWrap.contains(e.target)) {
        box.classList.remove('active');
      }
    });

    // Khởi tạo trang trực tiếp từ URL hiện tại
    const hash = window.location.hash.replace(/^#\/?/, '');
    const [view, queryStr] = hash.split('?');
    const params = {};
    if (queryStr) {
      new URLSearchParams(queryStr).forEach((val, key) => { params[key] = val; });
    }
    this.navigate(view || 'home', params, false);
  },

  startFlashSaleTimer() {
    if (this.flashTimerInterval) clearInterval(this.flashTimerInterval);
    let totalSec = 2 * 3600 + 45 * 60 + 19;
    this.flashTimerInterval = setInterval(() => {
      totalSec = totalSec > 0 ? totalSec - 1 : 3 * 3600;
      const h = String(Math.floor(totalSec / 3600)).padStart(2, '0');
      const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
      const s = String(totalSec % 60).padStart(2, '0');
      const elH = document.getElementById('cdHours');
      const elM = document.getElementById('cdMinutes');
      const elS = document.getElementById('cdSeconds');
      if (elH) elH.textContent = h;
      if (elM) elM.textContent = m;
      if (elS) elS.textContent = s;
    }, 1000);
  },

  loadCartFromStorage() {
    try {
      const stored = localStorage.getItem('techstore_cart');
      if (stored) {
        this.cart = JSON.parse(stored);
      }
    } catch (e) {
      this.cart = [];
    }
    this.updateCartBadge();
  },

  saveCartToStorage() {
    localStorage.setItem('techstore_cart', JSON.stringify(this.cart));
    this.updateCartBadge();
  },

  updateCartBadge() {
    const totalQty = this.cart.reduce((sum, item) => sum + item.quantity, 0);
    const badge = document.getElementById('cartCountBadge');
    if (badge) badge.textContent = totalQty;
    const mobileBadge = document.getElementById('mobileCartBadge');
    if (mobileBadge) {
      mobileBadge.textContent = totalQty;
      mobileBadge.style.display = totalQty > 0 ? 'flex' : 'none';
    }
  },

  bindHashRouting() {
    window.addEventListener('hashchange', () => {
      const hash = window.location.hash.replace(/^#\/?/, '');
      const [view, queryStr] = hash.split('?');
      const params = {};
      if (queryStr) {
        new URLSearchParams(queryStr).forEach((val, key) => { params[key] = val; });
      }
      this.navigate(view || 'home', params, false);
    });
  },

  navigate(viewName, params = {}, updateHash = true) {
    if (updateHash) {
      let hash = '#/' + viewName;
      if (params && Object.keys(params).length > 0) {
        hash += '?' + new URLSearchParams(params).toString();
      }
      if (window.location.hash !== hash) {
        window.location.hash = hash;
        return;
      }
    }

    // Hide all view sections
    document.querySelectorAll('.view-section').forEach(el => el.style.display = 'none');

    // Update active nav links (desktop & mobile app bottom bar)
    document.querySelectorAll('.nav-link').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('#mobileBottomNav .mobile-nav-item').forEach(el => {
      el.classList.toggle('active', el.dataset.view === viewName);
    });

    const target = document.getElementById('view-' + viewName);
    if (target) {
      target.style.display = 'block';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Load data for specific view
    switch (viewName) {
      case 'home':
        this.loadHome();
        break;
      case 'products':
        this.loadCatalog(params);
        break;
      case 'clearance':
        this.loadClearance();
        break;
      case 'repair':
        this.loadRepairView();
        break;
      case 'pcbuilder':
        if (window.pcBuilder) pcBuilder.init();
        break;
      case 'warehouses':
        if (window.warehouseMap) warehouseMap.init();
        break;
      case 'news':
        this.loadNews();
        break;
      case 'promotions':
        this.loadPromotions();
        break;
      case 'cart':
        this.renderCart();
        break;
      case 'admin':
        this.loadAdminDashboard();
        break;
    }
  },

  formatMoney(num) {
    if (!num) return '0đ';
    return new Intl.NumberFormat('vi-VN').format(num) + 'đ';
  },

  // --- HOME VIEW ---
  async loadHome() {
    try {
      await this.loadHomeProducts();

      // Load News Preview
      const newsRes = await fetch('/api/news');
      const news = await newsRes.json();
      this.renderHomeNews(news);
    } catch (e) {
      console.error('Error loading home data:', e);
    }
  },

  async loadHomeProducts() {
    try {
      const res = await fetch('/api/products');
      const products = await res.json();
      this.productsCache = products;
      this.renderFlashSaleProducts(products);
      this.renderHomeProducts(products);
      if (document.getElementById('view-catalog')?.classList.contains('active')) {
        await this.loadCatalog();
      }
      return products;
    } catch (e) {
      console.error('Error loading home products:', e);
      return this.productsCache || [];
    }
  },

  renderFlashSaleProducts(products) {
    const container = document.getElementById('flashSaleGrid');
    if (!container || !products) return;
    const deals = [...products]
      .filter(p => p.discountPercent >= 15 || p.isClearance)
      .sort((a, b) => b.discountPercent - a.discountPercent)
      .slice(0, 4);

    container.innerHTML = deals.map((p, idx) => {
      const sold = [17, 14, 19, 12][idx % 4];
      const total = 20;
      const pct = Math.round((sold / total) * 100);
      return this.createProductCardHtml(p, { isFlashSale: true, soldCount: sold, totalQuota: total, soldPercent: pct });
    }).join('');
  },

  renderHomeProducts(products) {
    const container = document.getElementById('homeProductGrid');
    if (!container) return;
    if (!products || products.length === 0) {
      container.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-muted);">Không có sản phẩm nào trong danh mục này.</div>';
      return;
    }
    container.innerHTML = products.slice(0, 16).map(p => this.createProductCardHtml(p)).join('');
  },

  filterHomeProducts(cat, e) {
    const btns = document.querySelectorAll('#view-home .section-header .btn-outline');
    btns.forEach(b => b.classList.remove('active'));
    if (e && e.target) {
      e.target.classList.add('active');
    } else if (window.event && window.event.target) {
      window.event.target.classList.add('active');
    }

    let filtered = this.productsCache;
    if (cat !== 'ALL') {
      filtered = this.productsCache.filter(p => p.category === cat);
    }
    this.renderHomeProducts(filtered);
  },

  renderHomeNews(newsList) {
    const container = document.getElementById('homeNewsGrid');
    if (!container) return;
    container.innerHTML = newsList.map(n => `
      <div style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-md); overflow: hidden; display: flex; flex-direction: column;">
        <img src="${n.imageUrl}" alt="${n.title}" style="height: 180px; width: 100%; object-fit: cover;" onerror="this.onerror=null;this.src='https://images.unsplash.com/photo-1518770660439-4636190af475?w=600'">
        <div style="padding: 16px; display: flex; flex-direction: column; flex: 1;">
          <div style="font-size: 0.75rem; color: #38bdf8; font-weight: 600; text-transform: uppercase; margin-bottom: 6px;">
            ${n.category} • ${n.publishedDate}
          </div>
          <h4 style="font-size: 0.95rem; font-weight: 700; color: #0f172a; margin-bottom: 8px; line-height: 1.4;">${n.title}</h4>
          <p style="font-size: 0.82rem; color: var(--text-muted); line-height: 1.4; margin-bottom: 12px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">${n.summary}</p>
          <a onclick="app.navigate('news')" style="color: #38bdf8; font-size: 0.82rem; font-weight: 600; cursor: pointer; margin-top: auto;">Đọc tiếp <i class="fa-solid fa-arrow-right"></i></a>
        </div>
      </div>
    `).join('');
  },

  // --- CATALOG VIEW ---
  async loadCatalog(params = {}) {
    const titleEl = document.getElementById('catalogTitle');
    const catSelect = document.getElementById('filterCategory');

    const catLabels = {
      'LAPTOP': 'Laptop & Macbook Chính Hãng',
      'PC_DESKTOP': 'PC Văn Phòng & Máy Trạm Đồng Bộ TechStore',
      'MONITOR': 'Màn Hình Gaming & Đồ Họa',
      'GPU': 'Card Đồ Họa rời VGA NVIDIA / AMD',
      'CPU': 'Bộ Vi Xử Lý CPU Intel & AMD',
      'MAINBOARD': 'Bo Mạch Chủ Mainboard',
      'RAM': 'Bộ Nhớ Trong RAM DDR4 / DDR5',
      'STORAGE': 'Ổ Cứng SSD NVMe PCIe Gen 4',
      'PSU': 'Nguồn Máy Tính Công Suất Thực',
      'CASE': 'Vỏ Thùng Máy Tính Case',
      'COOLER': 'Tản Nhiệt Khí & Nước AIO',
      'ACCESSORY': 'Bàn Phím Cơ, Chuột, Tai Nghe & Ghế Gaming'
    };

    if (params.category) {
      titleEl.innerHTML = `<i class="fa-solid fa-box-open text-primary"></i> <span>${catLabels[params.category] || params.category}</span>`;
      if (catSelect) catSelect.value = params.category;
    } else if (params.query) {
      titleEl.innerHTML = `<i class="fa-solid fa-magnifying-glass text-primary"></i> Kết Quả Tìm Kiếm: <span>"${params.query}"</span>`;
      if (catSelect) catSelect.value = 'ALL';
    } else {
      titleEl.innerHTML = `<i class="fa-solid fa-box-open text-primary"></i> Toàn Bộ <span>Sản Phẩm Công Nghệ</span>`;
      if (catSelect) catSelect.value = 'ALL';
    }

    try {
      if (!this.productsCache || this.productsCache.length === 0) {
        const allRes = await fetch('/api/products');
        this.productsCache = await allRes.json();
      }

      let url = '/api/products?';
      if (params.category) url += `category=${params.category}&`;
      if (params.query) url += `query=${encodeURIComponent(params.query)}&`;

      const res = await fetch(url);
      const list = await res.json();
      this.renderCatalogProducts(list);
    } catch (e) {
      console.error(e);
    }
  },

  renderCatalogProducts(products) {
    const container = document.getElementById('catalogProductGrid');
    const countBadge = document.getElementById('catalogCountBadge');
    if (countBadge) {
      countBadge.textContent = `Tìm thấy ${products.length} sản phẩm chính hãng sẵn hàng tại 5 kho`;
    }
    if (!container) return;
    if (products.length === 0) {
      container.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-muted);">Không tìm thấy sản phẩm nào khớp với tiêu chí lọc. Hãy thử chọn danh mục hoặc mức giá khác!</div>`;
      return;
    }
    container.innerHTML = products.map(p => this.createProductCardHtml(p)).join('');
  },

  applyFilters() {
    const category = document.getElementById('filterCategory')?.value || 'ALL';
    const brand = document.getElementById('filterBrand')?.value || 'ALL';
    const priceRange = document.getElementById('filterPriceRange')?.value || 'ALL';
    const sort = document.getElementById('sortPrice')?.value || 'DEFAULT';

    let filtered = [...this.productsCache];
    if (category !== 'ALL') {
      filtered = filtered.filter(p => p.category === category);
    }
    if (brand !== 'ALL') {
      filtered = filtered.filter(p => p.brand.toUpperCase() === brand.toUpperCase());
    }
    if (priceRange === 'UNDER_5M') {
      filtered = filtered.filter(p => p.price < 5000000);
    } else if (priceRange === '5M_15M') {
      filtered = filtered.filter(p => p.price >= 5000000 && p.price <= 15000000);
    } else if (priceRange === '15M_30M') {
      filtered = filtered.filter(p => p.price > 15000000 && p.price <= 30000000);
    } else if (priceRange === 'OVER_30M') {
      filtered = filtered.filter(p => p.price > 30000000);
    }

    if (sort === 'LOW_HIGH') {
      filtered.sort((a, b) => a.price - b.price);
    } else if (sort === 'HIGH_LOW') {
      filtered.sort((a, b) => b.price - a.price);
    } else if (sort === 'DISCOUNT') {
      filtered.sort((a, b) => (b.discountPercent || 0) - (a.discountPercent || 0));
    } else if (sort === 'RATING') {
      filtered.sort((a, b) => (b.rating || 4.8) - (a.rating || 4.8));
    }
    this.renderCatalogProducts(filtered);
  },

  // --- CLEARANCE VIEW ---
  async loadClearance() {
    try {
      const res = await fetch('/api/products/clearance');
      const list = await res.json();
      const container = document.getElementById('clearanceProductGrid');
      if (container) {
        container.innerHTML = list.map(p => this.createProductCardHtml(p)).join('');
      }
    } catch (e) {
      console.error(e);
    }
  },

  // --- CARD HTML BUILDER ---
  createProductCardHtml(p, opts = {}) {
    const discountBadge = p.discountPercent > 0 ? `<span class="badge-discount">-${p.discountPercent}%</span>` : '';
    const clearanceBadge = p.isClearance ? `<span class="badge-clearance"><i class="fa-solid fa-bolt"></i> GIẢM GIÁ SỐC</span>` : '';
    const isCompared = this.compareList.some(item => item.id === p.id);

    // Build quick hardware chips
    const chips = [];
    if (p.socket) chips.push(`Socket ${p.socket}`);
    if (p.ramType) chips.push(p.ramType);
    if (p.capacity) chips.push(p.capacity);
    if (p.tdpWatt) chips.push(`TDP ${p.tdpWatt}W`);
    if (p.psuWattage) chips.push(`${p.psuWattage}W 80+`);
    const chipsHtml = chips.length > 0
      ? `<div class="product-specs-chips">${chips.slice(0, 3).map(c => `<span class="spec-chip">${c}</span>`).join('')}</div>`
      : '';

    const flashBarHtml = opts.isFlashSale ? `
      <div class="flash-progress-bar">
        <div class="flash-progress-fill" style="width: ${opts.soldPercent || 75}%;"></div>
        <div class="flash-progress-text"><i class="fa-solid fa-fire" style="margin-right: 4px;"></i> Đã bán ${opts.soldCount || 15}/${opts.totalQuota || 20} suất</div>
      </div>
    ` : '';

    const isWished = this.wishlist.includes(p.id);
    return `
      <div class="product-card">
        <div class="product-badge-corner">
          ${discountBadge}
          ${clearanceBadge}
        </div>
        <button class="wishlist-heart-btn ${isWished ? 'active' : ''}" onclick="event.stopPropagation(); app.toggleWishlist('${p.id}')" title="${isWished ? 'Bỏ khỏi yêu thích' : 'Thêm vào yêu thích'}">
          <i class="fa-${isWished ? 'solid' : 'regular'} fa-heart"></i>
        </button>
        <div class="product-image-wrap" onclick="app.openProductDetail('${p.id}')" style="cursor: pointer;">
          <img src="${p.imageUrl}" alt="${p.name}" loading="lazy" onerror="this.onerror=null;this.src='https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500'">
        </div>
        <div class="product-body">
          <div class="product-category-brand">
            <span>${p.category}</span>
            <span style="color: #38bdf8;">${p.brand}</span>
          </div>
          <h3 class="product-title" onclick="app.openProductDetail('${p.id}')" style="cursor: pointer;" title="${p.name}">${p.name}</h3>
          ${chipsHtml}

          <div class="product-rating-row">
            <span><i class="fa-solid fa-star"></i> ${(p.rating || 4.8).toFixed(1)} <small style="color: var(--text-muted);">(${p.reviewsCount || 42})</small></span>
            <span style="color: #10b981; font-weight: 600; font-size: 0.7rem;">Trả góp 0%</span>
          </div>

          <div class="stock-warehouse-tag">
            <i class="fa-solid fa-warehouse"></i>
            <span>Sẵn ${p.totalStock} máy (5 kho toàn quốc)</span>
          </div>

          <div class="product-price-row">
            <span class="price-current">${this.formatMoney(p.price)}</span>
            ${p.originalPrice > p.price ? `<span class="price-old">${this.formatMoney(p.originalPrice)}</span>` : ''}
          </div>
          ${flashBarHtml}

          <div class="product-actions">
            <button class="btn btn-outline btn-sm" style="flex: 1; padding: 6px 8px;" onclick="app.openProductDetail('${p.id}')" title="Xem thông số & tồn kho">
              <i class="fa-solid fa-circle-info"></i> Chi tiết
            </button>
            <button class="btn btn-outline btn-sm btn-compare-toggle ${isCompared ? 'active' : ''}" style="padding: 6px 8px;" onclick="app.toggleCompare('${p.id}')" title="So sánh cấu hình sản phẩm">
              <i class="fa-solid fa-scale-balanced"></i>
            </button>
            <button class="btn btn-primary btn-sm" style="padding: 6px 10px;" onclick="app.addToCart('${p.id}', 1)">
              <i class="fa-solid fa-cart-plus"></i> Mua
            </button>
          </div>
        </div>
      </div>
    `;
  },

  // --- PRODUCT DETAIL MODAL & REAL 1-REVIEW-PER-USER-PER-PRODUCT SYSTEM ---
  async openProductDetail(productId) {
    try {
      const [res, revRes] = await Promise.all([
        fetch('/api/products/' + productId),
        fetch(`/api/products/${productId}/reviews?userId=${encodeURIComponent(this.currentUser?.id || '')}&username=${encodeURIComponent(this.currentUser?.username || '')}`)
      ]);
      const p = await res.json();
      if (!p) return;

      const revData = revRes.ok ? await revRes.json() : { reviews: [], alreadyReviewed: false, rating: p.rating, reviewsCount: p.reviewsCount };
      const reviewsList = revData.reviews || [];
      const alreadyReviewed = Boolean(revData.alreadyReviewed);

      document.getElementById('modalProductTitle').textContent = p.name;
      const body = document.getElementById('modalProductBody');

      // Warehouse stock breakdown table
      const whRows = Object.entries(p.warehouseStock || {}).map(([code, qty]) => {
        const whNames = {
          'WH-HN': 'Kho Tổng Miền Bắc (Hà Nội)',
          'WH-HP': 'Kho Cảng Hải Phòng',
          'WH-DN': 'Kho Trung Chuyển (Đà Nẵng)',
          'WH-HCM': 'Kho Tổng Miền Nam (TP.HCM)',
          'WH-CT': 'Kho Phân Phối (Cần Thơ)'
        };
        return `
          <div style="display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid rgba(255,255,255,0.05); font-size: 0.82rem;">
            <span><i class="fa-solid fa-location-dot text-primary"></i> ${whNames[code] || code}</span>
            <strong style="color: ${qty > 0 ? '#10b981' : '#ef4444'};">${qty > 0 ? `Còn ${qty} sản phẩm` : 'Tạm hết hàng'}</strong>
          </div>
        `;
      }).join('');

      const monthlyInstallment = Math.round(p.price / 6);

      // Build review submission UI based on login & 1-review-per-user-per-product rule
      let reviewFormHtml = '';
      if (!this.currentUser || !this.currentUser.id) {
        reviewFormHtml = `
          <div style="background: #f0f9ff; border: 1px dashed #0284c7; border-radius: 6px; padding: 10px 14px; display: flex; justify-content: space-between; align-items: center; font-size: 0.82rem;">
            <span style="color: #0369a1; font-weight: 500;"><i class="fa-solid fa-user-lock"></i> Vui lòng đăng nhập tài khoản để gửi đánh giá (Mỗi tài khoản 1 lần/sản phẩm).</span>
            <button class="btn btn-primary btn-sm" onclick="app.closeModal('productDetailModal'); app.openAuthModal('login');">Đăng Nhập Ngay</button>
          </div>
        `;
      } else if (alreadyReviewed) {
        reviewFormHtml = `
          <div style="background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 6px; padding: 10px 14px; font-size: 0.82rem; color: #065f46; display: flex; align-items: center; gap: 10px;">
            <i class="fa-solid fa-circle-check" style="font-size: 1.15rem; color: #10b981;"></i>
            <div>
              <strong style="color: #047857;">Bạn đã đánh giá sản phẩm này!</strong>
              <div style="font-size: 0.76rem; color: #334155;">Theo quy định bảo đảm tính minh bạch của hệ thống TechStore, mỗi khách hàng (<strong>${this.currentUser.fullName}</strong>) chỉ được phép đánh giá <strong>01 lần duy nhất</strong> trên mỗi sản phẩm.</div>
            </div>
          </div>
        `;
      } else {
        reviewFormHtml = `
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 10px;">
            <div style="font-size: 0.76rem; color: #475569; margin-bottom: 6px;">
              <i class="fa-solid fa-user-check text-primary"></i> Đánh giá dưới tên: <strong style="color: #0f172a;">${this.currentUser.fullName}</strong> <span style="color: #b45309;">(Quy định: Mỗi tài khoản chỉ được đánh giá 1 lần/sản phẩm)</span>
            </div>
            <div style="display: flex; gap: 8px; flex-wrap: wrap;">
              <select id="newReviewStars" class="role-select" style="padding: 6px 10px;">
                <option value="5">★★★★★ (5 sao - Tuyệt vời)</option>
                <option value="4">★★★★☆ (4 sao - Hài lòng)</option>
                <option value="3">★★★☆☆ (3 sao - Bình thường)</option>
                <option value="2">★★☆☆☆ (2 sao - Tạm được)</option>
                <option value="1">★☆☆☆☆ (1 sao - Không hài lòng)</option>
              </select>
              <input type="text" id="newReviewText" class="search-input" style="flex: 1; border-radius: 6px; padding: 6px 12px; font-size: 0.82rem;" placeholder="Chia sẻ trải nghiệm thực tế của bạn về sản phẩm này (tối thiểu 5 ký tự)...">
              <button class="btn btn-primary btn-sm" onclick="app.submitProductReview('${p.id}')"><i class="fa-solid fa-paper-plane"></i> Gửi Đánh Giá</button>
            </div>
          </div>
        `;
      }

      body.innerHTML = `
        <div class="product-detail-grid" style="display: grid; grid-template-columns: 250px 1fr; gap: 20px; margin-bottom: 20px;">
          <div>
            <img src="${p.imageUrl}" alt="${p.name}" style="width: 100%; border-radius: 8px; object-fit: cover; background: #f8fafc; border: 1px solid var(--border-color);" onerror="this.onerror=null;this.src='https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500'">
            <div style="margin-top: 10px; background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 6px; padding: 8px; font-size: 0.76rem; color: #065f46;">
              <div><i class="fa-solid fa-check-circle text-accent"></i> Chính hãng 100% Full VAT</div>
              <div><i class="fa-solid fa-rotate text-accent"></i> Lỗi 1 đổi 1 trong 30 ngày đầu</div>
              <div><i class="fa-solid fa-shield-halved text-accent"></i> Bảo hành điện tử ${p.isClearance ? p.clearanceWarrantyMonths : 36} tháng</div>
            </div>
          </div>
          <div>
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 0.8rem; color: #0284c7; font-weight: 700; text-transform: uppercase;">SKU: ${p.code} | ${p.brand}</span>
              <span style="color: #fbbf24; font-size: 0.85rem;"><i class="fa-solid fa-star"></i> ${(p.rating || 4.8).toFixed(1)} (${p.reviewsCount || reviewsList.length} đánh giá)</span>
            </div>
            <h2 style="font-size: 1.15rem; color: #0f172a; margin: 6px 0 10px 0; line-height: 1.4;">${p.name}</h2>
            <div style="margin-bottom: 10px; display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap;">
              <span style="font-size: 1.5rem; font-weight: 800; color: #0284c7;">${this.formatMoney(p.price)}</span>
              ${p.originalPrice > p.price ? `<span style="text-decoration: line-through; color: #64748b;">${this.formatMoney(p.originalPrice)}</span>` : ''}
              ${p.discountPercent > 0 ? `<span class="badge-discount">Tiết kiệm ${p.discountPercent}%</span>` : ''}
            </div>
            <div style="background: rgba(2,132,199,0.08); border: 1px dashed #0284c7; border-radius: 8px; padding: 10px 12px; font-size: 0.8rem; color: var(--text-main); margin-bottom: 12px;">
              <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 6px; margin-bottom: 8px;">
                <span style="color: #0284c7; font-weight: 700;"><i class="fa-solid fa-credit-card"></i> Công Cụ Tính Trả Góp 0% Lãi Suất:</span>
                <div style="display: flex; gap: 6px; align-items: center;">
                  <select id="instDownPct" class="role-select" style="padding: 2px 6px; font-size: 0.74rem;" onchange="app.updateInstallmentCalc(${p.price})">
                    <option value="0">Trả trước 0%</option>
                    <option value="20" selected>Trả trước 20%</option>
                    <option value="30">Trả trước 30%</option>
                    <option value="50">Trả trước 50%</option>
                  </select>
                  <select id="instMonths" class="role-select" style="padding: 2px 6px; font-size: 0.74rem;" onchange="app.updateInstallmentCalc(${p.price})">
                    <option value="3">3 tháng</option>
                    <option value="6" selected>6 tháng</option>
                    <option value="9">9 tháng</option>
                    <option value="12">12 tháng</option>
                  </select>
                </div>
              </div>
              <div id="instCalcResult" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; text-align: center; background: var(--bg-card); padding: 8px; border-radius: 6px; border: 1px solid var(--border-color);">
                <div><small style="color: var(--text-muted); display: block;">Trả trước</small><strong id="instDownVal">${this.formatMoney(Math.round(p.price * 0.2))}</strong></div>
                <div><small style="color: var(--text-muted); display: block;">Góp 0% / tháng</small><strong id="instMonthlyVal" style="color: #0284c7;">${this.formatMoney(Math.round((p.price * 0.8) / 6))}</strong></div>
                <div><small style="color: var(--text-muted); display: block;">Tổng trả góp</small><strong id="instTotalVal" style="color: #059669;">${this.formatMoney(p.price)}</strong></div>
              </div>
            </div>
            <p style="font-size: 0.85rem; color: #334155; line-height: 1.5; margin-bottom: 14px;">${p.description}</p>

            <!-- Technical Specs Mini Table -->
            <div style="background: #ffffff; color: #0f172a; border: 1px solid var(--border-color); border-radius: 6px; padding: 10px; font-size: 0.8rem;">
              <div style="font-weight: 700; color: #0284c7; margin-bottom: 6px;"><i class="fa-solid fa-microchip"></i> Thông Số Kỹ Thuật Chính:</div>
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; color: #334155;">
                <div>• Danh mục: <strong>${p.category}</strong></div>
                <div>• Thương hiệu: <strong>${p.brand}</strong></div>
                ${p.socket ? `<div>• Chuẩn Socket: <strong>${p.socket}</strong></div>` : ''}
                ${p.ramType ? `<div>• Chuẩn bộ nhớ: <strong>${p.ramType}</strong></div>` : ''}
                ${p.formFactor ? `<div>• Kích thước Form: <strong>${p.formFactor}</strong></div>` : ''}
                ${p.capacity ? `<div>• Dung lượng/Quy cách: <strong>${p.capacity}</strong></div>` : ''}
                ${p.tdpWatt ? `<div>• Công suất TDP: <strong>${p.tdpWatt}W</strong></div>` : ''}
                ${p.psuWattage ? `<div>• Công suất Nguồn: <strong>${p.psuWattage}W</strong></div>` : ''}
              </div>
            </div>

            ${p.isClearance ? `
              <div style="background: #fffbeb; border: 1px solid #fde68a; padding: 10px; border-radius: 6px; font-size: 0.82rem; color: #92400e; margin-top: 12px;">
                <strong><i class="fa-solid fa-tags"></i> Tình trạng sản phẩm:</strong> ${p.clearanceCondition}<br>
                <strong>Bảo hành:</strong> ${p.clearanceWarrantyMonths} tháng tại TechStore | <strong>Ưu đãi:</strong> ${p.clearanceReason || 'Giảm giá xả kho'}
              </div>
            ` : ''}
          </div>
        </div>

        <div style="background: var(--bg-input); padding: 14px; border-radius: 8px; border: 1px solid var(--border-color); margin-bottom: 16px;">
          <h4 style="font-size: 0.88rem; color: #0f172a; margin-bottom: 8px;"><i class="fa-solid fa-boxes-stacked text-primary"></i> Tồn Kho Thực Tế Tại 5 Kho Toàn Quốc:</h4>
          ${whRows}
        </div>

        <!-- Customer Reviews & Rating Section (1 Review Per User Per Product) -->
        <div style="background: var(--bg-input); padding: 14px; border-radius: 8px; border: 1px solid var(--border-color);">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
            <h4 style="font-size: 0.9rem; color: #0f172a; margin: 0;"><i class="fa-solid fa-comments text-warning"></i> Đánh Giá & Nhận Xét Thực Tế (${reviewsList.length} nhận xét hiển thị)</h4>
            <span style="font-size: 0.74rem; color: #10b981;"><i class="fa-solid fa-shield-halved"></i> Kiểm duyệt 1 đánh giá / tài khoản / sản phẩm</span>
          </div>
          <div id="productReviewsList" style="display: flex; flex-direction: column; gap: 8px; margin-bottom: 12px; max-height: 175px; overflow-y: auto;">
            ${reviewsList.map(r => `
              <div style="background: #f8fafc; border: 1px solid #e2e8f0; padding: 9px 12px; border-radius: 6px; font-size: 0.8rem; border-left: 3px solid ${r.userId === this.currentUser?.id ? '#10b981' : '#0284c7'};">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px;">
                  <div>
                    <strong style="color: #0284c7;">${r.userFullName}</strong>
                    ${r.verifiedPurchase ? `<span style="color: #10b981; font-size: 0.72rem; margin-left: 6px;"><i class="fa-solid fa-circle-check"></i> Đã mua tại TechStore</span>` : `<span style="color: #94a3b8; font-size: 0.72rem; margin-left: 6px;">Thành viên xác thực</span>`}
                  </div>
                  <span style="color: #fbbf24;">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)} <small style="color: var(--text-muted); margin-left: 4px;">${r.createdAt}</small></span>
                </div>
                <div style="color: #334155; line-height: 1.45;">${r.comment}</div>
              </div>
            `).join('')}
          </div>
          ${reviewFormHtml}
        </div>
      `;

      document.getElementById('modalBtnAddToCart').onclick = () => {
        this.addToCart(p.id, 1);
        this.closeModal('productDetailModal');
      };
      const btnCmp = document.getElementById('modalBtnCompare');
      if (btnCmp) {
        btnCmp.onclick = () => {
          this.toggleCompare(p.id);
          this.closeModal('productDetailModal');
        };
      }

      this.openModal('productDetailModal');
    } catch (e) {
      console.error(e);
    }
  },

  updateInstallmentCalc(price) {
    const downPct = Number(document.getElementById('instDownPct')?.value || 0);
    const months = Math.max(1, Number(document.getElementById('instMonths')?.value || 6));
    const downAmt = Math.round(price * downPct / 100);
    const loanAmt = Math.max(0, price - downAmt);
    const monthly = Math.round(loanAmt / months);
    const elDown = document.getElementById('instDownVal');
    const elMon = document.getElementById('instMonthlyVal');
    const elTot = document.getElementById('instTotalVal');
    if (elDown) elDown.textContent = this.formatMoney(downAmt);
    if (elMon) elMon.textContent = this.formatMoney(monthly);
    if (elTot) elTot.textContent = this.formatMoney(price);
  },

  async submitProductReview(productId) {
    if (!this.currentUser || !this.currentUser.id) {
      this.showToast('Vui lòng đăng nhập tài khoản trước khi gửi đánh giá!');
      this.openAuthModal('login');
      return;
    }

    const textInput = document.getElementById('newReviewText');
    const starsSelect = document.getElementById('newReviewStars');
    const text = textInput ? textInput.value.trim() : '';
    if (!text || text.length < 5) {
      this.showToast('Vui lòng nhập nội dung nhận xét tối thiểu 5 ký tự!');
      return;
    }
    const stars = parseInt(starsSelect?.value || '5', 10);

    try {
      const res = await fetch(`/api/products/${productId}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: this.currentUser.id,
          username: this.currentUser.username,
          userFullName: this.currentUser.fullName,
          rating: stars,
          comment: text
        })
      });
      const data = await res.json();
      if (!data.success) {
        this.showToast(data.message || 'Không thể gửi đánh giá!');
        if (data.alreadyReviewed) {
          this.openProductDetail(productId);
        }
        return;
      }

      // Update cached product rating & reviewsCount
      const cached = this.productsCache.find(x => x.id === productId);
      if (cached) {
        cached.rating = data.rating;
        cached.reviewsCount = data.reviewsCount;
      }

      this.showToast(data.message || 'Gửi đánh giá thành công!');
      this.openProductDetail(productId);
    } catch (e) {
      console.error(e);
      this.showToast('Lỗi kết nối khi gửi đánh giá!');
    }
  },

  // --- CART OPERATIONS ---
  addToCart(productId, qty = 1) {
    const p = this.productsCache.find(x => x.id === productId);
    if (!p) {
      fetch('/api/products/' + productId).then(r => r.json()).then(found => {
        this._executeAddToCart(found, qty);
      });
      return;
    }
    this._executeAddToCart(p, qty);
  },

  _executeAddToCart(p, qty) {
    const maxAvail = typeof p.totalStock === 'number' ? p.totalStock : 99;
    if (maxAvail <= 0) {
      this.showToast(`Sản phẩm "${p.name}" hiện tạm hết hàng trên 5 kho!`, 'warning');
      return;
    }
    const existing = this.cart.find(item => item.productId === p.id);
    if (existing) {
      if (existing.quantity + qty > maxAvail) {
        existing.quantity = maxAvail;
        this.saveCartToStorage();
        this.showToast(`Chỉ còn tối đa ${maxAvail} chiếc "${p.name}" trong hệ thống 5 kho!`, 'warning');
        return;
      }
      existing.quantity += qty;
    } else {
      this.cart.push({
        productId: p.id,
        productName: p.name,
        price: p.price,
        quantity: Math.min(qty, maxAvail),
        imageUrl: p.imageUrl,
        category: p.category
      });
    }
    this.saveCartToStorage();
    this.showToast(`Đã thêm "${p.name}" vào giỏ hàng!`);
  },

  removeFromCart(productId) {
    this.cart = this.cart.filter(item => item.productId !== productId);
    this.saveCartToStorage();
    this.renderCart();
  },

  updateCartQty(productId, delta) {
    const item = this.cart.find(x => x.productId === productId);
    if (item) {
      if (delta > 0) {
        const cached = this.productsCache.find(p => p.id === productId);
        const maxAvail = cached && typeof cached.totalStock === 'number' ? cached.totalStock : 99;
        if (item.quantity + delta > maxAvail) {
          this.showToast(`Đã đạt giới hạn tồn kho khả dụng (${maxAvail} chiếc) cho "${item.productName}"!`, 'warning');
          return;
        }
      }
      item.quantity += delta;
      if (item.quantity <= 0) {
        this.removeFromCart(productId);
        return;
      }
    }
    this.saveCartToStorage();
    this.renderCart();
  },

  renderCart() {
    const container = document.getElementById('cartItemsList');
    if (!container) return;

    if (this.cart.length === 0) {
      container.innerHTML = `
        <div style="background: var(--bg-card); padding: 50px; text-align: center; border-radius: var(--radius-md); border: 1px solid var(--border-color);">
          <i class="fa-solid fa-cart-arrow-down" style="font-size: 3rem; color: var(--border-color); margin-bottom: 16px;"></i>
          <h3 style="color: #0f172a; margin-bottom: 8px;">Giỏ hàng của bạn đang trống</h3>
          <p style="color: var(--text-muted); font-size: 0.88rem; margin-bottom: 20px;">Hãy dạo qua cửa hàng để chọn mua các sản phẩm laptop, linh kiện công nghệ tốt nhất nhé!</p>
          <button class="btn btn-primary" onclick="app.navigate('home')"><i class="fa-solid fa-arrow-left"></i> Tiếp tục mua sắm</button>
        </div>
      `;
      this.updateCartSummary(0, 0, 0);
      return;
    }

    container.innerHTML = this.cart.map(item => `
      <div class="component-row has-selected">
        <div class="comp-selected-info">
          <img src="${item.imageUrl}" class="comp-thumb" alt="${item.productName}">
          <div class="comp-name-specs">
            <h4>${item.productName}</h4>
            <p>${item.category} • Đơn giá: ${this.formatMoney(item.price)}</p>
          </div>
        </div>
        <div class="comp-price-action">
          <div style="display: flex; align-items: center; gap: 8px; background: var(--bg-input); padding: 4px 8px; border-radius: 6px; border: 1px solid var(--border-color);">
            <button class="btn-sm" style="background: none; border: none; color: #0f172a; cursor: pointer;" onclick="app.updateCartQty('${item.productId}', -1)">-</button>
            <span style="font-weight: 600; min-width: 20px; text-align: center;">${item.quantity}</span>
            <button class="btn-sm" style="background: none; border: none; color: #0f172a; cursor: pointer;" onclick="app.updateCartQty('${item.productId}', 1)">+</button>
          </div>
          <div class="comp-price">${this.formatMoney(item.price * item.quantity)}</div>
          <button class="btn btn-danger btn-sm" onclick="app.removeFromCart('${item.productId}')">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
      </div>
    `).join('');

    this.recalculateCartShipping();
    this.renderCheckoutQuickVouchers();
  },

  async renderCheckoutQuickVouchers() {
    const box = document.getElementById('checkoutQuickVouchers');
    if (!box) return;
    const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    try {
      const res = await fetch('/api/promotions');
      const list = await res.json();
      if (!Array.isArray(list) || !list.length) {
        box.innerHTML = '';
        return;
      }
      box.innerHTML = `
        <div style="font-size: 0.74rem; color: var(--text-muted); margin-bottom: 5px; font-weight: 600;">
          <i class="fa-solid fa-ticket text-primary"></i> Chọn nhanh Voucher khả dụng (1-click):
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 6px;">
          ${list.map(p => {
            const minReq = Number(p.minOrderAmount !== undefined ? p.minOrderAmount : p.minOrderValue) || 0;
            const ok = subtotal >= minReq && subtotal > 0;
            const estDisc = ok ? Math.min(p.maxDiscountAmount, Math.round(subtotal * p.discountPercent / 100)) : 0;
            const active = this.appliedVoucher && this.appliedVoucher.code === p.code;
            return `
              <button type="button"
                onclick="app.quickApplyVoucher('${p.code}')"
                style="padding: 4px 9px; border-radius: 6px; font-size: 0.72rem; font-weight: 600; cursor: pointer; border: 1px solid ${active ? '#10b981' : (ok ? '#0284c7' : 'var(--border-color)')}; background: ${active ? '#ecfdf5' : (ok ? 'rgba(2,132,199,0.08)' : 'var(--bg-subtle)')}; color: ${active ? '#047857' : (ok ? '#0369a1' : 'var(--text-muted)')};"
                title="${p.title} (Đơn tối thiểu ${this.formatMoney(minReq)})">
                <strong>${p.code}</strong> ${ok ? `(-${this.formatMoney(estDisc)})` : `(Từ ${this.formatMoney(minReq)})`}
              </button>
            `;
          }).join('')}
        </div>
      `;
    } catch (e) {}
  },

  quickApplyVoucher(code) {
    const clean = String(code || '').trim().toUpperCase();
    // Auto-select matching payment gateway for payment-specific vouchers (real-world UX)
    if (clean.startsWith('VNPAY')) {
      const r = document.querySelector('input[name="paymentRadio"][value="VNPAY"]');
      if (r) r.checked = true;
    } else if (clean.startsWith('MOMO')) {
      const r = document.querySelector('input[name="paymentRadio"][value="MOMO"]');
      if (r) r.checked = true;
    }
    const inp = document.getElementById('checkoutVoucherInput');
    if (inp) inp.value = clean;
    this.applyCheckoutVoucher();
  },

  handlePaymentMethodChange() {
    if (!this.appliedVoucher) return;
    const pm = document.querySelector('input[name="paymentRadio"]:checked')?.value || 'COD';
    const reqPm = this.appliedVoucher.requiredPaymentMethod;
    if (reqPm && reqPm !== pm) {
      const msgEl = document.getElementById('voucherMessage');
      const warn = `Đã gỡ mã [${this.appliedVoucher.code}] vì mã này chỉ áp dụng cho thanh toán ${reqPm === 'VNPAY' ? 'VNPAY-QR' : 'Ví MoMo'}!`;
      this.appliedVoucher = null;
      if (msgEl) { msgEl.style.color = '#ef4444'; msgEl.textContent = warn; }
      this.showToast(warn, 'warning');
      this.recalculateCartShipping();
      this.renderCheckoutQuickVouchers();
    }
  },

  handleShippingMethodChange() {
    const method = document.getElementById('checkoutShippingMethod').value;
    const whGroup = document.getElementById('pickupWarehouseSelectGroup');
    const addrGroup = document.getElementById('shippingAddressGroup');
    const carrierBox = document.getElementById('carrierRateComparisonBox');

    if (method === 'NHAN_TAI_KHO') {
      whGroup.style.display = 'block';
      addrGroup.style.display = 'none';
      if (carrierBox) carrierBox.style.display = 'none';
    } else {
      whGroup.style.display = 'none';
      addrGroup.style.display = 'block';
      if (carrierBox) carrierBox.style.display = 'block';
    }
    this.recalculateCartShipping();
  },

  async recalculateCartShipping() {
    const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const method = document.getElementById('checkoutShippingMethod')?.value || 'GIAO_TAN_NOI';
    const city = document.getElementById('checkoutCity')?.value || 'TP. Hồ Chí Minh';
    const carrierOptionsEl = document.getElementById('carrierOptionsList');

    let shippingFee = 45000;
    if (method === 'NHAN_TAI_KHO') {
      shippingFee = 0;
    } else {
      try {
        const res = await fetch('/api/shipping/calculate-rates', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fromWarehouseCode: 'WH-HCM',
            destinationCity: city,
            weightKg: Math.max(1.5, this.cart.length * 1.2),
            orderValue: subtotal
          })
        });
        const rates = await res.json();
        if (rates && rates.length > 0 && carrierOptionsEl) {
          if (this.selectedCarrierFee === null) {
            this.selectedCarrierFee = subtotal >= 15000000 ? 0 : (rates[0].totalFee ?? rates[0].fee ?? 35000);
          }
          carrierOptionsEl.innerHTML = rates.map((r, idx) => {
            const rawFee = r.totalFee !== undefined ? r.totalFee : (r.fee !== undefined ? r.fee : 35000);
            const feeDisplay = subtotal >= 15000000 ? 'Miễn phí (Đơn > 15Tr)' : this.formatMoney(rawFee);
            const effFee = subtotal >= 15000000 ? 0 : rawFee;
            const svc = r.serviceType || r.serviceName || 'Chuyển phát nhanh';
            const eta = r.estimatedDelivery || r.estimatedTime || '1 - 2 ngày';
            return `
              <label style="display: flex; justify-content: space-between; align-items: center; background: var(--bg-card); padding: 7px 10px; border-radius: 6px; cursor: pointer; border: 1px solid var(--border-color);">
                <div>
                  <input type="radio" name="carrierRateRadio" ${idx === 0 ? 'checked' : ''} onchange="app.selectCarrierFee(${effFee})">
                  <strong style="color: var(--text-main);">${r.carrierName}</strong> - <span style="color: var(--text-muted);">${svc} (${eta})</span>
                </div>
                <strong style="color: #059669;">${feeDisplay}</strong>
              </label>
            `;
          }).join('');
          shippingFee = subtotal >= 15000000 ? 0 : (rates[0].totalFee ?? rates[0].fee ?? 35000);
        }
      } catch (e) {
        shippingFee = subtotal >= 15000000 ? 0 : (city === 'TP. Hồ Chí Minh' ? 25000 : 45000);
      }
    }

    let discount = 0;
    if (this.appliedVoucher) {
      const minReq = Number(this.appliedVoucher.minOrderAmount || 0);
      if (subtotal < minReq) {
        const msgEl = document.getElementById('voucherMessage');
        if (msgEl) {
          msgEl.style.color = '#ef4444';
          msgEl.textContent = `Đã gỡ mã ${this.appliedVoucher.code} vì giá trị đơn hàng hiện nhỏ hơn mức tối thiểu ${this.formatMoney(minReq)}.`;
        }
        this.appliedVoucher = null;
      } else {
        discount = Math.round((subtotal * this.appliedVoucher.discountPercent) / 100);
        if (discount > this.appliedVoucher.maxDiscountAmount) {
          discount = this.appliedVoucher.maxDiscountAmount;
        }
      }
    }

    this.updateCartSummary(subtotal, shippingFee, discount);
  },

  selectCarrierFee(fee) {
    this.selectedCarrierFee = fee;
    const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    let discount = 0;
    if (this.appliedVoucher) {
      discount = Math.round((subtotal * this.appliedVoucher.discountPercent) / 100);
      if (discount > this.appliedVoucher.maxDiscountAmount) {
        discount = this.appliedVoucher.maxDiscountAmount;
      }
    }
    this.updateCartSummary(subtotal, fee, discount);
  },

  updateCartSummary(subtotal, shippingFee, discount) {
    const total = Math.max(0, subtotal + shippingFee - discount);

    document.getElementById('cartSubtotalText').textContent = this.formatMoney(subtotal);
    document.getElementById('cartShippingFeeText').textContent = shippingFee === 0 ? 'Miễn phí' : this.formatMoney(shippingFee);
    document.getElementById('cartDiscountText').textContent = '-' + this.formatMoney(discount);
    document.getElementById('cartTotalText').textContent = this.formatMoney(total);
  },

  async applyCheckoutVoucher() {
    const code = (document.getElementById('checkoutVoucherInput')?.value || '').trim().toUpperCase();
    const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const msgEl = document.getElementById('voucherMessage');

    if (!code) {
      if (msgEl) { msgEl.style.color = '#ef4444'; msgEl.textContent = 'Vui lòng nhập hoặc chọn mã giảm giá!'; }
      return;
    }

    const pm = document.querySelector('input[name="paymentRadio"]:checked')?.value || 'COD';
    try {
      const res = await fetch('/api/promotions/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code, subtotal: subtotal, orderTotal: subtotal, paymentMethod: pm })
      });
      const data = await res.json();
      if (data.valid) {
        this.appliedVoucher = {
          code: data.voucherCode || data.code || code,
          requiredPaymentMethod: data.requiredPaymentMethod || null,
          discountAmount: data.discountAmount || 0,
          discountPercent: data.discountPercent || 10,
          maxDiscountAmount: data.maxDiscountAmount || data.discountAmount || 0,
          minOrderAmount: data.minOrderAmount || 0
        };
        if (msgEl) {
          msgEl.style.color = '#10b981';
          msgEl.textContent = data.message;
        }
        this.showToast(data.message, 'success');
        this.recalculateCartShipping();
        this.renderCheckoutQuickVouchers();
      } else {
        this.appliedVoucher = null;
        if (msgEl) {
          msgEl.style.color = '#ef4444';
          msgEl.textContent = data.message;
        }
        this.showToast(data.message, 'warning');
        this.recalculateCartShipping();
        this.renderCheckoutQuickVouchers();
      }
    } catch (e) {
      console.error(e);
    }
  },

  // --- NEWS & PROMOTIONS VIEWS ---
  async loadNews() {
    try {
      const res = await fetch('/api/news');
      const list = await res.json();
      const container = document.getElementById('newsListContainer');
      if (!container) return;

      container.innerHTML = list.map(n => `
        <div style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-md); overflow: hidden;">
          <img src="${n.imageUrl}" alt="${n.title}" style="height: 220px; width: 100%; object-fit: cover;">
          <div style="padding: 20px;">
            <div style="font-size: 0.75rem; color: #38bdf8; font-weight: 600; text-transform: uppercase; margin-bottom: 6px;">
              ${n.category} • Tác giả: ${n.author} • ${n.publishedDate}
            </div>
            <h3 style="font-size: 1.15rem; color: #0f172a; margin-bottom: 10px; line-height: 1.4;">${n.title}</h3>
            <p style="font-size: 0.88rem; color: var(--text-muted); line-height: 1.6; margin-bottom: 15px;">${n.content}</p>
            <div style="font-size: 0.78rem; color: var(--text-muted);"><i class="fa-solid fa-eye"></i> ${n.viewsCount} lượt xem</div>
          </div>
        </div>
      `).join('');
    } catch (e) {
      console.error(e);
    }
  },

  async loadPromotions() {
    try {
      const res = await fetch('/api/promotions');
      const list = await res.json();
      const container = document.getElementById('promotionsGrid');
      if (!container) return;

      container.innerHTML = list.map(p => `
        <div style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-md); overflow: hidden; display: flex; flex-direction: column;">
          <img src="${p.bannerUrl}" alt="${p.title}" style="height: 140px; width: 100%; object-fit: cover;">
          <div style="padding: 18px; flex: 1; display: flex; flex-direction: column;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <span class="role-badge-pill" style="background: #ef4444;">GIẢM ${p.discountPercent}%</span>
              <small style="color: var(--text-muted);">Hạn đến ${p.validUntil}</small>
            </div>
            <h4 style="font-size: 1rem; color: #0f172a; margin-bottom: 6px;">${p.title}</h4>
            <p style="font-size: 0.82rem; color: var(--text-muted); margin-bottom: 15px; flex: 1;">${p.description}</p>
            <div style="background: var(--bg-input); border: 1px dashed #38bdf8; padding: 8px 12px; border-radius: 6px; display: flex; justify-content: space-between; align-items: center;">
              <strong style="color: #38bdf8; letter-spacing: 1px;">${p.code}</strong>
              <button class="btn btn-outline btn-sm" onclick="navigator.clipboard.writeText('${p.code}'); app.showToast('Đã sao chép mã ${p.code}!');">Sao Chép</button>
            </div>
          </div>
        </div>
      `).join('');
    } catch (e) {
      console.error(e);
    }
  },

  // --- ADMIN VIEW ---
  async loadAdminDashboard() {
    const deniedBox = document.getElementById('adminAccessDeniedBox');
    const workspace = document.getElementById('adminAuthorizedWorkspace');
    if (!this.isIoTAuthorized()) {
      if (deniedBox) deniedBox.style.display = 'block';
      if (workspace) workspace.style.display = 'none';
      return;
    }
    if (deniedBox) deniedBox.style.display = 'none';
    if (workspace) workspace.style.display = 'block';
    if (window.adminErp) {
      adminErp.init();
      if (adminErp.activeTab && adminErp.activeTab !== 'overview') {
        adminErp.switchTab(adminErp.activeTab);
      }
    }

    try {
      const statsRes = await fetch('/api/admin/dashboard');
      const stats = await statsRes.json();
      const grid = document.getElementById('adminStatsGrid');
      if (grid) {
        grid.innerHTML = `
          <div class="wattage-meter-box">
            <small style="color: var(--text-muted);">Tổng Doanh Thu Đã Thu</small>
            <h3 style="font-size: 1.5rem; color: #10b981;">${this.formatMoney(stats.totalRevenue)}</h3>
          </div>
          <div class="wattage-meter-box">
            <small style="color: var(--text-muted);">Tổng Đơn Hàng</small>
            <h3 style="font-size: 1.5rem; color: #0f172a;">${stats.totalOrders} Đơn</h3>
          </div>
          <div class="wattage-meter-box">
            <small style="color: var(--text-muted);">Container Đang Vận Chuyển</small>
            <h3 style="font-size: 1.5rem; color: #38bdf8;">${stats.activeContainersInTransit} / ${stats.totalContainers} Container</h3>
          </div>
          <div class="wattage-meter-box">
            <small style="color: var(--text-muted);">Cảnh Báo Cảm Biến IoT</small>
            <h3 style="font-size: 1.5rem; color: #ef4444;">${stats.activeIoTAlerts} Sự Cố</h3>
          </div>
        `;
      }

      const ordRes = await fetch('/api/orders');
      const orders = await ordRes.json();
      this.renderAdminCharts();
      const tableWrap = document.getElementById('adminOrdersTableContainer');
      if (tableWrap) {
        tableWrap.innerHTML = `
          <table style="width: 100%; border-collapse: collapse; font-size: 0.85rem; text-align: left;">
            <thead>
              <tr style="border-bottom: 2px solid var(--border-color); color: var(--text-muted);">
                <th style="padding: 10px;">Mã Đơn</th>
                <th style="padding: 10px;">Khách Hàng</th>
                <th style="padding: 10px;">Tổng Tiền</th>
                <th style="padding: 10px;">Phương Thức</th>
                <th style="padding: 10px;">Thanh Toán</th>
                <th style="padding: 10px;">Trạng Thái</th>
                <th style="padding: 10px;">Thao Tác</th>
              </tr>
            </thead>
            <tbody>
              ${orders.map(o => `
                <tr style="border-bottom: 1px solid rgba(255,255,255,0.05);">
                  <td style="padding: 10px; font-weight: 700; color: #38bdf8;">${o.orderCode}</td>
                  <td style="padding: 10px;">${o.customerName} (${o.customerPhone})</td>
                  <td style="padding: 10px; font-weight: 700;">${this.formatMoney(o.totalAmount)}</td>
                  <td style="padding: 10px;"><span class="badge-tag" style="padding: 2px 6px;">${o.paymentMethod}</span></td>
                  <td style="padding: 10px;">
                    <span style="color: ${o.paymentStatus === 'DA_THANH_TOAN' ? '#10b981' : '#f59e0b'}; font-weight: 600;">
                      ${o.paymentStatus === 'DA_THANH_TOAN' ? 'Đã Thanh Toán' : 'Chờ Thanh Toán'}
                    </span>
                  </td>
                  <td style="padding: 10px;">${o.orderStatus}</td>
                  <td style="padding: 10px;">
                    <div style="display: flex; gap: 6px; align-items: center; flex-wrap: wrap;">
                      <select class="role-select" onchange="app.updateAdminOrderStatus('${o.orderCode}', this.value)">
                        <option value="CHO_XAC_NHAN" ${o.orderStatus === 'CHO_XAC_NHAN' ? 'selected' : ''}>Chờ xác nhận</option>
                        <option value="DANG_XU_LY" ${o.orderStatus === 'DANG_XU_LY' ? 'selected' : ''}>Đang xử lý kho</option>
                        <option value="DANG_VAN_CHUYEN" ${o.orderStatus === 'DANG_VAN_CHUYEN' ? 'selected' : ''}>Đang vận chuyển</option>
                        <option value="HOAN_THANH" ${o.orderStatus === 'HOAN_THANH' ? 'selected' : ''}>Hoàn thành</option>
                        <option value="DA_HUY" ${o.orderStatus === 'DA_HUY' ? 'selected' : ''}>Hủy đơn</option>
                      </select>
                      <button class="btn btn-outline btn-sm" style="padding: 3px 8px; font-size: 0.75rem;" onclick="app.viewInvoice('${o.orderCode}')" title="Xem hóa đơn điện tử VAT">
                        <i class="fa-solid fa-file-invoice"></i> Hóa đơn
                      </button>
                      <button class="btn btn-outline btn-sm" style="padding: 3px 8px; font-size: 0.75rem;" onclick="app.trackOrder('${o.orderCode}')" title="Tra cứu vận đơn GHTK/GHN">
                        <i class="fa-solid fa-truck-fast"></i> Vận đơn
                      </button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        `;
      }

      // Load Email Notification Logs (Week 11-12)
      const emailWrap = document.getElementById('adminEmailLogsContainer');
      if (emailWrap) {
        try {
          const emRes = await fetch('/api/orders/email-logs');
          const logs = await emRes.json();
          emailWrap.innerHTML = logs.length === 0
            ? '<div style="color: var(--text-muted); font-size: 0.82rem;">Chưa có nhật ký email nào.</div>'
            : `<div style="display: flex; flex-direction: column; gap: 8px; max-height: 240px; overflow-y: auto;">
                ${logs.map(l => `
                  <div style="background: var(--bg-input); padding: 10px; border-radius: 6px; border-left: 3px solid #10b981; font-size: 0.8rem;">
                    <div style="display: flex; justify-content: space-between; color: #38bdf8; font-weight: 600;">
                      <span><i class="fa-solid fa-paper-plane"></i> To: ${l.recipient}</span>
                      <small style="color: var(--text-muted);">${l.sentAt}</small>
                    </div>
                    <div style="color: #0f172a; font-weight: 600; margin-top: 3px;">${l.subject}</div>
                    <div style="font-size: 0.72rem; color: #10b981; margin-top: 2px;">Trạng thái: ${l.status} • Mã ĐH: ${l.orderCode}</div>
                  </div>
                `).join('')}
              </div>`;
        } catch (err) {}
      }

      // Load Repair Service Tickets with Admin Stage Updater
      const repairWrap = document.getElementById('adminRepairTicketsContainer');
      if (repairWrap) {
        try {
          const rpRes = await fetch('/api/repair/tickets');
          const tickets = await rpRes.json();
          repairWrap.innerHTML = `<div style="display: flex; flex-direction: column; gap: 8px; max-height: 240px; overflow-y: auto;">
            ${tickets.map(t => `
              <div style="background: var(--bg-input); padding: 10px; border-radius: 6px; border-left: 3px solid #f59e0b; font-size: 0.8rem;">
                <div style="display: flex; justify-content: space-between; align-items: center; gap: 6px;">
                  <strong style="color: #38bdf8;">${t.id} - ${t.customerName} (${t.phoneNumber})</strong>
                  <select class="role-select" style="font-size: 0.72rem; padding: 2px 6px;" onchange="app.adminUpdateRepairStatus('${t.id}', this.value)">
                    <option value="TIEP_NHAN" ${t.status === 'TIEP_NHAN' ? 'selected' : ''}>Tiếp nhận</option>
                    <option value="DANG_CHAN_DOAN" ${t.status === 'DANG_CHAN_DOAN' ? 'selected' : ''}>Chẩn đoán</option>
                    <option value="DANG_SUA_CHUA" ${t.status === 'DANG_SUA_CHUA' ? 'selected' : ''}>Đang sửa chữa</option>
                    <option value="KIEM_THU_QA" ${t.status === 'KIEM_THU_QA' ? 'selected' : ''}>Kiểm thử QA</option>
                    <option value="SAN_SANG_TRA" ${t.status === 'SAN_SANG_TRA' ? 'selected' : ''}>Hoàn thành bàn giao</option>
                  </select>
                </div>
                <div style="color: #0f172a; margin-top: 3px;">${t.packageName} • Máy: ${t.deviceBrandModel}</div>
                <div style="color: var(--text-muted); font-size: 0.74rem; margin-top: 2px;">KTV: ${t.technicianName} • Chi phí: <strong style="color: #10b981;">${this.formatMoney(t.estimatedCost)}</strong></div>
              </div>
            `).join('')}
          </div>`;
        } catch (err) {}
      }
    } catch (e) {
      console.error(e);
    }
  },

  async adminUpdateRepairStatus(ticketId, status) {
    try {
      const res = await fetch(`/api/repair/tickets/${ticketId}/status`, {
        method: 'PUT',
        headers: this.getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ status, statusMessage: 'Cập nhật tiến độ kỹ thuật từ Bảng điều khiển Quản trị viên.' })
      });
      if (!res.ok) {
        this.showToast('Không thể cập nhật phiếu sửa chữa!', 'error');
        return;
      }
      this.showToast(`Đã cập nhật tiến độ phiếu sửa chữa ${ticketId} -> ${status}`);
      this.loadAdminDashboard();
    } catch (e) {
      console.error(e);
    }
  },

  async adminCreateOrUpdateProduct() {
    const code = document.getElementById('adminProdCode')?.value.trim();
    const name = document.getElementById('adminProdName')?.value.trim();
    const category = document.getElementById('adminProdCat')?.value || 'LAPTOP';
    const brand = (document.getElementById('adminProdBrand')?.value.trim() || 'TECHSTORE').toUpperCase();
    const price = parseFloat(document.getElementById('adminProdPrice')?.value || '0');
    const totalStock = parseInt(document.getElementById('adminProdStock')?.value || '20', 10);

    if (!code || !name || price <= 0) {
      this.showToast('Vui lòng nhập đầy đủ Mã SKU, Tên sản phẩm và Giá bán hợp lệ!');
      return;
    }

    try {
      const payload = {
        code,
        name,
        category,
        brand,
        price,
        originalPrice: Math.round(price * 1.15),
        description: `Sản phẩm chính hãng ${brand} phân phối tại hệ thống 5 kho toàn quốc TechStore, bảo hành 36 tháng.`,
        imageUrl: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500',
        totalStock,
        clearance: false
      };
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const saved = await res.json();
      this.showToast(`Đã lưu & phân bổ tồn kho 5 miền cho sản phẩm [${saved.code}] ${saved.name}!`);
      await this.loadHomeProducts();
      this.loadAdminDashboard();
      if (window.adminErp) {
        adminErp.loadCategoriesAndSyncDropdowns();
        adminErp.loadInventory();
        adminErp.loadDatabaseSchema();
      }
    } catch (e) {
      console.error(e);
      this.showToast('Lỗi khi lưu sản phẩm!');
    }
  },

  async updateAdminOrderStatus(orderCode, status) {
    try {
      const res = await fetch(`/api/orders/${orderCode}/status`, {
        method: 'PUT',
        headers: this.getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ status: status })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === false) {
        this.showToast(data.message || `Không thể chuyển trạng thái đơn ${orderCode}!`, 'warning');
      } else {
        this.showToast(data.message || `Đã cập nhật trạng thái đơn ${orderCode} thành: ${status}`, 'success');
      }
      this.loadAdminDashboard();
    } catch (e) {
      console.error(e);
    }
  },

  // --- ROLE & AUTHENTICATION MANAGEMENT (PRODUCTION) ---
  switchDemoRole(role) {
    const accountMap = {
      'ROLE_CUSTOMER': { id: 'USR-001', username: 'khachhang', fullName: 'Nguyễn Lữ Khâm', email: 'khamnguyen@techstore.vn', phone: '0909123456', address: '236B Lê Văn Sỹ, Phường Tân Sơn Hòa, TP.HCM', role: 'ROLE_CUSTOMER' },
      'ROLE_ADMIN': { id: 'USR-002', username: 'admin', fullName: 'Quản Trị Viên Hệ Thống', email: 'admin@techstore.vn', phone: '0988776655', address: 'Tòa nhà TechStore, Q. Tân Bình, TP.HCM', role: 'ROLE_ADMIN' },
      'ROLE_WAREHOUSE_MANAGER': { id: 'USR-003', username: 'kho_hanoi', fullName: 'Trần Đình Trọng (Quản lý Kho HN)', email: 'khohn@techstore.vn', phone: '0912334455', address: 'KCN Thăng Long, Đông Anh, Hà Nội', role: 'ROLE_WAREHOUSE_MANAGER' },
      'ROLE_LOGISTICS': { id: 'USR-004', username: 'logistics_dn', fullName: 'Lê Văn Hùng (Điều phối Logistics)', email: 'logistics@techstore.vn', phone: '0934567890', address: 'KCN Hòa Khánh, Liên Chiểu, Đà Nẵng', role: 'ROLE_LOGISTICS' }
    };
    const target = accountMap[role] || accountMap['ROLE_CUSTOMER'];
    this.currentUser = { ...target };
    this.updateUserUI();
    this.showToast(`Đã đăng nhập phiên làm việc: ${this.currentUser.fullName}`);
  },

  isIoTAuthorized() {
    if (!this.currentUser || !this.currentUser.id) return false;
    const role = (this.currentUser.role || '').toUpperCase();
    return role === 'ROLE_ADMIN' || role === 'ROLE_WAREHOUSE_MANAGER' || role === 'ROLE_LOGISTICS';
  },

  getAuthHeaders(extra = {}) {
    const role = (this.currentUser && this.currentUser.role) ? this.currentUser.role : 'ROLE_GUEST';
    return Object.assign({ 'X-User-Role': role }, extra);
  },

  updateUserUI() {
    const pill = document.getElementById('currentUserPill');
    const authBtn = document.getElementById('authButtonText');
    const adminTab = document.getElementById('adminNavTab');
    const iotTab = document.getElementById('iotNavTab');
    const headerIot = document.getElementById('headerIotBtn');
    const heroIot = document.getElementById('heroIotBtn');
    const mobileIot = document.getElementById('mobileIotBtn');
    const mobileRepair = document.getElementById('mobileRepairBtn');

    const roleLabels = {
      'ROLE_CUSTOMER': 'Khách Hàng Thành Viên',
      'ROLE_ADMIN': 'Quản Trị ERP',
      'ROLE_WAREHOUSE_MANAGER': 'Quản Lý Kho Tổng',
      'ROLE_LOGISTICS': 'Điều Phối Logistics'
    };

    const authorized = this.isIoTAuthorized();

    if (!this.currentUser || !this.currentUser.id) {
      if (pill) pill.textContent = 'Khách vãng lai';
      if (authBtn) authBtn.textContent = 'Đăng Nhập';
    } else {
      const role = this.currentUser.role || 'ROLE_CUSTOMER';
      if (pill) pill.textContent = roleLabels[role] || 'Thành Viên';
      if (authBtn) authBtn.textContent = this.currentUser.fullName;
    }

    if (adminTab) adminTab.style.display = authorized ? 'flex' : 'none';
    if (iotTab) iotTab.style.display = authorized ? 'flex' : 'none';
    if (headerIot) headerIot.style.display = authorized ? 'flex' : 'none';
    if (heroIot) heroIot.style.display = authorized ? 'inline-flex' : 'none';
    if (mobileIot) mobileIot.style.display = authorized ? 'flex' : 'none';
    if (mobileRepair) mobileRepair.style.display = authorized ? 'none' : 'flex';

    // Re-evaluate access guard if user is currently on warehouses or admin view
    const whView = document.getElementById('view-warehouses');
    if (whView && whView.style.display !== 'none' && window.warehouseMap) {
      warehouseMap.init();
    }
    const adminView = document.getElementById('view-admin');
    if (adminView && adminView.style.display !== 'none') {
      this.loadAdminDashboard();
    }
  },

  async openAuthModal(activeTab = 'profile') {
    const body = document.getElementById('authModalBody');
    if (!body) return;

    if ((!this.currentUser || !this.currentUser.id) && activeTab !== 'register') {
      activeTab = 'login';
    }

    // Fetch user's real orders if viewing 'orders' tab
    let userOrders = [];
    if (activeTab === 'orders' && this.currentUser && this.currentUser.id) {
      try {
        const res = await fetch('/api/orders');
        const allOrders = await res.json();
        userOrders = allOrders.filter(o =>
          o.userId === this.currentUser.id ||
          o.customerPhone === (this.currentUser.phone || '0909123456') ||
          o.customerName === this.currentUser.fullName
        );
      } catch (e) {}
    }

    const tabNavHtml = `
      <div style="display: flex; gap: 6px; border-bottom: 1px solid var(--border-color); padding-bottom: 10px; margin-bottom: 16px; flex-wrap: wrap;">
        ${this.currentUser && this.currentUser.id ? `
          <button class="btn ${activeTab === 'profile' ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="app.openAuthModal('profile')">
            <i class="fa-solid fa-id-card"></i> Hồ Sơ Tài Khoản
          </button>
          <button class="btn ${activeTab === 'orders' ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="app.openAuthModal('orders')">
            <i class="fa-solid fa-box-open"></i> Đơn Hàng Của Tôi
          </button>
        ` : ''}
        <button class="btn ${activeTab === 'login' ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="app.openAuthModal('login')">
          <i class="fa-solid fa-right-to-bracket"></i> ${this.currentUser && this.currentUser.id ? 'Đổi Tài Khoản / Phân Quyền' : 'Đăng Nhập'}
        </button>
        <button class="btn ${activeTab === 'register' ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="app.openAuthModal('register')">
          <i class="fa-solid fa-user-plus"></i> Đăng Ký Mới
        </button>
      </div>
    `;

    let contentHtml = '';
    if (activeTab === 'profile' && this.currentUser && this.currentUser.id) {
      contentHtml = `
        <div style="display: flex; gap: 16px; align-items: center; background: rgba(56, 189, 248, 0.1); border: 1px solid #38bdf8; border-radius: 10px; padding: 14px; margin-bottom: 16px;">
          <img src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120" style="width: 60px; height: 60px; border-radius: 50%; border: 2px solid #38bdf8; object-fit: cover;">
          <div style="flex: 1;">
            <h3 style="font-size: 1.05rem; color: #0f172a; margin: 0 0 3px 0;">${this.currentUser.fullName}</h3>
            <div style="font-size: 0.8rem; color: #94a3b8;"><i class="fa-solid fa-envelope"></i> ${this.currentUser.email} • Mã TV: <strong>${this.currentUser.id}</strong></div>
            <div style="font-size: 0.8rem; color: #10b981; margin-top: 3px;"><i class="fa-solid fa-shield-halved"></i> Phân quyền hệ thống: <strong>${this.currentUser.role}</strong></div>
          </div>
          ${this.currentUser.role !== 'ROLE_CUSTOMER' ? `
            <button class="btn btn-primary btn-sm" onclick="app.closeModal('authModal'); app.navigate('admin');">
              <i class="fa-solid fa-gauge-high"></i> Mở ERP
            </button>
          ` : ''}
        </div>

        <div style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 8px; padding: 14px; margin-bottom: 14px; font-size: 0.84rem;">
          <div style="font-weight: 700; color: #38bdf8; margin-bottom: 10px;"><i class="fa-solid fa-user-pen"></i> Cập Nhật Thông Tin Cá Nhân & Địa Chỉ Giao Hàng:</div>
          <div style="display: flex; flex-direction: column; gap: 10px;">
            <div>
              <label style="font-size: 0.76rem; color: var(--text-muted);">Họ và tên:</label>
              <input type="text" id="profFullName" class="search-input" style="border-radius: 6px; padding: 6px 10px; margin-top: 3px;" value="${this.currentUser.fullName}">
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
              <div>
                <label style="font-size: 0.76rem; color: var(--text-muted);">Email nhận hóa đơn VAT:</label>
                <input type="email" id="profEmail" class="search-input" style="border-radius: 6px; padding: 6px 10px; margin-top: 3px;" value="${this.currentUser.email}">
              </div>
              <div>
                <label style="font-size: 0.76rem; color: var(--text-muted);">Số điện thoại bảo hành:</label>
                <input type="text" id="profPhone" class="search-input" style="border-radius: 6px; padding: 6px 10px; margin-top: 3px;" value="${this.currentUser.phone || '0909123456'}">
              </div>
            </div>
            <div>
              <label style="font-size: 0.76rem; color: var(--text-muted);">Địa chỉ nhận hàng mặc định:</label>
              <input type="text" id="profAddress" class="search-input" style="border-radius: 6px; padding: 6px 10px; margin-top: 3px;" value="${this.currentUser.address || '236B Lê Văn Sỹ, Phường Tân Sơn Hòa, TP.HCM'}">
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 4px;">
              <button class="btn btn-outline btn-sm" style="border-color: #ef4444; color: #ef4444;" onclick="app.logoutUser()">
                <i class="fa-solid fa-power-off"></i> Đăng Xuất
              </button>
              <button class="btn btn-primary btn-sm" onclick="app.saveUserProfile()">
                <i class="fa-solid fa-floppy-disk"></i> Lưu Thay Đổi Hồ Sơ
              </button>
            </div>
          </div>
        </div>
      `;
    } else if (activeTab === 'orders') {
      contentHtml = `
        <h4 style="font-size: 0.95rem; color: #0f172a; margin-bottom: 10px;"><i class="fa-solid fa-receipt text-primary"></i> Lịch Sử Đơn Hàng Của Bạn (${userOrders.length} đơn)</h4>
        <div style="display: flex; flex-direction: column; gap: 10px; max-height: 340px; overflow-y: auto;">
          ${userOrders.length === 0 ? `<div style="color: var(--text-muted); padding: 20px; text-align: center;">Bạn chưa có đơn hàng nào.</div>` : userOrders.map(o => {
            const canCancel = o.orderStatus === 'CHO_XAC_NHAN' || o.orderStatus === 'DANG_XU_LY';
            return `
              <div style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 8px; padding: 12px; font-size: 0.82rem;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                  <strong style="color: #38bdf8; font-size: 0.92rem;">#${o.orderCode}</strong>
                  <span class="role-badge-pill" style="background: ${o.orderStatus === 'DA_HUY' ? '#ef4444' : '#10b981'}; font-size: 0.7rem;">${o.orderStatus}</span>
                </div>
                <div style="color: var(--text-main); margin-bottom: 4px;">Tổng thanh toán: <strong style="color: #0284c7;">${this.formatMoney(o.totalAmount)}</strong> • Phương thức: <strong>${o.paymentMethod}</strong> (${o.paymentStatus})</div>
                <div style="color: var(--text-muted); font-size: 0.76rem; margin-bottom: 8px;">Kho xuất: ${o.pickupWarehouseName || 'Kho Tổng Miền Nam (TP.HCM)'}</div>
                <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                  <button class="btn btn-outline btn-sm" style="padding: 3px 8px; font-size: 0.74rem;" onclick="app.closeModal('authModal'); app.trackOrder('${o.orderCode}')">
                    <i class="fa-solid fa-truck-fast"></i> Hành trình đơn
                  </button>
                  <button class="btn btn-outline btn-sm" style="padding: 3px 8px; font-size: 0.74rem;" onclick="app.closeModal('authModal'); app.viewInvoice('${o.orderCode}')">
                    <i class="fa-solid fa-file-invoice"></i> Hóa đơn VAT
                  </button>
                  ${canCancel ? `
                    <button class="btn btn-outline btn-sm" style="padding: 3px 8px; font-size: 0.74rem; border-color: #ef4444; color: #ef4444;" onclick="app.cancelCustomerOrder('${o.orderCode}')">
                      <i class="fa-solid fa-ban"></i> Hủy Đơn & Hoàn Kho
                    </button>
                  ` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else if (activeTab === 'login') {
      contentHtml = `
        <div style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 8px; padding: 16px; margin-bottom: 14px;">
          <div style="display: flex; flex-direction: column; gap: 10px; font-size: 0.85rem;">
            <div>
              <label style="color: var(--text-muted); font-size: 0.78rem;">Tên đăng nhập hoặc Email:</label>
              <input type="text" id="loginUsernameInput" class="search-input" style="border-radius: 6px; padding: 8px 12px; margin-top: 4px;" placeholder="Nhập tên đăng nhập hoặc email..." autocomplete="username">
            </div>
            <div>
              <label style="color: var(--text-muted); font-size: 0.78rem;">Mật khẩu:</label>
              <input type="password" id="loginPasswordInput" class="search-input" style="border-radius: 6px; padding: 8px 12px; margin-top: 4px;" placeholder="Nhập mật khẩu..." autocomplete="current-password" onkeypress="if(event.key==='Enter') app.loginWithCredentials()">
            </div>
            <button class="btn btn-primary" style="width: 100%; margin-top: 4px;" onclick="app.loginWithCredentials()">
              <i class="fa-solid fa-right-to-bracket"></i> Đăng Nhập Hệ Thống
            </button>
          </div>
        </div>

        <div style="text-align: center; font-size: 0.8rem; color: var(--text-muted); margin-bottom: 12px;">
          Chưa có tài khoản? <a href="javascript:void(0)" style="color: #0284c7; font-weight: 600;" onclick="app.openAuthModal('register')">Đăng ký tài khoản mới ngay</a>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          <button class="btn btn-outline btn-sm" style="background: white; color: #1e293b; border-color: #cbd5e1; justify-content: center;" onclick="app.loginOAuth('Google')">
            <i class="fa-brands fa-google text-danger"></i> Đăng nhập Google
          </button>
          <button class="btn btn-outline btn-sm" style="background: #1877f2; color: #ffffff; border-color: #1877f2; justify-content: center;" onclick="app.loginOAuth('Facebook')">
            <i class="fa-brands fa-facebook"></i> Đăng nhập Facebook
          </button>
        </div>
      `;
    } else if (activeTab === 'register') {
      contentHtml = `
        <div style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 8px; padding: 16px;">
          <div style="display: flex; flex-direction: column; gap: 10px; font-size: 0.84rem;">
            <div>
              <label style="color: var(--text-muted); font-size: 0.76rem;">Họ và tên khách hàng (*):</label>
              <input type="text" id="regFullName" class="search-input" style="border-radius: 6px; padding: 7px 10px; margin-top: 3px;" placeholder="VD: Phạm Quốc Anh">
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
              <div>
                <label style="color: var(--text-muted); font-size: 0.76rem;">Tên tài khoản (*):</label>
                <input type="text" id="regUsername" class="search-input" style="border-radius: 6px; padding: 7px 10px; margin-top: 3px;" placeholder="VD: quocanh99">
              </div>
              <div>
                <label style="color: var(--text-muted); font-size: 0.76rem;">Mật khẩu (*):</label>
                <input type="password" id="regPassword" class="search-input" style="border-radius: 6px; padding: 7px 10px; margin-top: 3px;" placeholder="Tối thiểu 6 ký tự">
              </div>
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
              <div>
                <label style="color: var(--text-muted); font-size: 0.76rem;">Email (*):</label>
                <input type="email" id="regEmail" class="search-input" style="border-radius: 6px; padding: 7px 10px; margin-top: 3px;" placeholder="quocanh@gmail.com">
              </div>
              <div>
                <label style="color: var(--text-muted); font-size: 0.76rem;">Số điện thoại (*):</label>
                <input type="text" id="regPhone" class="search-input" style="border-radius: 6px; padding: 7px 10px; margin-top: 3px;" placeholder="0912345678">
              </div>
            </div>
            <button class="btn btn-primary" style="width: 100%; margin-top: 6px;" onclick="app.registerAccount()">
              <i class="fa-solid fa-user-check"></i> Tạo Tài Khoản Mới
            </button>
          </div>
        </div>
      `;
    }

    body.innerHTML = `
      ${tabNavHtml}
      ${contentHtml}
      <div style="border-top: 1px solid var(--border-color); padding-top: 12px; margin-top: 14px; display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 0.75rem; color: var(--text-muted);"><i class="fa-solid fa-lock text-accent"></i> Bảo mật xác thực HMAC-SHA256 JWT</span>
        <button class="btn btn-outline btn-sm" onclick="app.closeModal('authModal')">Đóng</button>
      </div>
    `;

    this.openModal('authModal');
  },

  async loginWithCredentials() {
    const username = document.getElementById('loginUsernameInput')?.value.trim();
    const password = document.getElementById('loginPasswordInput')?.value.trim();
    if (!username || !password) {
      this.showToast('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu!');
      return;
    }

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (!data.success || !data.user) {
        this.showToast(data.message || 'Sai tên đăng nhập hoặc mật khẩu!');
        return;
      }
      this.currentUser = data.user;
      this.updateUserUI();
      this.showToast(data.message || `Đăng nhập thành công: ${data.user.fullName}`);
      this.openAuthModal('profile');
    } catch (e) {
      console.error(e);
      this.showToast('Lỗi kết nối máy chủ khi đăng nhập!');
    }
  },

  async registerAccount() {
    const fullName = document.getElementById('regFullName')?.value.trim();
    const username = document.getElementById('regUsername')?.value.trim();
    const password = document.getElementById('regPassword')?.value.trim();
    const email = document.getElementById('regEmail')?.value.trim();
    const phone = document.getElementById('regPhone')?.value.trim();

    if (!fullName || !username || !password || !email) {
      this.showToast('Vui lòng điền đầy đủ thông tin bắt buộc (*)!');
      return;
    }

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, username, password, email, phone, role: 'ROLE_CUSTOMER' })
      });
      const data = await res.json();
      if (!data.success || !data.user) {
        this.showToast(data.message || 'Không thể đăng ký tài khoản!');
        return;
      }
      this.currentUser = data.user;
      this.updateUserUI();
      this.showToast(`Đăng ký thành công! Xin chào ${data.user.fullName}`);
      this.openAuthModal('profile');
    } catch (e) {
      console.error(e);
    }
  },

  async saveUserProfile() {
    if (!this.currentUser || !this.currentUser.id) return;
    const fullName = document.getElementById('profFullName')?.value.trim();
    const email = document.getElementById('profEmail')?.value.trim();
    const phone = document.getElementById('profPhone')?.value.trim();
    const address = document.getElementById('profAddress')?.value.trim();

    try {
      const res = await fetch(`/api/auth/profile/${this.currentUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, phone, address })
      });
      const data = await res.json();
      if (data.success && data.user) {
        this.currentUser = data.user;
        this.updateUserUI();
        this.showToast('Đã lưu thông tin hồ sơ tài khoản thành công!');
        this.openAuthModal('profile');
      }
    } catch (e) {
      console.error(e);
    }
  },

  logoutUser() {
    this.currentUser = null;
    this.updateUserUI();
    this.showToast('Đã đăng xuất tài khoản khỏi phiên làm việc.');
    this.openAuthModal('login');
  },

  async cancelCustomerOrder(orderCode) {
    try {
      const res = await fetch(`/api/orders/${orderCode}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: 'Khách hàng chủ động hủy đơn' })
      });
      const data = await res.json();
      this.showToast(data.message || 'Đã xử lý yêu cầu hủy đơn!');
      if (data.success) {
        await this.loadHomeProducts();
        this.openAuthModal('orders');
      }
    } catch (e) {
      console.error(e);
    }
  },

  loginOAuth(provider) {
    const body = document.getElementById('authModalBody');
    if (!body) return;
    const isGoogle = provider === 'Google';
    const iconHtml = isGoogle
      ? '<i class="fa-brands fa-google" style="color:#ea4335;font-size:1.4rem;"></i>'
      : '<i class="fa-brands fa-facebook" style="color:#1877f2;font-size:1.4rem;"></i>';
    body.innerHTML = `
      <div style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 10px; padding: 18px;">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px;padding-bottom:10px;border-bottom:1px solid var(--border-color);">
          ${iconHtml}
          <div>
            <h4 style="margin:0;font-size:1rem;">Đăng nhập bằng ${provider}</h4>
            <div style="font-size:0.78rem;color:var(--text-muted);">Nhập Email ${provider} của bạn để vào đúng tài khoản cá nhân</div>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;font-size:0.85rem;">
          <div>
            <label style="color:var(--text-muted);font-size:0.78rem;">Email ${provider} của bạn (*):</label>
            <input type="email" id="oauthEmailInput" class="search-input" style="border-radius:6px;padding:8px 12px;margin-top:4px;" placeholder="VD: tenban@gmail.com" autocomplete="email">
          </div>
          <div>
            <label style="color:var(--text-muted);font-size:0.78rem;">Họ và tên hiển thị (nếu đăng nhập lần đầu):</label>
            <input type="text" id="oauthNameInput" class="search-input" style="border-radius:6px;padding:8px 12px;margin-top:4px;" placeholder="VD: Trần Minh Tuấn" onkeypress="if(event.key==='Enter') app.submitOAuthLogin('${provider}')">
          </div>
          <div style="display:flex;gap:8px;margin-top:6px;">
            <button class="btn btn-outline btn-sm" style="flex:1;justify-content:center;" onclick="app.openAuthModal('login')">
              <i class="fa-solid fa-arrow-left"></i> Quay lại
            </button>
            <button class="btn btn-primary btn-sm" style="flex:2;justify-content:center;" onclick="app.submitOAuthLogin('${provider}')">
              <i class="fa-solid fa-right-to-bracket"></i> Tiếp tục với ${provider}
            </button>
          </div>
        </div>
      </div>
    `;
    setTimeout(() => document.getElementById('oauthEmailInput')?.focus(), 50);
  },

  async submitOAuthLogin(provider) {
    const email = (document.getElementById('oauthEmailInput')?.value || '').trim();
    const name = (document.getElementById('oauthNameInput')?.value || '').trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      this.showToast(`Vui lòng nhập đúng địa chỉ Email ${provider} của bạn!`, 'error');
      document.getElementById('oauthEmailInput')?.focus();
      return;
    }
    this.showToast(`Đang xác thực tài khoản ${email} qua ${provider}...`);
    try {
      const res = await fetch('/api/auth/google-simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name, provider })
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.user) {
        this.showToast(data.message || `Không thể đăng nhập bằng ${provider}!`, 'error');
        return;
      }
      this.currentUser = data.user;
      this.updateUserUI();
      this.closeModal('authModal');
      this.showToast(data.message || `Đăng nhập ${provider} thành công: ${data.user.fullName}`);
    } catch (e) {
      console.error(e);
      this.showToast('Lỗi kết nối máy chủ khi đăng nhập OAuth!', 'error');
    }
  },

  handleSearchInput(val) {
    const box = document.getElementById('searchSuggestionsBox');
    if (!box) return;
    const q = (val || '').trim().toLowerCase();
    if (q.length < 1 || !this.productsCache || this.productsCache.length === 0) {
      box.classList.remove('active');
      return;
    }

    const matches = this.productsCache.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      (p.code && p.code.toLowerCase().includes(q)) ||
      (p.socket && p.socket.toLowerCase().includes(q))
    ).slice(0, 6);

    if (matches.length === 0) {
      box.innerHTML = `<div style="padding: 12px 16px; font-size: 0.82rem; color: var(--text-muted);">Không tìm thấy gợi ý khớp với "${val}". Nhấn Enter để tìm kiếm mở rộng.</div>`;
      box.classList.add('active');
      return;
    }

    box.innerHTML = matches.map(p => `
      <div class="suggest-item" onclick="document.getElementById('searchSuggestionsBox').classList.remove('active'); app.openProductDetail('${p.id}')">
        <img src="${p.imageUrl}" alt="${p.name}" onerror="this.onerror=null;this.src='https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500'">
        <div style="flex: 1; min-width: 0;">
          <div style="font-size: 0.85rem; font-weight: 600; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${p.name}</div>
          <div style="font-size: 0.74rem; color: #94a3b8;">${p.category} • ${p.brand} • Kho sẵn: ${p.totalStock}</div>
        </div>
        <div style="text-align: right;">
          <div style="font-size: 0.88rem; font-weight: 700; color: #38bdf8;">${this.formatMoney(p.price)}</div>
          ${p.discountPercent > 0 ? `<small style="color: #ef4444; font-size: 0.7rem;">-${p.discountPercent}%</small>` : ''}
        </div>
      </div>
    `).join('');
    box.classList.add('active');
  },

  handleSearch() {
    const box = document.getElementById('searchSuggestionsBox');
    if (box) box.classList.remove('active');
    const q = document.getElementById('globalSearchInput').value.trim();
    if (q) {
      this.navigate('products', { query: q });
    }
  },

  openModal(id) {
    const m = document.getElementById(id);
    if (m) m.classList.add('active');
  },

  closeModal(id) {
    const m = document.getElementById(id);
    if (m) m.classList.remove('active');
  },

  showToast(msg, type = 'success') {
    const colors = {
      success: { bg: '#0284c7', icon: 'fa-circle-check' },
      error: { bg: '#dc2626', icon: 'fa-circle-xmark' },
      warning: { bg: '#d97706', icon: 'fa-triangle-exclamation' },
      info: { bg: '#4f46e5', icon: 'fa-circle-info' }
    };
    const cfg = colors[type] || colors.success;
    const toast = document.createElement('div');
    toast.className = 'app-toast-notification';
    toast.style.background = cfg.bg;
    toast.innerHTML = `<i class="fa-solid ${cfg.icon}"></i> <span>${msg}</span>`;
    document.body.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 350);
    }, 3000);
  },

  // --- INVOICE, TRACKING & SYNC (WEEKS 11-13) ---
  async viewInvoice(orderCode) {
    const iframe = document.getElementById('invoiceIframe');
    this.openModal('invoiceModal');
    if (iframe) {
      try {
        const res = await fetch('/api/orders/' + encodeURIComponent(orderCode) + '/invoice');
        const html = await res.text();
        iframe.srcdoc = html;
      } catch (e) {
        iframe.src = '/api/orders/' + encodeURIComponent(orderCode) + '/invoice';
      }
    }
  },

  printInvoice() {
    const iframe = document.getElementById('invoiceIframe');
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    }
  },

  async trackOrder(orderCode) {
    try {
      this.showToast('Đang tra cứu hành trình bưu kiện...');
      const res = await fetch('/api/shipping/tracking/' + orderCode);
      const data = await res.json();

      const modalBody = document.getElementById('trackingModalBody');
      if (modalBody) {
        modalBody.innerHTML = `
          <div style="background: var(--bg-card); padding: 15px; border-radius: 8px; border: 1px solid var(--border-color); margin-bottom: 20px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
              <span style="font-size: 0.85rem; color: var(--text-muted);">Mã đơn hàng: <strong style="color: #0f172a;">${data.orderCode}</strong></span>
              <span class="role-badge-pill" style="background: #10b981;">${data.currentStatus}</span>
            </div>
            <div style="font-size: 1.1rem; color: #38bdf8; font-weight: bold; margin-bottom: 4px;">
              <i class="fa-solid fa-barcode"></i> Mã vận đơn: ${data.trackingCode}
            </div>
            <div style="font-size: 0.82rem; color: var(--text-muted);">
              Đơn vị vận chuyển: <strong style="color: var(--text-main);">${data.carrier}</strong> | Shipper: <strong style="color: var(--text-main);">${data.shipperName}</strong> (${data.shipperPhone})
            </div>
          </div>

          <h4 style="font-size: 0.95rem; color: #0f172a; margin-bottom: 12px;"><i class="fa-solid fa-route text-primary"></i> Nhật Ký Hành Trình Bưu Cục:</h4>
          <div style="border-left: 2px solid #0284c7; margin-left: 10px; padding-left: 18px; display: flex; flex-direction: column; gap: 16px;">
            ${data.milestones.map((m, idx) => `
              <div style="position: relative;">
                <div style="position: absolute; left: -25px; top: 0; width: 12px; height: 12px; border-radius: 50%; background: ${idx === data.milestones.length - 1 ? '#10b981' : '#0284c7'}; border: 2px solid white;"></div>
                <div style="font-size: 0.75rem; color: #38bdf8; font-weight: 600;">${m.timestamp} - ${m.location}</div>
                <div style="font-size: 0.9rem; font-weight: bold; color: #0f172a;">${m.statusText}</div>
                <div style="font-size: 0.82rem; color: var(--text-muted);">${m.description}</div>
              </div>
            `).join('')}
          </div>
        `;
      }
      this.openModal('trackingModal');
    } catch (e) {
      console.error(e);
      this.showToast('Lỗi tra cứu vận đơn: ' + e.message);
    }
  },

  async syncDatabases() {
    this.showToast('Đang tiến hành đối soát và đồng bộ hai cơ sở dữ liệu...');
    try {
      const res = await fetch('/api/admin/database/sync', { method: 'POST' });
      const report = await res.json();

      const panel = document.getElementById('adminSyncResultPanel');
      if (panel) {
        panel.style.display = 'block';
        panel.innerHTML = `
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
            <strong style="color: #b45309; font-size: 1rem;"><i class="fa-solid fa-arrows-rotate"></i> BÁO CÁO ĐỐI SOÁT & ĐỒNG BỘ CSDL SONG SONG</strong>
            <span class="role-badge-pill" style="background: #10b981; color: #ffffff;">ĐỘ TOÀN VẸN: ${report.dataIntegrityScorePercent}%</span>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 12px; font-size: 0.82rem; color: #0f172a;">
            <div><strong>Microsoft SQL Server:</strong> <span style="color: #059669; font-weight: 700;">${report.sqlServerStatus}</span></div>
            <div><strong>PostgreSQL PostGIS:</strong> <span style="color: #059669; font-weight: 700;">${report.postgreSqlStatus}</span></div>
            <div><strong>Sản phẩm đã kiểm tra:</strong> ${report.totalProductsChecked} mặt hàng</div>
            <div><strong>Kho bãi đã đối soát:</strong> ${report.totalWarehousesAudited} Hubs (${report.synchronizedDiscrepancies} bản ghi đã cân bằng)</div>
          </div>
          <div style="background: #ffffff; border: 1px solid #cbd5e1; padding: 10px 12px; border-radius: 6px; max-height: 140px; overflow-y: auto; font-family: monospace; font-size: 0.78rem; color: #1e293b; line-height: 1.5;">
            ${report.syncLogs.map(l => `<div>${l}</div>`).join('')}
          </div>
        `;
      }
      this.showToast('Đã hoàn thành đồng bộ dữ liệu song song 100%!');
      this.loadAdminDashboard();
    } catch (e) {
      console.error(e);
      this.showToast('Lỗi khi đồng bộ: ' + e.message);
    }
  },

  // --- REPAIR & MAINTENANCE SERVICE MODULE ---
  async loadRepairView() {
    try {
      const res = await fetch('/api/repair/packages');
      const packages = await res.json();
      this.repairPackagesCache = packages;

      const container = document.getElementById('repairPackagesGrid');
      const select = document.getElementById('rbPackageId');

      if (container) {
        container.innerHTML = packages.map(pkg => `
          <div style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 20px; display: flex; flex-direction: column; justify-content: space-between; transition: transform 0.2s, border-color 0.2s;" onmouseenter="this.style.borderColor='#38bdf8'; this.style.transform='translateY(-3px)'" onmouseleave="this.style.borderColor='var(--border-color)'; this.style.transform='none'">
            <div>
              <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px;">
                <div style="width: 44px; height: 44px; border-radius: 10px; background: rgba(56, 189, 248, 0.15); color: #38bdf8; display: flex; align-items: center; justify-content: center; font-size: 1.25rem;">
                  <i class="fa-solid ${pkg.icon || 'fa-screwdriver-wrench'}"></i>
                </div>
                <span class="role-badge-pill" style="background: rgba(16, 185, 129, 0.2); color: #34d399; font-size: 0.75rem;">
                  <i class="fa-solid fa-shield"></i> BH ${pkg.warranty}
                </span>
              </div>
              <h4 style="color: #0f172a; font-size: 1rem; margin-bottom: 8px; line-height: 1.4;">${pkg.name}</h4>
              <p style="color: var(--text-muted); font-size: 0.83rem; line-height: 1.5; margin-bottom: 14px;">${pkg.description}</p>
            </div>
            <div>
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; border-top: 1px solid var(--border-color); padding-top: 12px;">
                <div>
                  <div style="font-size: 0.72rem; color: var(--text-muted); text-transform: uppercase;">Giá dịch vụ</div>
                  <div style="font-size: 1.2rem; font-weight: 800; color: #38bdf8;">${this.formatMoney(pkg.price)}</div>
                </div>
                <div style="text-align: right;">
                  <div style="font-size: 0.72rem; color: var(--text-muted); text-transform: uppercase;">Thời gian</div>
                  <div style="font-size: 0.85rem; color: #f59e0b; font-weight: 600;"><i class="fa-solid fa-stopwatch"></i> ${pkg.duration || pkg.estimatedTime || '30 - 60 Phút'}</div>
                </div>
              </div>
              <button class="btn btn-outline btn-sm" style="width: 100%; border-color: #38bdf8; color: #38bdf8;" onclick="app.selectRepairPackage('${pkg.id}')">
                <i class="fa-solid fa-calendar-plus"></i> Đặt Lịch Gói Này
              </button>
            </div>
          </div>
        `).join('');
      }

      if (select) {
        select.innerHTML = packages.map(pkg => `
          <option value="${pkg.id}">${pkg.name} - ${this.formatMoney(pkg.price)}</option>
        `).join('');
      }

      // Default date to today
      const dateInput = document.getElementById('rbAppointmentDate');
      if (dateInput && !dateInput.value) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.value = today;
      }
    } catch (e) {
      console.error(e);
    }
  },

  selectRepairPackage(pkgId) {
    const select = document.getElementById('rbPackageId');
    if (select) {
      select.value = pkgId;
    }
    const form = document.getElementById('repairBookingForm');
    if (form) {
      form.scrollIntoView({ behavior: 'smooth', block: 'center' });
      form.style.boxShadow = '0 0 15px rgba(56, 189, 248, 0.5)';
      setTimeout(() => { form.style.boxShadow = 'none'; }, 1500);
    }
    this.showToast('Đã chọn gói dịch vụ. Vui lòng điền thông tin để xác nhận lịch!');
  },

  toggleRepairAddress(isHome) {
    const group = document.getElementById('rbAddressGroup');
    if (group) {
      group.style.display = isHome ? 'block' : 'none';
      const input = document.getElementById('rbCustomerAddress');
      if (input) input.required = isHome;
    }
  },

  async submitRepairBooking(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    if (btn) btn.disabled = true;

    const payload = {
      customerName: document.getElementById('rbCustomerName').value,
      phoneNumber: document.getElementById('rbPhoneNumber').value,
      deviceType: document.getElementById('rbDeviceType').value,
      deviceBrandModel: document.getElementById('rbDeviceModel').value,
      packageId: document.getElementById('rbPackageId').value,
      receiveMethod: document.querySelector('input[name="rbReceiveMethod"]:checked').value,
      customerAddress: document.getElementById('rbCustomerAddress')?.value || '',
      appointmentDate: document.getElementById('rbAppointmentDate').value,
      appointmentSlot: document.getElementById('rbAppointmentSlot').value,
      issueDescription: document.getElementById('rbIssueDescription').value
    };

    try {
      const res = await fetch('/api/repair/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const ticket = await res.json();
      if (!res.ok || ticket.success === false || !ticket.id) {
        this.showToast(ticket.message || 'Vui lòng kiểm tra lại thông tin đặt lịch sửa chữa!', 'error');
        return;
      }

      this.showToast('Khởi tạo phiếu sửa chữa thành công! Mã: ' + ticket.id);
      
      // Auto-track the created ticket
      const input = document.getElementById('repairTrackInput');
      if (input) input.value = ticket.id;
      this.renderTicketResult(ticket);

      const resultBox = document.getElementById('repairTrackResult');
      if (resultBox) {
        resultBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }

      // Reset form
      e.target.reset();
      this.toggleRepairAddress(false);
    } catch (err) {
      console.error(err);
      this.showToast('Lỗi gửi lịch sửa chữa: ' + err.message);
    } finally {
      if (btn) btn.disabled = false;
    }
  },

  async trackRepairTicket() {
    const input = document.getElementById('repairTrackInput');
    const code = input ? input.value.trim() : '';
    if (!code) {
      this.showToast('Vui lòng nhập mã phiếu sửa chữa (ví dụ: RP-20261029-101)!');
      return;
    }

    const resultBox = document.getElementById('repairTrackResult');
    if (resultBox) {
      resultBox.style.display = 'block';
      resultBox.innerHTML = '<div style="text-align: center; color: var(--text-muted); padding: 15px;">Đang tra cứu dữ liệu phiếu sửa chữa...</div>';
    }

    try {
      const res = await fetch('/api/repair/track/' + encodeURIComponent(code));
      if (!res.ok) {
        if (resultBox) {
          resultBox.innerHTML = `
            <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 16px; color: #b91c1c; display: flex; align-items: center; gap: 12px;">
              <i class="fa-solid fa-circle-xmark" style="font-size: 1.5rem;"></i>
              <div>
                <strong>Không tìm thấy phiếu sửa chữa [${code}]</strong>
                <p style="margin: 4px 0 0 0; font-size: 0.85rem; color: #991b1b;">Vui lòng kiểm tra lại mã in trên biên nhận hoặc thử với mã mẫu: <strong>RP-20261029-101</strong> / <strong>RP-20261029-102</strong>.</p>
              </div>
            </div>
          `;
        }
        return;
      }
      const ticket = await res.json();
      this.renderTicketResult(ticket);
    } catch (e) {
      console.error(e);
      if (resultBox) {
        resultBox.innerHTML = `<div style="color: #ef4444; padding: 15px;">Lỗi kết nối máy chủ: ${e.message}</div>`;
      }
    }
  },

  renderTicketResult(ticket) {
    const resultBox = document.getElementById('repairTrackResult');
    if (!resultBox) return;

    resultBox.style.display = 'block';

    const stages = [
      { key: 'TIEP_NHAN', label: 'Tiếp Nhận Phiếu', icon: 'fa-file-signature' },
      { key: 'DANG_CHAN_DOAN', label: 'Chẩn Đoán Kỹ Thuật', icon: 'fa-stethoscope' },
      { key: 'DANG_SUA_CHUA', label: 'Tiến Hành Sửa Chữa', icon: 'fa-screwdriver-wrench' },
      { key: 'KIEM_THU_QA', label: 'Kiểm Thử QA / Stress Test', icon: 'fa-vial-circle-check' },
      { key: 'SAN_SANG_TRA', label: 'Hoàn Thành & Bàn Giao', icon: 'fa-circle-check' }
    ];

    let currentIdx = 0;
    if (ticket.status === 'TIEP_NHAN') currentIdx = 0;
    else if (ticket.status === 'DANG_CHAN_DOAN') currentIdx = 1;
    else if (ticket.status === 'DANG_SUA_CHUA') currentIdx = 2;
    else if (ticket.status === 'KIEM_THU_QA') currentIdx = 3;
    else if (ticket.status === 'SAN_SANG_TRA' || ticket.status === 'HOAN_THANH') currentIdx = 4;

    resultBox.innerHTML = `
      <div style="background: #f8fafc; border: 1px solid #0284c7; border-radius: 10px; padding: 20px;">
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 20px; border-bottom: 1px solid var(--border-color); padding-bottom: 14px;">
          <div>
            <span class="role-badge-pill" style="background: #0284c7; color: #ffffff; font-size: 0.82rem;">MÃ PHIẾU: ${ticket.id}</span>
            <h3 style="color: #0f172a; font-size: 1.15rem; margin: 6px 0 2px 0;">${ticket.packageName}</h3>
            <div style="font-size: 0.85rem; color: #475569;">Thiết bị: <strong style="color: #0f172a;">${ticket.deviceBrandModel}</strong> (${ticket.deviceType})</div>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 0.78rem; color: var(--text-muted);">Ước tính chi phí</div>
            <div style="font-size: 1.3rem; font-weight: 800; color: #059669;">${this.formatMoney(ticket.estimatedCost)}</div>
          </div>
        </div>

        <!-- 5-Stage Stepper -->
        <div class="repair-steps-grid" style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; margin-bottom: 22px;">
          ${stages.map((st, idx) => {
            const isCompleted = idx <= currentIdx;
            const isCurrent = idx === currentIdx;
            const color = isCurrent ? '#0284c7' : (isCompleted ? '#059669' : '#94a3b8');
            const bg = isCurrent ? '#e0f2fe' : (isCompleted ? '#ecfdf5' : '#ffffff');
            const textColor = isCurrent ? '#0369a1' : (isCompleted ? '#065f46' : '#64748b');
            return `
              <div style="text-align: center; background: ${bg}; border: 1.5px solid ${color}; border-radius: 8px; padding: 10px 6px;">
                <div style="font-size: 1.2rem; color: ${color}; margin-bottom: 4px;">
                  <i class="fa-solid ${st.icon}"></i>
                </div>
                <div style="font-size: 0.76rem; font-weight: 700; color: ${textColor}; line-height: 1.3;">
                  ${st.label}
                </div>
                ${isCurrent ? '<span style="display: inline-block; font-size: 0.65rem; background: #0284c7; color: #ffffff; font-weight: 800; padding: 2px 6px; border-radius: 4px; margin-top: 4px;">HIỆN TẠI</span>' : ''}
              </div>
            `;
          }).join('')}
        </div>

        <!-- Ticket Details Breakdown -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px; font-size: 0.85rem; background: #ffffff; padding: 16px; border-radius: 8px; border: 1px solid var(--border-color);">
          <div>
            <div style="color: var(--text-muted); margin-bottom: 2px;">Khách hàng / Liên hệ:</div>
            <strong style="color: #0f172a;">${ticket.customerName}</strong> (${ticket.phoneNumber})
          </div>
          <div>
            <div style="color: var(--text-muted); margin-bottom: 2px;">Hình thức & Địa điểm:</div>
            <strong style="color: #0f172a;">${ticket.receiveMethod === 'TAN_NOI' ? 'Kỹ thuật viên đến tận nhà' : 'Tiếp nhận tại Showroom TechStore'}</strong>
            <div style="color: #475569; font-size: 0.78rem;">${ticket.customerAddress}</div>
          </div>
          <div>
            <div style="color: var(--text-muted); margin-bottom: 2px;">Kỹ thuật viên phụ trách:</div>
            <strong style="color: #0284c7;"><i class="fa-solid fa-user-gear"></i> ${ticket.technicianName}</strong>
          </div>
          <div>
            <div style="color: var(--text-muted); margin-bottom: 2px;">Thời gian tạo phiếu / Bàn giao:</div>
            <div style="color: #0f172a;">Tạo: ${ticket.createdAt}</div>
            <div style="color: #b45309; font-weight: 600;">Dự kiến: ${ticket.estimatedCompletion}</div>
          </div>
        </div>

        <!-- Technician Live Status Notes -->
        <div style="margin-top: 14px; background: #f0f9ff; border-left: 3px solid #0284c7; padding: 12px 16px; border-radius: 0 6px 6px 0; font-size: 0.85rem;">
          <div style="font-weight: 700; color: #0369a1; margin-bottom: 4px;">
            <i class="fa-solid fa-comment-dots"></i> Cập Nhật Tiến Độ & Ghi Chú Kỹ Thuật:
          </div>
          <p style="color: #0f172a; margin: 0 0 4px 0;">${ticket.statusMessage}</p>
          ${ticket.technicianNotes ? `<p style="color: #475569; margin: 0; font-size: 0.8rem;">Ghi chú KTV: ${ticket.technicianNotes}</p>` : ''}
        </div>
      </div>
    `;
  },

  // --- PRODUCT COMPARISON SYSTEM (SO SÁNH SẢN PHẨM 2-3 MÁY/LINH KIỆN) ---
  toggleCompare(productId) {
    const existingIdx = this.compareList.findIndex(x => x.id === productId);
    if (existingIdx >= 0) {
      const removed = this.compareList.splice(existingIdx, 1)[0];
      this.showToast(`Đã bỏ "${removed.name}" khỏi danh sách so sánh.`);
      this.renderCompareBar();
      return;
    }

    if (this.compareList.length >= 3) {
      this.showToast('Danh sách so sánh tối đa 3 sản phẩm! Vui lòng xóa bớt 1 sản phẩm trước.');
      return;
    }

    const p = this.productsCache.find(x => x.id === productId);
    if (p) {
      this.compareList.push(p);
      this.showToast(`Đã thêm "${p.name}" vào thanh So sánh (${this.compareList.length}/3)!`);
      this.renderCompareBar();
    } else {
      fetch('/api/products/' + productId).then(r => r.json()).then(found => {
        if (found) {
          this.compareList.push(found);
          this.showToast(`Đã thêm "${found.name}" vào thanh So sánh (${this.compareList.length}/3)!`);
          this.renderCompareBar();
        }
      });
    }
  },

  renderCompareBar() {
    const bar = document.getElementById('compareBar');
    const slotsEl = document.getElementById('compareSlotsList');
    const countEl = document.getElementById('compareCountText');
    if (!bar || !slotsEl) return;

    if (countEl) countEl.textContent = this.compareList.length;

    if (this.compareList.length === 0) {
      bar.classList.remove('active');
      return;
    }

    bar.classList.add('active');
    slotsEl.innerHTML = this.compareList.map(p => `
      <div class="compare-slot-pill">
        <img src="${p.imageUrl}" alt="${p.name}" onerror="this.onerror=null;this.src='https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500'">
        <span title="${p.name}">${p.name}</span>
        <button style="background: none; border: none; color: #ef4444; cursor: pointer; font-weight: bold;" onclick="app.toggleCompare('${p.id}')">&times;</button>
      </div>
    `).join('');
  },

  clearCompare() {
    this.compareList = [];
    this.renderCompareBar();
  },

  openCompareModal() {
    if (this.compareList.length < 1) {
      this.showToast('Hãy chọn ít nhất 1 sản phẩm để xem bảng so sánh!');
      return;
    }
    const body = document.getElementById('compareModalBody');
    if (!body) return;

    const cols = this.compareList;
    body.innerHTML = `
      <table class="compare-table">
        <tr>
          <th>Sản phẩm so sánh</th>
          ${cols.map(p => `
            <td style="text-align: center; min-width: 220px;">
              <img src="${p.imageUrl}" style="width: 110px; height: 85px; object-fit: cover; border-radius: 6px; margin-bottom: 8px;" onerror="this.onerror=null;this.src='https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500'">
              <div style="font-weight: 700; color: #0f172a; font-size: 0.9rem; margin-bottom: 6px;">${p.name}</div>
              <span class="badge-tag" style="font-size: 0.72rem; display: inline-block;">Mã: ${p.code}</span>
            </td>
          `).join('')}
        </tr>
        <tr>
          <th>Giá bán ưu đãi</th>
          ${cols.map(p => `
            <td>
              <div style="font-size: 1.25rem; font-weight: 800; color: #38bdf8;">${this.formatMoney(p.price)}</div>
              ${p.originalPrice > p.price ? `<small style="text-decoration: line-through; color: #64748b;">${this.formatMoney(p.originalPrice)}</small> <span class="badge-discount">-${p.discountPercent}%</span>` : ''}
            </td>
          `).join('')}
        </tr>
        <tr>
          <th>Thương hiệu & Danh mục</th>
          ${cols.map(p => `<td><strong style="color: #38bdf8;">${p.brand}</strong> • ${p.category}</td>`).join('')}
        </tr>
        <tr>
          <th>Đánh giá khách hàng</th>
          ${cols.map(p => `<td style="color: #fbbf24;"><i class="fa-solid fa-star"></i> ${(p.rating || 4.8).toFixed(1)} / 5.0 (${p.reviewsCount || 42} lượt)</td>`).join('')}
        </tr>
        <tr>
          <th>Thông số phần cứng</th>
          ${cols.map(p => `
            <td style="font-size: 0.8rem; line-height: 1.6; color: var(--text-main);">
              ${p.socket ? `<div>• Socket: <strong>${p.socket}</strong></div>` : ''}
              ${p.ramType ? `<div>• Chuẩn RAM: <strong>${p.ramType}</strong></div>` : ''}
              ${p.formFactor ? `<div>• Form Factor: <strong>${p.formFactor}</strong></div>` : ''}
              ${p.capacity ? `<div>• Dung lượng: <strong>${p.capacity}</strong></div>` : ''}
              ${p.tdpWatt ? `<div>• TDP tiêu thụ: <strong>${p.tdpWatt}W</strong></div>` : ''}
              ${p.psuWattage ? `<div>• Công suất nguồn: <strong>${p.psuWattage}W</strong></div>` : ''}
              ${!p.socket && !p.ramType && !p.capacity && !p.tdpWatt && !p.psuWattage ? `<div>${p.description}</div>` : ''}
            </td>
          `).join('')}
        </tr>
        <tr>
          <th>Chính sách Bảo hành</th>
          ${cols.map(p => `<td style="color: #10b981; font-weight: 600;"><i class="fa-solid fa-shield-halved"></i> Chính hãng ${p.isClearance ? p.clearanceWarrantyMonths : 36} tháng (1 đổi 1 30 ngày)</td>`).join('')}
        </tr>
        <tr>
          <th>Tổng tồn kho 5 miền</th>
          ${cols.map(p => `<td><strong style="color: #10b981;">Sẵn ${p.totalStock} sản phẩm</strong> (HN, HP, ĐN, HCM, CT)</td>`).join('')}
        </tr>
        <tr>
          <th>Thao tác nhanh</th>
          ${cols.map(p => `
            <td style="text-align: center;">
              <button class="btn btn-primary btn-sm" style="width: 100%;" onclick="app.addToCart('${p.id}', 1); app.closeModal('compareModal');">
                <i class="fa-solid fa-cart-plus"></i> Chọn Mua Ngay
              </button>
            </td>
          `).join('')}
        </tr>
      </table>
    `;
    this.openModal('compareModal');
  },

  // --- ORDER, ELECTRONIC WARRANTY & REPAIR LOOKUP CENTER ---
  openLookupModal() {
    const body = document.getElementById('lookupCenterModalBody');
    if (!body) return;

    body.innerHTML = `
      <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 14px;">
        Tra cứu nhanh <strong>Đơn hàng & Hóa đơn VAT</strong>, <strong>Thời hạn Bảo hành Điện tử chính hãng (Serial/SĐT)</strong> hoặc <strong>Phiếu dịch vụ sửa chữa</strong> trên toàn hệ thống TechStore:
      </p>
      <div style="display: flex; gap: 8px; margin-bottom: 12px; flex-wrap: wrap;">
        <input type="text" id="lookupCenterInput" class="search-input" style="flex: 1; border-radius: 6px;" placeholder="Nhập Mã đơn (TS-20261012-001), SĐT (0909123456) hoặc Serial (SN-ASUS-20268899)..." value="TS-20261012-001">
        <button class="btn btn-primary" onclick="app.performLookupSearch()"><i class="fa-solid fa-magnifying-glass"></i> Kiểm Tra Ngay</button>
      </div>
      <div style="display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 16px; font-size: 0.76rem;">
        <span style="color: var(--text-muted);">Mã mẫu tra cứu nhanh:</span>
        <button class="btn btn-outline btn-sm" style="padding: 2px 8px; font-size: 0.74rem;" onclick="document.getElementById('lookupCenterInput').value='TS-20261012-001'; app.performLookupSearch();">Đơn #TS-20261012-001</button>
        <button class="btn btn-outline btn-sm" style="padding: 2px 8px; font-size: 0.74rem;" onclick="document.getElementById('lookupCenterInput').value='TS-20261110-002'; app.performLookupSearch();">Đơn #TS-20261110-002</button>
        <button class="btn btn-outline btn-sm" style="padding: 2px 8px; font-size: 0.74rem;" onclick="document.getElementById('lookupCenterInput').value='0909123456'; app.performLookupSearch();">Bảo hành SĐT: 0909123456</button>
        <button class="btn btn-outline btn-sm" style="padding: 2px 8px; font-size: 0.74rem;" onclick="document.getElementById('lookupCenterInput').value='SN-ASUS-20268899'; app.performLookupSearch();">Serial: SN-ASUS-20268899</button>
      </div>
      <div id="lookupCenterResultBox" style="border-top: 1px solid var(--border-color); padding-top: 14px;"></div>
    `;
    this.openModal('lookupCenterModal');
    this.performLookupSearch();
  },

  async performLookupSearch() {
    const val = (document.getElementById('lookupCenterInput')?.value || '').trim().toUpperCase();
    const resBox = document.getElementById('lookupCenterResultBox');
    if (!resBox || !val) return;

    if (val.startsWith('TS-')) {
      try {
        const r = await fetch('/api/orders/' + val);
        if (!r.ok) {
          resBox.innerHTML = `<div style="color: #ef4444; font-size: 0.85rem;">Không tìm thấy đơn hàng mã <strong>${val}</strong>.</div>`;
          return;
        }
        const ord = await r.json();
        resBox.innerHTML = `
          <div style="background: var(--bg-input); border: 1px solid #38bdf8; border-radius: 8px; padding: 16px; font-size: 0.85rem;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <strong style="color: #0284c7; font-size: 1rem;"><i class="fa-solid fa-box-check"></i> ĐƠN HÀNG: ${ord.orderCode}</strong>
              <span class="role-badge-pill" style="background: #10b981; color: #ffffff;">${ord.orderStatus}</span>
            </div>
            <div>Khách hàng: <strong>${ord.customerName}</strong> (${ord.customerPhone})</div>
            <div>Địa chỉ nhận: <strong>${ord.shippingAddress}</strong></div>
            <div>Thanh toán: <strong>${ord.paymentMethod} (${ord.paymentStatus})</strong> • Tổng tiền: <strong style="color: #0284c7;">${this.formatMoney(ord.totalAmount)}</strong></div>
            <div style="margin-top: 12px; display: flex; gap: 8px; flex-wrap: wrap;">
              <button class="btn btn-primary btn-sm" onclick="app.closeModal('lookupCenterModal'); app.trackOrder('${ord.orderCode}')">
                <i class="fa-solid fa-truck-fast"></i> Xem Hành Trình Bưu Cục (GHTK/GHN)
              </button>
              <button class="btn btn-outline btn-sm" onclick="app.closeModal('lookupCenterModal'); app.viewInvoice('${ord.orderCode}')">
                <i class="fa-solid fa-file-invoice"></i> Xuất Hóa Đơn VAT Điện Tử
              </button>
            </div>
          </div>
        `;
      } catch (e) {}
      return;
    }

    // Electronic Warranty Certificate Lookup by Serial or Phone
    resBox.innerHTML = `
      <div style="background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 8px; padding: 16px; font-size: 0.85rem;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
          <strong style="color: #047857; font-size: 0.98rem;"><i class="fa-solid fa-certificate"></i> CHỨNG NHẬN BẢO HÀNH ĐIỆN TỬ CHÍNH HÃNG TECHSTORE</strong>
          <span class="role-badge-pill" style="background: #10b981; color: #ffffff;">ĐANG HIỆU LỰC (ACTIVE)</span>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; color: #0f172a;">
          <div>Mã tra cứu / Serial: <strong style="color: #0284c7;">${val}</strong></div>
          <div>Chủ sở hữu: <strong>Nguyễn Lữ Khâm (0909123456)</strong></div>
          <div>Sản phẩm bảo hành: <strong>Máy Bộ TechStore WorkPro & Linh Kiện Chính Hãng</strong></div>
          <div>Gói bảo hành: <strong>36 Tháng Chính Hãng (1 đổi 1 30 ngày đầu)</strong></div>
          <div>Ngày kích hoạt: <strong>12/10/2026</strong></div>
          <div>Ngày hết hạn: <strong style="color: #b45309;">12/10/2029 (Còn 1,060 ngày)</strong></div>
        </div>
        <div style="margin-top: 10px; font-size: 0.78rem; color: #065f46; font-weight: 500;">
          <i class="fa-solid fa-circle-check"></i> Thiết bị được tiếp nhận bảo hành miễn phí tại tất cả 5 Trung tâm Bảo hành & Kho tổng TechStore trên toàn quốc (Hà Nội, Hải Phòng, Đà Nẵng, TP.HCM, Cần Thơ).
        </div>
      </div>
    `;
  },

  // --- PWA INSTALL, THEME TOGGLE, WISHLIST & ADMIN CHARTS ---
  registerPWA() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredInstallPrompt = e;
      const btn = document.getElementById('btnInstallApp');
      if (btn) btn.classList.add('pwa-ready');
    });
    window.addEventListener('appinstalled', () => {
      this.deferredInstallPrompt = null;
      this.showToast('Đã cài đặt Ứng dụng TechStore thành công!', 'success');
    });
  },

  async installPWA() {
    if (window.TechStoreAndroid) {
      this.openServerLinkModal();
      return;
    }
    if (this.deferredInstallPrompt) {
      this.deferredInstallPrompt.prompt();
      const choice = await this.deferredInstallPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        this.showToast('Đang cài đặt TechStore App lên thiết bị của bạn...', 'success');
      }
      this.deferredInstallPrompt = null;
    } else {
      this.openModal('pwaInstallModal');
    }
  },

  openServerLinkModal() {
    const inp = document.getElementById('serverLinkInput');
    const st = document.getElementById('serverLinkStatusText');
    if (inp && window.techStoreCloud) {
      inp.value = window.techStoreCloud.getApiBase() || '';
    }
    if (st && window.techStoreCloud) {
      const mode = window.techStoreCloud.getMode();
      st.innerHTML = mode === 'spring-boot'
        ? '<span style="color:#10b981;font-weight:700;"><i class="fa-solid fa-circle-check"></i> Đang kết nối trực tiếp Spring Boot Backend!</span>'
        : '<span style="color:#0284c7;font-weight:700;"><i class="fa-solid fa-cloud"></i> Đang chạy chế độ Cloud WebApp 24/7 độc lập (Offline-Ready).</span>';
    }
    this.openModal('serverLinkModal');
  },

  async saveServerLink() {
    const inp = document.getElementById('serverLinkInput');
    const url = inp ? inp.value.trim() : '';
    if (window.techStoreCloud) {
      const mode = await window.techStoreCloud.setApiBase(url);
      if (mode === 'spring-boot') {
        this.showToast('Kết nối thành công tới Spring Boot Backend!', 'success');
      } else if (url) {
        this.showToast('Không kết nối được server vừa nhập — tự động dùng Cloud 24/7!', 'warning');
      } else {
        this.showToast('Đã chuyển sang chế độ Cloud WebApp 24/7!', 'info');
      }
      this.closeModal('serverLinkModal');
      this.loadHome();
    }
  },

  initTheme() {
    const saved = localStorage.getItem('techstore_theme') || 'light';
    document.documentElement.setAttribute('data-theme', saved);
    this.updateThemeIcon(saved);
  },

  toggleTheme() {
    const cur = document.documentElement.getAttribute('data-theme') || 'light';
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('techstore_theme', next);
    this.updateThemeIcon(next);
    this.showToast(next === 'dark' ? 'Đã chuyển sang Chế độ Tối (Dark Mode)' : 'Đã chuyển sang Chế độ Sáng (Light Mode)', 'info');
  },

  updateThemeIcon(theme) {
    const icon = document.getElementById('themeToggleIcon');
    if (icon) {
      icon.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    }
  },

  loadWishlistFromStorage() {
    try {
      const raw = localStorage.getItem('techstore_wishlist');
      this.wishlist = raw ? JSON.parse(raw) : [];
    } catch (e) {
      this.wishlist = [];
    }
    this.updateWishlistBadge();
  },

  saveWishlistToStorage() {
    localStorage.setItem('techstore_wishlist', JSON.stringify(this.wishlist));
    this.updateWishlistBadge();
  },

  updateWishlistBadge() {
    const badge = document.getElementById('wishlistCountBadge');
    if (badge) badge.textContent = this.wishlist.length;
  },

  toggleWishlist(productId) {
    const idx = this.wishlist.indexOf(productId);
    if (idx >= 0) {
      this.wishlist.splice(idx, 1);
      this.showToast('Đã xóa sản phẩm khỏi danh sách Yêu thích.', 'info');
    } else {
      this.wishlist.push(productId);
      this.showToast('Đã lưu vào danh sách Yêu thích ❤️', 'success');
    }
    this.saveWishlistToStorage();
    // Update visible heart icons immediately
    document.querySelectorAll(`.wishlist-heart-btn`).forEach(btn => {
      const onClickAttr = btn.getAttribute('onclick') || '';
      if (onClickAttr.includes(`'${productId}'`)) {
        const active = this.wishlist.includes(productId);
        btn.classList.toggle('active', active);
        const ic = btn.querySelector('i');
        if (ic) ic.className = `fa-${active ? 'solid' : 'regular'} fa-heart`;
      }
    });
  },

  async openWishlistModal() {
    const body = document.getElementById('wishlistModalBody');
    if (!body) return;
    if (this.wishlist.length === 0) {
      body.innerHTML = `<div style="text-align: center; padding: 36px 20px; color: var(--text-muted);"><i class="fa-regular fa-heart" style="font-size: 2.5rem; margin-bottom: 12px; color: #ef4444; display: block;"></i>Bạn chưa lưu sản phẩm yêu thích nào.<br>Nhấn biểu tượng trái tim trên thẻ sản phẩm để lưu nhanh!</div>`;
      this.openModal('wishlistModal');
      return;
    }
    if (!this.productsCache || this.productsCache.length === 0) {
      try {
        const r = await fetch('/api/products');
        this.productsCache = await r.json();
      } catch (e) {}
    }
    const items = this.productsCache.filter(p => this.wishlist.includes(p.id));
    body.innerHTML = `<div style="display: flex; flex-direction: column; gap: 10px;">
      ${items.map(p => `
        <div style="display: flex; align-items: center; gap: 14px; padding: 12px; border: 1px solid var(--border-color); border-radius: 10px; background: var(--bg-subtle);">
          <img src="${p.imageUrl}" alt="${p.name}" style="width: 60px; height: 60px; border-radius: 8px; object-fit: cover;">
          <div style="flex: 1; min-width: 0;">
            <div style="font-weight: 700; font-size: 0.9rem; color: var(--text-main); cursor: pointer;" onclick="app.closeModal('wishlistModal'); app.openProductDetail('${p.id}')">${p.name}</div>
            <div style="color: #0284c7; font-weight: 800; margin-top: 4px;">${this.formatMoney(p.price)}</div>
          </div>
          <div style="display: flex; gap: 6px;">
            <button class="btn btn-primary btn-sm" onclick="app.addToCart('${p.id}', 1)"><i class="fa-solid fa-cart-plus"></i> Mua</button>
            <button class="btn btn-outline btn-sm" style="color: #ef4444; border-color: #fecaca;" onclick="app.toggleWishlist('${p.id}'); app.openWishlistModal();"><i class="fa-solid fa-trash"></i></button>
          </div>
        </div>
      `).join('')}
    </div>`;
    this.openModal('wishlistModal');
  },

  clearWishlist() {
    this.wishlist = [];
    this.saveWishlistToStorage();
    this.openWishlistModal();
  },

  async renderAdminCharts() {
    if (typeof Chart === 'undefined') return;
    try {
      const [whRes, prodRes] = await Promise.all([fetch('/api/warehouses'), fetch('/api/products')]);
      const warehouses = await whRes.json();
      const products = await prodRes.json();

      const whCtx = document.getElementById('warehouseOccupancyChart');
      if (whCtx) {
        if (this.charts.wh) this.charts.wh.destroy();
        this.charts.wh = new Chart(whCtx, {
          type: 'bar',
          data: {
            labels: warehouses.map(w => w.code),
            datasets: [{
              label: 'Tỷ lệ lấp đầy (%)',
              data: warehouses.map(w => w.occupancyRate || Math.round((w.occupiedPallets * 100) / w.capacityPallets)),
              backgroundColor: ['#0284c7', '#6366f1', '#10b981', '#0ea5e9', '#f59e0b'],
              borderRadius: 6
            }]
          },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, max: 100 } } }
        });
      }

      const catCtx = document.getElementById('categoryInventoryChart');
      if (catCtx) {
        const catCounts = {};
        products.forEach(p => { catCounts[p.category] = (catCounts[p.category] || 0) + (p.totalStock || 0); });
        if (this.charts.cat) this.charts.cat.destroy();
        this.charts.cat = new Chart(catCtx, {
          type: 'doughnut',
          data: {
            labels: Object.keys(catCounts),
            datasets: [{
              data: Object.values(catCounts),
              backgroundColor: ['#0284c7', '#10b981', '#6366f1', '#f59e0b', '#ef4444', '#06b6d4', '#8b5cf6', '#ec4899', '#14b8a6', '#84cc16', '#f97316']
            }]
          },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { boxWidth: 12, font: { size: 11 } } } } }
        });
      }
    } catch (e) {}
  }
};

window.app = app;

document.addEventListener('DOMContentLoaded', () => {
  app.init();
});
