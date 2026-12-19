/* Sprint Zero: логіка сторінок-обгорток курсу «Продакт з нуля». Потрібні course.js (COURSE, PMZ) і для зошита workbook.js (WB). */
var CW = (function () {
  var KEY = "pmz-progress-v1";
  var L = PMZ.lessons;
  function st() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.done) return s; } catch (e) {} return { done: {}, checks: {} }; }
  var S = st();
  var done = function (l) { return !!S.done[l.id]; };
  var pad = function (n) { return String(n).padStart(2, "0"); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(id) { return document.getElementById(id); }
  var TICK = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#1A1400" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  /* де учень зараз: точне місце з resume.js або перший непройдений урок */
  function where() {
    var n = L.filter(done).length, nx = L.find(function (l) { return !done(l); }), href = nx ? "lessons/" + nx.id + ".html" : null, stopped = false;
    var R = window.SZResume ? SZResume.state("pmz", L, function (id) { return !!S.done[id]; }) : null;
    if (R && R.here && R.anyProgress) { nx = R.here; href = SZResume.hrefOf(R, "lessons/"); stopped = !!R.stoppedIn; }
    return { n: n, nx: nx, href: href, stopped: stopped, any: n > 0 || !!(R && R.anyProgress) };
  }
  function weekState(w) {
    var ls = w.lessons, d = ls.filter(done).length;
    return { d: d, total: ls.length, all: d === ls.length };
  }
  function segs(curWeek) {
    return COURSE.weeks.map(function (w) {
      var s = weekState(w);
      if (s.all) return '<span class="on"></span>';
      if (s.d) return '<span class="part" style="background-size:' + Math.round(s.d / s.total * 100) + '% 100%"></span>';
      return "<span></span>";
    }).join("");
  }
  function kind(l) { return (l.type === "practice" ? "Практика" : "Теорія") + ", близько " + l.minutes + " хв"; }

  function home() {
    var W = where(), total = L.length, cw = W.nx ? W.nx.week.n : 12;
    var go = $("hero-go");
    if (W.nx && W.any) { go.href = W.href; go.textContent = "Продовжити: урок " + W.nx.code; }
    else if (W.nx) { go.href = W.href; go.textContent = "Почати з першого уроку"; }
    else { go.href = "program.html"; go.textContent = "Переглянути програму"; }
    $("prog").innerHTML =
      '<div class="top"><b>Твій прогрес</b><span>' + (W.nx ? "Тиждень " + cw + " з 12" : "Курс пройдено") + "</span></div>" +
      '<div class="big"><b>' + W.n + "</b><span>з " + total + " уроків пройдено</span></div>" +
      '<div class="cw-segs" role="img" aria-label="Пройдено ' + W.n + " з " + total + ' уроків">' + segs(cw) + "</div><hr>" +
      (W.nx ? '<a class="nx" href="' + W.href + '"><span>' + (W.stopped ? "Ти зупинився тут" : W.any ? "Наступний урок" : "Перший урок") + "</span><b>" + W.nx.code + ". " + esc(W.nx.title) + "</b><span>" + kind(W.nx) + ". Артефакт тижня: " + esc(W.nx.week.artifact) + ".</span></a>"
        : '<div class="nx"><span>Усі 36 уроків позаду</span><b>Забери сертифікат</b><a href="certificate.html">Умови сертифіката</a></div>');
    $("weeks").innerHTML = COURSE.weeks.map(function (w) {
      var s = weekState(w), cur = W.nx && w.n === cw;
      return '<li><a class="' + (s.all ? "all" : cur ? "cur" : "") + '" href="program.html#week-' + w.n + '"><span class="n">' + pad(w.n) + '</span><span class="t"><b>' + esc(w.title) + "</b><span>" + esc(w.artifact) + "</span></span>" + (s.all ? "<em>Пройдено</em>" : cur ? "<em>Зараз</em>" : "") + "</a></li>";
    }).join("");
  }

  function program() {
    var W = where(), cw = W.nx ? W.nx.week.n : 0;
    $("map").innerHTML = COURSE.weeks.map(function (w) {
      var s = weekState(w), cls = s.all ? "on" : w.n === cw ? "cur" : "";
      var bg = cls === "cur" ? ' style="background-size:' + Math.max(8, Math.round(s.d / s.total * 100)) + '% 100%"' : "";
      return '<a class="' + cls + '" href="#week-' + w.n + '" title="Тиждень ' + w.n + ": " + esc(w.title) + '"><span' + bg + "></span><span>" + pad(w.n) + "</span></a>";
    }).join("");
    $("map-st").innerHTML = "<b>" + (W.nx ? "Тиждень " + cw + " з 12" : "Курс пройдено") + "</b><span>Пройдено " + W.n + " з " + L.length + " уроків</span>";
    var go = $("map-go");
    if (W.nx) { go.href = W.href; go.textContent = W.any ? "Продовжити: урок " + W.nx.code : "Почати курс"; } else go.hidden = true;
    $("program").innerHTML = COURSE.weeks.map(function (w) {
      var s = weekState(w);
      return '<section class="cw-week' + (s.all ? " all" : w.n === cw ? " cur" : "") + '" id="week-' + w.n + '"><span class="n">' + pad(w.n) + '</span><div><div class="hd2"><span>Тиждень ' + w.n + "</span><h2>" + esc(w.title) + '</h2><p class="goal">' + esc(w.goal) + '</p></div><div class="cw-ls">' +
        w.lessons.map(function (l) {
          var d = done(l), here = W.nx && l.id === W.nx.id;
          return '<a class="' + (d ? "done" : here ? "here" : "") + '" href="' + (here ? W.href : "lessons/" + l.id + ".html") + '"><span class="ck" aria-label="' + (d ? "Пройдено" : "Не пройдено") + '">' + (d ? TICK : "") + '</span><span class="code">' + l.code + '</span><span class="t"><b>' + esc(l.title) + "</b><span>" + esc(l.desc) + '</span></span><span class="meta">' + (here ? "Ти тут" : (l.type === "practice" ? "практика, " : "теорія, ") + l.minutes + " хв") + "</span></a>";
        }).join("") + '</div><p class="art">Артефакт тижня: <b>' + esc(w.artifact) + "</b></p></div></section>";
    }).join("");
    if (location.hash) { var t = document.querySelector(location.hash); if (t) setTimeout(function () { t.scrollIntoView(); }, 50); }
    var rb = $("reset-btn"), rc = $("reset-confirm");
    if (!W.any) $("reset").hidden = true;
    rb.addEventListener("click", function () { rc.hidden = false; rb.hidden = true; });
    rc.querySelector("[data-no]").addEventListener("click", function () { rc.hidden = true; rb.hidden = false; });
    rc.querySelector("[data-yes]").addEventListener("click", function () { try { localStorage.setItem(KEY, JSON.stringify({ done: {}, checks: {} })); } catch (e) {} location.reload(); });
  }

  function zoshyt() {
    function data(id) {
      var d = WB.data, notes = d.notes[id] || "";
      var fields = Object.keys(d.fields[id] || {}).map(function (k) { return d.fields[id][k]; }).filter(function (v) { return !v.hidden && v.v && String(v.v).trim(); }).sort(function (a, b) { return a.order - b.order; });
      var hls = d.highlights[id] || [];
      return { notes: notes, fields: fields, hls: hls, n: (notes ? 1 : 0) + fields.length + hls.length };
    }
    function asText() {
      var out = "Продакт з нуля - мій зошит\n";
      COURSE.weeks.forEach(function (w) {
        var items = w.lessons.map(function (l) { return { l: l, d: data(l.id) }; }).filter(function (x) { return x.d.n; });
        if (!items.length) return;
        out += "\n\n## Тиждень " + w.n + ". " + w.title + "\n";
        items.forEach(function (x) {
          var d = x.d; out += "\n### " + x.l.code + " " + x.l.title + "\n";
          if (d.notes) out += "\nНотатки:\n" + d.notes + "\n";
          if (d.hls.length) out += "\nВиділення:\n" + d.hls.map(function (h) { return "- «" + h.quote + "»" + (h.comment ? "\n  " + h.comment : ""); }).join("\n") + "\n";
          if (d.fields.length) out += "\nВідповіді:\n" + d.fields.map(function (f) { return f.label + ":\n" + f.v; }).join("\n\n") + "\n";
        });
      });
      return out;
    }
    function render() {
      var html = "", nav = "", any = false, cN = 0, cH = 0, cF = 0, slots = "", W = where(), cw = W.nx ? W.nx.week.n : 0;
      COURSE.weeks.forEach(function (w, wi) {
        var items = w.lessons.map(function (l) { return { l: l, d: data(l.id) }; }), cnt = 0, wf = 0;
        items.forEach(function (x) { cnt += x.d.n; cN += x.d.notes ? 1 : 0; cH += x.d.hls.length; cF += x.d.fields.length; wf += x.d.fields.length; });
        var prac = items[items.length - 1].d.fields.length;
        slots += '<li class="' + (w.n === cw && (wf || cnt) ? "cur" : prac ? "part" : "") + '" title="' + esc(w.artifact) + '"><span>' + pad(w.n) + "</span><b>" + (prac ? prac + " відп." : "") + "</b></li>";
        nav += '<a href="#nb-w' + w.n + '" class="' + (cnt ? (any ? "" : "on") : "zero") + '"><span>Тиждень ' + w.n + "</span><span>" + cnt + "</span></a>";
        if (!cnt) return;
        any = true;
        html += '<section class="cw-nbw" id="nb-w' + w.n + '"><header><span>Тиждень ' + w.n + "</span><h2>" + esc(w.title) + "</h2></header>";
        items.forEach(function (x) {
          var d = x.d, l = x.l; if (!d.n) return;
          html += '<article class="cw-nbl"><div class="h"><b>Урок ' + l.code + ". " + esc(l.title) + '</b><a href="lessons/' + l.id + '.html">Відкрити урок</a></div>';
          d.hls.forEach(function (h) { html += '<blockquote class="' + (h.orphan ? "orphan" : "") + '">' + esc(h.quote) + (h.comment ? "<small>Мій коментар: " + esc(h.comment) + "</small>" : "") + (h.orphan ? "<small>Текст уроку змінився, виділення не знайдено</small>" : "") + "</blockquote>"; });
          if (d.notes) html += '<div class="blk"><span class="lab">Нотатки</span><p class="txt">' + esc(d.notes) + "</p></div>";
          d.fields.forEach(function (f) { html += '<div class="blk"><span class="lab">' + esc(f.label) + '</span><p class="txt">' + esc(f.v) + "</p></div>"; });
          if (l.type === "practice") html += '<span class="lab">Артефакт тижня: <b style="color:#F4F1EA">' + esc(w.artifact) + "</b></span>";
          html += "</article>";
        });
        html += "</section>";
      });
      var nx = W.nx || L[0];
      $("notebook").innerHTML = any ? html : '<div class="cw-empty"><b>Поки що тут порожньо</b><p>Тут з\'являться твої нотатки, виділення і відповіді на завдання з уроків. Почни курс, і зошит почне наповнюватися.</p><a class="cw-btn m" href="' + (W.href || "lessons/01-1.html") + '">' + (W.any ? "Продовжити: урок " + nx.code : "Почати курс") + "</a></div>";
      $("nb-nav").innerHTML = nav;
      $("nb-nav").hidden = !any;
      var inWork = COURSE.weeks.filter(function (w) { return data(w.lessons[w.lessons.length - 1].id).fields.length; }).length;
      $("pf").innerHTML = '<div class="tt"><b>Твоє портфоліо</b><span>' + (inWork ? inWork + " з 12 артефактів у роботі" : "12 артефактів, які збереш за курс") + '</span></div><ol class="cw-slots">' + slots + '</ol><dl class="cw-stats"><div><dt>нотатки</dt><dd>' + cN + "</dd></div><div><dt>виділення</dt><dd>" + cH + "</dd></div><div><dt>відповідей</dt><dd>" + cF + "</dd></div></dl>";
      $("act").hidden = !any; $("manage").hidden = !any;
      paintStore();
    }
    function paintStore() {
      var box = $("store"), user = window.SZ && SZ.user;
      box.className = "cw-store" + (user ? "" : " warn");
      box.innerHTML = user ? "<b>Збережено в акаунті</b><span>Записи доступні з будь-якого пристрою після входу.</span>"
        : '<b>Зберігається тільки в цьому браузері</b><span>Увійди через Google, і записи збережуться в акаунті: нічого не загубиться.</span><button class="cw-sbtn" type="button" id="store-in">Увійти і зберегти</button>';
      var b = $("store-in"); if (b) b.addEventListener("click", function () { window.SZ && SZ.openAuth && SZ.openAuth(); });
    }
    var msg = function (t) { $("nb-msg").textContent = t; };
    $("btn-download").addEventListener("click", function () { WB.download(); msg("Файл збережено в папку завантажень."); });
    $("btn-copy").addEventListener("click", function () {
      navigator.clipboard.writeText(asText()).then(function () { msg("Скопійовано. Можна вставити в Google Doc чи нотатки."); }, function () { msg("Не вдалося скопіювати автоматично. Спробуй інший браузер."); });
    });
    var pending = null, fileIn = $("file-restore");
    fileIn.addEventListener("change", function () {
      var f = fileIn.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        try { pending = JSON.parse(r.result); if (pending.app !== "produkt-z-nulya") throw 0; $("restore-confirm").hidden = false; $("restore-msg").textContent = ""; }
        catch (e) { pending = null; $("restore-msg").textContent = "Цей файл не схожий на копію зошита. Обери файл, збережений кнопкою «Завантажити зошит»."; }
        fileIn.value = "";
      };
      r.readAsText(f);
    });
    $("restore-yes").addEventListener("click", function () { try { WB.restore(pending); location.reload(); } catch (e) { $("restore-msg").textContent = "Не вдалося відновити: файл пошкоджений."; } });
    $("restore-no").addEventListener("click", function () { pending = null; $("restore-confirm").hidden = true; });
    var cb = $("clear-btn"), cc = $("clear-confirm");
    cb.addEventListener("click", function () { cc.hidden = false; cb.hidden = true; });
    $("clear-no").addEventListener("click", function () { cc.hidden = true; cb.hidden = false; });
    $("clear-yes").addEventListener("click", function () { WB.clearAll(); cc.hidden = true; cb.hidden = false; render(); msg("Зошит очищено."); });
    render();
    window.addEventListener("load", function () { if (window.SZ && SZ.ready) SZ.ready.then(paintStore); });
  }

  return { home: home, program: program, zoshyt: zoshyt };
})();
