/* Sprint Zero: плавна поява блоків при прокрутці.
   Ховає тільки те, що нижче першого екрана, тому нічого не блимає при завантаженні.
   Якщо в системі вимкнена анімація або браузер старий, все показується одразу. */
(function () {
  if (!("IntersectionObserver" in window)) return;
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var css = ".sz-rv{opacity:0;transform:translateY(28px);transition:opacity .7s ease,transform .7s cubic-bezier(.2,.7,.2,1)}" +
            ".sz-rv.sz-in{opacity:1;transform:none}";
  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  // Що анімуємо: прямі дочірні блоки секцій, а картки в сітках по одній
  var GROUPS = ".h-sec, .sec, .home-slot, .rm-sec";
  var GRIDS = ".h-grid, .soc-grid, .sp-grid, .c-grid, .stack-list, .rm-cols, .grid, .cards, .faq";

  var items = [];
  document.querySelectorAll(GROUPS).forEach(function (sec) {
    Array.prototype.forEach.call(sec.children, function (el) {
      if (el.matches(GRIDS)) {
        Array.prototype.forEach.call(el.children, function (c, i) { items.push([c, Math.min(i, 5) * 90]); });
      } else {
        items.push([el, 0]);
      }
    });
  });

  var vh = window.innerHeight || 800;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add("sz-in");
      io.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

  items.forEach(function (it) {
    var el = it[0];
    if (el.getBoundingClientRect().top < vh) return; // уже на екрані
    el.classList.add("sz-rv");
    if (it[1]) el.style.transitionDelay = it[1] + "ms";
    io.observe(el);
  });
})();
