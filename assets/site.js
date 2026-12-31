/* ============================================================
   مسار ماركت — سكربت الموقع
   كل حاجة بتتقرا من data/config.js و data/catalog.js
   ============================================================ */
(function () {
  "use strict";

  var CFG = window.SITE_CONFIG || {};
  var CATS = window.CATS || [];
  var PRODUCTS = window.PRODUCTS || [];

  var WA = String(CFG.whatsapp || "201000000000").replace(/\D/g, "");
  var CUR = CFG.currency || "ج.م";
  var LS = "masar_cart_v3";
  var SHIP = { inside: 30, outside: 55, freeOver: 500 };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function money(n) {
    n = Math.round(Number(n) || 0);
    return n.toLocaleString("en-US") + " " + CUR;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function norm(s) {
    return String(s || "")
      .replace(/[\u064B-\u065F\u0670]/g, "")
      .replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .replace(/\s+/g, " ").trim().toLowerCase();
  }
  function byId(id) { for (var i = 0; i < PRODUCTS.length; i++) { if (PRODUCTS[i].id === id) { return PRODUCTS[i]; } } return null; }
  function catName(id) { for (var i = 0; i < CATS.length; i++) { if (CATS[i].id === id) { return CATS[i].name; } } return ""; }

  var toastTimer = null;
  function toast(msg) {
    var t = $("#toast");
    if (!t) { return; }
    t.textContent = msg;
    t.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("on"); }, 2200);
  }

  /* ---------------- إعدادات عامة ---------------- */
  function applyConfig() {
    var brand = CFG.brand || "مسار ماركت";
    if ($("#brandName")) { $("#brandName").textContent = brand; }
    if ($("#brandTag") && CFG.tagline) { $("#brandTag").textContent = CFG.tagline; }
    document.title = brand + " — " + (CFG.tagline || "بقالة ومنظفات");

    var area = (CFG.area || "بني سويف").split("،")[0];
    if ($("#heroArea")) { $("#heroArea").textContent = area; }
    if ($("#aboutArea")) { $("#aboutArea").textContent = area; }
    if ($("#aboutAddr")) { $("#aboutAddr").textContent = CFG.address || (area + "، مصر"); }
    if ($("#ftrAddr")) { $("#ftrAddr").textContent = CFG.address || (area + "، مصر"); }
    if ($("#aboutHours")) { $("#aboutHours").textContent = CFG.hours || "يوميًا من ٩ صباحًا لـ ١١ مساءً"; }
    if ($("#ftrHours")) { $("#ftrHours").textContent = CFG.hoursShort || CFG.hours || "يوميًا ٩ ص – ١١ م"; }
    if ($("#aboutPhone")) { $("#aboutPhone").textContent = CFG.phone || ("+" + WA); }
    if ($("#ftrNote") && CFG.deliveryNote) { $("#ftrNote").textContent = CFG.deliveryNote; }
    if ($("#year")) { $("#year").textContent = new Date().getFullYear(); }
    if ($("#statProducts")) { $("#statProducts").textContent = PRODUCTS.length; }

    var wa = "https://wa.me/" + WA + "?text=" + encodeURIComponent("السلام عليكم، عايز أستفسر عن منتجات " + brand);
    ["#waTop", "#waHero", "#waFoot"].forEach(function (sel) {
      var el = $(sel);
      if (el) { el.setAttribute("href", wa); }
    });
    var tel = $("#telFoot");
    if (tel) { tel.setAttribute("href", "tel:+" + WA); }
  }

  /* ---------------- الأقسام ---------------- */
  function renderCats() {
    var grid = $("#catsGrid");
    if (grid) {
      grid.innerHTML = CATS.map(function (c) {
        var n = PRODUCTS.filter(function (p) { return p.cat === c.id; }).length;
        return '<a class="cat" href="#products" data-cat="' + esc(c.id) + '">' +
          '<figure><img src="' + esc(c.img) + '" alt="' + esc(c.name) + '" loading="lazy" width="400" height="400"></figure>' +
          '<div class="cat-b"><b>' + esc(c.name) + '</b><span>' + n + ' منتج</span></div></a>';
      }).join("");
      grid.addEventListener("click", function (e) {
        var a = e.target.closest("[data-cat]");
        if (!a) { return; }
        e.preventDefault();
        setCat(a.getAttribute("data-cat"));
        $("#products").scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    var chips = $("#catChips");
    if (chips) {
      chips.innerHTML = '<button class="chip on" type="button" data-cat="all">الكل</button>' +
        CATS.map(function (c) {
          return '<button class="chip" type="button" data-cat="' + esc(c.id) + '">' + esc(c.name) + '</button>';
        }).join("") +
        '<span class="spacer"></span>' +
        '<label class="sort">ترتيب: <select id="sortSel">' +
          '<option value="feat">الأكثر صلة</option>' +
          '<option value="low">الأرخص الأول</option>' +
          '<option value="high">الأغلى الأول</option>' +
          '<option value="name">بالاسم</option>' +
        '</select></label>';
      chips.addEventListener("click", function (e) {
        var b = e.target.closest("[data-cat]");
        if (!b) { return; }
        setCat(b.getAttribute("data-cat"));
      });
      var sortSel = $("#sortSel");
      if (sortSel) { sortSel.addEventListener("change", function () { state.sort = this.value; state.shown = PAGE; renderGrid(); }); }
    }

    var fc = $("#ftrCats");
    if (fc) {
      fc.innerHTML = CATS.map(function (c) {
        return '<li><a href="#products" data-cat="' + esc(c.id) + '">' + esc(c.name) + '</a></li>';
      }).join("");
      fc.addEventListener("click", function (e) {
        var a = e.target.closest("[data-cat]");
        if (!a) { return; }
        e.preventDefault();
        setCat(a.getAttribute("data-cat"));
        $("#products").scrollIntoView({ behavior: "smooth" });
      });
    }
  }

  /* ---------------- شبكة المنتجات ---------------- */
  var PAGE = 12;
  var state = { cat: "all", q: "", sort: "feat", shown: PAGE };

  function filtered() {
    var q = norm(state.q);
    var list = PRODUCTS.filter(function (p) {
      if (state.cat !== "all" && p.cat !== state.cat) { return false; }
      if (!q) { return true; }
      return norm(p.name + " " + p.brand + " " + catName(p.cat) + " " + (p.desc || "")).indexOf(q) >= 0;
    });
    if (state.sort === "low") { list = list.slice().sort(function (a, b) { return a.price - b.price; }); }
    if (state.sort === "high") { list = list.slice().sort(function (a, b) { return b.price - a.price; }); }
    if (state.sort === "name") { list = list.slice().sort(function (a, b) { return a.name.localeCompare(b.name, "ar"); }); }
    return list;
  }

  function cardHTML(p) {
    var off = p.old && p.old > p.price ? Math.round((1 - p.price / p.old) * 100) : 0;
    var out = (p.stock === 0);
    return '<article class="card" data-id="' + esc(p.id) + '">' +
      '<div class="card-media" data-open="' + esc(p.id) + '">' +
        '<img src="' + esc(p.img) + '" alt="' + esc(p.name) + '" loading="lazy" width="560" height="420">' +
        (off ? '<span class="badge">خصم ' + off + '٪</span>' : '') +
        '<span class="badge-cat">' + esc(catName(p.cat)) + '</span>' +
        (out ? '<div class="card-out"><span>خلص مؤقتًا</span></div>' : '') +
      '</div>' +
      '<div class="card-b">' +
        '<span class="card-brand">' + esc(p.brand) + '</span>' +
        '<h3 class="card-title" data-open="' + esc(p.id) + '">' + esc(p.name) + '</h3>' +
        '<span class="card-unit">' + esc(p.unit || "") + '</span>' +
        '<div class="card-foot">' +
          '<div class="price"><b>' + money(p.price) + '</b>' + (p.old ? '<s>' + money(p.old) + '</s>' : '') + '</div>' +
          '<button class="add" type="button" data-add="' + esc(p.id) + '" aria-label="أضف ' + esc(p.name) + ' للسلة"' + (out ? " disabled" : "") + '>' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>' +
          '</button>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function renderGrid() {
    var grid = $("#grid");
    if (!grid) { return; }
    var list = filtered();
    var slice = list.slice(0, state.shown);
    grid.innerHTML = slice.length ? slice.map(cardHTML).join("") :
      '<div class="empty">مفيش منتج بالاسم ده. جرّب كلمة تانية أو اختار قسم تاني.</div>';

    var line = $("#resultsLine");
    if (line) {
      line.innerHTML = list.length
        ? 'بيبان <b>' + slice.length + '</b> من <b>' + list.length + '</b> منتج' +
          (state.cat !== "all" ? ' في قسم <b>' + esc(catName(state.cat)) + '</b>' : "")
        : 'مفيش نتايج مطابقة.';
    }
    var mw = $("#moreWrap");
    if (mw) { mw.hidden = !(list.length > state.shown); }
  }

  function setCat(cat) {
    state.cat = cat || "all";
    state.shown = PAGE;
    $$("#catChips .chip").forEach(function (c) {
      c.classList.toggle("on", c.getAttribute("data-cat") === state.cat);
    });
    renderGrid();
  }

  /* ---------------- السلة ---------------- */
  var cart = load();

  function load() {
    try {
      var raw = JSON.parse(localStorage.getItem(LS) || "[]");
      if (!Array.isArray(raw)) { return []; }
      return raw.filter(function (it) { return it && byId(it.id) && it.qty > 0; })
        .map(function (it) { return { id: it.id, qty: Math.min(99, Math.max(1, Number(it.qty) || 1)) }; });
    } catch (e) { return []; }
  }
  function save() {
    try { localStorage.setItem(LS, JSON.stringify(cart)); } catch (e) {}
  }
  function count() { return cart.reduce(function (s, it) { return s + it.qty; }, 0); }
  function itemsTotal() {
    return cart.reduce(function (s, it) { var p = byId(it.id); return s + (p ? p.price * it.qty : 0); }, 0);
  }
  function shipFee(total) {
    if (!total) { return 0; }
    if (total >= SHIP.freeOver) { return 0; }
    return state.gov && state.gov !== "بني سويف" ? SHIP.outside : SHIP.inside;
  }

  function add(id, qty) {
    var p = byId(id);
    if (!p || p.stock === 0) { return; }
    var line = null;
    for (var i = 0; i < cart.length; i++) { if (cart[i].id === id) { line = cart[i]; } }
    if (line) { line.qty = Math.min(99, line.qty + (qty || 1)); }
    else { cart.push({ id: id, qty: qty || 1 }); }
    save(); paintCart(); toast("اتضاف للسلة: " + p.name);
  }
  function setQty(id, qty) {
    for (var i = 0; i < cart.length; i++) {
      if (cart[i].id === id) {
        cart[i].qty = Math.max(0, Math.min(99, qty));
        if (cart[i].qty === 0) { cart.splice(i, 1); }
        break;
      }
    }
    save(); paintCart();
  }
  function removeLine(id) {
    cart = cart.filter(function (it) { return it.id !== id; });
    save(); paintCart();
  }

  function paintCart() {
    var cc = $("#cartCount");
    if (cc) {
      var n = count();
      cc.textContent = n;
      cc.hidden = n === 0;
    }
    var cl = $("#cartCountLine");
    if (cl) { cl.textContent = count() + " صنف في السلة"; }

    var body = $("#cartBody");
    var foot = $("#cartFoot");
    if (!body) { return; }
    if (!cart.length) {
      body.innerHTML = '<div class="drawer-empty">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 7h12l-1.2 12.2a2 2 0 0 1-2 1.8H9.2a2 2 0 0 1-2-1.8z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>' +
        'السلة فاضية. اختار منتج وابدأ طلبك.</div>';
      if (foot) { foot.hidden = true; }
      return;
    }
    body.innerHTML = cart.map(function (it) {
      var p = byId(it.id);
      if (!p) { return ""; }
      return '<div class="cart-item" data-line="' + esc(p.id) + '">' +
        '<img src="' + esc(p.img) + '" alt="' + esc(p.name) + '" width="64" height="64" loading="lazy">' +
        '<div>' +
          '<div class="ci-top"><b>' + esc(p.name) + '</b>' +
            '<button class="ci-del" type="button" data-del="' + esc(p.id) + '" aria-label="شيل من السلة">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
          '</div>' +
          '<div class="ci-bottom">' +
            '<span class="qty">' +
              '<button type="button" data-dec="' + esc(p.id) + '" aria-label="قلل">−</button>' +
              '<span>' + it.qty + '</span>' +
              '<button type="button" data-inc="' + esc(p.id) + '" aria-label="زود">+</button>' +
            '</span>' +
            '<span class="ci-price">' + money(p.price * it.qty) + '</span>' +
          '</div>' +
        '</div>' +
      '</div>';
    }).join("");

    var total = itemsTotal();
    var ship = shipFee(total);
    if (foot) {
      foot.hidden = false;
      $("#sumItems").textContent = money(total);
      $("#sumShip").innerHTML = ship === 0
        ? '<span class="free">مجاني</span>'
        : money(ship);
      $("#sumTotal").textContent = money(total + ship);
    }
  }

  /* ---------------- مودال المنتج ---------------- */
  function openPV(id) {
    var p = byId(id);
    if (!p) { return; }
    var off = p.old && p.old > p.price ? Math.round((1 - p.price / p.old) * 100) : 0;
    $("#pvBody").innerHTML =
      '<div class="pv-img"><img src="' + esc(p.img) + '" alt="' + esc(p.name) + '" width="640" height="640"></div>' +
      '<div class="pv-body">' +
        '<span class="card-brand">' + esc(p.brand) + ' · ' + esc(catName(p.cat)) + '</span>' +
        '<h3>' + esc(p.name) + '</h3>' +
        '<div class="pv-price"><b>' + money(p.price) + '</b>' + (p.old ? '<s>' + money(p.old) + '</s>' : '') +
          (off ? '<span class="badge" style="position:static">خصم ' + off + '٪</span>' : '') + '</div>' +
        '<p class="pv-desc">' + esc(p.desc || "") + '</p>' +
        '<div class="pv-meta"><span>' + esc(p.unit || "") + '</span><span>' +
          (p.stock === 0 ? "خلص مؤقتًا" : "متاح — باقي " + p.stock + " قطعة") + '</span></div>' +
        '<div class="pv-row">' +
          '<button class="btn btn-primary" type="button" data-add="' + esc(p.id) + '"' + (p.stock === 0 ? " disabled" : "") + '>' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 7h12l-1.2 12.2a2 2 0 0 1-2 1.8H9.2a2 2 0 0 1-2-1.8z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>' +
            'ضيف للسلة</button>' +
          '<a class="btn btn-ghost" href="https://wa.me/' + WA + '?text=' + encodeURIComponent("عايز أستفسر عن: " + p.name) + '" target="_blank" rel="noopener">اسأل على واتساب</a>' +
        '</div>' +
      '</div>';
    $("#pvModal").hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeModals() {
    $("#pvModal").hidden = true;
    $("#coModal").hidden = true;
    document.body.style.overflow = "";
  }

  /* ---------------- الإتمام ---------------- */
  var GOVS = ["بني سويف", "القاهرة", "الجيزة", "المنيا", "الفيوم", "أسيوط", "سوهاج", "الإسكندرية", "محافظة تانية"];

  function openCheckout() {
    if (!cart.length) { toast("السلة فاضية"); return; }
    var total = itemsTotal();
    var ship = shipFee(total);
    $("#coBody").innerHTML =
      '<form class="co-form" id="coForm" novalidate>' +
        '<h3>بيانات الطلب</h3>' +
        '<p class="hint">الأوردر بيتبعت على واتساب، ومفيش دفع أونلاين. الدفع عند الاستلام.</p>' +
        '<div class="field"><label for="coName">الاسم</label>' +
          '<input id="coName" name="name" type="text" placeholder="اسمك بالكامل" autocomplete="name" required></div>' +
        '<div class="form-2">' +
          '<div class="field"><label for="coPhone">رقم الموبايل</label>' +
            '<input id="coPhone" name="phone" type="tel" inputmode="tel" placeholder="01xxxxxxxxx" dir="ltr" autocomplete="tel" required></div>' +
          '<div class="field"><label for="coGov">المحافظة</label>' +
            '<select id="coGov" name="gov">' + GOVS.map(function (g) { return '<option>' + g + '</option>'; }).join("") + '</select></div>' +
        '</div>' +
        '<div class="field"><label for="coAddr">العنوان بالتفصيل</label>' +
          '<input id="coAddr" name="addr" type="text" placeholder="الشارع، رقم العمارة، الدور" required></div>' +
        '<div class="field"><label for="coNote">ملاحظات <span style="font-weight:400;color:var(--muted)">(اختياري)</span></label>' +
          '<input id="coNote" name="note" type="text" placeholder="مثلاً: كلمني قبل ما تطلع"></div>' +
        '<div style="background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px">' +
          '<div class="sum-row"><span>المنتجات (' + count() + ' صنف)</span><b>' + money(total) + '</b></div>' +
          '<div class="sum-row"><span>الشحن</span><b id="coShip">' + (ship ? money(ship) : "مجاني") + '</b></div>' +
          '<div class="sum-row total"><span>الإجمالي</span><b id="coTotal">' + money(total + ship) + '</b></div>' +
        '</div>' +
        '<p class="form-err" id="coErr" hidden></p>' +
        '<button class="btn btn-wa btn-block" type="submit" style="margin-top:4px">' +
          '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.6 2 2.2 6.4 2.2 11.84c0 1.9.52 3.68 1.44 5.2L2 22l5.1-1.6a9.8 9.8 0 0 0 4.94 1.34c5.44 0 9.84-4.4 9.84-9.84C21.89 6.4 17.49 2 12.04 2Zm5.76 13.9c-.24.68-1.4 1.3-1.93 1.35-.5.05-.98.22-3.36-.7-2.86-1.12-4.68-4.05-4.82-4.24-.14-.2-1.15-1.53-1.15-2.92 0-1.39.73-2.07 1-2.35.26-.29.57-.36.77-.36l.55.01c.18 0 .42-.07.65.5.24.57.82 1.99.9 2.13.07.15.12.32.02.51-.1.2-.15.32-.3.49-.14.17-.3.38-.43.51-.14.14-.29.3-.12.59.17.29.75 1.24 1.61 2 1.11.99 2.05 1.3 2.34 1.44.29.15.46.13.63-.08.17-.2.72-.84.91-1.13.2-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.15.48.22.55.34.07.13.07.73-.17 1.41Z"/></svg>' +
          'ابعت الطلب على واتساب</button>' +
        '<p class="co-note">هيتفتح واتساب برسالة فيها أصنافك وعنوانك والإجمالي. راجعها وابعتها، وإحنا بنأكد الطلب عليك.</p>' +
      '</form>';

    var gov = $("#coGov");
    if (state.gov) { gov.value = state.gov; }
    gov.addEventListener("change", function () {
      state.gov = gov.value;
      var t = itemsTotal();
      var s = shipFee(t);
      $("#coShip").textContent = s ? money(s) : "مجاني";
      $("#coTotal").textContent = money(t + s);
      paintCart();
    });

    $("#coForm").addEventListener("submit", submitOrder);
    $("#coModal").hidden = false;
    document.body.style.overflow = "hidden";
    setTimeout(function () { var f = $("#coName"); if (f) { f.focus(); } }, 60);
  }

  function orderNo() {
    var d = new Date();
    var n = String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
    return (CFG.orderPrefix || "MKM-") + n + "-" + String(Math.floor(Math.random() * 9000) + 1000);
  }

  function submitOrder(e) {
    e.preventDefault();
    var name = $("#coName").value.trim();
    var phone = $("#coPhone").value.replace(/\D/g, "");
    var gov = $("#coGov").value;
    var addr = $("#coAddr").value.trim();
    var note = $("#coNote").value.trim();
    var err = $("#coErr");

    function fail(msg) { err.textContent = msg; err.hidden = false; }
    err.hidden = true;

    if (name.length < 3) { return fail("اكتب اسمك بالكامل."); }
    if (!/^01[0125]\d{8}$/.test(phone)) { return fail("رقم الموبايل لازم يكون ١١ رقم ويبدأ بـ 010 أو 011 أو 012 أو 015."); }
    if (addr.length < 8) { return fail("اكتب العنوان بالتفصيل (الشارع ورقم العمارة)."); }

    state.gov = gov;
    var no = orderNo();
    var total = itemsTotal();
    var ship = shipFee(total);
    var lines = cart.map(function (it) {
      var p = byId(it.id);
      return "• " + p.name + " × " + it.qty + " = " + money(p.price * it.qty);
    });

    var msg = "طلب جديد من " + (CFG.brand || "مسار ماركت") + "\n" +
      "رقم الطلب: " + no + "\n" +
      "----------------\n" + lines.join("\n") + "\n" +
      "----------------\n" +
      "المنتجات: " + money(total) + "\n" +
      "الشحن: " + (ship ? money(ship) : "مجاني") + "\n" +
      "الإجمالي: " + money(total + ship) + "\n" +
      "----------------\n" +
      "الاسم: " + name + "\n" +
      "الموبايل: " + phone + "\n" +
      "المحافظة: " + gov + "\n" +
      "العنوان: " + addr + "\n" +
      (note ? "ملاحظات: " + note + "\n" : "") +
      "الدفع: عند الاستلام";

    // سجل الطلب في خدمة الطلبات (لو مفعّلة) — من غير ما نستنى رد
    if (CFG.apiUrl && /^https?:\/\//.test(String(CFG.apiUrl))) {
      try {
        fetch(CFG.apiUrl, {
          method: "POST", mode: "no-cors",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({
            action: "order", no: no, name: name, phone: phone, email: "",
            gov: gov, addr: addr, note: note,
            items: cart.map(function (it) { var p = byId(it.id); return { title: p.name, qty: it.qty }; }),
            total: total, ship: ship, coupon: ""
          })
        }).catch(function () {});
      } catch (errPost) {}
    }

    window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(msg), "_blank");

    $("#coBody").innerHTML = '<div class="done-box">' +
      '<span class="ok"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></span>' +
      '<h3>طلبك جاهز على واتساب</h3>' +
      '<p>فتحنا واتساب برسالة فيها أصنافك. ابعتها وهنأكد الطلب ونحدد معاك ميعاد التوصيل.</p>' +
      '<span class="done-no">' + esc(no) + '</span>' +
      '<p style="margin-top:14px">تقدر تتابع حالة الطلب من قسم <a href="#track" style="color:var(--green);font-weight:700">تتبع طلبك</a>.</p>' +
    '</div>';

    cart = [];
    save();
    paintCart();
  }

  /* ---------------- تتبع الطلب ---------------- */
  var jsonpSeq = 0;
  function apiGet(params) {
    return new Promise(function (resolve) {
      if (!CFG.apiUrl || !/^https?:\/\//.test(String(CFG.apiUrl))) { resolve(null); return; }
      var cb = "masarCb" + (++jsonpSeq) + "_" + Date.now();
      var q = Object.keys(params).map(function (k) { return encodeURIComponent(k) + "=" + encodeURIComponent(params[k]); }).join("&");
      var s = document.createElement("script");
      var done = false;
      var t = setTimeout(function () { finish(null); }, 12000);
      function finish(data) {
        if (done) { return; }
        done = true; clearTimeout(t);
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

  var STEPS = ["اتأكد", "اترتب", "اتشحن", "اتسلم"];
  function stepOf(s) {
    var t = norm(s);
    if (t.indexOf("ملغ") >= 0 || t.indexOf("cancel") >= 0) { return -1; }
    if (t.indexOf("تسلم") >= 0 || t.indexOf("deliver") >= 0) { return 4; }
    if (t.indexOf("شحن") >= 0 || t.indexOf("ship") >= 0) { return 3; }
    if (t.indexOf("رتب") >= 0 || t.indexOf("تجهيز") >= 0) { return 2; }
    if (t.indexOf("تاكد") >= 0 || t.indexOf("confirm") >= 0) { return 1; }
    return 0;
  }

  function track() {
    var no = $("#tNo").value.trim().toUpperCase();
    var phone = $("#tPhone").value.replace(/\D/g, "");
    var out = $("#trackOut");
    if (!no || phone.length < 9) {
      out.hidden = false;
      out.innerHTML = '<p class="track-err">اكتب رقم الطلب ورقم الموبايل اللي طلبت بيه.</p>';
      return;
    }
    out.hidden = false;
    out.innerHTML = '<p style="color:var(--muted)">بندور على الطلب…</p>';
    apiGet({ action: "status", no: no, phone: phone }).then(function (res) {
      if (!res) {
        out.innerHTML = '<p class="track-err">خدمة التتبع مش متاحة دلوقتي. كلمنا على واتساب وهنقولك حالة الطلب.</p>';
        return;
      }
      if (!res.ok) {
        out.innerHTML = '<p class="track-err">' + (res.error === "phone" ? "رقم الموبايل مش مطابق لرقم الطلب." : "مفيش طلب بالرقم ده. راجع رقم الطلب.") + '</p>';
        return;
      }
      var o = res.order || {};
      var step = stepOf(o.status);
      var h = '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">' +
        '<b style="font-size:15px">' + esc(o.no || no) + '</b>' +
        '<span class="chip on" style="font-size:12px">' + esc(o.status || "جديد") + '</span></div>';
      if (step < 0) {
        h += '<p class="track-err" style="margin-top:10px">الطلب ده ملغي. لو مش متأكد كلمنا على واتساب.</p>';
      } else {
        h += '<ol class="track-steps">' + STEPS.map(function (name, i) {
          var cls = i < step ? "done" : (i === (step > 0 ? step - 1 : 0) ? "now" : "");
          return '<li class="' + cls + '">' + name + '</li>';
        }).join("") + '</ol>';
        if (o.total) {
          var tot = Number(o.total) || 0;
          var sh = (o.ship === "" || o.ship == null) ? 0 : (Number(o.ship) || 0);
          h += '<p style="margin-top:10px;color:var(--muted);font-size:12.5px">' +
            (sh > 0 ? "المنتجات: " + money(tot) + " + شحن " + money(sh) + " = " + money(tot + sh) : "الإجمالي: " + money(tot)) + '</p>';
        }
      }
      out.innerHTML = h;
    });
  }

  /* ---------------- أحداث ---------------- */
  function bind() {
    var grid = $("#grid");
    if (grid) {
      grid.addEventListener("click", function (e) {
        var addBtn = e.target.closest("[data-add]");
        if (addBtn) { e.preventDefault(); add(addBtn.getAttribute("data-add")); return; }
        var open = e.target.closest("[data-open]");
        if (open) { openPV(open.getAttribute("data-open")); }
      });
    }
    var pv = $("#pvBody");
    if (pv) {
      pv.addEventListener("click", function (e) {
        var addBtn = e.target.closest("[data-add]");
        if (addBtn) { add(addBtn.getAttribute("data-add")); }
      });
    }

    var q = $("#q");
    if (q) {
      var t = null;
      q.addEventListener("input", function () {
        clearTimeout(t);
        var v = this.value;
        t = setTimeout(function () { state.q = v; state.shown = PAGE; renderGrid(); }, 160);
      });
    }
    var sj = $("#searchJump");
    if (sj) {
      sj.addEventListener("click", function () {
        $("#products").scrollIntoView({ behavior: "smooth" });
        setTimeout(function () { var f = $("#q"); if (f) { f.focus({ preventScroll: true }); } }, 320);
      });
    }
    var mb = $("#moreBtn");
    if (mb) { mb.addEventListener("click", function () { state.shown += 8; renderGrid(); }); }

    var body = $("#cartBody");
    if (body) {
      body.addEventListener("click", function (e) {
        var inc = e.target.closest("[data-inc]"), dec = e.target.closest("[data-dec]"), del = e.target.closest("[data-del]");
        if (inc) { var id1 = inc.getAttribute("data-inc"); var l1 = cart.filter(function (x) { return x.id === id1; })[0]; if (l1) { setQty(id1, l1.qty + 1); } }
        else if (dec) { var id2 = dec.getAttribute("data-dec"); var l2 = cart.filter(function (x) { return x.id === id2; })[0]; if (l2) { setQty(id2, l2.qty - 1); } }
        else if (del) { removeLine(del.getAttribute("data-del")); }
      });
    }

    function openCart() {
      $("#cartDrawer").classList.add("on");
      $("#cartDrawer").setAttribute("aria-hidden", "false");
      $("#overlay").classList.add("on");
      document.body.style.overflow = "hidden";
    }
    function closeCart() {
      $("#cartDrawer").classList.remove("on");
      $("#cartDrawer").setAttribute("aria-hidden", "true");
      $("#overlay").classList.remove("on");
      document.body.style.overflow = "";
    }
    $("#cartBtn").addEventListener("click", openCart);
    $("#cartClose").addEventListener("click", closeCart);
    $("#overlay").addEventListener("click", closeCart);

    var co = $("#checkoutBtn");
    if (co) { co.addEventListener("click", function () { openCheckout(); }); }

    $$("[data-close]").forEach(function (b) { b.addEventListener("click", closeModals); });

    var tb = $("#trackBtn");
    if (tb) { tb.addEventListener("click", track); }
    var tPhone = $("#tPhone");
    if (tPhone) {
      tPhone.addEventListener("keydown", function (e) { if (e.key === "Enter") { track(); } });
    }

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeModals();
        if ($("#cartDrawer").classList.contains("on")) { closeCart(); }
      }
    });
  }

  /* ---------------- تشغيل ---------------- */
  applyConfig();
  renderCats();
  renderGrid();
  paintCart();
  bind();
})();
