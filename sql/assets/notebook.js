/* Блокнот курсу SQL: усе, що вивчено в уроках. lesson — урок, де тема з'являється вперше.
   Пункт показується, коли його урок відкритий у програмі (status "ready").
   Поля: t — назва, s — синтаксис, d — що робить, ex — приклад на базі «Слота», trap — пастка (необов'язково). */
window.SQL_NOTEBOOK = [
  { g: "Основа запиту", items: [
    { t: "SELECT … FROM", lesson: "01-1", s: "SELECT стовпці FROM таблиця", d: "Скелет кожного запиту: які стовпці показати і з якої таблиці.", ex: "SELECT name, city FROM salons;" },
    { t: "*", lesson: "01-1", s: "SELECT * FROM таблиця", d: "Усі стовпці таблиці. Зручно, щоб подивитися на дані, але в робочих запитах краще перелічувати стовпці.", ex: "SELECT * FROM services;" },
    { t: "LIMIT", lesson: "01-1", s: "… LIMIT n", d: "Залишає перші n рядків результату. Пишеться в самому кінці запиту.", ex: "SELECT * FROM salons LIMIT 10;", trap: "Без ORDER BY «перші» рядки випадкові. Для топ-N завжди сортуй." },
    { t: "AS", lesson: "01-1", s: "вираз AS назва", d: "Дає стовпцю результату назву. Назву з AS можна використати в ORDER BY і GROUP BY.", ex: "SELECT monthly_price * 12 AS year_price FROM salons;", trap: "У WHERE назву з AS не можна (у PostgreSQL і MySQL — помилка; SQLite пропускає)." },
    { t: "Арифметика", lesson: "01-1", s: "+  -  *  /  %", d: "Обчислення прямо в SELECT. % — залишок від ділення.", ex: "SELECT base_price * 2 AS price_x2 FROM services;", trap: "Ціле / ціле = ціле: 7 / 2 дає 3. Множ на 1.0 або 100.0." },
    { t: "DISTINCT", lesson: "01-1", s: "SELECT DISTINCT стовпці", d: "Прибирає повтори. З кількома стовпцями унікальною стає комбінація.", ex: "SELECT DISTINCT segment, plan FROM salons;" },
    { t: "Коментар", lesson: "01-1", s: "-- текст", d: "Усе після -- до кінця рядка база ігнорує. Пиши пояснення для себе і колег.", ex: "SELECT * FROM salons  -- подивитися на таблицю\nLIMIT 5;" },
    { t: "Порядок виконання", lesson: "02-2", s: "FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT", d: "Логічний порядок, у якому база обробляє частини запиту. Пояснює, чому агрегат не можна у WHERE, а назву з AS можна в ORDER BY.", ex: "-- пишемо SELECT першим, але виконується він п'ятим" }
  ]},
  { g: "Фільтри: WHERE", items: [
    { t: "WHERE", lesson: "01-2", s: "… WHERE умова", d: "Залишає рядки, для яких умова істинна. Стоїть після FROM.", ex: "SELECT name FROM salons WHERE city = 'Київ';" },
    { t: "Оператори порівняння", lesson: "01-2", s: "=  <> або !=  >  <  >=  <=", d: "Порівняння чисел, текстів і дат.", ex: "SELECT * FROM bookings WHERE price >= 2000;" },
    { t: "Лапки", lesson: "01-2", s: "'текст'", d: "Текст і дати — в одинарних лапках. Числа — без лапок. Подвійні лапки в SQL означають назву стовпця.", ex: "WHERE city = 'Одеса' AND price > 500", trap: "Текст порівнюється точно: 'київ' і 'Київ ' (з пробілом) не дорівнюють 'Київ'." },
    { t: "AND / OR / NOT", lesson: "01-2", s: "умова AND умова, умова OR умова, NOT умова", d: "AND — обидві умови, OR — хоча б одна, NOT — заперечення.", ex: "WHERE segment = 'small' AND (city = 'Київ' OR city = 'Львів')", trap: "AND виконується раніше за OR. Змішуєш їх — став дужки." },
    { t: "IN", lesson: "01-2", s: "стовпець IN (a, b, c)", d: "Значення є в списку. Коротший і безпечніший запис кількох OR.", ex: "WHERE city IN ('Київ', 'Львів', 'Одеса')" },
    { t: "BETWEEN", lesson: "01-2", s: "стовпець BETWEEN a AND b", d: "Від a до b включно з обома межами.", ex: "WHERE visit_date BETWEEN '2026-10-01' AND '2026-10-31'", trap: "Для дат з часом безпечніше >= '2026-10-01' AND < '2026-11-01', інакше загубиш останній день." },
    { t: "LIKE", lesson: "01-2", s: "стовпець LIKE 'шаблон'", d: "Пошук за шаблоном: % — будь-які символи, _ — рівно один символ.", ex: "WHERE name LIKE 'Barber%'", trap: "У SQLite LIKE ігнорує регістр тільки для латиниці: 'Київ' LIKE 'київ' — хиба. У PostgreSQL LIKE завжди чутливий до регістру, є ILIKE." },
    { t: "IS NULL / IS NOT NULL", lesson: "01-2", s: "стовпець IS NULL", d: "NULL — «значення немає». Перевіряється тільки так.", ex: "SELECT name FROM salons WHERE churn_date IS NULL;  -- активні", trap: "= NULL і <> NULL ніколи не спрацюють: порівняння з NULL дає NULL, і рядок відпадає." },
    { t: "Підзапит у IN", lesson: "02-4", s: "стовпець IN (SELECT …)", d: "Список для IN бере інший запит. Детально — в уроці 3.2.", ex: "WHERE salon_id IN (SELECT salon_id FROM salons WHERE segment = 'small')" }
  ]},
  { g: "Сортування", items: [
    { t: "ORDER BY", lesson: "01-2", s: "… ORDER BY стовпець [ASC | DESC]", d: "Сортує результат. ASC — за зростанням (за замовчуванням), DESC — за спаданням. Кілька стовпців — через кому.", ex: "ORDER BY price DESC, booking_id", trap: "Додавай другий стовпець (часто id), щоб при однакових значеннях порядок був стабільним." },
    { t: "Топ-N", lesson: "01-2", s: "ORDER BY … DESC LIMIT n", d: "Найбільші n рядків.", ex: "SELECT booking_id, price FROM bookings ORDER BY price DESC, booking_id LIMIT 10;" },
    { t: "NULL при сортуванні", lesson: "01-2", s: "NULLS FIRST / NULLS LAST", d: "У SQLite і MySQL NULL при ASC іде першим, у PostgreSQL і Oracle — останнім. У PostgreSQL можна задати явно.", ex: "ORDER BY churn_date NULLS LAST  -- PostgreSQL" }
  ]},
  { g: "Агрегати і групування", items: [
    { t: "COUNT(*)", lesson: "02-1", s: "COUNT(*)", d: "Кількість рядків.", ex: "SELECT COUNT(*) FROM salons WHERE churn_date IS NULL;" },
    { t: "COUNT(стовпець)", lesson: "02-1", s: "COUNT(стовпець)", d: "Кількість рядків, де значення не NULL.", ex: "SELECT COUNT(*), COUNT(birth_year) FROM clients;" },
    { t: "COUNT(DISTINCT …)", lesson: "02-1", s: "COUNT(DISTINCT стовпець)", d: "Кількість різних значень. Для «скільки людей», а не «скільки записів».", ex: "SELECT COUNT(DISTINCT client_id) FROM bookings;" },
    { t: "SUM / AVG", lesson: "02-1", s: "SUM(стовпець), AVG(стовпець)", d: "Сума і середнє.", ex: "SELECT SUM(price), AVG(price) FROM bookings WHERE status = 'visited';", trap: "Пропускають NULL. Поруч із середнім показуй, на скількох рядках воно пораховане." },
    { t: "MIN / MAX", lesson: "02-1", s: "MIN(стовпець), MAX(стовпець)", d: "Найменше і найбільше значення. Працюють і з датами.", ex: "SELECT MIN(signup_date), MAX(signup_date) FROM salons;" },
    { t: "ROUND", lesson: "02-1", s: "ROUND(число, знаків)", d: "Округлення. Без другого аргументу — до цілого.", ex: "SELECT ROUND(AVG(price), 1) FROM bookings;" },
    { t: "GROUP BY", lesson: "02-1", s: "… GROUP BY стовпці", d: "Рахує агрегати окремо для кожної групи однакових значень.", ex: "SELECT city, COUNT(*) FROM salons GROUP BY city;", trap: "У SELECT — тільки стовпці з GROUP BY і агрегати. Інакше PostgreSQL дає помилку, а SQLite мовчки показує випадкове значення." },
    { t: "HAVING", lesson: "02-2", s: "… GROUP BY … HAVING умова", d: "Фільтр по групах після групування. Тут можна агрегати.", ex: "SELECT city, COUNT(*) FROM salons GROUP BY city HAVING COUNT(*) >= 20;", trap: "Умови про окремі рядки пиши у WHERE — так швидше." }
  ]},
  { g: "Умови і частки", items: [
    { t: "CASE WHEN", lesson: "02-2", s: "CASE WHEN умова THEN значення … ELSE значення END", d: "«Якщо… то…» в запиті. Спрацьовує перша істинна умова. Без ELSE — NULL.", ex: "CASE WHEN base_price <= 500 THEN 'бюджет' WHEN base_price <= 1000 THEN 'середній' ELSE 'преміум' END", trap: "NULL обробляй першим WHEN, інакше він потрапить в ELSE." },
    { t: "Умовна агрегація", lesson: "02-2", s: "SUM(CASE WHEN умова THEN 1 ELSE 0 END)", d: "Рахує рядки, що відповідають умові. Кілька метрик в одному запиті.", ex: "SELECT COUNT(*), SUM(CASE WHEN status = 'no_show' THEN 1 ELSE 0 END) FROM bookings;" },
    { t: "Частка у %", lesson: "02-2", s: "ROUND(100.0 * SUM(CASE …) / COUNT(*), 1)", d: "Формула будь-якої частки: неявки, відтік, конверсія.", ex: "SELECT ROUND(100.0 * SUM(CASE WHEN status = 'no_show' THEN 1 ELSE 0 END) / COUNT(*), 1) FROM bookings;", trap: "Без 100.0 спрацює цілочисельне ділення і вийде 0." },
    { t: "FILTER (PostgreSQL)", lesson: "02-2", s: "COUNT(*) FILTER (WHERE умова)", d: "Те саме, що умовна агрегація, але читається легше. Є в PostgreSQL, немає в MySQL.", ex: "COUNT(*) FILTER (WHERE status = 'no_show')" }
  ]},
  { g: "Дати", items: [
    { t: "Дата як текст", lesson: "01-1", s: "'РРРР-ММ-ДД'", d: "У SQLite дати зберігаються текстом у форматі «рік-місяць-день». Так вони правильно порівнюються і сортуються.", ex: "WHERE signup_date >= '2026-01-01'", trap: "Місяць — посередині: '2026-12-01' — це 1 грудня, а не 1 січня." },
    { t: "strftime (SQLite)", lesson: "02-3", s: "strftime('%Y-%m', дата)", d: "Форматує дату. '%Y-%m' — місяць, '%Y' — рік, '%w' — день тижня (0 — неділя).", ex: "SELECT strftime('%Y-%m', visit_date) AS month, COUNT(*) FROM bookings GROUP BY month;" },
    { t: "date(…, 'start of month')", lesson: "02-3", s: "date(дата, 'start of month')", d: "Перше число місяця в SQLite.", ex: "SELECT date('2026-10-05', 'start of month');  -- 2026-10-01" },
    { t: "julianday — дні між датами", lesson: "02-3", s: "julianday(a) - julianday(b)", d: "julianday перетворює дату на номер дня; різниця номерів — кількість днів. У PostgreSQL дати віднімаються напряму, у BigQuery — DATE_DIFF(a, b, DAY).", ex: "SELECT ROUND(AVG(julianday(churn_date) - julianday(signup_date))) FROM salons WHERE churn_date IS NOT NULL;" },
    { t: "date(…, '-29 days') — зсув дати", lesson: "02-3", s: "date(дата, '-N days' | '+1 month' | '-1 year')", d: "Зсуває дату. Так рахують «останні 30 днів».", ex: "SELECT COUNT(*) FROM bookings WHERE visit_date >= date('2026-10-31', '-29 days');" },
    { t: "DATE_TRUNC (PostgreSQL, BigQuery)", lesson: "02-3", s: "DATE_TRUNC('month', дата) · DATE_TRUNC(дата, MONTH)", d: "Обрізає дату до місяця, тижня, року. Аналог strftime в інших базах. Перший варіант — PostgreSQL, другий — BigQuery.", ex: "SELECT DATE_TRUNC('month', visit_date), COUNT(*) FROM bookings GROUP BY 1;  -- PostgreSQL" }
  ]},
  { g: "Аналітичні прийоми", items: [
    { t: "Мінімальна вибірка", lesson: "02-2", s: "HAVING COUNT(*) >= n", d: "Відсікає групи з малою кількістю даних, щоб не робити висновків з випадковостей.", ex: "GROUP BY salon_id HAVING COUNT(*) >= 100" },
    { t: "Тест і контроль", lesson: "02-4", s: "CASE для групи + CASE для періоду + GROUP BY обидва", d: "Таблиця 2×2: тест/контроль × до/після. Головна таблиця будь-якого звіту про експеримент.", ex: "SELECT CASE WHEN salon_id % 2 = 0 THEN 'test' ELSE 'control' END AS grp,\n       CASE WHEN visit_date < '2026-07-01' THEN '1_before' ELSE '2_after' END AS period,\n       COUNT(*)\nFROM bookings GROUP BY grp, period;" },
    { t: "Різниця різниць", lesson: "02-4", s: "(тест після − тест до) − (контроль після − контроль до)", d: "Оцінка ефекту, яка враховує, що метрика могла змінитися й сама по собі. Для Viber: −4,9 − 0,3 = −5,2 п.п.", ex: "-- рахується з таблиці тест/контроль × до/після" }
  ]}
];
