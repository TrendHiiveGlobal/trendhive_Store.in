// Register complete set of Phase 4 operational paths inside your Router config
routes['about'] = renderAbout;
routes['contact'] = renderContact;
routes['faq'] = renderFAQ;
routes['privacy'] = renderPrivacy;
routes['terms'] = renderTerms;
routes['shipping'] = renderShipping;
routes['returns'] = renderReturns;

// ==========================================
// 1. DYNAMIC ABOUT US SECTION
// ==========================================
function renderAbout() {
  const viewport = document.getElementById('app-viewport');
  viewport.innerHTML = `
    <div class="policy-page-container">
      <h1>About TrendHive</h1>
      <div class="policy-meta">Last Updated: July 2026 | Global Trade Operations Network</div>
      
      <p style="font-size: 1.15rem; font-weight: 500; color: var(--secondary);">
        TrendHive Global Enterprises is India's rapidly growing multi-category online trading platform. 
        We design, curate, and deliver high-performance daily gear directly to modern offices and households.
      </p>
      
      <h2>Our Shared Vision</h2>
      <p>
        Founded with the goal of streamlining complex supply chains, TrendHive acts as a centralized source for 
        essential everyday items. By using local manufacturing networks and distributing via Cloudflare CDN-optimized digital frontends, 
        we make purchasing premium accessories simple and reliable.
      </p>

      <h2>The Six Specialized Portfolio Lines</h2>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-top: 1.5rem;">
        <div style="padding: 1.25rem; background: var(--card-bg); border-radius: 8px; border: 1px solid var(--border-color);">
          <strong>📚 Premium Office Stationery</strong>
          <p style="font-size: 0.85rem; margin: 5px 0 0;">Highly functional, stylish organizational desk tools built to help you focus.</p>
        </div>
        <div style="padding: 1.25rem; background: var(--card-bg); border-radius: 8px; border: 1px solid var(--border-color);">
          <strong>🔌 Electronics Accessories</strong>
          <p style="font-size: 0.85rem; margin: 5px 0 0;">Durable connectors, adapters, and smart desk integrations designed for high efficiency.</p>
        </div>
        <div style="padding: 1.25rem; background: var(--card-bg); border-radius: 8px; border: 1px solid var(--border-color);">
          <strong>🍳 Smart Home & Kitchen</strong>
          <p style="font-size: 0.85rem; margin: 5px 0 0;">Ergonomically designed appliances and tools that enhance your daily routine.</p>
        </div>
        <div style="padding: 1.25rem; background: var(--card-bg); border-radius: 8px; border: 1px solid var(--border-color);">
          <strong>💼 Fashion Accessories</strong>
          <p style="font-size: 0.85rem; margin: 5px 0 0;">Modern minimalist gear designed to keep up with your daily commute and travel.</p>
        </div>
      </div>
    </div>
  `;
}

// ==========================================
// 2. INTERACTIVE CONTACT & SUPPORT PAGE
// ==========================================
function renderContact() {
  const viewport = document.getElementById('app-viewport');
  viewport.innerHTML = `
    <div class="policy-page-container" style="max-width: 1000px;">
      <h1>Get in Touch</h1>
      <div class="policy-meta">We are here to assist with catalog wholesale, custom orders, or shipping inquiries.</div>
      
      <div class="contact-grid">
        <!-- Direct Contact Details -->
        <div class="contact-info-card">
          <h2>Contact Information</h2>
          <p>Reach out through any of our support lines. Our operations team is available Monday through Saturday, from 9:00 AM to 6:00 PM (IST).</p>
          
          <div class="info-item">
            <span class="info-icon">📍</span>
            <div>
              <strong>Headquarters Location</strong>
              <p style="margin: 0; font-size: 0.9rem;">45, Barakhamba Road, Connaught Place, New Delhi, Delhi 110001, India</p>
            </div>
          </div>

          <div class="info-item">
            <span class="info-icon">📧</span>
            <div>
              <strong>Customer Support</strong>
              <p style="margin: 0; font-size: 0.9rem;">support@trendhiveglobal.com</p>
            </div>
          </div>

          <div class="info-item">
            <span class="info-icon">📞</span>
            <div>
              <strong>Direct Voice Line</strong>
              <p style="margin: 0; font-size: 0.9rem;">+91 11 4050 9000</p>
            </div>
          </div>
        </div>

        <!-- Interactive Contact Form -->
        <div class="contact-info-card" style="background-color: var(--background);">
          <h2>Send a Secure Message</h2>
          <form id="contact-form-handler" onsubmit="handleContactSubmission(event)" style="display: flex; flex-direction: column; gap: 1rem; margin-top: 1rem;">
            <div>
              <label style="font-size: 0.85rem; font-weight: 600;">Your Full Name</label>
              <input type="text" id="c-name" class="form-input" required placeholder="Aditya Verma">
            </div>
            <div>
              <label style="font-size: 0.85rem; font-weight: 600;">Email Address</label>
              <input type="email" id="c-email" class="form-input" required placeholder="aditya@example.com">
            </div>
            <div>
              <label style="font-size: 0.85rem; font-weight: 600;">Message Topic</label>
              <select id="c-subject" class="form-input">
                <option value="delivery">Delivery & Logistics Inquiry</option>
                <option value="wholesale">Corporate & Wholesale Orders</option>
                <option value="returns">Product Returns & Exchanges</option>
              </select>
            </div>
            <div>
              <label style="font-size: 0.85rem; font-weight: 600;">Message Body</label>
              <textarea id="c-msg" class="form-input" rows="4" required placeholder="Let us know how we can help..."></textarea>
            </div>
            <button type="submit" class="btn btn-primary" style="width: 100%; border-radius: 8px;">Send Secure Message</button>
          </form>
        </div>
      </div>
    </div>
  `;
}

window.handleContactSubmission = function(event) {
  event.preventDefault();
  const name = document.getElementById('c-name').value;
  alert(`Thank you, ${name}! Your inquiry has been securely routed to our customer experience team. We will reach out within 24 business hours.`);
  document.getElementById('contact-form-handler').reset();
};

// ==========================================
// 3. INTERACTIVE FAQ PAGE (ACCORDION SYSTEM)
// ==========================================
function renderFAQ() {
  const viewport = document.getElementById('app-viewport');
  
  const faqs = [
    { q: "How long will my TrendHive package take to arrive?", a: "Standard express delivery across India takes between 2 to 4 business days, depending on your pin code. Metro areas typically receive delivery within 48 hours." },
    { q: "Do you offer Cash on Delivery (COD) services?", a: "Yes! We support secure COD across most serviceable pin codes in India. You can choose COD on the payment checkout page." },
    { q: "How can I return an eligible product?", a: "We offer a hassle-free 7-day return window. You can initiate a return directly from your dashboard or by emailing support@trendhiveglobal.com." },
    { q: "Are payments made on TrendHive safe and secure?", a: "Absolutely. All electronic payments are processed through secure, encrypted integrations with payment partners like Razorpay and PhonePe. Your credentials are never stored on our servers." }
  ];

  viewport.innerHTML = `
    <div class="policy-page-container">
      <h1>Frequently Asked Questions</h1>
      <div class="policy-meta">Find quick answers about ordering, payments, and our delivery services.</div>
      
      <div class="faq-grid">
        ${faqs.map((faq, index) => `
          <div class="faq-item" id="faq-node-${index}">
            <button class="faq-question" onclick="toggleFaqAccordion(${index})">
              <span>${faq.q}</span>
              <span style="font-size: 1.2rem; color: var(--primary);">+</span>
            </button>
            <div class="faq-answer">
              <p style="margin: 0; padding-top: 10px;">${faq.a}</p>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

window.toggleFaqAccordion = function(index) {
  const targetNode = document.getElementById(`faq-node-${index}`);
  const isCurrentlyActive = targetNode.classList.contains('active');
  
  // Collapse all active FAQ nodes
  document.querySelectorAll('.faq-item').forEach(item => item.classList.remove('active'));
  
  if (!isCurrentlyActive) {
    targetNode.classList.add('active');
  }
};

// ==========================================
// 4. PRIVACY POLICY PAGE
// ==========================================
function renderPrivacy() {
  document.getElementById('app-viewport').innerHTML = `
    <div class="policy-page-container">
      <h1>Privacy Policy</h1>
      <div class="policy-meta">Effective Date: January 1, 2026</div>
      <p>
        At TrendHive Global Enterprises, we value the trust you place in us. This Privacy Policy describes how we collect, use, and share your personal information when you visit, make purchases, or use our services.
      </p>
      <h2>Information We Collect</h2>
      <p>
        We collect transaction details, shipping addresses, phone numbers, and email accounts to process and fulfill your orders securely.
      </p>
      <h2>Data Protection</h2>
      <p>
        We employ Secure Socket Layer (SSL/HTTPS) technology to encrypt information exchanged during transactions. Payment transactions are processed through encrypted pathways and are never saved on our local servers.
      </p>
    </div>
  `;
}

// ==========================================
// 5. TERMS & CONDITIONS PAGE
// ==========================================
function renderTerms() {
  document.getElementById('app-viewport').innerHTML = `
    <div class="policy-page-container">
      <h1>Terms & Conditions</h1>
      <div class="policy-meta">Effective Date: January 1, 2026</div>
      <p>
        Welcome to TrendHive Global Enterprises. By browsing, accessing, or shopping on this platform, you agree to comply with and be bound by the following Terms and Conditions of use.
      </p>
      <h2>Use of the Website</h2>
      <p>
        To make purchases on this site, you must be of legal age or using the site under the supervision of a parent or guardian. All products listed are subject to stock availability and pricing adjustments.
      </p>
      <h2>Limitation of Liability</h2>
      <p>
        TrendHive Global Enterprises shall not be liable for any indirect or consequential damages resulting from product use, shipping delays due to unexpected carrier events, or digital service interruptions.
      </p>
    </div>
  `;
}

// ==========================================
// 6. SHIPPING & FULFILLMENT POLICY PAGE
// ==========================================
function renderShipping() {
  document.getElementById('app-viewport').innerHTML = `
    <div class="policy-page-container">
      <h1>Shipping & Fulfillment Policy</h1>
      <div class="policy-meta">Coverage: Across India | Partner Logistics Networks</div>
      <p>
        We aim to process and ship your items as quickly and efficiently as possible.
      </p>
      <h2>Processing & Handling Times</h2>
      <p>
        All confirmed orders are packed and processed within 24 hours of receipt. Orders placed on Sundays or national holidays are dispatched on the following business day.
      </p>
      <h2>Estimated Shipping Durations</h2>
      <ul>
        <li><strong>Metros (Delhi, Mumbai, Bengaluru, Chennai):</strong> 1 to 2 business days.</li>
        <li><strong>Rest of India:</strong> 3 to 5 business days.</li>
      </ul>
    </div>
  `;
}

// ==========================================
// 7. RETURN & REFUND POLICY PAGE
// ==========================================
function renderReturns() {
  document.getElementById('app-viewport').innerHTML = `
    <div class="policy-page-container">
      <h1>Refund & Return Policy</h1>
      <div class="policy-meta">Last Updated: January 1, 2026 | Hassle-Free Returns</div>
      <p>
        Customer satisfaction is our priority. If you are not completely satisfied with your purchase, we are here to help.
      </p>
      <h2>Our 7-Day Window</h2>
      <p>
        We accept returns on eligible items within 7 days of delivery. To be eligible for a return, your item must be unused, in its original packaging, and in the same condition that you received it.
      </p>
      <h2>Refund Processing</h2>
      <p>
        Once your return is received and inspected, we will notify you regarding the approval or rejection of your refund. Approved refunds are processed directly back to your original payment method (or as bank transfers for COD orders) within 5 to 7 business days.
      </p>
    </div>
  `;
}