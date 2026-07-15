// Phase 5: Cloudflare Worker API Endpoint Gateway (worker.js)

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const method = request.method;

    // Enable CORS for frontend integration
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Admin-Token",
      "Content-Type": "application/json"
    };

    if (method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    try {
      // --------------------------------------------------------
      // PUBLIC ENDPOINTS (No Authentication Required)
      // --------------------------------------------------------
      
      // Fetch catalog items
      if (url.pathname === "/api/products" && method === "GET") {
        const { results } = await env.DB.prepare("SELECT * FROM products ORDER BY id DESC").all();
        return new Response(JSON.stringify(results), { headers: corsHeaders });
      }

      // Submit checkout order
      if (url.pathname === "/api/checkout" && method === "POST") {
        const body = await request.json();
        const { customer_name, customer_email, shipping_address, items, total_amount, payment_method } = body;

        if (!items || items.length === 0) {
          return new Response(JSON.stringify({ error: "Empty cart" }), { status: 400, headers: corsHeaders });
        }

        // 1. Write core order row
        const orderResult = await env.DB.prepare(
          "INSERT INTO orders (customer_name, customer_email, shipping_address, total_amount, payment_method) VALUES (?, ?, ?, ?, ?) RETURNING id"
        ).bind(customer_name, customer_email, shipping_address, total_amount, payment_method).first();

        const orderId = orderResult.id;

        // 2. Write individual line items & deduct physical inventory
        for (const item of items) {
          await env.DB.prepare(
            "INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)"
          ).bind(orderId, item.id, item.quantity, item.price).run();

          await env.DB.prepare(
            "UPDATE products SET stock_count = stock_count - ? WHERE id = ? AND stock_count >= ?"
          ).bind(item.quantity, item.id, item.quantity).run();
        }

        return new Response(JSON.stringify({ success: true, orderId }), { headers: corsHeaders });
      }

      // --------------------------------------------------------
      // ADMIN-ONLY PROTECTED PATHWAYS (Token Verification)
      // --------------------------------------------------------
      const adminToken = request.headers.get("X-Admin-Token");
      const secureToken = env.ADMIN_SECRET_TOKEN || "TrendHiveMasterKey2026";

      if (url.pathname.startsWith("/api/admin")) {
        if (adminToken !== secureToken) {
          return new Response(JSON.stringify({ error: "Unauthorized access denied." }), { status: 401, headers: corsHeaders });
        }
      }

      // GET: Admin panel metrics dashboard summary
      if (url.pathname === "/api/admin/dashboard" && method === "GET") {
        const productCount = await env.DB.prepare("SELECT COUNT(*) as count FROM products").first();
        const orderSummary = await env.DB.prepare("SELECT COUNT(*) as count, SUM(total_amount) as revenue FROM orders").first();
        const lowStock = await env.DB.prepare("SELECT COUNT(*) as count FROM products WHERE stock_count < 10").first();

        return new Response(JSON.stringify({
          totalProducts: productCount.count,
          totalOrders: orderSummary.count,
          totalRevenue: orderSummary.revenue || 0,
          lowStockAlerts: lowStock.count
        }), { headers: corsHeaders });
      }

      // GET: Retrieve all orders
      if (url.pathname === "/api/admin/orders" && method === "GET") {
        const { results } = await env.DB.prepare("SELECT * FROM orders ORDER BY created_at DESC").all();
        return new Response(JSON.stringify(results), { headers: corsHeaders });
      }

      // PUT: Update specific order status
      if (url.pathname === "/api/admin/orders/status" && method === "PUT") {
        const { orderId, status } = await request.json();
        await env.DB.prepare("UPDATE orders SET order_status = ? WHERE id = ?").bind(status, orderId).run();
        await env.DB.prepare("INSERT INTO audit_logs (action, details) VALUES (?, ?)")
          .bind("UPDATE_ORDER", `Order #${orderId} set to status: ${status}`).run();
        return new Response(JSON.stringify({ success: true }), { headers: corsHeaders });
      }

      // POST: Create a new catalog product
      if (url.pathname === "/api/admin/products" && method === "POST") {
        const { title, price, category, image_url, stock_count } = await request.json();
        await env.DB.prepare(
          "INSERT INTO products (title, price, category, image_url, stock_count) VALUES (?, ?, ?, ?, ?)"
        ).bind(title, price, category, image_url, stock_count).run();

        await env.DB.prepare("INSERT INTO audit_logs (action, details)")
          .bind("ADD_PRODUCT", `Added catalog item: ${title}`).run();

        return new Response(JSON.stringify({ success: true }), { headers: corsHeaders });
      }

      // DELETE: Remove product from catalog
      if (url.pathname === "/api/admin/products" && method === "DELETE") {
        const { productId } = await request.json();
        await env.DB.prepare("DELETE FROM products WHERE id = ?").bind(productId).run();
        await env.DB.prepare("INSERT INTO audit_logs (action, details)")
          .bind("DELETE_PRODUCT", `Removed product ID: ${productId}`).run();

        return new Response(JSON.stringify({ success: true }), { headers: corsHeaders });
      }

      // Route Not Found
      return new Response(JSON.stringify({ error: "Endpoint not found" }), { status: 404, headers: corsHeaders });

    } catch (err) {
      return new Response(JSON.stringify({ error: err.message }), { status: 500, headers: corsHeaders });
    }
  }
};