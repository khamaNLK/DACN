/**
 * TechStore - Admin ERP Module (Import/Export File, Categories, 5-Region Stock & Dual-DB Inspector)
 * Sinh vien: Nguyen Lu Kham (MSSV: 1250080079) - HCMUNRE
 */
const adminErp = {
  activeTab: 'overview',
  categoriesCache: [],
  inventoryCache: null,
  dbSchemaCache: null,
  selectedDbTableId: 'sql_categories',
  pendingImportRows: [],
  pendingFileName: '',

  init() {
    this.setupDropzone();
    this.loadCategoriesAndSyncDropdowns();
  },

  setupDropzone() {
    const dz = document.getElementById('erpFileDropzone');
    if (!dz || dz.dataset.bound) return;
    dz.dataset.bound = '1';
    dz.addEventListener('dragover', (e) => {
      e.preventDefault();
      dz.classList.add('drag-over');
    });
    dz.addEventListener('dragleave', () => dz.classList.remove('drag-over'));
    dz.addEventListener('drop', (e) => {
      e.preventDefault();
      dz.classList.remove('drag-over');
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) this.processUploadedFile(file);
    });
  },

  switchTab(tabName) {
    this.activeTab = tabName || 'overview';
    document.querySelectorAll('#adminSubTabsNav .admin-subtab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === this.activeTab);
    });
    document.querySelectorAll('.admin-tab-pane').forEach(pane => {
      pane.style.display = pane.id === ('adminTab-' + this.activeTab) ? 'block' : 'none';
    });

    if (this.activeTab === 'import-export') {
      this.setupDropzone();
      this.loadCategoriesAndSyncDropdowns();
      this.renderErpProductsTable();
    } else if (this.activeTab === 'inventory') {
      this.loadCategoriesAndSyncDropdowns();
      this.loadInventory();
      this.loadStockMovements();
    } else if (this.activeTab === 'database') {
      this.loadDatabaseSchema();
    } else if (this.activeTab === 'promotions-users') {
      this.loadPromotionsAdmin();
      this.loadUsersAdmin();
    }
  },

  // ==================== 1. CATEGORIES CRUD & DYNAMIC DROPDOWNS ====================

  async loadCategoriesAndSyncDropdowns() {
    try {
      const res = await fetch('/api/categories');
      if (!res.ok) return;
      const cats = await res.json();
      this.categoriesCache = Array.isArray(cats) ? cats : [];
      this.syncCategorySelects();
      this.renderCategoriesTable();
    } catch (e) {
      console.error('loadCategories error:', e);
    }
  },

  syncCategorySelects() {
    const cats = this.categoriesCache;
    if (!cats.length) return;

    // 1. Storefront #filterCategory
    const storeFilter = document.getElementById('filterCategory');
    if (storeFilter) {
      const cur = storeFilter.value || 'ALL';
      storeFilter.innerHTML = `<option value="ALL">Mọi Danh Mục</option>` +
        cats.map(c => `<option value="${this.esc(c.code)}">${this.esc(c.name)} (${c.productCount || 0})</option>`).join('');
      storeFilter.value = cur;
    }

    // 2. Admin single product form #adminProdCat
    const prodCat = document.getElementById('adminProdCat');
    if (prodCat) {
      const cur = prodCat.value || cats[0].code;
      prodCat.innerHTML = cats.map(c => `<option value="${this.esc(c.code)}">${this.esc(c.code)} — ${this.esc(c.name)}</option>`).join('');
      if (cats.some(c => c.code === cur)) prodCat.value = cur;
    }

    // 3. Inventory tab filter #invCategoryFilter
    const invCat = document.getElementById('invCategoryFilter');
    if (invCat) {
      const cur = invCat.value || 'ALL';
      invCat.innerHTML = `<option value="ALL">Tất cả danh mục (${cats.length})</option>` +
        cats.map(c => `<option value="${this.esc(c.code)}">${this.esc(c.name)} (${c.productCount || 0} SP)</option>`).join('');
      invCat.value = cur;
    }
  },

  renderCategoriesTable() {
    const wrap = document.getElementById('adminCategoriesTableWrap');
    if (!wrap) return;
    const cats = this.categoriesCache;
    if (!cats.length) {
      wrap.innerHTML = '<div style="color:var(--text-muted);padding:12px;">Chưa có danh mục nào.</div>';
      return;
    }
    wrap.innerHTML = `
      <table class="erp-table">
        <thead>
          <tr>
            <th>STT</th>
            <th>Mã Danh Mục (PK)</th>
            <th>Tên Danh Mục</th>
            <th>Mô Tả</th>
            <th style="text-align:center;">Số Mặt Hàng</th>
            <th style="text-align:center;">Tổng Tồn 5 Kho</th>
            <th style="text-align:right;">Giá Trị Tồn Kho</th>
            <th style="text-align:center;">Thao Tác</th>
          </tr>
        </thead>
        <tbody>
          ${cats.map(c => `
            <tr>
              <td>${c.displayOrder || '-'}</td>
              <td><span class="erp-code-badge"><i class="fa-solid ${this.esc(c.iconClass || 'fa-tags')}"></i> ${this.esc(c.code)}</span></td>
              <td><strong>${this.esc(c.name)}</strong></td>
              <td style="color:var(--text-muted);font-size:0.78rem;max-width:260px;">${this.esc(c.description || '')}</td>
              <td style="text-align:center;"><strong>${c.productCount || 0}</strong> SKU</td>
              <td style="text-align:center;"><strong style="color:#0284c7;">${c.totalStock || 0}</strong></td>
              <td style="text-align:right;font-weight:600;color:#059669;">${app.formatMoney(c.totalInventoryValue || 0)}</td>
              <td style="text-align:center;">
                <div style="display:inline-flex;gap:5px;">
                  <button class="btn btn-outline btn-sm" style="padding:3px 8px;font-size:0.74rem;" onclick="adminErp.prefillCategory('${this.esc(c.code)}')" title="Chỉnh sửa danh mục">
                    <i class="fa-solid fa-pen"></i>
                  </button>
                  <button class="btn btn-outline btn-sm" style="padding:3px 8px;font-size:0.74rem;color:#dc2626;border-color:#fecaca;" onclick="adminErp.deleteCategory('${this.esc(c.code)}')" title="Xóa danh mục (Kiểm tra FK)">
                    <i class="fa-solid fa-trash"></i>
                  </button>
                </div>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  },

  prefillCategory(code) {
    const c = this.categoriesCache.find(x => x.code === code);
    if (!c) return;
    const elCode = document.getElementById('catCodeInput');
    const elName = document.getElementById('catNameInput');
    const elDesc = document.getElementById('catDescInput');
    const elIcon = document.getElementById('catIconSelect');
    if (elCode) elCode.value = c.code;
    if (elName) elName.value = c.name;
    if (elDesc) elDesc.value = c.description || '';
    if (elIcon) elIcon.value = c.iconClass || 'fa-tags';
    app.showToast(`Đã nạp danh mục [${c.code}] lên biểu mẫu để chỉnh sửa.`, 'info');
  },

  async saveCategory() {
    const code = (document.getElementById('catCodeInput')?.value || '').trim().toUpperCase();
    const name = (document.getElementById('catNameInput')?.value || '').trim();
    const description = (document.getElementById('catDescInput')?.value || '').trim();
    const iconClass = document.getElementById('catIconSelect')?.value || 'fa-tags';

    if (!code || !name) {
      app.showToast('Vui lòng nhập đầy đủ Mã danh mục và Tên danh mục!', 'warning');
      return;
    }
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: app.getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ code, name, description, iconClass })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        app.showToast(data.message || 'Không thể lưu danh mục!', 'error');
        return;
      }
      app.showToast(data.message, 'success');
      document.getElementById('catCodeInput').value = '';
      document.getElementById('catNameInput').value = '';
      document.getElementById('catDescInput').value = '';
      await this.loadCategoriesAndSyncDropdowns();
      app.renderAdminCharts();
    } catch (e) {
      app.showToast('Lỗi khi lưu danh mục: ' + e.message, 'error');
    }
  },

  async deleteCategory(code) {
    try {
      const res = await fetch('/api/categories/' + encodeURIComponent(code), {
        method: 'DELETE',
        headers: app.getAuthHeaders()
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        app.showToast(data.message || 'Không thể xóa danh mục do ràng buộc khóa ngoại!', 'warning');
        return;
      }
      app.showToast(data.message, 'success');
      await this.loadCategoriesAndSyncDropdowns();
    } catch (e) {
      app.showToast('Lỗi xóa danh mục: ' + e.message, 'error');
    }
  },

  // ==================== 2. FILE IMPORT / EXPORT (XLSX / CSV / JSON) ====================

  getImportTarget() {
    const checked = document.querySelector('input[name="erpImportTarget"]:checked');
    return checked ? checked.value : 'products';
  },

  onImportTargetChange() {
    this.clearImportPreview();
  },

  handleFileSelected(evt) {
    const file = evt.target && evt.target.files && evt.target.files[0];
    if (file) this.processUploadedFile(file);
    if (evt.target) evt.target.value = '';
  },

  async processUploadedFile(file) {
    const name = file.name || 'upload.csv';
    const ext = name.split('.').pop().toLowerCase();
    this.pendingFileName = name;
    try {
      let rows = [];
      if (ext === 'json') {
        const text = await file.text();
        const parsed = JSON.parse(text);
        rows = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.rows) ? parsed.rows : []);
      } else if ((ext === 'xlsx' || ext === 'xls') && typeof XLSX !== 'undefined') {
        const buf = await file.arrayBuffer();
        const wb = XLSX.read(buf, { type: 'array' });
        const sheetName = wb.SheetNames[0];
        rows = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { defval: '' });
      } else {
        const text = await file.text();
        rows = this.parseCsvText(text);
      }

      if (!rows.length) {
        app.showToast('File không có dòng dữ liệu hợp lệ nào!', 'warning');
        return;
      }
      this.pendingImportRows = rows;
      this.renderImportPreview(name, rows);
    } catch (err) {
      console.error(err);
      app.showToast('Không thể đọc file: ' + err.message, 'error');
    }
  },

  // Pure-JS RFC-4180 CSV parser (works 100% offline even without SheetJS CDN)
  parseCsvText(rawText) {
    const text = rawText.replace(/^\uFEFF/, '').trim();
    if (!text) return [];
    const lines = [];
    let cur = '', inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (ch === '"') {
        if (inQuotes && text[i + 1] === '"') { cur += '"'; i++; }
        else inQuotes = !inQuotes;
      } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
        if (ch === '\r' && text[i + 1] === '\n') i++;
        if (cur.trim() !== '') lines.push(cur);
        cur = '';
      } else {
        cur += ch;
      }
    }
    if (cur.trim() !== '') lines.push(cur);
    if (lines.length < 2) return [];

    const splitRow = (line) => {
      const out = [];
      let cell = '', q = false;
      for (let i = 0; i < line.length; i++) {
        const c = line[i];
        if (c === '"') {
          if (q && line[i + 1] === '"') { cell += '"'; i++; }
          else q = !q;
        } else if (c === ',' && !q) {
          out.push(cell.trim());
          cell = '';
        } else {
          cell += c;
        }
      }
      out.push(cell.trim());
      return out;
    };

    const headers = splitRow(lines[0]);
    const rows = [];
    for (let i = 1; i < lines.length; i++) {
      const cols = splitRow(lines[i]);
      if (cols.every(v => v === '')) continue;
      const obj = {};
      headers.forEach((h, idx) => {
        if (h) obj[h] = cols[idx] !== undefined ? cols[idx] : '';
      });
      rows.push(obj);
    }
    return rows;
  },

  renderImportPreview(fileName, rows) {
    const box = document.getElementById('erpImportPreviewBox');
    const title = document.getElementById('erpPreviewTitle');
    const wrap = document.getElementById('erpPreviewTableWrap');
    const hint = document.getElementById('erpSelectedFileHint');
    if (!box || !wrap) return;

    const targetLabels = {
      products: 'Mặt hàng (dbo.Products + warehouse_inventory)',
      categories: 'Danh mục (dbo.Categories)',
      stock: 'Cập nhật Tồn kho (warehouse_inventory + dbo.Stock_Movements)'
    };
    const target = this.getImportTarget();
    if (hint) hint.textContent = `Đã đọc file: ${fileName} (${rows.length} dòng dữ liệu)`;
    if (title) title.innerHTML = `<i class="fa-solid fa-table-list"></i> Xem trước ${rows.length} dòng từ "${this.esc(fileName)}" → Đích: ${targetLabels[target]}`;

    const headers = Object.keys(rows[0] || {});
    const sample = rows.slice(0, 8);
    wrap.innerHTML = `
      <table class="erp-table" style="font-size:0.76rem;">
        <thead><tr>${headers.map(h => `<th>${this.esc(h)}</th>`).join('')}</tr></thead>
        <tbody>
          ${sample.map(r => `<tr>${headers.map(h => `<td>${this.esc(r[h])}</td>`).join('')}</tr>`).join('')}
        </tbody>
      </table>
      ${rows.length > 8 ? `<div style="padding:6px 10px;font-size:0.74rem;color:var(--text-muted);background:var(--bg-subtle);">... và còn ${rows.length - 8} dòng khác sẽ được nhập.</div>` : ''}
    `;
    box.style.display = 'block';
  },

  clearImportPreview() {
    this.pendingImportRows = [];
    this.pendingFileName = '';
    const box = document.getElementById('erpImportPreviewBox');
    const hint = document.getElementById('erpSelectedFileHint');
    if (box) box.style.display = 'none';
    if (hint) hint.textContent = 'Hỗ trợ tiêu đề tiếng Việt & tiếng Anh (ProductCode / MaSKU, ProductName / TenSanPham, WH-HN..WH-CT...)';
  },

  async executeImport() {
    if (!this.pendingImportRows.length) {
      app.showToast('Chưa có dữ liệu xem trước để nhập!', 'warning');
      return;
    }
    const target = this.getImportTarget();
    const endpointMap = {
      products: '/api/products/import',
      categories: '/api/categories/import',
      stock: '/api/inventory/import-stock'
    };
    const btn = document.getElementById('erpConfirmImportBtn');
    if (btn) btn.disabled = true;

    try {
      const performedBy = (app.currentUser && app.currentUser.username) ? app.currentUser.username : 'admin';
      const res = await fetch(endpointMap[target], {
        method: 'POST',
        headers: app.getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          rows: this.pendingImportRows,
          fileName: this.pendingFileName,
          performedBy
        })
      });
      const data = await res.json();
      const banner = document.getElementById('erpImportResultBanner');
      if (banner) {
        const ok = res.ok && data.success;
        banner.style.display = 'block';
        banner.style.background = ok ? '#ecfdf5' : '#fef2f2';
        banner.style.border = ok ? '1px solid #6ee7b7' : '1px solid #fecaca';
        banner.style.color = ok ? '#065f46' : '#991b1b';
        const errHtml = (data.errors && data.errors.length)
          ? `<ul style="margin:6px 0 0 18px;font-size:0.76rem;">${data.errors.slice(0, 5).map(e => `<li>${this.esc(e)}</li>`).join('')}</ul>`
          : '';
        banner.innerHTML = `<strong><i class="fa-solid ${ok ? 'fa-circle-check' : 'fa-circle-xmark'}"></i> ${this.esc(data.message || 'Đã xử lý file.')}</strong>${errHtml}`;
      }

      if (res.ok && data.success) {
        app.showToast(data.message, 'success');
        this.clearImportPreview();
        await Promise.all([
          this.loadCategoriesAndSyncDropdowns(),
          app.loadHomeProducts(),
          this.loadInventory(),
          this.loadStockMovements(),
          this.loadDatabaseSchema()
        ]);
        app.renderAdminCharts();
      } else {
        app.showToast(data.message || 'Lỗi nhập file!', 'error');
      }
    } catch (err) {
      app.showToast('Lỗi kết nối khi nhập file: ' + err.message, 'error');
    } finally {
      if (btn) btn.disabled = false;
    }
  },

  downloadTemplate(type, format = 'csv') {
    let rows = [];
    let baseName = 'mau_nhap_techstore';
    if (type === 'products') {
      baseName = 'mau_nhap_mat_hang_techstore';
      rows = [
        { ProductCode: 'NET-ASUS-AX86U', ProductName: 'Router WiFi 6 Gaming ASUS RT-AX86U Pro', CategoryId: 'NETWORKING', BrandId: 'ASUS', Price: 6490000, OriginalPrice: 7290000, 'WH-HN': 8, 'WH-HP': 4, 'WH-DN': 6, 'WH-HCM': 12, 'WH-CT': 5, ReorderThreshold: 10, Description: 'Router WiFi 6 chuẩn AX5700 băng tần kép chuyên dụng cho phòng Game & doanh nghiệp.' },
        { ProductCode: 'LAP-MSI-CYBORG15', ProductName: 'Laptop Gaming MSI Cyborg 15 A13VE (i7-13620H, RTX 4050, 16GB, 512GB)', CategoryId: 'LAPTOP', BrandId: 'MSI', Price: 24990000, OriginalPrice: 27990000, 'WH-HN': 5, 'WH-HP': 3, 'WH-DN': 4, 'WH-HCM': 10, 'WH-CT': 3, ReorderThreshold: 8, Description: 'Thiết kế khung máy trong suốt Cyberpunk độc đáo, trọng lượng nhẹ 1.98kg.' }
      ];
    } else if (type === 'categories') {
      baseName = 'mau_nhap_danh_muc_techstore';
      rows = [
        { CategoryId: 'NETWORKING', CategoryName: 'Thiết Bị Mạng & Router WiFi', IconClass: 'fa-wifi', DisplayOrder: 13, Description: 'Router WiFi 6/7, Switch doanh nghiệp, Mesh WiFi tốc độ cao' },
        { CategoryId: 'WEBCAM_AUDIO', CategoryName: 'Webcam & Thiết Bị Stream', IconClass: 'fa-camera', DisplayOrder: 14, Description: 'Webcam 4K, Micro thu âm chuyên nghiệp cho Streamer & họp trực tuyến' }
      ];
    } else {
      baseName = 'mau_cap_nhat_ton_kho_techstore';
      rows = [
        { ProductCode: 'LAP-ASUS-G16', WarehouseCode: 'WH-HCM', Quantity: 15, Mode: 'ADD', Note: 'Nhập bổ sung lô hàng từ nhà phân phối ASUS Q4' },
        { ProductCode: 'PC-TS-PRO-I50231', WarehouseCode: 'WH-HN', Quantity: 20, Mode: 'SET', Note: 'Kiểm kê định kỳ Kho Tổng Miền Bắc' }
      ];
    }
    this.triggerDownloadRows(rows, baseName, format);
    app.showToast(`Đã tải xuống file mẫu ${baseName}.${format}!`, 'success');
  },

  async exportFile(entity, format = 'xlsx') {
    try {
      let rows = [];
      let baseName = 'techstore_export';
      if (entity === 'products') {
        baseName = 'techstore_danh_sach_mat_hang';
        if (format === 'csv') {
          const r = await fetch('/api/products/export', { headers: app.getAuthHeaders() });
          if (!r.ok) { const e = await r.json().catch(() => ({})); app.showToast(e.message || 'Không có quyền xuất file!', 'error'); return; }
          const blob = await r.blob();
          this.saveBlob(blob, baseName + '.csv');
          app.showToast('Đã xuất file CSV Danh sách Mặt hàng (UTF-8 BOM)!', 'success');
          return;
        }
        const res = await fetch('/api/products');
        const list = await res.json();
        rows = list.map(p => ({
          ProductId: p.id, ProductCode: p.code, ProductName: p.name, CategoryId: p.category, BrandId: p.brand,
          Price: Math.round(p.price || 0), OriginalPrice: Math.round(p.originalPrice || p.price || 0),
          TotalStock: p.totalStock || 0,
          'WH-HN': (p.warehouseStock && p.warehouseStock['WH-HN']) || 0,
          'WH-HP': (p.warehouseStock && p.warehouseStock['WH-HP']) || 0,
          'WH-DN': (p.warehouseStock && p.warehouseStock['WH-DN']) || 0,
          'WH-HCM': (p.warehouseStock && p.warehouseStock['WH-HCM']) || 0,
          'WH-CT': (p.warehouseStock && p.warehouseStock['WH-CT']) || 0,
          ReorderThreshold: p.reorderThreshold || 10, Version: p.version || 1, Description: p.description || ''
        }));
      } else if (entity === 'categories') {
        baseName = 'techstore_danh_muc_san_pham';
        if (format === 'csv') {
          const r = await fetch('/api/categories/export', { headers: app.getAuthHeaders() });
          if (!r.ok) { const e = await r.json().catch(() => ({})); app.showToast(e.message || 'Không có quyền xuất file!', 'error'); return; }
          this.saveBlob(await r.blob(), baseName + '.csv');
          app.showToast('Đã xuất file CSV Danh mục mặt hàng!', 'success');
          return;
        }
        const res = await fetch('/api/categories');
        const list = await res.json();
        rows = list.map(c => ({
          CategoryId: c.code, CategoryName: c.name, IconClass: c.iconClass, DisplayOrder: c.displayOrder,
          Description: c.description, ProductCount: c.productCount, TotalStock: c.totalStock, TotalInventoryValueVND: Math.round(c.totalInventoryValue || 0)
        }));
      } else if (entity === 'inventory') {
        baseName = 'techstore_bao_cao_ton_kho_5_mien';
        if (format === 'csv') {
          const r = await fetch('/api/inventory/export', { headers: app.getAuthHeaders() });
          if (!r.ok) { const e = await r.json().catch(() => ({})); app.showToast(e.message || 'Không có quyền xuất file!', 'error'); return; }
          this.saveBlob(await r.blob(), baseName + '.csv');
          app.showToast('Đã xuất file CSV Báo cáo Tồn kho 5 miền!', 'success');
          return;
        }
        const res = await fetch('/api/inventory/stock', { headers: app.getAuthHeaders() });
        if (!res.ok) { const e = await res.json().catch(() => ({})); app.showToast(e.message || 'Không có quyền xuất tồn kho!', 'error'); return; }
        const data = await res.json();
        rows = (data.items || []).map(it => ({
          ProductCode: it.code, ProductName: it.name, CategoryId: it.category,
          'WH-HN': it.warehouseStock['WH-HN'] || 0, 'WH-HP': it.warehouseStock['WH-HP'] || 0,
          'WH-DN': it.warehouseStock['WH-DN'] || 0, 'WH-HCM': it.warehouseStock['WH-HCM'] || 0, 'WH-CT': it.warehouseStock['WH-CT'] || 0,
          TotalStock: it.totalStock, ReorderThreshold: it.reorderThreshold, StockStatus: it.stockStatus,
          InventoryValueVND: Math.round(it.inventoryValue || 0), Version: it.version
        }));
      }

      this.triggerDownloadRows(rows, baseName, format);
      app.showToast(`Đã xuất file ${baseName}.${format} (${rows.length} bản ghi) thành công!`, 'success');
    } catch (err) {
      app.showToast('Lỗi xuất file: ' + err.message, 'error');
    }
  },

  triggerDownloadRows(rows, baseName, format) {
    if (format === 'json') {
      const blob = new Blob([JSON.stringify(rows, null, 2)], { type: 'application/json;charset=utf-8' });
      this.saveBlob(blob, baseName + '.json');
      return;
    }
    if (format === 'xlsx' && typeof XLSX !== 'undefined') {
      const ws = XLSX.utils.json_to_sheet(rows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'TechStore_Data');
      XLSX.writeFile(wb, baseName + '.xlsx');
      return;
    }
    // Fallback CSV with UTF-8 BOM
    const headers = Object.keys(rows[0] || {});
    const escCsv = (v) => {
      const s = v === null || v === undefined ? '' : String(v).replace(/[\r\n]+/g, ' ');
      return /[",;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    const csv = '\uFEFF' + [headers.join(','), ...rows.map(r => headers.map(h => escCsv(r[h])).join(','))].join('\n');
    this.saveBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), baseName + '.csv');
  },

  saveBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(url);
      if (a.parentNode) a.parentNode.removeChild(a);
    }, 500);
  },

  // ==================== 3. INVENTORY STOCK QUANTITY MANAGEMENT ====================

  async loadInventory() {
    const cat = document.getElementById('invCategoryFilter')?.value || 'ALL';
    const st = document.getElementById('invStatusFilter')?.value || 'ALL';
    const q = (document.getElementById('invSearchInput')?.value || '').trim();
    try {
      const params = new URLSearchParams({ category: cat, status: st, query: q });
      const res = await fetch('/api/inventory/stock?' + params.toString(), { headers: app.getAuthHeaders() });
      if (!res.ok) return;
      const data = await res.json();
      this.inventoryCache = data;
      this.renderInventorySummary(data.summary);
      this.renderInventoryTable(data.items || []);
    } catch (e) {
      console.error('loadInventory error:', e);
    }
  },

  renderInventorySummary(sum) {
    const el = document.getElementById('inventorySummaryCards');
    if (!el || !sum) return;
    const wt = sum.warehouseTotals || {};
    el.innerHTML = `
      <div class="wattage-meter-box">
        <small style="color:var(--text-muted);">Tổng Số Mặt Hàng (SKU)</small>
        <h3 style="font-size:1.35rem;color:var(--text-main);">${sum.totalSkus} SKU</h3>
        <small style="font-size:0.72rem;color:#0284c7;">Hiển thị: ${sum.filteredSkus} SKU</small>
      </div>
      <div class="wattage-meter-box">
        <small style="color:var(--text-muted);">Tổng Tồn Kho 5 Miền</small>
        <h3 style="font-size:1.35rem;color:#0284c7;">${new Intl.NumberFormat('vi-VN').format(sum.totalUnits || 0)} chiếc</h3>
        <small style="font-size:0.7rem;color:var(--text-muted);">HN:${wt['WH-HN']||0} · HP:${wt['WH-HP']||0} · ĐN:${wt['WH-DN']||0} · HCM:${wt['WH-HCM']||0} · CT:${wt['WH-CT']||0}</small>
      </div>
      <div class="wattage-meter-box">
        <small style="color:var(--text-muted);">Tổng Giá Trị Tồn Kho</small>
        <h3 style="font-size:1.25rem;color:#059669;">${app.formatMoney(sum.totalInventoryValue || 0)}</h3>
        <small style="font-size:0.72rem;color:#059669;">Đồng bộ SQL Server ⇄ PostGIS</small>
      </div>
      <div class="wattage-meter-box">
        <small style="color:var(--text-muted);">Cảnh Báo Sắp Hết / Hết Hàng</small>
        <h3 style="font-size:1.35rem;color:${(sum.lowStockCount + sum.outOfStockCount) > 0 ? '#dc2626' : '#10b981'};">
          ${sum.lowStockCount || 0} Sắp hết · ${sum.outOfStockCount || 0} Hết
        </h3>
        <small style="font-size:0.72rem;color:var(--text-muted);">So với ngưỡng ReorderThreshold</small>
      </div>
    `;
  },

  renderInventoryTable(items) {
    const wrap = document.getElementById('inventoryStockTableWrap');
    if (!wrap) return;
    if (!items.length) {
      wrap.innerHTML = '<div style="padding:20px;text-align:center;color:var(--text-muted);">Không tìm thấy mặt hàng nào khớp bộ lọc tồn kho.</div>';
      return;
    }

    const statusBadge = (st) => {
      if (st === 'OUT_OF_STOCK') return '<span class="stock-pill stock-out">Hết hàng</span>';
      if (st === 'LOW_STOCK') return '<span class="stock-pill stock-low">Sắp hết</span>';
      return '<span class="stock-pill stock-ok">Đủ hàng</span>';
    };

    wrap.innerHTML = `
      <table class="erp-table">
        <thead>
          <tr>
            <th>Mã SKU & Sản Phẩm</th>
            <th style="text-align:center;">WH-HN</th>
            <th style="text-align:center;">WH-HP</th>
            <th style="text-align:center;">WH-DN</th>
            <th style="text-align:center;">WH-HCM</th>
            <th style="text-align:center;">WH-CT</th>
            <th style="text-align:center;">Ngưỡng</th>
            <th style="text-align:center;">Tổng Tồn</th>
            <th style="text-align:center;">Trạng Thái</th>
            <th style="text-align:center;">Thao Tác</th>
          </tr>
        </thead>
        <tbody>
          ${items.map(it => {
            const ws = it.warehouseStock || {};
            const rowKey = this.esc(it.id).replace(/[^A-Za-z0-9_-]/g, '_');
            return `
              <tr data-pid="${this.esc(it.id)}">
                <td style="min-width:210px;">
                  <div style="font-weight:700;color:#0284c7;font-size:0.78rem;">${this.esc(it.code)} <span style="color:var(--text-muted);font-weight:500;">· ${this.esc(it.category)} · v${it.version}</span></div>
                  <div style="font-size:0.81rem;font-weight:600;color:var(--text-main);max-width:240px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="${this.esc(it.name)}">${this.esc(it.name)}</div>
                </td>
                <td style="text-align:center;"><input type="number" min="0" class="erp-qty-input" id="qty_${rowKey}_HN" value="${ws['WH-HN'] || 0}" oninput="adminErp.recalcRowTotal('${rowKey}')"></td>
                <td style="text-align:center;"><input type="number" min="0" class="erp-qty-input" id="qty_${rowKey}_HP" value="${ws['WH-HP'] || 0}" oninput="adminErp.recalcRowTotal('${rowKey}')"></td>
                <td style="text-align:center;"><input type="number" min="0" class="erp-qty-input" id="qty_${rowKey}_DN" value="${ws['WH-DN'] || 0}" oninput="adminErp.recalcRowTotal('${rowKey}')"></td>
                <td style="text-align:center;"><input type="number" min="0" class="erp-qty-input" id="qty_${rowKey}_HCM" value="${ws['WH-HCM'] || 0}" oninput="adminErp.recalcRowTotal('${rowKey}')"></td>
                <td style="text-align:center;"><input type="number" min="0" class="erp-qty-input" id="qty_${rowKey}_CT" value="${ws['WH-CT'] || 0}" oninput="adminErp.recalcRowTotal('${rowKey}')"></td>
                <td style="text-align:center;"><input type="number" min="1" class="erp-qty-input" id="qty_${rowKey}_TH" value="${it.reorderThreshold || 10}" style="width:52px;border-style:dashed;"></td>
                <td style="text-align:center;"><strong id="tot_${rowKey}" style="font-size:0.95rem;color:#0284c7;">${it.totalStock}</strong></td>
                <td style="text-align:center;">${statusBadge(it.stockStatus)}</td>
                <td style="text-align:center;white-space:nowrap;">
                  <button class="btn btn-primary btn-sm" style="padding:4px 9px;font-size:0.74rem;" onclick="adminErp.saveRowStock('${this.esc(it.id)}', '${rowKey}')" title="Lưu số lượng tồn kho 5 miền">
                    <i class="fa-solid fa-floppy-disk"></i> Lưu
                  </button>
                  <button class="btn btn-outline btn-sm" style="padding:4px 7px;font-size:0.74rem;" onclick="adminErp.quickRestock('${this.esc(it.id)}', '${rowKey}', 10)" title="Nhập nhanh +10 chiếc vào WH-HCM">
                    +10
                  </button>
                </td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    `;
  },

  recalcRowTotal(rowKey) {
    const val = (suffix) => Math.max(0, parseInt(document.getElementById(`qty_${rowKey}_${suffix}`)?.value || '0', 10) || 0);
    const sum = val('HN') + val('HP') + val('DN') + val('HCM') + val('CT');
    const el = document.getElementById('tot_' + rowKey);
    if (el) el.textContent = sum;
  },

  quickRestock(productId, rowKey, addQty) {
    const el = document.getElementById(`qty_${rowKey}_HCM`);
    if (el) {
      el.value = (parseInt(el.value || '0', 10) || 0) + addQty;
      this.recalcRowTotal(rowKey);
      this.saveRowStock(productId, rowKey, `Nhập bổ sung nhanh +${addQty} chiếc vào Kho Tổng Miền Nam (WH-HCM)`);
    }
  },

  async saveRowStock(productId, rowKey, customNote = '') {
    const val = (suffix) => parseInt(document.getElementById(`qty_${rowKey}_${suffix}`)?.value || '0', 10);
    const warehouseStock = {
      'WH-HN': val('HN'),
      'WH-HP': val('HP'),
      'WH-DN': val('DN'),
      'WH-HCM': val('HCM'),
      'WH-CT': val('CT')
    };
    const reorderThreshold = Math.max(1, val('TH') || 10);
    const performedBy = (app.currentUser && app.currentUser.username) ? app.currentUser.username : 'admin';

    try {
      const res = await fetch('/api/inventory/stock/' + encodeURIComponent(productId), {
        method: 'PUT',
        headers: app.getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          warehouseStock,
          reorderThreshold,
          note: customNote || 'Điều chỉnh số lượng tồn kho 5 miền từ Bảng Quản Lý Tồn Kho ERP',
          performedBy
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        app.showToast(data.message || 'Lỗi cập nhật tồn kho!', 'error');
        return;
      }
      app.showToast(data.message, 'success');
      await Promise.all([
        this.loadInventory(),
        this.loadStockMovements(),
        this.loadCategoriesAndSyncDropdowns(),
        app.loadHomeProducts()
      ]);
    } catch (err) {
      app.showToast('Lỗi kết nối khi lưu tồn kho: ' + err.message, 'error');
    }
  },

  async loadStockMovements() {
    const wrap = document.getElementById('stockMovementsTableWrap');
    if (!wrap) return;
    try {
      const res = await fetch('/api/inventory/movements?limit=40', { headers: app.getAuthHeaders() });
      if (!res.ok) return;
      const list = await res.json();
      if (!list.length) {
        wrap.innerHTML = '<div style="padding:12px;color:var(--text-muted);">Chưa có giao dịch biến động tồn kho nào.</div>';
        return;
      }
      wrap.innerHTML = `
        <table class="erp-table" style="font-size:0.8rem;">
          <thead>
            <tr>
              <th>Mã Phiếu (PK)</th>
              <th>Thời Gian</th>
              <th>Sản Phẩm</th>
              <th>Kho Tác Động</th>
              <th>Nghiệp Vụ</th>
              <th style="text-align:center;">Trước → Biến Động → Sau</th>
              <th>Mã Lô / Đơn</th>
              <th>Người Thực Hiện</th>
              <th>Ghi Chú</th>
            </tr>
          </thead>
          <tbody>
            ${list.map(m => {
              const deltaColor = m.quantityChange > 0 ? '#059669' : (m.quantityChange < 0 ? '#dc2626' : '#64748b');
              const deltaSign = m.quantityChange > 0 ? '+' + m.quantityChange : String(m.quantityChange);
              return `
                <tr>
                  <td><code style="font-size:0.74rem;">${this.esc(m.id)}</code></td>
                  <td style="white-space:nowrap;">${this.esc(m.createdAt)}</td>
                  <td><strong>${this.esc(m.productCode)}</strong><br><small style="color:var(--text-muted);">${this.esc(m.productName)}</small></td>
                  <td><span class="erp-code-badge">${this.esc(m.warehouseCode)}</span></td>
                  <td><span class="badge-tag" style="padding:2px 7px;font-size:0.7rem;">${this.esc(m.changeType)}</span></td>
                  <td style="text-align:center;white-space:nowrap;">
                    ${m.quantityBefore} → <strong style="color:${deltaColor};">${deltaSign}</strong> → <strong>${m.quantityAfter}</strong>
                  </td>
                  <td><code style="font-size:0.74rem;color:#0284c7;">${this.esc(m.referenceBatch || '-')}</code></td>
                  <td>${this.esc(m.performedBy || 'admin')}</td>
                  <td style="font-size:0.76rem;color:var(--text-muted);max-width:220px;">${this.esc(m.note || '')}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      `;
    } catch (e) {
      console.error('loadStockMovements error:', e);
    }
  },

  // ==================== 4. LIVE DUAL-DB SCHEMA REPRESENTATION ====================

  async loadDatabaseSchema() {
    try {
      const res = await fetch('/api/admin/database/schema', { headers: app.getAuthHeaders() });
      if (!res.ok) return;
      const schema = await res.json();
      this.dbSchemaCache = schema;
      this.renderDatabaseInspector(schema);
    } catch (e) {
      console.error('loadDatabaseSchema error:', e);
    }
  },

  renderDatabaseInspector(schema) {
    if (!schema) return;
    const inv = schema.invariantCheck || {};
    const banner = document.getElementById('dbInvariantBanner');
    if (banner) {
      const ok = inv.consistent !== false;
      banner.innerHTML = `
        <div style="background:${ok ? '#ecfdf5' : '#fef2f2'};border:1.5px solid ${ok ? '#10b981' : '#ef4444'};border-radius:var(--radius-md);padding:16px 20px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
          <div>
            <div style="font-weight:800;color:${ok ? '#047857' : '#b91c1c'};font-size:0.96rem;">
              <i class="fa-solid ${ok ? 'fa-circle-check' : 'fa-triangle-exclamation'}"></i>
              Bất Biến Toàn Vẹn CSDL Song Song (Dual-DB Invariant): ${inv.integrityPercent || 100}% Nhất Quán
            </div>
            <div style="font-size:0.82rem;color:#0f172a;margin-top:4px;">
              Công thức ràng buộc: <code style="background:rgba(2,132,199,0.12);padding:2px 6px;border-radius:4px;color:#0369a1;font-weight:700;">${this.esc(inv.formula)}</code>
            </div>
          </div>
          <div style="display:flex;gap:14px;font-size:0.82rem;color:#0f172a;">
            <div><strong>${inv.matchedProducts}/${inv.totalProducts}</strong> SP khớp SQL Server</div>
            <div><strong>${inv.totalWarehouseInventoryRows}</strong> dòng <code>warehouse_inventory</code> (5 kho)</div>
            <div>Cập nhật: <strong>${this.esc(schema.generatedAt)}</strong></div>
          </div>
        </div>
      `;
    }

    // ER Relationship Cards
    const erGrid = document.getElementById('dbErRelationshipsGrid');
    if (erGrid && Array.isArray(schema.erRelationships)) {
      erGrid.innerHTML = schema.erRelationships.map(rel => `
        <div class="db-er-card">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;font-weight:700;font-size:0.84rem;color:var(--text-main);">
            <span class="erp-code-badge">${this.esc(rel.from)}</span>
            <i class="fa-solid fa-arrow-right-long text-primary"></i>
            <span class="erp-code-badge" style="background:rgba(16,185,129,0.12);color:#047857;">${this.esc(rel.to)}</span>
          </div>
          <div style="font-size:0.78rem;margin-top:8px;color:var(--text-main);">Khóa liên kết: <code>${this.esc(rel.via)}</code></div>
          <div style="font-size:0.74rem;color:var(--text-muted);margin-top:3px;">${this.esc(rel.type)}</div>
        </div>
      `).join('');
    }

    // Table Selector Buttons
    const tables = schema.tables || [];
    if (!tables.some(t => t.id === this.selectedDbTableId) && tables.length) {
      this.selectedDbTableId = tables[0].id;
    }
    const tabsBar = document.getElementById('dbTableTabsBar');
    if (tabsBar) {
      tabsBar.innerHTML = tables.map(t => {
        const isPg = (t.engine || '').toLowerCase().includes('postgres');
        const active = t.id === this.selectedDbTableId;
        return `
          <button type="button" class="btn ${active ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="adminErp.selectDbTable('${this.esc(t.id)}')">
            <i class="fa-solid ${isPg ? 'fa-map-location-dot' : 'fa-server'}"></i>
            ${this.esc(t.tableName)}
            <span style="opacity:0.85;font-size:0.72rem;margin-left:4px;">(${t.rowCount})</span>
          </button>
        `;
      }).join('');
    }

    this.renderSelectedDbTable();

    // Live SQL Statements Box
    const sqlBox = document.getElementById('dbLiveSqlBox');
    if (sqlBox && Array.isArray(schema.recentSqlStatements)) {
      sqlBox.innerHTML = schema.recentSqlStatements.map(sql => `
        <pre class="db-sql-pre">${this.esc(sql)}</pre>
      `).join('');
    }
  },

  selectDbTable(tableId) {
    this.selectedDbTableId = tableId;
    if (this.dbSchemaCache) this.renderDatabaseInspector(this.dbSchemaCache);
  },

  renderSelectedDbTable() {
    const wrap = document.getElementById('dbSelectedTableDetail');
    if (!wrap || !this.dbSchemaCache) return;
    const t = (this.dbSchemaCache.tables || []).find(x => x.id === this.selectedDbTableId);
    if (!t) return;

    const isPg = (t.engine || '').toLowerCase().includes('postgres');
    const sampleRows = t.sampleRows || [];
    const sampleHeaders = sampleRows.length ? Object.keys(sampleRows[0]) : [];

    wrap.innerHTML = `
      <div style="background:var(--bg-subtle);border:1px solid var(--border-color);border-radius:10px;padding:14px;margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <div>
            <span class="role-badge-pill" style="background:${isPg ? '#0ea5e9' : '#4f46e5'};color:#fff;font-size:0.72rem;">${this.esc(t.engine)}</span>
            <strong style="font-size:1.05rem;margin-left:8px;color:var(--text-main);">${this.esc(t.tableName)}</strong>
          </div>
          <div style="font-size:0.8rem;color:var(--text-muted);">
            PK: <code>${this.esc(t.primaryKey)}</code> · Tổng số dòng hiện có: <strong style="color:#0284c7;">${t.rowCount}</strong>
          </div>
        </div>
        <div style="font-size:0.82rem;color:var(--text-muted);margin-top:6px;">${this.esc(t.purpose)}</div>
        <div style="font-size:0.76rem;color:#0369a1;margin-top:4px;"><strong>Khóa ngoại / Quan hệ:</strong> ${(t.foreignKeys || []).map(f => this.esc(f)).join(' &nbsp;|&nbsp; ')}</div>
      </div>

      <div style="display:grid;grid-template-columns:1fr;gap:14px;">
        <div>
          <h4 style="font-size:0.86rem;margin:0 0 8px 0;color:var(--text-main);"><i class="fa-solid fa-columns text-primary"></i> Cấu Trúc Cột & Ràng Buộc (DDL Columns)</h4>
          <div style="overflow-x:auto;">
            <table class="erp-table" style="font-size:0.78rem;">
              <thead><tr><th>Tên Cột</th><th>Kiểu Dữ Liệu</th><th>Ràng Buộc / Khóa</th><th>Ý Nghĩa Nghiệp Vụ</th></tr></thead>
              <tbody>
                ${(t.columns || []).map(col => `
                  <tr>
                    <td><strong><code>${this.esc(col.name)}</code></strong></td>
                    <td><code>${this.esc(col.type)}</code></td>
                    <td><span class="erp-code-badge" style="font-size:0.7rem;">${this.esc(col.key)}</span></td>
                    <td style="color:var(--text-muted);">${this.esc(col.desc)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h4 style="font-size:0.86rem;margin:0 0 8px 0;color:var(--text-main);"><i class="fa-solid fa-list text-accent"></i> Dữ Liệu Bản Ghi Thực Tế Đang Lưu Trong Bảng (Live Rows — Hiển thị ${sampleRows.length}/${t.rowCount} dòng)</h4>
          <div style="overflow-x:auto;max-height:280px;border:1px solid var(--border-color);border-radius:8px;">
            ${sampleRows.length ? `
              <table class="erp-table" style="font-size:0.76rem;">
                <thead><tr>${sampleHeaders.map(h => `<th>${this.esc(h)}</th>`).join('')}</tr></thead>
                <tbody>
                  ${sampleRows.map(r => `<tr>${sampleHeaders.map(h => `<td style="max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${this.esc(r[h])}">${this.esc(r[h])}</td>`).join('')}</tr>`).join('')}
                </tbody>
              </table>
            ` : '<div style="padding:12px;color:var(--text-muted);">Bảng hiện chưa có dữ liệu.</div>'}
          </div>
        </div>
      </div>
    `;
  },

  // ==================== 5. ORDERS REVENUE EXPORT ====================

  async exportOrdersReport(format = 'xlsx') {
    try {
      if (format === 'csv') {
        const r = await fetch('/api/orders/export', { headers: app.getAuthHeaders() });
        if (!r.ok) { const e = await r.json().catch(() => ({})); app.showToast(e.message || 'Không có quyền xuất báo cáo!', 'error'); return; }
        this.saveBlob(await r.blob(), 'techstore_bao_cao_don_hang_doanh_thu.csv');
        app.showToast('Đã xuất sổ đơn hàng & doanh thu (.CSV UTF-8)!', 'success');
        return;
      }
      const res = await fetch('/api/orders');
      const orders = await res.json();
      const rows = (orders || []).map(o => ({
        OrderCode: o.orderCode, CreatedAt: o.createdAt, CustomerName: o.customerName, CustomerPhone: o.customerPhone,
        ShippingMethod: o.shippingMethod, Warehouse: o.pickupWarehouseName,
        SubtotalVND: Math.round(o.subtotal || 0), ShippingFeeVND: Math.round(o.shippingFee || 0),
        DiscountVND: Math.round(o.discountAmount || 0), TotalAmountVND: Math.round(o.totalAmount || 0),
        VoucherCode: o.voucherCode || '', PaymentMethod: o.paymentMethod, PaymentStatus: o.paymentStatus, OrderStatus: o.orderStatus
      }));
      this.triggerDownloadRows(rows, 'techstore_bao_cao_don_hang_doanh_thu', format);
      app.showToast(`Đã xuất Báo cáo Doanh Thu & Đơn Hàng (${rows.length} đơn, .${format})!`, 'success');
    } catch (e) {
      app.showToast('Lỗi xuất báo cáo doanh thu: ' + e.message, 'error');
    }
  },

  // ==================== 6. ERP PRODUCT QUICK EDIT / CLEARANCE / DELETE ====================

  async renderErpProductsTable() {
    const wrap = document.getElementById('adminErpProductsTableWrap');
    if (!wrap) return;
    try {
      const res = await fetch('/api/products');
      const list = await res.json();
      this.erpProductsCache = Array.isArray(list) ? list : [];
      const q = (document.getElementById('erpProdSearchInput')?.value || '').trim().toLowerCase();
      const filtered = q
        ? this.erpProductsCache.filter(p => (p.code || '').toLowerCase().includes(q) || (p.name || '').toLowerCase().includes(q) || (p.category || '').toLowerCase().includes(q))
        : this.erpProductsCache;
      if (!filtered.length) {
        wrap.innerHTML = '<div style="padding:12px;color:var(--text-muted);">Không tìm thấy sản phẩm khớp bộ lọc.</div>';
        return;
      }
      wrap.innerHTML = `
        <table class="erp-table" style="font-size:0.78rem;">
          <thead>
            <tr>
              <th>Mã SKU</th>
              <th>Tên Mặt Hàng</th>
              <th>Danh Mục</th>
              <th style="text-align:right;">Giá Bán</th>
              <th style="text-align:center;">Tổng Tồn</th>
              <th style="text-align:center;">Thanh Lý</th>
              <th style="text-align:center;">Thao Tác</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.slice(0, 40).map(p => {
              const isClr = Boolean(p.isClearance || p.clearance);
              return `
                <tr>
                  <td><code style="color:#0284c7;font-weight:700;">${this.esc(p.code)}</code></td>
                  <td style="max-width:240px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="${this.esc(p.name)}"><strong>${this.esc(p.name)}</strong></td>
                  <td><span class="erp-code-badge">${this.esc(p.category)}</span></td>
                  <td style="text-align:right;font-weight:700;color:#059669;">${app.formatMoney(p.price)}</td>
                  <td style="text-align:center;"><strong>${p.totalStock || 0}</strong></td>
                  <td style="text-align:center;">
                    <button type="button" class="btn btn-outline btn-sm" style="padding:2px 7px;font-size:0.7rem;${isClr ? 'background:#fffbeb;border-color:#f59e0b;color:#b45309;' : ''}" onclick="adminErp.toggleProductClearance('${this.esc(p.id)}')" title="Bật/tắt chế độ Hàng giảm giá thanh lý">
                      ${isClr ? 'Đang xả kho' : 'Bình thường'}
                    </button>
                  </td>
                  <td style="text-align:center;white-space:nowrap;">
                    <button type="button" class="btn btn-outline btn-sm" style="padding:2px 7px;font-size:0.72rem;" onclick="adminErp.prefillProductForEdit('${this.esc(p.id)}')" title="Nạp lên biểu mẫu sửa">
                      <i class="fa-solid fa-pen"></i>
                    </button>
                    <button type="button" class="btn btn-outline btn-sm" style="padding:2px 7px;font-size:0.72rem;color:#dc2626;border-color:#fecaca;" onclick="adminErp.deleteProductErp('${this.esc(p.id)}')" title="Xóa mặt hàng">
                      <i class="fa-solid fa-trash"></i>
                    </button>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      `;
    } catch (e) {}
  },

  prefillProductForEdit(pid) {
    const p = (this.erpProductsCache || []).find(x => x.id === pid);
    if (!p) return;
    const setV = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
    setV('adminProdCode', p.code || '');
    setV('adminProdName', p.name || '');
    setV('adminProdCat', p.category || 'LAPTOP');
    setV('adminProdBrand', p.brand || 'TECHSTORE');
    setV('adminProdPrice', Math.round(p.price || 0));
    setV('adminProdStock', p.totalStock || 0);
    app.showToast(`Đã nạp mặt hàng [${p.code}] lên biểu mẫu để cập nhật giá/tồn kho!`, 'info');
  },

  async toggleProductClearance(pid) {
    const p = (this.erpProductsCache || []).find(x => x.id === pid);
    if (!p) return;
    const nextClr = !(p.isClearance || p.clearance);
    const payload = Object.assign({}, p, {
      clearance: nextClr,
      isClearance: nextClr,
      clearanceCondition: nextClr ? 'Hàng xả kho chính hãng Like New 99%' : null,
      clearanceWarrantyMonths: nextClr ? 12 : 36
    });
    try {
      await fetch('/api/products', {
        method: 'POST',
        headers: app.getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(payload)
      });
      app.showToast(`Đã ${nextClr ? 'chuyển sang Hàng Thanh Lý' : 'gỡ nhãn Thanh Lý'} cho [${p.code}]!`, 'success');
      await Promise.all([this.renderErpProductsTable(), app.loadHomeProducts()]);
    } catch (e) {}
  },

  async deleteProductErp(pid) {
    try {
      const res = await fetch('/api/products/' + encodeURIComponent(pid), {
        method: 'DELETE',
        headers: app.getAuthHeaders()
      });
      const data = await res.json();
      if (!res.ok || data.success === false) {
        app.showToast(data.message || 'Không thể xóa sản phẩm!', 'error');
        return;
      }
      app.showToast(data.message || 'Đã xóa mặt hàng khỏi hệ thống!', 'success');
      await Promise.all([this.renderErpProductsTable(), this.loadCategoriesAndSyncDropdowns(), app.loadHomeProducts()]);
    } catch (e) {}
  },

  // ==================== 7. SMART AUTO-PO REORDER ASSISTANT ====================

  async loadReorderSuggestions() {
    const box = document.getElementById('autoPoPanelBox');
    if (!box) return;
    box.style.display = 'block';
    box.innerHTML = '<div style="padding:10px;color:var(--text-muted);"><i class="fa-solid fa-spinner fa-spin"></i> Đang quét tồn kho 5 miền để tính Phiếu Đề Xuất Nhập Hàng (Auto-PO)...</div>';
    try {
      const res = await fetch('/api/inventory/reorder-suggestions', { headers: app.getAuthHeaders() });
      const data = await res.json();
      this.autoPoCache = data;
      const list = data.suggestions || [];
      if (!list.length) {
        box.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong style="color:#059669;"><i class="fa-solid fa-circle-check"></i> Tuyệt vời! Toàn bộ mặt hàng trên 5 kho đều đang đạt định mức tồn an toàn.</strong>
            <button class="btn btn-outline btn-sm" onclick="document.getElementById('autoPoPanelBox').style.display='none'">Đóng</button>
          </div>`;
        return;
      }
      box.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
          <div>
            <strong style="color:#b45309;font-size:0.94rem;"><i class="fa-solid fa-wand-magic-sparkles"></i> Phiếu Đề Xuất Nhập Hàng Tự Động [${this.esc(data.poCode)}]</strong>
            <div style="font-size:0.78rem;color:var(--text-main);margin-top:2px;">
              Phát hiện <strong>${data.totalSkusNeedingRestock} SKU</strong> sắp hết / mất cân bằng kho · Đề xuất nhập <strong>${data.totalSuggestedUnits} chiếc</strong> · Vốn dự kiến: <strong style="color:#0284c7;">${app.formatMoney(data.estimatedProcurementCostVnd)}</strong>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-outline btn-sm" onclick="adminErp.exportAutoPoExcel()"><i class="fa-solid fa-file-excel text-accent"></i> Xuất Excel Phiếu PO</button>
            <button class="btn btn-primary btn-sm" onclick="adminErp.approveAutoRestock()"><i class="fa-solid fa-check-double"></i> Duyệt Nhập Kho 1-Click</button>
            <button class="btn btn-outline btn-sm" onclick="document.getElementById('autoPoPanelBox').style.display='none'">Đóng</button>
          </div>
        </div>
        <div style="overflow-x:auto;max-height:220px;">
          <table class="erp-table" style="font-size:0.76rem;">
            <thead>
              <tr>
                <th>Mã SKU & Sản Phẩm</th>
                <th style="text-align:center;">Tồn Hiện Tại</th>
                <th style="text-align:center;">Ngưỡng</th>
                <th style="text-align:center;">Đề Xuất Nhập</th>
                <th>Phân Bổ 5 Kho Dự Kiến</th>
                <th style="text-align:right;">Chi Phí Dự Kiến</th>
              </tr>
            </thead>
            <tbody>
              ${list.slice(0, 15).map(s => {
                const d = s.suggestedDistribution || {};
                return `
                  <tr>
                    <td><strong>${this.esc(s.productCode)}</strong> — ${this.esc(s.productName)}</td>
                    <td style="text-align:center;color:#dc2626;font-weight:700;">${s.currentStock}</td>
                    <td style="text-align:center;">${s.reorderThreshold}</td>
                    <td style="text-align:center;"><strong style="color:#059669;">+${s.suggestedAddQty}</strong></td>
                    <td style="font-size:0.72rem;color:var(--text-muted);">HN:+${d['WH-HN']||0} · HP:+${d['WH-HP']||0} · ĐN:+${d['WH-DN']||0} · HCM:+${d['WH-HCM']||0} · CT:+${d['WH-CT']||0}</td>
                    <td style="text-align:right;font-weight:600;">${app.formatMoney(s.estimatedLineCost)}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `;
    } catch (e) {
      box.innerHTML = `<div style="color:#dc2626;">Lỗi tính đề xuất nhập hàng: ${this.esc(e.message)}</div>`;
    }
  },

  exportAutoPoExcel() {
    if (!this.autoPoCache || !this.autoPoCache.suggestions?.length) return;
    const rows = this.autoPoCache.suggestions.map(s => ({
      POCode: this.autoPoCache.poCode, ProductCode: s.productCode, ProductName: s.productName,
      CurrentStock: s.currentStock, ReorderThreshold: s.reorderThreshold, SuggestedAddQty: s.suggestedAddQty,
      'Add_WH-HN': s.suggestedDistribution['WH-HN'] || 0, 'Add_WH-HP': s.suggestedDistribution['WH-HP'] || 0,
      'Add_WH-DN': s.suggestedDistribution['WH-DN'] || 0, 'Add_WH-HCM': s.suggestedDistribution['WH-HCM'] || 0,
      'Add_WH-CT': s.suggestedDistribution['WH-CT'] || 0, EstimatedCostVND: Math.round(s.estimatedLineCost || 0)
    }));
    this.triggerDownloadRows(rows, 'phieu_de_xuat_nhap_hang_' + this.autoPoCache.poCode, 'xlsx');
    app.showToast('Đã xuất file Excel Phiếu Đề Xuất Nhập Hàng!', 'success');
  },

  async approveAutoRestock() {
    try {
      const performedBy = (app.currentUser && app.currentUser.username) ? app.currentUser.username : 'admin';
      const res = await fetch('/api/inventory/auto-restock', {
        method: 'POST',
        headers: app.getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ performedBy })
      });
      const data = await res.json();
      app.showToast(data.message || 'Đã duyệt nhập kho tự động!', 'success');
      const box = document.getElementById('autoPoPanelBox');
      if (box) box.style.display = 'none';
      await Promise.all([this.loadInventory(), this.loadStockMovements(), this.loadDatabaseSchema(), app.loadHomeProducts()]);
    } catch (e) {
      app.showToast('Lỗi duyệt phiếu nhập tự động: ' + e.message, 'error');
    }
  },

  // ==================== 8. VOUCHER CRUD & USER RBAC MANAGEMENT ====================

  async loadPromotionsAdmin() {
    const wrap = document.getElementById('adminPromotionsTableWrap');
    if (!wrap) return;
    try {
      const res = await fetch('/api/promotions?includeInactive=true');
      const list = await res.json();
      this.promotionsCache = Array.isArray(list) ? list : [];
      wrap.innerHTML = `
        <table class="erp-table">
          <thead>
            <tr>
              <th>Mã Voucher</th>
              <th>Tên Chương Trình</th>
              <th style="text-align:center;">Mức Giảm</th>
              <th style="text-align:right;">Giảm Tối Đa</th>
              <th style="text-align:right;">Đơn Tối Thiểu</th>
              <th style="text-align:center;">Hạn Dùng</th>
              <th style="text-align:center;">Trạng Thái</th>
              <th style="text-align:center;">Thao Tác</th>
            </tr>
          </thead>
          <tbody>
            ${this.promotionsCache.map(p => {
              const minReq = p.minOrderAmount !== undefined ? p.minOrderAmount : (p.minOrderValue || 0);
              return `
                <tr>
                  <td><span class="erp-code-badge">${this.esc(p.code)}</span></td>
                  <td><strong>${this.esc(p.title)}</strong></td>
                  <td style="text-align:center;"><strong style="color:#dc2626;">-${p.discountPercent}%</strong></td>
                  <td style="text-align:right;font-weight:600;color:#0284c7;">${app.formatMoney(p.maxDiscountAmount)}</td>
                  <td style="text-align:right;">${app.formatMoney(minReq)}</td>
                  <td style="text-align:center;">${this.esc(p.validUntil)}</td>
                  <td style="text-align:center;">
                    <span class="stock-pill ${p.active !== false ? 'stock-ok' : 'stock-out'}">${p.active !== false ? 'Đang chạy' : 'Tạm ngưng'}</span>
                  </td>
                  <td style="text-align:center;white-space:nowrap;">
                    <button class="btn btn-outline btn-sm" style="padding:3px 8px;font-size:0.72rem;" onclick="adminErp.togglePromotionActive('${this.esc(p.code)}')" title="Bật/tắt mã giảm giá">
                      <i class="fa-solid fa-power-off"></i>
                    </button>
                    <button class="btn btn-outline btn-sm" style="padding:3px 8px;font-size:0.72rem;color:#dc2626;border-color:#fecaca;" onclick="adminErp.deletePromotion('${this.esc(p.code)}')" title="Xóa mã giảm giá">
                      <i class="fa-solid fa-trash"></i>
                    </button>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      `;
    } catch (e) {}
  },

  async savePromotion() {
    const code = (document.getElementById('promoCodeInput')?.value || '').trim().toUpperCase();
    const title = (document.getElementById('promoTitleInput')?.value || '').trim();
    const discountPercent = parseInt(document.getElementById('promoPercentInput')?.value || '10', 10);
    const maxDiscountAmount = parseFloat(document.getElementById('promoMaxDiscInput')?.value || '500000');
    const minOrderAmount = parseFloat(document.getElementById('promoMinOrderInput')?.value || '0');
    const validUntil = (document.getElementById('promoValidUntilInput')?.value || '31/12/2026').trim();
    if (!code) { app.showToast('Vui lòng nhập Mã Voucher!', 'warning'); return; }
    try {
      const res = await fetch('/api/promotions', {
        method: 'POST',
        headers: app.getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ code, title: title || `Ưu đãi ${code}`, discountPercent, maxDiscountAmount, minOrderAmount, validUntil, active: true })
      });
      const data = await res.json();
      if (!res.ok || !data.success) { app.showToast(data.message || 'Lỗi tạo voucher!', 'error'); return; }
      app.showToast(data.message, 'success');
      document.getElementById('promoCodeInput').value = '';
      document.getElementById('promoTitleInput').value = '';
      this.loadPromotionsAdmin();
    } catch (e) {}
  },

  async togglePromotionActive(code) {
    const p = (this.promotionsCache || []).find(x => x.code === code);
    if (!p) return;
    const updated = Object.assign({}, p, { active: p.active === false });
    await fetch('/api/promotions', {
      method: 'POST',
      headers: app.getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(updated)
    });
    app.showToast(`Đã ${updated.active ? 'kích hoạt' : 'tạm ngưng'} mã [${code}]!`, 'info');
    this.loadPromotionsAdmin();
  },

  async deletePromotion(code) {
    const res = await fetch('/api/promotions/' + encodeURIComponent(code), {
      method: 'DELETE',
      headers: app.getAuthHeaders()
    });
    const data = await res.json();
    app.showToast(data.message || 'Đã xóa voucher!', res.ok ? 'success' : 'error');
    this.loadPromotionsAdmin();
  },

  async loadUsersAdmin() {
    const wrap = document.getElementById('adminUsersTableWrap');
    if (!wrap) return;
    try {
      const res = await fetch('/api/admin/users', { headers: app.getAuthHeaders() });
      if (!res.ok) return;
      const users = await res.json();
      const isSuperAdmin = app.currentUser && app.currentUser.role === 'ROLE_ADMIN';
      wrap.innerHTML = `
        <table class="erp-table">
          <thead>
            <tr>
              <th>Mã User (PK)</th>
              <th>Tài Khoản</th>
              <th>Họ & Tên</th>
              <th>Email / SĐT</th>
              <th>Vai Trò RBAC (FK → dbo.Roles)</th>
            </tr>
          </thead>
          <tbody>
            ${users.map(u => `
              <tr>
                <td><code>${this.esc(u.id)}</code></td>
                <td><strong>${this.esc(u.username)}</strong></td>
                <td>${this.esc(u.fullName)}</td>
                <td style="font-size:0.78rem;color:var(--text-muted);">${this.esc(u.email)}<br>${this.esc(u.phone || '')}</td>
                <td>
                  <select class="role-select" style="font-size:0.78rem;padding:4px 8px;" ${!isSuperAdmin ? 'disabled title="Chỉ ROLE_ADMIN được đổi quyền"' : ''} onchange="adminErp.updateUserRole('${this.esc(u.id)}', this.value)">
                    <option value="ROLE_CUSTOMER" ${u.role === 'ROLE_CUSTOMER' ? 'selected' : ''}>ROLE_CUSTOMER (Khách hàng)</option>
                    <option value="ROLE_WAREHOUSE_MANAGER" ${u.role === 'ROLE_WAREHOUSE_MANAGER' ? 'selected' : ''}>ROLE_WAREHOUSE_MANAGER (Quản lý Kho)</option>
                    <option value="ROLE_LOGISTICS" ${u.role === 'ROLE_LOGISTICS' ? 'selected' : ''}>ROLE_LOGISTICS (Điều phối IoT)</option>
                    <option value="ROLE_ADMIN" ${u.role === 'ROLE_ADMIN' ? 'selected' : ''}>ROLE_ADMIN (Quản trị ERP)</option>
                  </select>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    } catch (e) {}
  },

  async updateUserRole(userId, newRole) {
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(userId)}/role`, {
        method: 'PUT',
        headers: app.getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ role: newRole })
      });
      const data = await res.json();
      app.showToast(data.message || 'Đã cập nhật quyền RBAC!', res.ok ? 'success' : 'error');
      this.loadUsersAdmin();
    } catch (e) {}
  },

  esc(val) {
    if (val === null || val === undefined) return '';
    return String(val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
};

window.adminErp = adminErp;
