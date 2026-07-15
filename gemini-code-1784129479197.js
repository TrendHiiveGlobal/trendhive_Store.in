// Append new routes mapping
routes['checkout'] = renderCheckout;
routes['account'] = renderAccount;
routes['order-success'] = renderOrderSuccess;

// Extend AppState with security states and profile configurations
AppState.user = {
  isLoggedIn: false,
  email: '',
  addresses: [
    { id: 101, name: "Home Profile", street: "45, Barakhamba Rd, Connaught Place", city: "New Delhi", state: "Delhi", pin: "110001" }
  ],
  orders: [
    { id: 'ORD-9821-TH', date: '2026-07-10', items: 'Ergonomic Premium Desk Organizer x1', total: 1533, status: 'Shipped' }
  ]
};

// Selected active checkout checkout method
let selectedPaymentMethod = 'UPI';

// ==========================================
// 1. DYNAMIC CHECKOUT FLOW SYSTEM
// ==========================================
function renderCheckout() {
  const viewport = document.getElementById('app-viewport');
  
  if (AppState.cart.length === 0) {
    viewport.innerHTML = `<p style="padding:4rem; text-align:center;">No items to checkout. Visit our <a href="#shop">Catalog</a>.</p>`;
    return;
  }

  // Calculate calculations
  const subtotal = AppState.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const gst = subtotal * 0.18;
  const delivery = 0; // Free Standard delivery
  const finalTotal = subtotal + gst;

  viewport.innerHTML = `
    <h2>Secure Gateway Checkout</h2>
    <div class="checkout-grid">
      <!-- Checkout Columns Form -->
      <div>
        <form id="checkout-form" onsubmit="processTransaction(event)">
          
          <!-- Shipping Address -->
          <div class="step-card">
            <h3><span class="step-number">1</span> Shipping Address Details</h3>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
              <div class="form-group">
                <label>Contact Name</label>
                <input type="text" class="form-input" required value="Aditya Verma">
              </div>
              <div class="form-group">
                <label>Mobile Number</label>
                <input type="tel" class="form-input" required value="+91 98100 23456" pattern="^[6-9]\\d{9}$" placeholder="98100XXXXX">
              </div>
            </div>
            <div class="form-group">
              <label>Street Address</label>
              <input type="text" class="form-input" required value="Flat 402, Signature Residency, Phase 2">
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1rem;">
              <div class="form-group">
                <label>City</label>
                <input type="text" class="form-input" required value="New Delhi">
              </div>
              <div class="form-group">
                <label>State</label>
                <input type="text" class="form-input" required value="Delhi">
              </div>
              <div class="form-group">
                <label>6-Digit PIN Code</label>
                <input type="text" class="form-input" id="checkout-pin" required value="110001" maxlength="6" pattern="\\d{6}">
              </div>
            </div>
          </div>

          <!-- Payment Options Sandbox -->
          <div class="step-card">
            <h3><span class="step-number">2</span> Local Secure Payment Methods</h3>
            <p style="font-size:0.85rem; color: var(--text-muted); margin-bottom: 1rem;">Select one of India's fast, integrated electronic checkout gates:</p>
            
            <div class="payment-methods-grid">
              <div class="payment-method-tile selected" id="tile-UPI" onclick="selectPayment('UPI')">
                <span class="icon">📱</span>
                <strong>BHIM UPI</strong>
              </div>
              <div class="payment-method-tile" id="tile-Razorpay" onclick="selectPayment('Razorpay')">
                <span class="icon">💳</span>
                <strong>Razorpay</strong>
              </div>
              <div class="payment-method-tile" id="tile-Paytm" onclick="selectPayment('Paytm')">
                <span class="icon">💰</span>
                <strong>Paytm Wallet</strong>
              </div>
              <div class="payment-method-tile" id="tile-COD" onclick="selectPayment('COD')">
                <span class="icon">📦</span>
                <strong>Cash/COD</strong>
              </div>
            </div>

            <!-- Contextual Details Box -->
            <div id="payment-sandbox-panel" style="padding: 1rem; border-radius: 8px; background-color: var(--background); border: 1px solid var(--border-color); font-size: 0.9rem;">
              <p>⚡ <strong>UPI Instant Node Payment:</strong> Generates a secure virtual payment link directly to your UPI app on payment submission.</p>
            </div>
          </div>

          <button type="submit" class="btn btn-primary" style="width: 100%; font-size: 1.1rem; padding: 15px; border-radius: 8px;">Pay and Secure Order (₹${finalTotal.toLocaleString('en-IN')})</button>
        </form>
      </div>

      <!-- Order Summary Card Sidebar -->
      <div class="order-summary-card">
        <h3>Items Preview</h3>
        <div style="display: flex; flex-direction: column; gap: 1rem; margin-bottom: 1.5rem;">
          ${AppState.cart.map(item => `
            <div style="display: flex; gap: 10px; justify-content: space-between; align-items: center;">
              <div style="flex: 1;">
                <h4 style="font-size: 0.9rem; font-weight: 500;">${item.title} x${item.quantity}</h4>
                <span style="font-size: 0.8rem; color: var(--text-muted);">Unit: ₹${item.price}</span>
              </div>
              <strong>₹${(item.price * item.quantity).toLocaleString('en-IN')}</strong>
            </div>
          `).join('')}
        </div>
        <hr style="border: none; border-top: 1px solid var(--border-color); margin-bottom: 1rem;">
        <div style="display: flex; flex-direction: column; gap: 8px;">
          <div style="display: flex; justify-content: space-between;">
            <span>Subtotal</span>
            <span>₹${subtotal.toLocaleString('en-IN')}</span>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span>GST (18%)</span>
            <span>₹${gst.toLocaleString('en-IN', {maximumFractionDigits:0})}</span>
          </div>
          <div style="display: flex; justify-content: space-between; font-weight: bold; font-size: 1.15rem; border-top: 1px solid var(--border-color); padding-top: 8px; margin-top: 8px;">
            <span>Payable Amount</span>
            <span>₹${finalTotal.toLocaleString('en-IN', {maximumFractionDigits:0})}</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

window.selectPayment = function(method) {
  selectedPaymentMethod = method;
  document.querySelectorAll('.payment-method-tile').forEach(t => t.classList.remove('selected'));
  document.getElementById(`tile-${method}`).classList.add('selected');

  const panel = document.getElementById('payment-sandbox-panel');
  if (method === 'UPI') {
    panel.innerHTML = `<p>⚡ <strong>UPI Instant Node Payment:</strong> Generates a secure virtual payment link directly to your UPI app on payment submission.</p>`;
  } else if (method === 'Razorpay') {
    panel.innerHTML = `<p>💳 <strong>Razorpay secure placeholder checkout:</strong> Triggers modern card processing, UPI, Netbanking, and Credit Card options safely.</p>`;
  } else if (method === 'Paytm') {
    panel.innerHTML = `<p>💰 <strong>Paytm Fast Wallet Gateway:</strong> Seamless wallet verification and processing directly to registered Indian numbers.</p>`;
  } else if (method === 'COD') {
    panel.innerHTML = `<p>📦 <strong>Cash On Delivery (COD):</strong> An extra safety verification OTP will be delivered to your contact number before order fulfillment.</p>`;
  }
};

// Simulated Payment Verification Transaction
window.processTransaction = function(event) {
  event.preventDefault();
  
  const subtotal = AppState.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const orderTotal = subtotal + (subtotal * 0.18);
  const generatedOrderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;

  // Save details to users account state
  const itemsText = AppState.cart.map(item => `${item.title} x${item.quantity}`).join(', ');
  AppState.user.orders.unshift({
    id: generatedOrderId,
    date: new Date().toISOString().slice(0, 10),
    items: itemsText,
    total: orderTotal,
    status: 'Confirmed'
  });

  // Empty cart post completion
  AppState.cart = [];
  updateCartCounter();
  renderCartDrawer();

  // Redirect instantly to order success landing node
  window.location.hash = `order-success?id=${generatedOrderId}&total=${Math.round(orderTotal)}`;
};


// ==========================================
// 2. ORDER SUCCESS & TRANSACTION LANDING
// ==========================================
function renderOrderSuccess() {
  const urlParams = new URLSearchParams(window.location.hash.split('?')[1]);
  const orderId = urlParams.get('id') || 'ORD-UNKNOWN';
  const orderAmt = urlParams.get('total') || '0';

  const viewport = document.getElementById('app-viewport');
  viewport.innerHTML = `
    <div style="text-align: center; max-width: 600px; margin: 4rem auto; background: var(--card-bg); border: 1px solid var(--border-color); border-radius: var(--radius); padding: 3rem;">
      <span style="font-size: 4rem;">🎉</span>
      <h2 style="margin-top: 1rem; color: var(--accent);">Order Securely Received!</h2>
      <p style="margin: 1rem 0; color: var(--text-muted);">Thank you for shopping with TrendHive Global Enterprises. Your payment transactions processed successfully.</p>
      
      <div style="background-color: var(--background); border: 1px solid var(--border-color); border-radius: 8px; padding: 1.25rem; margin: 1.5rem 0; text-align: left;">
        <p><strong>Order ID:</strong> ${orderId}</p>
        <p><strong>Payment Status:</strong> Successful via ${selectedPaymentMethod}</p>
        <p><strong>Amount Authorized:</strong> ₹${parseInt(orderAmt).toLocaleString('en-IN')}</p>
        <p><strong>Fulfillment Status:</strong> Processing at nearest Cloudflare Edge Distribution Center</p>
      </div>

      <div style="display: flex; gap: 1rem; justify-content: center;">
        <a href="#shop" class="btn btn-primary" style="border-radius: 8px;">Continue Shopping</a>
        <a href="#account" class="btn" style="border-radius: 8px; border: 1px solid var(--border-color); background: var(--background); color: var(--text-main);">View Orders</a>
      </div>
    </div>
  `;
}


// ==========================================
// 3. SECURE USER ACCOUNT DASHBOARD (MOCK AUTH)
// ==========================================
function renderAccount() {
  const viewport = document.getElementById('app-viewport');

  // Handle mock session authentication state
  if (!AppState.user.isLoggedIn) {
    viewport.innerHTML = `
      <div style="max-width: 400px; margin: 4rem auto; background: var(--card-bg); border: 1px solid var(--border-color); padding: 2rem; border-radius: var(--radius);">
        <h2 style="text-align:center; margin-bottom: 1.5rem;">Customer Login</h2>
        <form id="mock-login-form" onsubmit="handleMockAuth(event)">
          <div class="form-group">
            <label>Registered Email Address</label>
            <input type="email" id="login-email" class="form-input" required placeholder="aditya@example.com" value="aditya@example.com">
          </div>
          <div class="form-group">
            <label>Secure Password</label>
            <input type="password" class="form-input" required placeholder="••••••••" value="password123">
          </div>
          <button type="submit" class="btn btn-primary" style="width: 100%; border-radius: 8px; margin-top: 10px;">Login securely</button>
        </form>
        <p style="margin-top: 1rem; font-size: 0.85rem; text-align: center; color: var(--text-muted);">This secure environment operates via sandbox authentication mock.</p>
      </div>
    `;
    return;
  }

  // Active dashboard once authorized
  viewport.innerHTML = `
    <h2>Your TrendHive Account</h2>
    <div class="account-layout">
      <!-- Sidebar Navigation controls -->
      <aside class="account-sidebar-nav">
        <button class="account-nav-btn active" onclick="switchAccountTab('orders')">📦 Order History</button>
        <button class="account-nav-btn" onclick="switchAccountTab('addresses')">📍 Saved Addresses</button>
        <button class="account-nav-btn" onclick="logoutMockUser()">🚪 Logout Dashboard</button>
      </aside>

      <!-- Account Dashboard Canvas -->
      <div id="account-canvas"></div>
    </div>
  `;
  switchAccountTab('orders');
}

window.handleMockAuth = function(event) {
  event.preventDefault();
  const email = document.getElementById('login-email').value;
  AppState.user.isLoggedIn = true;
  AppState.user.email = email;
  renderAccount();
};

window.logoutMockUser = function() {
  AppState.user.isLoggedIn = false;
  renderAccount();
};

window.switchAccountTab = function(tabName) {
  document.querySelectorAll('.account-nav-btn').forEach(btn => btn.classList.remove('active'));
  const canvas = document.getElementById('account-canvas');

  if (tabName === 'orders') {
    canvas.innerHTML = `
      <h3>Purchase & Order History</h3>
      <div style="margin-top: 1rem;">
        ${AppState.user.orders.map(order => `
          <div class="order-history-row">
            <div style="display:flex; justify-content:space-between; flex-wrap:wrap; margin-bottom: 8px;">
              <strong>ID: ${order.id}</strong>
              <span style="font-size:0.85rem; color:var(--text-muted);">${order.date}</span>
            </div>
            <p style="font-size:0.95rem; margin-bottom: 8px;">${order.items}</p>
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <strong style="color:var(--primary);">₹${order.total.toLocaleString('en-IN')}</strong>
              <span style="background-color: #D1FAE5; color: #065F46; font-size: 0.8rem; font-weight:600; padding: 4px 10px; border-radius: 12px;">${order.status}</span>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  } else if (tabName === 'addresses') {
    canvas.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <h3>Your Saved Delivery Locations</h3>
        <button onclick="addNewAddressModal()" class="btn btn-primary" style="padding: 6px 12px; font-size:0.85rem; border-radius: 6px;">Add New</button>
      </div>
      <div style="margin-top: 1rem; display:grid; grid-template-columns: 1fr; gap:1rem;" id="address-history-grid">
        ${AppState.user.addresses.map(addr => `
          <div style="border: 1px solid var(--border-color); border-radius: var(--radius); padding: 1rem; background-color: var(--card-bg);">
            <strong>${addr.name}</strong>
            <p style="color: var(--text-muted); font-size:0.9rem; margin-top: 4px;">${addr.street}, ${addr.city}, ${addr.state} - ${addr.pin}</p>
          </div>
        `).join('')}
      </div>
    `;
  }
};

window.addNewAddressModal = function() {
  const customName = prompt("Enter tag name (e.g., Office, Parents):");
  const customStreet = prompt("Enter Street / Area Address:");
  const customCity = prompt("Enter City Name:");
  const customState = prompt("Enter State Name:");
  const customPin = prompt("Enter PIN Code:");
  
  if (customName && customStreet && customCity && customState && customPin) {
    AppState.user.addresses.push({
      id: Date.now(),
      name: customName,
      street: customStreet,
      city: customCity,
      state: customState,
      pin: customPin
    });
    switchAccountTab('addresses');
  }
};