#!/usr/bin/env python3
"""Генерує сторінки курсу BI: index.html, program.html (уроки поки пишуться)."""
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
<meta name="description" content="BI-аналітик з нуля: практичний курс Sprint Zero. Від питання бізнесу до дашборду в Looker Studio і основ Power BI.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=Unbounded:wght@500;600&family=JetBrains+Mono:wght@400;500&display=swap">
<link rel="stylesheet" href="/pm/assets/style.css?v=25">
<link rel="stylesheet" href="/pm/assets/v2.css?v=24">
<link rel="stylesheet" href="/assets/lab/lab.css?v=@V@">
<link rel="stylesheet" href="/assets/sz/sz.css?v=11">
<script src="/assets/sz/config.js?v=3"></script>
<script src="/assets/sz/boot.js?v=4"></script>
<script src="/assets/sz/resume.js?v=4"></script>
<script src="/assets/sz/tables.js?v=3" defer></script>
</head>
<body class="v2" data-root=""@LESSON@>
<header class="hd"><div class="in">
  <a class="logo" href="/" title="На головну Sprint Zero"><i aria-hidden="true"></i>BI-аналітик з нуля</a>
  <nav aria-label="Розділи"><a href="index.html"@A1@>Головна</a><a href="program.html"@A2@>Програма</a><a href="/sql/">Курс SQL</a></nav>
</div></header>
'''
FOOT = '''<footer class="ft"><div class="in"><span>BI-аналітик з нуля · Sprint Zero</span><span>Прогрес зберігається тільки в цьому браузері</span></div></footer>
<script src="assets/course.js?v=@V@"></script>
<script src="/assets/lab/lab.js?v=@V@"></script>
@SCRIPT@
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js"></script>
<script src="/assets/sz/app.js?v=16"></script>
</body>
</html>
'''
CUR = ' aria-current="page"'

def head(title, active, lesson=""):
    h = HEAD.replace("@TITLE@", title).replace("@V@", V).replace("@LESSON@", f' data-lesson="{lesson}"' if lesson else "")
    for i in (1, 2, 3):
        h = h.replace(f"@A{i}@", CUR if active == i else "")
    return h

def foot(script):
    return FOOT.replace("@V@", V).replace("@SCRIPT@", script)

INDEX_MAIN = '''
<main class="home">
  <section class="home-hero">
    <div>
      <span class="eyebrow">Курс BI-аналітики, 4 тижні, 12 уроків</span>
      <h1>BI-аналітик з&nbsp;нуля</h1>
      <p class="lead">Від питання бізнесу до дашборду, якому вірять. Метрики, модель даних, візуалізація і сторітелінг на даних сервісу «Слот». Основний інструмент - Looker Studio (безкоштовний, працює в браузері на будь-якому комп'ютері), плюс основи Power BI для вакансій, де просять саме його.</p>
      <div class="actions"><a class="btn" href="program.html">Програма курсу</a><a class="btn ghost" href="/sql/">Спершу пройти SQL</a></div>
      <p class="lab-beta">Курс у розробці. Перед ним варто пройти «SQL з нуля»: дані для дашбордів готуються саме запитами.</p>
    </div>
    <div class="cont" id="cont"></div>
  </section>
  <section class="sec">
    <header><span class="eyebrow">Програма</span><h2>4 тижні, один дашборд у портфоліо</h2>
    <p class="muted">Кожен тиждень додає частину до одного проєкту: ТЗ, вітрина даних, дашборд, презентація висновків.</p></header>
    <div class="weeks" id="weeks"></div>
  </section>
</main>
'''
INDEX_JS = '''<script>
(function () {
  var C = window.LAB_COURSE, L = LAB.lessons;
  document.getElementById("cont").innerHTML = '<div class="next-card"><span class="label">Статус</span><b>Уроки пишуться</b><span style="font-size:14px;opacity:.75">Перший тиждень з\\'явиться після курсу SQL</span></div>';
  document.getElementById("weeks").innerHTML = C.weeks.map(function (w) {
    var ls = L.filter(function (l) { return l.week === w; });
    return '<a class="wk" href="program.html#week-' + w.n + '"><span class="n">Тиждень ' + w.n + '<em>Скоро</em></span><b>' + w.title + '</b><span class="ds">' + ls.map(function () { return '<span></span>'; }).join("") + '</span><small>Результат: ' + w.artifact + '</small></a>';
  }).join("");
})();
</script>'''

PROGRAM_MAIN = '''<main><div class="wrap">
<div class="page-head">
  <span class="label">Програма</span>
  <h1>4 тижні, 12 уроків</h1>
  <p class="muted">Уроки з позначкою «скоро» ще пишуться. Перед курсом варто пройти «SQL з нуля».</p>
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
  <p class="muted">Пиши будь-які запити на читання. Текст зберігається автоматично. Назви таблиць і стовпців - у схемі.</p>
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

(R / "index.html").write_text(head("BI-аналітик з нуля · Sprint Zero", 1) + INDEX_MAIN + foot(INDEX_JS))
(R / "program.html").write_text(head("Програма · BI-аналітик з нуля", 2) + PROGRAM_MAIN + foot("<script>LAB.renderProgram(document.getElementById('program'));LAB.initReset(document.getElementById('reset-btn'),document.getElementById('reset-confirm'));</script>"))
print("ok")
