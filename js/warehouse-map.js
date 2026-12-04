/**
 * TechStore - Multi-Warehouse GIS Map & IoT Container Telematics Control Center
 * RBAC Restricted: ROLE_ADMIN, ROLE_WAREHOUSE_MANAGER, ROLE_LOGISTICS only
 * Realistic Vietnam Electronics Transit Thresholds: Temp > 45°C | Humidity > 80% | Shock > 3.5G
 */

const warehouseMap = {
  map: null,
  warehouseMarkers: {},
  containerMarkers: {},
  routesDrawn: false,
  warehousesData: [],
  containersData: [],
  selectedContainerCode: 'CONT-HN-HCM-01',
  selectedWarehouseCode: 'WH-HCM',
  autoStreamTimer: null,
  autoStreamActive: true,
  telemetryLogs: [],
  thresholds: {
    maxTempCelsius: 45.0,
    minTempCelsius: 5.0,
    maxHumidityPercent: 80.0,
    maxShockGForce: 3.5
  },

  getAuthHeaders(extra = {}) {
    if (window.app && typeof app.getAuthHeaders === 'function') {
      return app.getAuthHeaders(extra);
    }
    const role = (window.app && app.currentUser && app.currentUser.role) ? app.currentUser.role : 'ROLE_GUEST';
    return Object.assign({ 'X-User-Role': role }, extra);
  },

  isAuthorized() {
    return Boolean(window.app && typeof app.isIoTAuthorized === 'function' && app.isIoTAuthorized());
  },

  init() {
    const deniedEl = document.getElementById('iotAccessDeniedPanel');
    const contentEl = document.getElementById('iotAuthorizedContent');

    if (!this.isAuthorized()) {
      this.stopAutoStream();
      if (deniedEl) deniedEl.style.display = 'block';
      if (contentEl) contentEl.style.display = 'none';
      return;
    }

    if (deniedEl) deniedEl.style.display = 'none';
    if (contentEl) contentEl.style.display = 'block';

    const badge = document.getElementById('iotRoleClearanceBadge');
    if (badge && window.app && app.currentUser) {
      const labels = {
        ROLE_ADMIN: 'Quản Trị Viên (ADMIN)',
        ROLE_WAREHOUSE_MANAGER: 'Quản Lý Kho (WAREHOUSE)',
        ROLE_LOGISTICS: 'Điều Phối Logistics (IOT)'
      };
      badge.innerHTML = `<i class="fa-solid fa-user-lock"></i> Phiên cấp quyền: ${labels[app.currentUser.role] || app.currentUser.role}`;
    }

    this.initLeafletMap();
    this.populateTransferProducts();
    this.loadNetworkData();
    this.startAutoStream();
  },

  stopAutoStream() {
    if (this.autoStreamTimer) {
      clearInterval(this.autoStreamTimer);
      this.autoStreamTimer = null;
    }
  },

  initLeafletMap() {
    const mapEl = document.getElementById('warehouseMap');
    if (!mapEl) return;

    if (this.map) {
      setTimeout(() => this.map.invalidateSize(), 150);
      return;
    }

    this.map = L.map('warehouseMap', {
      center: [15.95, 107.20],
      zoom: 6,
      zoomControl: true
    });

    const osmStreetLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors | TechStore PostGIS Spatial Engine',
      maxZoom: 19
    });

    const esriStreetLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
      attribution: '&copy; Esri GIS & OpenStreetMap | TechStore Logistics',
      maxZoom: 19
    });

    const esriSatelliteLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      attribution: '&copy; Esri World Imagery Satellite GIS',
      maxZoom: 19
    });

    osmStreetLayer.addTo(this.map);

    const baseMaps = {
      '🗺️ Bản Đồ Giao Thông Quốc Gia (OSM)': osmStreetLayer,
      '🧭 Bản Đồ Hành Chính GIS (Esri)': esriStreetLayer,
      '🛰️ Bản Đồ Vệ Tinh Không Gian (Satellite)': esriSatelliteLayer
    };
    L.control.layers(baseMaps, null, { position: 'topright' }).addTo(this.map);

    setTimeout(() => this.map.invalidateSize(), 200);
  },

  resetMapView() {
    if (this.map) {
      this.map.flyTo([15.95, 107.20], 6, { duration: 1.0 });
    }
  },

  syncThresholdUI() {
    const t = this.thresholds;
    const elTemp = document.getElementById('iotMaxTempInput');
    const elHum = document.getElementById('iotMaxHumInput');
    const elShock = document.getElementById('iotMaxShockInput');
    if (elTemp && document.activeElement !== elTemp) elTemp.value = t.maxTempCelsius;
    if (elHum && document.activeElement !== elHum) elHum.value = t.maxHumidityPercent;
    if (elShock && document.activeElement !== elShock) elShock.value = t.maxShockGForce;

    const btnOverheat = document.getElementById('btnTestOverheat');
    const btnHum = document.getElementById('btnTestHumidity');
    const btnShock = document.getElementById('btnTestShock');
    if (btnOverheat) btnOverheat.innerHTML = `<i class="fa-solid fa-temperature-arrow-up"></i> Test Quá Nhiệt (&gt;${t.maxTempCelsius}°C)`;
    if (btnHum) btnHum.innerHTML = `<i class="fa-solid fa-droplet"></i> Test Độ Ẩm (&gt;${t.maxHumidityPercent}%)`;
    if (btnShock) btnShock.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> Test Va Đập (&gt;${t.maxShockGForce}G)`;
  },

  async saveAlertThresholds() {
    if (!this.isAuthorized()) return;
    const maxTemp = parseFloat(document.getElementById('iotMaxTempInput')?.value || '45');
    const maxHum = parseFloat(document.getElementById('iotMaxHumInput')?.value || '80');
    const maxShock = parseFloat(document.getElementById('iotMaxShockInput')?.value || '3.5');

    if (isNaN(maxTemp) || maxTemp < 25 || maxTemp > 70 || isNaN(maxHum) || maxHum < 50 || maxHum > 98 || isNaN(maxShock) || maxShock < 1.5 || maxShock > 10) {
      if (window.app) app.showToast('Hạn mức không hợp lệ! (Nhiệt: 25-70°C, Ẩm: 50-98%, Va đập: 1.5-10G)', 'error');
      return;
    }

    try {
      const res = await fetch('/api/iot/thresholds', {
        method: 'PUT',
        headers: this.getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ maxTempCelsius: maxTemp, maxHumidityPercent: maxHum, maxShockGForce: maxShock })
      });
      if (res.status === 403) {
        if (window.app) app.showToast('Bạn không có quyền thay đổi ngưỡng cảnh báo IoT!', 'error');
        return;
      }
      const data = await res.json();
      if (data.thresholds) {
        this.thresholds = Object.assign(this.thresholds, data.thresholds);
      }
      this.syncThresholdUI();
      if (window.app) app.showToast(`Đã lưu hạn mức cảnh báo: Nhiệt > ${maxTemp}°C | Ẩm > ${maxHum}% | Va đập > ${maxShock}G`, 'success');
      await this.loadNetworkData();
    } catch (e) {
      console.error('Error saving IoT thresholds:', e);
    }
  },

  populateTransferProducts() {
    const sel = document.getElementById('transferProductSelect');
    if (!sel) return;
    const products = (window.app && app.productsCache && app.productsCache.length > 0) ? app.productsCache : [];
    if (products.length === 0) {
      fetch('/api/products')
        .then(r => r.json())
        .then(list => {
          sel.innerHTML = list.slice(0, 35).map(p =>
            `<option value="${p.id}">[${p.code}] ${p.name} (Tổng tồn: ${p.totalStock})</option>`
          ).join('');
        })
        .catch(() => {});
      return;
    }
    sel.innerHTML = products.slice(0, 35).map(p =>
      `<option value="${p.id}">[${p.code}] ${p.name} (Tổng tồn: ${p.totalStock})</option>`
    ).join('');
  },

  async loadNetworkData() {
    if (!this.isAuthorized()) return;
    try {
      const res = await fetch('/api/iot/overview', { headers: this.getAuthHeaders() });
      if (res.status === 403) {
        this.init();
        return;
      }
      const data = await res.json();
      this.warehousesData = data.warehouses || [];
      this.containersData = data.containers || [];
      if (data.thresholds) {
        this.thresholds = Object.assign(this.thresholds, data.thresholds);
        this.syncThresholdUI();
      }

      const elWh = document.getElementById('kpiTotalWarehouses');
      const elCont = document.getElementById('kpiActiveContainers');
      const elAlert = document.getElementById('kpiTotalAlerts');
      const elOcc = document.getElementById('kpiOccupancyRate');

      if (elWh) elWh.textContent = data.totalWarehouses + ' Hubs Toàn Quốc';
      if (elCont) elCont.textContent = data.activeInTransit + ' Xe luân chuyển';
      if (elAlert) {
        elAlert.textContent = data.totalAlerts + ' Cảnh báo';
        elAlert.style.color = data.totalAlerts > 0 ? '#ef4444' : '#10b981';
      }

      if (elOcc && this.warehousesData.length > 0) {
        const totalCap = this.warehousesData.reduce((s, w) => s + w.capacityPallets, 0);
        const totalOcc = this.warehousesData.reduce((s, w) => s + w.occupiedPallets, 0);
        const avgRate = totalCap > 0 ? Math.round((totalOcc * 100) / totalCap) : 74;
        elOcc.textContent = `${avgRate}% (${totalOcc.toLocaleString('vi-VN')}/${totalCap.toLocaleString('vi-VN')} Pallets)`;
      }

      this.renderWarehouseHubCards(this.warehousesData);
      this.renderWarehouseMarkers(this.warehousesData);
      this.renderContainerMarkers(this.containersData);
      this.renderContainerList(this.containersData);
      if (!this.routesDrawn) {
        this.drawNationalRoutes();
        this.routesDrawn = true;
      }

      this.loadSelectedWarehouseInventory(this.selectedWarehouseCode);
      this.appendTelemetryLogSnapshot();
    } catch (e) {
      console.error('Error loading IoT overview:', e);
    }
  },

  renderWarehouseHubCards(warehouses) {
    const grid = document.getElementById('warehouseHubsGrid');
    if (!grid) return;

    grid.innerHTML = warehouses.map(wh => {
      const isSelected = this.selectedWarehouseCode === wh.code;
      const rate = wh.occupancyRate || Math.round((wh.occupiedPallets * 100) / wh.capacityPallets);
      const barColor = rate > 80 ? '#f59e0b' : '#10b981';
      return `
        <div onclick="warehouseMap.focusWarehouse('${wh.code}')" style="cursor: pointer; background: ${isSelected ? '#e0f2fe' : '#ffffff'}; border: 1px solid ${isSelected ? '#0284c7' : '#e2e8f0'}; border-radius: 10px; padding: 12px; transition: all 0.2s; box-shadow: 0 1px 3px rgba(0,0,0,0.04);">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
            <strong style="color: #0369a1; font-size: 0.84rem;"><i class="fa-solid fa-warehouse"></i> ${wh.code} • ${wh.province}</strong>
            <span class="role-badge-pill" style="background: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd; font-size: 0.68rem;">${wh.region}</span>
          </div>
          <div style="font-size: 0.78rem; color: #0f172a; font-weight: 600; margin-bottom: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${wh.name}</div>
          <div style="font-size: 0.72rem; color: var(--text-muted); margin-bottom: 6px;">QL: ${wh.managerName} • ${wh.activeContainersCount} xe trực chiến</div>
          <div style="background: #e2e8f0; height: 6px; border-radius: 99px; overflow: hidden; margin-bottom: 4px;">
            <div style="width: ${rate}%; height: 100%; background: ${barColor};"></div>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 0.7rem; color: #475569;">
            <span>Pallet: ${wh.occupiedPallets}/${wh.capacityPallets}</span>
            <strong style="color: ${barColor};">${rate}%</strong>
          </div>
        </div>
      `;
    }).join('');
  },

  renderWarehouseMarkers(warehouses) {
    if (!this.map) return;

    warehouses.forEach(wh => {
      const rate = wh.occupancyRate || Math.round((wh.occupiedPallets * 100) / wh.capacityPallets);
      const popupHtml = `
        <div style="font-family: sans-serif; color: #0f172a; min-width: 220px;">
          <h4 style="margin: 0 0 6px 0; color: #0284c7; font-size: 14px;"><i class="fa-solid fa-warehouse"></i> ${wh.name}</h4>
          <p style="margin: 0 0 4px 0; font-size: 12px;"><strong>Mã Hub GIS:</strong> ${wh.code} (${wh.latitude}°N, ${wh.longitude}°E)</p>
          <p style="margin: 0 0 4px 0; font-size: 12px;"><strong>Địa chỉ:</strong> ${wh.address}</p>
          <p style="margin: 0 0 4px 0; font-size: 12px;"><strong>Quản lý kho:</strong> ${wh.managerName} (${wh.hotline})</p>
          <p style="margin: 0; font-size: 12px;"><strong>Sức chứa Pallet:</strong> ${wh.occupiedPallets} / ${wh.capacityPallets} (${rate}%)</p>
        </div>
      `;

      if (this.warehouseMarkers[wh.code]) {
        this.warehouseMarkers[wh.code].setPopupContent(popupHtml);
      } else {
        const icon = L.divIcon({
          className: 'custom-warehouse-pin',
          html: `<div style="background: #0284c7; color: #ffffff; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 3px solid #ffffff; box-shadow: 0 2px 12px rgba(2, 132, 199, 0.75);"><i class="fa-solid fa-warehouse" style="font-size: 14px;"></i></div>`,
          iconSize: [36, 36],
          iconAnchor: [18, 18]
        });

        const marker = L.marker([wh.latitude, wh.longitude], { icon: icon }).addTo(this.map);
        marker.bindPopup(popupHtml);
        marker.on('click', () => {
          this.selectedWarehouseCode = wh.code;
          this.renderWarehouseHubCards(this.warehousesData);
          this.loadSelectedWarehouseInventory(wh.code);
        });
        this.warehouseMarkers[wh.code] = marker;
      }
    });
  },

  renderContainerMarkers(containers) {
    if (!this.map) return;
    const t = this.thresholds;

    containers.forEach(c => {
      const isAlert = c.alertTriggered;
      const color = isAlert ? '#ef4444' : '#059669';
      const icon = L.divIcon({
        className: 'custom-container-pin',
        html: `<div style="background: ${color}; color: #ffffff; width: 34px; height: 34px; border-radius: 8px; display: flex; align-items: center; justify-content: center; border: 2px solid white; box-shadow: 0 2px 12px ${color};"><i class="fa-solid fa-truck-fast" style="font-size: 14px;"></i></div>`,
        iconSize: [34, 34],
        iconAnchor: [17, 17]
      });

      const manifestText = c.cargoManifest || c.cargoDescription || 'Linh kiện điện tử chính hãng TechStore';
      const popupHtml = `
        <div style="font-family: sans-serif; color: #0f172a; min-width: 235px;">
          <h4 style="margin: 0 0 4px 0; color: ${color}; font-size: 14px;"><i class="fa-solid fa-truck-fast"></i> ${c.code} (${c.progressPercent}%)</h4>
          <p style="margin: 0 0 4px 0; font-size: 12px;"><strong>Tài xế:</strong> ${c.driverName} • Biển số: <strong>${c.licensePlate}</strong></p>
          <p style="margin: 0 0 4px 0; font-size: 12px;"><strong>Lộ trình:</strong> ${c.routeName}</p>
          <p style="margin: 0 0 4px 0; font-size: 11px; color: #475569;"><strong>Kiện hàng:</strong> ${manifestText}</p>
          <hr style="margin: 6px 0; border: none; border-top: 1px solid #cbd5e1;">
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px; font-size: 11.5px;">
            <div>🌡️ Nhiệt độ: <strong style="color: ${c.temperatureCelsius > t.maxTempCelsius ? '#dc2626' : '#0284c7'};">${c.temperatureCelsius}°C</strong></div>
            <div>💧 Độ ẩm: <strong style="color: ${c.humidityPercent > t.maxHumidityPercent ? '#dc2626' : '#0284c7'};">${c.humidityPercent}%</strong></div>
            <div>📳 Rung chấn: <strong style="color: ${c.shockGForce > t.maxShockGForce ? '#dc2626' : '#059669'};">${c.shockGForce} G</strong></div>
            <div>🚀 Tốc độ: <strong>${Math.round(c.speedKmH)} km/h</strong></div>
          </div>
          ${isAlert ? `<div style="margin-top: 6px; padding: 4px 6px; background: #fee2e2; border-radius: 4px; color: #b91c1c; font-weight: bold; font-size: 11px;">⚠️ ${c.alertMessage}</div>` : `<div style="margin-top: 6px; color: #059669; font-weight: 600; font-size: 11px;">✓ Cảm biến an toàn (≤${t.maxTempCelsius}°C, ≤${t.maxHumidityPercent}%, ≤${t.maxShockGForce}G)</div>`}
        </div>
      `;

      if (this.containerMarkers[c.code]) {
        this.containerMarkers[c.code].setLatLng([c.currentLat, c.currentLng]);
        this.containerMarkers[c.code].setIcon(icon);
        this.containerMarkers[c.code].setPopupContent(popupHtml);
      } else {
        const marker = L.marker([c.currentLat, c.currentLng], { icon: icon }).addTo(this.map);
        marker.bindPopup(popupHtml);
        marker.on('click', () => {
          this.selectedContainerCode = c.code;
          this.renderContainerList(this.containersData);
        });
        this.containerMarkers[c.code] = marker;
      }
    });
  },

  drawNationalRoutes() {
    if (!this.map) return;

    const routeNorthSouth = [
      [21.0285, 105.8542], [20.4500, 105.9000], [19.8000, 105.7800],
      [18.6800, 105.6800], [17.4700, 106.6000], [16.4637, 107.5909],
      [16.0544, 108.2022], [15.1200, 108.8000], [13.7800, 109.2200],
      [12.2400, 109.1900], [11.5600, 108.9900], [10.9300, 108.1000],
      [10.9500, 106.8200], [10.8231, 106.6297]
    ];

    const routeHaiPhong = [
      [20.8449, 106.6881], [20.4333, 106.1667], [20.2506, 105.9745], [19.8000, 105.7800]
    ];

    const routeMekong = [
      [10.8231, 106.6297], [10.6500, 106.4800], [10.5359, 106.4137],
      [10.3600, 106.3600], [10.2537, 105.9722], [10.0452, 105.7469]
    ];

    L.polyline(routeNorthSouth, { color: '#0284c7', weight: 4, opacity: 0.85, dashArray: '10, 6' }).addTo(this.map);
    L.polyline(routeHaiPhong, { color: '#7c3aed', weight: 4, opacity: 0.85, dashArray: '8, 6' }).addTo(this.map);
    L.polyline(routeMekong, { color: '#059669', weight: 4, opacity: 0.9, dashArray: '8, 6' }).addTo(this.map);
  },

  renderContainerList(containers) {
    const listWrap = document.getElementById('containersListContainer');
    if (!listWrap) return;
    const t = this.thresholds;

    listWrap.innerHTML = containers.map(c => {
      const isSelected = this.selectedContainerCode === c.code;
      return `
        <div class="container-telemetry-card ${c.alertTriggered ? 'alert-active' : ''} ${isSelected ? 'selected' : ''}"
             style="border: 1px solid ${c.alertTriggered ? '#ef4444' : (isSelected ? '#0284c7' : '#e2e8f0')};"
             onclick="warehouseMap.focusContainer('${c.code}')">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <strong style="color: #0f172a; font-size: 0.88rem;"><i class="fa-solid fa-truck-moving text-primary"></i> ${c.code}</strong>
            <span class="role-badge-pill" style="background: ${c.alertTriggered ? '#ef4444' : '#10b981'}; color: #ffffff; font-size: 0.68rem;">
              ${c.alertTriggered ? 'CẢNH BÁO IoT' : 'AN TOÀN • ' + c.progressPercent + '%'}
            </span>
          </div>
          <div style="font-size: 0.76rem; color: var(--text-muted); margin: 3px 0;">
            ${c.routeName} • Xe: <strong>${c.licensePlate}</strong> (${c.driverName})
          </div>
          <div style="background: #e2e8f0; height: 5px; border-radius: 99px; overflow: hidden; margin-bottom: 6px;">
            <div style="width: ${c.progressPercent}%; height: 100%; background: ${c.alertTriggered ? '#ef4444' : '#0284c7'};"></div>
          </div>
          <div class="telemetry-sensors-grid">
            <div class="sensor-metric">
              <span>Nhiệt độ (≤${t.maxTempCelsius}°C):</span>
              <strong style="color: ${c.temperatureCelsius > t.maxTempCelsius ? '#ef4444' : '#0284c7'};">${c.temperatureCelsius}°C</strong>
            </div>
            <div class="sensor-metric">
              <span>Độ ẩm (≤${t.maxHumidityPercent}%):</span>
              <strong style="color: ${c.humidityPercent > t.maxHumidityPercent ? '#ef4444' : '#0284c7'};">${c.humidityPercent}%</strong>
            </div>
            <div class="sensor-metric">
              <span>Va đập (≤${t.maxShockGForce}G):</span>
              <strong style="color: ${c.shockGForce > t.maxShockGForce ? '#ef4444' : '#10b981'};">${c.shockGForce} G</strong>
            </div>
            <div class="sensor-metric">
              <span>Tốc độ:</span>
              <strong style="color: #0284c7;">${Math.round(c.speedKmH)} km/h</strong>
            </div>
          </div>
          ${c.alertTriggered ? `
            <div style="font-size: 0.74rem; color: #991b1b; background: #fee2e2; border: 1px solid #fecdd3; padding: 8px 10px; border-radius: 6px; margin-top: 6px;">
              ⚠️ ${c.alertMessage}
              <div style="margin-top: 6px; display: flex; justify-content: flex-end;">
                <button class="btn btn-outline btn-sm" style="font-size: 0.7rem; padding: 2px 8px; border-color: #ef4444; color: #b91c1c; background: #ffffff;" onclick="event.stopPropagation(); warehouseMap.resolveAlert('${c.code}')">
                  <i class="fa-solid fa-wrench"></i> Khắc phục từ xa
                </button>
              </div>
            </div>
          ` : ''}
        </div>
      `;
    }).join('');
  },

  focusWarehouse(whCode) {
    this.selectedWarehouseCode = whCode;
    const wh = this.warehousesData.find(w => w.code === whCode);
    if (wh && this.map) {
      this.map.flyTo([wh.latitude, wh.longitude], 11, { duration: 1.1 });
      if (this.warehouseMarkers[whCode]) {
        this.warehouseMarkers[whCode].openPopup();
      }
    }
    this.renderWarehouseHubCards(this.warehousesData);
    this.loadSelectedWarehouseInventory(whCode);
  },

  async loadSelectedWarehouseInventory(whCode) {
    if (!this.isAuthorized()) return;
    const box = document.getElementById('selectedWarehouseInventoryBox');
    const titleEl = document.getElementById('selectedWhTitleText');
    const wh = this.warehousesData.find(w => w.code === whCode);
    if (titleEl && wh) {
      titleEl.textContent = `Tồn Kho Thực Tế: ${wh.name} (${wh.code})`;
    }
    if (!box) return;

    try {
      const res = await fetch(`/api/warehouses/${whCode}/inventory`, { headers: this.getAuthHeaders() });
      if (res.status === 403) return;
      const items = await res.json();
      if (!items || items.length === 0) {
        box.innerHTML = `<div style="color: var(--text-muted); padding: 8px;">Chưa có dữ liệu tồn kho tại kho này.</div>`;
        return;
      }
      box.innerHTML = `
        <table style="width: 100%; border-collapse: collapse; font-size: 0.78rem;">
          <thead>
            <tr style="border-bottom: 1px solid var(--border-color); color: var(--text-muted); text-align: left;">
              <th style="padding: 5px 6px;">Mã SKU</th>
              <th style="padding: 5px 6px;">Tên Thiết Bị / Linh Kiện</th>
              <th style="padding: 5px 6px; text-align: right;">Tồn kho</th>
            </tr>
          </thead>
          <tbody>
            ${items.slice(0, 12).map(it => `
              <tr style="border-bottom: 1px solid var(--border-color);">
                <td style="padding: 5px 6px; color: #0284c7; font-weight: 600;">${it.code}</td>
                <td style="padding: 5px 6px; color: var(--text-main);">${it.name.length > 48 ? it.name.substring(0, 48) + '...' : it.name}</td>
                <td style="padding: 5px 6px; text-align: right; color: #059669; font-weight: 700;">${it.stock} chiếc</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    } catch (e) {
      console.error(e);
    }
  },

  focusContainer(code) {
    this.selectedContainerCode = code;
    const c = this.containersData.find(x => x.code === code);
    if (c && this.map) {
      this.map.flyTo([c.currentLat, c.currentLng], 9, { duration: 1.0 });
      if (this.containerMarkers[code]) {
        this.containerMarkers[code].openPopup();
      }
    }
    this.renderContainerList(this.containersData);
  },

  startAutoStream() {
    this.stopAutoStream();
    if (!this.isAuthorized()) return;
    this.autoStreamActive = true;
    this.updateAutoStreamButton();

    this.autoStreamTimer = setInterval(async () => {
      const viewEl = document.getElementById('view-warehouses');
      if (!this.autoStreamActive || !this.isAuthorized() || !viewEl || viewEl.style.display === 'none') return;
      for (let c of this.containersData) {
        try {
          await fetch(`/api/iot/containers/${c.code}/step`, { method: 'POST', headers: this.getAuthHeaders() });
        } catch (e) {}
      }
      await this.loadNetworkData();
    }, 3500);
  },

  toggleAutoStream() {
    this.autoStreamActive = !this.autoStreamActive;
    this.updateAutoStreamButton();
    if (window.app) {
      app.showToast(this.autoStreamActive
        ? 'Đã BẬT luồng phát sóng định vị GPS & Cảm biến IoT tự động (3.5 giây/lần).'
        : 'Đã TẠM DỪNG luồng cập nhật GPS tự động.');
    }
  },

  updateAutoStreamButton() {
    const btn = document.getElementById('btnToggleLiveStream');
    if (!btn) return;
    if (this.autoStreamActive) {
      btn.className = 'btn btn-primary btn-sm';
      btn.innerHTML = '<i class="fa-solid fa-satellite-dish"></i> Trạm Thu Phát GPS & IoT: TRỰC TUYẾN';
    } else {
      btn.className = 'btn btn-outline btn-sm';
      btn.innerHTML = '<i class="fa-solid fa-pause"></i> Trạm Thu Phát GPS & IoT: TẠM DỪNG';
    }
  },

  appendTelemetryLogSnapshot() {
    const logEl = document.getElementById('iotLiveTerminalLog');
    if (!logEl || this.containersData.length === 0) return;

    const now = new Date().toLocaleTimeString('vi-VN');
    const c = this.containersData.find(x => x.code === this.selectedContainerCode) || this.containersData[0];
    const t = this.thresholds;
    const line = `[${now}] [RBAC:${app.currentUser?.role}] ${c.code} -> GPS(${c.currentLat.toFixed(4)}, ${c.currentLng.toFixed(4)}) | Temp: ${c.temperatureCelsius}/${t.maxTempCelsius}°C | Hum: ${c.humidityPercent}/${t.maxHumidityPercent}% | Shock: ${c.shockGForce}/${t.maxShockGForce}G`;
    this.telemetryLogs.unshift(line);
    if (this.telemetryLogs.length > 15) this.telemetryLogs.pop();

    logEl.innerHTML = this.telemetryLogs.map(l => `<div>${l}</div>`).join('');
  },

  async stepAllContainers() {
    if (!this.isAuthorized()) return;
    if (window.app) app.showToast('Đang cập nhật bước di chuyển định vị GPS của 4 xe container...');
    for (let c of this.containersData) {
      try {
        await fetch(`/api/iot/containers/${c.code}/step`, { method: 'POST', headers: this.getAuthHeaders() });
      } catch (e) {}
    }
    await this.loadNetworkData();
  },

  async triggerAlertDemo(type) {
    if (!this.isAuthorized()) return;
    const targetCode = this.selectedContainerCode || 'CONT-HN-HCM-01';
    if (window.app) app.showToast(`Kích hoạt kiểm định cảnh báo cảm biến IoT (${type}) trên xe ${targetCode}...`, 'warning');
    try {
      await fetch(`/api/iot/containers/${targetCode}/anomaly`, {
        method: 'POST',
        headers: this.getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ anomalyType: type })
      });
      await this.loadNetworkData();
      this.focusContainer(targetCode);
    } catch (e) {
      console.error(e);
    }
  },

  async resolveAlert(code) {
    if (!this.isAuthorized()) return;
    try {
      await fetch(`/api/iot/containers/${code}/anomaly`, {
        method: 'POST',
        headers: this.getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ anomalyType: 'RESOLVE' })
      });
      if (window.app) app.showToast(`Đã khắc phục sự cố và đưa cảm biến xe ${code} về trạng thái an toàn!`, 'success');
      await this.loadNetworkData();
    } catch (e) {
      console.error(e);
    }
  },

  async resolveAllAlerts() {
    if (!this.isAuthorized()) return;
    for (let c of this.containersData) {
      if (c.alertTriggered) {
        try {
          await fetch(`/api/iot/containers/${c.code}/anomaly`, {
            method: 'POST',
            headers: this.getAuthHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify({ anomalyType: 'RESOLVE' })
          });
        } catch (e) {}
      }
    }
    if (window.app) app.showToast('Đã khôi phục toàn bộ cảm biến IoT trên 4 xe container về trạng thái an toàn!', 'success');
    await this.loadNetworkData();
  },

  async submitStockTransfer() {
    if (!this.isAuthorized()) return;
    const productId = document.getElementById('transferProductSelect')?.value;
    const fromWarehouseCode = document.getElementById('transferFromWh')?.value;
    const toWarehouseCode = document.getElementById('transferToWh')?.value;
    const quantity = parseInt(document.getElementById('transferQty')?.value || '1', 10);

    if (!productId || !fromWarehouseCode || !toWarehouseCode) return;
    if (fromWarehouseCode === toWarehouseCode) {
      if (window.app) app.showToast('Kho xuất và Kho nhận phải khác nhau!', 'error');
      return;
    }

    try {
      const res = await fetch('/api/warehouses/transfer-stock', {
        method: 'POST',
        headers: this.getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ productId, fromWarehouseCode, toWarehouseCode, quantity })
      });
      if (res.status === 403) {
        if (window.app) app.showToast('Truy cập bị từ chối: Không đủ thẩm quyền điều chuyển kho!', 'error');
        return;
      }
      const data = await res.json();
      if (data.success) {
        if (window.app) app.showToast(`${data.message} (${quantity} sản phẩm: ${fromWarehouseCode} → ${toWarehouseCode})`, 'success');
        const logWrap = document.getElementById('transferHistoryLogs');
        if (logWrap) {
          const now = new Date().toLocaleTimeString('vi-VN');
          const entry = document.createElement('div');
          entry.style.cssText = 'background: #ecfdf5; border: 1px solid #a7f3d0; padding: 6px 10px; border-radius: 6px; color: #065f46; font-weight: 500;';
          entry.innerHTML = `<i class="fa-solid fa-check-circle"></i> [${now}] Đã điều chuyển <strong>${quantity}</strong> x <strong>${productId}</strong> từ <strong>${fromWarehouseCode}</strong> sang <strong>${toWarehouseCode}</strong>`;
          logWrap.prepend(entry);
        }
        this.selectedWarehouseCode = toWarehouseCode;
        await this.loadNetworkData();
      } else {
        if (window.app) app.showToast(data.message || 'Không đủ tồn kho tại kho xuất!', 'error');
      }
    } catch (e) {
      console.error(e);
    }
  }
};

window.warehouseMap = warehouseMap;
