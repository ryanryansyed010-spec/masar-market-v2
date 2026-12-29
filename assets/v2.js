/* مسار ماركت v2 — حركات خفيفة: ظهور تدريجي للأقسام + احترام تقليل الحركة */
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) { return; }

  var targets = document.querySelectorAll(".hero-in, .sec-head, .offers, .features, .block, .rails, .lists, .picks, .surprise");
  Array.prototype.forEach.call(targets, function (el) { el.classList.add("v2-reveal"); });

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });

  Array.prototype.forEach.call(targets, function (el) { io.observe(el); });

  /* الكروت اللي بتترسم بعدين (بعد ما الشيت يحمّل) */
  var mo = new MutationObserver(function () {
    var cards = document.querySelectorAll(".card:not(.v2-in)");
    Array.prototype.forEach.call(cards, function (c, i) {
      c.classList.add("v2-in");
      c.style.transitionDelay = Math.min(i, 8) * 22 + "ms";
    });
  });
  var grid = document.getElementById("grid");
  if (grid) { mo.observe(grid, { childList: true }); }
})();
