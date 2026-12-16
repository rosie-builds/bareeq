/* بريق — واجهة المتجر (SPA بالهاش راوتر) */
(function () {
  const app = document.getElementById('app');
  const { money, num, esc, dateFmt, dateShort } = window.U;
  const COUPON_KEY = 'bareeq_coupon';

  const ui = { size: '', qty: 1, sort: 'featured', cat: '' };

  /* ---------- أدوات ---------- */
  function cfg() { return DB.settings(); }
  function waLink(text) {
    return 'https://wa.me/' + cfg().whatsapp + '?text=' + encodeURIComponent(text || 'مرحباً بريق، عايز أستفسر عن المنتجات');
  }
  function toast(msg) {
    const box = document.getElementById('toast');
    if (!box) return;
    box.innerHTML = '<div class="toast-msg">' + esc(msg) + '</div>';
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { box.innerHTML = ''; }, 2400);
  }
  function getCoupon() {
    const code = localStorage.getItem(COUPON_KEY) || '';
    if (!code) return null;
    const s = DB.couponFor(code);
    if (!s) { localStorage.removeItem(COUPON_KEY); return null; }
    return s;
  }
  function setCoupon(code) {
    if (!code) localStorage.removeItem(COUPON_KEY);
    else localStorage.setItem(COUPON_KEY, code);
  }
  function totals() {
    const lines = DB.cartLines();
    const sub = lines.reduce((a, l) => a + l.line, 0);
    const c = getCoupon();
    const discount = c ? Math.round((sub * c.percent) / 100) : 0;
    const s = cfg();
    const shipping = sub === 0 ? 0 : (sub - discount >= s.freeOver ? 0 : s.shipping);
    return { lines, sub, discount, shipping, total: Math.max(0, sub - discount + shipping), coupon: c };
  }

  function searchTerm() {
    const raw = (location.hash || '').replace(/^#/, '');
    const [path, query] = raw.split('?');
    const parts = path.split('/').filter(Boolean);
    if (parts[0] === 'search') {
      if (parts[1] && parts[1].indexOf('q=') === 0) return decodeURIComponent(parts[1].slice(2));
      if (query) return decodeURIComponent(query.replace(/^q=/, ''));
    }
    return '';
  }

  /* ---------- الهيدر والفوتر ---------- */
  function header(active) {
    const cats = DB.categories();
    const n = DB.cartCount();
    const q = searchTerm();
    return `
    <div class="topbar">توصيل لكل المحافظات — <b>مجاني</b> للأوردرات فوق ${money(cfg().freeOver)}</div>
    <header class="site-header">
      <div class="container header-inner">
        <a href="#/" class="brand"><span class="brand-ar">${esc(cfg().storeName)}</span><span class="brand-lat">${esc(cfg().latin)}</span></a>
        <nav class="main-nav">
          <a href="#/" class="${active === 'home' ? 'on' : ''}">الرئيسية</a>
          ${cats.map((c) => `<a href="#/c/${c.id}" class="${active === c.id ? 'on' : ''}">${esc(c.name)}</a>`).join('')}
        </nav>
        <form class="search-box" data-act="search-form" role="search">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          <input name="q" type="search" placeholder="ابحث عن عطر أو ماركة" value="${esc(q)}">
        </form>
        <a class="icon-btn cart-btn" href="#/cart">السلة <span class="cart-badge">${num(n)}</span></a>
      </div>
    </header>
    <nav class="mobile-nav">
      <a href="#/" class="${active === 'home' ? 'on' : ''}">الرئيسية</a>
      <a href="#/c/perfumes" class="${active === 'perfumes' ? 'on' : ''}">العطور</a>
      <a href="#/c/makeup" class="${active === 'makeup' ? 'on' : ''}">المكياج</a>
      <a href="#/cart" class="${active === 'cart' ? 'on' : ''}">السلة <span class="mbadge">${num(n)}</span></a>
    </nav>`;
  }

  function footer() {
    const cats = DB.categories();
    return `
    <footer class="site-footer">
      <div class="container footer-grid">
        <div class="footer-brand">
          <div class="brand"><span class="brand-ar">${esc(cfg().storeName)}</span><span class="brand-lat">${esc(cfg().latin)}</span></div>
          <p>عطور ومستحضرات مختارة بعناية، أصلية وبتغليف فاخر. توصيل لكل مصر والدفع عند الاستلام.</p>
        </div>
        <div>
          <h4>تسوق</h4>
          ${cats.map((c) => `<a href="#/c/${c.id}">${esc(c.name)}</a>`).join('')}
          <a href="#/search">كل المنتجات</a>
        </div>
        <div>
          <h4>تواصل معنا</h4>
          <a href="${waLink()}" target="_blank" rel="noopener">واتساب</a>
          <a href="#/cart">سلتك</a>
          <li>الدفع عند الاستلام أو إنستاباي</li>
          <li>استبدال خلال ١٤ يوم</li>
        </div>
      </div>
      <div class="container footer-bottom">
        <span>© ${num(new Date().getFullYear())} ${esc(cfg().storeName)} — كل الحقوق محفوظة.</span>
        <a href="admin.html">لوحة التحكم</a>
      </div>
    </footer>`;
  }

  /* ---------- كارت منتج ---------- */
  function card(p) {
    const pct = DB.discountFor(p);
    const now = DB.priceOf(p);
    const old = p.oldPrice && p.oldPrice > now ? p.oldPrice : (pct ? p.price : 0);
    const out = Number(p.stock) <= 0;
    return `
      <a class="card" href="#/p/${p.id}">
        <div class="card-media">
          <img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">
          ${pct ? `<span class="badge">-${num(pct)}%</span>` : ''}
          ${out ? '<span class="badge out">خلص</span>' : ''}
        </div>
        <div class="card-body">
          <span class="card-brand">${esc(p.brand || '')}</span>
          <h3 class="card-title">${esc(p.name)}</h3>
          <div class="price">
            <span class="price-now">${money(now)}</span>
            ${old ? `<span class="price-old">${money(old)}</span>` : ''}
          </div>
          <span class="card-stock">${out ? 'غير متوفر' : 'متوفر — ' + num(p.stock) + ' قطعة'}</span>
        </div>
      </a>`;
  }

  /* ---------- الرئيسية ---------- */
  function home() {
    const d = DB.get();
    const season = DB.activeSeason();
    const featured = d.products.filter((p) => p.active !== false && p.featured).slice(0, 8);
    const rest = d.products.filter((p) => p.active !== false && !featured.includes(p)).slice(0, 8);
    return header('home') + `
      <section class="hero">
        <div class="hero-media"><img src="images/products/p03.jpg" alt=""></div>
        <div class="container hero-inner">
          <span class="hero-kicker">مجموعة الشتاء ٢٠٢٦</span>
          <h1>عطور تُروى بالضوء</h1>
          <p>من بريق: عطور شرقية وفرنسية بثبات يدوم، ومستحضرات مختارة بعناية. تغليف فاخر وهدية جاهزة لكل مناسبة.</p>
          <div class="hero-actions">
            <a class="btn btn-gold" href="#/c/perfumes">تسوق العطور</a>
            <a class="btn btn-ghost-light" href="#/c/makeup">اكتشف المكياج</a>
          </div>
        </div>
      </section>

      <section class="section container">
        <div class="sec-head">
          <div>
            <h2 class="sec-title">الأقسام</h2>
            <p class="sec-sub">ثلاث مجموعات مختارة — كل واحدة على مزاجها.</p>
          </div>
        </div>
        <div class="cat-grid">
          ${d.categories.map((c) => `
            <a class="cat-card" href="#/c/${c.id}">
              <img src="${esc(c.image)}" alt="${esc(c.name)}" loading="lazy">
              <div class="cat-card-body"><h3>${esc(c.name)}</h3><p>${esc(c.desc || '')}</p></div>
            </a>`).join('')}
        </div>
      </section>

      ${season ? `
      <section class="container tight">
        <div class="season-banner">
          <div>
            <h3>${esc(season.name)} — خصم على المتجر</h3>
            <p>ساري من ${dateShort(season.from)} إلى ${dateShort(season.to)}${(season.excluded || []).length ? ' — بعض المنتجات مستثناة' : ''}</p>
          </div>
          <div class="season-pct">-${num(season.percent)}%</div>
          <a class="btn btn-gold" href="#/c/perfumes">اشتري دلوقتي</a>
        </div>
      </section>` : ''}

      <section class="section container">
        <div class="sec-head">
          <div><h2 class="sec-title">الأكثر مبيعاً</h2><p class="sec-sub">اللي الناس بتطلبه أكتر من غير.</p></div>
          <a class="sec-link" href="#/search">كل المنتجات</a>
        </div>
        <div class="grid-products">${featured.map(card).join('')}</div>
      </section>

      <section class="section tight container">
        <div class="sec-head"><div><h2 class="sec-title">وصل حديثاً</h2></div></div>
        <div class="grid-products">${rest.map(card).join('')}</div>
      </section>

      <section class="section container">
        <div class="features">
          <div class="feature"><div class="dot">١٠٠٪</div><h4>أصلي ومضمون</h4><p>كل المنتجات أصلية، ولو مش عاجبك ترجّعه خلال ١٤ يوم.</p></div>
          <div class="feature"><div class="dot">٢٤</div><h4>توصيل سريع</h4><p>القاهرة والجيزة خلال ٢٤–٤٨ ساعة، وباقي المحافظات ٢–٣ أيام.</p></div>
          <div class="feature"><div class="dot">₤</div><h4>دفع عند الاستلام</h4><p>استلم واتفرج الأول، وبعدين ادفع كاش أو إنستاباي.</p></div>
        </div>
      </section>
      ${footer()}`;
  }

  /* ---------- القسم / البحث ---------- */
  function listing(title, sub, products, activeCat, crumbs) {
    let list = products.slice();
    if (ui.sort === 'price-asc') list.sort((a, b) => DB.priceOf(a) - DB.priceOf(b));
    if (ui.sort === 'price-desc') list.sort((a, b) => DB.priceOf(b) - DB.priceOf(a));
    if (ui.sort === 'new') list.reverse();
    return header(activeCat) + `
      <div class="page-head">
        <div class="container">
          <div class="crumbs">${crumbs}</div>
          <h1>${esc(title)}</h1>
          ${sub ? `<p class="muted" style="margin-top:.4rem">${esc(sub)}</p>` : ''}
        </div>
      </div>
      <div class="container">
        <div class="toolbar">
          <a class="chip ${activeCat === '' ? 'on' : ''}" href="#/search">كل الأقسام</a>
          ${DB.categories().map((c) => `<a class="chip ${activeCat === c.id ? 'on' : ''}" href="#/c/${c.id}">${esc(c.name)}</a>`).join('')}
          <span style="flex:1"></span>
          <span class="muted" style="font-size:.86rem">${num(list.length)} منتج</span>
          <select class="select" data-act="sort">
            <option value="featured" ${ui.sort === 'featured' ? 'selected' : ''}>الترتيب: المميز</option>
            <option value="price-asc" ${ui.sort === 'price-asc' ? 'selected' : ''}>السعر: من الأقل</option>
            <option value="price-desc" ${ui.sort === 'price-desc' ? 'selected' : ''}>السعر: من الأعلى</option>
            <option value="new" ${ui.sort === 'new' ? 'selected' : ''}>الأحدث</option>
          </select>
        </div>
        ${list.length ? `<div class="grid-products" style="padding-bottom:4rem">${list.map(card).join('')}</div>` :
          `<div class="empty"><h3>مفيش منتجات هنا</h3><p>جرّب قسم تاني أو ابحث باسم مختلف.</p></div>`}
      </div>
      ${footer()}`;
  }

  function category(id) {
    const d = DB.get();
    const c = d.categories.find((x) => x.id === id);
    if (!c) return listing('القسم مش موجود', '', [], '', '<a href="#/">الرئيسية</a> / ٤٠٤');
    const items = d.products.filter((p) => p.active !== false && p.cat === id);
    return listing(c.name, c.desc, items, id, `<a href="#/">الرئيسية</a> / ${esc(c.name)}`);
  }

  function search(q) {
    const d = DB.get();
    const term = (q || '').trim();
    const items = d.products.filter((p) => p.active !== false && (
      !term || (p.name + ' ' + p.brand + ' ' + (p.kw || '') + ' ' + (p.desc || '')).toLowerCase().includes(term.toLowerCase())
    ));
    return listing(term ? `نتائج البحث: ${term}` : 'كل المنتجات', '', items, '', `<a href="#/">الرئيسية</a> / بحث`);
  }

  /* ---------- صفحة المنتج ---------- */
  function product(id) {
    const d = DB.get();
    const p = d.products.find((x) => x.id === id);
    if (!p) return listing('المنتج مش موجود', '', [], '', '<a href="#/">الرئيسية</a> / ٤٠٤');
    const sizes = p.sizes || [];
    const size = ui.size && sizes.some((s) => s.label === ui.size) ? ui.size : (sizes[0] ? sizes[0].label : '');
    ui.size = size;
    const pct = DB.discountFor(p);
    const now = DB.priceOf(p);
    const sizeRow = sizes.find((s) => s.label === size);
    const unit = sizeRow && sizeRow.price ? Math.round(sizeRow.price * (1 - pct / 100)) : now;
    const oldUnit = p.oldPrice && p.oldPrice > unit ? p.oldPrice : (pct ? (sizeRow ? sizeRow.price : p.price) : 0);
    const out = Number(p.stock) <= 0;
    const related = d.products.filter((x) => x.active !== false && x.cat === p.cat && x.id !== p.id).slice(0, 4);
    const catName = (d.categories.find((c) => c.id === p.cat) || {}).name || '';

    return header(p.cat) + `
      <div class="container">
        <div class="crumbs" style="padding-top:1.4rem"><a href="#/">الرئيسية</a> / <a href="#/c/${p.cat}">${esc(catName)}</a> / ${esc(p.name)}</div>
        <div class="pdp">
          <div class="pdp-media"><img src="${esc(p.image)}" alt="${esc(p.name)}"></div>
          <div>
            <span class="pdp-brand">${esc(p.brand || '')}</span>
            <h1 class="pdp-title">${esc(p.name)}</h1>
            <div class="pdp-price">
              <span class="price-now">${money(unit)}</span>
              ${oldUnit ? `<span class="price-old">${money(oldUnit)}</span>` : ''}
              ${pct ? `<span class="tag season">خصم الموسم ${num(pct)}%</span>` : ''}
            </div>
            <p class="pdp-desc">${esc(p.desc || '')}</p>
            ${sizes.length ? `
              <span class="field-label">الحجم</span>
              <div class="sizes">
                ${sizes.map((s) => `<button class="size-chip ${s.label === size ? 'on' : ''}" data-act="size" data-size="${esc(s.label)}">${esc(s.label)}</button>`).join('')}
              </div>` : ''}
            ${p.notes && (p.notes.top || p.notes.heart || p.notes.base) ? `
              <div class="notes">
                ${p.notes.top ? `<div><b>المقدمة</b><span>${esc(p.notes.top)}</span></div>` : ''}
                ${p.notes.heart ? `<div><b>القلب</b><span>${esc(p.notes.heart)}</span></div>` : ''}
                ${p.notes.base ? `<div><b>القاعدة</b><span>${esc(p.notes.base)}</span></div>` : ''}
              </div>` : ''}
            <div class="pdp-actions">
              <div class="qty">
                <button data-act="q-minus" aria-label="تقليل">−</button>
                <span>${num(ui.qty)}</span>
                <button data-act="q-plus" aria-label="زيادة">+</button>
              </div>
              <button class="btn btn-gold" data-act="add" data-pid="${p.id}" ${out ? 'disabled' : ''}>${out ? 'خلص من المخزن' : 'أضف للسلة'}</button>
              <a class="btn btn-outline" href="${waLink('مرحباً، عايز أطلب: ' + p.name + (size ? ' — ' + size : ''))}" target="_blank" rel="noopener">اطلب واتساب</a>
            </div>
            <div class="pdp-meta">
              <div><b>التوفر</b><span>${out ? 'غير متوفر حالياً' : 'متوفر — ' + num(p.stock) + ' قطعة'}</span></div>
              <div><b>الشحن</b><span>${money(cfg().shipping)} — مجاني فوق ${money(cfg().freeOver)}</span></div>
              <div><b>الدفع</b><span>عند الاستلام أو إنستاباي</span></div>
            </div>
          </div>
        </div>
      </div>
      ${related.length ? `
      <section class="section container" style="padding-top:0">
        <div class="sec-head"><div><h2 class="sec-title">ممكن يعجبك كمان</h2></div></div>
        <div class="grid-products">${related.map(card).join('')}</div>
      </section>` : ''}
      ${footer()}`;
  }

  /* ---------- السلة ---------- */
  function cart() {
    const t = totals();
    return header('cart') + `
      <div class="page-head"><div class="container"><div class="crumbs"><a href="#/">الرئيسية</a> / السلة</div><h1>سلة الشراء</h1></div></div>
      <div class="container cart-grid">
        <div class="panel">
          <div class="panel-head">${num(t.lines.length)} منتج في السلة</div>
          ${t.lines.length ? t.lines.map((l) => `
            <div class="cart-row">
              <img class="cart-thumb" src="${esc(l.image)}" alt="">
              <div>
                <div class="cart-name">${esc(l.name)}</div>
                <div class="cart-sub">${l.size ? 'الحجم: ' + esc(l.size) + ' — ' : ''}${money(l.price)} للقطعة</div>
                <div class="qty" style="margin-top:.4rem">
                  <button data-act="c-minus" data-idx="${l.idx}">−</button>
                  <span>${num(l.qty)}</span>
                  <button data-act="c-plus" data-idx="${l.idx}">+</button>
                </div>
              </div>
              <div style="text-align:end">
                <div class="cart-line">${money(l.line)}</div>
                <button class="link-btn" data-act="remove" data-idx="${l.idx}">شيل من السلة</button>
              </div>
            </div>`).join('') : `
            <div class="empty"><h3>السلة فاضية</h3><p>اختار حاجة من العطور أو المكياج وابدأ.</p><a class="btn btn-gold" href="#/c/perfumes" style="margin-top:1rem">تسوق دلوقتي</a></div>`}
        </div>
        <div class="panel">
          <div class="panel-head">ملخص الأوردر</div>
          <div class="summary">
            <div class="sum-row"><span>الإجمالي قبل الخصم</span><b>${money(t.sub)}</b></div>
            ${t.coupon ? `<div class="sum-row"><span>خصم كوبون ${esc(t.coupon.code)} (${num(t.coupon.percent)}%)</span><b style="color:var(--ok)">-${money(t.discount)}</b></div>` : ''}
            <div class="sum-row"><span>الشحن</span><b>${t.shipping ? money(t.shipping) : 'مجاني'}</b></div>
            <div class="sum-row sum-total"><span>الإجمالي</span><span>${money(t.total)}</span></div>
            <form class="coupon" data-act="coupon-form">
              <input name="code" placeholder="كود خصم" value="${esc(t.coupon ? t.coupon.code : '')}">
              <button class="btn btn-outline btn-sm" type="submit">تطبيق</button>
            </form>
            <a class="btn btn-gold btn-block" href="#/checkout" ${t.lines.length ? '' : 'style="pointer-events:none;opacity:.5"'}>إتمام الأوردر</a>
            <a class="btn btn-outline btn-block" href="${waLink('مرحباً، عايز أطلب: ' + t.lines.map((l) => l.name + (l.size ? ' (' + l.size + ')' : '') + ' ×' + l.qty).join('، '))}" target="_blank" rel="noopener">أكمل عبر واتساب</a>
            <p class="muted" style="font-size:.8rem">الدفع عند الاستلام متاح لكل المحافظات.</p>
          </div>
        </div>
      </div>
      ${footer()}`;
  }

  /* ---------- الإتمام ---------- */
  function checkout() {
    const t = totals();
    if (!t.lines.length) { location.hash = '#/cart'; return ''; }
    return header('cart') + `
      <div class="page-head"><div class="container"><div class="crumbs"><a href="#/cart">السلة</a> / إتمام الأوردر</div><h1>إتمام الأوردر</h1></div></div>
      <div class="container cart-grid">
        <form class="panel" id="checkoutForm" novalidate>
          <div class="panel-head">بيانات التوصيل</div>
          <div class="box-body" style="padding:1.3rem">
            <div class="form-grid">
              <div class="field"><label for="f-name">الاسم بالكامل</label><input id="f-name" name="name" autocomplete="name"><span class="err" data-err="name"></span></div>
              <div class="field"><label for="f-phone">رقم الموبايل</label><input id="f-phone" name="phone" inputmode="tel" placeholder="01xxxxxxxxx" autocomplete="tel"><span class="err" data-err="phone"></span></div>
              <div class="field"><label for="f-city">المحافظة</label>
                <select id="f-city" name="city">
                  <option value="">اختار المحافظة</option>
                  ${['القاهرة', 'الجيزة', 'الإسكندرية', 'المنصورة', 'طنطا', 'أسيوط', 'المنيا', 'بورسعيد', 'الإسماعيلية', 'أسوان', 'الأقصر', 'الغردقة', 'أخرى'].map((c) => `<option>${c}</option>`).join('')}
                </select><span class="err" data-err="city"></span>
              </div>
              <div class="field"><label for="f-area">المنطقة / الحي</label><input id="f-area" name="area" placeholder="مثال: الدقي"><span class="err" data-err="area"></span></div>
              <div class="field full"><label for="f-addr">العنوان بالتفصيل</label><textarea id="f-addr" name="address" rows="2" placeholder="اسم الشارع، رقم العمارة، الدور، علامة مميزة"></textarea><span class="err" data-err="address"></span></div>
              <div class="field full"><label for="f-notes">ملاحظات (اختياري)</label><input id="f-notes" name="notes" placeholder="مثال: هدية — اكتبوا كارت"></div>
              <div class="field full">
                <span class="field-label">طريقة الدفع</span>
                <div class="radio-row">
                  <label class="radio-card on" data-act="pay" data-pay="cod"><input type="radio" name="payment" value="cod" checked> الدفع عند الاستلام</label>
                  <label class="radio-card" data-act="pay" data-pay="instapay"><input type="radio" name="payment" value="instapay"> إنستاباي</label>
                </div>
              </div>
            </div>
          </div>
        </form>
        <div class="panel">
          <div class="panel-head">ملخص الأوردر</div>
          <div class="summary">
            ${t.lines.map((l) => `<div class="sum-row"><span>${esc(l.name)}${l.size ? ' — ' + esc(l.size) : ''} ×${num(l.qty)}</span><b>${money(l.line)}</b></div>`).join('')}
            ${t.coupon ? `<div class="sum-row"><span>خصم ${esc(t.coupon.code)}</span><b style="color:var(--ok)">-${money(t.discount)}</b></div>` : ''}
            <div class="sum-row"><span>الشحن</span><b>${t.shipping ? money(t.shipping) : 'مجاني'}</b></div>
            <div class="sum-row sum-total"><span>الإجمالي</span><span>${money(t.total)}</span></div>
            <button class="btn btn-gold btn-block" data-act="place-order">تأكيد الأوردر</button>
            <p class="muted" style="font-size:.8rem">بالضغط على تأكيد، الأوردر بيتسجل ويتظهر في لوحة التحكم فوراً.</p>
          </div>
        </div>
      </div>
      ${footer()}`;
  }

  function orderDone(code) {
    const o = DB.orders().find((x) => x.code === code);
    if (!o) return listing('الأوردر مش موجود', '', [], '', '<a href="#/">الرئيسية</a>');
    return header('cart') + `
      <div class="done">
        <div class="done-card">
          <div class="done-mark">✓</div>
          <h2>شكراً ${esc(o.customer.name.split(' ')[0])} — أوردرك اتسجل</h2>
          <p class="muted">هنكلمك على ${esc(o.customer.phone)} لتأكيد التوصيل.</p>
          <div class="done-code">${esc(o.code)}</div>
          <div class="done-lines">
            ${o.items.map((i) => `<div><span>${esc(i.name)}${i.size ? ' — ' + esc(i.size) : ''} ×${num(i.qty)}</span><b>${money(i.price * i.qty)}</b></div>`).join('')}
            <div><span>الشحن</span><b>${o.shipping ? money(o.shipping) : 'مجاني'}</b></div>
            ${o.discount ? `<div><span>الخصم</span><b>-${money(o.discount)}</b></div>` : ''}
            <div class="sum-total"><span>الإجمالي</span><span>${money(o.total)}</span></div>
            <div><span>الدفع</span><b>${o.payment === 'instapay' ? 'إنستاباي' : 'عند الاستلام'}</b></div>
            <div><span>العنوان</span><b>${esc(o.customer.city)} — ${esc(o.customer.address)}</b></div>
          </div>
          <div style="display:flex;gap:.7rem;justify-content:center;margin-top:1.6rem;flex-wrap:wrap">
            <a class="btn btn-gold" href="${waLink('أوردر رقم ' + o.code + ' — ' + o.customer.name)}" target="_blank" rel="noopener">ابعت الأوردر واتساب</a>
            <a class="btn btn-outline" href="#/c/perfumes">كمل تسوق</a>
          </div>
        </div>
      </div>
      ${footer()}`;
  }

  /* ---------- الراوتر ---------- */
  function render() {
    const raw = (location.hash || '#/').replace(/^#/, '');
    const [path, query] = raw.split('?');
    const parts = path.split('/').filter(Boolean);
    let html = '';
    let after = null;

    if (parts.length === 0) html = home();
    else if (parts[0] === 'c' && parts[1]) { ui.cat = parts[1]; html = category(parts[1]); }
    else if (parts[0] === 'p' && parts[1]) html = product(parts[1]);
    else if (parts[0] === 'cart') html = cart();
    else if (parts[0] === 'checkout') html = checkout();
    else if (parts[0] === 'order' && parts[1]) html = orderDone(decodeURIComponent(parts[1]));
    else if (parts[0] === 'search') {
      html = search(searchTerm());
    }
    else html = listing('الصفحة مش موجودة', '', [], '', '<a href="#/">الرئيسية</a>');

    app.innerHTML = html;
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    if (after) after();
  }

  /* ---------- الأحداث ---------- */
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.getAttribute('data-act');

    if (act === 'size') { ui.size = el.getAttribute('data-size'); ui.qty = 1; render(); }
    if (act === 'q-plus') { ui.qty = Math.min(10, ui.qty + 1); render(); }
    if (act === 'q-minus') { ui.qty = Math.max(1, ui.qty - 1); render(); }
    if (act === 'add') {
      const pid = el.getAttribute('data-pid');
      const p = DB.product(pid);
      if (!p) return;
      DB.addToCart(pid, ui.size || '', ui.qty || 1);
      ui.qty = 1;
      toast('اتضاف للسلة — ' + p.name);
      const badge = document.querySelector('.cart-badge');
      if (badge) badge.textContent = DB.cartCount();
      if (location.hash.startsWith('#/p/')) render();
    }
    if (act === 'c-plus' || act === 'c-minus') {
      const idx = Number(el.getAttribute('data-idx'));
      const cur = DB.cartItems()[idx];
      if (!cur) return;
      DB.setQty(idx, cur.qty + (act === 'c-plus' ? 1 : -1));
      render();
    }
    if (act === 'remove') {
      DB.removeItem(Number(el.getAttribute('data-idx')));
      toast('اتشال من السلة');
      render();
    }
    if (act === 'pay') {
      document.querySelectorAll('.radio-card').forEach((r) => r.classList.remove('on'));
      el.classList.add('on');
      const input = el.querySelector('input');
      if (input) input.checked = true;
    }
    if (act === 'place-order') {
      const form = document.getElementById('checkoutForm');
      if (form) submitOrder(form);
    }
  });

  document.addEventListener('submit', (e) => {
    const form = e.target;
    const act = form.getAttribute('data-act');
    if (act === 'search-form') {
      e.preventDefault();
      const q = new FormData(form).get('q') || '';
      location.hash = '#/search/q=' + encodeURIComponent(q);
    }
    if (act === 'coupon-form') {
      e.preventDefault();
      const code = String(new FormData(form).get('code') || '').trim();
      const c = DB.couponFor(code);
      if (!code) { setCoupon(''); toast('الكوبون اتشال'); }
      else if (!c) { toast('الكود غلط أو منتهي'); }
      else { setCoupon(c.code); toast('الكوبون اتطبق: خصم ' + c.percent + '%'); }
      render();
    }
  });

  document.addEventListener('change', (e) => {
    if (e.target.getAttribute('data-act') === 'sort') { ui.sort = e.target.value; render(); }
  });

  function submitOrder(form) {
    const fd = new FormData(form);
    const v = (k) => String(fd.get(k) || '').trim();
    const errs = {};
    if (v('name').length < 3) errs.name = 'اكتب الاسم بالكامل';
    if (!/^01[0-9]{9}$/.test(v('phone'))) errs.phone = 'رقم موبايل مصري ١١ رقم يبدأ بـ 01';
    if (!v('city')) errs.city = 'اختار المحافظة';
    if (v('address').length < 8) errs.address = 'اكتب العنوان بالتفصيل (شارع ورقم عمارة)';
    document.querySelectorAll('[data-err]').forEach((s) => { s.textContent = errs[s.getAttribute('data-err')] || ''; });
    if (Object.keys(errs).length) {
      toast('راجع البيانات الناقصة');
      return;
    }
    const t = totals();
    if (!t.lines.length) { location.hash = '#/cart'; return; }
    const order = DB.addOrder({
      source: 'website',
      status: 'new',
      customer: {
        name: v('name'), phone: v('phone'), city: v('city'),
        address: (v('area') ? v('area') + '، ' : '') + v('address'), notes: v('notes')
      },
      items: t.lines.map((l) => ({ pid: l.pid, name: l.name, size: l.size, qty: l.qty, price: l.price, image: l.image })),
      subtotal: t.sub, shipping: t.shipping, discount: t.discount,
      coupon: t.coupon ? t.coupon.code : '', total: t.total,
      payment: v('payment') || 'cod'
    });
    DB.clearCart();
    setCoupon('');
    location.hash = '#/order/' + order.code;
  }

  window.addEventListener('hashchange', render);
  render();
})();
