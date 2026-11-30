/* «Ти тут»: де учень зупинився в курсі.
   Кроковий урок при кожному показі екрана пише <prefix>-last-v1 = { l: урок, s: id екрана, n: назва екрана, t: час }.
   Тут ми вирішуємо, куди повертати учня, і позначаємо це місце в програмі та на головній курсу.
   prefix: pmz (Продакт з нуля), sqlz (SQL), biz (BI). */
window.SZResume = (function () {
  function jget(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function sget(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };

  function mark(prefix, lessonId, screen) {
    if (!lessonId || !screen) return;
    try { localStorage.setItem(prefix + "-last-v1", JSON.stringify({ l: lessonId, s: screen.id, n: screen.dataset.name || "", t: Date.now() })); } catch (e) {}
  }

  /* lessons: [{id, code, title, ...}] у порядку курсу; isDone(id); open(l) — чи урок доступний */
  function state(prefix, lessons, isDone, open) {
    open = open || function () { return true; };
    var avail = lessons.filter(open);
    var started = {};
    avail.forEach(function (l) { var p = sget(prefix + "-pos-" + l.id); if (p && p !== "start" && !isDone(l.id)) started[l.id] = p; });
    var last = jget(prefix + "-last-v1"), here = null, screen = null, name = "", stoppedIn = false;
    var lastL = last && avail.filter(function (l) { return l.id === last.l; })[0];
    if (lastL && !isDone(lastL.id)) { here = lastL; screen = last.s; name = last.n; stoppedIn = last.s && last.s !== "start"; }
    else if (lastL) {
      var i = avail.indexOf(lastL);
      here = avail.slice(i + 1).filter(function (l) { return !isDone(l.id); })[0] || avail.filter(function (l) { return !isDone(l.id); })[0] || null;
      if (here && started[here.id]) { screen = started[here.id]; stoppedIn = true; }
    } else {
      here = avail.filter(function (l) { return started[l.id]; })[0] || avail.filter(function (l) { return !isDone(l.id); })[0] || null;
      if (here && started[here.id]) { screen = started[here.id]; stoppedIn = true; }
    }
    var anyProgress = !!last || Object.keys(started).length > 0 || lessons.some(function (l) { return isDone(l.id); });
    return { here: here, screen: screen, name: name, stoppedIn: stoppedIn, started: started, anyProgress: anyProgress };
  }

  function hrefOf(st, base) { return base + st.here.id + ".html" + (st.screen ? "#" + st.screen : ""); }

  /* Програма: тільки крива стрілка зліва, що вказує на урок, де учень зупинився. Рядок веде одразу на той екран. */
  function decorateProgram(root, prefix, lessons, isDone, open, base) {
    if (!root) return;
    base = base || "lessons/";
    var st = state(prefix, lessons, isDone, open);
    if (!st.here || !st.anyProgress) return st;
    var a = root.querySelector('a[href$="' + st.here.id + '.html"]');
    if (!a) return st;
    a.href = hrefOf(st, base);
    var row = a.parentNode;
    row.classList.add("is-here");
    a.setAttribute("aria-label", (st.stoppedIn ? "Ти тут: " : "Далі: ") + "урок " + st.here.code + " " + st.here.title);
    drawArrow(row);
    /* урок нижче екрана — прокручуємо до нього (якщо не відкрили конкретний тиждень за посиланням) */
    if (!location.hash && row.getBoundingClientRect().top > window.innerHeight - 80) setTimeout(function () { row.scrollIntoView({ block: "center" }); }, 50);
    var t; window.addEventListener("resize", function () { clearTimeout(t); t = setTimeout(function () { drawArrow(row); }, 120); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { drawArrow(row); });
    return st;
  }

  function drawArrow(row) {
    var old = document.getElementById("sz-here-arrow"); if (old) old.remove();
    var r = row.getBoundingClientRect(), sy0 = window.scrollY, sx0 = window.scrollX;
    var top = r.top + sy0, left = r.left + sx0, mid = top + r.height / 2;
    var sx, sy, ex, ey, narrow = r.left < 140;
    if (!narrow) { ex = left - 12; ey = mid; sx = Math.max(16, left - 250); sy = Math.max(70, top - 300); }
    else { ex = left - 3; ey = mid; sx = Math.max(4, left - 26); sy = top - 70; }  /* телефон: коротка стрілка у вузькому полі зліва */
    var dx = ex - sx, dy = ey - sy;
    var d = narrow
      ? "M" + sx + "," + sy + " C" + (sx + 14) + "," + (sy + dy * 0.35) + " " + (sx - 6) + "," + (ey - 8) + " " + ex + "," + ey
      : "M" + sx + "," + sy +
        " C" + (sx + dx * 0.35) + "," + (sy + dy * 0.12) + " " + (sx - dx * 0.3) + "," + (sy + dy * 0.42) + " " + (sx + dx * 0.05) + "," + (sy + dy * 0.62) +
        " S" + (ex - dx * 0.5) + "," + ey + " " + ex + "," + ey;
    var W = Math.max(document.documentElement.scrollWidth, sx + 200), H = Math.max(ey, sy) + 40;
    var ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg");
    svg.id = "sz-here-arrow"; svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("width", W); svg.setAttribute("height", H); svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.style.cssText = "position:absolute;left:0;top:0;pointer-events:none;z-index:2;overflow:visible";
    svg.innerHTML = '<defs><marker id="sz-ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1,1 L8,5 L1,9" fill="none" stroke="#F2C230" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>' +
      '<path class="sz-here-path" d="' + d + '" fill="none" stroke="#F2C230" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="' + (narrow ? "7 6" : "14 12") + '" marker-end="url(#sz-ah)"/>';
    document.body.appendChild(svg);
  }

  return { mark: mark, state: state, hrefOf: hrefOf, decorateProgram: decorateProgram, esc: esc };
})();
