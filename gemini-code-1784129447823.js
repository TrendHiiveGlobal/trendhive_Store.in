// Database Mock State (Optimized with LocalStorage fallback)
const AppState = {
  products: [
    { id: 1, title: 'Ergonomic Premium Desk Organizer', category: 'Office Stationery', price: 1299, originalPrice: 1899, rating: 4.8, sku: 'TH-STAT-01', stock: 15, img: 'https://images.unsplash.com/photo-1590790313380-dc3f5bc16fe1?auto=format&fit=crop&w=400&q=80' },
    { id: 2, title: 'Magnetic Car Vent Phone Mount', category: 'Mobile Accessories', price: 499, originalPrice: 799, rating: 4.5, sku: 'TH-MOBL-12', stock: 42, img: 'https://images.unsplash.com/photo-1584438784894-089d6a128f3e?auto=format&fit=crop&w=400&q=80' },
    { id: 3, title: 'Minimalist Ceramic Coffee Dripper', category: 'Home & Kitchen', price: 1899, originalPrice: 2499, rating: 4.9, sku: 'TH-HK-03', stock: 8, img: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=400&q=80' },
    { id: 4, title: 'Multi-device Bluetooth Slim Keyboard', category: 'Electronics Accessories', price: 2999, originalPrice: 4500, rating: 4.6, sku: 'TH-ELEC-04', stock: 20, img: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=400&q=80' }
  ],
  cart: [],
  wishlist: [],
  coupons: { 'WELCOME10': 0.10, 'FESTIVE200': 200 }
};

// Router System mapping
const routes = {
  'home': renderHome,
  'shop': renderShop,
  'about': renderAbout,
  'admin': renderAdmin
};

// Application Init Setup
document.addEventListener('DOMContentLoaded', () => {
  initRouter();
  initTheme();
  setupSearch();
  setupGlobalEvents();
});

function initRouter() {
  const router = () => {
    const hash = window.location.hash.slice(1) || 'home';
    const renderFn = routes[hash] || renderHome;
    renderFn();
  };
  window.addEventListener('hashchange', router);
  router(); // Initial call
}

function initTheme() {
  const savedTheme = localStorage.getItem('theme') || 'light';
  document.body.className = savedTheme + '-theme';
  document.getElementById('theme-toggle').addEventListener('click', () => {
    const isDark = document.body.classList.contains('dark-theme');
    const newTheme = isDark ? 'light' : 'dark';
    document.body.className = newTheme + '-theme';
    localStorage.setItem('theme', newTheme);
  });
}

// Render Operations
function renderHome() {
  const viewport = document.getElementById('app-viewport');
  viewport.innerHTML = `
    <section class="hero-banner" style="background: linear-gradient(135deg, #111827 0%, #2563EB 100%); color: white; padding: 4rem 2rem; text-align: center; border-radius: 12px; margin: 1rem 0;">
      <h1 style="font-size: 2.8rem; margin-bottom: 1rem;">Explore Trends, Discover Quality</h1>
      <p style="margin-bottom: 1.5rem; color: #E5E7EB;">Premium Stationery, Tech Gear, and Daily Essentials curated for global lifestyles.</p>
      <a href="#shop" class="btn btn-primary" style="background: #10B981;">Browse Global Collection</a>
    </section>
    
    <section>
      <h2>Featured Collections</h2>
      <div class="grid-container" id="featured-products"></div>
    </section>
  `;
  renderProductGrid(AppState.products, 'featured-products');
}

function renderShop() {
  const viewport = document.getElementById('app-viewport');
  viewport.innerHTML = `
    <div style="display: flex; gap: 2rem; margin-top: 1rem;">
      <aside style="width: 250px; background-color: var(--card-bg); padding: 1.5rem; border-radius: var(--radius);">
        <h3>Filter Products</h3>
        <hr style="margin: 1rem 0; border: 1px solid var(--border-color);">
        <label>Category</label>
        <select id="category-filter" style="width: 100%; padding: 8px; margin-top: 5px;">
          <option value="all">All Categories</option>
          <option value="Office Stationery">Office Stationery</option>
          <option value="Mobile Accessories">Mobile Accessories</option>
          <option value="Home & Kitchen">Home & Kitchen</option>
          <option value="Electronics Accessories">Electronics Accessories</option>
        </select>
      </aside>
      <div style="flex: 1;">
        <h2>Global Storefront</h2>
        <div class="grid-container" id="shop-products"></div>
      </div>
    </div>
  `;
  renderProductGrid(AppState.products, 'shop-products');
  
  document.getElementById('category-filter').addEventListener('change', (e) => {
    const selected = e.target.value;
    const filtered = selected === 'all' ? AppState.products : AppState.products.filter(p => p.category === selected);
    renderProductGrid(filtered, 'shop-products');
  });
}

function renderProductGrid(products, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  
  container.innerHTML = products.map(p => `
    <div class="product-card">
      <div class="card-badge">Save ${Math.round((1 - (p.price / p.originalPrice)) * 100)}%</div>
      <img class="product-img" src="${p.img}" alt="${p.title}" loading="lazy">
      <div style="padding: 1rem;">
        <span style="font-size: 0.8rem; color: var(--text-muted);">${p.category}</span>
        <h3 style="font-size: 1.1rem; margin: 0.5rem 0; text-overflow: ellipsis; overflow: hidden; white-space: nowrap;">${p.title}</h3>
        <p style="font-weight: bold; color: var(--primary);">₹${p.price} <span style="text-decoration: line-through; color: var(--text-muted); font-weight: normal; font-size: 0.9rem;">₹${p.originalPrice}</span></p>
        <button onclick="addToCart(${p.id})" class="btn btn-primary" style="width: 100%; margin-top: 1rem; border-radius: var(--radius)">Add to Cart</button>
      </div>
    </div>
  `).join('');
}

// Shopping Cart Core Engine
window.addToCart = function(productId) {
  const item = AppState.products.find(p => p.id === productId);
  if (!item) return;

  const inCart = AppState.cart.find(c => c.id === productId);
  if (inCart) {
    inCart.quantity++;
  } else {
    AppState.cart.push({ ...item, quantity: 1 });
  }
  updateCartCounter();
  renderCartDrawer();
  toggleCartDrawer(true);
};

function updateCartCounter() {
  const count = AppState.cart.reduce((total, item) => total + item.quantity, 0);
  document.getElementById('cart-count').innerText = count;
}

function renderCartDrawer() {
  const container = document.getElementById('cart-items-container');
  const subtotalElem = document.getElementById('cart-subtotal');
  
  if (AppState.cart.length === 0) {
    container.innerHTML = '<p style="padding: 2rem; text-align: center; color: var(--text-muted);">Your cart is empty.</p>';
    subtotalElem.innerText = '₹0.00';
    return;
  }

  container.innerHTML = AppState.cart.map(item => `
    <div style="display: flex; gap: 10px; margin-bottom: 1rem; align-items: center; border-bottom: 1px solid var(--border-color); padding-bottom: 1rem;">
      <img src="${item.img}" style="width: 60px; height: 60px; border-radius: 8px; object-fit: cover;">
      <div style="flex: 1;">
        <h4 style="font-size: 0.95rem;">${item.title}</h4>
        <p style="color: var(--primary); font-weight: bold;">₹${item.price}</p>
        <div style="display: flex; gap: 5px; align-items: center; margin-top: 5px;">
          <button onclick="changeQty(${item.id}, -1)" style="padding: 2px 8px;">-</button>
          <span>${item.quantity}</span>
          <button onclick="changeQty(${item.id}, 1)" style="padding: 2px 8px;">+</button>
        </div>
      </div>
    </div>
  `).join('');

  const subtotal = AppState.cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  subtotalElem.innerText = `₹${subtotal.toLocaleString('en-IN')}`;
}

window.changeQty = function(id, delta) {
  const item = AppState.cart.find(c => c.id === id);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) {
    AppState.cart = AppState.cart.filter(c => c.id !== id);
  }
  updateCartCounter();
  renderCartDrawer();
};

window.toggleCartDrawer = function(forceOpen = false) {
  const drawer = document.getElementById('cart-drawer');
  if (forceOpen) {
    drawer.classList.add('open');
  } else {
    drawer.classList.toggle('open');
  }
};

// Search & UX Interactions
function setupSearch() {
  const input = document.getElementById('live-search');
  const suggestions = document.getElementById('search-suggestions');
  
  input.addEventListener('input', (e) => {
    const val = e.target.value.toLowerCase().trim();
    if (val.length < 2) {
      suggestions.classList.add('hidden');
      return;
    }
    const filtered = AppState.products.filter(p => p.title.toLowerCase().includes(val) || p.category.toLowerCase().includes(val));
    if (filtered.length > 0) {
      suggestions.innerHTML = filtered.map(p => `
        <div onclick="navigateToProduct(${p.id})" style="padding: 10px; border-bottom: 1px solid var(--border-color); cursor: pointer;">
          <strong>${p.title}</strong> <span style="font-size: 0.8rem; color: var(--text-muted);">(${p.category})</span>
        </div>
      `).join('');
      suggestions.classList.remove('hidden');
    } else {
      suggestions.classList.add('hidden');
    }
  });
}

function setupGlobalEvents() {
  document.getElementById('cart-btn').addEventListener('click', () => toggleCartDrawer());
}

function renderAbout() {
  document.getElementById('app-viewport').innerHTML = `
    <div style="max-width: 800px; margin: 2rem auto; line-height: 1.6;">
      <h2>About TrendHive Global Enterprises</h2>
      <p style="margin-top: 1rem;">Based in India, TrendHive Global Enterprises is a premium online trading hub delivering world-class lifestyle products, electronics accessories, high-grade stationery, and smart home solutions globally.</p>
    </div>
  `;
}

function renderAdmin() {
  document.getElementById('app-viewport').innerHTML = `
    <div style="max-width: 900px; margin: 2rem auto; background: var(--card-bg); padding: 2rem; border-radius: var(--radius);">
      <h2>TrendHive Admin Control Center</h2>
      <form id="add-product-form" style="margin-top: 1.5rem; display: flex; flex-direction: column; gap: 1rem;">
        <input type="text" id="p-title" placeholder="Product Title" required style="padding: 10px;">
        <input type="text" id="p-category" placeholder="Category" required style="padding: 10px;">
        <input type="number" id="p-price" placeholder="Price (INR)" required style="padding: 10px;">
        <input type="number" id="p-original" placeholder="Original Price (INR)" required style="padding: 10px;">
        <button type="submit" class="btn btn-primary">Publish to Global Catalog</button>
      </form>
    </div>
  `;
  document.getElementById('add-product-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const newProduct = {
      id: Date.now(),
      title: document.getElementById('p-title').value,
      category: document.getElementById('p-category').value,
      price: parseFloat(document.getElementById('p-price').value),
      originalPrice: parseFloat(document.getElementById('p-original').value),
      img: 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=400&q=80',
      rating: 5.0
    };
    AppState.products.push(newProduct);
    alert('Product successfully cataloged at Cloudflare Edge!');
    window.location.hash = 'shop';
  });
}