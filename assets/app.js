/* ============================================================
   مسار — منطق الموقع
   البيانات: data/config.js (الإعدادات) + جوجل شيت (لو متظبط)
   أو data/books.js (الخطة البديلة المحلية)
   ============================================================ */
(function () {
  "use strict";

  /* ---------- الإعدادات ---------- */
  var CFG = Object.assign({
    brand: "مسار",
    tagline: "أدوات منزلية بأرخص سعر",
    whatsapp: "",
    phone: "",
    area: "",
    currency: "ج.م",
    sheetCsvUrl: "",
    hero: {},
    features: [],
    deliveryNote: ""
  }, window.SITE_CONFIG || {});

  var LS_CART = "mmarket_cart_v1";
  var LS_META = "mmarket_cart_meta_v1";
  var LS_ORDER = "mmarket_order_v1";
  var LS_CACHE = { books: "mmarket_cache_products_v1", settings: "mmarket_cache_settings_v1", offers: "mmarket_cache_offers_v1", orders: "mmarket_cache_orders_v1", coupons: "mmarket_cache_coupons_v1", picks: "mmarket_cache_picks_v1", shipping: "mmarket_cache_shipping_v1" };
  var LS_FAV = "mmarket_favs_v1";
  var LS_THEME = "mmarket_theme_v1";
  var LS_COUPON = "mmarket_coupon_v1";
  var LS_GOV = "mmarket_ship_gov_v1";
  var PAGE = 24;

  var state = {
    books: [],
    offers: [],
    settings: {},
    byId: {},
    cart: {},          // id -> qty
    meta: {},          // id -> { p: السعر وقت الإضافة, t: الاسم }
    orderNo: "",
    orderSig: "",
    pendingBooks: null,
    q: "",
    cat: "الكل",
    sort: "default",
    shown: PAGE,
    sheetOffer: -1,    // رقم العرض اللي قايمة منتجاته مفتوحة
    favs: {},          // المفضلة: id -> 1
    favOnly: false,    // عرض المفضلة بس
    best: [],          // الأكثر مبيعًا (من تبويب orders)
    newest: [],        // وصل حديثًا
    shareId: "",       // المنتج اللي بيتشارك
    bookId: "",        // المنتج المفتوح في الشيت
    coupons: [],       // أكواد الخصم (تبويب coupons)
    coupon: null,      // الكوبون المطبّق { code }
    picks: [],         // اختيارات المتجر (تبويب picks)
    listCat: "",       // قائمة القراءة المفتوحة
    shipping: [],      // أسعار الشحن حسب المحافظة (تبويب shipping)
    shipGov: "",       // المحافظة اللي العميل اختارها
    reviews: {},       // تقييمات المنتجات (بتتجاب من خدمة الطلبات)
    revDraft: null     // مسودة التقييم اللي العميل بيكتبه
  };

  var $ = function (s) { return document.querySelector(s); };

  /* ---------- أدوات ---------- */
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function norm(s) {
    return String(s || "").toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g, "")
      .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ؤ/g, "و")
      .replace(/ئ/g, "ي").replace(/ة/g, "ه").replace(/\s+/g, " ").trim();
  }
  function money(n) {
    return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ",") + " " + CFG.currency;
  }
  // أرقام عربية للعرض في النصوص
  function arNum(n) {
    return String(n).replace(/\d/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; });
  }
  function hashId(s) {
    var h = 0x811c9dc5, i;
    for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 0x01000193) >>> 0; }
    return h.toString(36);
  }
  function flashOn() { return CFG.flashSaleEnabled !== false; }

  function parseEnds(v) {
    var s = String(v == null ? "" : v).trim();
    if (!s) { return 0; }
    var m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})(?:[ T](\d{1,2}):(\d{2}))?$/);
    if (m) {
      var y = +m[3]; if (y < 100) { y += 2000; }
      return new Date(y, (+m[2]) - 1, +m[1], m[4] ? +m[4] : 23, m[5] ? +m[5] : 59, 59).getTime();
    }
    m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2}))?$/);
    if (m) { return new Date(+m[1], (+m[2]) - 1, +m[3], m[4] ? +m[4] : 23, m[5] ? +m[5] : 59, 59).getTime(); }
    var t = Date.parse(s.replace(" ", "T"));
    return isNaN(t) ? 0 : t;
  }

  function endsText(ts) {
    if (!ts) { return ""; }
    var ms = ts - Date.now();
    if (ms <= 0) { return "انتهى العرض"; }
    var d = Math.floor(ms / 86400000), h = Math.floor((ms % 86400000) / 3600000), mi = Math.floor((ms % 3600000) / 60000);
    if (d > 0) { return "ينتهي بعد " + d + " يوم"; }
    if (h > 0) { return "ينتهي بعد " + h + " ساعة"; }
    return "ينتهي بعد " + Math.max(1, mi) + " دقيقة";
  }

  function discountActive(b) {
    var d = Number(b.discount) || 0;
    if (!flashOn() || d <= 0) { return false; }
    if (b.endsAt && b.endsAt <= Date.now()) { return false; }
    return true;
  }

  function unitPrice(b) {
    var p = Math.round(Number(b.price) || 0);
    if (!discountActive(b)) { return p; }
    var d = Math.min(95, Number(b.discount) || 0);
    return Math.max(0, Math.round(p * (100 - d) / 100));
  }

  function priceHTML(b) {
    var eff = unitPrice(b), old = Math.round(Number(b.price) || 0);
    if (eff < old) {
      return '<span class="price-col"><span class="price-wrap">' +
        '<span class="price">' + eff + ' <small>' + esc(CFG.currency) + '</small></span>' +
        '<s class="price-old">' + old + '</s></span>' +
        '<span class="price-save">وفّرت ' + money(old - eff) + '</span></span>';
    }
    return '<span class="price-col"><span class="price">' + old + ' <small>' + esc(CFG.currency) + '</small></span></span>';
  }
  function hashStr(s) {
    var h = 0, i;
    for (i = 0; i < s.length; i++) { h = (h * 31 + s.charCodeAt(i)) % 100000; }
    return h;
  }

  var PALETTE = [
    ["#2f4858", "#1c2f3c"], ["#8a3a2a", "#5c2117"], ["#1f3b34", "#12251f"],
    ["#3b2a4a", "#241833"], ["#a8663a", "#6d3d1c"], ["#23303f", "#111b25"],
    ["#5a1f35", "#360f1e"], ["#2b2b2b", "#141414"], ["#0e4b4b", "#062c2c"],
    ["#8c5a2b", "#5a3514"], ["#3d3a1c", "#23210e"], ["#a4443a", "#6e241d"],
    ["#2f6b63", "#1a423d"], ["#4b2436", "#2b1220"], ["#7a3f52", "#4d2231"],
    ["#33455c", "#1b2738"]
  ];

  /* ---------- تحميل المنتجات ---------- */
  function localBooks() {
    return (window.BOOKS || []).map(function (b, i) {
      return {
        id: b.id || ("b" + (i + 1)),
        title: b.title || "بدون اسم",
        author: b.author || "",
        category: b.category || "متنوع",
        price: Number(b.price) || 0,
        desc: b.desc || "",
        available: b.available !== false,
        image: b.image || "",
        discount: Number(b.discount) || 0,
        endsAt: b.endsAt ? Number(b.endsAt) : parseEnds(b.ends)
      };
    });
  }

  function parseCSV(text) {
    var rows = [], row = [], cell = "", q = false, i, c;
    text = String(text).replace(/^\uFEFF/, "");
    for (i = 0; i < text.length; i++) {
      c = text[i];
      if (q) {
        if (c === '"') {
          if (text[i + 1] === '"') { cell += '"'; i++; } else { q = false; }
        } else { cell += c; }
      } else if (c === '"') { q = true; }
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
      else if (c !== "\r") { cell += c; }
    }
    if (cell.length || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(function (r) {
      return r.some(function (x) { return String(x).trim() !== ""; });
    });
  }

  var HEADS = {
    title: ["الاسم", "اسم المنتج", "المنتج", "العنوان", "title", "name", "book"],
    author: ["الماركة", "البراند", "المؤلف", "الكاتب", "brand", "author", "writer"],
    icon: ["رمز", "أيقونة", "ايقونة", "إيموجي", "icon", "emoji"],
    category: ["القسم", "التصنيف", "قسم", "الفرع", "category", "section"],
    price: ["السعر", "سعر", "price", "amount"],
    desc: ["الوصف", "وصف", "description", "details", "نبذة"],
    available: ["متوفر", "متاح", "المخزون", "الكمية", "available", "stock", "in stock"],
    image: ["صورة", "الصورة", "غلاف", "image", "cover", "photo", "img"],
    discount: ["خصم", "نسبة الخصم", "discount"],
    ends: ["عرض_ينتهي", "ينتهي", "تاريخ الانتهاء", "ends", "expires"],
    added: ["تاريخ_الإضافة", "تاريخ الاضافه", "تاريخ الإضافة", "added", "added_at", "date added"],
    qty: ["كمية", "الكمية", "المخزون المتاح", "qty", "quantity", "stock qty"]
  };

  function findCol(headRow, key) {
    var names = HEADS[key], i, j;
    for (i = 0; i < headRow.length; i++) {
      var h = norm(headRow[i]);
      for (j = 0; j < names.length; j++) {
        if (h === norm(names[j]) || h.indexOf(norm(names[j])) === 0) { return i; }
      }
    }
    return -1;
  }

  function toNum(v) {
    var s = String(v == null ? "" : v)
      .replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); })
      .replace(/[۰-۹]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".indexOf(d); })
      .replace(/[^\d.]/g, "");
    var n = parseFloat(s);
    return isNaN(n) ? 0 : n;
  }

  function isYes(v) {
    var s = norm(v);
    if (s === "") { return true; }
    if (["لا", "no", "false", "0", "خلص", "غير متوفر", "مش متوفر", "نفد", "out of stock"].indexOf(s) >= 0) { return false; }
    return true;
  }

  function rowsToBooks(rows) {
    if (!rows || !rows.length) { return []; }
    var head = rows[0];
    var cols = {
      title: findCol(head, "title"), author: findCol(head, "author"),
      category: findCol(head, "category"), price: findCol(head, "price"),
      desc: findCol(head, "desc"), available: findCol(head, "available"),
      image: findCol(head, "image"), discount: findCol(head, "discount"), ends: findCol(head, "ends"),
      added: findCol(head, "added"), icon: findCol(head, "icon"), qty: findCol(head, "qty")
    };
    var hasHead = cols.title >= 0 && cols.price >= 0;
    var start = hasHead ? 1 : 0;
    if (!hasHead) { cols = { title: 0, author: 1, category: 2, price: 3, desc: 4, available: 5, image: 6 }; }

    var out = [], i, used = {};
    for (i = start; i < rows.length; i++) {
      var r = rows[i];
      var title = String(r[cols.title] == null ? "" : r[cols.title]).trim();
      var price = toNum(r[cols.price]);
      if (!title || !price) { continue; }
      var author = cols.author >= 0 ? String(r[cols.author] || "").trim() : "";
      // معرّف ثابت مبني على اسم المنتج والمؤلف: لو الشيت اتعدل أو الصفوف اتقدمت
      // يفضل نفس المعرّف، فالسلة بتفضل مربوطة بالمنتج الصح
      var id = "s" + hashId(norm(title) + "|" + norm(author));
      if (used[id]) { var k = 2; while (used[id + "_" + k]) { k++; } id = id + "_" + k; }
      used[id] = 1;
      out.push({
        id: id,
        title: title,
        author: author,
        category: (cols.category >= 0 ? String(r[cols.category] || "").trim() : "") || "متنوع",
        icon: cols.icon >= 0 ? String(r[cols.icon] || "").trim() : "",
        qty: cols.qty >= 0 ? toNum(r[cols.qty]) : null,
        price: price,
        desc: cols.desc >= 0 ? String(r[cols.desc] || "").trim() : "",
        available: (cols.available >= 0 ? isYes(r[cols.available]) : true) &&
          (cols.qty < 0 || toNum(r[cols.qty]) > 0),
        image: cols.image >= 0 ? String(r[cols.image] || "").trim() : "",
        discount: cols.discount >= 0 ? Math.max(0, Math.min(95, toNum(r[cols.discount]))) : 0,
        endsAt: cols.ends >= 0 ? parseEnds(r[cols.ends]) : 0,
        addedAt: cols.added >= 0 ? parseEnds(r[cols.added]) : 0
      });
    }
    return out;
  }

  function sheetUrl(raw) {
    var u = String(raw || "").trim();
    if (!u) { return ""; }
    var m = u.match(/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9\-_]+)/);
    if (m && !/output=csv|tqx=|\/export\?/.test(u)) {
      var gid = (u.match(/[#&?]gid=(\d+)/) || [])[1];
      return "https://docs.google.com/spreadsheets/d/" + m[1] + "/gviz/tq?tqx=out:csv" + (gid ? "&gid=" + gid : "");
    }
    return u;
  }

  function fetchCSV(url) {
    if (!url) { return Promise.reject(new Error("مفيش رابط")); }
    return fetch(url, { cache: "no-store" })
      .then(function (r) {
        if (!r.ok) { throw new Error("csv " + r.status); }
        return r.text();
      })
      .then(function (txt) { return parseCSV(txt); });
  }

  /* ---------- سلسلة القراءة: الشيت ← آخر نسخة ناجحة ← الملفات المحلية ---------- */
  function cacheGet(key) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) { return null; }
      var o = JSON.parse(raw);
      return (o && o.rows && o.rows.length) ? o : null;
    } catch (e) { return null; }
  }
  function cacheSet(key, rows) {
    try { localStorage.setItem(key, JSON.stringify({ ts: Date.now(), rows: rows })); } catch (e) {}
  }
  // بترجع { rows, source } أو null لو مفيش شيت ولا نسخة محفوظة
  function loadTable(key, url) {
    if (!url) { return Promise.resolve(null); }
    return fetchCSV(url).then(function (rows) {
      if (!rows || !rows.length) { throw new Error("الشيت فاضي"); }
      cacheSet(key, rows);
      return { rows: rows, source: "sheet" };
    }).catch(function () {
      var c = cacheGet(key);
      return c ? { rows: c.rows, source: "cache" } : null;
    });
  }

  function loadSettings() {
    var local = Object.assign({}, window.SITE_SETTINGS || {});
    return loadTable(LS_CACHE.settings, sheetUrl((CFG.sheets || {}).settings)).then(function (res) {
      if (!res) { return local; }
      var out = {}, k;
      res.rows.forEach(function (r, i) {
        k = String(r[0] == null ? "" : r[0]).trim();
        if (!k) { return; }
        if (i === 0 && ["key", "setting", "المفتاح", "الاعداد", "الاعدادات"].indexOf(norm(k)) >= 0) { return; }
        out[k] = String(r[1] == null ? "" : r[1]).trim();
      });
      return Object.keys(out).length ? Object.assign(local, out) : local;
    }).catch(function () { return local; });
  }

  /* ---------- منتجات العرض المحددة (عمود في تبويب offers) ---------- */
  // أسماء الأعمدة اللي بنعتبرها عمود فيه أسماء منتجات العرض
  var OFFER_BOOK_HEADS = ["الاسم", "اسم", "اسماء", "اسماء المنتجات", "منتجات", "المنتجات", "منتج",
    "book", "books", "names", "name", "titles", "items"];

  function offerNameCol(head) {
    var i, h, j;
    for (i = 0; i < (head || []).length; i++) {
      h = norm(head[i]);
      if (!h) { continue; }
      for (j = 0; j < OFFER_BOOK_HEADS.length; j++) {
        if (h === norm(OFFER_BOOK_HEADS[j])) { return i; }
      }
      if (h.indexOf("اسم") >= 0 || h.indexOf("منتجات") >= 0 || h.indexOf("book") >= 0) { return i; }
    }
    return -1;
  }

  // الخلية ممكن فيها أكتر من منتج: + أو , أو ؛ أو سطر جديد أو |
  function splitNames(v) {
    return String(v == null ? "" : v)
      .split(/[\n\r|+؛;،,]+|\s+-\s+|\s*\/\s*/)
      .map(function (x) { return x.replace(/\s+/g, " ").trim(); })
      .filter(function (x) { return x.length > 1; });
  }

  function editDist(a, b) {
    var m = a.length, n = b.length, i, j, prev, cur;
    if (!m) { return n; }
    if (!n) { return m; }
    prev = [];
    for (j = 0; j <= n; j++) { prev[j] = j; }
    for (i = 1; i <= m; i++) {
      cur = [i];
      for (j = 1; j <= n; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
      }
      prev = cur;
    }
    return prev[n];
  }

  // تقييم تطابق الاسم اللي في الشيت مع اسم منتج: ١ = مطابق بالظبط
  function nameScore(q, t) {
    if (!q || !t) { return 0; }
    if (q === t) { return 1; }
    var short = q.length <= t.length ? q : t;
    var long = q.length <= t.length ? t : q;
    if (short.length >= 4 && short.length / long.length >= 0.6 && long.indexOf(short) >= 0) { return 0.93; }
    var r = 1 - editDist(q, t) / Math.max(q.length, t.length);
    return r >= 0.82 ? r : 0;
  }

  // بيدوّر على المنتج بالاسم. لو فيه أكتر من منتج قريب بنفس الدرجة بيرجع null
  // عشان ما نضيفش منتج غلط للسلة
  function findBookByName(name) {
    var q = norm(name), best = null, bestScore = 0, second = 0;
    if (!q) { return null; }
    (state.books || []).forEach(function (b) {
      var sc = nameScore(q, norm(b.title));
      if (sc > bestScore) { second = bestScore; bestScore = sc; best = b; }
      else if (sc > second) { second = sc; }
    });
    if (!best || bestScore <= 0) { return null; }
    if (bestScore < 1 && bestScore - second < 0.05) { return null; }
    return best;
  }

  function resolveOffers() {
    (state.offers || []).forEach(function (o) {
      o.items = (o.names || []).map(function (n) {
        return { name: n, book: findBookByName(n) };
      });
    });
  }

  function offerLabel(o) {
    if (!o) { return "عرض"; }
    if (o.title) { return o.title; }
    if (o.type === "flash") { return "عرض مؤقت"; }
    return "عرض " + arNum(o.qty) + " منتجات بـ" + money(o.price);
  }

  function offerHasItems(o) { return !!(o && o.items && o.items.length); }

  function offerIndexByQP(qty, price) {
    var i, o;
    for (i = 0; i < (state.offers || []).length; i++) {
      o = state.offers[i];
      if (offerHasItems(o) && Math.round(o.qty) === qty && Math.round(o.price) === price) { return i; }
    }
    return -1;
  }

  function loadOffers() {
    var local = (window.SITE_OFFERS || []).map(function (o) {
      return { type: norm(o.type) === "flash" ? "flash" : "bundle", qty: Number(o.qty) || 0, price: Number(o.price) || 0,
        title: o.title || "", ends: o.endsAt ? Number(o.endsAt) : parseEnds(o.ends),
        names: splitNames(o.books || o.names || "") };
    });
    if (!local.length && CFG.bundles) {
      local = CFG.bundles.map(function (b) {
        return { type: "bundle", qty: Number(b.qty) || 0, price: Number(b.price) || 0, title: "", ends: 0 };
      });
    }
    var url = sheetUrl((CFG.sheets || {}).offers);
    if (!url) { return Promise.resolve(local); }
    return loadTable(LS_CACHE.offers, url).then(function (res) {
      if (!res) { return local; }
      var out = [];
      var nameCol = offerNameCol(res.rows[0]);
      res.rows.forEach(function (r, i) {
        var t = norm(r[0]);
        if (!t) { return; }
        if (i === 0 && (t.indexOf("نوع") === 0 || t === "type" || t === "kind")) { return; }
        out.push({
          type: (t.indexOf("flash") >= 0 || t.indexOf("فلاش") >= 0) ? "flash"
            : ((t.indexOf("box") >= 0 || t.indexOf("صندوق") >= 0 || t.indexOf("مفاج") >= 0) ? "box" : "bundle"),
          qty: toNum(r[1]), price: toNum(r[2]),
          title: String(r[3] == null ? "" : r[3]).trim(), ends: parseEnds(r[4]),
          names: nameCol >= 0 ? splitNames(r[nameCol]) : []
        });
      });
      return out.length ? out : local;
    }).catch(function () { return local; });
  }

  function loadBooks() {
    var url = sheetUrl((CFG.sheets || {}).books || CFG.sheetCsvUrl);
    if (!url) { return Promise.resolve(localBooks()); }
    return loadTable(LS_CACHE.books, url).then(function (res) {
      if (res) {
        var books = rowsToBooks(res.rows);
        if (books.length) { return books; }
      }
      return localBooks();
    }).catch(function () { return localBooks(); });
  }

  // قراءة مباشرة من الشيت وقت تأكيد الطلب (بدون نسخة محفوظة) عشان نلقط أي تغيير
  function fetchBooksLive() {
    var url = sheetUrl((CFG.sheets || {}).books || CFG.sheetCsvUrl);
    if (!url) { return Promise.resolve(null); }
    return fetchCSV(url).then(function (rows) {
      var books = rowsToBooks(rows);
      if (!books.length) { throw new Error("الشيت فاضي"); }
      cacheSet(LS_CACHE.books, rows);
      return books;
    }).catch(function () { return null; });
  }

  /* ---------- السلة ---------- */
  function loadCart() {
    try {
      var raw = JSON.parse(localStorage.getItem(LS_CART) || "{}");
      if (raw && typeof raw === "object") { state.cart = raw; }
    } catch (e) { state.cart = {}; }
    try {
      var m = JSON.parse(localStorage.getItem(LS_META) || "{}");
      if (m && typeof m === "object") { state.meta = m; }
    } catch (e) { state.meta = {}; }
  }
  function saveCart() {
    try { localStorage.setItem(LS_CART, JSON.stringify(state.cart)); } catch (e) {}
    try { localStorage.setItem(LS_META, JSON.stringify(state.meta)); } catch (e) {}
  }
  function cartItems() {
    var out = [];
    Object.keys(state.cart).forEach(function (id) {
      var b = state.byId[id];
      if (b && state.cart[id] > 0) { out.push({ book: b, qty: state.cart[id] }); }
    });
    return out;
  }
  function cartCount() {
    var n = 0;
    Object.keys(state.cart).forEach(function (id) { if (state.byId[id]) { n += state.cart[id]; } });
    return n;
  }
  function cartTotal() {
    var t = 0;
    cartItems().forEach(function (it) { t += it.book.price * it.qty; });
    return t;
  }

  /* ---------- الباكدجات (عروض الكمية) ---------- */
  function bundleList() {
    var now = Date.now(), out = [];
    (state.offers || []).forEach(function (o, i) {
      if (o.type === "box") { return; }   // الصندوق ليه منتجات محددة وحساب لوحده
      var b = { i: i, qty: Math.round(Number(o.qty) || 0), price: Math.round(Number(o.price) || 0), ends: Number(o.ends) || 0 };
      if (b.qty >= 2 && b.price > 0 && (!b.ends || b.ends > now)) { out.push(b); }
    });
    return out.sort(function (a, b) { return a.qty - b.qty; });
  }

  function flashOffers() {
    var now = Date.now(), out = [];
    (state.offers || []).forEach(function (o, i) {
      if (o.type === "flash" && (!o.ends || o.ends > now)) { out.push({ i: i, title: o.title, ends: o.ends, items: o.items }); }
    });
    return out;
  }

  // أرخص مزيج للعميل: الباكدج بتاخد أغلى المنتجات، والباقي فردي.
  // لو الباكدج مش أوفر من الفردي مش بيتطبق (المقارنة بـ < مش <=).
  function priceBundles(items) {
    var units = [];
    items.forEach(function (it) {
      var pr = unitPrice(it.book);
      for (var i = 0; i < it.qty; i++) { units.push(pr); }
    });
    units.sort(function (a, b) { return b - a; });
    var individual = 0;
    units.forEach(function (u) { individual += u; });

    var n = units.length, bs = bundleList();
    var res = { individual: individual, total: individual, savings: 0, uses: [], singles: n, singlesSum: individual };
    if (!n || !bs.length) { return res; }

    var cost = new Array(n + 1), pick = new Array(n + 1);
    cost[n] = 0;
    for (var i = n - 1; i >= 0; i--) {
      var best = units[i] + cost[i + 1], ch = { single: true };
      for (var j = 0; j < bs.length; j++) {
        var b = bs[j];
        if (i + b.qty <= n) {
          var c = b.price + cost[i + b.qty];
          if (c < best) { best = c; ch = { bundle: b }; }
        }
      }
      cost[i] = best; pick[i] = ch;
    }

    var uses = [], singles = 0, singlesSum = 0, k = 0;
    while (k < n) {
      var p = pick[k];
      if (p && p.bundle) {
        var absorbed = 0;
        for (var m = 0; m < p.bundle.qty; m++) { absorbed += units[k + m]; }
        var found = null;
        for (var u = 0; u < uses.length; u++) {
          if (uses[u].qty === p.bundle.qty && uses[u].price === p.bundle.price) { found = uses[u]; break; }
        }
        if (found) { found.count++; found.saved += absorbed - p.bundle.price; }
        else { uses.push({ qty: p.bundle.qty, price: p.bundle.price, count: 1, saved: absorbed - p.bundle.price }); }
        k += p.bundle.qty;
      } else { singles++; singlesSum += units[k]; k += 1; }
    }

    res.total = cost[0];
    res.savings = Math.max(0, individual - cost[0]);
    res.uses = uses;
    res.singles = singles;
    res.singlesSum = singlesSum;
    return res;
  }

  /* ---------- صندوق المفاجآت: منتجات محددة بسعر واحد ---------- */
  function boxList() {
    var out = [];
    (state.offers || []).forEach(function (o, i) {
      if (o.type !== "box" || !(Number(o.price) > 0) || !offerHasItems(o)) { return; }
      var books = o.items.map(function (x) { return x.book; }).filter(Boolean);
      if (books.length < 2) { return; }
      out.push({ i: i, price: Math.round(Number(o.price)), books: books, title: offerLabel(o) });
    });
    return out;
  }

  // الصندوق بيتطبق بس لو كل منتجاته في السلة، وبيتقارن مع الباكدج — الأرخص للعميل هو اللي يتطبق
  function boxEval(items, box) {
    var want = {}, have = {}, i;
    box.books.forEach(function (b) { want[b.id] = (want[b.id] || 0) + 1; });
    items.forEach(function (it) { have[it.book.id] = (have[it.book.id] || 0) + it.qty; });
    for (i in want) { if ((have[i] || 0) < want[i]) { return null; } }
    var rest = [];
    items.forEach(function (it) {
      var q = it.qty - (want[it.book.id] || 0);
      if (q > 0) { rest.push({ book: it.book, qty: q }); }
    });
    var sum = 0;
    box.books.forEach(function (b) { sum += unitPrice(b); });
    var r = priceBundles(rest);
    return { box: box, rest: r, boxSum: sum, total: box.price + r.total };
  }

  function bestBox(items, baseTotal) {
    var bs = boxList(), best = null, i, ev;
    for (i = 0; i < bs.length; i++) {
      ev = boxEval(items, bs[i]);
      if (!ev || ev.boxSum <= ev.box.price) { continue; }   // مفيش توفير حقيقي؟ منعرضهوش
      if (ev.total < baseTotal && (!best || ev.total < best.total)) { best = ev; }
    }
    return best;
  }

  function priceCart(items) {
    var base = priceBundles(items);
    var bx = bestBox(items, base.total);
    if (!bx) { return base; }
    return {
      individual: base.individual,
      total: bx.total,
      savings: Math.max(0, base.individual - bx.total),
      uses: bx.rest.uses,
      singles: bx.rest.singles,
      singlesSum: bx.rest.singlesSum,
      box: { box: bx.box, saved: bx.boxSum - bx.box.price }
    };
  }

  function bundleLinesHTML(pr) {
    if (!pr.savings) { return ""; }
    var html = "";
    if (pr.box) {
      html += '<p class="bline bbox"><span class="btick" aria-hidden="true">&#10022;</span><span>' +
        esc(pr.box.box.title + " بـ" + money(pr.box.box.price)) +
        (pr.box.saved > 0 ? " — وفّرت " + money(pr.box.saved) : "") + '</span></p>';
    }
    html += pr.uses.map(function (u) {
      var t = (u.count > 1 ? u.count + " × " : "") + "عرض " + u.qty + " منتجات بـ" + money(u.price);
      if (u.saved > 0) { t += " — وفّرت " + money(u.saved); }
      var idx = offerIndexByQP(u.qty, u.price);
      if (idx < 0) {
        return '<p class="bline"><span class="btick" aria-hidden="true">&#10003;</span><span>' + esc(t) + '</span></p>';
      }
      return '<button type="button" class="bline bclick" data-offer-i="' + idx + '">' +
        '<span class="btick" aria-hidden="true">&#10003;</span>' +
        '<span>' + esc(t) + ' <span class="bmore">اعرف المنتجات &#8250;</span></span></button>';
    }).join("");
    if (pr.singles > 0) {
      html += '<p class="bline bsingle"><span class="btick" aria-hidden="true">+</span>' +
        (pr.singles === 1 ? 'منتج فردي بـ' : pr.singles + ' منتجات فردية بـ') + money(pr.singlesSum) + '</p>';
    }
    html += '<p class="bsave">الإجمالي قبل العرض: ' + money(pr.individual) + '</p>';
    return html;
  }
  function setQty(id, qty) {
    if (qty <= 0) {
      delete state.cart[id];
      delete state.meta[id];
    } else {
      state.cart[id] = qty;
      var b = state.byId[id];
      if (b && !state.meta[id]) { state.meta[id] = { p: unitPrice(b), t: b.title }; }
    }
    clearOrderNo();
    state.priceIssues = [];
    saveCart();
    syncUI(id);
  }

  /* ---------- رقم الأوردر المؤقت ---------- */
  function cartSig() {
    return cartItems().map(function (it) { return it.book.id + ":" + it.qty; }).sort().join("|");
  }
  function clearOrderNo() {
    state.orderNo = "";
    state.orderSig = "";
    try { localStorage.removeItem(LS_ORDER); } catch (e) {}
  }
  function newOrderNo() {
    var n = 0;
    try {
      if (window.crypto && window.crypto.getRandomValues) {
        var a = new Uint32Array(1);
        window.crypto.getRandomValues(a);
        n = 1000 + (a[0] % 9000);
      }
    } catch (e) {}
    if (!n) { n = 1000 + Math.floor(Math.random() * 9000); }
    return (CFG.orderPrefix || "MSR-") + n;
  }
  // رقم ثابت لنفس السلة، وبيتجدد أول ما السلة تتغير
  function ensureOrderNo() {
    var sig = cartSig();
    if (state.orderNo && state.orderSig === sig) { return state.orderNo; }
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(LS_ORDER) || "null"); } catch (e) {}
    if (saved && saved.no && saved.sig === sig) {
      state.orderNo = saved.no;
      state.orderSig = sig;
      return saved.no;
    }
    var no = newOrderNo();
    state.orderNo = no;
    state.orderSig = sig;
    try { localStorage.setItem(LS_ORDER, JSON.stringify({ no: no, sig: sig, ts: Date.now() })); } catch (e) {}
    return no;
  }

  /* ---------- الشحن: تبويب shipping (المحافظة ← السعر) ---------- */
  // الأعمدة: المحافظة | سعر الشحن | الشحن مجاني فوق | مفعل
  var SHIP_HEADS = {
    gov: ["المحافظة", "محافظة", "gov", "governorate", "city"],
    fee: ["سعر الشحن", "الشحن", "قيمة الشحن", "السعر", "fee", "shipping", "price"],
    over: ["الشحن مجاني فوق", "مجاني فوق", "حد الشحن المجاني", "free_over", "free", "over"],
    active: ["مفعل", "فعال", "شغال", "active", "enabled"]
  };

  // مفتاح المقارنة: يتجاهل الهمزات والى/ي والتاء المربوطة و«محافظة» و«ال»
  function govKey(v) {
    return norm(v).replace(/\s+/g, "").replace(/^محافظه/, "").replace(/^ال/, "");
  }

  function parseShipping(rows) {
    if (!rows || rows.length < 2) { return []; }
    var head = rows[0];
    var c = {
      gov: findColIn(head, SHIP_HEADS.gov),
      fee: findColIn(head, SHIP_HEADS.fee),
      over: findColIn(head, SHIP_HEADS.over),
      active: findColIn(head, SHIP_HEADS.active)
    };
    if (c.gov < 0) { c.gov = 0; }
    if (c.fee < 0) { c.fee = 1; }
    var out = [];
    rows.slice(1).forEach(function (r) {
      var name = String(r[c.gov] == null ? "" : r[c.gov]).trim();
      if (!name) { return; }
      var feeRaw = String(r[c.fee] == null ? "" : r[c.fee]).trim();
      var overRaw = c.over >= 0 ? String(r[c.over] == null ? "" : r[c.over]).trim() : "";
      out.push({
        name: name,
        key: govKey(name),
        fee: feeRaw ? toNum(feeRaw) : null,
        freeOver: overRaw ? toNum(overRaw) : 0,
        active: c.active >= 0 ? isYes(r[c.active]) : true
      });
    });
    return out.filter(function (g) { return g.active; });
  }

  function loadShipping() {
    var url = sheetUrl((CFG.sheets || {}).shipping);
    if (!url) { return Promise.resolve([]); }
    return loadTable(LS_CACHE.shipping, url).then(function (res) {
      return res ? parseShipping(res.rows) : [];
    }).catch(function () { return []; });
  }

  function savedGov() {
    try { return String(localStorage.getItem(LS_GOV) || ""); } catch (e) { return ""; }
  }
  function setGov(name) {
    state.shipGov = name || "";
    try {
      if (state.shipGov) { localStorage.setItem(LS_GOV, state.shipGov); }
      else { localStorage.removeItem(LS_GOV); }
    } catch (e) {}
  }
  function findGov(name) {
    var k = govKey(name), i, list = state.shipping || [];
    if (!k) { return null; }
    for (i = 0; i < list.length; i++) { if (list[i].key === k) { return list[i]; } }
    return null;
  }

  // بيرجع { known, needGov, free, fee, total, over, gov }
  // لو تبويب الشحن فيه محافظات: السعر من المحافظة اللي اتاختارت
  // لو التبويب فاضي: نرجع للسعر الثابت القديم من تبويب settings
  function shipInfo(sub) {
    var list = state.shipping || [], g, over;
    if (list.length) {
      g = findGov(state.shipGov);
      if (!g) {
        return { known: false, needGov: true, free: false, fee: 0, total: sub, over: 0, gov: null };
      }
      over = g.freeOver > 0 ? g.freeOver : 0;
      if (over > 0 && sub >= over) {
        return { known: true, needGov: false, free: true, fee: 0, total: sub, over: over, gov: g };
      }
      if (g.fee === null) {
        return { known: false, needGov: false, free: false, fee: 0, total: sub, over: over, gov: g };
      }
      return { known: true, needGov: false, free: false, fee: g.fee, total: sub + g.fee, over: over, gov: g };
    }
    var st = state.settings || {};
    var feeRaw = String(st.shipping_fee == null ? "" : st.shipping_fee).trim();
    var overRaw = String(st.free_shipping_over == null ? "" : st.free_shipping_over).trim();
    var sOver = overRaw ? toNum(overRaw) : 0;
    var sFee = feeRaw ? toNum(feeRaw) : null;
    if (sOver > 0 && sub >= sOver) {
      return { known: true, needGov: false, free: true, fee: 0, total: sub, over: sOver, gov: null };
    }
    if (sFee === null) {
      return { known: false, needGov: false, free: false, fee: 0, total: sub, over: sOver, gov: null };
    }
    return { known: true, needGov: false, free: false, fee: sFee, total: sub + sFee, over: sOver, gov: null };
  }

  function shipNoteText(sh) {
    var g = sh.gov;
    if (sh.needGov) { return "اختار المحافظة عشان يتحسب الشحن ويظهر الإجمالي النهائي."; }
    if (!sh.known) {
      return g ? ("الشحن لـ«" + g.name + "» بيتحدد على واتساب.") : "الشحن بيتحدد على واتساب حسب المحافظة.";
    }
    if (sh.free) { return "الشحن مجاني على الطلبات فوق " + money(sh.over) + "."; }
    if (sh.over > 0) { return "الشحن " + money(sh.fee) + "، ومجاني على الطلبات فوق " + money(sh.over) + "."; }
    return g ? ("الشحن لـ«" + g.name + "»: " + money(sh.fee) + ".") : ("الشحن " + money(sh.fee) + " على كل الطلبات.");
  }

  // قايمة المحافظات في السلة (من تبويب shipping)
  function renderGovSelect() {
    var list = state.shipping || [], box = $("#govField"), sel = $("#fGov");
    if (!box || !sel) { return; }
    box.hidden = !list.length;
    if (!list.length) { return; }
    var cur = state.shipGov || "";
    if (cur && !findGov(cur)) { cur = ""; setGov(""); }
    var html = '<option value="">اختار المحافظة</option>';
    list.forEach(function (g) {
      html += '<option value="' + esc(g.name) + '"' + (g.key === govKey(cur) ? " selected" : "") + '>' +
        esc(g.name) + (g.fee !== null ? " — " + money(g.fee) : "") + '</option>';
    });
    if (sel.innerHTML !== html) { sel.innerHTML = html; }
    sel.value = cur;
  }

  /* ---------- مؤشر الباكدج الناقص ---------- */
  // بيظهر بس لو العرض هيفيد العميل فعلًا (نفس منطق حساب السلة)،
  // عشان ما ندفعوش يزوّد منتج على عرض أغلى من سعره
  function bundleNudge(count) {
    if (!count) { return ""; }
    var units = [], i, sum = 0;
    cartItems().forEach(function (it) {
      var p = unitPrice(it.book);
      for (var k = 0; k < it.qty; k++) { units.push(p); }
    });
    units.sort(function (a, b) { return b - a; });
    units.forEach(function (u) { sum += u; });
    var avg = units.length ? Math.round(sum / units.length) : 0;

    var bs = bundleList(), next = null;
    for (i = 0; i < bs.length; i++) {
      if (bs[i].qty > count) { next = bs[i]; break; }
    }
    if (!next) { return ""; }
    var need = next.qty - count;
    if (next.price >= sum + need * avg) { return ""; }
    return "ناقصك " + (need === 1 ? "منتج" : arNum(need)) +
      " لتفعيل عرض " + arNum(next.qty) + " بـ" + arNum(next.price);
  }

  /* ---------- عرض ---------- */
  function coverHTML(b, cls) {
    if (b.image) {
      return '<div class="' + cls + '"><img src="' + esc(b.image) + '" alt="" loading="lazy"></div>';
    }
    // كل منتج بياخد درجة لون من الباليتة حسب اسمه (نفس فكرة أغلفة مسار)
    var p = PALETTE[hashStr(b.title) % PALETTE.length];
    return '<div class="' + cls + '" style="background:linear-gradient(155deg,' + p[0] + ',' + p[1] + ')">' +
      '<span class="cover-frame"></span>' +
      (b.icon ? '<span class="cover-icon" aria-hidden="true">' + esc(b.icon) + '</span>' : '') +
      '<span class="cover-title">' + esc(b.title) + '</span>' +
      '<span class="cover-brand">' + esc(CFG.brand) + '</span>' +
      (b.available ? "" : '<span class="sold">خلص</span>') +
      '</div>';
  }

  function ctaHTML(b) {
    if (!b.available) { return '<button class="add" disabled>خلص</button>'; }
    var q = state.cart[b.id] || 0;
    if (!q) {
      return '<button class="add" data-add="' + esc(b.id) + '">' +
        '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>أضف</button>';
    }
    return '<span class="qty"><button data-dec="' + esc(b.id) + '" aria-label="تقليل">&minus;</button>' +
      '<span>' + q + '</span><button data-inc="' + esc(b.id) + '" aria-label="زيادة">+</button></span>';
  }

  function cardHTML(b) {
    return '<article class="card" data-card="' + esc(b.id) + '">' +
      '<div class="cover-wrap">' + coverHTML(b, "cover") + favBtnHTML(b) + shareBtnHTML(b) + '</div>' +
      '<div class="card-body">' +
      (discountActive(b) ? '<span class="flash-badge">فلاش سيل</span>' : "") +
      '<h3 class="card-title">' + esc(b.title) + '</h3>' +
      (b.author ? '<p class="card-author">' + esc(b.author) + '</p>' : "") +
      (b.desc ? '<p class="card-desc">' + esc(b.desc) + '</p>' : "") +
      (b.qty != null && b.qty > 0 && b.qty <= 2 ? '<p class="low-stock">آخر كمية</p>' : "") +
      (b.qty != null && b.qty > 2 && b.qty <= 5 ? '<p class="low-stock">آخر ' + arNum(b.qty) + ' قطع</p>' : "") +
      '<div class="card-foot">' + priceHTML(b) +
      '<span class="cta">' + ctaHTML(b) + '</span></div>' +
      (discountActive(b) && b.endsAt ? '<span class="flash-ends" data-ends="' + b.endsAt + '">' + endsText(b.endsAt) + '</span>' : "") +
      '</div></article>';
  }

  /* ---------- بحث ذكي: الاسم + المؤلف + الوصف + القسم ---------- */
  function searchWords(s) {
    return norm(s).split(/[\s،,.!?؛:()"'\-\/]+/).filter(function (w) { return w.length > 1; });
  }

  // كل كلمة لازم تتلاقى في حاجة من الأربعة. الاسم أهم من المؤلف، والمؤلف أهم من القسم، والقسم أهم من الوصف
  function searchScore(b, q, ws) {
    var t = norm(b.title), a = norm(b.author), c = norm(b.category), d = norm(b.desc), sc = 0, i, w, hit;
    if (t === q) { return 1000; }
    if (t.indexOf(q) === 0) { sc += 60; }
    else if (t.indexOf(q) >= 0) { sc += 40; }
    if (a.indexOf(q) >= 0) { sc += 22; }
    if (c.indexOf(q) >= 0) { sc += 14; }
    if (d.indexOf(q) >= 0) { sc += 10; }
    for (i = 0; i < ws.length; i++) {
      w = ws[i];
      hit = 0;
      if (t.indexOf(w) >= 0) { sc += 18; hit = 1; }
      if (a.indexOf(w) >= 0) { sc += 12; hit = 1; }
      if (c.indexOf(w) >= 0) { sc += 8; hit = 1; }
      if (d.indexOf(w) >= 0) { sc += 5; hit = 1; }
      if (!hit) { return 0; }
    }
    return sc;
  }

  function searchBooks(list, q) {
    var ws = searchWords(q), scored = [], i, j, any, w;
    list.forEach(function (b) {
      var sc = searchScore(b, q, ws);
      if (sc > 0) { scored.push({ b: b, sc: sc }); }
    });
    // مفيش نتيجة بكل الكلمات؟ نجرب أي كلمة لوحدها (بحث متسامح)
    if (!scored.length && ws.length > 1) {
      list.forEach(function (b) {
        any = 0;
        for (j = 0; j < ws.length; j++) {
          w = ws[j];
          if (searchScore(b, w, [w]) > 0) { any++; }
        }
        if (any) { scored.push({ b: b, sc: any }); }
      });
    }
    scored.sort(function (x, y) {
      return y.sc - x.sc || String(x.b.title).localeCompare(String(y.b.title), "ar");
    });
    for (i = 0; i < scored.length; i++) { scored[i] = scored[i].b; }
    return scored;
  }

  function filtered() {
    var q = norm(state.q);
    var list = state.books.filter(function (b) {
      if (state.favOnly && !state.favs[b.id]) { return false; }
      if (state.cat !== "الكل" && b.category !== state.cat) { return false; }
      return true;
    });
    if (q) {
      list = searchBooks(list, state.q);
      if (state.sort === "default") { return list; }
    }
    if (state.sort === "cheap") { list.sort(function (a, b) { return a.price - b.price; }); }
    else if (state.sort === "pricey") { list.sort(function (a, b) { return b.price - a.price; }); }
    else if (state.sort === "name") { list.sort(function (a, b) { return a.title.localeCompare(b.title, "ar"); }); }
    return list;
  }

  function renderGrid() {
    var list = filtered();
    var slice = list.slice(0, state.shown);
    $("#grid").innerHTML = slice.map(cardHTML).join("");
    $("#count").textContent = list.length + " منتج";
    $("#empty").hidden = list.length !== 0;
    $("#empty").textContent = state.favOnly
      ? "مفيش منتجات في المفضلة لسه. دوس على القلب اللي على أي منتج وهتلاقيه هنا."
      : "مفيش منتج بالاسم ده. جرّب كلمة تانية أو اختار قسم مختلف.";
    $("#more").hidden = list.length <= state.shown;
    $("#more").textContent = "عرض منتجات أكتر (" + (list.length - state.shown) + ")";
    $("#reset").hidden = (state.cat === "الكل" && !state.q && !state.favOnly);
  }

  function renderChips() {
    var counts = {}, cats = [];
    state.books.forEach(function (b) {
      if (counts[b.category] == null) { counts[b.category] = 0; cats.push(b.category); }
      counts[b.category]++;
    });
    cats.sort(function (a, b) { return counts[b] - counts[a]; });
    var html = ['<button class="chip chip-fav' + (state.favOnly ? " on" : "") + '" data-fav-filter="1" role="tab">' +
      '<span class="chip-heart" aria-hidden="true">&#9829;</span> المفضلة <b>' + arNum(favCount()) + '</b></button>'];
    html.push('<button class="chip' + (state.cat === "الكل" && !state.favOnly ? " on" : "") + '" data-cat="الكل" role="tab">الكل <b>' + state.books.length + '</b></button>');
    cats.forEach(function (c) {
      html.push('<button class="chip' + (state.cat === c && !state.favOnly ? " on" : "") + '" data-cat="' + esc(c) + '" role="tab">' + esc(c) + ' <b>' + counts[c] + '</b></button>');
    });
    $("#chips").innerHTML = html.join("");
  }

  function renderCart() {
    var items = cartItems();
    var n = cartCount(), pr = priceCart(items);

    // عدّاد التوفير: الفرق بين سعر المنتجات الأصلي والإجمالي بعد العروض
    var origTotal = 0;
    items.forEach(function (it) { origTotal += (Math.round(Number(it.book.price) || 0)) * it.qty; });

    // الكوبون: بنتحقق منه في كل مرة السلة تتغير (الحد الأدنى/الانتهاء)
    var cp = state.coupon ? couponCalc(state.coupon.code, pr.total) : null;
    var coupOff = (cp && cp.ok) ? cp.off : 0;
    var saveTotal = Math.max(0, origTotal - pr.total + coupOff);

    $("#cartList").innerHTML = items.map(function (it) {
      var unit = unitPrice(it.book), base = Math.round(Number(it.book.price) || 0);
      var was = base > unit ? '<s class="ci-old">' + money(base * it.qty) + '</s>' : "";
      return '<li class="ci">' + coverHTML(it.book, "ci-cover") +
        '<div class="ci-info"><div class="ci-title">' + esc(it.book.title) + '</div>' +
        '<div class="ci-price">' + money(unit * it.qty) + was + '</div></div>' +
        '<div class="ci-side">' +
        '<span class="qty"><button data-dec="' + esc(it.book.id) + '">&minus;</button><span>' + it.qty + '</span><button data-inc="' + esc(it.book.id) + '">+</button></span>' +
        '<button class="ci-del" data-del="' + esc(it.book.id) + '">احذف</button>' +
        '</div></li>';
    }).join("");

    $("#cartEmpty").hidden = items.length > 0;
    $("#cartFoot").hidden = items.length === 0;
    $("#cartForm").hidden = items.length === 0;

    // الإجمالي + الشحن (حسب المحافظة)
    var sh = shipInfo(pr.total);
    var afterCoupon = Math.max(0, pr.total - coupOff);
    var grand = sh.known ? afterCoupon + sh.fee : afterCoupon;
    if ($("#cartCount")) { $("#cartCount").textContent = n === 1 ? "قطعة واحدة" : (n === 2 ? "قطعتين" : (n <= 10 ? n + " قطع" : n + " قطعة")); }
    $("#cartSub").textContent = money(pr.total);
    $("#cartShip").textContent = sh.needGov ? "اختار المحافظة"
      : (sh.free ? "مجاني" : (sh.known ? money(sh.fee) : "بيتحدد على واتساب"));
    $("#shipRow").classList.toggle("free", sh.free);
    $("#shipRow").classList.toggle("need-gov", sh.needGov);
    $("#cartTotal").textContent = sh.needGov ? "—" : money(grand);
    $("#cartTotal").classList.toggle("pending", sh.needGov);
    $("#shipNote").textContent = shipNoteText(sh);
    renderGovSelect();

    // صف خصم الكوبون + حالة خانة الكوبون
    if (coupOff > 0) {
      $("#cartCoupon").textContent = "−" + money(coupOff);
      $("#couponSumCode").textContent = cp.c.code;
      $("#couponSumRow").hidden = false;
    } else {
      $("#couponSumRow").hidden = true;
    }
    renderCouponUI(cp);

    if (saveTotal > 0) {
      $("#cartSave").textContent = money(saveTotal);
      $("#saveRow").hidden = false;
      $("#savePill").hidden = false;
      $("#savePill").textContent = "وفّرت " + money(saveTotal);
    } else {
      $("#saveRow").hidden = true;
      $("#savePill").hidden = true;
    }

    var bl = $("#bundleLines");
    bl.innerHTML = bundleLinesHTML(pr);
    bl.hidden = !pr.savings;
    $("#cartBody").hidden = false;

    // مؤشر الباكدج الناقص (ولو العرض ليه منتجات محددة، الضغط عليه بيفتح قايمتها)
    var nud = bundleNudge(n);
    var nudEl = $("#cartNudge");
    var nudOffer = -1;
    if (nud) {
      var bl2 = bundleList(), bi;
      for (bi = 0; bi < bl2.length; bi++) {
        if (bl2[bi].qty > n && offerHasItems(state.offers[bl2[bi].i])) { nudOffer = bl2[bi].i; break; }
      }
    }
    nudEl.innerHTML = nud ? '<i aria-hidden="true">+</i><span>' + esc(nud) +
      (nudOffer >= 0 ? ' <span class="bmore">اعرف المنتجات &#8250;</span>' : '') + '</span>' : "";
    if (nudOffer >= 0) { nudEl.setAttribute("data-offer-i", nudOffer); nudEl.classList.add("bclick"); }
    else { nudEl.removeAttribute("data-offer-i"); nudEl.classList.remove("bclick"); }
    nudEl.hidden = !nud || !$("#cartAlert").hidden;

    $("#cartBadge").hidden = n === 0;
    $("#cartBadge").textContent = n;
    $("#cartbar").hidden = n === 0;
    $("#cbCount").textContent = n;
    $("#cbTotal").textContent = money(grand);
  }

  function syncUI(changedId) {
    renderCart();
    if (changedId) {
      var card = document.querySelector('[data-card="' + changedId + '"] .cta');
      var b = state.byId[changedId];
      if (card && b) { card.innerHTML = ctaHTML(b); }
    }
  }

  /* ---------- رسالة الواتساب ---------- */
  function orderMessage(name, phone, addr, note, no, email) {
    var items = cartItems();
    var pr = priceCart(items);
    var cp = state.coupon ? couponCalc(state.coupon.code, pr.total) : null;
    var coupOff = (cp && cp.ok) ? cp.off : 0;
    var sh = shipInfo(pr.total);
    var afterCoupon = Math.max(0, pr.total - coupOff);
    var grand = sh.known ? afterCoupon + sh.fee : afterCoupon;
    var lines = [];
    lines.push("طلب جديد من موقع " + CFG.brand);
    if (no) { lines.push("رقم الأوردر: " + no); }
    lines.push("————————");
    items.forEach(function (it, i) {
      lines.push((i + 1) + ") " + it.book.title + " × " + it.qty + " = " + money(unitPrice(it.book) * it.qty));
    });
    lines.push("————————");
    if (pr.box) { lines.push(pr.box.box.title + ": " + money(pr.box.box.price)); }
    pr.uses.forEach(function (u) {
      lines.push((u.count > 1 ? u.count + " × " : "") + "عرض " + u.qty + " منتجات بـ" + money(u.price));
    });
    if (pr.singles > 0) { lines.push("منتجات فردية: " + pr.singles); }
    if (pr.savings > 0) { lines.push("قبل العرض: " + money(pr.individual) + " — وفّرت: " + money(pr.savings)); }
    lines.push("إجمالي المنتجات: " + money(pr.total) + " (عدد القطع: " + cartCount() + ")");
    if (coupOff > 0) { lines.push("كود الخصم: " + cp.c.code + " (−" + money(coupOff) + ")"); }
    if (sh.needGov) { lines.push("الشحن: حسب المحافظة"); }
    else if (sh.free) { lines.push("الشحن: مجاني"); }
    else if (sh.known) { lines.push("الشحن: " + money(sh.fee)); }
    else { lines.push("الشحن: بيتحدد على واتساب"); }
    lines.push(sh.known ? ("الإجمالي: " + money(grand)) : ("الإجمالي قبل الشحن: " + money(grand)));
    lines.push("الاسم: " + name);
    lines.push("الموبايل: " + phone);
    if (email) { lines.push("الإيميل: " + email); }
    if (state.shipGov) { lines.push("المحافظة: " + state.shipGov); }
    lines.push("العنوان: " + addr);
    if (note) { lines.push("ملاحظات: " + note); }
    return lines.join("\n");
  }

  function waLink(text) {
    var num = String(CFG.whatsapp || "").replace(/\D/g, "");
    return "https://wa.me/" + num + "?text=" + encodeURIComponent(text);
  }

  /* ---------- التوست ---------- */
  var toastT;
  function toast(msg) {
    var t = $("#toast");
    t.textContent = msg;
    t.classList.add("on");
    clearTimeout(toastT);
    toastT = setTimeout(function () { t.classList.remove("on"); }, 2400);
  }

  /* ---------- نسخ نص الطلب ---------- */
  function copyText(text) {
    return new Promise(function (resolve) {
      function fallback() {
        try {
          var ta = document.createElement("textarea");
          ta.value = text;
          ta.setAttribute("readonly", "");
          ta.style.position = "fixed";
          ta.style.top = "-2000px";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          ta.setSelectionRange(0, ta.value.length);
          var ok = document.execCommand("copy");
          document.body.removeChild(ta);
          resolve(!!ok);
        } catch (e) { resolve(false); }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { resolve(true); }, fallback);
      } else { fallback(); }
    });
  }

  /* ---------- التحقق قبل التأكيد ---------- */
  function readForm() {
    return {
      name: $("#fName").value.trim(),
      phone: $("#fPhone").value.trim(),
      addr: $("#fAddr").value.trim(),
      gov: ($("#fGov") && !$("#govField").hidden) ? $("#fGov").value.trim() : "",
      email: ($("#fEmail") ? $("#fEmail").value.trim() : ""),
      note: $("#fNote").value.trim()
    };
  }
  function showFormErr(err) {
    var box = $("#formErr");
    ["#fName", "#fPhone", "#fAddr", "#fGov"].forEach(function (s) { if ($(s)) { $(s).parentNode.classList.remove("bad"); } });
    if (!err) { box.hidden = true; box.textContent = ""; return; }
    box.hidden = false;
    box.textContent = err[1];
    $(err[0]).parentNode.classList.add("bad");
  }
  function checkForm(f) {
    if (f.name.length < 3) { return ["#fName", "اكتب اسمك (٣ حروف على الأقل)"]; }
    if (String(f.phone).replace(/\D/g, "").length < 10) { return ["#fPhone", "اكتب رقم موبايل صح (١١ رقم)"]; }
    if ((state.shipping || []).length && !f.gov) { return ["#fGov", "اختار المحافظة عشان نحسب الشحن"]; }
    if (f.addr.length < 8) { return ["#fAddr", "اكتب العنوان بالتفصيل (المحافظة والشارع)"]; }
    return null;
  }

  function showAlert(issues, auto) {
    var box = $("#cartAlert");
    var ul = $("#cartAlertList");
    if (!issues || !issues.length) {
      box.hidden = true;
      ul.innerHTML = "";
      return;
    }
    ul.innerHTML = issues.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");
    box.hidden = false;
    if ($("#cartAlertTitle")) {
      $("#cartAlertTitle").textContent = auto ? "الأسعار اتحدثت تلقائيًا" : "في تغيير في السلة";
    }
    // المؤشر مش وقته خالص والتنبيه ظاهر
    $("#cartNudge").hidden = true;
  }

  // بيقارن السلة بأسعار الشيت الحالية: سعر اتغير أو منتج خلص
  function collectIssues(books) {
    var byId = {}, issues = [];
    books.forEach(function (b) { byId[b.id] = b; });
    cartItems().forEach(function (it) {
      var b = byId[it.book.id];
      var m = state.meta[it.book.id] || {};
      if (!b) { issues.push(it.book.title + ": مش موجود في قايمة المنتجات دلوقتي"); return; }
      if (!b.available) { issues.push(b.title + ": خلص ومش متوفر حاليًا"); return; }
      var now = unitPrice(b), was = Number(m.p);
      if (was > 0 && now !== was) {
        issues.push(b.title + ": السعر اتغير من " + money(was) + " لـ" + money(now));
      }
    });
    return issues;
  }

  // بيحدّث بيانات المنتجات وبصمة الأسعار في السلة، ويشيل اللي خلص
  function applyRefresh(books) {
    state.books = books;
    state.byId = {};
    books.forEach(function (b) { state.byId[b.id] = b; });
    Object.keys(state.cart).forEach(function (id) {
      var b = state.byId[id];
      if (!b || !b.available) { delete state.cart[id]; delete state.meta[id]; return; }
      state.meta[id] = { p: unitPrice(b), t: b.title };
    });
    clearOrderNo();
    saveCart();
    var iss = state.priceIssues || [];
    showAlert(iss.length ? iss : null, true);
    state.pendingBooks = null;
    renderChips();
    renderGrid();
    renderCart();
  }

  function setBusy(on) {
    $("#confirmBtn").disabled = on;
    $("#copyBtn").disabled = on;
    $("#confirmBtn").classList.toggle("busy", on);
  }

  // بيرجع { text, no } أو null لو فيه مشكلة
  function prepareOrder() {
    var f = readForm();
    var err = checkForm(f);
    if (err) { showFormErr(err); $(err[0]).focus(); return Promise.resolve(null); }
    showFormErr(null);
    if (!cartItems().length) { return Promise.resolve(null); }
    setBusy(true);
    return fetchBooksLive().then(function (books) {
      setBusy(false);
      if (books && books.length) {
        var issues = collectIssues(books);
        if (issues.length) { state.priceIssues = issues; }
        applyRefresh(books);
        if (issues.length) {
          toast("حدّثنا الأسعار تلقائيًا وحسبنا الإجمالي من جديد");
        }
        if (!cartItems().length) { return null; }
      }
      var no = ensureOrderNo();
      $("#orderNo").hidden = false;
      $("#orderNo").textContent = "رقم الأوردر المؤقت: " + no;
      return { text: orderMessage(f.name, f.phone, f.addr, f.note, no, f.email), no: no, payload: orderPayload(f, no) };
    }, function () { setBusy(false); return null; });
  }

  /* ---------- فاتورة الطباعة ---------- */
  function invoiceHTML(f, no) {
    var items = cartItems();
    var pr = priceCart(items);
    var cp = state.coupon ? couponCalc(state.coupon.code, pr.total) : null;
    var coupOff = (cp && cp.ok) ? cp.off : 0;
    var sh = shipInfo(pr.total);
    var linesSum = 0;
    var rows = items.map(function (it, i) {
      var unit = unitPrice(it.book), line = unit * it.qty;
      linesSum += line;
      return '<tr><td class="c">' + (i + 1) + '</td><td>' + esc(it.book.title) + '</td>' +
        '<td class="c">' + it.qty + '</td><td class="n">' + money(unit) + '</td>' +
        '<td class="n">' + money(line) + '</td></tr>';
    }).join("");
    var bundleOff = Math.max(0, linesSum - pr.total);
    var afterCoupon = Math.max(0, pr.total - coupOff);
    var grand = sh.known ? afterCoupon + sh.fee : afterCoupon;
    var dstr = new Date().toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" });

    var tot = '<div><span>إجمالي المنتجات</span><b>' + money(linesSum) + '</b></div>';
    if (bundleOff > 0) { tot += '<div><span>خصم العروض</span><b>−' + money(bundleOff) + '</b></div>'; }
    if (coupOff > 0) {
      tot += '<div><span>خصم الكوبون' + (cp && cp.ok ? ' (' + esc(cp.c.code) + ')' : '') +
        '</span><b>−' + money(coupOff) + '</b></div>';
    }
    tot += '<div><span>الشحن</span><b>' +
      (sh.free ? 'مجاني' : (sh.known ? money(sh.fee) : 'بيتحدد على واتساب')) + '</b></div>';
    tot += '<div class="big"><span>الإجمالي</span><b>' + money(grand) + '</b></div>';

    return '<div class="inv-head">' +
      '<div class="inv-brand">' + esc(CFG.brand) + '<small>' + esc(CFG.tagline || '') + '</small></div>' +
      '<div class="inv-meta"><div><b>فاتورة طلب</b></div>' +
      '<div>رقم الأوردر: ' + esc(no || '-') + '</div>' +
      '<div>التاريخ: ' + esc(dstr) + '</div></div>' +
      '</div>' +
      '<div class="inv-cust">' +
      '<div><span>الاسم:</span> ' + esc(f.name) + '</div>' +
      '<div><span>الموبايل:</span> ' + esc(f.phone) + '</div>' +
      (f.gov ? '<div><span>المحافظة:</span> ' + esc(f.gov) + '</div>' : '') +
      '<div><span>العنوان:</span> ' + esc(f.addr) + '</div>' +
      (f.note ? '<div><span>ملاحظات:</span> ' + esc(f.note) + '</div>' : '') +
      '</div>' +
      '<table class="inv-tbl"><thead><tr><th class="c">#</th><th>المنتج</th><th class="c">الكمية</th>' +
      '<th class="n">السعر</th><th class="n">الإجمالي</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div class="inv-tot">' + tot + '</div>' +
      '<div class="inv-foot">' + esc(CFG.brand) + (CFG.area ? ' — ' + esc(CFG.area) : '') +
      (CFG.phone ? ' — <span class="ltr">' + esc(CFG.phone) + '</span>' : '') +
      '<br>' + esc(CFG.deliveryNote || '') + '</div>';
  }

  function printInvoice() {
    var f = readForm();
    var err = checkForm(f);
    if (err) { showFormErr(err); $(err[0]).focus(); return; }
    showFormErr(null);
    if (!cartItems().length) { return; }
    var no = ensureOrderNo();
    $("#orderNo").hidden = false;
    $("#orderNo").textContent = "رقم الأوردر: " + no;
    $("#invoice").innerHTML = invoiceHTML(f, no);
    try { window.print(); } catch (e) { toast("المتصفح مش بيسمح بالطباعة — جرّب من كروم"); }
  }

  /* ---------- السلة: فتح/قفل ---------- */
  var lastSync = 0;
  // بيجيب أسعار الشيت ويحسب السلة من جديد لوحدها (من غير أي زرار)
  function syncPricesQuietly() {
    if (!cartItems().length) { return; }
    if (Date.now() - lastSync < 20000) { return; }
    lastSync = Date.now();
    fetchBooksLive().then(function (books) {
      if (!books || !books.length) { return; }
      var issues = collectIssues(books);
      if (issues.length) { state.priceIssues = issues; }
      applyRefresh(books);
      if (issues.length) {
        toast("حدّثنا الأسعار والإجمالي تلقائيًا");
      }
    }, function () {});
  }

  function openCart() {
    $("#cart").classList.add("open");
    $("#cart").setAttribute("aria-hidden", "false");
    $("#backdrop").classList.add("on");
    document.body.style.overflow = "hidden";
    syncPricesQuietly();
  }
  function closeCart() {
    $("#cart").classList.remove("open");
    $("#cart").setAttribute("aria-hidden", "true");
    $("#backdrop").classList.remove("on");
    document.body.style.overflow = "";
  }

  /* ---------- ربط الأحداث ---------- */
  function wire() {
    document.addEventListener("click", function (e) {
      var t = e.target.closest("[data-add],[data-inc],[data-dec],[data-del],[data-cat],[data-offer-cat],[data-offer-i],[data-sheet-close]," +
        "[data-fav],[data-fav-filter],[data-share],[data-book],[data-book-close],[data-share-close],[data-share-act]," +
        "[data-list],[data-list-close],[data-coupon-remove]");
      if (!t) { return; }
      if (t.hasAttribute("data-sheet-close")) { closeOffer(); return; }
      if (t.hasAttribute("data-book-close")) { closeBook(); return; }
      if (t.hasAttribute("data-share-close")) { closeShare(); return; }
      if (t.hasAttribute("data-list-close")) { closeList(); return; }
      if (t.hasAttribute("data-coupon-remove")) { removeCoupon(); return; }
      if (t.hasAttribute("data-list")) { e.preventDefault(); openList(t.getAttribute("data-list")); return; }
      if (t.hasAttribute("data-fav")) { e.preventDefault(); toggleFav(t.getAttribute("data-fav")); return; }
      if (t.hasAttribute("data-fav-filter")) {
        e.preventDefault();
        state.favOnly = !state.favOnly;
        if (state.favOnly) { state.cat = "الكل"; }
        state.shown = PAGE;
        renderChips();
        renderGrid();
        document.getElementById("books").scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      if (t.hasAttribute("data-share")) { e.preventDefault(); openShare(t.getAttribute("data-share")); return; }
      if (t.hasAttribute("data-share-act")) { doShareAct(t.getAttribute("data-share-act")); return; }
      if (t.hasAttribute("data-book")) { e.preventDefault(); openBook(t.getAttribute("data-book")); return; }
      if (t.hasAttribute("data-offer-i")) {
        e.preventDefault();
        openOffer(parseInt(t.getAttribute("data-offer-i"), 10));
        return;
      }
      if (t.hasAttribute("data-offer-cat")) {
        state.cat = t.getAttribute("data-offer-cat") || "الكل";
        state.favOnly = false;
        state.shown = PAGE;
        renderChips();
        renderGrid();
        document.getElementById("books").scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      if (t.hasAttribute("data-add")) {
        var id = t.getAttribute("data-add");
        setQty(id, 1);
        var b = state.byId[id];
        toast("اتضاف للسلة: " + (b ? b.title : ""));
      } else if (t.hasAttribute("data-inc")) {
        var id2 = t.getAttribute("data-inc");
        setQty(id2, (state.cart[id2] || 0) + 1);
      } else if (t.hasAttribute("data-dec")) {
        var id3 = t.getAttribute("data-dec");
        setQty(id3, (state.cart[id3] || 0) - 1);
      } else if (t.hasAttribute("data-del")) {
        setQty(t.getAttribute("data-del"), 0);
      } else if (t.hasAttribute("data-cat")) {
        state.cat = t.getAttribute("data-cat");
        state.favOnly = false;
        state.shown = PAGE;
        renderChips();
        renderGrid();
        document.getElementById("books").scrollIntoView({ behavior: "smooth", block: "start" });
      }
      // لو قايمة عرض مفتوحة، نحدّثها بعد أي إضافة أو تقليل
      if (state.sheetOffer >= 0) { openOffer(state.sheetOffer); }
      if (state.bookId && !$("#bookSheet").hidden) { openBook(state.bookId); }
      if (state.listCat) { renderListBody(); }
    });

    var qT;
    $("#q").addEventListener("input", function (e) {
      var v = e.target.value;
      $("#qClear").hidden = !v;
      clearTimeout(qT);
      qT = setTimeout(function () {
        state.q = v;
        state.shown = PAGE;
        renderGrid();
      }, 140);
    });
    $("#qClear").addEventListener("click", function () {
      $("#q").value = ""; state.q = ""; $("#qClear").hidden = true; state.shown = PAGE; renderGrid(); $("#q").focus();
    });
    $("#sort").addEventListener("change", function (e) {
      state.sort = e.target.value; state.shown = PAGE; renderGrid();
    });
    $("#reset").addEventListener("click", function () {
      state.q = ""; state.cat = "الكل"; $("#q").value = ""; $("#qClear").hidden = true;
      state.shown = PAGE; renderChips(); renderGrid();
    });
    $("#more").addEventListener("click", function () {
      state.shown += PAGE; renderGrid();
    });

    $("#cartBtn").addEventListener("click", openCart);
    $("#cartbarBtn").addEventListener("click", openCart);
    $("#cartClose").addEventListener("click", closeCart);
    $("#backdrop").addEventListener("click", closeCart);
    $("#cartShop").addEventListener("click", function () {
      closeCart();
      document.getElementById("books").scrollIntoView({ behavior: "smooth" });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") { return; }
      if (state.shareId && !$("#shareSheet").hidden) { closeShare(); return; }
      if (state.listCat && !$("#listSheet").hidden) { closeList(); return; }
      if (state.bookId && !$("#bookSheet").hidden) { closeBook(); return; }
      if (state.sheetOffer >= 0) { closeOffer(); } else { closeCart(); }
    });

    $("#couponBtn").addEventListener("click", applyCouponClick);
    $("#couponInput").addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); applyCouponClick(); }
    });
    $("#randBtn").addEventListener("click", randomBook);
    $("#listShowAll").addEventListener("click", function () {
      if (!state.listCat) { return; }
      state.cat = state.listCat;
      state.favOnly = false;
      state.shown = PAGE;
      closeList();
      renderChips();
      renderGrid();
      document.getElementById("books").scrollIntoView({ behavior: "smooth", block: "start" });
    });

    $("#themeBtn").addEventListener("click", function () {
      applyTheme(themeNow() === "dark" ? "light" : "dark", true);
    });

    $("#osheetAdd").addEventListener("click", function () {
      if (state.sheetOffer >= 0) { addOfferToCart(state.sheetOffer); }
    });

    var govSel = $("#fGov");
    if (govSel) {
      govSel.addEventListener("change", function () {
        setGov(govSel.value);
        $("#govField").classList.remove("bad");
        showFormErr(null);
        renderCart();
      });
    }

    $("#confirmBtn").addEventListener("click", function () {
      prepareOrder().then(function (res) {
        if (!res) { return; }
        if (res.payload) {
          var p = res.payload;
          apiPost(p);
          rememberOrder(p.no, p.phone);
          saveLocalOrder({
            no: p.no, ts: new Date().toISOString(),
            phone: p.phone, name: p.name, email: p.email, gov: p.gov, addr: p.addr,
            note: p.note, total: p.total, ship: p.ship, coupon: p.coupon, status: "اتأكد",
            date: new Date().toLocaleDateString("ar-EG"),
            items: (p.items || []).map(function (x) { return x.title + " × " + x.qty; }).join("، ")
          });
          initTrack();
        }
        window.open(waLink(res.text), "_blank");
        state.priceIssues = [];
        toast("بعتنا الأوردر على واتساب — " + res.no);
      });
    });

    $("#printBtn").addEventListener("click", printInvoice);

    $("#copyBtn").addEventListener("click", function () {
      prepareOrder().then(function (res) {
        if (!res) { return; }
        copyText(res.text).then(function (ok) {
          toast(ok ? ("تم نسخ نص الطلب — " + res.no) : "مش قدرنا ننسخ، جرّب تاني");
        });
      });
    });

  }

  /* ---------- العروض + الباكدجات ---------- */
  /* ---------- قايمة منتجات العرض ---------- */
  function openOffer(i) {
    var o = state.offers[i];
    if (!offerHasItems(o)) { return false; }
    state.sheetOffer = i;

    var known = [], missing = [];
    o.items.forEach(function (x) { (x.book ? known : missing).push(x); });

    $("#osheetTitle").textContent = offerLabel(o);

    var sub = [];
    if (o.type === "flash") {
      sub.push("<p>عرض مؤقت" + (o.ends ? " — " + esc(endsText(o.ends)) : "") + "</p>");
    }
    if (o.price > 0 && o.qty > 0) {
      sub.push("<p>السعر: " + esc(arNum(o.qty) + " منتجات بـ" + money(o.price)) + "</p>");
      var sum = 0;
      known.forEach(function (x) { sum += unitPrice(x.book); });
      if (known.length >= o.qty && sum > o.price) {
        sub.push('<p class="os-save">لو خدتهم لوحدهم: ' + esc(money(sum)) + ' — بتوفر ' + esc(money(sum - o.price)) + "</p>");
      }
    }
    if (missing.length) {
      sub.push('<p class="os-miss">' + esc(arNum(missing.length) + " اسم مش لاقيه في الشيت — راجع الاسم في تبويب offers.") + "</p>");
    }
    $("#osheetSub").innerHTML = sub.join("");
    $("#osheetSub").hidden = !sub.length;

    $("#osheetList").innerHTML = o.items.map(function (x) {
      var b = x.book;
      if (!b) {
        return '<li class="oi oi-miss"><div class="oi-cover oi-q" aria-hidden="true">؟</div>' +
          '<div class="oi-info"><div class="oi-title">' + esc(x.name) + "</div>" +
          '<div class="oi-miss-line">مش موجود في الشيت</div></div></li>';
      }
      return '<li class="oi">' + coverHTML(b, "oi-cover") +
        '<div class="oi-info"><div class="oi-title">' + esc(b.title) + "</div>" +
        '<div class="oi-price">' + (b.available ? esc(money(unitPrice(b))) : "خلص") + "</div></div>" +
        '<div class="oi-side">' + ctaHTML(b) + "</div></li>";
    }).join("");

    var avail = 0;
    known.forEach(function (x) { if (x.book.available) { avail++; } });
    var addBtn = $("#osheetAdd");
    addBtn.hidden = avail === 0;
    addBtn.textContent = "أضيفهم للسلة (" + arNum(avail) + ")";
    $("#osheetNote").hidden = !missing.length;
    $("#osheetNote").textContent = missing.length ? "الأسماء اللي مش موجودة في الشيت مش هتتضاف — صحّحها في تبويب offers." : "";

    $("#offerSheet").hidden = false;
    $("#offerSheet").setAttribute("aria-hidden", "false");
    return true;
  }

  function closeOffer() {
    state.sheetOffer = -1;
    $("#offerSheet").hidden = true;
    $("#offerSheet").setAttribute("aria-hidden", "true");
  }

  function addOfferToCart(i) {
    var o = state.offers[i];
    if (!offerHasItems(o)) { return; }
    var added = 0, already = 0;
    o.items.forEach(function (x) {
      var b = x.book;
      if (!b || !b.available) { return; }
      if (state.cart[b.id] > 0) { already++; return; }
      state.cart[b.id] = 1;
      state.meta[b.id] = { p: unitPrice(b), t: b.title };
      added++;
    });
    if (added) { clearOrderNo(); saveCart(); syncUI(); }
    closeOffer();
    openCart();
    var msg = added === 1 ? ("ضفنا قطعة واحدة من " + offerLabel(o))
      : (added > 1 ? ("ضفنا " + arNum(added) + " منتجات من " + offerLabel(o)) : "");
    toast(msg || (already ? "المنتجات دي في السلة أصلًا" : "مفيش منتجات متاحة في العرض ده"));
  }

  function renderOffers() {
    var prices = (state.books || []).map(function (b) { return Number(b.price) || 0; })
      .sort(function (a, b) { return b - a; });

    // الباكدجات الأول عشان تبان من غير سكرول
    var html = [];
    bundleList().forEach(function (b) {
      var best = 0, i;
      for (i = 0; i < b.qty && i < prices.length; i++) { best += prices[i]; }
      var save = prices.length >= b.qty ? best - b.price : 0;
      var o = state.offers[b.i];
      var hasBooks = offerHasItems(o);
      // العرض اللي ليه منتجات محددة بنعرضه دايمًا؛ اللي من غير منتجات بنخفيه لو مش أوفر
      if (!hasBooks && prices.length >= b.qty && save <= 0) { return; }
      var sub = hasBooks
        ? (save > 0 ? "وفّر لحد " + money(save) + " · دوس تشوف المنتجات" : "دوس تشوف المنتجات")
        : (save > 0 ? "وفّر لحد " + money(save) : "اختار أي " + b.qty + " منتجات");
      html.push('<button class="offer offer-bundle"' + (hasBooks ? ' data-offer-i="' + b.i + '"' : ' data-offer-cat=""') + '>' +
        '<span class="offer-tag">باكدج</span>' +
        '<strong>' + esc(b.qty + " منتجات بـ" + money(b.price)) + '</strong>' +
        '<span class="offer-sub">' + esc(sub) + '</span>' +
        '</button>');
    });

    flashOffers().forEach(function (o) {
      var hasBooks = !!(o.items && o.items.length);
      if (!o.title && !o.ends && !hasBooks) { return; }
      var fl = o.ends ? endsText(o.ends) : "لفترة محدودة";
      if (hasBooks) { fl += " · دوس تشوف المنتجات"; }
      html.push('<button class="offer offer-flash"' + (hasBooks ? ' data-offer-i="' + o.i + '"' : ' data-offer-cat=""') + '>' +
        '<span class="offer-tag">فلاش سيل</span>' +
        '<strong>' + esc(o.title || "عرض مؤقت") + '</strong>' +
        '<span class="offer-sub flash-ends" data-ends="' + (o.ends || 0) + '">' + esc(fl) + '</span>' +
        '</button>');
    });

    (CFG.offers || []).forEach(function (o, i) {
      html.push('<button class="offer' + (i === 0 && !html.length ? " offer-main" : "") + '"' +
        (o.cat ? ' data-offer-cat="' + esc(o.cat) + '"' : ' data-offer-cat=""') + '>' +
        '<span class="offer-tag">' + esc(o.tag || "عرض") + '</span>' +
        '<strong>' + esc(o.title || "") + '</strong>' +
        '<span class="offer-sub">' + esc(o.sub || "") + '</span></button>');
    });

    $("#offers").innerHTML = html.join("");
  }

  /* ============================================================
     دفعة ١: المفضلة، المشاركة، الأكثر مبيعًا، وصل حديثًا، الوضع الليلي، التوفير
     ============================================================ */

  /* ---------- المفضلة ---------- */
  function loadFavs() {
    state.favs = {};
    try {
      var a = JSON.parse(localStorage.getItem(LS_FAV) || "[]");
      if (Array.isArray(a)) {
        a.forEach(function (id) { if (id) { state.favs[String(id)] = 1; } });
      }
    } catch (e) { state.favs = {}; }
  }
  function saveFavs() {
    try { localStorage.setItem(LS_FAV, JSON.stringify(Object.keys(state.favs))); } catch (e) {}
  }
  function favCount() {
    return Object.keys(state.favs).filter(function (id) { return !!state.byId[id]; }).length;
  }
  function toggleFav(id) {
    if (!state.byId[id]) { return; }
    var on = !state.favs[id];
    if (on) { state.favs[id] = 1; } else { delete state.favs[id]; }
    saveFavs();
    renderChips();
    renderGrid();
    if (state.bookId && !$("#bookSheet").hidden) { openBook(state.bookId); }
    toast(on ? "اتضاف للمفضلة ♥" : "اتشال من المفضلة");
  }
  function favBtnHTML(b, cls) {
    var on = !!state.favs[b.id];
    return '<button type="button" class="icon-btn fav-btn' + (on ? " on" : "") + (cls ? " " + cls : "") +
      '" data-fav="' + esc(b.id) + '" aria-pressed="' + (on ? "true" : "false") +
      '" aria-label="' + (on ? "شيله من المفضلة" : "ضيفه للمفضلة") + '">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M12 20.7 4.7 13.4a4.7 4.7 0 0 1 6.6-6.7l.7.7.7-.7a4.7 4.7 0 0 1 6.6 6.7Z"/></svg></button>';
  }

  /* ---------- الوضع الليلي ---------- */
  function themeNow() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }
  function applyTheme(t, save) {
    document.documentElement.setAttribute("data-theme", t);
    if (save) { try { localStorage.setItem(LS_THEME, t); } catch (e) {} }
    var btn = $("#themeBtn");
    if (btn) {
      btn.setAttribute("aria-pressed", t === "dark" ? "true" : "false");
      btn.setAttribute("aria-label", t === "dark" ? "الوضع النهاري" : "الوضع الليلي");
    }
    var mt = $("#themeColor");
    if (mt) { mt.setAttribute("content", t === "dark" ? "#14110e" : "#fbf7f1"); }
  }

  /* ---------- مشاركة المنتج ---------- */
  function bookUrl(id) {
    return location.origin + location.pathname + "?book=" + encodeURIComponent(id);
  }
  function shareBtnHTML(b, cls) {
    return '<button type="button" class="icon-btn share-btn' + (cls ? " " + cls : "") + '" data-share="' + esc(b.id) +
      '" aria-label="شارك المنتج"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="17.5" cy="5.6" r="2.5"/><circle cx="6.2" cy="12" r="2.5"/><circle cx="17.5" cy="18.4" r="2.5"/>' +
      '<path d="M8.4 10.8 15.3 7M8.4 13.2l6.9 3.8"/></svg></button>';
  }
  function openShare(id) {
    var b = state.byId[id];
    if (!b) { return; }
    state.shareId = id;
    var url = bookUrl(id);
    var txt = "«" + b.title + "» — من " + CFG.brand + " بـ" + money(unitPrice(b));
    $("#shareTitle").textContent = "شارك المنتج";
    var rows = [];
    if (navigator.share) {
      rows.push('<button type="button" class="sh-opt" data-share-act="native">' +
        '<span class="sh-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15.4V3.6M8.4 7.2 12 3.6l3.6 3.6"/><path d="M5.5 12v6.4a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V12"/></svg></span>' +
        '<span class="sh-txt"><strong>مشاركة</strong><span class="sh-sub">واتساب أو أي تطبيق على الموبايل</span></span></button>');
    }
    rows.push('<a class="sh-opt" data-share-act="wa" target="_blank" rel="noopener" href="' +
      esc("https://wa.me/?text=" + encodeURIComponent(txt + "\n" + url)) + '">' +
      '<span class="sh-ic wa" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.2a9.7 9.7 0 0 0-8.3 14.7L2.2 21.8l5-1.4A9.7 9.7 0 1 0 12 2.2Zm5.1 13.4c-.2.6-1.2 1.1-1.7 1.2-.4 0-.9.2-3-.6-2.5-1-4.1-3.6-4.2-3.7-.1-.2-1-1.4-1-2.6s.6-1.8.9-2.1c.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .6.4.2.5.7 1.7.8 1.9 0 .1.1.3 0 .5-.1.2-.1.3-.3.4l-.4.5c-.1.1-.3.3-.1.5.1.2.6 1.1 1.4 1.8 1 .9 1.8 1.1 2 1.2.3.1.4.1.6-.1l.8-1c.2-.2.3-.2.6-.1l1.7.8c.3.1.4.2.5.3.1.1.1.7-.1 1.3Z"/></svg></span>' +
      '<span class="sh-txt"><strong>واتساب</strong><span class="sh-sub">ابعت المنتج لحد</span></span></a>');
    rows.push('<a class="sh-opt" data-share-act="fb" target="_blank" rel="noopener" href="' +
      esc("https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(url)) + '">' +
      '<span class="sh-ic fb" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.6-1.5h1.5V4.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21h3.1Z"/></svg></span>' +
      '<span class="sh-txt"><strong>فيسبوك</strong><span class="sh-sub">انشرها على صفحتك</span></span></a>');
    rows.push('<button type="button" class="sh-opt" data-share-act="copy">' +
      '<span class="sh-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2.4"/><path d="M15 6.5V5.4A2.4 2.4 0 0 0 12.6 3H5.4A2.4 2.4 0 0 0 3 5.4v7.2A2.4 2.4 0 0 0 5.4 15h1.1"/></svg></span>' +
      '<span class="sh-txt"><strong>نسخ اللينك</strong><span class="sh-sub">الصق اللينك في أي مكان</span></span></button>');
    $("#shareBody").innerHTML = rows.join("");
    $("#shareSheet").hidden = false;
    $("#shareSheet").setAttribute("aria-hidden", "false");
  }
  function closeShare() {
    state.shareId = "";
    $("#shareSheet").hidden = true;
    $("#shareSheet").setAttribute("aria-hidden", "true");
  }
  function doShareAct(act) {
    var b = state.byId[state.shareId];
    if (!b) { return; }
    var url = bookUrl(b.id);
    var txt = "«" + b.title + "» — من " + CFG.brand + " بـ" + money(unitPrice(b));
    if (act === "native") {
      if (navigator.share) {
        navigator.share({ title: b.title, text: txt, url: url }).catch(function () {});
      }
      return;
    }
    if (act === "copy") {
      copyText(url).then(function (ok) {
        toast(ok ? "اتنسخ لينك المنتج" : "مش قدرنا ننسخ، جرّب تاني");
      });
    }
  }

  /* ---------- صفحة المنتج (لينك المشاركة) ---------- */
  function openBook(id) {
    var b = state.byId[id];
    if (!b) { return false; }
    state.bookId = id;
    var eff = unitPrice(b), old = Math.round(Number(b.price) || 0);
    var html = '<div class="bs-top">' + coverHTML(b, "bs-cover") +
      '<div class="bs-info"><h3 class="bs-title">' + esc(b.title) + '</h3>' +
      (b.author ? '<p class="bs-author">' + esc(b.author) + '</p>' : '') +
      '<span class="bs-cat">' + esc(b.category) + '</span>' +
      '</div></div>';

    html += '<div class="cmp">';
    if (eff < old) {
      html += '<div class="cmp-row"><span>السعر الأصلي</span><s>' + money(old) + '</s></div>' +
        '<div class="cmp-row"><span>سعر العرض</span><b>' + money(eff) + '</b></div>' +
        '<div class="cmp-row save"><span>توفيرك</span><b>' + money(old - eff) +
        (old > 0 ? ' (' + arNum(Math.round((old - eff) * 100 / old)) + '%)' : '') + '</b></div>';
    } else {
      html += '<div class="cmp-row"><span>السعر</span><b>' + money(old) + '</b></div>';
    }
    html += '</div>';
    if (b.desc) { html += '<p class="bs-desc">' + esc(b.desc) + '</p>'; }
    html += revBlockHTML(b);
    var sims = similarBooks(b, 8);
    if (sims.length) {
      html += '<div class="sim"><div class="sim-head"><strong>منتجات شبهه</strong><span>من نفس القسم وبسعر قريب</span></div>' +
        '<div class="sim-scroll">' + sims.map(function (x) {
          return '<button type="button" class="rail-card" data-book="' + esc(x.id) + '">' +
            coverHTML(x, "rail-cover") +
            '<span class="rail-title">' + esc(x.title) + '</span>' +
            '<span class="rail-price">' + (x.available ? money(unitPrice(x)) : "خلص") + '</span></button>';
        }).join("") + '</div></div>';
    }
    if (!b.available) { html += notifyBlockHTML(b); }
    $("#bsBody").innerHTML = html;
    $("#bsFoot").innerHTML = '<div class="bs-actions"><div class="bs-buy">' + ctaHTML(b) + '</div>' +
      favBtnHTML(b, "bs-ico") + shareBtnHTML(b, "bs-ico") + '</div>';
    $("#bookSheet").hidden = false;
    $("#bookSheet").setAttribute("aria-hidden", "false");
    loadReviews(id);
    return true;
  }
  function closeBook() {
    state.bookId = "";
    $("#bookSheet").hidden = true;
    $("#bookSheet").setAttribute("aria-hidden", "true");
  }

  /* ---------- الأكثر مبيعًا (من تبويب orders) + وصل حديثًا ---------- */
  function loadOrders() {
    var url = sheetUrl((CFG.sheets || {}).orders);
    if (!url) { return Promise.resolve([]); }
    return loadTable(LS_CACHE.orders, url).then(function (res) {
      return res ? res.rows : [];
    }).catch(function () { return []; });
  }

  function ordersCol(head) {
    var names = ["المنتجات", "منتجات", "الطلبات", "الطلب", "books", "items", "titles"];
    var i, j, h;
    for (i = 0; i < (head || []).length; i++) {
      h = norm(head[i]);
      if (!h) { continue; }
      for (j = 0; j < names.length; j++) { if (h === norm(names[j])) { return i; } }
    }
    return -1;
  }

  function computeBest(rows) {
    var out = [];
    if (!rows || rows.length < 2) { return out; }
    var col = ordersCol(rows[0]);
    if (col < 0) { col = 4; }
    var counts = {}, order = [], i;
    for (i = 1; i < rows.length; i++) {
      splitNames(rows[i][col]).forEach(function (nm) {
        var q = 1, name = nm;
        var mq = nm.match(/^(.*?)\s*(?:×|x|\*)\s*(\d{1,3})\s*$/i);
        if (mq) { name = mq[1]; q = parseInt(mq[2], 10) || 1; }
        var b = findBookByName(name);
        if (!b) { return; }
        if (!counts[b.id]) { counts[b.id] = 0; order.push(b.id); }
        counts[b.id] += q;
      });
    }
    order.sort(function (a, b) { return counts[b] - counts[a]; });
    order.slice(0, 8).forEach(function (id) { out.push(state.byId[id]); });
    return out.filter(Boolean);
  }

  function bestFromSettings(st) {
    var raw = st && st.best_sellers ? String(st.best_sellers) : "";
    if (!raw) { return []; }
    return splitNames(raw).map(findBookByName).filter(Boolean).slice(0, 8);
  }

  function computeNewest() {
    var dated = state.books.filter(function (b) { return Number(b.addedAt) > 0; });
    if (dated.length >= 3) {
      dated.sort(function (a, b) { return b.addedAt - a.addedAt; });
      return dated.slice(0, 10);
    }
    // مفيش تواريخ في الشيت: نعرض آخر المنتجات المضافة في التبويب
    return state.books.slice(-10).reverse();
  }

  function railCardHTML(b) {
    return '<button type="button" class="rail-card" data-book="' + esc(b.id) + '">' +
      coverHTML(b, "rail-cover") +
      '<span class="rail-title">' + esc(b.title) + '</span>' +
      '<span class="rail-price">' + (b.available ? money(unitPrice(b)) : "خلص") + '</span>' +
      '</button>';
  }

  function renderRails() {
    var best = state.best || [], nw = state.newest || [], html = "";
    if (best.length >= 3) {
      html += '<section class="rail"><div class="rail-head"><h2>الأكثر مبيعًا</h2>' +
        '<span class="rail-sub">المنتجات اللي الناس طلبتها أكتر</span></div>' +
        '<div class="rail-scroll">' + best.map(railCardHTML).join("") + '</div></section>';
    }
    if (nw.length >= 3) {
      html += '<section class="rail"><div class="rail-head"><h2>وصل حديثًا</h2>' +
        '<span class="rail-sub">آخر المنتجات اللي ضفناها للمتجر</span></div>' +
        '<div class="rail-scroll">' + nw.map(railCardHTML).join("") + '</div></section>';
    }
    var box = $("#rails");
    box.innerHTML = html;
    box.hidden = !html;
  }

  /* ---------- الإعدادات القادمة من الشيت ---------- */
  function applySettings(st) {
    if (!st) { return; }
    state.settings = st;
    if (st.site_name) { CFG.brand = String(st.site_name).trim(); }
    if (st.tagline) { CFG.tagline = String(st.tagline).trim(); }
    if (st.whatsapp_number) {
      CFG.whatsapp = String(st.whatsapp_number).replace(/\D/g, "");
      CFG.phone = "+" + CFG.whatsapp;
    }
    if (st.delivery_note) { CFG.deliveryNote = String(st.delivery_note).trim(); }
    CFG.hero = CFG.hero || {};
    if (st.hero_title) { CFG.hero.title = String(st.hero_title).trim(); }
    if (st.hero_sub) { CFG.hero.text = String(st.hero_sub).trim(); }
    var flag = norm(st.flash_sale_enabled == null ? "نعم" : st.flash_sale_enabled);
    CFG.flashSaleEnabled = !(flag === "لا" || flag === "no" || flag === "false" || flag === "0" || flag === "off" || flag === "مقفول");
  }

  function tickEnds() {
    var els = document.querySelectorAll("[data-ends]");
    Array.prototype.forEach.call(els, function (el) {
      var ts = Number(el.getAttribute("data-ends")) || 0;
      if (!ts) { return; }
      el.textContent = endsText(ts);
    });
  }
  setInterval(tickEnds, 30000);

  /* ---------- الإعدادات في الواجهة ---------- */
  function paintConfig() {
    document.title = CFG.brand + " — " + (CFG.tagline || "أدوات منزلية");
    $("#brandName").textContent = CFG.brand;
    $("#brandTag").textContent = CFG.tagline;
    $("#brandMark").textContent = CFG.brand.trim().charAt(0);
    $("#ftrBrand").textContent = CFG.brand;
    $("#ftrLine").textContent = CFG.deliveryNote || "";

    var h = CFG.hero || {};
    if (h.eyebrow) { $("#heroEyebrow").textContent = h.eyebrow; }
    if (h.title) { $("#heroTitle").textContent = h.title; }
    if (h.text) { $("#heroText").textContent = h.text; }
    if (h.cta) { $("#heroCta").textContent = h.cta; }
    if (h.chip) { $("#heroChip").textContent = h.chip; }

    var icons = {
      cash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/></svg>',
      truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 7h10v9h-10z"/><path d="M12.5 10h4l3 3v3h-7z"/><circle cx="6.5" cy="18" r="1.6"/><circle cx="16.5" cy="18" r="1.6"/></svg>',
      chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 12.2c0 3.9-3.8 7-8.5 7-1 0-2-.14-2.9-.4L4 20.5l1.3-3.4A6.7 6.7 0 0 1 3.5 12.2c0-3.9 3.8-7 8.5-7s8.5 3.1 8.5 7Z"/></svg>'
    };
    $("#features").innerHTML = (CFG.features || []).map(function (f) {
      return '<div class="feat">' + (icons[f.icon] || icons.cash) +
        '<strong>' + esc(f.title) + '</strong><span>' + esc(f.sub) + '</span></div>';
    }).join("");

    if (CFG.deliveryNote) { $("#policy").textContent = CFG.deliveryNote; }

    renderOffers();
    $("#areaLine").textContent = CFG.area ? "المتجر: " + CFG.area : "";
    $("#waLink").href = waLink("السلام عليكم، عندي سؤال عن منتجات " + CFG.brand);
    $("#telLink").href = "tel:" + String(CFG.phone || "").replace(/\s/g, "");
  }

  /* ============================================================
     دفعة ٢: كوبونات، صندوق مفاجآت، قوائم قراءة، بحث ذكي، منتج عشوائي، ترشيحات، اختيارات المتجر
     ============================================================ */

  /* ---------- أدوات أعمدة عامة ---------- */
  function findColIn(headRow, names) {
    var i, j, h;
    for (i = 0; i < (headRow || []).length; i++) {
      h = norm(headRow[i]);
      if (!h) { continue; }
      for (j = 0; j < names.length; j++) {
        if (h === norm(names[j]) || h.indexOf(norm(names[j])) === 0) { return i; }
      }
    }
    return -1;
  }

  /* ---------- أكواد الخصم (تبويب coupons) ---------- */
  var COUPON_HEADS = {
    code: ["الكود", "كود", "كود الخصم", "code", "coupon"],
    value: ["النسبة أو المبلغ", "النسبة او المبلغ", "الخصم", "قيمة الخصم", "القيمة", "value", "discount", "amount"],
    min: ["الحد الأدنى", "الحد الادني", "أقل مبلغ", "اقل مبلغ", "minimum", "min"],
    ends: ["تاريخ الانتهاء", "تاريخ الانتهاء ", "ينتهي", "expires", "expiry", "ends"],
    active: ["مفعل", "فعال", "شغال", "active", "enabled"],
    desc: ["الوصف", "ملاحظة", "وصف", "note", "desc", "label"]
  };

  function couponKey(v) {
    return String(v == null ? "" : v).toUpperCase()
      .replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); })
      .replace(/[\s\u200e\u200f\-_]/g, "");
  }

  function parseCoupons(rows) {
    if (!rows || rows.length < 2) { return []; }
    var head = rows[0];
    var c = {
      code: findColIn(head, COUPON_HEADS.code),
      value: findColIn(head, COUPON_HEADS.value),
      min: findColIn(head, COUPON_HEADS.min),
      ends: findColIn(head, COUPON_HEADS.ends),
      active: findColIn(head, COUPON_HEADS.active),
      desc: findColIn(head, COUPON_HEADS.desc)
    };
    if (c.code < 0) { c.code = 0; }
    if (c.value < 0) { c.value = 1; }
    var out = [];
    rows.slice(1).forEach(function (r) {
      var code = String(r[c.code] == null ? "" : r[c.code]).trim();
      if (!code) { return; }
      var raw = String(r[c.value] == null ? "" : r[c.value]).trim();
      var pct = /[%٪]/.test(raw) || norm(raw).indexOf("نسب") >= 0;
      var val = toNum(raw);
      // لو الخلية اتحولت لنسبة مئوية في الشيت بتبقى 0.1 بدل 10%
      if (!pct && val > 0 && val < 1) { pct = true; val = Math.round(val * 10000) / 100; }
      out.push({
        code: code,
        key: couponKey(code),
        pct: pct,
        value: val,
        min: c.min >= 0 ? toNum(r[c.min]) : 0,
        ends: c.ends >= 0 ? parseEnds(r[c.ends]) : 0,
        active: c.active >= 0 ? isYes(r[c.active]) : true,
        desc: c.desc >= 0 ? String(r[c.desc] == null ? "" : r[c.desc]).trim() : ""
      });
    });
    return out;
  }

  function loadCoupons() {
    var url = sheetUrl((CFG.sheets || {}).coupons);
    if (!url) { return Promise.resolve([]); }
    return loadTable(LS_CACHE.coupons, url).then(function (res) {
      return res ? parseCoupons(res.rows) : [];
    }).catch(function () { return []; });
  }

  function findCoupon(code) {
    var k = couponKey(code), i;
    if (!k) { return null; }
    for (i = 0; i < (state.coupons || []).length; i++) {
      if (state.coupons[i].key === k) { return state.coupons[i]; }
    }
    return null;
  }

  // بيرجع { ok, c, off, why }
  function couponCalc(code, sub) {
    var c = findCoupon(code);
    if (!c) { return { ok: false, why: "الكود مش موجود — راجع الكود أو جرّب واحد تاني" }; }
    if (!c.active) { return { ok: false, c: c, why: "الكود ده مش شغال دلوقتي" }; }
    if (c.ends && c.ends <= Date.now()) { return { ok: false, c: c, why: "الكود انتهت مدته" }; }
    if (c.min > 0 && sub < c.min) {
      return { ok: false, c: c, why: "الكود شغال على الطلبات من " + money(c.min) + " — ناقصك " + money(c.min - sub) };
    }
    var off = c.pct ? Math.round(sub * Math.min(90, c.value) / 100) : Math.min(Math.round(c.value), sub);
    if (!(off > 0)) { return { ok: false, c: c, why: "الكود مالوش خصم على الطلب ده" }; }
    return { ok: true, c: c, off: off };
  }

  function savedCoupon() {
    try {
      var o = JSON.parse(localStorage.getItem(LS_COUPON) || "null");
      return (o && o.code) ? String(o.code) : "";
    } catch (e) { return ""; }
  }
  function setCoupon(code) {
    state.coupon = code ? { code: code } : null;
    try {
      if (code) { localStorage.setItem(LS_COUPON, JSON.stringify({ code: code })); }
      else { localStorage.removeItem(LS_COUPON); }
    } catch (e) {}
  }

  function renderCouponUI(cp) {
    var inp = $("#couponInput"), btn = $("#couponBtn"), msg = $("#couponMsg");
    if (!inp || !msg) { return; }
    if (state.coupon && state.coupon.code && couponKey(inp.value) !== couponKey(state.coupon.code)) {
      inp.value = state.coupon.code;
    }
    if (!state.coupon || !state.coupon.code) {
      msg.hidden = true;
      msg.textContent = "";
      msg.className = "coupon-msg";
      inp.classList.remove("ok");
      btn.textContent = "تطبيق";
      return;
    }
    if (cp && cp.ok) {
      var label = cp.c.pct ? (arNum(cp.c.value) + "٪") : money(cp.c.value);
      msg.hidden = false;
      msg.className = "coupon-msg ok";
      msg.innerHTML = "الكود شغال — خصم " + esc(label) + " (" + esc(money(cp.off)) + ')' +
        ' <button type="button" data-coupon-remove="1">شيل</button>';
      inp.classList.add("ok");
      btn.textContent = "مطبّق";
    } else {
      msg.hidden = false;
      msg.className = "coupon-msg";
      msg.innerHTML = esc((cp && cp.why) || "الكود مش مظبوط") +
        ' <button type="button" data-coupon-remove="1">شيل</button>';
      inp.classList.remove("ok");
      btn.textContent = "تطبيق";
    }
  }

  function applyCouponClick() {
    var raw = String($("#couponInput").value || "").trim();
    if (!raw) { removeCoupon(); return; }
    var c = findCoupon(raw);
    if (!c) {
      state.coupon = { code: raw };
      try { localStorage.removeItem(LS_COUPON); } catch (e) {}
      renderCart();
      toast("الكود مش موجود");
      return;
    }
    setCoupon(c.code);
    var pr = priceCart(cartItems());
    var cp = couponCalc(c.code, pr.total);
    renderCart();
    toast(cp.ok ? ("الكود اتطبق — وفّرت " + money(cp.off)) : cp.why);
  }

  function removeCoupon() {
    setCoupon("");
    var inp = $("#couponInput");
    if (inp) { inp.value = ""; inp.classList.remove("ok"); }
    renderCart();
  }

  /* ---------- اختيارات المتجر (تبويب picks) ---------- */
  function loadPicks() {
    var url = sheetUrl((CFG.sheets || {}).picks);
    if (!url) { return Promise.resolve([]); }
    return loadTable(LS_CACHE.picks, url).then(function (res) {
      if (!res) { return []; }
      var head = res.rows[0] || [];
      var nc = findColIn(head, ["الاسم", "اسم المنتج", "المنتج", "name", "title", "book"]);
      var mc = findColIn(head, ["ملاحظة", "الوصف", "note", "desc"]);
      if (nc < 0) { nc = 0; }
      var out = [];
      res.rows.slice(1).forEach(function (r) {
        var nm = String(r[nc] == null ? "" : r[nc]).trim();
        if (!nm) { return; }
        out.push({ name: nm, note: mc >= 0 ? String(r[mc] == null ? "" : r[mc]).trim() : "" });
      });
      return out;
    }).catch(function () { return []; });
  }

  function resolvePicks() {
    var seen = {};
    state.picks = (state.picks || []).map(function (p) {
      var b = findBookByName(p.name);
      if (!b || seen[b.id]) { return null; }
      seen[b.id] = 1;
      return { book: b, name: p.name, note: p.note || "" };
    }).filter(Boolean);
  }

  function renderPicks() {
    var box = $("#picks"), list = state.picks || [], html;
    if (!list.length) { box.hidden = true; return; }
    html = '<section class="rail"><div class="rail-head"><h2>اختيارات المتجر</h2>' +
      '<span class="rail-sub">قايمة مختارة من صاحب المتجر</span></div><div class="rail-scroll">';
    list.forEach(function (p) {
      var b = p.book;
      html += '<button type="button" class="rail-card pick-card" data-book="' + esc(b.id) + '">' +
        coverHTML(b, "rail-cover") +
        '<span class="rail-title">' + esc(b.title) + '</span>' +
        '<span class="rail-price">' + (b.available ? money(unitPrice(b)) : "خلص") + '</span>' +
        (p.note ? '<span class="pick-note">' + esc(p.note) + '</span>' : '') + '</button>';
    });
    html += '</div></section>';
    box.innerHTML = html;
    box.hidden = false;
  }

  /* ---------- صندوق المفاجآت ---------- */
  function renderSurprise() {
    var bs = boxList(), html = "", box = $("#surprise");
    bs.forEach(function (b) {
      var sum = 0;
      b.books.forEach(function (x) { sum += unitPrice(x); });
      var save = Math.max(0, sum - b.price);
      html += '<div class="sbox"><span class="sb-ic" aria-hidden="true">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M3.5 8.6h17v3.2h-17zM5.2 11.8h13.6v8.6H5.2zM12 8.6v11.8"/>' +
        '<path d="M12 8.6C10.7 5.5 9.4 4.1 8 4.1a2.2 2.2 0 0 0 0 4.5zM12 8.6c1.3-3.1 2.6-4.5 4-4.5a2.2 2.2 0 0 1 0 4.5z"/></svg></span>' +
        '<span class="sb-txt"><strong>' + esc(b.title) + '</strong>' +
        '<span>' + arNum(b.books.length) + ' منتجات مختارة' +
        (save > 0 ? ' — بدل ' + money(sum) + '، توفير ' + money(save) : '') +
        ' · مش عارف تختار؟ سيبها علينا</span></span>' +
        '<button type="button" class="sb-btn" data-offer-i="' + b.i + '">افتح الصندوق</button></div>';
    });
    box.innerHTML = html;
    box.hidden = !html;
  }

  /* ---------- قوائم قراءة من عمود القسم ---------- */
  function catCounts() {
    var counts = {}, cats = [];
    state.books.forEach(function (b) {
      if (counts[b.category] == null) { counts[b.category] = 0; cats.push(b.category); }
      counts[b.category]++;
    });
    cats.sort(function (a, b) { return counts[b] - counts[a] || String(a).localeCompare(String(b), "ar"); });
    return { counts: counts, cats: cats };
  }

  function renderLists() {
    var cc = catCounts(), box = $("#lists"), html;
    var cats = cc.cats.filter(function (c) { return cc.counts[c] >= 3; }).slice(0, 9);
    if (cats.length < 2) { box.hidden = true; return; }
    html = '<section class="rail"><div class="rail-head"><h2>أقسام المتجر</h2>' +
      '<span class="rail-sub">اختار القسم وشوف اللي فيه</span></div><div class="rail-scroll">';
    cats.forEach(function (c) {
      var sample = state.books.filter(function (b) { return b.category === c; }).slice(0, 3);
      html += '<button type="button" class="list-card" data-list="' + esc(c) + '">' +
        '<span class="lc-covers">' + sample.map(function (b) { return coverHTML(b, "lc-cover"); }).join("") + '</span>' +
        '<span class="lc-name">' + esc(c) + '</span>' +
        '<span class="lc-sub">' + arNum(cc.counts[c]) + ' منتج · افتح القائمة</span></button>';
    });
    html += '</div></section>';
    box.innerHTML = html;
    box.hidden = false;
  }

  function renderListBody() {
    var cat = state.listCat, list, avail = 0;
    if (!cat) { return; }
    list = state.books.filter(function (b) { return b.category === cat; });
    $("#listBody").innerHTML = list.map(function (b) {
      if (b.available) { avail++; }
      return '<li class="oi">' + coverHTML(b, "oi-cover") +
        '<div class="oi-info"><div class="oi-title">' + esc(b.title) + '</div>' +
        '<div class="oi-price">' + (b.available ? esc(money(unitPrice(b))) : "خلص") + '</div></div>' +
        '<div class="oi-side">' + ctaHTML(b) + '</div></li>';
    }).join("");
    $("#listSub").innerHTML = '<p>' + esc(arNum(list.length) + ' منتج في «' + cat + '»') +
      (avail < list.length ? ' — ' + esc(arNum(list.length - avail) + ' خلص مؤقتًا') : '') + '</p>';
  }

  function openList(cat) {
    if (!cat) { return; }
    state.listCat = cat;
    $("#listTitle").textContent = cat;
    renderListBody();
    $("#listSheet").hidden = false;
    $("#listSheet").setAttribute("aria-hidden", "false");
  }
  function closeList() {
    state.listCat = "";
    $("#listSheet").hidden = true;
    $("#listSheet").setAttribute("aria-hidden", "true");
  }

  /* ---------- منتج عشوائي ---------- */
  function randomBook() {
    var pool = filtered().filter(function (b) { return b.available; });
    if (!pool.length) { pool = state.books.filter(function (b) { return b.available; }); }
    if (!pool.length) { toast("مفيش منتجات متاحة دلوقتي"); return; }
    var b = pool[Math.floor(Math.random() * pool.length)];
    openBook(b.id);
    toast("جرّب المنتج ده: " + b.title);
  }

  /* ---------- ترشيحات: منتجات شبه المنتج اللي بيتفرج عليه ---------- */
  function similarBooks(b, max) {
    var out = [], bw = searchWords(b.title + " " + b.desc + " " + b.author);
    state.books.forEach(function (x) {
      if (x.id === b.id) { return; }
      var sc = 0;
      if (x.category === b.category) { sc += 1.3; }
      if (b.author && norm(x.author) && norm(x.author) === norm(b.author)) { sc += 1.1; }
      sc += Math.max(0, 0.6 - Math.abs((Number(x.price) || 0) - (Number(b.price) || 0)) / 60);
      var xt = norm(x.title + " " + x.desc), shared = 0;
      bw.forEach(function (w) { if (w.length > 3 && xt.indexOf(w) >= 0) { shared++; } });
      sc += Math.min(0.5, shared * 0.18);
      if (!x.available) { sc -= 0.6; }
      if (sc > 0.7) { out.push({ b: x, sc: sc }); }
    });
    out.sort(function (p, q) { return q.sc - p.sc || (p.b.price - q.b.price); });
    return out.slice(0, max || 6).map(function (o) { return o.b; });
  }

  /* ---------- خدمة الطلبات (Apps Script) ---------- */
  var LS_LAST = "mmarket_last_order_v1";
  var LS_MYORDERS = "masar_home_orders_v1";

  function localOrders() {
    try { return JSON.parse(localStorage.getItem(LS_MYORDERS) || "[]") || []; } catch (e) { return []; }
  }
  function saveLocalOrder(o) {
    try {
      var a = localOrders().filter(function (x) { return x.no !== o.no; });
      a.unshift(o);
      localStorage.setItem(LS_MYORDERS, JSON.stringify(a.slice(0, 300)));
    } catch (e) {}
  }
  function localStatus(no, phone) {
    var want = String(no || "").trim().toUpperCase();
    var ph = String(phone || "").replace(/\D/g, "");
    var list = localOrders(), i, o;
    for (i = 0; i < list.length; i++) {
      o = list[i];
      if (String(o.no || "").toUpperCase() !== want) { continue; }
      if (String(o.phone || "").replace(/\D/g, "").slice(-9) !== ph.slice(-9)) { return { ok: false, error: "phone" }; }
      return { ok: true, order: o };
    }
    return { ok: false, error: "none" };
  }
  var jsonpSeq = 0;

  function apiOn() {
    return !!(CFG.apiUrl && /^https?:\/\//.test(String(CFG.apiUrl)));
  }

  // قراءة من Apps Script عن طريق JSONP (بيتجاوز مشكلة CORS)
  function apiGet(params) {
    return new Promise(function (resolve) {
      if (!apiOn()) { resolve(null); return; }
      var cb = "masarCb" + (++jsonpSeq) + "_" + Date.now();
      var q = Object.keys(params).map(function (k) {
        return encodeURIComponent(k) + "=" + encodeURIComponent(params[k]);
      }).join("&");
      var s = document.createElement("script");
      var done = false;
      var t = setTimeout(function () { finish(null); }, 15000);
      function finish(data) {
        if (done) { return; }
        done = true;
        clearTimeout(t);
        try { delete window[cb]; } catch (e) { window[cb] = undefined; }
        if (s.parentNode) { s.parentNode.removeChild(s); }
        resolve(data || null);
      }
      window[cb] = function (data) { finish(data); };
      s.onerror = function () { finish(null); };
      s.src = CFG.apiUrl + (CFG.apiUrl.indexOf("?") >= 0 ? "&" : "?") + q + "&callback=" + cb;
      document.head.appendChild(s);
    });
  }

  // منتجة لـ Apps Script: no-cors، مش بنستنى رد
  function apiPost(payload) {
    if (!apiOn()) { return Promise.resolve(false); }
    try {
      return fetch(CFG.apiUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
      }).then(function () { return true; }, function () { return false; });
    } catch (e) { return Promise.resolve(false); }
  }

  function rememberOrder(no, phone) {
    try { localStorage.setItem(LS_LAST, JSON.stringify({ no: no, phone: phone })); } catch (e) {}
  }
  function lastOrder() {
    try { return JSON.parse(localStorage.getItem(LS_LAST) || "null"); } catch (e) { return null; }
  }

  function orderPayload(f, no) {
    var items = cartItems();
    var pr = priceCart(items);
    var cp = state.coupon ? couponCalc(state.coupon.code, pr.total) : null;
    var coupOff = (cp && cp.ok) ? cp.off : 0;
    var sh = shipInfo(pr.total);
    var afterCoupon = Math.max(0, pr.total - coupOff);
    return {
      action: "order",
      no: no,
      name: f.name,
      phone: f.phone,
      email: f.email || "",
      gov: state.shipGov || f.gov || "",
      addr: f.addr,
      note: f.note || "",
      items: items.map(function (it) { return { title: it.book.title, qty: it.qty }; }),
      total: afterCoupon,
      ship: sh.known ? sh.fee : "",
      coupon: (cp && cp.ok) ? cp.c.code : ""
    };
  }

  /* ---------- تتبع الطلب ---------- */
  var TRACK_STEPS = ["اتأكد", "اترتب", "اتشحن", "اتسلم"];

  // بيرجع رقم الخطوة اللي وصلها الأوردر: 0 لسه جديد، 4 اتسلم، -1 ملغي
  function statusStep(s) {
    var t = norm(s);
    if (t.indexOf("ملغ") >= 0 || t.indexOf("cancel") >= 0) { return -1; }
    if (t.indexOf("تسلم") >= 0 || t.indexOf("deliver") >= 0) { return 4; }
    if (t.indexOf("شحن") >= 0 || t.indexOf("ship") >= 0) { return 3; }
    if (t.indexOf("رتب") >= 0 || t.indexOf("تجهيز") >= 0 || t.indexOf("prepar") >= 0) { return 2; }
    if (t.indexOf("تاكد") >= 0 || t.indexOf("confirm") >= 0) { return 1; }
    return 0;
  }

  function trackCardHTML(o) {
    var step = statusStep(o.status);
    var h = '<div class="track-card">' +
      '<div class="track-top"><span class="track-no">' + esc(o.no) + '</span>' +
      '<span class="track-state' + (step < 0 ? " cancel" : "") + '">' + esc(o.status || "جديد") + '</span></div>';
    if (step < 0) {
      h += '<p class="track-cancel">الأوردر ده ملغي. لو مش متأكد كلمنا على واتساب.</p>';
    } else {
      h += '<ol class="track-steps">';
      var nowIdx = step > 0 ? step - 1 : 0;
      TRACK_STEPS.forEach(function (name, i) {
        var cls = (i < step ? "done" : "") + (i === nowIdx ? " now" : "");
        h += '<li class="' + cls.trim() + '"><span class="dot"></span><span class="lbl">' + name + '</span></li>';
      });
      h += '</ol>';
      if (step === 4) { h += '<p class="track-done">وصل — شكرًا ليك 🌿</p>'; }
    }
    var meta = [];
    if (o.date) { meta.push("تاريخ الطلب: " + o.date); }
    if (o.total) {
      var tk = Number(o.total) || 0;
      var shp = (o.ship === "" || o.ship == null) ? 0 : (Number(o.ship) || 0);
      meta.push(shp > 0
        ? ("المنتجات: " + money(tk) + " + شحن " + money(shp) + " = " + money(tk + shp))
        : ("الإجمالي: " + money(tk)));
    }
    if (meta.length) { h += '<p class="track-meta">' + meta.join(" — ") + '</p>'; }
    if (o.items) { h += '<p class="track-items">' + esc(o.items) + '</p>'; }
    h += '<a class="btn btn-ghost small" target="_blank" rel="noopener" href="' +
      waLink("أهلاً، بستفسر عن أوردر " + o.no) + '">كلمنا على واتساب</a>';
    h += '</div>';
    return h;
  }

  function doTrack() {
    var no = ($("#tNo") ? $("#tNo").value : "").trim();
    var phone = ($("#tPhone") ? $("#tPhone").value : "").trim();
    var out = $("#tOut");
    if (!no || String(phone).replace(/\D/g, "").length < 8) {
      out.hidden = false;
      out.innerHTML = '<p class="track-err">اكتب رقم الأوردر ورقم الموبايل اللي طلبت بيه.</p>';
      return;
    }
    out.hidden = false;
    out.innerHTML = '<p class="track-load">بندوّر على أوردرك…</p>';
    var lookup = apiOn() ? apiGet({ action: "status", no: no, phone: phone }) : Promise.resolve(localStatus(no, phone));
    lookup.then(function (res) {
      if (!res) {
        out.innerHTML = '<p class="track-err">الخدمة مش راضية ترد دلوقتي. جرّب تاني بعد شوية أو كلمنا على واتساب.</p>';
        return;
      }
      if (!res.ok) {
        var msg = res.error === "phone"
          ? "الرقم اللي منتجاتته مش هو اللي في الأوردر. جرّب الرقم اللي طلبت بيه."
          : "مفيش أوردر بالرقم ده. راجع الرقم تاني.";
        out.innerHTML = '<p class="track-err">' + esc(msg) + '</p>';
        return;
      }
      out.innerHTML = trackCardHTML(res.order || {});
    });
  }

  var trackWired = false;

  // بيتنادى أول تحميل وكمان بعد أي أوردر جديد، عشان قسم التتبع يظهر على طول
  function initTrack() {
    var sec = $("#track");
    if (!sec) { return; }
    var has = apiOn() || localOrders().length > 0;
    sec.hidden = !has;
    var hb = $("#trackBtn");
    if (hb) { hb.hidden = !has; }
    if (!has) { return; }

    var lo = lastOrder();
    if (lo) {
      if ($("#tNo") && !$("#tNo").value) { $("#tNo").value = lo.no || ""; }
      if ($("#tPhone") && !$("#tPhone").value) { $("#tPhone").value = lo.phone || ""; }
    }
    if (trackWired) { return; }
    trackWired = true;

    var btn = $("#tBtn");
    if (btn) { btn.addEventListener("click", doTrack); }
    if (hb) {
      hb.addEventListener("click", function () {
        sec.hidden = false;
        sec.scrollIntoView({ behavior: "smooth", block: "start" });
        setTimeout(function () { if ($("#tNo")) { $("#tNo").focus(); } }, 400);
      });
    }
    ["#tNo", "#tPhone"].forEach(function (s) {
      var el = $(s);
      if (el) { el.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); doTrack(); } }); }
    });
  }

  /* ---------- تقييمات المنتجات ---------- */
  function starsHTML(n) {
    var full = Math.round(Number(n) || 0), h = "", i;
    for (i = 1; i <= 5; i++) {
      h += '<span class="star' + (i <= full ? " on" : "") + '">★</span>';
    }
    return '<span class="stars-ro">' + h + '</span>';
  }

  function revListHTML(d) {
    if (!d || !d.count) {
      return '<p class="rev-none">مفيش تقييمات للمنتج ده لسه. لو استخدمته، قيّمه وانت أول واحد.</p>';
    }
    return (d.reviews || []).map(function (r) {
      return '<div class="rev-item"><div class="rev-line">' + starsHTML(r.s) +
        '<b>' + esc(r.n) + '</b>' + (r.d ? '<small>' + esc(r.d) + '</small>' : '') + '</div>' +
        (r.c ? '<p class="rev-txt">' + esc(r.c) + '</p>' : '') + '</div>';
    }).join("");
  }

  function revDraft(id) {
    if (!state.revDraft || state.revDraft.id !== id) { state.revDraft = { id: id, stars: 5, name: "", comment: "" }; }
    return state.revDraft;
  }

  function revFormHTML(b) {
    var d = revDraft(b.id);
    var h = '<form class="rev-form" id="revForm" data-rev="' + esc(b.id) + '">' +
      '<p class="rev-q">قيّم المنتج (' + esc(b.title) + ')</p>' +
      '<div class="star-pick" id="revStars">';
    for (var i = 1; i <= 5; i++) {
      h += '<button type="button" class="sp' + (i <= d.stars ? " on" : "") + '" data-star="' + i + '" aria-label="' + i + ' نجوم">★</button>';
    }
    h += '</div>' +
      '<div class="field-row">' +
      '<div class="field"><label for="revName">اسمك <span class="opt">(اختياري)</span></label>' +
      '<input id="revName" type="text" maxlength="40" placeholder="اسمك" value="' + esc(d.name) + '"></div>' +
      '<div class="field"><label for="revStarsLbl">النجوم</label>' +
      '<input id="revStarsLbl" type="text" readonly value="' + d.stars + ' من 5"></div>' +
      '</div>' +
      '<div class="field"><label for="revComment">تعليقك <span class="opt">(اختياري)</span></label>' +
      '<textarea id="revComment" rows="2" maxlength="400" placeholder="رأيك في المنتج">' + esc(d.comment) + '</textarea></div>' +
      '<button class="btn btn-dark" type="submit">ابعت التقييم</button>' +
      '<p class="rev-msg" id="revMsg" hidden></p>' +
      '</form>';
    return h;
  }

  function revBlockHTML(b) {
    if (!apiOn()) { return ""; }
    var d = state.reviews[b.id];
    var h = '<div class="rev" id="bsRev"><div class="rev-head"><strong>تقييمات القراء</strong>';
    if (d && d.count) {
      h += '<span class="rev-avg">' + starsHTML(d.avg) + '<b>' + d.avg + '</b><small>(' + d.count + ')</small></span>';
    }
    h += '</div><div id="revList">' + (d ? revListHTML(d) : '<p class="rev-none">بنجيب التقييمات…</p>') + '</div>';
    h += revFormHTML(b);
    h += '</div>';
    return h;
  }

  function loadReviews(id, force) {
    if (!apiOn()) { return; }
    if (!force && state.reviews[id]) { return; }
    apiGet({ action: "reviews", book: id }).then(function (res) {
      if (!res || !res.ok) { return; }
      state.reviews[id] = res;
      var list = $("#revList");
      if (list && state.bookId === id) { list.innerHTML = revListHTML(res); }
      var head = document.querySelector("#bsRev .rev-head");
      if (head && state.bookId === id) {
        var old = head.querySelector(".rev-avg");
        if (res.count) {
          var avg = '<span class="rev-avg">' + starsHTML(res.avg) + '<b>' + res.avg + '</b><small>(' + res.count + ')</small></span>';
          if (old) { old.outerHTML = avg; } else { head.insertAdjacentHTML("beforeend", avg); }
        }
      }
    });
  }

  function submitReview(form) {
    var id = form.getAttribute("data-rev");
    var d = revDraft(id);
    var msg = $("#revMsg");
    msg.hidden = false;
    msg.textContent = "بنبعت تقييمك…";
    apiPost({
      action: "review",
      book: id,
      bookTitle: state.byId[id] ? state.byId[id].title : "",
      stars: d.stars,
      name: ($("#revName") ? $("#revName").value.trim() : ""),
      comment: ($("#revComment") ? $("#revComment").value.trim() : "")
    }).then(function (sent) {
      if (!sent) {
        msg.textContent = "التقييم مش راضي يوصل. جرّب تاني بعد شوية.";
        return;
      }
      msg.textContent = "شكرًا! بنحفظ تقييمك…";
      setTimeout(function () {
        loadReviews(id, true);
        setTimeout(function () {
          var m = $("#revMsg");
          if (m) { m.textContent = "تم. تقييمك ظهر فوق ↑"; }
          if ($("#revComment")) { $("#revComment").value = ""; }
          state.revDraft = { id: id, stars: 5, name: "", comment: "" };
          if (state.bookId === id && $("#revName")) { $("#revName").value = ""; }
        }, 2200);
      }, 900);
    });
  }

  /* ---------- تنبيهات التوفر ---------- */
  function notifyBlockHTML(b) {
    if (!apiOn()) {
      return '<p class="bs-sold">المنتج ده خلص مؤقتًا — كلمنا على واتساب ونعرفك لما يرجع.</p>';
    }
    return '<div class="notify" id="bsNotify"><p class="nt-title">المنتج ده خلص مؤقتًا</p>' +
      '<p class="nt-sub">سيب رقمك ونكلمك أول ما يرجع للمتجر.</p>' +
      '<div class="field-row">' +
      '<div class="field"><label for="ntName">اسمك <span class="opt">(اختياري)</span></label>' +
      '<input id="ntName" type="text" maxlength="40" placeholder="اسمك"></div>' +
      '<div class="field"><label for="ntPhone">رقم الموبايل</label>' +
      '<input id="ntPhone" type="tel" inputmode="tel" maxlength="14" placeholder="01xxxxxxxxx"></div>' +
      '</div>' +
      '<button class="btn btn-dark" type="button" id="ntBtn" data-notify="' + esc(b.id) + '">بلغني لما يرجع</button>' +
      '<p class="nt-msg" id="ntMsg" hidden></p></div>';
  }

  function submitNotify(id) {
    var phone = ($("#ntPhone") ? $("#ntPhone").value.trim() : "");
    var msg = $("#ntMsg");
    msg.hidden = false;
    if (String(phone).replace(/\D/g, "").length < 10) {
      msg.textContent = "اكتب رقم موبايل صح (١١ رقم).";
      return;
    }
    msg.textContent = "بنسجل رقمك…";
    apiPost({
      action: "notify",
      book: id,
      bookTitle: state.byId[id] ? state.byId[id].title : "",
      name: ($("#ntName") ? $("#ntName").value.trim() : ""),
      phone: phone
    }).then(function (sent) {
      msg.textContent = sent
        ? "تمام، سجلناك. هنكلمك أول ما المنتج يرجع."
        : "مش راضي يتسجل دلوقتي. جرّب تاني أو كلمنا على واتساب.";
    });
  }

  /* ---------- ربط أحداث التقييم والتنبيه ---------- */
  document.addEventListener("submit", function (e) {
    var f = e.target && e.target.closest ? e.target.closest("#revForm") : null;
    if (!f) { return; }
    e.preventDefault();
    submitReview(f);
  });
  document.addEventListener("click", function (e) {
    var sp = e.target && e.target.closest ? e.target.closest("[data-star]") : null;
    if (sp) {
      var d = revDraft(state.bookId);
      d.stars = parseInt(sp.getAttribute("data-star"), 10) || 5;
      var wrap = $("#revStars");
      if (wrap) {
        Array.prototype.forEach.call(wrap.querySelectorAll(".sp"), function (b, i) {
          b.classList.toggle("on", i < d.stars);
        });
      }
      if ($("#revStarsLbl")) { $("#revStarsLbl").value = d.stars + " من 5"; }
      return;
    }
    var nb = e.target && e.target.closest ? e.target.closest("[data-notify]") : null;
    if (nb) { submitNotify(nb.getAttribute("data-notify")); }
  });
  document.addEventListener("input", function (e) {
    if (!state.bookId) { return; }
    var d = revDraft(state.bookId);
    if (e.target.id === "revName") { d.name = e.target.value; }
    else if (e.target.id === "revComment") { d.comment = e.target.value; }
  });

  /* ---------- تشغيل ---------- */
  function init() {
    loadCart();
    loadFavs();
    wire();
    applyTheme(themeNow(), false);

    Promise.all([loadSettings(), loadOffers(), loadBooks(), loadOrders(), loadCoupons(), loadPicks(), loadShipping()]).then(function (res) {
      applySettings(res[0]);
      state.offers = res[1] || [];
      state.coupons = res[4] || [];
      state.picks = res[5] || [];
      // الشحن: لو التبويب فيه محافظات بنستخدمه، ولو فاضي بنرجع للسعر الثابت في settings
      state.shipping = res[6] || [];
      if (state.shipping.length) { setGov(savedGov()); } else { state.shipGov = ""; }
      var savedC = savedCoupon();
      state.coupon = savedC ? { code: savedC } : null;
      var books = res[2] || [];
      paintConfig();
      state.books = books;
      state.byId = {};
      books.forEach(function (b) { state.byId[b.id] = b; });
      resolveOffers();
      resolvePicks();
      state.newest = computeNewest();
      state.best = computeBest(res[3] || []);
      if (!state.best.length) { state.best = bestFromSettings(state.settings); }

      // نشيل من السلة أي منتج مش موجود في البيانات الجديدة، أو خلص
      var dropped = [];
      Object.keys(state.cart).forEach(function (id) {
        var b = state.byId[id];
        if (!b || !b.available) {
          if (b) { dropped.push(b.title); }
          delete state.cart[id];
          delete state.meta[id];
          return;
        }
        // سلة قديمة من غير بصمة سعر: ناخد السعر الحالي
        if (!state.meta[id] || !Number(state.meta[id].p)) {
          state.meta[id] = { p: unitPrice(b), t: b.title };
        }
      });
      saveCart();
      if (dropped.length) {
        toast("شيلنا من السلة منتجات خلصت: " + dropped.join("، "));
      }

      renderOffers();
      renderSurprise();
      renderRails();
      renderLists();
      renderPicks();
      renderChips();
      renderGrid();
      renderCart();
      tickEnds();
      initTrack();

      // لينك منتج متشارك: ?book=<id> بيفتح صفحة المنتج
      var bm = location.search.match(/[?&]book=([^&#]+)/);
      if (bm) {
        var bid = decodeURIComponent(bm[1]);
        if (state.byId[bid]) { setTimeout(function () { openBook(bid); }, 80); }
      }

      // معاينة للسكرين شوت: index.html?preview=cart&n=3&fill=1&pick=pricey
      if (/[?&]preview=cart/.test(location.search) && books.length > 2) {
        var pn = parseInt((location.search.match(/[?&]n=(\d+)/) || [])[1], 10);
        if (!pn || pn < 1) { pn = 3; }
        var pool = books.slice();
        if (/[?&]pick=pricey/.test(location.search)) {
          pool.sort(function (a, b) { return b.price - a.price; });
        }
        state.cart = {};
        state.meta = {};
        for (var pi = 0; pi < pn && pi < pool.length; pi++) {
          state.cart[pool[pi].id] = 1;
          state.meta[pool[pi].id] = { p: unitPrice(pool[pi]), t: pool[pi].title };
        }
        saveCart();
        syncUI();
        if (/[?&]fill=1/.test(location.search)) {
          $("#fName").value = "ريان سيد";
          $("#fPhone").value = "01017382723";
          $("#fAddr").value = "بني سويف، شارع أحمد عرابي، عمارة ٥ الدور التاني";
        }
        var gq = (location.search.match(/[?&]gov=([^&#]+)/) || [])[1];
        if (gq) { setGov(decodeURIComponent(gq)); renderCart(); }
        openCart();
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else { init(); }
})();
