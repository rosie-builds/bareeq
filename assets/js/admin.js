/* بريق — لوحة التحكم (SPA بالهاش راوتر) */
(function () {
  const view = document.getElementById('adminView');
  const side = document.getElementById('sideNav');
  const { money, num, esc, dateFmt, dateShort, todayISO } = window.U;

  const IMAGES = Array.from({ length: 11 }, (_, i) => 'images/products/p' + String(i + 1).padStart(2, '0') + '.jpg');
  const STATUS = {
    new: { label: 'جديد', cls: 'new' },
    confirmed: { label: 'مؤكد', cls: 'confirmed' },
    shipped: { label: 'تم الشحن', cls: 'shipped' },
    delivered: { label: 'تم التسليم', cls: 'delivered' },
    cancelled: { label: 'ملغي', cls: 'cancelled' }
  };
  const SOURCE = {
    website: { label: 'الموقع', cls: 'website' },
    whatsapp: { label: 'واتساب', cls: 'whatsapp' }
  };
  const st = { ordersFilter: 'all', ordersStatus: 'all', q: '' };

  function toast(msg) {
    const box = document.getElementById('toast');
    box.innerHTML = '<div class="toast-msg">' + esc(msg) + '</div>';
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { box.innerHTML = ''; }, 2400);
  }
  const statusTag = (s) => `<span class="status ${(STATUS[s] || STATUS.new).cls}">${(STATUS[s] || STATUS.new).label}</span>`;
  const sourceTag = (s) => `<span class="tag ${(SOURCE[s] || SOURCE.website).cls}">${(SOURCE[s] || SOURCE.website).label}</span>`;
  const catName = (id) => (DB.categories().find((c) => c.id === id) || {}).name || '—';

  /* ---------- القائمة الجانبية ---------- */
  function nav(active) {
    const d = DB.get();
    const newCount = d.orders.filter((o) => o.status === 'new').length;
    const links = [
      ['dashboard', '#/dashboard', 'لوحة التحكم', ''],
      ['orders', '#/orders', 'الأوردرات', newCount ? newCount : ''],
      ['products', '#/products', 'المنتجات', d.products.length],
      ['trash', '#/trash', 'المحذوفات', d.trash.length ? d.trash.length : ''],
      ['seasons', '#/seasons', 'المواسم والخصومات', '']
    ];
    side.innerHTML = `
      <div class="side-brand">
        <span class="brand-ar">${esc(d.settings.storeName)}</span>
        <span class="brand-lat">${esc(d.settings.latin)}</span>
        <span class="side-tag">لوحة التحكم</span>
      </div>
      <nav class="side-nav">
        ${links.map(([id, href, label, count]) => `
          <a class="side-link ${active === id ? 'on' : ''}" href="${href}">
            <span>${label}</span>${count !== '' ? `<span class="count">${num(count)}</span>` : ''}
          </a>`).join('')}
      </nav>
      <div class="side-foot">
        <a href="index.html" target="_blank" rel="noopener">← عرض المتجر</a>
        <span>البيانات محفوظة على الجهاز (localStorage)</span>
      </div>`;
  }

  function head(title, sub, actions) {
    return `<div class="admin-head">
      <div><h1>${esc(title)}</h1>${sub ? `<p>${esc(sub)}</p>` : ''}</div>
      <div class="admin-actions">${actions || ''}</div>
    </div>`;
  }

  /* ---------- لوحة التحكم ---------- */
  function dashboard() {
    const d = DB.get();
    const live = d.orders.filter((o) => o.status !== 'cancelled');
    const revenue = live.reduce((a, o) => a + o.total, 0);
    const avg = live.length ? Math.round(revenue / live.length) : 0;
    const newCount = d.orders.filter((o) => o.status === 'new').length;
    const waCount = d.orders.filter((o) => o.source === 'whatsapp').length;
    const siteCount = d.orders.length - waCount;

    const qty = {};
    d.orders.filter((o) => o.status !== 'cancelled').forEach((o) => {
      o.items.forEach((i) => { qty[i.name] = (qty[i.name] || 0) + i.qty; });
    });
    const top = Object.entries(qty).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const maxQty = top.length ? top[0][1] : 1;
    const lowStock = d.products.filter((p) => Number(p.stock) <= 5).slice(0, 5);
    const season = DB.activeSeason();

    return head('لوحة التحكم', 'نظرة سريعة على المتجر النهاردة', `<a class="btn btn-gold btn-sm" href="#/order-new">+ أوردر جديد</a>`) + `
      <div class="stat-grid">
        <div class="stat-card"><div class="k">إجمالي الأوردرات</div><div class="v">${num(d.orders.length)}</div><div class="d">${num(newCount)} جديد محتاج تأكيد</div></div>
        <div class="stat-card gold"><div class="k">الإيراد (بدون الملغي)</div><div class="v">${money(revenue)}</div><div class="d" style="color:#c8b48c">${num(live.length)} أوردر</div></div>
        <div class="stat-card"><div class="k">متوسط الأوردر</div><div class="v">${money(avg)}</div><div class="d">مصدر: ${num(siteCount)} موقع / ${num(waCount)} واتساب</div></div>
        <div class="stat-card"><div class="k">المنتجات النشطة</div><div class="v">${num(d.products.filter((p) => p.active !== false).length)}</div><div class="d">${num(d.products.length)} إجمالي</div></div>
      </div>

      <div style="display:grid;grid-template-columns:1.4fr 1fr;gap:1.2rem" class="dash-cols">
        <div class="panel-box">
          <div class="box-head"><h2>آخر الأوردرات</h2><a class="sec-link" href="#/orders">كل الأوردرات</a></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>الكود</th><th>العميل</th><th>المصدر</th><th class="num">الإجمالي</th><th>الحالة</th></tr></thead>
              <tbody>
                ${d.orders.slice(0, 5).map((o) => `
                  <tr>
                    <td><a href="#/orders" style="color:var(--gold-d)">${esc(o.code)}</a><div class="t-sub">${dateShort(o.createdAt)}</div></td>
                    <td>${esc(o.customer.name)}<div class="t-sub">${esc(o.customer.city)}</div></td>
                    <td>${sourceTag(o.source)}</td>
                    <td class="num">${money(o.total)}</td>
                    <td>${statusTag(o.status)}</td>
                  </tr>`).join('') || '<tr><td colspan="5" class="muted">مفيش أوردرات لسه</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <div class="panel-box">
            <div class="box-head"><h2>أعلى المنتجات</h2></div>
            <div class="box-body bars">
              ${top.map(([name, n]) => `
                <div class="bar-item">
                  <div class="bar-label"><span>${esc(name)}</span><b>${num(n)}</b></div>
                  <div class="bar-track"><div class="bar-fill" style="width:${Math.max(6, Math.round((n / maxQty) * 100))}%"></div></div>
                </div>`).join('') || '<p class="muted">مفيش مبيعات بعد</p>'}
            </div>
          </div>
          <div class="panel-box">
            <div class="box-head"><h2>مخزون قريب يخلص</h2></div>
            <div class="box-body" style="display:grid;gap:.55rem;font-size:.88rem">
              ${lowStock.map((p) => `<div style="display:flex;justify-content:space-between;gap:.5rem"><span>${esc(p.name)}</span><b style="color:${p.stock <= 3 ? 'var(--bad)' : 'var(--warn)'}">${p.stock}</b></div>`).join('') || '<p class="muted">المخزون كويس</p>'}
            </div>
          </div>
          <div class="panel-box">
            <div class="box-head"><h2>الموسم الشغّال</h2></div>
            <div class="box-body">
              ${season ? `<div style="display:flex;justify-content:space-between;align-items:center;gap:.5rem"><div><b>${esc(season.name)}</b><div class="t-sub">${dateShort(season.from)} — ${dateShort(season.to)}</div></div><span class="season-pct" style="font-size:1.6rem">-${season.percent}%</span></div>
                <a class="sec-link" href="#/seasons" style="display:inline-block;margin-top:.6rem">إدارة المواسم</a>`
                : '<p class="muted">مفيش موسم شغّال دلوقتي — <a class="sec-link" href="#/seasons">أضف واحد</a></p>'}
            </div>
          </div>
        </div>
      </div>`;
  }

  /* ---------- الأوردرات ---------- */
  function orders() {
    let list = DB.orders().slice();
    if (st.ordersFilter !== 'all') list = list.filter((o) => o.source === st.ordersFilter);
    if (st.ordersStatus !== 'all') list = list.filter((o) => o.status === st.ordersStatus);
    if (st.q) {
      const q = st.q.toLowerCase();
      list = list.filter((o) => (o.code + ' ' + o.customer.name + ' ' + o.customer.phone).toLowerCase().includes(q));
    }
    const chip = (key, val, label, group) => `<button class="chip ${st[group] === val ? 'on' : ''}" data-act="filter" data-group="${group}" data-val="${val}">${label}</button>`;
    return head('الأوردرات', num(DB.orders().length) + ' أوردر — من الموقع ومن واتساب', `<a class="btn btn-gold btn-sm" href="#/order-new">+ أوردر واتساب</a>`) + `
      <div class="panel-box">
        <div class="box-head" style="flex-wrap:wrap;gap:.6rem">
          <div class="filters">
            ${chip('f', 'all', 'كل المصادر', 'ordersFilter')}
            ${chip('f', 'website', 'الموقع', 'ordersFilter')}
            ${chip('f', 'whatsapp', 'واتساب', 'ordersFilter')}
            <span style="width:1px;height:18px;background:var(--line)"></span>
            ${chip('f', 'all', 'كل الحالات', 'ordersStatus')}
            ${Object.keys(STATUS).map((k) => chip('f', k, STATUS[k].label, 'ordersStatus')).join('')}
          </div>
          <input class="select" style="min-width:200px" placeholder="ابحث بالكود أو الرقم" value="${esc(st.q)}" data-act="search-orders">
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>الكود</th><th>العميل</th><th>المصدر</th><th>المنتجات</th><th class="num">الإجمالي</th><th>الحالة</th><th>التاريخ</th><th></th></tr></thead>
            <tbody>
              ${list.map((o) => `
                <tr>
                  <td><b>${esc(o.code)}</b></td>
                  <td>${esc(o.customer.name)}<div class="t-sub">${esc(o.customer.phone)} — ${esc(o.customer.city)}</div></td>
                  <td>${sourceTag(o.source)}</td>
                  <td>${num(o.items.reduce((a, i) => a + i.qty, 0))} قطعة<div class="t-sub">${esc(o.items.map((i) => i.name).join('، ')).slice(0, 46)}</div></td>
                  <td class="num">${money(o.total)}</td>
                  <td>${statusTag(o.status)}</td>
                  <td class="t-sub">${dateShort(o.createdAt)}</td>
                  <td><div class="row-actions">
                    <button class="mini-btn" data-act="view-order" data-id="${o.id}">تفاصيل</button>
                    <button class="mini-btn danger" data-act="del-order" data-id="${o.id}">حذف</button>
                  </div></td>
                </tr>`).join('') || '<tr><td colspan="8" class="muted">مفيش أوردرات بالفلتر ده</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function orderModal(id) {
    const o = DB.orders().find((x) => x.id === id);
    if (!o) return;
    const body = `
      <div class="kv">
        <dt>الكود</dt><dd><b>${esc(o.code)}</b> — ${dateFmt(o.createdAt)}</dd>
        <dt>العميل</dt><dd>${esc(o.customer.name)} — ${esc(o.customer.phone)}</dd>
        <dt>العنوان</dt><dd>${esc(o.customer.city)} — ${esc(o.customer.address)}</dd>
        ${o.customer.notes ? `<dt>ملاحظات</dt><dd>${esc(o.customer.notes)}</dd>` : ''}
        <dt>المصدر</dt><dd>${sourceTag(o.source)}</dd>
        <dt>الدفع</dt><dd>${o.payment === 'instapay' ? 'إنستاباي' : 'عند الاستلام'}</dd>
      </div>
      <table>
        <thead><tr><th>المنتج</th><th>المقاس</th><th class="num">الكمية</th><th class="num">السعر</th></tr></thead>
        <tbody>
          ${o.items.map((i) => `<tr><td>${esc(i.name)}</td><td>${esc(i.size || '—')}</td><td class="num">${num(i.qty)}</td><td class="num">${money(i.price * i.qty)}</td></tr>`).join('')}
        </tbody>
      </table>
      <div style="display:grid;gap:.35rem;font-size:.92rem">
        <div style="display:flex;justify-content:space-between"><span class="muted">الإجمالي قبل الخصم</span><b>${money(o.subtotal)}</b></div>
        ${o.discount ? `<div style="display:flex;justify-content:space-between"><span class="muted">خصم ${esc(o.coupon || '')}</span><b style="color:var(--ok)">-${money(o.discount)}</b></div>` : ''}
        <div style="display:flex;justify-content:space-between"><span class="muted">الشحن</span><b>${o.shipping ? money(o.shipping) : 'مجاني'}</b></div>
        <div style="display:flex;justify-content:space-between;font-size:1.1rem"><span>الإجمالي</span><b>${money(o.total)}</b></div>
      </div>
      <div>
        <span class="field-label">تغيير حالة الأوردر</span>
        <div style="display:flex;gap:.4rem;flex-wrap:wrap">
          ${Object.keys(STATUS).map((k) => `<button class="mini-btn ${o.status === k ? 'on' : ''}" data-act="set-status" data-id="${o.id}" data-status="${k}" style="${o.status === k ? 'border-color:var(--gold);color:var(--gold-d)' : ''}">${STATUS[k].label}</button>`).join('')}
        </div>
      </div>
      <div style="display:flex;gap:.5rem;justify-content:flex-end">
        <a class="btn btn-outline btn-sm" href="https://wa.me/2${esc(o.customer.phone.replace(/^0/, ''))}?text=${encodeURIComponent('مرحباً ' + o.customer.name + '، بخصوص أوردر ' + o.code)}" target="_blank" rel="noopener">واتساب العميل</a>
        <button class="btn btn-dark btn-sm" data-act="close-modal">إغلاق</button>
      </div>`;
    openModal('أوردر ' + o.code, body);
  }

  /* ---------- أوردر جديد (واتساب) ---------- */
  function orderNew() {
    const products = DB.products().filter((p) => p.active !== false);
    return head('أوردر جديد', 'لتسجيل أوردر جاي من واتساب أو التليفون', `<a class="btn btn-outline btn-sm" href="#/orders">رجوع للأوردرات</a>`) + `
      <form class="form-card" id="newOrderForm">
        <h2>بيانات العميل</h2>
        <div class="form-grid">
          <div class="field"><label>الاسم</label><input name="name" required></div>
          <div class="field"><label>الموبايل</label><input name="phone" inputmode="tel" placeholder="01xxxxxxxxx" required></div>
          <div class="field"><label>المحافظة</label><input name="city" required></div>
          <div class="field"><label>العنوان</label><input name="address" required></div>
          <div class="field full"><label>ملاحظات</label><input name="notes"></div>
        </div>
        <h2 style="margin-top:1.6rem">المنتجات</h2>
        <div id="itemsBox" style="display:grid;gap:.5rem"></div>
        <button type="button" class="btn btn-outline btn-sm" data-act="add-line" style="margin-top:.6rem">+ ضيف منتج</button>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:1.2rem;border-top:1px solid var(--line);padding-top:1rem">
          <div>الإجمالي: <b id="newTotal">0 ج.م</b></div>
          <button class="btn btn-gold" type="submit">حفظ الأوردر</button>
        </div>
        <div class="note-box" style="margin-top:1rem">الأوردر هيتسجل بمصدر «واتساب» ويظهر في الداشبورد على طول.</div>
      </form>`;
  }

  function lineRow(products) {
    return `<div class="size-row" data-line style="grid-template-columns:1fr 110px 40px">
      <select class="select" data-line-pid style="border-radius:4px;width:100%">
        ${products.map((p) => `<option value="${p.id}">${esc(p.name)} — ${money(DB.priceOf(p))}</option>`).join('')}
      </select>
      <input class="select" data-line-qty type="number" min="1" value="1" style="border-radius:4px;width:100%">
      <button type="button" class="mini-btn danger" data-act="del-line">×</button>
    </div>`;
  }

  function refreshNewTotal() {
    const box = document.getElementById('itemsBox');
    if (!box) return;
    let total = 0;
    box.querySelectorAll('[data-line]').forEach((row) => {
      const pid = row.querySelector('[data-line-pid]').value;
      const qty = Number(row.querySelector('[data-line-qty]').value) || 1;
      const p = DB.product(pid);
      if (p) total += DB.priceOf(p) * qty;
    });
    const el = document.getElementById('newTotal');
    if (el) el.textContent = money(total);
  }

  /* ---------- المنتجات ---------- */
  function products() {
    const list = DB.products();
    return head('المنتجات', num(list.length) + ' منتج في المتجر', `<a class="btn btn-gold btn-sm" href="#/product/new">+ منتج جديد</a>`) + `
      <div class="panel-box">
        <div class="table-wrap">
          <table>
            <thead><tr><th>المنتج</th><th>القسم</th><th class="num">السعر</th><th class="num">المخزون</th><th>مميز</th><th>الحالة</th><th></th></tr></thead>
            <tbody>
              ${list.map((p) => `
                <tr>
                  <td><div class="t-prod"><img class="t-thumb" src="${esc(p.image)}" alt=""><div><div class="t-name">${esc(p.name)}</div><div class="t-sub">${esc(p.brand || '')}${(p.sizes || []).length ? ' — ' + num(p.sizes.length) + ' مقاس' : ''}</div></div></div></td>
                  <td>${esc(catName(p.cat))}</td>
                  <td class="num">${money(DB.priceOf(p))}${DB.discountFor(p) ? `<div class="t-sub">قبل: ${money(p.price)}</div>` : ''}</td>
                  <td class="num">${num(p.stock)}</td>
                  <td>${p.featured ? '<span class="tag season">مميز</span>' : '<span class="t-sub">—</span>'}</td>
                  <td>${p.active !== false ? '<span class="status delivered">ظاهر</span>' : '<span class="status cancelled">مخفي</span>'}</td>
                  <td><div class="row-actions">
                    <a class="mini-btn" href="#/product/${p.id}">تعديل</a>
                    <button class="mini-btn" data-act="toggle-prod" data-id="${p.id}">${p.active !== false ? 'إخفاء' : 'إظهار'}</button>
                    <button class="mini-btn danger" data-act="del-prod" data-id="${p.id}">حذف</button>
                  </div></td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function productForm(id) {
    const p = id ? DB.product(id) : null;
    if (id && !p) return head('المنتج مش موجود', '', '');
    const cur = p || { name: '', brand: 'بريق', cat: 'perfumes', price: '', oldPrice: 0, stock: 10, image: IMAGES[0], desc: '', notes: {}, sizes: [], featured: false, active: true };
    const imgs = Array.from(new Set(IMAGES.concat(DB.products().map((x) => x.image))));
    return head(p ? 'تعديل منتج' : 'منتج جديد', p ? p.name : 'أضف منتج جديد للمتجر', `<a class="btn btn-outline btn-sm" href="#/products">رجوع</a>`) + `
      <form class="form-card" id="productForm" data-id="${p ? p.id : ''}">
        <div class="form-grid">
          <div class="field"><label>اسم المنتج</label><input name="name" value="${esc(cur.name)}" required></div>
          <div class="field"><label>الماركة</label><input name="brand" value="${esc(cur.brand)}"></div>
          <div class="field"><label>القسم</label>
            <select name="cat">${DB.categories().map((c) => `<option value="${c.id}" ${cur.cat === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
          </div>
          <div class="field"><label>المخزون</label><input name="stock" type="number" min="0" value="${cur.stock}"></div>
          <div class="field"><label>السعر (ج.م)</label><input name="price" type="number" min="0" value="${cur.price}"></div>
          <div class="field"><label>السعر قبل الخصم (اختياري)</label><input name="oldPrice" type="number" min="0" value="${cur.oldPrice || 0}"></div>
          <div class="field full"><label>الوصف</label><textarea name="desc" rows="3">${esc(cur.desc || '')}</textarea></div>
          <div class="field"><label>المقدمة</label><input name="top" value="${esc((cur.notes || {}).top || '')}"></div>
          <div class="field"><label>القلب</label><input name="heart" value="${esc((cur.notes || {}).heart || '')}"></div>
          <div class="field full"><label>القاعدة</label><input name="base" value="${esc((cur.notes || {}).base || '')}"></div>
        </div>

        <h2 style="margin-top:1.6rem">المقاسات والأسعار</h2>
        <div id="sizesBox">
          ${(cur.sizes || []).map((s) => `
            <div class="size-row" data-size-row>
              <input class="select" style="border-radius:4px" data-size-label placeholder="50 مل" value="${esc(s.label)}">
              <input class="select" style="border-radius:4px" data-size-price type="number" placeholder="2200" value="${s.price}">
              <button type="button" class="mini-btn danger" data-act="del-size">×</button>
            </div>`).join('')}
        </div>
        <button type="button" class="btn btn-outline btn-sm" data-act="add-size">+ ضيف مقاس</button>

        <h2 style="margin-top:1.6rem">الصورة</h2>
        <div class="img-picker" id="imgPicker">
          ${imgs.map((src) => `<button type="button" class="img-pick ${cur.image === src ? 'on' : ''}" data-act="pick-img" data-src="${esc(src)}"><img src="${esc(src)}" alt=""></button>`).join('')}
        </div>
        <div class="field" style="margin-top:.8rem;max-width:340px"><label>أو ارفع صورة من جهازك</label><input type="file" accept="image/*" data-act="upload-img"></div>
        <input type="hidden" name="image" value="${esc(cur.image)}">

        <div style="display:flex;gap:1.4rem;margin-top:1.4rem;flex-wrap:wrap">
          <label class="radio-card ${cur.featured ? 'on' : ''}"><input type="checkbox" name="featured" ${cur.featured ? 'checked' : ''}> منتج مميز (يظهر في الرئيسية)</label>
          <label class="radio-card ${cur.active !== false ? 'on' : ''}"><input type="checkbox" name="active" ${cur.active !== false ? 'checked' : ''}> ظاهر في المتجر</label>
        </div>

        <div style="display:flex;gap:.6rem;margin-top:1.6rem;border-top:1px solid var(--line);padding-top:1.2rem">
          <button class="btn btn-gold" type="submit">${p ? 'حفظ التعديلات' : 'إضافة المنتج'}</button>
          ${p ? `<button type="button" class="btn btn-outline" data-act="del-prod" data-id="${p.id}" style="color:var(--bad);border-color:#e3bcbc">حذف المنتج</button>` : ''}
        </div>
      </form>`;
  }

  /* ---------- المحذوفات ---------- */
  function trash() {
    const list = DB.trash();
    return head('المحذوفات', 'كل حاجة اتحذفت — تقدر ترجعها أو تمسحها نهائي', '') + `
      <div class="panel-box">
        <div class="table-wrap">
          <table>
            <thead><tr><th>النوع</th><th>الاسم</th><th>تاريخ الحذف</th><th></th></tr></thead>
            <tbody>
              ${list.map((t) => `
                <tr>
                  <td>${t.type === 'product' ? '<span class="tag gray">منتج</span>' : '<span class="tag gray">أوردر</span>'}</td>
                  <td>${t.type === 'product' ? esc(t.item.name) : esc(t.item.code + ' — ' + t.item.customer.name)}</td>
                  <td class="t-sub">${dateFmt(t.deletedAt)}</td>
                  <td><div class="row-actions">
                    <button class="mini-btn" data-act="restore" data-id="${t.id}">رجّعه</button>
                    <button class="mini-btn danger" data-act="purge" data-id="${t.id}">مسح نهائي</button>
                  </div></td>
                </tr>`).join('') || '<tr><td colspan="4" class="muted">المحذوفات فاضية</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  /* ---------- المواسم ---------- */
  function seasonState(s) {
    const t = todayISO();
    if (!s.active) return '<span class="tag gray">متوقف</span>';
    if (t < s.from) return '<span class="status confirmed">لم يبدأ</span>';
    if (t > s.to) return '<span class="status cancelled">منتهي</span>';
    return '<span class="status delivered">شغّال</span>';
  }

  function seasons() {
    const list = DB.seasons();
    return head('المواسم والخصومات', 'خصومات بتتفعل لوحدها في الفترة المحددة', `<button class="btn btn-gold btn-sm" data-act="new-season">+ موسم / كوبون</button>`) + `
      <div class="panel-box">
        <div class="table-wrap">
          <table>
            <thead><tr><th>الاسم</th><th>النوع</th><th class="num">النسبة</th><th>من</th><th>إلى</th><th>مستثنى</th><th>الحالة</th><th></th></tr></thead>
            <tbody>
              ${list.map((s) => `
                <tr>
                  <td><b>${esc(s.name)}</b>${s.code ? `<div class="t-sub">كود: ${esc(s.code)}</div>` : ''}</td>
                  <td>${s.type === 'coupon' ? '<span class="tag coupon">كوبون</span>' : '<span class="tag season">موسم</span>'}</td>
                  <td class="num">${num(s.percent)}%</td>
                  <td class="t-sub">${dateShort(s.from)}</td>
                  <td class="t-sub">${dateShort(s.to)}</td>
                  <td>${num((s.excluded || []).length)} منتج</td>
                  <td>${seasonState(s)}</td>
                  <td><div class="row-actions">
                    <button class="mini-btn" data-act="edit-season" data-id="${s.id}">تعديل</button>
                    <button class="mini-btn" data-act="toggle-season" data-id="${s.id}">${s.active ? 'إيقاف' : 'تشغيل'}</button>
                    <button class="mini-btn danger" data-act="del-season" data-id="${s.id}">حذف</button>
                  </div></td>
                </tr>`).join('') || '<tr><td colspan="8" class="muted">مفيش مواسم</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
      <div class="note-box" style="margin-top:1rem">الخصم بيتحسب تلقائي على أسعار المتجر طول ما اليوم داخل الفترة والموسم شغّال. الكوبونات بتتطبق في صفحة السلة.</div>`;
  }

  function seasonModal(id) {
    const s = id ? DB.seasons().find((x) => x.id === id) : null;
    const cur = s || { name: '', type: 'season', percent: 10, code: '', from: todayISO(), to: todayISO(), excluded: [], active: true };
    openModal(s ? 'تعديل ' + s.name : 'موسم / كوبون جديد', `
      <form id="seasonForm" data-id="${s ? s.id : ''}">
        <div class="form-grid">
          <div class="field full"><label>الاسم</label><input name="name" value="${esc(cur.name)}" required></div>
          <div class="field"><label>النوع</label><select name="type">
            <option value="season" ${cur.type === 'season' ? 'selected' : ''}>موسم (خصم تلقائي)</option>
            <option value="coupon" ${cur.type === 'coupon' ? 'selected' : ''}>كوبون (بكود)</option>
          </select></div>
          <div class="field"><label>النسبة %</label><input name="percent" type="number" min="1" max="90" value="${cur.percent}"></div>
          <div class="field"><label>من تاريخ</label><input name="from" type="date" value="${cur.from}"></div>
          <div class="field"><label>إلى تاريخ</label><input name="to" type="date" value="${cur.to}"></div>
          <div class="field full"><label>كود الكوبون (للكوبون بس)</label><input name="code" value="${esc(cur.code || '')}" placeholder="WELCOME10"></div>
        </div>
        <div style="margin-top:1rem">
          <span class="field-label">منتجات مستثناة من الخصم</span>
          <div class="check-list">
            ${DB.products().map((p) => `<label><input type="checkbox" name="excluded" value="${p.id}" ${(cur.excluded || []).includes(p.id) ? 'checked' : ''}> ${esc(p.name)}</label>`).join('')}
          </div>
        </div>
        <label class="radio-card ${cur.active ? 'on' : ''}" style="margin-top:1rem"><input type="checkbox" name="active" ${cur.active ? 'checked' : ''}> شغّال</label>
        <div style="display:flex;gap:.6rem;justify-content:flex-end;margin-top:1.2rem">
          <button type="button" class="btn btn-outline btn-sm" data-act="close-modal">إلغاء</button>
          <button class="btn btn-gold btn-sm" type="submit">حفظ</button>
        </div>
      </form>`);
  }

  /* ---------- مودال ---------- */
  function openModal(title, body) {
    const m = document.getElementById('modal');
    m.innerHTML = `<div class="modal-back" data-act="backdrop"><div class="modal-card">
      <div class="modal-head"><h3>${esc(title)}</h3><button class="mini-btn" data-act="close-modal">×</button></div>
      <div class="modal-body">${body}</div>
    </div></div>`;
  }
  function closeModal() { document.getElementById('modal').innerHTML = ''; }

  /* ---------- الراوتر ---------- */
  function render() {
    const raw = (location.hash || '#/dashboard').replace(/^#/, '');
    const parts = raw.split('/').filter(Boolean);
    let html = '';
    const p0 = parts[0] || 'dashboard';
    nav(p0);

    if (p0 === 'dashboard') html = dashboard();
    else if (p0 === 'orders') html = orders();
    else if (p0 === 'order-new') html = orderNew();
    else if (p0 === 'products') html = products();
    else if (p0 === 'product') html = productForm(parts[1] === 'new' ? null : parts[1]);
    else if (p0 === 'trash') html = trash();
    else if (p0 === 'seasons') html = seasons();
    else html = dashboard();

    view.innerHTML = html;

    if (p0 === 'order-new') {
      const box = document.getElementById('itemsBox');
      box.innerHTML = lineRow(DB.products());
      refreshNewTotal();
      box.addEventListener('change', refreshNewTotal);
      box.addEventListener('input', refreshNewTotal);
    }
  }

  /* ---------- الأحداث ---------- */
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.getAttribute('data-act');
    const id = el.getAttribute('data-id');

    if (act === 'backdrop' && e.target === el) { closeModal(); return; }
    if (act === 'close-modal') { closeModal(); return; }

    if (act === 'filter') { st[el.getAttribute('data-group')] = el.getAttribute('data-val'); render(); }
    if (act === 'view-order') orderModal(id);
    if (act === 'set-status') { DB.updateOrder(id, { status: el.getAttribute('data-status') }); closeModal(); toast('اتحدثت حالة الأوردر'); render(); }
    if (act === 'del-order') {
      if (confirm('تحذف الأوردر؟ هيروح للمحذوفات.')) { DB.deleteOrder(id); toast('الأوردر اتشال'); render(); }
    }
    if (act === 'toggle-prod') {
      const p = DB.product(id);
      DB.updateProduct(id, { active: !(p.active !== false) });
      render();
    }
    if (act === 'del-prod') {
      if (confirm('تحذف المنتج؟ هيروح للمحذوفات وتقدر ترجعه.')) {
        DB.deleteProduct(id);
        toast('المنتج اتشال');
        if (location.hash.includes('#/product/')) location.hash = '#/products'; else render();
      }
    }
    if (act === 'restore') { DB.restoreTrash(id); toast('اترجع'); render(); }
    if (act === 'purge') {
      if (confirm('مسح نهائي؟ مفيش رجوع بعدها.')) { DB.purgeTrash(id); toast('اتمسح نهائي'); render(); }
    }
    if (act === 'toggle-season') {
      const s = DB.seasons().find((x) => x.id === id);
      DB.updateSeason(id, { active: !s.active });
      render();
    }
    if (act === 'edit-season') seasonModal(id);
    if (act === 'new-season') seasonModal(null);
    if (act === 'del-season') {
      if (confirm('تحذف الموسم؟')) { DB.deleteSeason(id); toast('الموسم اتحذف'); render(); }
    }
    if (act === 'add-size') {
      const box = document.getElementById('sizesBox');
      const row = document.createElement('div');
      row.className = 'size-row';
      row.setAttribute('data-size-row', '');
      row.innerHTML = '<input class="select" style="border-radius:4px" data-size-label placeholder="50 مل"><input class="select" style="border-radius:4px" data-size-price type="number" placeholder="2200"><button type="button" class="mini-btn danger" data-act="del-size">×</button>';
      box.appendChild(row);
    }
    if (act === 'del-size') { el.closest('[data-size-row]').remove(); }
    if (act === 'pick-img') {
      const src = el.getAttribute('data-src');
      const form = document.getElementById('productForm');
      form.querySelector('input[name="image"]').value = src;
      form.querySelectorAll('.img-pick').forEach((b) => b.classList.remove('on'));
      el.classList.add('on');
    }
    if (act === 'add-line') {
      const box = document.getElementById('itemsBox');
      box.insertAdjacentHTML('beforeend', lineRow(DB.products()));
      refreshNewTotal();
    }
    if (act === 'del-line') {
      const row = el.closest('[data-line]');
      if (document.querySelectorAll('[data-line]').length > 1) { row.remove(); refreshNewTotal(); }
    }
  });

  document.addEventListener('change', (e) => {
    if (e.target.getAttribute('data-act') === 'search-orders') { st.q = e.target.value; render(); }
    if (e.target.getAttribute('data-act') === 'upload-img') {
      const file = e.target.files[0];
      if (!file) return;
      if (file.size > 1200 * 1024) { toast('الصورة كبيرة — اختار أقل من 1.2 ميجا'); return; }
      const reader = new FileReader();
      reader.onload = () => {
        const form = document.getElementById('productForm');
        form.querySelector('input[name="image"]').value = reader.result;
        form.querySelectorAll('.img-pick').forEach((b) => b.classList.remove('on'));
        toast('الصورة اتحملت — هتتحفظ مع المنتج');
      };
      reader.readAsDataURL(file);
    }
  });

  document.addEventListener('submit', (e) => {
    const form = e.target;
    if (form.id === 'productForm') {
      e.preventDefault();
      const fd = new FormData(form);
      const sizes = [];
      form.querySelectorAll('[data-size-row]').forEach((row) => {
        const label = row.querySelector('[data-size-label]').value.trim();
        const price = Number(row.querySelector('[data-size-price]').value) || 0;
        if (label) sizes.push({ label, price });
      });
      const data = {
        name: String(fd.get('name') || '').trim(),
        brand: String(fd.get('brand') || '').trim(),
        cat: String(fd.get('cat') || 'perfumes'),
        price: Number(fd.get('price')) || 0,
        oldPrice: Number(fd.get('oldPrice')) || 0,
        stock: Number(fd.get('stock')) || 0,
        desc: String(fd.get('desc') || '').trim(),
        notes: { top: String(fd.get('top') || '').trim(), heart: String(fd.get('heart') || '').trim(), base: String(fd.get('base') || '').trim() },
        sizes,
        image: String(fd.get('image') || IMAGES[0]),
        featured: fd.get('featured') === 'on',
        active: fd.get('active') === 'on'
      };
      if (!data.name) { toast('اكتب اسم المنتج'); return; }
      if (!data.price) { toast('اكتب السعر'); return; }
      const existing = form.getAttribute('data-id');
      if (existing) { DB.updateProduct(existing, data); toast('المنتج اتحدث'); }
      else { DB.addProduct(data); toast('المنتج اتضاف'); }
      location.hash = '#/products';
      return;
    }

    if (form.id === 'newOrderForm') {
      e.preventDefault();
      const fd = new FormData(form);
      const items = [];
      form.querySelectorAll('[data-line]').forEach((row) => {
        const pid = row.querySelector('[data-line-pid]').value;
        const qty = Number(row.querySelector('[data-line-qty]').value) || 1;
        const p = DB.product(pid);
        if (p) items.push({ pid: p.id, name: p.name, size: (p.sizes[0] || {}).label || '', qty, price: DB.priceOf(p), image: p.image });
      });
      if (!items.length) { toast('ضيف منتج واحد على الأقل'); return; }
      const subtotal = items.reduce((a, i) => a + i.price * i.qty, 0);
      const shipping = subtotal >= DB.settings().freeOver ? 0 : DB.settings().shipping;
      const order = DB.addOrder({
        source: 'whatsapp', status: 'confirmed',
        customer: { name: String(fd.get('name')), phone: String(fd.get('phone')), city: String(fd.get('city')), address: String(fd.get('address')), notes: String(fd.get('notes') || '') },
        items, subtotal, shipping, discount: 0, coupon: '', total: subtotal + shipping, payment: 'cod'
      });
      toast('الأوردر اتسجل: ' + order.code);
      location.hash = '#/orders';
      return;
    }

    if (form.id === 'seasonForm') {
      e.preventDefault();
      const fd = new FormData(form);
      const data = {
        name: String(fd.get('name') || '').trim(),
        type: String(fd.get('type') || 'season'),
        percent: Number(fd.get('percent')) || 10,
        from: String(fd.get('from') || todayISO()),
        to: String(fd.get('to') || todayISO()),
        code: String(fd.get('code') || '').trim().toUpperCase(),
        excluded: fd.getAll('excluded'),
        active: fd.get('active') === 'on'
      };
      if (!data.name) { toast('اكتب اسم الموسم'); return; }
      if (data.type === 'coupon' && !data.code) { toast('اكتب كود الكوبون'); return; }
      const existing = form.getAttribute('data-id');
      if (existing) DB.updateSeason(existing, data); else DB.addSeason(data);
      closeModal();
      toast('اتحفظ');
      render();
    }
  });

  window.addEventListener('hashchange', render);
  render();
})();
