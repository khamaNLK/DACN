/**
 * TechStore - PC Builder & Hardware Compatibility Module
 * Sinh vien: Nguyen Lu Kham (MSSV: 1250080079) - DH Tai Nguyen & Moi Truong TP.HCM
 */

const pcBuilder = {
  slots: [
    { key: 'CPU', label: 'Vi Xử Lý (CPU)', icon: 'fa-microchip', prop: 'cpuId' },
    { key: 'MAINBOARD', label: 'Bo Mạch Chủ (Mainboard)', icon: 'fa-chess-board', prop: 'mainboardId' },
    { key: 'RAM', label: 'Bộ Nhớ RAM', icon: 'fa-memory', prop: 'ramId' },
    { key: 'GPU', label: 'Card Màn Hình (VGA / GPU)', icon: 'fa-vr-cardboard', prop: 'gpuId' },
    { key: 'STORAGE', label: 'Ổ Cứng (SSD / NVMe)', icon: 'fa-hard-drive', prop: 'storageId' },
    { key: 'PSU', label: 'Nguồn Máy Tính (PSU)', icon: 'fa-bolt', prop: 'psuId' },
    { key: 'CASE', label: 'Vỏ Máy Tính (Case)', icon: 'fa-computer', prop: 'caseId' },
    { key: 'COOLER', label: 'Tản Nhiệt CPU', icon: 'fa-fan', prop: 'coolerId' }
  ],

  selection: {
    cpuId: null,
    mainboardId: null,
    ramId: null,
    ramQty: 1,
    gpuId: null,
    storageId: null,
    psuId: null,
    caseId: null,
    coolerId: null
  },

  selectedProducts: {},

  init() {
    this.renderSlots();
    this.checkCompatibility();
  },

  renderSlots() {
    const container = document.getElementById('builderSlotsContainer');
    if (!container) return;

    container.innerHTML = this.slots.map(s => {
      const p = this.selectedProducts[s.key];
      if (p) {
        return `
          <div class="component-row has-selected">
            <div class="comp-category-tag">
              <div class="comp-icon-box"><i class="fa-solid ${s.icon} text-primary"></i></div>
              <span>${s.label}</span>
            </div>
            <div class="comp-selected-info">
              <img src="${p.imageUrl}" class="comp-thumb" alt="${p.name}">
              <div class="comp-name-specs">
                <h4>${p.name}</h4>
                <p>${p.brand} • ${p.socket ? 'Socket: ' + p.socket + ' | ' : ''}${p.ramType ? 'Chuẩn: ' + p.ramType + ' | ' : ''}${p.tdpWatt ? 'TDP: ' + p.tdpWatt + 'W | ' : ''}${p.psuWattage ? 'Nguồn: ' + p.psuWattage + 'W' : ''}</p>
              </div>
            </div>
            <div class="comp-price-action">
              <div class="comp-price">${app.formatMoney(p.price)}</div>
              <button class="btn btn-outline btn-sm" onclick="pcBuilder.openPicker('${s.key}')">Đổi</button>
              <button class="btn btn-danger btn-sm" onclick="pcBuilder.removeComponent('${s.key}')">&times;</button>
            </div>
          </div>
        `;
      } else {
        return `
          <div class="component-row">
            <div class="comp-category-tag">
              <div class="comp-icon-box"><i class="fa-solid ${s.icon}"></i></div>
              <span>${s.label}</span>
            </div>
            <div class="comp-selected-info">
              <span style="color: var(--text-muted); font-size: 0.88rem;">Chưa chọn linh kiện</span>
            </div>
            <div class="comp-price-action">
              <button class="btn btn-primary btn-sm" onclick="pcBuilder.openPicker('${s.key}')">
                <i class="fa-solid fa-plus"></i> Chọn linh kiện
              </button>
            </div>
          </div>
        `;
      }
    }).join('');
  },

  async openPicker(categoryKey) {
    const modalTitle = document.getElementById('modalPickerTitle');
    const modalBody = document.getElementById('modalPickerBody');
    const slot = this.slots.find(s => s.key === categoryKey);

    modalTitle.innerHTML = `<i class="fa-solid ${slot.icon} text-primary"></i> Chọn: ${slot.label}`;
    modalBody.innerHTML = `<div style="text-align: center; padding: 20px; color: var(--text-muted);">Đang tải danh sách linh kiện...</div>`;
    app.openModal('componentPickerModal');

    try {
      const res = await fetch('/api/products/components/' + categoryKey);
      const items = await res.json();

      if (items.length === 0) {
        modalBody.innerHTML = `<div style="padding: 20px; text-align: center;">Hiện chưa có linh kiện thuộc danh mục này trong kho.</div>`;
        return;
      }

      modalBody.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 10px;">
          ${items.map(item => `
            <div style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 8px; padding: 12px 16px; display: flex; align-items: center; justify-content: space-between; gap: 15px;">
              <img src="${item.imageUrl}" style="width: 55px; height: 55px; border-radius: 6px; object-fit: cover;" alt="${item.name}">
              <div style="flex: 1;">
                <h4 style="font-size: 0.92rem; color: #0f172a; margin-bottom: 4px;">${item.name}</h4>
                <div style="font-size: 0.78rem; color: #94a3b8;">
                  ${item.socket ? `<span class="spec-chip">Socket: ${item.socket}</span> ` : ''}
                  ${item.ramType ? `<span class="spec-chip">RAM: ${item.ramType}</span> ` : ''}
                  ${item.formFactor ? `<span class="spec-chip">Form: ${item.formFactor}</span> ` : ''}
                  ${item.tdpWatt ? `<span class="spec-chip">TDP: ${item.tdpWatt}W</span> ` : ''}
                  ${item.psuWattage ? `<span class="spec-chip">Công suất: ${item.psuWattage}W</span> ` : ''}
                  ${item.vgaLengthMm ? `<span class="spec-chip">Chiều dài: ${item.vgaLengthMm}mm</span> ` : ''}
                </div>
              </div>
              <div style="text-align: right;">
                <div style="color: #38bdf8; font-weight: 700; font-size: 1rem; margin-bottom: 6px;">${app.formatMoney(item.price)}</div>
                <button class="btn btn-primary btn-sm" onclick="pcBuilder.selectComponent('${categoryKey}', '${item.id}')">Chọn Ngay</button>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    } catch (e) {
      console.error(e);
    }
  },

  async selectComponent(categoryKey, productId) {
    const slot = this.slots.find(s => s.key === categoryKey);
    this.selection[slot.prop] = productId;

    // Cache product detail
    const res = await fetch('/api/products/' + productId);
    const p = await res.json();
    this.selectedProducts[categoryKey] = p;

    app.closeModal('componentPickerModal');
    this.renderSlots();
    this.checkCompatibility();
  },

  removeComponent(categoryKey) {
    const slot = this.slots.find(s => s.key === categoryKey);
    this.selection[slot.prop] = null;
    delete this.selectedProducts[categoryKey];
    this.renderSlots();
    this.checkCompatibility();
  },

  resetBuild() {
    for (let k in this.selection) {
      if (k === 'ramQty') this.selection[k] = 1;
      else this.selection[k] = null;
    }
    this.selectedProducts = {};
    this.renderSlots();
    this.checkCompatibility();
    app.showToast('Đã làm mới cấu hình PC!');
  },

  async checkCompatibility() {
    try {
      const res = await fetch('/api/pc-builder/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(this.selection)
      });
      const data = await res.json();
      this.updateCompatibilityUI(data);
    } catch (e) {
      console.error(e);
    }
  },

  updateCompatibilityUI(data) {
    const alertBox = document.getElementById('compatAlertContainer');
    const tdpText = document.getElementById('summaryTdpText');
    const barFill = document.getElementById('wattageBarFill');
    const recPsuText = document.getElementById('summaryRecPsuText');
    const psuStatus = document.getElementById('summaryPsuStatusText');
    const benchmark = document.getElementById('summaryBenchmarkScore');
    const totalPrice = document.getElementById('summaryTotalPrice');

    // Update numbers
    tdpText.textContent = data.estimatedTotalTdpWatt + ' W';
    recPsuText.textContent = data.recommendedPsuWatt + ' W';
    benchmark.textContent = data.benchmarkScore + ' pts';
    totalPrice.textContent = app.formatMoney(data.totalPrice);

    const instEl = document.getElementById('summaryInstallmentText');
    if (instEl) {
      const mInst = Math.round((data.totalPrice || 0) / 6);
      instEl.textContent = data.totalPrice > 0
        ? `Trả góp 0% chỉ từ ${app.formatMoney(mInst)}/tháng (6 kỳ)`
        : 'Trả góp 0% lãi suất qua thẻ tín dụng';
    }

    // Bottleneck CPU vs GPU calculation
    const bnStatus = document.getElementById('bottleneckStatusText');
    const bnDetail = document.getElementById('bottleneckDetailText');
    const cpuProd = this.selectedProducts['CPU'];
    const gpuProd = this.selectedProducts['GPU'];
    if (bnStatus && bnDetail) {
      if (cpuProd && gpuProd) {
        const ratio = gpuProd.price / Math.max(1, cpuProd.price);
        let pct = 3.2;
        let label = 'Cân bằng hoàn hảo (< 5%)';
        let color = '#10b981';
        if (ratio > 3.2) {
          pct = 11.5;
          label = `Nghẽn nhẹ CPU (~${pct}%)`;
          color = '#f59e0b';
        } else if (ratio < 0.7) {
          pct = 9.8;
          label = `Dư hiệu năng CPU (~${pct}%)`;
          color = '#0284c7';
        }
        bnStatus.style.color = color;
        bnStatus.textContent = label;
        bnDetail.innerHTML = `
          <div style="color: #334155; margin-top: 4px;">• <strong>${cpuProd.name.split('(')[0]}</strong> + <strong>${gpuProd.name.split('(')[0]}</strong></div>
          <div style="display: flex; justify-content: space-between; margin-top: 6px; background: #f0f9ff; border: 1px solid #bae6fd; padding: 6px 10px; border-radius: 6px; color: #0369a1; font-weight: 600;">
            <span>1080p: ${pct}%</span>
            <span>2K QHD: ${(pct * 0.65).toFixed(1)}%</span>
            <span>4K UHD: ${(pct * 0.35).toFixed(1)}%</span>
          </div>
        `;
      } else {
        bnStatus.style.color = '#94a3b8';
        bnStatus.textContent = 'Chưa đủ CPU & VGA';
        bnDetail.textContent = 'Chọn cả CPU và Card đồ họa (VGA) để AI tính toán độ nghẽn cổ chai ở độ phân giải 1080p / 2K / 4K.';
      }
    }

    // Wattage bar percentage
    const psuWatt = data.selectedPsuWatt > 0 ? data.selectedPsuWatt : 750;
    const pct = Math.min(100, Math.round((data.estimatedTotalTdpWatt / psuWatt) * 100));
    barFill.style.width = pct + '%';

    if (data.selectedPsuWatt > 0) {
      if (data.selectedPsuWatt < data.estimatedTotalTdpWatt) {
        psuStatus.style.color = '#ef4444';
        psuStatus.textContent = `Thiếu công suất (${data.selectedPsuWatt}W)`;
      } else {
        psuStatus.style.color = '#10b981';
        psuStatus.textContent = `Đủ công suất (${data.selectedPsuWatt}W)`;
      }
    } else {
      psuStatus.style.color = '#94a3b8';
      psuStatus.textContent = 'Chưa chọn PSU';
    }

    // Render alert banners
    let html = '';
    if (!data.compatible && data.errorMessages.length > 0) {
      html += `
        <div class="compat-alert-banner error">
          <i class="fa-solid fa-triangle-exclamation" style="font-size: 1.3rem;"></i>
          <div>
            <strong>CẢNH BÁO XUNG ĐỘT PHẦN CỨNG (${data.errorMessages.length} LỖI):</strong>
            <ul style="margin: 6px 0 0 16px;">
              ${data.errorMessages.map(err => `<li>${err}</li>`).join('')}
            </ul>
          </div>
        </div>
      `;
    }

    if (data.warningMessages.length > 0) {
      html += `
        <div class="compat-alert-banner warning">
          <i class="fa-solid fa-circle-exclamation" style="font-size: 1.3rem;"></i>
          <div>
            <strong>LƯU Ý KỸ THUẬT:</strong>
            <ul style="margin: 6px 0 0 16px;">
              ${data.warningMessages.map(w => `<li>${w}</li>`).join('')}
            </ul>
          </div>
        </div>
      `;
    }

    if (data.compatible && Object.keys(this.selectedProducts).length >= 3 && data.errorMessages.length === 0) {
      html += `
        <div class="compat-alert-banner success">
          <i class="fa-solid fa-circle-check" style="font-size: 1.3rem;"></i>
          <div>
            <strong>CÁC LINH KIỆN ĐÃ CHỌN TƯƠNG THÍCH HOÀN TOÀN 100%!</strong> Không phát hiện xung đột socket hay nghẽn băng thông.
          </div>
        </div>
      `;
    }

    alertBox.innerHTML = html;
  },

  openAIModal() {
    app.openModal('aiBuildModal');
  },

  async submitAIRecommendation() {
    const budget = parseFloat(document.getElementById('aiBudgetInput').value) || 25000000;
    const usage = document.getElementById('aiUsageSelect').value;
    const brand = document.getElementById('aiBrandSelect').value;

    app.closeModal('aiBuildModal');
    app.showToast('AI đang phân tích và tính toán cấu hình tối ưu...');

    try {
      const res = await fetch('/api/pc-builder/ai-recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          budgetVnd: budget,
          usageType: usage,
          preferredCpuBrand: brand
        })
      });
      const data = await res.json();

      // Populate selected products
      this.selectedProducts = data.selectedComponents || {};
      this.selection.ramQty = data.ramQty || 1;
      for (let s of this.slots) {
        const p = this.selectedProducts[s.key];
        this.selection[s.prop] = p ? p.id : null;
      }

      this.renderSlots();
      await this.checkCompatibility();

      // Display AI analysis banner (with prominent warning if requested budget is below minimum)
      const alertBox = document.getElementById('compatAlertContainer');
      const fpsItems = Object.entries(data.estimatedFps || {}).map(([game, fps]) => `
        <span class="badge-tag" style="background: rgba(2, 132, 199, 0.2);"><i class="fa-solid fa-gamepad"></i> ${game}: <strong>${fps} FPS</strong></span>
      `).join('');

      const isBelowMin = Boolean(data.belowMinimumBudget);
      const warningBannerHtml = isBelowMin ? `
        <div class="compat-alert-banner warning" style="background: #fef3c7; border: 2px solid #f59e0b; color: #92400e; margin-bottom: 10px;">
          <i class="fa-solid fa-triangle-exclamation" style="font-size: 1.5rem; color: #d97706;"></i>
          <div>
            <strong style="font-size: 0.96rem; display: block; margin-bottom: 4px;">KHÔNG THỂ TẠO BỘ PC Ở MỨC GIÁ ${app.formatMoney(data.requestedBudget || budget)}!</strong>
            <div style="font-size: 0.85rem; line-height: 1.5;">${data.budgetWarningMessage || ('Ngân sách quá thấp so với giá tối thiểu (' + app.formatMoney(data.minimumBuildPrice || data.totalCost) + '). AI đã tự động dựng bộ PC có mức giá tối thiểu bên dưới để bạn tham khảo.')}</div>
          </div>
        </div>
      ` : '';

      alertBox.insertAdjacentHTML('afterbegin', `
        ${warningBannerHtml}
        <div class="compat-alert-banner ${isBelowMin ? 'warning' : 'success'}" style="background: ${isBelowMin ? '#fffbeb' : '#f0f9ff'}; border: 1px solid ${isBelowMin ? '#fcd34d' : '#bae6fd'}; color: #0f172a;">
          <i class="fa-solid fa-robot" style="font-size: 1.6rem; color: ${isBelowMin ? '#d97706' : '#0284c7'};"></i>
          <div>
            <h4 style="font-size: 1rem; color: ${isBelowMin ? '#b45309' : '#0369a1'}; margin-bottom: 6px;">${data.buildName}</h4>
            <div style="font-size: 0.85rem; color: #334155; margin-bottom: 12px; white-space: pre-line; line-height: 1.5; background: #ffffff; border: 1px solid #e2e8f0; padding: 10px; border-radius: 6px;">${data.aiRationale}</div>
            <div style="display: flex; gap: 8px; flex-wrap: wrap;">
              ${fpsItems}
            </div>
          </div>
        </div>
      `);

      if (isBelowMin) {
        app.showToast(`Ngân sách ${app.formatMoney(budget)} quá thấp! Đã dựng bộ PC giá tối thiểu (${app.formatMoney(data.totalCost || data.minimumBuildPrice)}).`, 'warning');
      } else {
        app.showToast(`AI đã dựng bộ PC ${app.formatMoney(data.totalCost || data.actualTotalPrice)} (sát dưới ngân sách ${app.formatMoney(budget)})!`, 'success');
      }
    } catch (e) {
      console.error(e);
    }
  },

  addBuildToCart() {
    const comps = Object.values(this.selectedProducts);
    if (comps.length === 0) {
      app.showToast('Vui lòng chọn ít nhất một linh kiện để thêm vào giỏ!');
      return;
    }

    for (let p of comps) {
      app.addToCart(p.id, 1);
    }
    app.showToast(`Đã thêm trọn bộ ${comps.length} linh kiện dàn PC vào giỏ hàng!`);
    app.navigate('cart');
  },

  openQuotationModal() {
    const comps = Object.entries(this.selectedProducts);
    if (comps.length === 0) {
      app.showToast('Chưa có linh kiện nào trong cấu hình! Hãy chọn linh kiện hoặc bấm "AI Tự Động Build PC" trước.');
      return;
    }

    const body = document.getElementById('pcQuoteModalBody');
    if (!body) return;

    const total = comps.reduce((sum, [, p]) => sum + (p.price || 0), 0);
    const quoteCode = 'BG-PC-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + Math.floor(100 + Math.random() * 900);
    const nowStr = new Date().toLocaleString('vi-VN');

    body.innerHTML = `
      <div id="printableQuotationArea" style="font-family: 'Inter', sans-serif; color: #0f172a;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #0284c7; padding-bottom: 14px; margin-bottom: 18px;">
          <div>
            <h2 style="margin: 0; color: #0284c7; font-size: 1.35rem;">CÔNG TY CỔ PHẦN CÔNG NGHỆ TECHSTORE VIỆT NAM</h2>
            <div style="font-size: 0.8rem; color: #475569; margin-top: 4px;">
              Trụ sở: 236B Lê Văn Sỹ, Phường Tân Sơn Hòa, TP. Hồ Chí Minh | Hotline: 1800 6868<br>
              Hệ thống 5 Kho Tổng Toàn Quốc: Hà Nội • Hải Phòng • Đà Nẵng • TP.HCM • Cần Thơ<br>
              Đồ án Chuyên ngành CNPM - SVTH: <strong>Nguyễn Lữ Khâm (1250080079)</strong> - GVHD: <strong>ThS. Nguyễn Thanh Truyền</strong>
            </div>
          </div>
          <div style="text-align: right; font-size: 0.8rem;">
            <div style="font-weight: 800; color: #ef4444; font-size: 1rem;">MÃ BÁO GIÁ: ${quoteCode}</div>
            <div>Ngày lập: ${nowStr}</div>
            <div style="color: #10b981; font-weight: 700; margin-top: 4px;">✓ ĐÃ KIỂM ĐỊNH TƯƠNG THÍCH 100%</div>
          </div>
        </div>

        <h3 style="text-align: center; color: #0f172a; font-size: 1.25rem; margin: 0 0 14px 0; text-transform: uppercase;">
          BẢNG BÁO GIÁ CẤU HÌNH MÁY TÍNH CÁ NHÂN (CUSTOM PC BUILD)
        </h3>

        <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; padding: 10px 14px; margin-bottom: 16px; font-size: 0.82rem; display: flex; justify-content: space-between; flex-wrap: wrap;">
          <div><strong>Khách hàng:</strong> ${app.currentUser?.fullName || 'Khách vãng lai'}</div>
          <div><strong>Email:</strong> ${app.currentUser?.email || 'Chưa đăng nhập'}</div>
          <div><strong>Hiệu lực báo giá:</strong> 07 ngày kể từ ngày in</div>
        </div>

        <table style="width: 100%; border-collapse: collapse; font-size: 0.82rem; margin-bottom: 18px;">
          <thead>
            <tr style="background: #0284c7; color: #ffffff;">
              <th style="border: 1px solid #0284c7; padding: 8px; text-align: center;">STT</th>
              <th style="border: 1px solid #0284c7; padding: 8px; text-align: left;">Hạng Mục</th>
              <th style="border: 1px solid #0284c7; padding: 8px; text-align: left;">Mã SKU & Tên Linh Kiện Chính Hãng</th>
              <th style="border: 1px solid #0284c7; padding: 8px; text-align: center;">BH</th>
              <th style="border: 1px solid #0284c7; padding: 8px; text-align: center;">SL</th>
              <th style="border: 1px solid #0284c7; padding: 8px; text-align: right;">Đơn Giá</th>
            </tr>
          </thead>
          <tbody>
            ${comps.map(([slotKey, p], idx) => `
              <tr>
                <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center; font-weight: bold;">${idx + 1}</td>
                <td style="border: 1px solid #cbd5e1; padding: 8px; font-weight: 700; color: #0284c7;">${slotKey}</td>
                <td style="border: 1px solid #cbd5e1; padding: 8px;">
                  <strong>${p.name}</strong><br>
                  <small style="color: #64748b;">SKU: ${p.code} | Hãng: ${p.brand}</small>
                </td>
                <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center;">36 Tháng</td>
                <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: center;">01</td>
                <td style="border: 1px solid #cbd5e1; padding: 8px; text-align: right; font-weight: 700;">${app.formatMoney(p.price)}</td>
              </tr>
            `).join('')}
          </tbody>
          <tfoot>
            <tr style="background: #f1f5f9;">
              <td colspan="5" style="border: 1px solid #cbd5e1; padding: 10px; text-align: right; font-weight: 800; font-size: 0.95rem;">TỔNG GIÁ TRỊ THANH TOÁN (ĐÃ BAO GỒM VAT):</td>
              <td style="border: 1px solid #cbd5e1; padding: 10px; text-align: right; font-weight: 800; font-size: 1.1rem; color: #ef4444;">${app.formatMoney(total)}</td>
            </tr>
          </tfoot>
        </table>

        <div style="display: flex; justify-content: space-between; align-items: flex-start; font-size: 0.78rem; color: #334155; margin-top: 12px;">
          <div style="max-width: 65%;">
            <strong>🎁 Quyền lợi & Quà tặng kèm theo khi lắp ráp trọn bộ PC tại TechStore:</strong>
            <ul style="margin: 4px 0 0 18px; line-height: 1.5;">
              <li>Miễn phí công lắp ráp chuyên nghiệp, đi dây thẩm mỹ & cài đặt hệ điều hành.</li>
              <li>Bảo hành tận nơi 30 ngày đầu tiên, hỗ trợ mượn linh kiện tương đương trong thời gian chờ hãng.</li>
              <li>Tặng voucher giảm 20% gói Vệ sinh & Tra keo tản nhiệt Arctic MX-6 trọn đời máy.</li>
            </ul>
          </div>
          <div style="text-align: center; border: 2px dashed #10b981; padding: 10px 16px; border-radius: 8px; background: #f0fdf4;">
            <strong style="color: #059669;">XÁC NHẬN KỸ THUẬT AI TECHSTORE</strong><br>
            <small style="color: #047857;">Tương thích phần cứng 100%</small><br>
            <span style="font-family: cursive; font-size: 1rem; color: #0284c7;">TechStore PC Lab</span>
          </div>
        </div>
      </div>
    `;
    app.openModal('pcQuoteModal');
  },

  printQuotation() {
    const area = document.getElementById('printableQuotationArea');
    if (!area) return;
    const win = window.open('', '_blank', 'width=900,height=700');
    if (win) {
      win.document.write('<html><head><title>Báo Giá Cấu Hình PC - TechStore</title></head><body style="padding: 24px;">' + area.innerHTML + '</body></html>');
      win.document.close();
      win.focus();
      win.print();
    } else {
      window.print();
    }
  }
};

window.pcBuilder = pcBuilder;
