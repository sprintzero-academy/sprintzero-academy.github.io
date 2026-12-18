#!/usr/bin/env python3
"""Генерує сторінки курсу SQL: index.html, program.html, sandbox.html."""
import pathlib
R = pathlib.Path(__file__).resolve().parents[1]
V = "12"
HEAD = '''<!doctype html>
<html lang="uk">
<head>
<meta charset="utf-8">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/svg+xml" href="/assets/brand/favicon.svg">
<link rel="apple-touch-icon" href="/assets/brand/apple-touch-icon.png">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>@TITLE@</title>
<meta name="description" content="SQL з нуля: практичний курс Sprint Zero. Пишеш запити прямо в браузері до бази сервісу «Слот», кожна задача перевіряється автоматично.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Unbounded:wght@500;600&family=JetBrains+Mono:wght@400;500&display=swap">
<link rel="stylesheet" href="/pm/assets/style.css?v=23">
<link rel="stylesheet" href="/pm/assets/v2.css?v=20">
<link rel="stylesheet" href="/assets/lab/lab.css?v=@V@">
<link rel="stylesheet" href="/assets/sz/sz.css?v=6">
<script src="/assets/sz/config.js?v=2"></script>
<script src="/assets/sz/boot.js?v=2"></script>
<script src="/assets/sz/resume.js?v=4"></script>
<script src="/assets/sz/tables.js?v=1" defer></script>
</head>
<body class="v2" data-root=""@LESSON@>
<header class="hd"><div class="in">
  <a class="logo" href="/" title="На головну Sprint Zero"><i aria-hidden="true"></i>SQL з нуля</a>
  <nav aria-label="Розділи"><a href="index.html"@A1@>Головна</a><a href="program.html"@A2@>Програма</a><a href="sandbox.html"@A3@>Пісочниця</a><a href="notebook.html"@A4@>Блокнот</a></nav>
</div></header>
'''
FOOT = '''<footer class="ft"><div class="in"><span>SQL з нуля · Sprint Zero</span><span>Прогрес зберігається тільки в цьому браузері</span></div></footer>
<script src="assets/course.js?v=@V@"></script>
<script src="/assets/lab/lab.js?v=@V@"></script>
@SCRIPT@
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js"></script>
<script src="/assets/sz/app.js?v=6"></script>
</body>
</html>
'''
CUR = ' aria-current="page"'

def head(title, active, lesson=""):
    h = HEAD.replace("@TITLE@", title).replace("@V@", V).replace("@LESSON@", f' data-lesson="{lesson}"' if lesson else "")
    for i in (1, 2, 3, 4):
        h = h.replace(f"@A{i}@", CUR if active == i else "")
    return h

def foot(script):
    return FOOT.replace("@V@", V).replace("@SCRIPT@", script)

INDEX_MAIN = '''
<main class="home">
  <section class="home-hero">
    <div>
      <span class="eyebrow">Курс SQL · 4 тижні · 13 уроків</span>
      <h1>SQL з&nbsp;нуля</h1>
      <p class="lead">Мова, якою аналітики, продакти і маркетологи самі дістають цифри з бази, без вивантажень і черги до розробників. Ти пишеш запити просто тут, у браузері, до бази сервісу «Слот», і кожна задача перевіряється автоматично.</p>
      <div class="actions">
        <a class="btn" id="hero-go" href="lessons/01-1.html">Почати з першого уроку</a>
        <a class="btn ghost" href="program.html">Уся програма</a>
      </div>
      <p class="lab-beta" id="beta" hidden>Курс у розробці: уроки відкриваються поступово, по тижню.</p>
    </div>
    <div class="cont" id="cont"></div>
  </section>

  <section class="sec">
    <header><span class="eyebrow">Як влаштований урок</span><h2>Читаєш хвилину — пишеш запит</h2>
    <p class="muted">Нічого не треба встановлювати. База працює просто в браузері, тому помилитися не страшно: ти тільки читаєш дані.</p></header>
    <div class="steps-plan">
      <div class="card"><b class="t">Розбираємось</b><span class="muted">Коротке пояснення, приклад запиту і одразу поле, де ти пробуєш сам.</span></div>
      <div class="card"><b class="t">Практикуємось</b><span class="muted">Задачі від команди «Слота». Перевірка порівнює твій результат з еталонним і підказує, що не так.</span></div>
      <div class="card"><b class="t">Перевіряємо</b><span class="muted">Тест з поясненнями. Твої запити зберігаються, до них можна повернутися як до шпаргалки.</span></div>
    </div>
  </section>

  <section class="sec">
    <header><span class="eyebrow">Програма</span><h2>4 тижні від SELECT до когорт</h2>
    <p class="muted">Програма спирається на те, що просять у вакансіях Data Analyst і BI Analyst: фільтри, агрегати, JOIN, підзапити, віконні функції і продуктові метрики.</p></header>
    <div class="weeks" id="weeks"></div>
  </section>

  <section class="home-slot">
    <div>
      <span class="eyebrow" style="color:var(--done)">База курсу</span>
      <h2 style="font-size:28px">Дані «Слота» — сервісу онлайн-запису для салонів</h2>
      <p>569 салонів за півтора року, 1,5 тисячі майстрів, 6,7 тисячі клієнтів, понад 26 тисяч записів і 4 тисячі оплат. Дані вигадані, але влаштовані як у справжньому продукті: з відтоком, неявками, NULL і пастками.</p>
      <a class="btn" href="sandbox.html" style="align-self:flex-start">Відкрити пісочницю</a>
    </div>
    <div class="chat" style="background:var(--surface)">
      <div class="msg"><span class="ava p-andrii">А</span><div><span class="who">Андрій · CEO</span><span class="bubble">Скільки салонів ми втратили восени і чому?</span></div></div>
      <div class="msg"><span class="ava p-olena">О</span><div><span class="who">Олена · підтримка</span><span class="bubble">Viber-нагадування справді зменшили неявки?</span></div></div>
      <div class="msg"><span class="ava p-you">Ти</span><div><span class="who">Ти · аналітик</span><span class="bubble">Зараз порахую.</span></div></div>
    </div>
  </section>
</main>
'''
INDEX_JS = '''<script>
(function () {
  var C = window.LAB_COURSE, L = LAB.lessons, st = { done: {} };
  try { var s = JSON.parse(localStorage.getItem(C.key + "-progress-v1")); if (s && s.done) st = s; } catch (e) {}
  var done = function (l) { return !!st.done[l.id]; }, ready = function (l) { return l.status === "ready"; }, done2 = function (id) { return !!st.done[id]; };
  var n = L.filter(done).length, nx = L.filter(ready).find(function (l) { return !done(l); });
  if (L.some(function (l) { return !ready(l); })) document.getElementById("beta").hidden = false;
  var arrow = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var R = window.SZResume ? SZResume.state(C.key, L, done2, ready) : null;
  if (R && R.here && R.anyProgress) {
    nx = R.here;
    var rh = SZResume.hrefOf(R, "lessons/");
    document.getElementById("cont").innerHTML = '<a class="next-card" href="' + rh + '"><span class="label">' + (R.stoppedIn ? "Ти зупинився тут" : "Далі за планом") + ' · урок ' + nx.code + '</span><b>' + nx.title + '</b><span style="font-size:14px;opacity:.75">' + (R.stoppedIn && R.name ? "Екран «" + SZResume.esc(R.name) + "» · " : "") + 'тиждень ' + nx.week.n + '</span><span class="go">Продовжити' + arrow + '</span></a>' +
      '<div class="prog"><div style="display:flex;justify-content:space-between;font-size:14px"><span>Твій прогрес</span><b>' + n + ' з ' + L.length + ' уроків</b></div><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + L.length + '" aria-valuenow="' + n + '"><span style="width:' + (n / L.length * 100) + '%"></span></div></div>';
    var hg = document.getElementById("hero-go"); hg.href = rh; hg.textContent = "Продовжити: урок " + nx.code;
  } else document.getElementById("cont").innerHTML = (nx ? '<a class="next-card" href="lessons/' + nx.id + '.html"><span class="label">' + (n ? "Продовжити" : "Перший урок") + ' · урок ' + nx.code + '</span><b>' + nx.title + '</b><span style="font-size:14px;opacity:.75">' + (nx.type === "practice" ? "Практика" : "Теорія + задачі") + ' · ≈ ' + nx.minutes + ' хв · тиждень ' + nx.week.n + '</span><span class="go">' + (n ? "Продовжити" : "Почати") + arrow + '</span></a>'
    : '<div class="next-card"><span class="label">Відкриті уроки пройдено</span><b>Нові уроки — незабаром</b></div>') +
    '<div class="prog"><div style="display:flex;justify-content:space-between;font-size:14px"><span>Твій прогрес</span><b>' + n + ' з ' + L.length + ' уроків</b></div><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + L.length + '" aria-valuenow="' + n + '"><span style="width:' + (n / L.length * 100) + '%"></span></div></div>';
  if (nx && n && !(R && R.here && R.anyProgress)) { var g = document.getElementById("hero-go"); g.href = "lessons/" + nx.id + ".html"; g.textContent = "Продовжити: урок " + nx.code; }
  var curW = nx ? nx.week.n : 0;
  document.getElementById("weeks").innerHTML = C.weeks.map(function (w) {
    var ls = L.filter(function (l) { return l.week === w; }), d = ls.filter(done).length, soon = !ls.some(ready);
    return '<a class="wk' + (w.n === curW ? " cur" : "") + '" href="program.html#week-' + w.n + '"><span class="n">Тиждень ' + w.n + (d === ls.length ? "<em>Пройдено</em>" : w.n === curW ? "<em>Зараз</em>" : soon ? "<em>Скоро</em>" : "") + '</span><b>' + w.title + '</b><span class="ds" aria-label="' + d + ' з ' + ls.length + ' уроків">' + ls.map(function (l) { return '<span class="' + (done(l) ? "on" : "") + '"></span>'; }).join("") + '</span><small>Результат: ' + w.artifact + '</small></a>';
  }).join("");
})();
</script>'''

PROGRAM_MAIN = '''<main><div class="wrap">
<div class="page-head">
  <span class="label">Програма</span>
  <h1>4 тижні, 13 уроків</h1>
  <p class="muted">Іди по порядку: кожен урок спирається на попередній. Уроки з позначкою «скоро» ще пишуться.</p>
</div>
<div id="program"></div>
<div class="reset-zone">
  <button class="btn ghost" id="reset-btn" type="button">Скинути прогрес</button>
  <span id="reset-confirm" hidden>Видалити всі позначки про пройдені уроки? <button class="btn" data-yes type="button">Так, скинути</button> <button class="btn ghost" data-no type="button">Скасувати</button></span>
</div>
</div></main>
'''
SANDBOX_MAIN = '''<main><div class="wrap" style="display:flex;flex-direction:column;gap:20px">
<div class="page-head" style="margin-bottom:0">
  <span class="label">Пісочниця</span>
  <h1>Вільні запити до бази «Слота»</h1>
  <p class="muted">Пиши будь-які запити на читання. Текст зберігається автоматично. Назви таблиць і стовпців — у схемі.</p>
  <div><button type="button" class="btn ghost sm" data-schema>Схема бази</button></div>
</div>
<div class="sql-box" data-task="free">
  <span class="label">Твій запит</span>
  <template class="sql-start">-- Скільки салонів у кожному сегменті?
SELECT segment, COUNT(*) AS salons
FROM salons
GROUP BY segment;</template>
</div>
<div class="grid-3">
  <div class="tbl-mini"><b>salons</b><ul><li>salon_id, name, city</li><li>segment, plan, monthly_price</li><li>source, signup_date, churn_date</li></ul></div>
  <div class="tbl-mini"><b>bookings</b><ul><li>booking_id, salon_id, master_id</li><li>client_id, service_id, price</li><li>visit_date, status, channel, reminder</li></ul></div>
  <div class="tbl-mini"><b>інші таблиці</b><ul><li>payments: salon_id, paid_date, amount, plan</li><li>masters: master_id, salon_id, specialty</li><li>clients: client_id, gender, city, birth_year</li><li>services: service_id, name, category</li></ul></div>
</div>
</div></main>
'''

NOTEBOOK_MAIN = '''<main><div class="wrap nb">
<div class="page-head" style="margin-bottom:0">
  <span class="label">Блокнот</span>
  <h1>Усе, що ти вже вивчив</h1>
  <p class="muted">Команди, функції й оператори з відкритих уроків — з прикладами на базі «Слота» і пастками. Блокнот поповнюється з кожним новим уроком. Тримай його відкритим у сусідній вкладці, поки розв'язуєш задачі.</p>
</div>
<div class="nb-bar">
  <input type="search" id="nb-q" placeholder="Пошук: GROUP BY, NULL, частка, дата…" aria-label="Пошук у блокноті" autocomplete="off">
  <div class="nb-jump" id="nb-jump"></div>
</div>
<div id="nb-list"></div>
<section class="nb-sec" id="nb-schema"><h2>Таблиці і стовпці бази «Слота»</h2><div class="nb-tables" id="nb-tables"></div></section>
<section class="nb-sec" id="nb-mine"><h2>Мої нотатки</h2>
  <p class="muted">Записуй сюди своє: що було складно, власні формулювання, запити, які хочеш зберегти. Зберігається автоматично (і в акаунті, якщо ти увійшов).</p>
  <textarea id="nb-notes" class="nb-notes" spellcheck="false" placeholder="Наприклад: частка = 100.0 * SUM(CASE …) / COUNT(*). Не забути 100.0!"></textarea>
  <span class="saved-note" id="nb-saved"></span>
</section>
</div></main>
'''
NOTEBOOK_JS = '''<script src="assets/notebook.js?v=@V@"></script>
<script>
(function () {
  var C = window.LAB_COURSE, NB = window.SQL_NOTEBOOK, L = LAB.lessons;
  var byId = {}; L.forEach(function (l) { byId[l.id] = l; });
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var KW = /\\b(SELECT|FROM|WHERE|AND|OR|NOT|IN|BETWEEN|LIKE|ILIKE|IS|NULL|ORDER|BY|ASC|DESC|LIMIT|AS|DISTINCT|GROUP|HAVING|CASE|WHEN|THEN|ELSE|END|COUNT|SUM|AVG|MIN|MAX|ROUND|FILTER|NULLS|LAST|FIRST|DATE_TRUNC|JOIN|ON|WITH)\\b/g;
  function hl(code) {
    return code.split("\\n").map(function (line) {
      var i = line.indexOf("--"), body = i >= 0 ? line.slice(0, i) : line, cm = i >= 0 ? line.slice(i) : "";
      var out = body.split(/('[^']*')/).map(function (p) { return /^'.*'$/.test(p) ? '<span class="st">' + esc(p) + "</span>" : esc(p).replace(KW, '<span class="kw">$1</span>'); }).join("");
      return out + (cm ? '<span class="cm">' + esc(cm) + "</span>" : "");
    }).join("\\n");
  }
  var st = { done: {} }; try { var s = JSON.parse(localStorage.getItem(C.key + "-progress-v1")); if (s && s.done) st = s; } catch (e) {}
  var groups = NB.map(function (g) { return { g: g.g, items: g.items.filter(function (it) { var l = byId[it.lesson]; return l && l.status === "ready"; }) }; }).filter(function (g) { return g.items.length; });
  var slug = function (i) { return "nb-g" + i; };
  document.getElementById("nb-jump").innerHTML = groups.map(function (g, i) { return '<a href="#' + slug(i) + '">' + esc(g.g) + "</a>"; }).join("") + '<a href="#nb-schema">Таблиці</a><a href="#nb-mine">Мої нотатки</a>';
  document.getElementById("nb-list").innerHTML = groups.map(function (g, i) {
    return '<section class="nb-sec" id="' + slug(i) + '"><h2>' + esc(g.g) + '</h2><div class="nb-items">' + g.items.map(function (it) {
      var l = byId[it.lesson], learned = !!st.done[it.lesson];
      var hay = (it.t + " " + it.s + " " + it.d + " " + it.ex + " " + (it.trap || "")).toLowerCase();
      return '<article class="nb-item" data-hay="' + esc(hay) + '"><div class="nb-h"><b>' + esc(it.t) + '</b><a class="nb-from' + (learned ? " on" : "") + '" href="lessons/' + l.id + '.html" title="' + esc(l.title) + '">урок ' + l.code + (learned ? " ✓" : "") + '</a></div>' +
        '<code class="nb-syn">' + esc(it.s) + '</code><p>' + esc(it.d) + '</p>' +
        '<pre class="sql-code">' + hl(it.ex) + '</pre>' +
        (it.trap ? '<p class="nb-trap"><b>Пастка.</b> ' + esc(it.trap) + "</p>" : "") +
        (/^\\s*(SELECT|WITH)\\b/i.test(it.ex) ? '<a class="nb-try" href="sandbox.html?q=' + encodeURIComponent(it.ex) + '">Спробувати в пісочниці →</a>' : "") +
        "</article>";
    }).join("") + "</div></section>";
  }).join("");
  document.getElementById("nb-tables").innerHTML = Object.keys(C.schema).map(function (t) {
    var info = C.schema[t];
    return '<div class="tbl-mini nb-tbl" data-hay="' + esc((t + " " + Object.keys(info).join(" ") + " " + Object.values(info).join(" ")).toLowerCase()) + '"><b>' + t + '</b><p class="muted" style="padding:8px 12px 0;margin:0;font-size:14px">' + esc(info._) + '</p><ul>' + Object.keys(info).filter(function (k) { return k !== "_"; }).map(function (k) { return "<li>" + k + " <small>— " + esc(info[k]) + "</small></li>"; }).join("") + "</ul></div>";
  }).join("");
  var q = document.getElementById("nb-q");
  q.addEventListener("input", function () {
    var v = q.value.trim().toLowerCase();
    document.querySelectorAll(".nb-item, .nb-tbl").forEach(function (el) { el.hidden = v && el.dataset.hay.indexOf(v) < 0; });
    document.querySelectorAll("#nb-list .nb-sec").forEach(function (sec) { sec.hidden = !sec.querySelector(".nb-item:not([hidden])"); });
  });
  var KEY = C.key + "-notes-v1", ta = document.getElementById("nb-notes"), saved = document.getElementById("nb-saved"), tm;
  try { ta.value = JSON.parse(localStorage.getItem(KEY) || '""') || ""; } catch (e) {}
  var size = function () { ta.style.height = "auto"; ta.style.height = Math.max(160, ta.scrollHeight + 2) + "px"; }; size();
  ta.addEventListener("input", function () { size(); saved.textContent = "Зберігаю…"; clearTimeout(tm); tm = setTimeout(function () { try { localStorage.setItem(KEY, JSON.stringify(ta.value)); saved.textContent = "Збережено"; } catch (e) { saved.textContent = "Не вдалося зберегти"; } }, 500); });
})();
</script>'''

(R / "index.html").write_text(head("SQL з нуля · Sprint Zero", 1) + INDEX_MAIN + foot(INDEX_JS))
(R / "program.html").write_text(head("Програма · SQL з нуля", 2) + PROGRAM_MAIN + foot("<script>LAB.renderProgram(document.getElementById('program'));LAB.initReset(document.getElementById('reset-btn'),document.getElementById('reset-confirm'));</script>"))
SANDBOX_JS = """<script>
(function () {
  /* ?q=… з блокнота: підставляємо запит у пісочницю */
  var q = new URLSearchParams(location.search).get("q");
  if (q) { try { var k = LAB_COURSE.key + "-tasks-v1", s = JSON.parse(localStorage.getItem(k) || "{}"); s["sandbox:free"] = Object.assign({}, s["sandbox:free"], { sql: q }); localStorage.setItem(k, JSON.stringify(s)); history.replaceState(null, "", location.pathname); } catch (e) {} }
  LAB.SQL.init();
})();
</script>"""
(R / "sandbox.html").write_text(head("Пісочниця · SQL з нуля", 3, "sandbox") + SANDBOX_MAIN + foot(SANDBOX_JS))
(R / "notebook.html").write_text(head("Блокнот · SQL з нуля", 4) + NOTEBOOK_MAIN + foot(NOTEBOOK_JS))
print("ok")
