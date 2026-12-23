# Збирає сторінки-обгортки курсу: index, about, program, product, zoshyt.
# Запуск: python3 pm/_build/wrap_pages.py
from pathlib import Path
from html import escape as E

PM = Path(__file__).resolve().parent.parent
V = {"wrap_css": 1, "wrap_js": 1, "sz_css": 10, "course": 23, "wb": 22, "app": 14, "resume": 4, "boot": 3, "config": 3}

NAV = [("index", "Головна"), ("about", "Про курс"), ("program", "Програма"), ("product", "Продукт «Слот»"), ("zoshyt", "Мій зошит")]


def page(key, title, body, scripts="", body_cls="cw"):
    nav = "".join(f'<a href="{k}.html"{" aria-current=\"page\"" if k == key else ""}>{t}</a>' for k, t in NAV)
    return f'''<!doctype html>
<html lang="uk" data-theme="dark">
<head>
<meta charset="utf-8">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/svg+xml" href="/assets/brand/favicon.svg">
<link rel="apple-touch-icon" href="/assets/brand/apple-touch-icon.png">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#0C0B09">
<title>{title}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=Unbounded:wght@500;600;700&display=swap">
<link rel="stylesheet" href="/assets/sz/sz.css?v={V['sz_css']}">
<link rel="stylesheet" href="assets/wrap.css?v={V['wrap_css']}">
<script src="/assets/sz/config.js?v={V['config']}"></script>
<script src="/assets/sz/boot.js?v={V['boot']}"></script>
<script src="/assets/sz/resume.js?v={V['resume']}"></script>
</head>
<body class="{body_cls}" data-root="">
<header class="hd"><div class="in">
  <div class="cw-brand"><a class="cw-ring" href="/" title="Sprint Zero, на головну сайту" aria-label="Sprint Zero, на головну сайту"><i aria-hidden="true"></i></a><span class="cw-sep" aria-hidden="true">/</span><a class="cw-name" href="index.html">Продакт з нуля</a></div>
  <nav aria-label="Меню курсу">{nav}</nav>
</div></header>
{body}
<footer class="site-footer"><div class="wrap"><span>Продакт з нуля</span><span>Прогрес зберігається тільки в цьому браузері</span></div></footer>
<script src="assets/course.js?v={V['course']}"></script>
{scripts}
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js"></script>
<script src="/assets/sz/reveal.js?v=1"></script>
<script src="/assets/sz/app.js?v={V['app']}"></script>
</body>
</html>
'''


def icon(d, size=30, color="#FFD43B", sw=1.8):
    return f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="{color}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{d}</svg>'


PLUS = icon('<path d="M12 5v14M5 12h14"/>', 20, "#FFD43B", 2.2)

# ---------- головна курсу ----------
HOME = f'''<main class="cw-main">
  <section class="cw-hero">
    <div>
      <h1 class="gt cw-h1 xl">Продакт з&nbsp;нуля</h1>
      <p class="cw-lead">Від «що це за професія» до продуктової стратегії. Весь курс ти працюєш продактом вигаданого сервісу «Слот» і збираєш портфоліо з 12 робочих артефактів.</p>
      <div class="cw-btns"><a class="cw-btn" id="hero-go" href="lessons/01-1.html">Почати з першого уроку</a><a class="cw-btn ghost" href="program.html">Уся програма</a></div>
    </div>
    <aside class="cw-prog" id="prog" aria-label="Твій прогрес"></aside>
  </section>

  <section class="cw-sec">
    <div class="cw-sec-head"><h2 class="gt cw-h2">Як влаштований урок</h2><p class="cw-sub">Кожен урок - чотири кроки. Прогрес, відповіді й нотатки зберігаються самі, до будь-якого екрана можна повернутися.</p></div>
    <ol class="cw-steps">
      <li><span class="n">01</span><b>Розбираємось</b><span>Теорія короткими екранами. Головне виділено, подробиці - за бажанням.</span></li>
      <li><span class="n">02</span><b>На прикладі «Слота»</b><span>Сцени з командою продукту: Андрій, Олег, Віктор, Олена й інші.</span></li>
      <li><span class="n">03</span><b>Пробуємо</b><span>Завдання з відповідями прямо в курсі. Усе збирається в «Мій зошит».</span></li>
      <li><span class="n">04</span><b>Перевіряємо</b><span>Тест з поясненнями після кожної відповіді й підсумок уроку.</span></li>
    </ol>
  </section>

  <section class="cw-slot">
    <div>
      <span class="cw-muted">Продукт курсу</span>
      <h2 class="gt cw-h2 s">«Слот», онлайн-запис для барбершопів і салонів</h2>
      <p class="cw-sub" style="line-height:1.6">Півтора року на ринку, близько 400 салонів, команда з одинадцяти людей. Ти їхній перший продакт. Кожен тиждень додає нову частину до однієї історії.</p>
      <a class="cw-btn ghost m" href="product.html">Познайомитися зі «Слотом»</a>
    </div>
    <div class="cw-chat">
      <div class="cw-msg"><img src="assets/team/andrii.svg" alt=""><div><small>Андрій, засновник</small><p>Радий, що ти з нами. Досі все вирішували я і продажі.</p></div></div>
      <div class="cw-msg"><img src="assets/team/olena.svg" alt=""><div><small>Олена, підтримка</small><p>Салони йдуть через місяць-два. Чому - ніхто не питав.</p></div></div>
      <div class="cw-msg me"><img src="assets/team/you.svg" alt=""><div><small>Ти, продакт</small><p>Почнемо з розмов із салонами.</p></div></div>
    </div>
  </section>

  <section class="cw-sec">
    <div class="cw-row-head">
      <div class="cw-sec-head"><h2 class="gt cw-h2">12 тижнів, 12 артефактів</h2><p class="cw-sub">Тиждень - одна тема: два уроки теорії і практика. Кожен тиждень закінчується робочим документом для портфоліо.</p></div>
      <a class="cw-btn ghost m" href="program.html">Уся програма</a>
    </div>
    <ol class="cw-weeks" id="weeks"></ol>
  </section>
</main>'''

# ---------- про курс ----------
ADV = [
    ("Простота", "Курс для новачків без досвіду в IT. Кожен термін пояснюється при першій появі, складні ідеї розбираємо на прикладах.", '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M7 10.5V15c0 1.7 2.2 3 5 3s5-1.3 5-3v-4.5"/>'),
    ("Практика на одному продукті", "Весь курс ти працюєш у «Слоті»: з тими самими людьми, даними і проблемами, як у справжній компанії.", '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 13h3M8 16h6"/>'),
    ("Інтерактивність", "Завдання прямо в уроці, самоперевірка з прикладами сильних відповідей і тести з поясненнями.", '<path d="M9 11l2 2 4-4"/><rect x="3" y="3" width="18" height="18" rx="3"/>'),
    ("Гнучкий графік", "Без дедлайнів і розкладу. Урок займає 40-90 хвилин, проходиш у своєму темпі.", '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    ("З будь-якого пристрою", "Ноутбук чи телефон: з акаунтом прогрес, відповіді й нотатки синхронізуються.", '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>'),
    ("Сертифікат", "Після курсу отримуєш сертифікат з посиланням для перевірки, який можна додати в LinkedIn.", '<circle cx="12" cy="9" r="6"/><path d="M8.5 13.5L7 22l5-3 5 3-1.5-8.5"/>'),
]
YES = ["хочеш зрозуміти, чим насправді займається продакт-менеджер;", "переходиш у продакт з іншої професії: продажів, підтримки, маркетингу, розробки, дизайну;", "ти джун-продакт і хочеш систематизувати знання;", "хочеш зібрати портфоліо з реальних артефактів для співбесід."]
NO = ["ти вже мідл або сеньйор-продакт: більшість тем буде знайома;", "шукаєш курс з гарантією працевлаштування;", "хочеш лише дивитися відео без практики: тут треба писати і думати."]
FAQ = [
    ("Курс справді безкоштовний?", "Так. Усі 36 уроків, практика, зошит і сертифікат безкоштовні. Без пробного періоду і прихованих платежів."),
    ("Скільки часу це займе?", "12 тижнів, приблизно 3-4 години на тиждень: два уроки теорії по 45-60 хвилин і практика близько півтори години. Дедлайнів немає, можна швидше або повільніше."),
    ("Потрібен досвід у IT?", "Ні. Курс розрахований на новачків: кожен термін пояснюється при першій появі, а складні ідеї розбираємо на прикладах «Слота»."),
    ("Як проходить урок?", "Чотири кроки: розбираємось у темі короткими екранами, дивимось, як це працює в «Слоті», пробуємо самі в завданні і перевіряємо себе тестом з поясненнями."),
    ("Хтось перевіряє мої завдання?", "До кожного практичного завдання є самоперевірка: приклад слабкої і сильної відповіді та критерії. Вона відкривається після того, як ти напишеш свою відповідь."),
    ("Що робити, якщо застряг?", "Напиши в чат «Написати нам», він є на кожній сторінці. Автор відповідає особисто, зазвичай протягом доби."),
    ("Можна проходити з телефона?", "Так. Сайт працює на телефоні і на комп'ютері, а з акаунтом прогрес і відповіді синхронізуються між пристроями."),
    ("Навіщо реєструватися?", "Без акаунта прогрес зберігається тільки в цьому браузері. З акаунтом нічого не загубиться, можна продовжити з іншого пристрою, і він потрібен для сертифіката."),
    ("Як отримати сертифікат?", 'Пройти всі 36 уроків, виконати практику кожного тижня і скласти підсумковий тест. Сертифікат має номер і посилання для перевірки. <a href="certificate.html">Усі умови сертифіката</a>.'),
    ("Що я отримаю наприкінці?", "Портфоліо з 12 робочих артефактів (карта стейкхолдерів, юніт-економіка, PRD, roadmap та інші), продуктову стратегію «Слота» і сертифікат."),
    ("«Слот» - справжня компанія?", "Ні. «Слот», його команда, клієнти і цифри вигадані, будь-які збіги випадкові. Але задачі в ньому такі, як у справжніх продуктових командах."),
]
CHECK = icon('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 22, "#FFD43B", 2.4)
CROSS = icon('<path d="M7 7l10 10M17 7L7 17"/>', 22, "#6E6A62", 2.4)
ABOUT = f'''<main class="cw-main tight">
  <section class="cw-head">
    <h1 class="gt cw-h1">Про курс</h1>
    <p class="cw-lead">Курс для тих, хто хоче стати продакт-менеджером з нуля або перейти в продакт з іншої ролі. За 12 тижнів ти пройдеш шлях продакта у вигаданому сервісі «Слот», зробиш 12 робочих артефактів для портфоліо і отримаєш сертифікат.</p>
  </section>

  <section class="cw-sec" style="gap:32px">
    <h2 class="gt cw-h2 s">Переваги курсу</h2>
    <div class="cw-adv">{"".join(f'<div>{icon(d)}<b>{t}</b><span>{x}</span></div>' for t, x, d in ADV)}</div>
  </section>

  <section class="cw-sec">
    <h2 class="gt cw-h2 s">Підійде, якщо ти тільки починаєш</h2>
    <div class="cw-fit">
      <div><b>Тобі сюди, якщо</b>{"".join(f'<p>{CHECK}<span>{t}</span></p>' for t in YES)}</div>
      <div class="no"><b>Скоріше не підійде, якщо</b>{"".join(f'<p>{CROSS}<span>{t}</span></p>' for t in NO)}</div>
    </div>
  </section>

  <section class="cw-sec" id="faq">
    <h2 class="gt cw-h2 s">Часті питання</h2>
    <div class="cw-faq">{"".join(f'<details{" open" if i == 0 else ""}><summary>{q}{PLUS}</summary><p>{a}</p></details>' for i, (q, a) in enumerate(FAQ))}</div>
    <div class="cw-ask">
      <div><span class="ic" aria-hidden="true">{icon('<path d="M4 5h16v11H9l-5 4z"/>', 24, "#1A1400", 2)}</span><span class="tx"><b>Не знайшов відповіді?</b><span>Напиши нам у чат. Автор відповідає особисто, зазвичай протягом доби.</span></span></div>
      <a class="cw-btn m" href="/contact/">Написати нам</a>
    </div>
  </section>
</main>'''

# ---------- програма ----------
PROGRAM = '''<main class="cw-main tight" style="gap:64px">
  <section class="cw-sec">
    <div class="cw-head"><h1 class="gt cw-h1">Програма</h1><p class="cw-lead">12 тижнів, 36 уроків. Іди по порядку: кожен тиждень спирається на артефакти попередніх.</p></div>
    <div class="cw-map">
      <nav aria-label="Тижні курсу" id="map"></nav>
      <div class="st"><div id="map-st"></div><a class="cw-btn m" id="map-go" href="lessons/01-1.html">Почати курс</a></div>
    </div>
  </section>
  <div class="cw-prg" id="program"></div>
  <div class="cw-reset" id="reset">
    <button class="cw-sbtn" id="reset-btn" type="button">Скинути прогрес</button>
    <span id="reset-confirm" class="cw-confirm" hidden>Видалити всі позначки пройдених уроків? Нотатки і відповіді в зошиті залишаться. <button class="cw-sbtn fill" data-yes type="button">Так, скинути</button><button class="cw-sbtn" data-no type="button">Скасувати</button></span>
  </div>
</main>'''

# ---------- продукт ----------
TEAM = [
    ("andrii", "Андрій, 38", "Засновник і CEO, також веде маркетинг", "Колишній власник барбершопу. Сам намучився із записом клієнтів через телефон і блокнот, тому і придумав «Слот». Знає ринок салонів зсередини. Ухвалює всі ключові рішення.", "Зростання: нові салони і виручка. Наступного року хоче залучити інвестиції.", "Що конкуренти обженуть, поки команда «щось там досліджує».", "Мені треба, щоб продукт продавався. Решта - деталі. Але я радий, що ти тут: я вже не встигаю за всім стежити."),
    ("oleh", "Олег, 34", "Техлід, по факту CTO", "Перший розробник «Слота», написав більшу частину системи. Керує розробкою, Андрій довіряє йому в усьому технічному.", "Стабільність системи і час на виправлення старих рішень.", "Що система не витримає зростання і великого навантаження.", "Половина системи на милицях. Ще пара „термінових“ фіч від продажів - і все посиплеться. Сподіваюся, ти це зупиниш."),
    ("iryna", "Ірина", "Backend-розробниця", "Сильна і досвідчена, на ній оплата і нагадування. Говорить мало, але по суті.", "Чіткі задачі, які не змінюються посеред роботи.", "Переробок: за останній квартал тричі переписувала одну функцію.", "Скажіть заздалегідь, якщо задача зміниться. Я не проти змін, я проти сюрпризів."),
    ("maksym", "Максим", "Backend-розробник", "У команді рік, швидко росте. Береться за все підряд, іноді більше, ніж встигає.", "Цікаві задачі і можливість рости.", "Застрягнути на рутині.", "Якщо будуть складні задачі - давай мені, я розберуся."),
    ("sofia", "Софія", "Frontend-розробниця", "Робить вебверсію для салонів. Акуратна, першою помічає незручності в інтерфейсі.", "Щоб продуктом було приємно користуватися.", "Що на зручність ніколи не буде часу.", "У нас екран налаштування розкладу такий, що я сама в ньому плутаюся. А салони щодня з ним працюють."),
    ("denys", "Денис", "Mobile-розробник", "Єдиний мобільний розробник: застосунок для майстрів повністю на ньому. Якщо він захворіє чи піде, мобільна розробка зупиниться.", "Щоб мобільні задачі планували з урахуванням того, що він один.", "Вигорання: задач на мобільний застосунок стає все більше.", "Я все роблю, але не одночасно. Коли всі кажуть „терміново“, я не знаю, за що братися першим."),
    ("marta", "Марта", "Дизайнерка", "Єдина дизайнерка, робить і вебверсію, і застосунок, і сайт. Має досвід у більшій продуктовій компанії.", "Брати участь у рішеннях з самого початку, а не лише малювати.", "Залишитися «художницею на замовлення».", "Мені зазвичай приносять готову ідею, і я просто малюю. А я могла б допомогти знайти краще рішення."),
    ("viktor", "Віктор", "Старший менеджер з продажу", "Приносить більшу частину нових салонів. Працює з Андрієм з першого дня, часто ходить до нього напряму.", "План продажів і функції, які допомагають закривати угоди.", "Що продакт стане «стіною» між ним і розробкою.", "Клієнти щодня питають про інтеграцію з Instagram. Без неї я втрачаю угоди. Коли зробимо?"),
    ("kateryna", "Катерина", "Менеджерка з продажу", "У компанії чотири місяці. Раніше продавала інший софт для бізнесу. Поки придивляється і вчиться у Віктора.", "Розібратися в продукті і виконати свій перший план.", "Обіцяти клієнтам те, чого продукт не вміє.", "Чесно кажучи, я не завжди розумію, що з того, що ми обіцяємо, справді є в продукті."),
    ("olena", "Олена", "Підтримка і CSM", "Одна відповідає на всі звернення салонів і допомагає новим клієнтам налаштуватися. Знає більшість клієнтів на ім'я.", "Щоб скарги клієнтів хтось чув і щось змінювалося.", "Що вона й далі буде «гасити пожежі», а причини нікого не цікавитимуть.", "Я щодня чую, чому салони йдуть. Мене ніхто не питав. Я веду таблицю зі скаргами, якщо цікаво."),
    ("serhii", "Сергій", "Ангел-інвестор, поза командою", "Рік тому вклав гроші в «Слот». У компанії не працює, раз на квартал отримує від Андрія звіт. Його думка дуже важлива для Андрія, особливо перед новим раундом інвестицій.", "Зростання ключових показників і повернення інвестицій.", "Що компанія витрачає гроші без зрозумілого результату.", "Мені не треба знати про кожну кнопку. Мені треба розуміти, що продукт росте і чому."),
    ("you", "Ти", "Перший продакт-менеджер «Слота»", "Щойно прийшов у компанію. До тебе рішення про продукт ухвалювали Андрій і продажі.", "Розібратися, хто є хто, і зрозуміти, чому салони йдуть.", "Потонути в запитах і не встигнути нічого змінити.", "Почну з розмов із командою і салонами. Перший крок - карта стейкхолдерів в уроці 1.3."),
]
THUMBS = "".join(f'<a href="#p-{k}"{" class=\"me\"" if k == "you" else ""}><img src="assets/team/{k}.svg" alt="" loading="lazy"><span>{E(n.split(",")[0])}</span></a>' for k, n, *_ in TEAM)
CARDS = "".join(f'''<article class="cw-pcard" id="p-{k}" style="top:{100 + i * 10}px"><img src="assets/team/{k}.svg" alt="Ілюстрований портрет: {E(n.split(",")[0])}" loading="lazy"><div><div class="nm"><b>{E(n)}</b><span>{E(r)}</span></div><dl><dt>Хто це</dt><dd>{E(w)}</dd><dt>Що важливо</dt><dd>{E(v)}</dd><dt>Чого побоюється</dt><dd>{E(f)}</dd></dl><blockquote>«{E(q)}»</blockquote></div></article>''' for i, (k, n, r, w, v, f, q) in enumerate(TEAM))
LOGO = '''<svg width="168" height="168" viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="sl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5BE3C4"/><stop offset="1" stop-color="#1E9C84"/></linearGradient></defs><rect x="6" y="6" width="108" height="108" rx="30" fill="url(#sl)"/><g fill="#0E2F28" opacity=".28"><rect x="28" y="30" width="16" height="16" rx="5"/><rect x="52" y="30" width="16" height="16" rx="5"/><rect x="76" y="30" width="16" height="16" rx="5"/><rect x="28" y="54" width="16" height="16" rx="5"/><rect x="76" y="54" width="16" height="16" rx="5"/><rect x="28" y="78" width="16" height="16" rx="5"/><rect x="52" y="78" width="16" height="16" rx="5"/><rect x="76" y="78" width="16" height="16" rx="5"/></g><rect x="48" y="50" width="24" height="24" rx="7" fill="#FFFFFF"/><path d="M54 62l4 4 8-8" stroke="#1E9C84" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'''
F = 'font-family="Manrope,Arial"'
SCR_OWNER = f'''<svg viewBox="0 0 320 200" role="img" aria-label="Екран власника: налаштування послуг і майстрів"><rect x="16" y="16" width="288" height="24" rx="6" fill="#22211C"/><text x="28" y="33" {F} font-size="11" font-weight="700" fill="#E9FBF6">Налаштування салону</text><g {F} font-size="11" fill="#D9D5CC"><text x="28" y="66">Стрижка чоловіча</text><text x="28" y="96">Борода</text><text x="28" y="126">Майстри: Марко, Тарас</text><text x="28" y="156">Робочі години 10:00-20:00</text></g><rect x="256" y="56" width="32" height="16" rx="8" fill="#2EC4A6"/><circle cx="280" cy="64" r="6" fill="#fff"/><rect x="256" y="86" width="32" height="16" rx="8" fill="#2EC4A6"/><circle cx="280" cy="94" r="6" fill="#fff"/><rect x="256" y="116" width="32" height="16" rx="8" fill="#3A3833"/><circle cx="264" cy="124" r="6" fill="#8E8A82"/><g stroke="#2A2925"><line x1="28" y1="76" x2="292" y2="76"/><line x1="28" y1="106" x2="292" y2="106"/><line x1="28" y1="136" x2="292" y2="136"/></g></svg>'''
SCR_MASTER = f'''<svg viewBox="0 0 320 200" role="img" aria-label="Екран майстра: записи на день"><rect x="16" y="16" width="288" height="24" rx="6" fill="#22211C"/><text x="28" y="33" {F} font-size="11" font-weight="700" fill="#E9FBF6">Сьогодні, Марко</text><g {F} font-size="10" fill="#8E8A82"><text x="28" y="71">10:00</text><text x="28" y="107">11:00</text><text x="28" y="143">12:00</text><text x="28" y="179">13:00</text></g><rect x="72" y="54" width="220" height="26" rx="7" fill="#2EC4A6"/><text x="84" y="71" {F} font-size="11" font-weight="700" fill="#0E2F28">Стрижка, Олександр</text><rect x="72" y="90" width="220" height="26" rx="7" fill="none" stroke="#3A3833" stroke-dasharray="4 4"/><text x="84" y="107" {F} font-size="11" fill="#8E8A82">Вільно</text><rect x="72" y="126" width="220" height="26" rx="7" fill="#3B1F1F"/><text x="84" y="143" {F} font-size="11" fill="#FF8A80">Не прийшов</text><rect x="72" y="162" width="220" height="26" rx="7" fill="#1F3A34"/><text x="84" y="179" {F} font-size="11" fill="#8FE3CF">Борода, Іван</text></svg>'''
SCR_CLIENT = f'''<svg viewBox="0 0 320 200" role="img" aria-label="Екран клієнта: онлайн-запис"><rect x="16" y="16" width="288" height="24" rx="6" fill="#22211C"/><text x="28" y="33" {F} font-size="11" font-weight="700" fill="#E9FBF6">Барбершоп «Борода»: запис</text><g {F} font-size="11" text-anchor="middle"><rect x="28" y="56" width="58" height="30" rx="8" fill="#22211C"/><text x="57" y="75" fill="#D9D5CC">Пн 15</text><rect x="94" y="56" width="58" height="30" rx="8" fill="#2EC4A6"/><text x="123" y="75" fill="#0E2F28" font-weight="700">Вт 16</text><rect x="160" y="56" width="58" height="30" rx="8" fill="#22211C"/><text x="189" y="75" fill="#D9D5CC">Ср 17</text><rect x="226" y="56" width="66" height="30" rx="8" fill="#22211C"/><text x="259" y="75" fill="#D9D5CC">Чт 18</text><rect x="28" y="100" width="80" height="28" rx="8" fill="none" stroke="#3A3833"/><text x="68" y="118" fill="#D9D5CC">11:00</text><rect x="120" y="100" width="80" height="28" rx="8" fill="none" stroke="#2EC4A6" stroke-width="2"/><text x="160" y="118" fill="#8FE3CF">12:30</text><rect x="212" y="100" width="80" height="28" rx="8" fill="none" stroke="#3A3833"/><text x="252" y="118" fill="#D9D5CC">15:00</text></g><rect x="28" y="146" width="264" height="34" rx="10" fill="#2EC4A6"/><text x="160" y="168" text-anchor="middle" {F} font-size="12" font-weight="700" fill="#0E2F28">Записатися</text></svg>'''
PRODUCT = f'''<main class="cw-main tight">
  <section class="cw-sec" style="gap:36px">
    <div class="cw-slot-hero">
      <div>
        <h1 class="gt cw-h1 xl" style="font-size:clamp(48px,7vw,92px);line-height:1">«Слот»</h1>
        <p class="cw-lead">Сервіс онлайн-запису для барбершопів, салонів краси і приватних майстрів. Ти щойно прийшов у компанію першим продакт-менеджером.</p>
        <p class="note">«Слот» - вигаданий продукт і вигаданий сервіс. Компанія, команда, клієнти і всі цифри придумані для курсу, будь-які збіги випадкові. Але задачі в ньому такі, як у справжніх продуктових командах.</p>
      </div>
      <div class="cw-logo" role="img" aria-label="Логотип сервісу «Слот»">{LOGO}<b>слот</b><span>запис без дзвінків</span></div>
    </div>
    <dl class="cw-facts">
      <div><dt>На ринку</dt><dd>1,5 року</dd></div>
      <div><dt>Платних салонів</dt><dd>~400</dd></div>
      <div><dt>Модель</dt><dd class="txt">Щомісячна підписка для салону</dd></div>
      <div><dt>Ринок</dt><dd>Україна</dd></div>
    </dl>
  </section>

  <section class="cw-sec" style="gap:32px">
    <div class="cw-sec-head"><h2 class="gt cw-h2 s">Хто користується</h2><p class="cw-sub">У «Слота» три користувачі, і кожен бачить свою частину продукту.</p></div>
    <div class="cw-users">
      <figure>{SCR_OWNER}<figcaption><b>Власник салону</b><span>Або адміністратор. Налаштовує розклад, послуги і майстрів, платить за підписку.</span></figcaption></figure>
      <figure>{SCR_MASTER}<figcaption><b>Майстер</b><span>Бачить свої записи на день у мобільному застосунку.</span></figcaption></figure>
      <figure>{SCR_CLIENT}<figcaption><b>Клієнт салону</b><span>Записується онлайн через посилання або віджет, без дзвінків.</span></figcaption></figure>
    </div>
  </section>

  <section class="cw-sec" id="team" style="gap:32px">
    <div class="cw-sec-head"><h2 class="gt cw-h2 s">Команда</h2><p class="cw-sub">Десять колег та інвестор. Ці люди будуть з тобою весь курс: їхні цитати і деталі підкажуть, з ким і як говорити.</p></div>
    <nav class="cw-thumbs" aria-label="Люди «Слота»">{THUMBS}</nav>
    <div class="cw-team">{CARDS}</div>
  </section>

  <section class="cw-sec">
    <h2 class="gt cw-h2 s">Що болить зараз</h2>
    <ol class="cw-pains">
      <li><span>01</span><span>Багато салонів перестають платити в перші 2 місяці.</span></li>
      <li><span>02</span><span>Клієнти салонів записуються і не приходять.</span></li>
      <li><span>03</span><span>Продажі просять окремі фічі під кожного великого клієнта.</span></li>
    </ol>
    <p class="cw-muted" style="max-width:760px">Тут з'являтимуться дані для практики: таблиці з метриками, результати інтерв'ю, беклог і запити стейкхолдерів. Додаємо їх по мірі того, як вони знадобляться в уроках.</p>
  </section>
</main>'''

# ---------- зошит ----------
ZOSHYT = f'''<main class="cw-main tight" style="gap:48px">
  <section class="cw-head">
    <h1 class="gt cw-h1">Мій зошит</h1>
    <p class="cw-lead">Нотатки, виділення й відповіді на завдання з усіх уроків, по тижнях. До кінця курсу тут складеться твоє портфоліо.</p>
  </section>
  <div class="cw-nb">
    <nav aria-label="Тижні" id="nb-nav"></nav>
    <div class="cw-nbody" id="notebook"></div>
    <aside>
      <section class="cw-card" id="pf" aria-label="Твоє портфоліо"></section>
      <section class="cw-act" id="act" aria-label="Забрати зошит">
        <button type="button" class="cw-abtn y" id="btn-download">{icon('<path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/>', 24, "currentColor", 1.9)}<span><b>Завантажити зошит</b><small>Файл з усіма нотатками й відповідями. Зручно зберегти або показати на співбесіді.</small></span></button>
        <button type="button" class="cw-abtn" id="btn-copy">{icon('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>', 24, "currentColor", 1.9)}<span><b>Скопіювати як текст</b><small>Вставити в Notion, Google Docs чи листа одним рухом.</small></span></button>
        <p class="cw-msgline" id="nb-msg" role="status"></p>
      </section>
      <div class="cw-store" id="store"></div>
    </aside>
  </div>
  <section class="cw-manage" id="manage" aria-label="Керування зошитом">
    <h2>Керування зошитом</h2>
    <div>
      <div class="cw-mrow">
        <span><b>Відновити з файлу</b><small>Якщо проходив курс без акаунта на іншому пристрої і зберіг файл зошита.</small></span>
        <label class="cw-sbtn" for="file-restore">Обрати файл</label><input id="file-restore" type="file" accept="application/json,.json" hidden>
        <span class="cw-confirm" id="restore-confirm" hidden>Записи з файлу замінять поточні. Продовжити? <button class="cw-sbtn" id="restore-yes" type="button">Так, відновити</button><button class="cw-sbtn" id="restore-no" type="button">Скасувати</button></span>
        <span class="cw-msgline" id="restore-msg" role="status" style="flex-basis:100%"></span>
      </div>
      <div class="cw-mrow danger">
        <span><b>Очистити зошит</b><small>Видаляє всі нотатки й відповіді. Прогрес уроків залишиться. Перед цим попросимо підтвердити.</small></span>
        <button class="cw-sbtn red" id="clear-btn" type="button">Очистити</button>
        <span class="cw-confirm" id="clear-confirm" hidden>Видалити всі записи? Це не можна скасувати. <button class="cw-sbtn fill" id="clear-yes" type="button">Так, видалити</button><button class="cw-sbtn" id="clear-no" type="button">Скасувати</button></span>
      </div>
    </div>
  </section>
</main>'''

W = f'<script src="assets/wrap.js?v={V["wrap_js"]}"></script>'
OUT = {
    "index": page("index", "Продакт з нуля", HOME, W + "\n<script>CW.home();</script>"),
    "about": page("about", "Про курс · Продакт з нуля", ABOUT),
    "program": page("program", "Програма · Продакт з нуля", PROGRAM, W + "\n<script>CW.program();</script>"),
    "product": page("product", "Продукт «Слот» · Продакт з нуля", PRODUCT, body_cls="cw slot-bg"),
    "zoshyt": page("zoshyt", "Мій зошит · Продакт з нуля", ZOSHYT, f'<script src="assets/workbook.js?v={V["wb"]}"></script>\n' + W + "\n<script>CW.zoshyt();</script>"),
}
for k, html in OUT.items():
    (PM / f"{k}.html").write_text(html)
    print("ok", k, len(html))
