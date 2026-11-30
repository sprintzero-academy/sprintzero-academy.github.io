# Збірка курсу «SQL з нуля»

Папка не публікується (Jekyll пропускає теки з «_»).

- `gen_db.py` — генерує навчальну базу «Слота» → `sql/data/slot.db`, потім стиснути: `gzip -9 -n -c slot.db > slot.db.gz` і видалити `slot.db`. База детермінована (seed), узгоджена з фактами курсу PM: 400 активних салонів (180/170/50), тарифи 390/790/990/1990, Viber-нагадування знижують неявки малих салонів з ~11% до ~6%.
- `src/<id>.html` — джерела уроків. Перший рядок — JSON-мета (code, title, week, steps, quiz). `<sql>…</sql>` — блок коду з підсвіткою. Задача: `<div class="sql-box" data-task="id" [data-check="ordered"]>` з `<template class="sql-start|sql-sol|sql-hint">`.
- `python3 build.py [01-1 …]` — зібрати уроки в `sql/lessons/`.
- `python3 pages.py` — головна, програма, пісочниця.
- Відкрити урок у програмі: `status: "ready"` у `sql/assets/course.js`.
- Перевірка: кожне еталонне рішення має давати «Правильно» (smoke-тест у браузері), у задачах з `data-check="ordered"` сортування має бути однозначним (другий ключ — id).
- Блокнот (`sql/notebook.html`): пункти лежать у `sql/assets/notebook.js`. До кожного нового уроку додавай його команди/функції з `lesson: "<id>"` — пункт з'являється, коли урок відкрито (`status: "ready"`). Нотатки учня — ключ `sqlz-notes-v1`.
