// Expand router to check for query parameters (e.g. #product?id=1)
function initRouter() {
  const router = () => {
    const hashRoute = window.location.hash.slice(1) || 'home';
    
    if (hashRoute.startsWith('product?')) {
      const urlParams = new URLSearchParams(hashRoute.split('?')[1]);
      const productId = parseInt(urlParams.get('id'));
      renderProductDetails(productId);
      return;
    }

    const renderFn = routes[hashRoute] || renderHome;
    renderFn();
  };
  window.addEventListener('hashchange', router);
  router();
}

// Update routes table
routes['shop'] = renderShop;
routes['cart'] = renderCartPage;

// Active state values for filters
let filterState = {
  category: 'all',
  priceRange: 5000,
  sortBy: 'featured',
  searchQuery: ''
};

// ==========================================
// 1. DYNAMIC SHOP PAGE WITH SEARCH & FILTERS
// ==========================================
function renderShop() {
  const viewport = document.getElementById('app-viewport');
  viewport.innerHTML = `
    <div class="catalog-layout">
      <!-- Left sidebar filter panel -->
      <aside class="filter-sidebar">
        <h3>Catalog Filters</h3>
        <hr style="margin: 1rem 0; border: none; border-top: 1px solid var(--border-color);">
        
        <div class="filter-group">
          <h4>Product Category</h4>
          <select id="shop-category-filter" style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid var(--border-color); background: var(--background); color: var(--text-main);">
            <option value="all">All Categories</option>
            <option value="Office Stationery">Office Stationery</option>
            <option value="Mobile Accessories">Mobile Accessories</option>
            <option value="Home & Kitchen">Home & Kitchen</option>
            <option value="Electronics Accessories">Electronics Accessories</option>
          </select>
        </div>

        <div class="filter-group">
          <h4>Max Price (INR)</h4>
          <input type="range" id="price-slider" min="100" max="5000" step="100" value="${filterState.priceRange}" style="width: 100%;">
          <div class="price-range-values">
            <span>₹100</span>
            <strong id="price-slider-val">₹${filterState.priceRange}</strong>
          </div>
        </div>

        <div class="filter-group">
          <h4>Sort By</h4>
          <select id="sort-selector" style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid var(--border-color); background: var(--background); color: var(--text-main);">
            <option value="featured">Featured / Best Sellers</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </aside>

      <!-- Right Catalog display grid -->
      <div>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 10px;">
          <h2>All Collection Products</h2>
          <span id="product-results-count" style="color: var(--text-muted); font-size: 0.9rem;">Showing 0 products</span>
        </div>
        <div class="grid-container" id="shop-products-grid"></div>
      </div>
    </div>
  `;

  // Bind input element listeners
  document.getElementById('shop-category-filter').value = filterState.category;
  document.getElementById('sort-selector').value = filterState.sortBy;

  document.getElementById('shop-category-filter').addEventListener('change', (e) => {
    filterState.category = e.target.value;
    applyFilters();
  });

  document.getElementById('price-slider').addEventListener('input', (e) => {
    filterState.priceRange = parseInt(e.target.value);
    document.getElementById('price-slider-val').innerText = `₹${filterState.priceRange}`;
    applyFilters();
  });

  document.getElementById('sort-selector').addEventListener('change', (e) => {
    filterState.sortBy = e.target.value;
    applyFilters();
  });

  applyFilters();
}

// Filter Engine implementation
function applyFilters() {
  let results = [...AppState.products];

  // Category search filter
  if (filterState.category !== 'all') {
    results = results.filter(p => p.category === filterState.category);
  }

  // Price range constraint
  results = results.filter(p => p.price <= filterState.priceRange);

  // Sorting
  if (filterState.sortBy === 'price-low') {
    results.sort((a, b) => a.price - b.price);
  } else if (filterState.sortBy === 'price-high') {
    results.sort((a, b) => b.price - a.price);
  } else if (filterState.sortBy === 'rating') {
    results.sort((a, b) => b.rating - a.rating);
  }

  // Bind to catalog UI container
  const container = document.getElementById('shop-products-grid');
  document.getElementById('product-results-count').innerText = `Showing ${results.length} products`;
  
  if (results.length === 0) {
    container.innerHTML = `<p style="padding: 3rem; text-align: center; color: var(--text-muted); grid-column: 1/-1;">No products found matches your active filters.</p>`;
    return;
  }

  container.innerHTML = results.map(p => `
    <div class="product-card" onclick="if(!event.target.closest('button')) window.location.hash = 'product?id=${p.id}'" style="cursor: pointer;">
      <div class="card-badge">Save ${Math.round((1 - (p.price / p.originalPrice)) * 100)}%</div>
      <img class="product-img" src="${p.img}" alt="${p.title}" loading="lazy">
      <div style="padding: 1.25rem;">
        <span style="font-size: 0.8rem; color: var(--text-muted); text-transform: uppercase;">${p.category}</span>
        <h3 style="font-size: 1rem; margin: 0.5rem 0; text-overflow: ellipsis; overflow: hidden; white-space: nowrap;">${p.title}</h3>
        <p style="font-weight: bold; color: var(--primary);">₹${p.price.toLocaleString('en-IN')} <span style="text-decoration: line-through; color: var(--text-muted); font-weight: normal; font-size: 0.9rem;">₹${p.originalPrice}</span></p>
        <button onclick="addToCart(${p.id})" class="btn btn-primary" style="width: 100%; margin-top: 1rem; border-radius: 8px; padding: 10px;">Add to Cart</button>
      </div>
    </div>
  `).join('');
}


// ==========================================
// 2. DYNAMIC PRODUCT DETAILS PAGE
// ==========================================
function renderProductDetails(id) {
  const product = AppState.products.find(p => p.id === id);
  const viewport = document.getElementById('app-viewport');

  if (!product) {
    viewport.innerHTML = `<p style="padding: 4rem; text-align: center;">Product not found in our catalog.</p>`;
    return;
  }

  // Setup mock image galleries
  const images = [
    product.img,
    'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=400&q=80',
    'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?auto=format&fit=crop&w=400&q=80',
    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=400&q=80'
  ];

  viewport.innerHTML = `
    <div class="product-details-container">
      <!-- Multi-image gallery with hover-zoom hook -->
      <div class="gallery-container">
        <div class="main-img-wrap">
          <img id="main-detail-img" src="${images[0]}" alt="${product.title}">
        </div>
        <div class="thumb-grid">
          ${images.map((img, idx) => `
            <img class="thumb-img ${idx === 0 ? 'active' : ''}" src="${img}" onclick="switchActiveDetailImage(this, '${img}')" alt="Thumbnail">
          `).join('')}
        </div>
      </div>

      <!-- Details & Actions Panel -->
      <div class="details-panel">
        <span style="color: var(--primary); text-transform: uppercase; font-weight: 600; font-size: 0.9rem;">${product.category}</span>
        <h1 style="font-size: 2rem; margin: 0;">${product.title}</h1>
        
        <div class="rating-badge">★ ${product.rating} <span style="font-weight: normal; color: var(--text-muted);">| 12 Reviews</span></div>
        
        <hr style="border: none; border-top: 1px solid var(--border-color);">
        
        <div style="font-size: 1.8rem; font-weight: 700; color: var(--primary);">
          ₹${product.price.toLocaleString('en-IN')} 
          <span style="text-decoration: line-through; color: var(--text-muted); font-size: 1.1rem; font-weight: normal; margin-left: 10px;">₹${product.originalPrice}</span>
        </div>
        
        <p style="color: var(--text-muted); line-height: 1.6;">
          Highly reliable, high-performance product built and crafted to match modern quality standards. Durable, lightweight and styled with trend-driven aesthetics.
        </p>

        <div style="margin: 1rem 0;">
          <strong style="display: block; margin-bottom: 0.5rem;">Select Quantity:</strong>
          <div style="display: flex; gap: 5px; align-items: center; border: 1px solid var(--border-color); border-radius: 8px; width: fit-content; padding: 4px;">
            <button onclick="adjustDetailQty(-1)" style="padding: 6px 14px; border: none; background: transparent; cursor: pointer; font-weight: bold;">-</button>
            <span id="detail-qty-counter" style="min-width: 30px; text-align: center; font-weight: 600;">1</span>
            <button onclick="adjustDetailQty(1)" style="padding: 6px 14px; border: none; background: transparent; cursor: pointer; font-weight: bold;">+</button>
          </div>
        </div>

        <div style="display: flex; gap: 1rem;">
          <button onclick="addDetailToCart(${product.id})" class="btn btn-primary" style="flex: 1; border-radius: 8px;">Add to Shopping Cart</button>
        </div>

        <!-- Pincode Estimator Section -->
        <div class="pin-checker">
          <strong>🚚 Live Estimated Delivery Check</strong>
          <div style="display: flex; gap: 10px; margin-top: 8px;">
            <input type="text" id="pincode-input" placeholder="Enter 6-Digit PIN Code (e.g. 110001)" maxlength="6" style="flex: 1; padding: 8px; border: 1px solid var(--border-color); border-radius: 8px; background: var(--background); color: var(--text-main);">
            <button onclick="checkPincodeDelivery()" class="btn btn-primary" style="padding: 8px 16px; font-size: 0.9rem; border-radius: 8px;">Check</button>
          </div>
          <p id="pincode-status-msg" style="margin-top: 8px; font-size: 0.85rem; font-weight: 500;"></p>
        </div>
      </div>
    </div>
  `;
}

// Switch active thumbnail trigger
window.switchActiveDetailImage = function(el, src) {
  document.getElementById('main-detail-img').src = src;
  document.querySelectorAll('.thumb-img').forEach(thumb => thumb.classList.remove('active'));
  el.classList.add('active');
};

// Detail quantity selection state tracker
let activeDetailQtySelected = 1;
window.adjustDetailQty = function(delta) {
  activeDetailQtySelected += delta;
  if (activeDetailQtySelected < 1) activeDetailQtySelected = 1;
  document.getElementById('detail-qty-counter').innerText = activeDetailQtySelected;
};

window.addDetailToCart = function(productId) {
  const item = AppState.products.find(p => p.id === productId);
  if (!item) return;

  const inCart = AppState.cart.find(c => c.id === productId);
  if (inCart) {
    inCart.quantity += activeDetailQtySelected;
  } else {
    AppState.cart.push({ ...item, quantity: activeDetailQtySelected });
  }
  updateCartCounter();
  renderCartDrawer();
  toggleCartDrawer(true);
};

// Pincode validation rules (Accepts any real 6-digit Indian Pin Code formats)
window.checkPincodeDelivery = function() {
  const pin = document.getElementById('pincode-input').value.trim();
  const statusMsg = document.getElementById('pincode-status-msg');
  
  if (/^\d{6}$/.test(pin)) {
    statusMsg.style.color = 'var(--accent)';
    statusMsg.innerText = '✓ Standard delivery available! Delivery expected within 2-4 business days.';
  } else {
    statusMsg.style.color = '#EF4444';
    statusMsg.innerText = '✗ Please enter a valid 6-digit PIN code (e.g., 110001).';
  }
};


// ==========================================
// 3. CART OVERVIEW PAGE WITH INVOICE SUMMARIES
// ==========================================
let appliedPromoDiscount = 0;

function renderCartPage() {
  const viewport = document.getElementById('app-viewport');
  
  if (AppState.cart.length === 0) {
    viewport.innerHTML = `
      <div style="text-align: center; padding: 5rem 1rem;">
        <h2>Your Shopping Cart is Empty</h2>
        <p style="color: var(--text-muted); margin: 1rem 0 2rem;">Explore TrendHive's premium selection to add items to your cart.</p>
        <a href="#shop" class="btn btn-primary">Start Shopping</a>
      </div>
    `;
    return;
  }

  viewport.innerHTML = `
    <h2>Your Shopping Cart</h2>
    <div class="cart-page-layout">
      <!-- Left: Cart items list -->
      <div class="cart-table-card">
        ${AppState.cart.map(item => `
          <div class="cart-row">
            <img src="${item.img}" style="width: 80px; height: 80px; border-radius: 8px; object-fit: cover;">
            <div>
              <h3 style="font-size: 1rem; margin-bottom: 4px;">${item.title}</h3>
              <p style="color: var(--text-muted); font-size: 0.85rem;">SKU: ${item.sku}</p>
              <div style="display: flex; gap: 5px; align-items: center; margin-top: 10px;">
                <button onclick="updateCartPageQty(${item.id}, -1)" style="padding: 4px 10px; border-radius: 4px; border: 1px solid var(--border-color); cursor: pointer; background: var(--background); color: var(--text-main);">-</button>
                <span style="font-weight: 600; min-width: 25px; text-align: center;">${item.quantity}</span>
                <button onclick="updateCartPageQty(${item.id}, 1)" style="padding: 4px 10px; border-radius: 4px; border: 1px solid var(--border-color); cursor: pointer; background: var(--background); color: var(--text-main);">+</button>
              </div>
            </div>
            <div style="text-align: right;">
              <strong style="color: var(--primary); display: block; font-size: 1.1rem;">₹${(item.price * item.quantity).toLocaleString('en-IN')}</strong>
              <button onclick="removeCartPageItem(${item.id})" style="background: none; border: none; color: #EF4444; margin-top: 10px; cursor: pointer; font-size: 0.85rem;">Remove</button>
            </div>
          </div>
        `).join('')}
      </div>

      <!-- Right: Summary cards -->
      <div class="order-summary-card">
        <h3 style="margin-bottom: 1.5rem;">Order Summary</h3>
        <div style="display: flex; flex-direction: column; gap: 1rem;">
          <div style="display: flex; justify-content: space-between;">
            <span style="color: var(--text-muted);">Cart Subtotal</span>
            <span id="cart-page-subtotal">₹0.00</span>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span style="color: var(--text-muted);">GST (18%)</span>
            <span id="cart-page-tax">₹0.00</span>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span style="color: var(--text-muted);">Promo Discount</span>
            <span id="cart-page-promo" style="color: var(--accent);">- ₹0.00</span>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span style="color: var(--text-muted);">Standard Delivery</span>
            <span style="color: var(--accent);">FREE</span>
          </div>
          <hr style="border: none; border-top: 1px solid var(--border-color);">
          <div style="display: flex; justify-content: space-between; font-size: 1.25rem; font-weight: 700;">
            <span>Total Payable</span>
            <span id="cart-page-total">₹0.00</span>
          </div>
        </div>

        <div style="margin-top: 1.5rem; display: flex; gap: 10px;">
          <input type="text" id="promo-code-input" placeholder="Promo Code (WELCOME10)" style="flex: 1; padding: 10px; border-radius: 8px; border: 1px solid var(--border-color); background: var(--background); color: var(--text-main);">
          <button onclick="applyPromoCoupon()" class="btn btn-primary" style="padding: 10px 16px; border-radius: 8px; font-size: 0.9rem;">Apply</button>
        </div>
        <p id="promo-feedback-msg" style="margin-top: 5px; font-size: 0.85rem; font-weight: 500;"></p>

        <button onclick="window.location.hash = 'checkout'" class="btn btn-primary" style="width: 100%; border-radius: 8px; margin-top: 1.5rem;">Proceed to Checkout</button>
      </div>
    </div>
  `;
  recalculateCartTotals();
}

window.updateCartPageQty = function(id, delta) {
  const item = AppState.cart.find(c => c.id === id);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) {
    AppState.cart = AppState.cart.filter(c => c.id !== id);
  }
  updateCartCounter();
  renderCartDrawer();
  renderCartPage();
};

window.removeCartPageItem = function(id) {
  AppState.cart = AppState.cart.filter(c => c.id !== id);
  updateCartCounter();
  renderCartDrawer();
  renderCartPage();
};

window.applyPromoCoupon = function() {
  const inputVal = document.getElementById('promo-code-input').value.trim().toUpperCase();
  const feedback = document.getElementById('promo-feedback-msg');
  
  if (AppState.coupons[inputVal] !== undefined) {
    appliedPromoDiscount = AppState.coupons[inputVal];
    feedback.style.color = 'var(--accent)';
    feedback.innerText = 'Coupon successfully applied!';
    recalculateCartTotals();
  } else {
    feedback.style.color = '#EF4444';
    feedback.innerText = 'Invalid discount code.';
  }
};

function recalculateCartTotals() {
  const subtotal = AppState.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const gst = subtotal * 0.18;
  const promoValue = typeof appliedPromoDiscount === 'number' && appliedPromoDiscount < 1 
                     ? subtotal * appliedPromoDiscount 
                     : appliedPromoDiscount;
  const finalTotal = (subtotal + gst) - promoValue;

  document.getElementById('cart-page-subtotal').innerText = `₹${subtotal.toLocaleString('en-IN')}`;
  document.getElementById('cart-page-tax').innerText = `₹${gst.toLocaleString('en-IN', {maximumFractionDigits: 0})}`;
  document.getElementById('cart-page-promo').innerText = `- ₹${promoValue.toLocaleString('en-IN')}`;
  document.getElementById('cart-page-total').innerText = `₹${finalTotal > 0 ? finalTotal.toLocaleString('en-IN', {maximumFractionDigits: 0}) : 0}`;
}