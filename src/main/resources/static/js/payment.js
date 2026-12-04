/**
 * TechStore - Payment Gateway Integration Module (VNPay & MoMo)
 * Sinh vien: Nguyen Lu Kham (MSSV: 1250080079) - DH Tai Nguyen & Moi Truong TP.HCM
 */

const payment = {
  currentOrder: null,

  async initiateCheckout() {
    if (app.cart.length === 0) {
      app.showToast('Giỏ hàng đang trống! Vui lòng chọn sản phẩm trước khi thanh toán.');
      return;
    }

    const shippingMethod = document.getElementById('checkoutShippingMethod').value;
    const city = document.getElementById('checkoutCity').value;
    const address = (document.getElementById('checkoutAddress').value || '').trim();
    const pickupWh = document.getElementById('checkoutPickupWarehouse').value;
    const paymentMethod = document.querySelector('input[name="paymentRadio"]:checked').value;
    const voucherCode = app.appliedVoucher ? app.appliedVoucher.code : null;

    if (shippingMethod === 'GIAO_TAN_NOI' && address.length < 5) {
      app.showToast('Vui lòng nhập đầy đủ địa chỉ nhận hàng (tối thiểu 5 ký tự)!', 'warning');
      document.getElementById('checkoutAddress')?.focus();
      return;
    }

    const orderPayload = {
      userId: app.currentUser?.id || 'USR-GUEST',
      customerName: app.currentUser?.fullName || 'Khách hàng TechStore',
      customerPhone: app.currentUser?.phone || '0909123456',
      customerEmail: app.currentUser?.email || 'khachhang@techstore.vn',
      shippingAddress: shippingMethod === 'NHAN_TAI_KHO' ? ('Nhận tại kho ' + pickupWh) : address,
      shippingCity: city,
      shippingMethod: shippingMethod,
      shippingFee: shippingMethod === 'NHAN_TAI_KHO' ? 0 : (app.selectedCarrierFee || 0),
      pickupWarehouseId: pickupWh,
      paymentMethod: paymentMethod,
      voucherCode: voucherCode,
      items: app.cart
    };

    app.showToast('Đang kiểm tra tồn kho & khởi tạo đơn hàng...', 'info');

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      });
      const order = await res.json();
      if (!res.ok || order.success === false || !order.orderCode) {
        app.showToast(order.message || 'Không thể khởi tạo đơn hàng! Vui lòng kiểm tra tồn kho hoặc mã giảm giá.', 'error');
        return;
      }
      this.currentOrder = order;

      if (paymentMethod === 'VNPAY') {
        this.handleVNPayCheckout(order);
      } else if (paymentMethod === 'MOMO') {
        this.handleMoMoCheckout(order);
      } else {
        // COD or Bank Transfer
        app.cart = [];
        app.appliedVoucher = null;
        const vInp = document.getElementById('checkoutVoucherInput');
        const vMsg = document.getElementById('voucherMessage');
        if (vInp) vInp.value = '';
        if (vMsg) vMsg.textContent = '';
        app.saveCartToStorage();
        app.renderCart();
        app.loadHomeProducts();
        this.showSuccessOrderModal(order);
      }
    } catch (e) {
      console.error('Checkout error:', e);
      app.showToast('Lỗi khởi tạo đơn hàng: ' + e.message);
    }
  },

  async handleVNPayCheckout(order) {
    try {
      const res = await fetch('/api/payment/vnpay-init', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: order.orderCode,
          paymentMethod: 'VNPAY',
          bankCode: 'VNPAYQR'
        })
      });
      const data = await res.json();

      const modalTitle = document.getElementById('paymentModalTitle');
      const modalBody = document.getElementById('paymentModalBody');

      modalTitle.innerHTML = `<img src="https://sandbox.vnpayment.vn/paymentv2/Images/brands/logo.svg" height="26" alt="VNPay" style="vertical-align: middle; margin-right: 8px;"> Cổng Thanh Toán Điện Tử VNPAY-QR`;

      modalBody.innerHTML = `
        <div style="background: #ffffff; color: #0f172a; padding: 18px; border-radius: 10px; margin-bottom: 16px; border: 1px solid #1e293b;">
          <div style="color: var(--text-muted); font-size: 0.82rem;">Đơn hàng: <strong style="color: #0f172a;">${order.orderCode}</strong></div>
          <div style="font-size: 1.6rem; font-weight: 800; color: #0284c7; margin: 8px 0;">${app.formatMoney(order.totalAmount)}</div>
          <div style="font-size: 0.75rem; color: #94a3b8;">Giao dịch mã: ${data.transactionRef}</div>
        </div>

        <div style="display: flex; flex-direction: column; align-items: center; gap: 12px; margin-bottom: 18px;">
          <div style="background: white; padding: 12px; border-radius: 10px; box-shadow: 0 4px 15px rgba(0,0,0,0.4);">
            <!-- QR Simulation SVG -->
            <svg width="180" height="180" viewBox="0 0 100 100" style="display: block;">
              <rect width="100" height="100" fill="white"/>
              <rect x="10" y="10" width="24" height="24" fill="#004a99"/>
              <rect x="14" y="14" width="16" height="16" fill="white"/>
              <rect x="18" y="18" width="8" height="8" fill="#004a99"/>
              <rect x="66" y="10" width="24" height="24" fill="#004a99"/>
              <rect x="70" y="14" width="16" height="16" fill="white"/>
              <rect x="74" y="18" width="8" height="8" fill="#004a99"/>
              <rect x="10" y="66" width="24" height="24" fill="#004a99"/>
              <rect x="14" y="70" width="16" height="16" fill="white"/>
              <rect x="18" y="74" width="8" height="8" fill="#004a99"/>
              <!-- Data cells -->
              <rect x="42" y="12" width="6" height="6" fill="#e11b22"/>
              <rect x="52" y="18" width="8" height="6" fill="#004a99"/>
              <rect x="44" y="32" width="12" height="6" fill="#004a99"/>
              <rect x="20" y="44" width="10" height="8" fill="#e11b22"/>
              <rect x="42" y="44" width="16" height="16" fill="#004a99"/>
              <rect x="68" y="44" width="8" height="10" fill="#004a99"/>
              <rect x="78" y="58" width="10" height="10" fill="#e11b22"/>
              <rect x="44" y="68" width="14" height="8" fill="#004a99"/>
              <rect x="64" y="74" width="8" height="12" fill="#004a99"/>
              <rect x="78" y="78" width="12" height="8" fill="#004a99"/>
            </svg>
          </div>
          <small style="color: var(--text-muted); font-size: 0.82rem;">Mở ứng dụng Mobile Banking của bạn để quét mã <strong style="color: var(--text-main);">VNPAY-QR</strong></small>
        </div>

        <div style="background: #f0f9ff; border: 1px dashed #0284c7; padding: 10px; border-radius: 8px; font-size: 0.78rem; color: #0369a1; margin-bottom: 15px;">
          <i class="fa-solid fa-shield-halved"></i> Xác thực chữ ký điện tử mật HMAC-SHA512 checksum an toàn chuẩn ngân hàng.
        </div>

        <button class="btn btn-primary" style="width: 100%;" onclick="payment.confirmSimulatedPayment('${order.orderCode}', 'VNPAY', '${data.transactionRef}')">
          <i class="fa-solid fa-check"></i> Xác Nhận Đã Quét Mã QR & Hoàn Tất Thanh Toán
        </button>
      `;

      app.openModal('paymentGatewayModal');
    } catch (e) {
      console.error(e);
    }
  },

  async handleMoMoCheckout(order) {
    try {
      const res = await fetch('/api/payment/momo-init', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: order.orderCode,
          paymentMethod: 'MOMO'
        })
      });
      const data = await res.json();

      const modalTitle = document.getElementById('paymentModalTitle');
      const modalBody = document.getElementById('paymentModalBody');

      modalTitle.innerHTML = `<span style="color: #d82d8b; font-weight: bold;"><i class="fa-solid fa-wallet"></i> Cổng Thanh Toán Ví Điện Tử MoMo</span>`;

      modalBody.innerHTML = `
        <div style="background: #fdf2f8; padding: 18px; border-radius: 10px; margin-bottom: 16px; border: 1px solid #fbcfe8;">
          <div style="color: #831843; font-size: 0.82rem;">Đơn hàng: <strong style="color: #0f172a;">${order.orderCode}</strong></div>
          <div style="font-size: 1.6rem; font-weight: 800; color: #be185d; margin: 8px 0;">${app.formatMoney(order.totalAmount)}</div>
          <div style="font-size: 0.75rem; color: #9d174d;">Giao dịch: ${data.transactionRef}</div>
        </div>

        <div style="display: flex; flex-direction: column; align-items: center; gap: 12px; margin-bottom: 18px;">
          <div style="background: white; padding: 12px; border-radius: 10px; box-shadow: 0 4px 15px rgba(216,45,139,0.3);">
            <svg width="180" height="180" viewBox="0 0 100 100" style="display: block;">
              <rect width="100" height="100" fill="white"/>
              <rect x="10" y="10" width="24" height="24" fill="#a50064"/>
              <rect x="14" y="14" width="16" height="16" fill="white"/>
              <rect x="18" y="18" width="8" height="8" fill="#a50064"/>
              <rect x="66" y="10" width="24" height="24" fill="#a50064"/>
              <rect x="70" y="14" width="16" height="16" fill="white"/>
              <rect x="74" y="18" width="8" height="8" fill="#a50064"/>
              <rect x="10" y="66" width="24" height="24" fill="#a50064"/>
              <rect x="14" y="70" width="16" height="16" fill="white"/>
              <rect x="18" y="74" width="8" height="8" fill="#a50064"/>
              <circle cx="50" cy="50" r="10" fill="#a50064"/>
              <rect x="42" y="16" width="16" height="6" fill="#a50064"/>
              <rect x="16" y="44" width="12" height="8" fill="#a50064"/>
              <rect x="72" y="44" width="12" height="8" fill="#a50064"/>
              <rect x="44" y="76" width="14" height="6" fill="#a50064"/>
            </svg>
          </div>
          <small style="color: var(--text-muted); font-size: 0.82rem;">Quét mã QR bằng ứng dụng <strong style="color: #be185d;">Ví MoMo</strong></small>
        </div>

        <button class="btn btn-primary" style="width: 100%; background: #d82d8b; border-color: #d82d8b;" onclick="payment.confirmSimulatedPayment('${order.orderCode}', 'MOMO', '${data.transactionRef}')">
          <i class="fa-solid fa-check"></i> Xác Nhận Thanh Toán MoMo Thành Công
        </button>
      `;

      app.openModal('paymentGatewayModal');
    } catch (e) {
      console.error(e);
    }
  },

  async confirmSimulatedPayment(orderCode, paymentMethod, txnRef) {
    try {
      const res = await fetch('/api/payment/callback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderCode: orderCode,
          paymentMethod: paymentMethod,
          transactionNo: txnRef,
          responseCode: '00'
        })
      });
      const data = await res.json();
      app.closeModal('paymentGatewayModal');

      // Clear cart & voucher & refresh stock cache
      app.cart = [];
      app.appliedVoucher = null;
      const vInp = document.getElementById('checkoutVoucherInput');
      const vMsg = document.getElementById('voucherMessage');
      if (vInp) vInp.value = '';
      if (vMsg) vMsg.textContent = '';
      app.saveCartToStorage();
      app.renderCart();
      app.loadHomeProducts();

      // Show order confirmation
      const ordRes = await fetch('/api/orders/' + orderCode);
      const updatedOrder = await ordRes.json();
      this.showSuccessOrderModal(updatedOrder);
    } catch (e) {
      console.error(e);
    }
  },

  showSuccessOrderModal(order) {
    const modalTitle = document.getElementById('paymentModalTitle');
    const modalBody = document.getElementById('paymentModalBody');

    modalTitle.innerHTML = `<span style="color: #10b981;"><i class="fa-solid fa-circle-check"></i> Đặt Hàng & Thanh Toán Thành Công!</span>`;

    modalBody.innerHTML = `
      <div style="padding: 10px 0;">
        <i class="fa-solid fa-boxes-packing" style="font-size: 3.5rem; color: #10b981; margin-bottom: 15px;"></i>
        <h3 style="color: #0f172a; margin-bottom: 6px;">Cảm ơn quý khách đã mua sắm tại TechStore!</h3>
        <p style="font-size: 0.88rem; color: var(--text-muted); margin-bottom: 20px;">
          Mã đơn hàng: <strong style="color: #38bdf8;">${order.orderCode}</strong>
        </p>

        <div style="background: var(--bg-input); padding: 15px; border-radius: 8px; text-align: left; font-size: 0.82rem; margin-bottom: 20px;">
          <div><strong>Người nhận:</strong> ${order.customerName} (${order.customerPhone})</div>
          <div style="margin-top: 4px;"><strong>Địa chỉ:</strong> ${order.shippingAddress}</div>
          <div style="margin-top: 4px;"><strong>Phương thức:</strong> ${order.shippingMethod === 'NHAN_TAI_KHO' ? 'Nhận trực tiếp tại ' + order.pickupWarehouseName : 'Giao hàng tận nơi toàn quốc'}</div>
          <div style="margin-top: 4px;"><strong>Trạng thái thanh toán:</strong> <span style="color: #10b981; font-weight: bold;">${order.paymentStatus === 'DA_THANH_TOAN' ? 'Đã Thanh Toán Online' : 'Chờ Thanh Toán COD'}</span></div>
          <div style="margin-top: 6px; border-top: 1px solid var(--border-color); padding-top: 6px;">
            <strong>Tổng số tiền:</strong> <span style="font-size: 1.1rem; color: #38bdf8; font-weight: bold;">${app.formatMoney(order.totalAmount)}</span>
          </div>
        </div>

        <div style="display: flex; gap: 8px; justify-content: center; margin-bottom: 15px; flex-wrap: wrap;">
          <button class="btn btn-outline btn-sm" onclick="app.viewInvoice('${order.orderCode}')">
            <i class="fa-solid fa-file-invoice"></i> Xem Hóa Đơn Điện Tử VAT
          </button>
          <button class="btn btn-outline btn-sm" onclick="app.trackOrder('${order.orderCode}')">
            <i class="fa-solid fa-truck-fast"></i> Tra Cứu Vận Đơn Bưu Cục
          </button>
        </div>

        <button class="btn btn-primary" onclick="app.closeModal('paymentGatewayModal'); app.navigate('home');">
          <i class="fa-solid fa-house"></i> Về Trang Chủ
        </button>
      </div>
    `;

    app.openModal('paymentGatewayModal');
  }
};

window.payment = payment;
