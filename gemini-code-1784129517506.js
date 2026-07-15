// Register path directly in your SPA Router Config: routes['admin'] = renderAdminPanel;

// Local session token state
let adminToken = sessionStorage.getItem('admin_session_token') || "";
const API_BASE_URL = "https://trendhive-api.your-subdomain.workers.dev"; // Point to deployed Cloudflare Worker

function renderAdminPanel() {
  const viewport = document.getElementById('app-viewport');

  // Guard: Render Login Screen if session is unauthenticated
  if (!adminToken) {
    viewport.innerHTML = `
      <div class="policy-page-container" style="max-width: 450px;">
        <div style="background: var(--card-bg); border: 1px solid var(--border-color); border-radius: var(--radius); padding: 2.5rem; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
          <div style="text-align: center; margin-bottom: 2rem;">
            <span style="font-size: 3rem;">🔐</span>
            <h1 style="font-size: 1.8rem; margin: 10px 0 5px;">Admin Terminal</h1>
            <p style="font-size: 0.9rem; color: var(--text-muted);">Enter credentials to access the system controller.</p>
          </div>
          
          <form onsubmit="handleAdminLogin(event)" style="display: flex; flex-direction: column; gap: 1.25rem;">
            <div>
              <label style="font-weight: 600; font-size: 0.85rem; display: block; margin-bottom: 0.5rem;">Secure Access Token</label>
              <input type="password" id="admin-key-input" class="form-input" required placeholder="••••••••••••••••" style="text-align: center; font-size: 1.1rem; letter-spacing: 2px;">
            </div>
            <button type="submit" class="btn btn-primary" style="width: 100%; border-radius: 8px; padding: 12px;">Verify Identity</button>
          </form>
        </div>
      </div>
    `;
    return;
  }

  // Render Consolidated Admin Command Center Dashboard
  viewport.innerHTML = `
    <div class="policy-page-container" style="max-width: 1200px;">
      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-color); padding-bottom: 1rem; margin-bottom: 2rem;">
        <div>
          <h1 style="margin: 0;">Admin Command Center</h1>
          <p style="margin: 0; font-size: 0.9rem; color: var(--text-muted);">Live System Status & Core Catalog Database Operations</p>
        </div>
        <button onclick="handleAdminLogout()" class="btn" style="background-color: #ef4444; color: white; border-radius: 6px; padding: 8px 16px;">Logout</button>
      </div>

      <!-- Real-Time Metrics Row -->
      <div id="admin-metrics-row" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1.5rem; margin-bottom: 2.5rem;">
        <div class="contact-info-card" style="padding: 1.5rem; text-align: center;">
          <h3 style="margin: 0 0 10px; font-size: 0.9rem; text-transform: uppercase; color: var(--text-muted);">Gross Revenue</h3>
          <p id="metric-revenue" style="font-size: 2rem; font-weight: 800; color: var(--primary); margin: 0;">₹0.00</p>
        </div>
        <div class="contact-info-card" style="padding: 1.5rem; text-align: center;">
          <h3 style="margin: 0 0 10px; font-size: 0.9rem; text-transform: uppercase; color: var(--text-muted);">Processed Orders</h3>
          <p id="metric-orders" style="font-size: 2rem; font-weight: 800; color: var(--secondary); margin: 0;">0</p>
        </div>
        <div class="contact-info-card" style="padding: 1.5rem; text-align: center;">
          <h3 style="margin: 0 0 10px; font-size: 0.9rem; text-transform: uppercase; color: var(--text-muted);">Active Items</h3>
          <p id="metric-products" style="font-size: 2rem; font-weight: 800; color: var(--secondary); margin: 0;">0</p>
        </div>
        <div class="contact-info-card" style="padding: 1.5rem; text-align: center;">
          <h3 style="margin: 0 0 10px; font-size: 0.9rem; text-transform: uppercase; color: #f59e0b; margin: 0;">Low Inventory</h3>
          <p id="metric-stock" style="font-size: 2rem; font-weight: 800; color: #f59e0b; margin: 0;">0</p>
        </div>
      </div>

      <!-- Two-Column Task Split -->
      <div style="display: grid; grid-template-columns: 1.2fr 1fr; gap: 2.5rem;">
        
        <!-- Column A: Add New Catalog Item -->
        <div>
          <h2 style="margin-top: 0;">Create New Catalog Entry</h2>
          <form id="add-product-form" onsubmit="handleProductCreation(event)" style="background: var(--card-bg); padding: 1.5rem; border: 1px solid var(--border-color); border-radius: var(--radius); display: flex; flex-direction: column; gap: 1rem;">
            <div>
              <label style="font-size: 0.85rem; font-weight: 600;">Product Title</label>
              <input type="text" id="p-title" class="form-input" required placeholder="e.g., Anodized Aluminum Ruler">
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
              <div>
                <label style="font-size: 0.85rem; font-weight: 600;">Price (INR)</label>
                <input type="number" id="p-price" class="form-input" required placeholder="e.g., 699">
              </div>
              <div>
                <label style="font-size: 0.85rem; font-weight: 600;">Stock Count</label>
                <input type="number" id="p-stock" class="form-input" required placeholder="e.g., 50">
              </div>
            </div>
            <div>
              <label style="font-size: 0.85rem; font-weight: 600;">Category</label>
              <select id="p-category" class="form-input">
                <option value="Stationery">Stationery Portfolio</option>
                <option value="Electronics">Electronics Accessories</option>
                <option value="Kitchen">Kitchen Appliances</option>
                <option value="Fashion">Fashion Goods</option>
              </select>
            </div>
            <div>
              <label style="font-size: 0.85rem; font-weight: 600;">Visual Asset URL</label>
              <input type="url" id="p-url" class="form-input" required placeholder="https://images.unsplash.com/photo-...">
            </div>
            <button type="submit" class="btn btn-primary" style="width: 100%; border-radius: 6px; padding: 10px;">Commit Entry to Database</button>
          </form>
        </div>

        <!-- Column B: View Orders Queue -->
        <div>
          <h2 style="margin-top: 0;">Customer Orders Queue</h2>
          <div id="admin-orders-container" style="display: flex; flex-direction: column; gap: 1rem; max-height: 450px; overflow-y: auto; padding-right: 5px;">
            <p style="color: var(--text-muted); font-size: 0.9rem;">Connecting to edge database engine...</p>
          </div>
        </div>
      </div>
    </div>
  `;

  // Fetch metrics and orders from backend Worker API
  refreshDashboardMetrics();
  refreshOrdersQueue();
}

// --------------------------------------------------------
// ACTIONS & DATA SYNC FUNCTIONS
// --------------------------------------------------------

window.handleAdminLogin = function(event) {
  event.preventDefault();
  const token = document.getElementById('admin-key-input').value;
  sessionStorage.setItem('admin_session_token', token);
  adminToken = token;
  renderAdminPanel();
};

window.handleAdminLogout = function() {
  sessionStorage.removeItem('admin_session_token');
  adminToken = "";
  renderAdminPanel();
};

async function refreshDashboardMetrics() {
  try {
    const res = await fetch(`${API_BASE_URL}/api/admin/dashboard`, {
      headers: { "X-Admin-Token": adminToken }
    });
    if (!res.ok) throw new Error("Unauthorized token.");
    
    const data = await res.json();
    document.getElementById('metric-revenue').innerText = `₹${data.totalRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
    document.getElementById('metric-orders').innerText = data.totalOrders;
    document.getElementById('metric-products').innerText = data.totalProducts;
    document.getElementById('metric-stock').innerText = data.lowStockAlerts;
  } catch (err) {
    console.error("Dashboard Sync Failed:", err);
  }
}

async function refreshOrdersQueue() {
  const container = document.getElementById('admin-orders-container');
  try {
    const res = await fetch(`${API_BASE_URL}/api/admin/orders`, {
      headers: { "X-Admin-Token": adminToken }
    });
    if (!res.ok) throw new Error("Verification failure.");
    
    const orders = await res.json();
    if (orders.length === 0) {
      container.innerHTML = `<p style="color: var(--text-muted);">No customer orders on file.</p>`;
      return;
    }

    container.innerHTML = orders.map(order => `
      <div style="background: var(--card-bg); border: 1px solid var(--border-color); padding: 1.25rem; border-radius: 8px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
          <strong style="color: var(--secondary);">Order #${order.id}</strong>
          <span style="font-size: 0.85rem; font-weight: bold; padding: 2px 8px; border-radius: 4px; background: rgba(37,99,235,0.1); color: var(--primary);">${order.order_status}</span>
        </div>
        <p style="font-size: 0.85rem; margin: 0 0 5px; color: var(--text-muted);"><strong>Customer:</strong> ${order.customer_name} (${order.customer_email})</p>
        <p style="font-size: 0.85rem; margin: 0 0 10px; color: var(--text-muted);"><strong>Destination:</strong> ${order.shipping_address}</p>
        <div style="display: flex; gap: 8px;">
          <button onclick="updateOrderStatus(${order.id}, 'Shipped')" class="btn" style="padding: 4px 8px; font-size: 0.75rem; border-radius: 4px;">Mark Shipped</button>
          <button onclick="updateOrderStatus(${order.id}, 'Delivered')" class="btn" style="padding: 4px 8px; font-size: 0.75rem; border-radius: 4px; background-color: #22c55e; color: white;">Mark Delivered</button>
        </div>
      </div>
    `).join('');
  } catch (err) {
    container.innerHTML = `<p style="color: #ef4444;">Error fetching live database records.</p>`;
  }
}

window.updateOrderStatus = async function(orderId, status) {
  try {
    const res = await fetch(`${API_BASE_URL}/api/admin/orders/status`, {
      method: "PUT",
      headers: { 
        "Content-Type": "application/json",
        "X-Admin-Token": adminToken 
      },
      body: JSON.stringify({ orderId, status })
    });
    if (res.ok) {
      refreshDashboardMetrics();
      refreshOrdersQueue();
    }
  } catch (err) {
    alert("Database update failed.");
  }
};

window.handleProductCreation = async function(event) {
  event.preventDefault();
  const title = document.getElementById('p-title').value;
  const price = parseFloat(document.getElementById('p-price').value);
  const stock_count = parseInt(document.getElementById('p-stock').value);
  const category = document.getElementById('p-category').value;
  const image_url = document.getElementById('p-url').value;

  try {
    const res = await fetch(`${API_BASE_URL}/api/admin/products`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Admin-Token": adminToken
      },
      body: JSON.stringify({ title, price, category, image_url, stock_count })
    });

    if (res.ok) {
      alert("Product entry successfully committed to Cloudflare D1.");
      document.getElementById('add-product-form').reset();
      refreshDashboardMetrics();
    } else {
      alert("Database failed to process new entry.");
    }
  } catch (err) {
    alert("Connection error occurred.");
  }
};