/* Вирівнювання таблиць у курсах: стовпці, де всі значення - числа (суми, відсотки, бали),
   вирівнюються праворуч разом із заголовком; цифри однакової ширини. SQL-таблиці робить lab.js. */
(function () {
  /* «числова» клітинка: починається з числа і коротка (допускаємо приписки: «290 грн (74%)», «46 (з них 44…)») */
  var NUM = /^[−\-+~≈]?\s*\d[\d\s.,]*/;
  function isNum(t) { return NUM.test(t) && t.length <= 48; }
  function cellText(td) { return (td.textContent || "").replace(/ /g, " ").trim(); }
  function align(table) {
    if (table.classList.contains("sql-table") || table.classList.contains("mat-table") || table.hasAttribute("data-noalign") || table.querySelector("[colspan],[rowspan]")) return;
    var all = [].slice.call(table.querySelectorAll("tr"));
    var head = table.querySelector("thead tr");
    /* без thead: заголовок - перший рядок, якщо він з th (або в першому стовпці порожньо) */
    if (!head && all[0] && (all[0].querySelector("th") && !all[0].querySelector("td") || !cellText(all[0].children[0] || all[0]))) head = all[0];
    var rows = all.filter(function (r) { return r !== head && r.parentNode.tagName !== "THEAD"; });
    if (!rows.length) return;
    var n = Math.max.apply(null, rows.map(function (r) { return r.children.length; }));
    for (var k = 0; k < n; k++) {
      var cells = rows.map(function (r) { return r.children[k]; }).filter(Boolean);
      var vals = cells.map(cellText).filter(function (t) { return t && t !== "-"; });
      var numeric = vals.length > 0 && vals.every(isNum) &&
        !cells.some(function (c) { return c.querySelector("input, select, textarea, button"); });
      if (!numeric) continue;
      cells.forEach(function (c) { c.classList.add("sz-num"); });
      if (head && head.children[k]) head.children[k].classList.add("sz-num");
    }
  }
  function run() { [].forEach.call(document.querySelectorAll("table"), align); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
})();
