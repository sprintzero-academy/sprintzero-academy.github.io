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

  /* Позначає рядки програми і ставить зверху плашку «Продовжити». base — шлях до уроків відносно сторінки. */
  function decorateProgram(root, prefix, lessons, isDone, open, base) {
    if (!root) return;
    base = base || "lessons/";
    var st = state(prefix, lessons, isDone, open);
    Object.keys(st.started).forEach(function (id) {
      var a = root.querySelector('a[href$="' + id + '.html"]');
      if (a && !(st.here && st.here.id === id)) { var m = a.querySelector(".meta"); if (m) m.insertAdjacentHTML("afterbegin", '<span class="tag started">почато</span>'); }
    });
    if (!st.here || !st.anyProgress) return st;
    var a = root.querySelector('a[href$="' + st.here.id + '.html"]');
    if (a) {
      a.href = hrefOf(st, base);
      a.parentNode.classList.add("is-here");
      var t = a.querySelector(".t");
      if (t) t.insertAdjacentHTML("afterbegin", '<span class="here-tag">' + (st.stoppedIn ? "Ти тут" + (st.name ? " · екран «" + esc(st.name) + "»" : "") : "Далі за планом") + "</span>");
    }
    var bar = document.createElement("a");
    bar.className = "resume-bar";
    bar.href = hrefOf(st, base);
    bar.innerHTML = '<span class="label">' + (st.stoppedIn ? "Ти зупинився тут" : "Наступний урок") + '</span><b>Урок ' + esc(st.here.code) + " · " + esc(st.here.title) + "</b>" +
      (st.stoppedIn && st.name ? '<span class="muted">екран «' + esc(st.name) + "»</span>" : "") + '<span class="go">Продовжити →</span>';
    root.parentNode.insertBefore(bar, root);
    return st;
  }

  return { mark: mark, state: state, hrefOf: hrefOf, decorateProgram: decorateProgram, esc: esc };
})();
