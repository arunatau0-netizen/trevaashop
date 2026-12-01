/* Trevaashop — static site for GitHub Pages + Supabase (optional).
   Default mode: localStorage (works offline / before Supabase is configured).
   Supabase mode: create supabase/config.js from supabase/config.example.js
   and set window.TREVA_SUPABASE = { url, anonKey }. Then products/orders
   are read/written via Supabase REST (PostgREST); on any error it falls
   back to localStorage so the shop never breaks. */
(function () {
  'use strict';
  var SUPA = (typeof window !== 'undefined' && window.TREVA_SUPABASE) || null;
  var LS = { products: 'trevaa_products', cart: 'trevaa_cart', orders: 'trevaa_orders', customers: 'trevaa_customers' };
  var U = function (id) { return 'https://images.unsplash.com/' + id + '?q=80&w=800&auto=format&fit=crop'; };
  var SEED = [
    { id: 'P01', name: 'Dress Floral Midi', category: 'Wanita', price: 329000, stock: 12, sizes: ['S', 'M', 'L', 'XL'], rating: 4.9, sold: 86, image: U('photo-1595777457583-95e059d581b8'), desc: 'Dress floral midi berbahan adem, potongan A-line yang anggun untuk acara santai maupun formal.' },
    { id: 'P02', name: 'Blouse Putih Linen', category: 'Wanita', price: 189000, stock: 20, sizes: ['S', 'M', 'L'], rating: 4.8, sold: 64, image: U('photo-1529139574466-a303027c1d8b'), desc: 'Blouse putih linen premium, ringan dan tidak menerawang. Cocok dipadukan dengan rok atau jeans.' },
    { id: 'P03', name: 'Batik Mega Mendung', category: 'Wanita', price: 349000, stock: 8, sizes: ['S', 'M', 'L', 'XL'], rating: 4.9, sold: 41, image: U('photo-1515372039744-b8f02a3ae446'), desc: 'Batik tulis motif Mega Mendung, katun primisima yang nyaman dan elegan.' },
    { id: 'P04', name: 'Rok Plisket Midi', category: 'Wanita', price: 179000, stock: 15, sizes: ['S', 'M', 'L'], rating: 4.7, sold: 52, image: U('photo-1594633312681-425c7b97ccd1'), desc: 'Rok plisket midi flowy, mudah dipadukan dengan blouse atau kaos.' },
    { id: 'P05', name: 'Kemeja Linen Pria', category: 'Pria', price: 259000, stock: 18, sizes: ['M', 'L', 'XL', 'XXL'], rating: 4.8, sold: 73, image: U('photo-1596755094514-f87e34085b2c'), desc: 'Kemeja linen pria, adem dan rapi. Pilihan aman untuk kerja maupun hangout.' },
    { id: 'P06', name: 'Kaos Polos Premium', category: 'Pria', price: 99000, stock: 40, sizes: ['S', 'M', 'L', 'XL', 'XXL'], rating: 4.8, sold: 120, image: U('photo-1521572163474-6864f9cf17ab'), desc: 'Kaos polos katun combed 30s, tebal, tidak melar, dan nyaman dipakai seharian.' },
    { id: 'P07', name: 'Jaket Kulit Pria', category: 'Pria', price: 599000, stock: 6, sizes: ['M', 'L', 'XL'], rating: 4.9, sold: 29, image: U('photo-1551028719-00167b16eac5'), desc: 'Jaket kulit sintetis premium dengan ritsleting YKK, tampil gagah dan tahan lama.' },
    { id: 'P08', name: 'Celana Jeans Slim', category: 'Pria', price: 279000, stock: 22, sizes: ['30', '31', '32', '33', '34'], rating: 4.7, sold: 58, image: U('photo-1542272604-787c3835535d'), desc: 'Jeans slim stretch, nyaman bergerak dan tidak mudah pudar.' },
    { id: 'P09', name: 'Hoodie Oversize', category: 'Pria', price: 249000, stock: 14, sizes: ['M', 'L', 'XL'], rating: 4.8, sold: 67, image: U('photo-1556821840-3a63f95609a7'), desc: 'Hoodie oversize fleece tebal, hangat dan stylish untuk cuaca dingin.' },
    { id: 'P10', name: 'Sneakers Putih Klasik', category: 'Aksesoris', price: 449000, stock: 10, sizes: ['39', '40', '41', '42', '43'], rating: 4.9, sold: 94, image: U('photo-1549298916-b41d501d3772'), desc: 'Sneakers putih klasik, sol empuk, cocok untuk semua outfit.' },
    { id: 'P11', name: 'Tas Kulit Wanita', category: 'Aksesoris', price: 499000, stock: 9, sizes: ['One Size'], rating: 4.9, sold: 47, image: U('photo-1548036328-c9fa89d128fa'), desc: 'Tas kulit wanita elegan dengan kompartemen laptop dan tali yang bisa diatur.' },
    { id: 'P12', name: 'Tas Selempang Kanvas', category: 'Aksesoris', price: 219000, stock: 16, sizes: ['One Size'], rating: 4.7, sold: 38, image: U('photo-1584917865442-de89df76afd3'), desc: 'Tas selempang kanvas tahan air, ringan untuk aktivitas harian.' },
    { id: 'P13', name: 'Dress Satin Pesta', category: 'Wanita', price: 429000, stock: 7, sizes: ['S', 'M', 'L'], rating: 4.9, sold: 33, image: U('photo-1572804013309-59a88b7e92f1'), desc: 'Dress satin pesta dengan kilau lembut, potongan elegan untuk acara spesial.' },
    { id: 'P14', name: 'Kemeja Batik Pria', category: 'Pria', price: 299000, stock: 11, sizes: ['M', 'L', 'XL', 'XXL'], rating: 4.8, sold: 45, image: U('photo-1591047139829-d91aecb6caea'), desc: 'Kemeja batik pria motif modern, katun adem, cocok untuk formal dan kondangan.' }
  ];
  function read(k, fb) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch (e) { return fb; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function rupiah(n) { return 'Rp' + Number(n || 0).toLocaleString('id-ID'); }
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function toast(msg) { var t = $('toast'); t.textContent = msg; t.hidden = false; setTimeout(function () { t.hidden = true; }, 2600); }
  function genCode() { var c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = ''; for (var i = 0; i < 4; i++) s += c[Math.floor(Math.random() * c.length)]; return 'TRV-' + s; }

  var products = read(LS.products, null);
  if (!products || !products.length) { products = SEED.slice(); write(LS.products, products); }
  var cart = read(LS.cart, []);
  var orders = read(LS.orders, []);
  var customers = read(LS.customers, []);

  /* ---- Supabase REST helpers (optional, with local fallback) ---- */
  function supaHeaders() { return { 'apikey': SUPA.anonKey, 'Authorization': 'Bearer ' + SUPA.anonKey, 'Content-Type': 'application/json', 'Prefer': 'return=representation' }; }
  function supaGet(table, query) {
    if (!SUPA || !SUPA.url || !SUPA.anonKey) return Promise.reject(new Error('Supabase belum dikonfigurasi'));
    return fetch(SUPA.url.replace(/\/$/, '') + '/rest/v1/' + table + (query || ''), { headers: supaHeaders() }).then(function (r) { if (!r.ok) throw new Error('Supabase ' + r.status); return r.json(); });
  }
  function supaPost(table, body) {
    if (!SUPA || !SUPA.url || !SUPA.anonKey) return Promise.reject(new Error('Supabase belum dikonfigurasi'));
    return fetch(SUPA.url.replace(/\/$/, '') + '/rest/v1/' + table, { method: 'POST', headers: supaHeaders(), body: JSON.stringify(body) }).then(function (r) { if (!r.ok) throw new Error('Supabase ' + r.status); return r.json(); });
  }
  function supaUpsert(table, body, onConflict) {
    if (!SUPA || !SUPA.url || !SUPA.anonKey) return Promise.reject(new Error('Supabase belum dikonfigurasi'));
    var h = supaHeaders(); h.Prefer = 'return=representation,resolution=merge-duplicates';
    return fetch(SUPA.url.replace(/\/$/, '') + '/rest/v1/' + table + (onConflict ? '?on_conflict=' + onConflict : ''), { method: 'POST', headers: h, body: JSON.stringify(body) }).then(function (r) { if (!r.ok) throw new Error('Supabase ' + r.status); return r.json(); });
  }
  function supaPatch(table, query, body) {
    if (!SUPA || !SUPA.url || !SUPA.anonKey) return Promise.reject(new Error('Supabase belum dikonfigurasi'));
    return fetch(SUPA.url.replace(/\/$/, '') + '/rest/v1/' + table + (query || ''), { method: 'PATCH', headers: supaHeaders(), body: JSON.stringify(body) }).then(function (r) { if (!r.ok) throw new Error('Supabase ' + r.status); return r.json(); });
  }
  function dataUrlToBlob(dataUrl) {
    var parts = dataUrl.split(','), mime = parts[0].match(/:(.*?);/)[1], bin = atob(parts[1]), len = bin.length, arr = new Uint8Array(len);
    for (var i = 0; i < len; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: mime });
  }
  // Upload foto produk ke Supabase Storage (bucket product-images).
  // Kalau Supabase belum dikonfigurasi / upload gagal, kembali ke data URL lokal.
  function supaUploadImage(file, done) {
    if (!SUPA || !SUPA.url || !SUPA.anonKey) { resizeImage(file, done); return; }
    resizeImage(file, function (dataUrl) {
      var name = 'p-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.jpg';
      fetch(SUPA.url.replace(/\/$/, '') + '/storage/v1/object/product-images/' + name, {
        method: 'POST',
        headers: { 'apikey': SUPA.anonKey, 'Authorization': 'Bearer ' + SUPA.anonKey, 'Content-Type': 'image/jpeg' },
        body: dataUrlToBlob(dataUrl)
      }).then(function (r) {
        if (!r.ok) throw new Error('Upload ' + r.status);
        done(SUPA.url.replace(/\/$/, '') + '/storage/v1/object/public/product-images/' + name);
      }).catch(function () { done(dataUrl); });
    });
  }
  // Expose for debugging / future wiring
  window.TrevaDB = { supabaseConfigured: !!SUPA, getProducts: function () { return products; }, supaGet: supaGet, supaPost: supaPost };

  /* ---- Views ---- */
  var views = { home: 'view-home', catalog: 'view-catalog', orders: 'view-orders', admin: 'view-admin' };
  function showView(name) {
    Object.keys(views).forEach(function (k) { $(views[k]).hidden = (k !== name); });
    if (name === 'catalog') renderCatalog();
    if (name === 'orders') renderOrders('');
    if (name === 'admin') renderAdmin();
    window.scrollTo(0, 0);
  }
  function route() {
    var h = location.hash || '#/';
    if (h.indexOf('riwayat') > -1) showView('orders');
    else if (h.indexOf('katalog') > -1) showView('catalog');
    else if (h.indexOf('admin') > -1) showView('admin');
    else showView('home');
  }
  window.addEventListener('hashchange', route);

  /* ---- Catalog ---- */
  var state = { cat: 'Semua', q: '', price: 'all', sort: 'featured' };
  function filtered() {
    var list = products.filter(function (p) {
      var okCat = state.cat === 'Semua' || p.category === state.cat;
      var q = state.q.trim().toLowerCase();
      var okQ = !q || (p.name + ' ' + p.category + ' ' + p.desc).toLowerCase().indexOf(q) > -1;
      var okP = state.price === 'all' || (state.price === 'lt200' && p.price < 200000) || (state.price === '200-400' && p.price >= 200000 && p.price <= 400000) || (state.price === 'gt400' && p.price > 400000);
      return okCat && okQ && okP;
    });
    if (state.sort === 'price-asc') list.sort(function (a, b) { return a.price - b.price; });
    else if (state.sort === 'price-desc') list.sort(function (a, b) { return b.price - a.price; });
    else if (state.sort === 'name') list.sort(function (a, b) { return a.name.localeCompare(b.name); });
    else if (state.sort === 'rating') list.sort(function (a, b) { return b.rating - a.rating; });
    else list.sort(function (a, b) { return b.sold - a.sold; });
    return list;
  }
  function cardHtml(p) {
    return '<article class="card-product"><img src="' + esc(p.image) + '" alt="' + esc(p.name) + '" loading="lazy" data-open="' + p.id + '">' +
      '<div class="p-body"><span class="cat">' + esc(p.category) + '</span><strong>' + esc(p.name) + '</strong>' +
      '<span class="muted">⭐ ' + p.rating + ' • Terjual ' + p.sold + ' • Stok ' + p.stock + '</span>' +
      '<span class="price">' + rupiah(p.price) + '</span>' +
      '<button class="btn primary" type="button" data-open="' + p.id + '">Lihat Detail</button>' +
      '<button class="btn" type="button" data-add="' + p.id + '">+ Keranjang</button></div></article>';
  }
  function renderCatalog() {
    var list = filtered();
    $('grid').innerHTML = list.map(cardHtml).join('');
    $('resultCount').textContent = list.length + ' produk ditemukan';
    $('emptyState').hidden = list.length !== 0;
  }
  function renderBest() { $('bestGrid').innerHTML = products.slice().sort(function (a, b) { return b.sold - a.sold; }).slice(0, 4).map(cardHtml).join(''); }
  document.addEventListener('click', function (e) {
    var t = e.target;
    var open = t.getAttribute && t.getAttribute('data-open');
    var add = t.getAttribute && t.getAttribute('data-add');
    var catLink = t.getAttribute && t.getAttribute('data-cat-link');
    if (catLink) { state.cat = catLink; syncFilters(); }
    if (open) openProduct(open);
    if (add) { addToCart(add, products.find(function (p) { return p.id === add; }).sizes[0], 1); }
    if (t.closest && t.closest('[data-close]')) { document.querySelectorAll('.modal').forEach(function (m) { m.hidden = true; }); }
    if (t.closest && t.closest('[data-close-cart]')) { $('cartDrawer').hidden = true; }
  });
  function syncFilters() {
    document.querySelectorAll('#catChips .chip').forEach(function (c) { c.classList.toggle('active', c.getAttribute('data-cat') === state.cat); });
    if ($('q')) $('q').value = state.q;
  }
  $('catChips').addEventListener('click', function (e) { var b = e.target.closest('[data-cat]'); if (!b) return; state.cat = b.getAttribute('data-cat'); syncFilters(); renderCatalog(); });
  $('q').addEventListener('input', function () { state.q = $('q').value; renderCatalog(); });
  $('priceFilter').addEventListener('change', function () { state.price = $('priceFilter').value; renderCatalog(); });
  $('sortBy').addEventListener('change', function () { state.sort = $('sortBy').value; renderCatalog(); });
  $('qTop').addEventListener('input', function () { state.q = $('qTop').value; });
  $('btnSearchTop').addEventListener('click', function () { state.q = $('qTop').value; syncFilters(); location.hash = '#/katalog'; showView('catalog'); });

  /* ---- Product detail ---- */
  var currentProduct = null;
  function openProduct(id) {
    var p = products.find(function (x) { return x.id === id; }); if (!p) return;
    currentProduct = p;
    $('pmImg').src = p.image; $('pmImg').alt = p.name;
    $('pmCat').textContent = p.category; $('pmName').textContent = p.name;
    $('pmPrice').textContent = rupiah(p.price);
    $('pmRating').textContent = '⭐ ' + p.rating + ' • Terjual ' + p.sold;
    $('pmDesc').textContent = p.desc;
    $('pmStock').textContent = 'Stok tersedia: ' + p.stock;
    $('pmSize').innerHTML = p.sizes.map(function (s) { return '<option>' + esc(s) + '</option>'; }).join('');
    $('pmQty').value = 1;
    $('productModal').hidden = false;
  }
  $('pmAdd').addEventListener('click', function () { if (currentProduct) addToCart(currentProduct.id, $('pmSize').value, parseInt($('pmQty').value, 10) || 1); });

  /* ---- Cart ---- */
  function saveCart() { write(LS.cart, cart); updateCartCount(); }
  function updateCartCount() { $('cartCount').textContent = cart.reduce(function (s, i) { return s + i.qty; }, 0); }
  function addToCart(id, size, qty) {
    var p = products.find(function (x) { return x.id === id; }); if (!p) return;
    if (p.stock <= 0) { toast('Maaf, stok habis.'); return; }
    var found = cart.find(function (i) { return i.id === id && i.size === size; });
    if (found) found.qty = Math.min(p.stock, found.qty + qty); else cart.push({ id: id, size: size, qty: qty });
    saveCart(); renderCart(); toast(p.name + ' ditambahkan ke keranjang');
    $('productModal').hidden = true;
  }
  function renderCart() {
    if (!cart.length) { $('cartItems').innerHTML = '<p class="muted">Keranjang masih kosong. Yuk belanja dulu.</p>'; $('cartSubtotal').textContent = 'Rp0'; return; }
    $('cartItems').innerHTML = cart.map(function (i, idx) {
      var p = products.find(function (x) { return x.id === i.id; }); if (!p) return '';
      return '<div class="cart-item"><img src="' + esc(p.image) + '" alt="' + esc(p.name) + '"><div><strong>' + esc(p.name) + '</strong><br><span class="muted">Ukuran ' + esc(i.size) + ' • ' + rupiah(p.price) + '</span>' +
        '<div class="qty"><button type="button" data-dec="' + idx + '">−</button><span>' + i.qty + '</span><button type="button" data-inc="' + idx + '">+</button>' +
        '<button type="button" data-del="' + idx + '">Hapus</button></div><strong>' + rupiah(p.price * i.qty) + '</strong></div></div>';
    }).join('');
    var sub = cart.reduce(function (s, i) { var p = products.find(function (x) { return x.id === i.id; }); return s + (p ? p.price * i.qty : 0); }, 0);
    $('cartSubtotal').textContent = rupiah(sub);
  }
  $('cartItems').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var idx = parseInt(b.getAttribute('data-dec') || b.getAttribute('data-inc') || b.getAttribute('data-del'), 10);
    if (isNaN(idx)) return;
    if (b.hasAttribute('data-dec')) cart[idx].qty = Math.max(1, cart[idx].qty - 1);
    if (b.hasAttribute('data-inc')) cart[idx].qty += 1;
    if (b.hasAttribute('data-del')) cart.splice(idx, 1);
    saveCart(); renderCart();
  });
  $('btnCart').addEventListener('click', function () { renderCart(); $('cartDrawer').hidden = false; });
  $('btnClearCart').addEventListener('click', function () { cart = []; saveCart(); renderCart(); });

  /* ---- Checkout ---- */
  function calcTotals() {
    var sub = cart.reduce(function (s, i) { var p = products.find(function (x) { return x.id === i.id; }); return s + (p ? p.price * i.qty : 0); }, 0);
    var shipParts = ($('cfShipping').value || 'Reguler|15000').split('|');
    var ship = sub >= 500000 && shipParts[0] === 'Reguler' ? 0 : parseInt(shipParts[1], 10);
    var promo = ($('cfPromo').value || '').trim().toUpperCase() === 'TREVA20';
    var disc = promo ? Math.round(sub * 0.2) : 0;
    return { sub: sub, ship: ship, disc: disc, total: sub - disc + ship, shipName: shipParts[0] };
  }
  function renderSummary() {
    var t = calcTotals();
    $('checkoutSummary').innerHTML = '<p>Subtotal: <strong>' + rupiah(t.sub) + '</strong></p>' +
      '<p>Diskon: <strong>− ' + rupiah(t.disc) + '</strong></p>' +
      '<p>Ongkir (' + esc(t.shipName) + '): <strong>' + (t.ship === 0 ? 'GRATIS' : rupiah(t.ship)) + '</strong></p>' +
      '<p>Total Bayar: <strong>' + rupiah(t.total) + '</strong></p>';
  }
  $('btnCheckout').addEventListener('click', function () {
    if (!cart.length) { toast('Keranjang masih kosong.'); return; }
    $('cartDrawer').hidden = true; renderSummary(); $('checkoutModal').hidden = false;
  });
  ['cfShipping', 'cfPromo'].forEach(function (id) { $(id).addEventListener('input', renderSummary); $(id).addEventListener('change', renderSummary); });
  $('btnPlaceOrder').addEventListener('click', function () {
    var name = $('cfName').value.trim(), email = $('cfEmail').value.trim(), phone = $('cfPhone').value.trim();
    var address = $('cfAddress').value.trim(), city = $('cfCity').value.trim(), zip = $('cfZip').value.trim();
    if (!name || !email || !phone || !address || !city || !zip) { $('checkoutMsg').textContent = 'Lengkapi semua kolom bertanda * dulu ya.'; return; }
    if (!cart.length) { $('checkoutMsg').textContent = 'Keranjang kosong.'; return; }
    var t = calcTotals();
    var code = genCode();
    var items = cart.map(function (i) { var p = products.find(function (x) { return x.id === i.id; }); return { id: i.id, name: p ? p.name : i.id, size: i.size, qty: i.qty, price: p ? p.price : 0 }; });
    var order = { code: code, customer_name: name, email: email, phone: phone, address: address + ', ' + city + ' ' + zip, shipping: t.shipName, payment: $('cfPayment').value, note: $('cfNote').value, items: items, subtotal: t.sub, discount: t.disc, shipping_cost: t.ship, total: t.total, status: 'Diproses', created_at: new Date().toISOString() };
    // Decrease stock + sold (local)
    items.forEach(function (it) { var p = products.find(function (x) { return x.id === it.id; }); if (p) { p.stock = Math.max(0, p.stock - it.qty); p.sold += it.qty; } });
    write(LS.products, products);
    orders.unshift(order); write(LS.orders, orders);
    var cust = customers.find(function (c) { return c.email === email; });
    if (cust) cust.orders = (cust.orders || 0) + 1; else customers.push({ name: name, email: email, phone: phone, orders: 1 });
    write(LS.customers, customers);
    // Supabase (best effort, never blocks checkout)
    if (SUPA) {
      supaUpsert('customers', [{ name: name, email: email, phone: phone, address: order.address }], 'email').catch(function () {});
      supaPost('orders', [{ code: code, customer_name: name, email: email, phone: phone, address: order.address, shipping: t.shipName, payment: order.payment, subtotal: t.sub, discount: t.disc, shipping_cost: t.ship, total: t.total, status: 'Diproses' }]).then(function (rows) {
        var oid = rows && rows[0] && rows[0].id;
        if (oid) supaPost('order_items', items.map(function (it) { return { order_id: oid, product_id: it.id, product_name: it.name, size: it.size, qty: it.qty, price: it.price }; })).catch(function () {});
      }).catch(function () {});
      items.forEach(function (it) { var p = products.find(function (x) { return x.id === it.id; }); if (p) supaPatch('products', '?id=eq.' + encodeURIComponent(it.id), { stock: p.stock, sold: p.sold }).catch(function () {}); });
    }
    cart = []; saveCart(); renderCart(); renderCatalog(); renderBest();
    $('checkoutModal').hidden = true; $('checkoutForm').reset();
    $('successCode').textContent = code; $('successTotal').textContent = 'Total: ' + rupiah(t.total) + ' • ' + t.shipName + ' • ' + order.payment;
    $('successModal').hidden = false;
  });
  $('btnGoOrders').addEventListener('click', function () { $('successModal').hidden = true; location.hash = '#/riwayat'; showView('orders'); });

  /* ---- Order history ---- */
  function orderHtml(o) {
    return '<div class="order-card"><strong>' + esc(o.code) + '</strong> <span class="status ' + esc(o.status) + '">' + esc(o.status) + '</span>' +
      '<p class="muted">' + new Date(o.created_at).toLocaleString('id-ID') + ' • ' + esc(o.customer_name) + ' • ' + esc(o.email) + '</p>' +
      '<p>' + o.items.map(function (i) { return esc(i.name) + ' (' + esc(i.size) + ') × ' + i.qty; }).join(', ') + '</p>' +
      '<p>Total: <strong>' + rupiah(o.total) + '</strong> • ' + esc(o.shipping) + ' • ' + esc(o.payment) + '</p></div>';
  }
  function renderOrders(q) {
    var query = (q == null ? '' : q).trim().toLowerCase();
    var list = orders.filter(function (o) { return !query || (o.code + ' ' + o.email + ' ' + o.phone).toLowerCase().indexOf(query) > -1; });
    $('orderList').innerHTML = list.length ? list.map(orderHtml).join('') : '<p class="muted">Belum ada pesanan yang cocok. Coba kata kunci lain, atau pastikan email/HP/kode sudah benar.</p>';
  }
  $('btnFindOrder').addEventListener('click', function () { renderOrders($('qOrder').value); });
  $('btnShowAllOrders').addEventListener('click', function () { renderOrders(''); });

  /* ---- Admin ---- */
  var adminAuthed = false;
  $('btnAdminLogin').addEventListener('click', function () {
    if ($('adminPass').value === 'admin123') { adminAuthed = true; $('adminLogin').hidden = true; $('adminPanel').hidden = false; renderAdmin(); }
    else $('adminLoginMsg').textContent = 'Kata sandi salah. Demo: admin123';
  });
  $('btnAdminLogout').addEventListener('click', function () { adminAuthed = false; $('adminPanel').hidden = true; $('adminLogin').hidden = false; $('adminPass').value = ''; });
  function renderAdmin() {
    if (!adminAuthed) return;
    var rev = orders.filter(function (o) { return o.status !== 'Dibatalkan'; }).reduce(function (s, o) { return s + o.total; }, 0);
    $('statRevenue').textContent = rupiah(rev); $('statOrders').textContent = orders.length;
    $('statProducts').textContent = products.length; $('statCustomers').textContent = customers.length;
    // Chart: last 7 days
    var days = []; for (var d = 6; d >= 0; d--) { var dt = new Date(); dt.setDate(dt.getDate() - d); days.push({ label: dt.toLocaleDateString('id-ID', { weekday: 'short' }), key: dt.toISOString().slice(0, 10), total: 0 }); }
    orders.forEach(function (o) { var k = String(o.created_at).slice(0, 10); var day = days.find(function (x) { return x.key === k; }); if (day) day.total += o.total; });
    var max = Math.max.apply(null, days.map(function (x) { return x.total; }).concat([1]));
    $('chart').innerHTML = days.map(function (x) { return '<div class="bar" style="height:' + Math.round(x.total / max * 100) + '%" title="' + x.label + ': ' + rupiah(x.total) + '"><span>' + (x.total ? (x.total / 1000).toFixed(0) + 'rb' : '') + '</span></div>'; }).join('');
    $('chartNote').textContent = days.map(function (x) { return x.label; }).join(' • ');
    var top = products.slice().sort(function (a, b) { return b.sold - a.sold; }).slice(0, 5);
    $('topProducts').innerHTML = top.map(function (p) { return '<li>' + esc(p.name) + ' — terjual ' + p.sold + '</li>'; }).join('');
    var low = products.filter(function (p) { return p.stock < 6; });
    $('lowStock').innerHTML = low.length ? low.map(function (p) { return '<li>' + esc(p.name) + ' — sisa ' + p.stock + '</li>'; }).join('') : '<li>Semua stok aman.</li>';
    $('adminProductRows').innerHTML = products.map(function (p) {
      return '<tr><td><img src="' + esc(p.image) + '" alt=""><br>' + esc(p.name) + '</td><td>' + esc(p.category) + '</td><td>' + rupiah(p.price) + '</td><td>' + p.stock + '</td>' +
        '<td><button type="button" data-edit="' + p.id + '">Edit</button> <button type="button" data-delp="' + p.id + '">Hapus</button></td></tr>';
    }).join('');
    $('adminOrderRows').innerHTML = orders.length ? orders.map(function (o) {
      return '<tr><td>' + esc(o.code) + '</td><td>' + esc(o.customer_name) + '<br><span class="muted">' + esc(o.email) + '</span></td><td>' + rupiah(o.total) + '</td><td><span class="status ' + esc(o.status) + '">' + esc(o.status) + '</span></td>' +
        '<td><select data-status="' + esc(o.code) + '"><option' + (o.status === 'Diproses' ? ' selected' : '') + '>Diproses</option><option' + (o.status === 'Dikirim' ? ' selected' : '') + '>Dikirim</option><option' + (o.status === 'Selesai' ? ' selected' : '') + '>Selesai</option><option' + (o.status === 'Dibatalkan' ? ' selected' : '') + '>Dibatalkan</option></select></td></tr>';
    }).join('') : '<tr><td colspan="5" class="muted">Belum ada pesanan.</td></tr>';
    $('adminCustomerRows').innerHTML = customers.length ? customers.map(function (c) { return '<tr><td>' + esc(c.name) + '</td><td>' + esc(c.email) + '</td><td>' + esc(c.phone) + '</td><td>' + (c.orders || 0) + '</td></tr>'; }).join('') : '<tr><td colspan="4" class="muted">Belum ada pelanggan.</td></tr>';
  }
  $('adminProductRows').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var editId = b.getAttribute('data-edit'), delId = b.getAttribute('data-delp');
    if (editId) { var p = products.find(function (x) { return x.id === editId; }); $('pfId').value = p.id; $('pfName').value = p.name; $('pfCategory').value = p.category; $('pfPrice').value = p.price; $('pfStock').value = p.stock; $('pfSizes').value = p.sizes.join(', '); $('pfImage').value = p.image; $('pfDesc').value = p.desc; uploadedImage = ''; $('pfFile').value = ''; showPreview(p.image); window.scrollTo(0, 0); }
    if (delId) { if (confirm('Hapus produk ini?')) { products = products.filter(function (x) { return x.id !== delId; }); write(LS.products, products); renderAdmin(); renderCatalog(); renderBest(); } }
  });
  $('adminOrderRows').addEventListener('change', function (e) {
    var s = e.target.closest('[data-status]'); if (!s) return;
    var o = orders.find(function (x) { return x.code === s.getAttribute('data-status'); }); if (o) { o.status = s.value; write(LS.orders, orders); if (SUPA) { supaPatch('orders', '?code=eq.' + encodeURIComponent(o.code), { status: s.value }).catch(function () {}); } renderAdmin(); toast('Status ' + o.code + ' diubah ke ' + o.status); }
  });
  // Upload foto produk dari galeri/perangkat (Admin) — disimpan sebagai data URL,
  // foto diperkecil otomatis (maks. 900px, JPEG) supaya muat di penyimpanan lokal.
  var uploadedImage = '';
  function showPreview(src) { var im = $('pfPreview'); if (src) { im.src = src; im.hidden = false; } else { im.removeAttribute('src'); im.hidden = true; } }
  function resizeImage(file, done) {
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var max = 900, w = img.width, h = img.height;
        if (w > max || h > max) { var s = Math.min(max / w, max / h); w = Math.round(w * s); h = Math.round(h * s); }
        var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
        var ctx = cv.getContext('2d'); ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); ctx.drawImage(img, 0, 0, w, h);
        done(cv.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = function () { done(reader.result); };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }
  $('pfFile').addEventListener('change', function () {
    var f = this.files && this.files[0];
    if (!f) return;
    if (f.type.indexOf('image/') !== 0) { toast('Pilih file gambar ya.'); this.value = ''; return; }
    toast('Mengunggah foto…');
    supaUploadImage(f, function (url) { uploadedImage = url; showPreview(url); toast('Foto dipilih.'); });
  });
  $('productForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var id = $('pfId').value || ('P' + Date.now().toString().slice(-4));
    var data = { id: id, name: $('pfName').value.trim(), category: $('pfCategory').value, price: parseInt($('pfPrice').value, 10) || 0, stock: parseInt($('pfStock').value, 10) || 0, sizes: $('pfSizes').value.split(',').map(function (s) { return s.trim(); }).filter(Boolean), rating: 4.8, sold: 0, image: uploadedImage || $('pfImage').value.trim() || U('photo-1445205170230-053b83016050'), desc: $('pfDesc').value.trim() || 'Produk Trevaashop.' };
    var idx = products.findIndex(function (x) { return x.id === id; });
    if (idx > -1) { data.sold = products[idx].sold; data.rating = products[idx].rating; products[idx] = data; } else products.push(data);
    write(LS.products, products);
    if (SUPA) { supaUpsert('products', [{ id: data.id, name: data.name, category: data.category, price: data.price, stock: data.stock, sizes: data.sizes, rating: data.rating, sold: data.sold, image_url: data.image, description: data.desc }], 'id').catch(function () {}); }
    e.target.reset(); $('pfId').value = ''; uploadedImage = ''; showPreview('');
    renderAdmin(); renderCatalog(); renderBest(); toast('Produk disimpan.');
  });
  $('btnResetProduct').addEventListener('click', function () { $('productForm').reset(); $('pfId').value = ''; uploadedImage = ''; showPreview(''); });

  // Try Supabase products first (if configured), otherwise keep local seed
  if (SUPA) {
    supaGet('products', '?select=*&order=name').then(function (rows) {
      if (rows && rows.length) { products = rows.map(function (r) { return { id: r.id || r.sku, name: r.name, category: r.category, price: Number(r.price), stock: Number(r.stock), sizes: r.sizes || ['M', 'L'], rating: Number(r.rating || 4.8), sold: Number(r.sold || 0), image: r.image_url || r.image, desc: r.description || '' }; }); write(LS.products, products); renderCatalog(); renderBest(); }
    }).catch(function () { /* fallback local — sudah dimuat */ });
    // Orders + customers from Supabase, merged with local data, so orders
    // placed on another device also show up here (Admin + Riwayat Pesanan).
    // Local-only orders (e.g. made before Supabase was connected) are kept.
    supaGet('orders', '?select=*,order_items(*)&order=created_at.desc').then(function (rows) {
      if (!rows) return;
      var online = rows.map(function (r) {
        return { code: r.code, customer_name: r.customer_name, email: r.email, phone: r.phone || '', address: r.address || '', shipping: r.shipping || '', payment: r.payment || '', items: (r.order_items || []).map(function (it) { return { id: it.product_id, name: it.product_name, size: it.size || '', qty: Number(it.qty), price: Number(it.price) }; }), subtotal: Number(r.subtotal || 0), discount: Number(r.discount || 0), shipping_cost: Number(r.shipping_cost || 0), total: Number(r.total || 0), status: r.status, created_at: r.created_at };
      });
      var seen = {};
      online.forEach(function (o) { seen[o.code] = true; });
      orders.forEach(function (o) { if (!seen[o.code]) online.push(o); });
      orders = online;
      write(LS.orders, orders);
      renderOrders('');
      if (adminAuthed) renderAdmin();
    }).catch(function () { /* fallback local — sudah dimuat */ });
    supaGet('customers', '?select=*&order=name').then(function (rows) {
      if (!rows) return;
      var online = rows.map(function (r) { return { name: r.name, email: r.email, phone: r.phone || '', orders: 0 }; });
      var byEmail = {};
      online.forEach(function (c) { byEmail[c.email] = c; });
      orders.forEach(function (o) { var c = byEmail[o.email]; if (c) c.orders = (c.orders || 0) + 1; });
      customers.forEach(function (c) { if (!byEmail[c.email]) online.push({ name: c.name, email: c.email, phone: c.phone || '', orders: c.orders || 0 }); });
      customers = online;
      write(LS.customers, customers);
      if (adminAuthed) renderAdmin();
    }).catch(function () { /* fallback local — sudah dimuat */ });
  }

  renderBest(); renderCatalog(); updateCartCount(); renderCart(); route();
})();
