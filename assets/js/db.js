/* بريق — طبقة البيانات والتخزين المحلي
   كل حاجة بتتخزن في localStorage، فالمتجر والداشبورد بيشتغلوا من غير سيرفر. */
(function () {
  const DB_KEY = 'bareeq_db_v1';
  const CART_KEY = 'bareeq_cart_v1';

  const clone = (o) => JSON.parse(JSON.stringify(o));
  const read = (k, fb) => {
    try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; }
    catch (e) { return fb; }
  };
  const write = (k, v) => {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; }
    catch (e) { console.error('storage full', e); return false; }
  };

  /* ---------- أدوات ---------- */
  const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  const toAr = (v) => String(v == null ? '' : v).replace(/[0-9]/g, (d) => AR_DIGITS[Number(d)]);
  /* الأرقام العربية للعدّادات والتواريخ والترقيم — الأسعار تفضل إنجليزي */
  const num = (n) => toAr(Number(n || 0).toLocaleString('en-US'));
  const money = (n) => Number(n || 0).toLocaleString('en-US') + ' ج.م';
  const todayISO = () => new Date().toISOString().slice(0, 10);
  const AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  const dateFmt = (iso) => {
    const d = new Date(iso);
    return toAr(d.getDate()) + ' ' + AR_MONTHS[d.getMonth()] + ' ' + toAr(d.getFullYear());
  };
  const dateShort = (iso) => {
    const d = new Date(iso);
    const p = (n) => String(n).padStart(2, '0');
    return toAr(p(d.getDate())) + '/' + toAr(p(d.getMonth() + 1)) + '/' + toAr(d.getFullYear());
  };
  const uid = (p) => (p || 'id') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const esc = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  /* ---------- الحالة ---------- */
  function getDb() {
    let d = read(DB_KEY, null);
    if (!d || !d.products) { d = clone(window.BAREEQ_SEED); write(DB_KEY, d); }
    return d;
  }
  function saveDb(d) { return write(DB_KEY, d); }

  /* ---------- المواسم والخصومات ---------- */
  function seasonActive(s, day) {
    const t = day || todayISO();
    return !!(s && s.active !== false && s.from <= t && t <= s.to);
  }
  function activeSeason(d) {
    d = d || getDb();
    const t = todayISO();
    return (d.seasons || []).find((s) => s.type === 'season' && seasonActive(s, t)) || null;
  }
  function discountFor(p, d) {
    const s = activeSeason(d);
    if (!s) return 0;
    if ((s.excluded || []).includes(p.id)) return 0;
    return s.percent || 0;
  }
  function priceOf(p, d) {
    const pct = discountFor(p, d);
    const base = Number(p.price) || 0;
    return pct ? Math.round(base * (1 - pct / 100)) : base;
  }
  function couponFor(code, d) {
    d = d || getDb();
    const c = String(code || '').trim().toUpperCase();
    if (!c) return null;
    const s = (d.seasons || []).find(
      (x) => x.type === 'coupon' && (x.code || '').toUpperCase() === c && seasonActive(x)
    );
    return s || null;
  }

  /* ---------- السلة ---------- */
  function cartItems() { return read(CART_KEY, []); }
  function saveCart(items) { write(CART_KEY, items); }
  function addToCart(pid, size, qty) {
    const items = cartItems();
    const found = items.find((i) => i.pid === pid && (i.size || '') === (size || ''));
    if (found) found.qty += (qty || 1);
    else items.push({ pid, size: size || '', qty: qty || 1 });
    saveCart(items);
    return items;
  }
  function setQty(idx, qty) {
    const items = cartItems();
    if (!items[idx]) return items;
    items[idx].qty = Math.max(1, Math.min(20, qty));
    saveCart(items);
    return items;
  }
  function removeItem(idx) {
    const items = cartItems();
    items.splice(idx, 1);
    saveCart(items);
    return items;
  }
  function clearCart() { saveCart([]); }
  function cartCount() { return cartItems().reduce((a, i) => a + i.qty, 0); }

  /* تحويل عناصر السلة لسطور فاتورة بالأسعار الحالية */
  function cartLines(d) {
    d = d || getDb();
    return cartItems().map((it, idx) => {
      const p = d.products.find((x) => x.id === it.pid);
      if (!p) return null;
      const sizeRow = (p.sizes || []).find((s) => s.label === it.size);
      const unit = priceOf(p, d);
      const price = sizeRow && sizeRow.price ? Math.round(sizeRow.price * (1 - discountFor(p, d) / 100)) : unit;
      return {
        idx, pid: p.id, name: p.name, size: it.size, qty: it.qty,
        price, image: p.image, line: price * it.qty
      };
    }).filter(Boolean);
  }

  /* ---------- أوردرات ---------- */
  function nextCode(d) {
    const nums = (d.orders || []).map((o) => parseInt(String(o.code).replace(/\D/g, ''), 10) || 0);
    return 'BRQ-' + ((nums.length ? Math.max.apply(null, nums) : 1000) + 1);
  }
  function addOrder(order) {
    const d = getDb();
    const o = Object.assign({ id: uid('o'), code: nextCode(d), createdAt: new Date().toISOString(), status: 'new', source: 'website' }, order);
    d.orders.unshift(o);
    saveDb(d);
    return o;
  }
  function updateOrder(id, patch) {
    const d = getDb();
    const o = d.orders.find((x) => x.id === id);
    if (o) { Object.assign(o, patch); saveDb(d); }
    return o;
  }
  function deleteOrder(id) {
    const d = getDb();
    const o = d.orders.find((x) => x.id === id);
    if (!o) return;
    d.orders = d.orders.filter((x) => x.id !== id);
    d.trash.unshift({ id: uid('t'), type: 'order', deletedAt: new Date().toISOString(), item: o });
    saveDb(d);
  }

  /* ---------- منتجات ---------- */
  function addProduct(p) {
    const d = getDb();
    const prod = Object.assign({ id: uid('p'), sizes: [], notes: {}, stock: 0, active: true, featured: false, oldPrice: 0 }, p);
    d.products.unshift(prod);
    saveDb(d);
    return prod;
  }
  function updateProduct(id, patch) {
    const d = getDb();
    const p = d.products.find((x) => x.id === id);
    if (p) { Object.assign(p, patch); saveDb(d); }
    return p;
  }
  function deleteProduct(id) {
    const d = getDb();
    const p = d.products.find((x) => x.id === id);
    if (!p) return;
    d.products = d.products.filter((x) => x.id !== id);
    d.trash.unshift({ id: uid('t'), type: 'product', deletedAt: new Date().toISOString(), item: p });
    saveDb(d);
  }
  function restoreTrash(id) {
    const d = getDb();
    const t = d.trash.find((x) => x.id === id);
    if (!t) return;
    if (t.type === 'product') d.products.unshift(t.item);
    if (t.type === 'order') d.orders.unshift(t.item);
    d.trash = d.trash.filter((x) => x.id !== id);
    saveDb(d);
  }
  function purgeTrash(id) {
    const d = getDb();
    d.trash = d.trash.filter((x) => x.id !== id);
    saveDb(d);
  }

  /* ---------- مواسم ---------- */
  function addSeason(s) {
    const d = getDb();
    const x = Object.assign({ id: uid('s'), percent: 10, excluded: [], active: true, type: 'season', code: '' }, s);
    d.seasons.unshift(x);
    saveDb(d);
    return x;
  }
  function updateSeason(id, patch) {
    const d = getDb();
    const s = d.seasons.find((x) => x.id === id);
    if (s) { Object.assign(s, patch); saveDb(d); }
    return s;
  }
  function deleteSeason(id) {
    const d = getDb();
    d.seasons = d.seasons.filter((x) => x.id !== id);
    saveDb(d);
  }

  window.DB = {
    get: getDb, save: saveDb, reset() { localStorage.removeItem(DB_KEY); localStorage.removeItem(CART_KEY); },
    products: () => getDb().products,
    product: (id) => getDb().products.find((p) => p.id === id),
    categories: () => getDb().categories,
    seasons: () => getDb().seasons,
    orders: () => getDb().orders,
    trash: () => getDb().trash,
    settings: () => getDb().settings,
    activeSeason: () => activeSeason(getDb()),
    discountFor: (p) => discountFor(p, getDb()),
    priceOf: (p) => priceOf(p, getDb()),
    couponFor: (c) => couponFor(c, getDb()),
    cartItems, addToCart, setQty, removeItem, clearCart, cartCount, cartLines,
    nextCode: () => nextCode(getDb()),
    addOrder, updateOrder, deleteOrder,
    addProduct, updateProduct, deleteProduct, restoreTrash, purgeTrash,
    addSeason, updateSeason, deleteSeason
  };

  window.U = { money, num, toAr, dateFmt, dateShort, todayISO, uid, esc, seasonActive };
})();
