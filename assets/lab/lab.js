/* Sprint Zero Lab: рушій практичних курсів (SQL, BI).
   Структура курсу — у window.LAB_COURSE (файл course.js курсу).
   Дані учня — у localStorage з префіксом курсу (sqlz-, biz-), boot.js/app.js синхронізують їх з акаунтом. */
const LAB = (() => {
  const C = window.LAB_COURSE;
  const P = C.key + "-";
  const K = { progress: P + "progress-v1", picks: P + "picks-v1", quiz: P + "quiz-v1", tasks: P + "tasks-v1", pos: (id) => P + "pos-" + id };
  const pad = (n) => String(n).padStart(2, "0");
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const jget = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const arrow = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const arrowL = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';

  /* ---------- структура і прогрес ---------- */
  const lessons = [];
  C.weeks.forEach((w) => w.lessons.forEach((l, i) => {
    l.id = `${pad(w.n)}-${i + 1}`; l.code = `${w.n}.${i + 1}`; l.week = w;
    l.minutes = l.minutes || (l.type === "practice" ? 60 : 40);
    l.status = l.status || "soon";
    lessons.push(l);
  }));
  const root = () => document.body.dataset.root || "";
  const href = (l) => `${root()}lessons/${l.id}.html`;
  const prog = () => { const s = jget(K.progress, null); return s && s.done ? s : { done: {}, checks: {} }; };
  const isDone = (id) => !!prog().done[id];
  const ready = (l) => l.status === "ready";

  function renderSummary(el) {
    if (!el) return;
    const avail = lessons.filter(ready), d = avail.filter((l) => isDone(l.id)).length;
    const nx = avail.find((l) => !isDone(l.id));
    el.innerHTML = `<span class="label">Твій прогрес</span><span class="big">${d} / ${lessons.length}</span>
      <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${lessons.length}" aria-valuenow="${d}"><span style="width:${(d / lessons.length) * 100}%"></span></div>
      <p>${nx ? `Далі: <a href="${href(nx)}">${nx.code} ${esc(nx.title)}</a>` : avail.length < lessons.length ? "Усі відкриті уроки пройдено. Нові з'являться незабаром." : "Курс пройдено повністю."}</p>`;
  }

  function renderProgram(el) {
    if (!el) return;
    el.innerHTML = C.weeks.map((w) => {
      const all = w.lessons.every((l) => isDone(l.id));
      return `<article class="week" id="week-${w.n}">
        <div class="week-num ${all ? "complete" : ""}">${pad(w.n)}</div>
        <div class="week-body">
          <div><span class="label">Тиждень ${w.n}</span><h2>${esc(w.title)}</h2></div>
          <p class="goal">${esc(w.goal)}</p>
          <ul class="lessons">${w.lessons.map((l) => {
            const inner = `<span class="check ${isDone(l.id) ? "on" : ""}" aria-label="${isDone(l.id) ? "Пройдено" : "Не пройдено"}"></span>
              <span class="code">${l.code}</span>
              <span class="t"><span>${esc(l.title)}</span><small>${esc(l.desc)}</small></span>
              <span class="meta">${l.type === "practice" ? '<span class="tag practice">практика</span>' : '<span class="tag">теорія + задачі</span>'}<span class="tag">${l.minutes} хв</span>${ready(l) ? "" : '<span class="tag draft">скоро</span>'}</span>`;
            return `<li class="lesson-row${ready(l) ? "" : " lab-soon"}">${ready(l) ? `<a href="${href(l)}">${inner}</a>` : `<div>${inner}</div>`}</li>`;
          }).join("")}</ul>
          <p class="artifact-line">Результат тижня: <b>${esc(w.artifact)}</b></p>
        </div></article>`;
    }).join("");
    if (window.SZResume) SZResume.decorateProgram(el, C.key, lessons, isDone, ready, "lessons/");
  }

  function initReset(btn, box) {
    if (!btn || !box) return;
    btn.addEventListener("click", () => { box.hidden = false; btn.hidden = true; });
    box.querySelector("[data-yes]").addEventListener("click", () => { jset(K.progress, { done: {}, checks: {} }); location.reload(); });
    box.querySelector("[data-no]").addEventListener("click", () => { box.hidden = true; btn.hidden = false; });
  }

  function initDone() {
    const id = document.body.dataset.lesson;
    const idx = lessons.findIndex((l) => l.id === id);
    const btn = document.getElementById("done-btn");
    if (btn) {
      const paint = () => { const d = isDone(id); btn.textContent = d ? "Урок пройдено ✓" : "Позначити як пройдений"; btn.classList.toggle("is-done", d); btn.setAttribute("aria-pressed", d); };
      btn.addEventListener("click", () => { const s = prog(); if (s.done[id]) delete s.done[id]; else s.done[id] = new Date().toISOString().slice(0, 10); jset(K.progress, s); paint(); });
      paint();
    }
    const pager = document.getElementById("pager");
    if (pager && idx >= 0) {
      const prev = lessons[idx - 1], next = lessons[idx + 1];
      pager.innerHTML = (prev ? `<a class="prev" href="${prev.id}.html"><span class="label">← Попередній</span><span>${prev.code} ${esc(prev.title)}</span></a>` : "") +
        (next && ready(next) ? `<a class="next" href="${next.id}.html"><span class="label">Наступний →</span><span>${next.code} ${esc(next.title)}</span></a>`
          : `<a class="next" href="../program.html"><span class="label">${next ? "Наступний урок скоро" : "Кінець курсу"}</span><span>До програми</span></a>`);
    }
  }

  /* ---------- кроковий урок ---------- */
  const Stepper = (() => {
    let screens = [], steps = [], idx = 0, lessonId = "";
    const stepOf = (s) => +s.dataset.step || 0;
    const nameOf = (s) => s.dataset.name || (s.querySelector("h2, h1") || {}).textContent || "";
    const inStep = (k) => screens.filter((s) => stepOf(s) === k);
    function renderTop() {
      const cur = screens[idx], k = stepOf(cur);
      const box = document.getElementById("ls-steps");
      box.style.gridTemplateColumns = `repeat(${steps.length}, minmax(0, 1fr))`;
      box.innerHTML = steps.map((name, i) => {
        const n = i + 1, list = inStep(n), pos = list.indexOf(cur);
        const pct = k > n ? 100 : k === n ? ((pos + 1) / list.length) * 100 : 0;
        return `<button type="button" class="st ${k > n ? "done" : k === n ? "on" : ""}" data-jump="${n}"><span class="track"><span class="fill" style="width:${pct}%"></span></span><span class="nm">${n} · ${name}${k > n ? " ✓" : ""}</span></button>`;
      }).join("");
      const cnt = document.getElementById("ls-count");
      if (k === 0) cnt.textContent = "Старт уроку";
      else { const list = inStep(k); cnt.textContent = `Крок ${k} · екран ${list.indexOf(cur) + 1} з ${list.length}`; }
    }
    function renderFoot() {
      const foot = document.getElementById("ls-foot");
      const cur = screens[idx], k = stepOf(cur), next = screens[idx + 1], prev = screens[idx - 1];
      const list = k ? inStep(k) : [];
      const dots = list.map((s) => `<span class="dot ${s === cur ? "on" : list.indexOf(s) < list.indexOf(cur) ? "past" : ""}"></span>`).join("");
      let nextLabel = "";
      if (next) nextLabel = stepOf(next) !== k ? `Крок ${stepOf(next)}: ${steps[stepOf(next) - 1]}` : `Далі: ${nameOf(next)}`;
      foot.hidden = !!cur.dataset.nofoot;
      foot.innerHTML = `<div class="in">${prev ? `<button type="button" class="btn ghost" data-prev>${arrowL}<span>Назад</span></button>` : "<span></span>"}
        <div class="dots" aria-hidden="true">${dots}</div>
        ${next ? `<button type="button" class="btn" data-next><span>${esc(nextLabel)}</span>${arrow}</button>` : "<span></span>"}</div>`;
    }
    function show(i, opts = {}) {
      idx = Math.max(0, Math.min(screens.length - 1, i));
      screens.forEach((s, j) => { s.hidden = j !== idx; });
      renderTop(); renderFoot();
      try { localStorage.setItem(K.pos(lessonId), screens[idx].id); } catch (e) {}
      if (window.SZResume) SZResume.mark(C.key, lessonId, screens[idx]);
      try { history.replaceState(null, "", "#" + screens[idx].id); } catch (e) {}
      if (!opts.keepScroll) window.scrollTo({ top: 0 });
      screens[idx].dispatchEvent(new Event("lab:show"));
      window.dispatchEvent(new Event("resize"));
    }
    const showId = (id) => { const j = screens.findIndex((s) => s.id === id); if (j >= 0) show(j); };
    function init() {
      const article = document.querySelector(".lesson-body");
      if (!article) return;
      lessonId = document.body.dataset.lesson;
      steps = (article.dataset.steps || "Розбираємось|Практикуємось|Перевіряємо").split("|");
      screens = [...article.querySelectorAll(":scope > section.screen")];
      document.addEventListener("click", (e) => {
        if (e.target.closest("[data-next]")) return show(idx + 1);
        if (e.target.closest("[data-prev]")) return show(idx - 1);
        const j = e.target.closest("[data-jump]");
        if (j) { const s = screens.find((x) => stepOf(x) === +j.dataset.jump); if (s) show(screens.indexOf(s)); return; }
        const g = e.target.closest("[data-goto]");
        if (g) { e.preventDefault(); showId(g.dataset.goto); }
      });
      document.addEventListener("keydown", (e) => {
        if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
        if (e.target.closest("input, textarea, select, [contenteditable]")) return;
        if (e.key === "ArrowRight" && idx < screens.length - 1) show(idx + 1);
        if (e.key === "ArrowLeft" && idx > 0) show(idx - 1);
      });
      window.addEventListener("hashchange", () => { const id = location.hash.slice(1); if (id && screens[idx].id !== id) showId(id); });
      const want = location.hash.slice(1) || localStorage.getItem(K.pos(lessonId));
      const j = screens.findIndex((s) => s.id === want);
      show(j >= 0 ? j : 0);
      /* браузер сам прокручує до елемента з #id — повертаємо екран на початок, щоб заголовок не ховався під шапкою */
      try { history.scrollRestoration = "manual"; } catch (e) {}
      requestAnimationFrame(() => window.scrollTo(0, 0));
      window.addEventListener("load", () => window.scrollTo(0, 0), { once: true });
    }
    return { init, show, showId };
  })();

  /* ---------- «Перевір себе», вкладки ---------- */
  function initPicks(rootEl) {
    const lid = document.body.dataset.lesson;
    const saved = jget(K.picks, {});
    rootEl.querySelectorAll(".pick").forEach((p, n) => {
      const key = `${lid}:${p.id || n}`, out = p.querySelector(".pick-out"), opts = [...p.querySelectorAll(".pick-opt")];
      const choose = (b, persist) => {
        opts.forEach((o) => { o.classList.remove("chosen", "ok", "no"); o.setAttribute("aria-pressed", "false"); });
        b.classList.add("chosen", b.dataset.ok ? "ok" : "no"); b.setAttribute("aria-pressed", "true");
        if (!b.dataset.ok) opts.filter((o) => o.dataset.ok).forEach((o) => o.classList.add("ok"));
        if (out) { out.hidden = false; out.className = "pick-out " + (b.dataset.ok ? "ok" : "no"); out.innerHTML = `<b>${b.dataset.ok ? (p.dataset.yes || "Так.") : (p.dataset.nope || "Не зовсім.")}</b> ${b.dataset.say || ""}`; }
        if (persist) { const s = jget(K.picks, {}); s[key] = opts.indexOf(b); jset(K.picks, s); }
      };
      opts.forEach((b) => b.addEventListener("click", () => choose(b, true)));
      if (saved[key] != null && opts[saved[key]]) choose(opts[saved[key]], false);
    });
  }
  function initTabs(rootEl) {
    rootEl.querySelectorAll(".tabs").forEach((t) => {
      const btns = [...t.querySelectorAll("[data-tab]")], panels = [...t.querySelectorAll("[data-panel]")];
      const sel = (v) => { btns.forEach((b) => { const on = b.dataset.tab === v; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); }); panels.forEach((p) => { p.hidden = p.dataset.panel !== v; }); };
      btns.forEach((b) => b.addEventListener("click", () => sel(b.dataset.tab)));
      if (btns[0]) sel((btns.find((b) => b.classList.contains("on")) || btns[0]).dataset.tab);
    });
  }

  /* ---------- тест ---------- */
  function initQuiz(el, qs) {
    if (!el) return;
    const lid = document.body.dataset.lesson;
    let answers = (jget(K.quiz, {})[lid] || []).slice();
    const order = qs.map((q, i) => {
      let h = 2166136261;
      for (const ch of lid + ":" + i + ":" + q.q) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
      const ix = q.options.map((_, j) => j);
      for (let j = ix.length - 1; j > 0; j--) { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; const k = h % (j + 1); [ix[j], ix[k]] = [ix[k], ix[j]]; }
      return ix;
    });
    const save = () => { const s = jget(K.quiz, {}); s[lid] = answers; jset(K.quiz, s); };
    function render() {
      const done = answers.filter((a) => a != null).length, right = qs.filter((q, i) => answers[i] === q.correct).length;
      el.innerHTML = qs.map((q, i) => {
        const a = answers[i], answered = a != null;
        return `<fieldset class="qz-q${answered ? " answered" : ""}"><legend><span class="label">Питання ${i + 1} з ${qs.length}</span><span class="qz-text">${q.q}</span></legend>
          <div class="qz-opts">${order[i].map((j) => { const cls = !answered ? "" : j === q.correct ? " correct" : j === a ? " wrong" : " dim"; return `<button type="button" class="qz-opt${cls}" data-q="${i}" data-o="${j}" ${answered ? "disabled" : ""}>${q.options[j]}</button>`; }).join("")}</div>
          ${answered ? `<div class="qz-explain ${a === q.correct ? "ok" : "no"}"><b>${a === q.correct ? "Правильно." : "Не зовсім."}</b> ${q.explain}</div>` : ""}</fieldset>`;
      }).join("") + `<div class="qz-total">${done === qs.length
        ? `<div class="mx-score"><b>${right} з ${qs.length}</b><span>${right === qs.length ? "Чудово, тему засвоєно." : right >= qs.length - 1 ? "Добре. Переглянь пояснення до помилки." : "Варто повернутися до теорії і пройти тест ще раз."}</span></div><button type="button" class="btn ghost" data-reset>Пройти ще раз</button>`
        : `<span class="saved-note">Відповідей: ${done} з ${qs.length}</span>`}</div>`;
    }
    el.addEventListener("click", (e) => {
      const b = e.target.closest(".qz-opt");
      if (b && !b.disabled) { answers[+b.dataset.q] = +b.dataset.o; save(); render(); const ex = el.querySelectorAll(".qz-q")[+b.dataset.q].querySelector(".qz-explain"); if (ex) ex.scrollIntoView({ behavior: "smooth", block: "nearest" }); }
      if (e.target.closest("[data-reset]")) { answers = []; save(); render(); el.scrollIntoView({ behavior: "smooth", block: "start" }); }
    });
    render();
  }

  /* ---------- SQL-пісочниця ---------- */
  const SQLLab = (() => {
    let dbPromise = null, SQL = null;
    const base = "/assets/lab/vendor/";
    function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
    function db() {
      if (dbPromise) return dbPromise;
      dbPromise = (window.initSqlJs ? Promise.resolve() : loadScript(base + "sql-wasm.js"))
        .then(() => window.initSqlJs({ locateFile: (f) => base + f }))
        .then((S) => { SQL = S; return fetch(C.dbUrl); })
        .then((r) => { if (!r.ok) throw new Error("db " + r.status); return r.arrayBuffer(); })
        .then((buf) => {
          const u = new Uint8Array(buf);
          /* GitHub Pages віддає .gz як є, а деякі сервери вже розпаковують: перевіряємо сигнатуру gzip */
          if (u[0] === 0x1f && u[1] === 0x8b) return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
          return buf;
        })
        .then((buf) => new SQL.Database(new Uint8Array(buf)));
      dbPromise.catch(() => { dbPromise = null; });
      return dbPromise;
    }
    const READ_ONLY = /^\s*(--[^\n]*\n\s*|\/\*[\s\S]*?\*\/\s*)*(select|with|explain|pragma\s+table_info)\b/i;
    function run(d, sql) {
      const t0 = performance.now();
      /* по одному оператору: так маємо назви стовпців навіть для порожнього результату */
      let columns = [], values = [], n = 0;
      for (const st of d.iterateStatements(sql)) {
        try { columns = st.getColumnNames(); values = []; while (st.step()) values.push(st.get()); n++; } finally { st.free(); }
      }
      return { columns, values, ms: Math.round(performance.now() - t0), statements: n };
    }
    function fmt(v) {
      if (v === null) return '<span class="sql-null">NULL</span>';
      if (typeof v === "number" && !Number.isInteger(v)) return esc(+v.toFixed(4));
      return esc(v);
    }
    function table(r, max = 100) {
      if (!r.columns.length) return '<p class="sql-meta">Запит виконано, але він нічого не повернув.</p>';
      const rows = r.values.slice(0, max);
      /* числовий стовпець (усі значення — числа або NULL): і заголовок, і значення праворуч */
      const numCol = r.columns.map((_, k) => rows.length > 0 && rows.every((row) => row[k] === null || typeof row[k] === "number") && rows.some((row) => row[k] !== null));
      return `<div class="sql-tablewrap"><table class="sql-table"><thead><tr>${r.columns.map((c, k) => `<th class="${numCol[k] ? "num" : ""}" title="${esc(c)}">${esc(c)}</th>`).join("")}</tr></thead>
        <tbody>${rows.map((row) => `<tr>${row.map((v, k) => `<td class="${numCol[k] ? "num" : ""}">${fmt(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
        <p class="sql-meta">${r.values.length} ${plural(r.values.length, "рядок", "рядки", "рядків")}${r.values.length > max ? ` · показано перші ${max}` : ""} · ${r.ms} мс</p>`;
    }
    function plural(n, a, b, c) { const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? b : c; }
    const norm = (v) => v === null ? "∅" : typeof v === "number" ? String(Math.round(v * 100) / 100) : String(v);
    /* ---------- перевірка і людське пояснення помилки ---------- */
    const MONTHS = ["січня", "лютого", "березня", "квітня", "травня", "червня", "липня", "серпня", "вересня", "жовтня", "листопада", "грудня"];
    const PEOPLE = { "Андрій": "m", "Олена": "f", "Віктор": "m", "Олег": "m", "Сергій": "m", "Марта": "f", "Ірина": "f" };
    const humanDate = (v) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v); return m ? `${+m[3]} ${MONTHS[+m[2] - 1]} ${m[1]}` : null; };
    const strip = (sql) => sql.replace(/--[^\n]*/g, " ").replace(/\/\*[\s\S]*?\*\//g, " ");
    /* літерали в умовах: рядки в лапках (крім форматів дат) і числа після операторів, BETWEEN, AND, LIMIT */
    function literals(sql) {
      const q = strip(sql), out = [];
      q.replace(/(>=|<=|<>|!=|=|>|<|\bBETWEEN\b|\bAND\b|\bIN\s*\(|,|\bLIKE\b)?\s*'([^']*)'/gi, (all, op, v) => { if (!/%[YmdwHMS]/.test(v)) out.push({ kind: /^\d{4}-\d{2}-\d{2}$/.test(v) ? "date" : /%|_/.test(v) && /like/i.test(op || "") ? "like" : "str", v, op: (op || "").trim().toUpperCase() }); return all; });
      q.replace(/'[^']*'/g, "''").replace(/(>=|<=|<>|!=|=|>|<|\bBETWEEN\b|\bAND\b|\bLIMIT\b)\s*(-?\d+(?:\.\d+)?)\b/gi, (all, op, v) => { out.push({ kind: /limit/i.test(op) ? "limit" : "num", v, op: op.toUpperCase() }); return all; });
      return out;
    }
    function dateWord(l) { return /^(>=|>)$/.test(l.op) || l.op === "BETWEEN" ? "з " : /^(<=|<)$/.test(l.op) ? "до " : l.op === "AND" ? "по " : ""; }
    function who(box) {
      const t = (box.querySelector(".label") || {}).textContent || "";
      const n = Object.keys(PEOPLE).find((x) => t.indexOf(x) >= 0);
      let name = n;
      if (!name) {
        /* хто питав: остання репліка в чаті над задачею */
        let el = box.previousElementSibling;
        while (el && !name) {
          const whos = el.querySelectorAll ? el.querySelectorAll(".who") : [];
          for (let k = whos.length - 1; k >= 0 && !name; k--) name = Object.keys(PEOPLE).find((x) => whos[k].textContent.indexOf(x) === 0);
          if (el.classList && el.classList.contains("sql-box")) break;
          el = el.previousElementSibling;
        }
      }
      return name ? { name, asked: PEOPLE[name] === "f" ? "просила" : "просив" } : null;
    }
    function words(sql) { return new Set((strip(sql).replace(/'[^']*'/g, " ").match(/[A-Za-z_][A-Za-z0-9_]*/g) || []).map((w) => w.toLowerCase())); }
    function diagnose(got, exp, ordered, stuSql, solSql, box) {
      const p = who(box), ask = p ? p.asked : "просили";
      const say = (person, tech) => ({ ok: false, person: p ? person : null, tech });
      if (!got.columns.length) return say("Тут порожньо.", "Запит не повернув таблицю. Перевір, що це SELECT.");
      /* 1. стовпці */
      if (got.columns.length !== exp.columns.length) {
        const g = got.columns.map((c) => c.toLowerCase()), e = exp.columns.map((c) => c.toLowerCase());
        const simple = (c) => /^[a-z_][a-z0-9_]*$/i.test(c);
        const miss = exp.columns.filter((c, k) => simple(c) && g.indexOf(e[k]) < 0), extra = got.columns.filter((c, k) => simple(c) && e.indexOf(g[k]) < 0);
        if (miss.length && got.columns.length < exp.columns.length) return say(`Дякую! Але мені ще потрібн${miss.length > 1 ? "і" : "о"} ${miss.join(", ")}.`, `Не вистачає ${plural(miss.length, "стовпця", "стовпців", "стовпців")}: ${miss.join(", ")}.`);
        if (extra.length && got.columns.length > exp.columns.length) return say(`Дякую! Але ${extra.join(", ")} тут зайве, це мене плутає.`, `Зайв${extra.length > 1 ? "і стовпці" : "ий стовпець"}: ${extra.join(", ")}. Залиш тільки те, що в умові.`);
        return say("Тут не ті стовпці, що я чекаю.", `У відповіді ${got.columns.length} ${plural(got.columns.length, "стовпець", "стовпці", "стовпців")}, а має бути ${exp.columns.length}.`);
      }
      const a = got.values.map((r) => r.map(norm).join("\u0001")), b = exp.values.map((r) => r.map(norm).join("\u0001"));
      const sameSet = a.length === b.length && a.slice().sort().every((x, k) => x === b.slice().sort()[k]);
      /* 2. порядок */
      if (sameSet && ordered) {
        const sd = /\bDESC\b/i.test(solSql), gd = /\bDESC\b/i.test(stuSql);
        if (sd && !gd) return say(`Дякую! Але я ${ask} від найбільшого до меншого, а тут навпаки.`, "Дані правильні, але сортування в інший бік. Додай DESC після стовпця в ORDER BY.");
        if (!sd && gd) return say(`Дякую! Але я ${ask} за зростанням, а тут навпаки.`, "Дані правильні, але сортування в інший бік: тут DESC не потрібен.");
        if (!/\bORDER\s+BY\b/i.test(stuSql)) return say("Дані ті, але в довільному порядку.", "Додай ORDER BY, як в умові.");
        return say("Дані ті, але порядок трохи інший.", "Перевір ORDER BY: чи всі ключі сортування з умови на місці, включно з другим (при однакових значеннях).");
      }
      /* 2б. напрям сортування для топ-N */
      if ((ordered || /\bLIMIT\b/i.test(solSql)) && /\bORDER\s+BY\b/i.test(stuSql)) {
        const sd = /\bDESC\b/i.test(solSql), gd = /\bDESC\b/i.test(stuSql);
        if (sd && !gd) return say(`Дякую! Але я ${ask} від найбільшого до меншого, а тут навпаки.`, "Сортування в інший бік: додай DESC після стовпця в ORDER BY.");
        if (!sd && gd) return say(`Дякую! Але я ${ask} за зростанням, а тут навпаки.`, "Сортування в інший бік: тут DESC не потрібен.");
      }
      /* 2в. AND і OR без дужок */
      if (/\bOR\b/i.test(stuSql) && /\bAND\b/i.test(stuSql) && !/\(\s*[a-z_]+\s*(=|<>|!=|>|<)[^()]*\bOR\b/i.test(stuSql) && got.values.length !== exp.values.length)
        return say(`Дякую! Але тут є зайві рядки, яких я не ${ask}.`, "AND виконується раніше за OR, тому умова читається не так, як ти задумав. Візьми частину з OR у дужки або заміни її на IN (…).");
      /* 3. значення в умовах: дата, текст, число, LIMIT */
      const L1 = literals(stuSql), L2 = literals(solSql);
      const has = (L, l) => L.some((x) => x.kind === l.kind && x.v === l.v);
      const missL = L2.filter((l) => !has(L1, l)), extraL = L1.filter((l) => !has(L2, l));
      for (const kind of ["date", "str", "like", "num", "limit"]) {
        const m = missL.find((l) => l.kind === kind), x = extraL.find((l) => l.kind === kind);
        if (kind === "date" && m && x) return say(`Дякую! Але тут дані ${dateWord(x)}${humanDate(x.v)}, а я ${ask} ${dateWord(m)}${humanDate(m.v)}.`, `У запиті дата '${x.v}', а потрібна '${m.v}'. Формат «рік-місяць-день»: перевір, чи не переплутані місяць і день.`);
        if (kind === "str" && m && x) return say(`Дякую! Але я ${ask} «${m.v}», а тут «${x.v}».`, `Значення в лапках має збігатися з тим, як воно записане в базі, буква в букву: '${m.v}' замість '${x.v}'.`);
        if (kind === "like" && (m || x)) return say("Тут знайшлося не все, що я шукаю.", "Перевір шаблон LIKE: регістр першої літери (для кирилиці він важливий) і знаки %.");
        if (kind === "num" && m && x) return say(`Дякую! Але в мене в умові ${m.v}, а тут ${x.v}.`, `Перевір число в умові: у запиті ${x.v}, а в задачі ${m.v}. І чи правильний оператор (>, >=, <, <=).`);
        if (kind === "limit" && m && !x) return say(`Дякую, але мені потрібен тільки топ-${m.v}.`, `Додай LIMIT ${m.v} в кінці запиту.`);
        if (kind === "limit" && m && x) return say(`Дякую, але я ${ask} ${m.v}, а тут ${x.v}.`, `LIMIT має бути ${m.v}.`);
        if (kind === "limit" && !m && x) return say("Тут обрізано список, а мені потрібні всі.", `LIMIT ${x.v} тут не потрібен.`);
        if ((kind === "date" || kind === "str") && m && !x) return say(`Дякую! Але тут не враховано «${humanDate(m.v) || m.v}».`, `У задачі є умова зі значенням '${m.v}', а в запиті її немає.`);
        if ((kind === "date" || kind === "str") && !m && x) return say(`Дякую! Але звідки тут «${humanDate(x.v) || x.v}»? Я такого не ${ask}.`, `У запиті є умова зі значенням '${x.v}', якої немає в задачі.`);
      }
      /* 4. забута умова: стовпець з еталону, якого немає в запиті */
      const W1 = words(stuSql), W2 = words(solSql);
      const cols = []; Object.keys(C.schema || {}).forEach((t) => Object.keys(C.schema[t]).forEach((c) => { if (c !== "_" && cols.indexOf(c) < 0) cols.push(c); }));
      const lost = cols.filter((c) => W2.has(c) && !W1.has(c));
      if (/\bIS\s+NULL\b/i.test(solSql) !== /\bIS\s+NULL\b/i.test(stuSql) || /\bIS\s+NOT\s+NULL\b/i.test(solSql) !== /\bIS\s+NOT\s+NULL\b/i.test(stuSql)) {
        if (/churn_date/i.test(solSql)) return say(`Дякую! Але тут ${/IS\s+NOT\s+NULL/i.test(solSql) ? "і ті, хто досі з нами, а я " + ask + " тих, хто пішов" : "і салони, що вже пішли, а я " + ask + " тільки тих, хто з нами"}.`, `Перевір умову на churn_date: ${/IS\s+NOT\s+NULL/i.test(solSql) ? "churn_date IS NOT NULL" : "churn_date IS NULL"}.`);
        return say("Тут не враховано пропущені значення.", "Перевір умову з IS NULL / IS NOT NULL.");
      }
      if (lost.length && got.values.length !== exp.values.length) return say(`Дякую! Але тут ${got.values.length > exp.values.length ? "забагато" : "не всі"} рядки: здається, не враховано ${lost[0]}.`, `В умові задачі є вимога до стовпця ${lost[0]}${C.schema ? "" : ""}, а в запиті цього стовпця немає.`);
      /* 5. частки й округлення */
      if (/100\.0|1\.0/.test(solSql) && !/\d\.\d/.test(stuSql) && got.values.some((r) => r.some((v) => v === 0)) ) return say("Дякую, але тут якісь нулі, так не буває.", "Схоже на цілочисельне ділення: ціле / ціле = ціле. Помнож на 100.0 (або 1.0).");
      if (/\bROUND\s*\(/i.test(solSql) && !/\bROUND\s*\(/i.test(stuSql)) return say("Дякую! Округли, будь ласка, так читати легше.", "Додай ROUND(…, n) — скільки знаків після коми, сказано в умові.");
      if (got.values.length === 0) return say("Тут порожньо, а я точно знаю, що такі є.", "Запит нічого не знайшов. Перевір значення в умовах WHERE: як вони записані в базі (DISTINCT допоможе).");
      if (got.values.length !== exp.values.length) return say(got.values.length > exp.values.length ? "Дякую, але тут забагато рядків." : "Дякую, але тут не всі.", `Рядків: ${got.values.length}, а очікувалось ${exp.values.length}. Перевір умови WHERE${exp.values.length < got.values.length ? " і LIMIT" : ""}.`);
      return say("Дякую, але цифри не сходяться з тим, що я бачу.", "Кількість рядків і стовпців збігається, а значення ні. Перевір, які стовпці в SELECT, порядок стовпців і формули.");
    }
    function compare(got, exp, ordered, stuSql, solSql, box) {
      if (got.columns.length && got.columns.length === exp.columns.length) {
        const a = got.values.map((r) => r.map(norm).join("\u0001")), b = exp.values.map((r) => r.map(norm).join("\u0001"));
        if (a.length === b.length) {
          if (ordered ? a.every((x, k) => x === b[k]) : a.slice().sort().every((x, k) => x === b.slice().sort()[k])) return { ok: true };
        }
      }
      return diagnose(got, exp, ordered, stuSql || "", solSql || "", box || document.body);
    }
    function autosize(ta) { ta.style.height = "auto"; ta.style.height = Math.max(ta.scrollHeight + 2, 72) + "px"; }

    function mount(box) {
      const lid = document.body.dataset.lesson;
      const id = box.dataset.task || null, key = id ? `${lid}:${id}` : null;
      const tplSol = box.querySelector("template.sql-sol"), tplHint = box.querySelector("template.sql-hint");
      const start = (box.querySelector("template.sql-start") || {}).innerHTML;
      const sol = tplSol ? tplSol.innerHTML.trim().replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&amp;/g, "&") : null;
      const state = key ? (jget(K.tasks, {})[key] || {}) : {};
      const ui = document.createElement("div");
      ui.className = "sql-ui";
      ui.innerHTML = `<div class="sql-ed"><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="SQL-запит"></textarea>
        <div class="sql-bar"><button type="button" class="btn sm" data-run>▶ Запустити <kbd>Ctrl+Enter</kbd></button>
        ${tplHint ? '<button type="button" class="btn ghost sm" data-hint>Підказка</button>' : ""}
        ${sol ? '<button type="button" class="btn ghost sm" data-sol hidden>Показати рішення</button>' : ""}
        <button type="button" class="btn ghost sm" data-reset title="Повернути початковий текст">↺</button>
        <span class="sql-state" data-state></span></div></div>
        <div class="sql-hint-box" data-hintbox hidden></div><div class="sql-out" data-out aria-live="polite"></div><div class="sql-solbox" data-solbox hidden></div>`;
      box.appendChild(ui);
      const ta = ui.querySelector("textarea"), out = ui.querySelector("[data-out]"), st = ui.querySelector("[data-state]");
      const initial = (start || "").replace(/^\n+|\s+$/g, "").replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&amp;/g, "&");
      ta.value = state.sql != null ? state.sql : initial;
      autosize(ta);
      let attempts = state.n || 0;
      const paintState = (ok) => {
        box.classList.toggle("solved", !!ok);
        st.innerHTML = ok ? '<span class="ok">✓ Розв\'язано</span>' : "";
        const sb = ui.querySelector("[data-sol]"); if (sb) sb.hidden = !(ok || attempts >= 1);
      };
      paintState(state.ok);
      const save = (patch) => { if (!key) return; const s = jget(K.tasks, {}); s[key] = Object.assign({}, s[key], patch); jset(K.tasks, s); };
      let tmr; ta.addEventListener("input", () => { autosize(ta); clearTimeout(tmr); tmr = setTimeout(() => save({ sql: ta.value }), 600); });
      ta.addEventListener("keydown", (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); go(); }
        if (e.key === "Tab" && !e.shiftKey) { e.preventDefault(); const s = ta.selectionStart; ta.setRangeText("  ", s, ta.selectionEnd, "end"); }
      });
      function go() {
        const sql = ta.value.trim();
        if (!sql) { out.innerHTML = '<p class="sql-err">Напиши запит у полі вище.</p>'; return; }
        if (!READ_ONLY.test(sql)) { out.innerHTML = '<p class="sql-err">У цьому курсі ми тільки читаємо дані: запит має починатися з <code>SELECT</code> або <code>WITH</code>.</p>'; return; }
        out.innerHTML = '<p class="sql-meta">Завантажую базу «Слота»…</p>';
        db().then((d) => {
          let r;
          try { r = run(d, sql); } catch (err) { out.innerHTML = `<p class="sql-err"><b>Помилка:</b> ${esc(explainErr(err.message))}</p>`; attempts++; save({ sql: ta.value, n: attempts }); paintState(state.ok); return; }
          let verdict = "";
          if (sol) {
            attempts++;
            const c = compare(r, run(d, sol), box.dataset.check === "ordered", sql, sol, box);
            const p = who(box);
            if (c.ok) { state.ok = true; verdict = `<div class="sql-verdict ok"><b>Правильно!</b> ${p ? `${p.name}: «Дякую, те, що треба!»` : "Результат збігається з еталонним."}</div>`; }
            else verdict = `<div class="sql-verdict no">${c.person ? `<p class="sql-say"><b>${esc(p.name)}:</b> «${esc(c.person)}»</p>` : "<b>Ще не те.</b> "}<span>${esc(c.tech)}</span></div>`;
            save({ sql: ta.value, ok: !!state.ok, n: attempts });
            paintState(state.ok);
          }
          out.innerHTML = verdict + table(r);
          if (window.SZB && SZB.events && id) SZB.events.push({ name: "sql_run", lesson: lid, props: { task: id, ok: verdict.indexOf("sql-verdict ok") > 0 } });
        }).catch(() => { out.innerHTML = '<p class="sql-err">Не вдалося завантажити базу. Перевір інтернет і спробуй ще раз.</p>'; });
      }
      ui.querySelector("[data-run]").addEventListener("click", go);
      ui.querySelector("[data-reset]").addEventListener("click", () => { ta.value = initial; autosize(ta); save({ sql: ta.value }); ta.focus(); });
      const hb = ui.querySelector("[data-hint]");
      if (hb) hb.addEventListener("click", () => { const b = ui.querySelector("[data-hintbox]"); b.hidden = !b.hidden; b.innerHTML = tplHint.innerHTML; });
      const sb = ui.querySelector("[data-sol]");
      if (sb) sb.addEventListener("click", () => { const b = ui.querySelector("[data-solbox]"); b.hidden = !b.hidden; b.innerHTML = `<span class="label">Один з правильних варіантів</span><pre class="sql-code">${esc(sol)}</pre>`; });
      if (box.dataset.autorun != null) { const scr = box.closest("section.screen"); const once = () => { go(); scr && scr.removeEventListener("lab:show", once); }; if (scr && scr.hidden) scr.addEventListener("lab:show", once); else go(); }
    }
    function explainErr(m) {
      let x;
      if ((x = /no such column: (.+)/.exec(m))) return `стовпця «${x[1]}» немає. Перевір назву (схема бази — кнопка «Схема» вгорі) і лапки: текст пишемо в одинарних лапках '…'.`;
      if ((x = /no such table: (.+)/.exec(m))) return `таблиці «${x[1]}» немає. Таблиці бази: salons, masters, services, clients, bookings, payments.`;
      if (/syntax error/.test(m)) return `синтаксична помилка (${m}). Часті причини: пропущена кома між стовпцями, зайва кома перед FROM, незакриті лапки або дужки.`;
      if (/misuse of aggregate/.test(m)) return `агрегатну функцію використано там, де її не можна (${m}). Умову на агрегат пиши в HAVING, а не в WHERE.`;
      if (/ambiguous column name: (.+)/.test(m)) return `стовпець є в кількох таблицях (${m}). Вкажи таблицю: salons.city замість city.`;
      return m;
    }
    /* Довідка: жовтий язичок справа → бічна панель «Схема бази | Блокнот» з пошуком. На телефоні — знизу. */
    const Help = (() => {
      let panel, tab, cur = "schema", built = { schema: false, notes: false };
      const UIK = "sz-lab-help";
      function headerH() { const h = document.querySelector(".ls-top, .hd"); return h ? Math.max(0, h.getBoundingClientRect().bottom) : 0; }
      function footH() { const f = document.querySelector(".ls-foot"); return f && !f.hidden && f.offsetHeight ? f.offsetHeight : 0; }
      function place() {
        if (!panel) return;
        const mobile = window.innerWidth < 760;
        panel.classList.toggle("sheet", mobile);
        panel.style.top = mobile ? "" : headerH() + "px";
        panel.style.bottom = mobile ? "0" : footH() + "px";
      }
      function build() {
        panel = document.createElement("aside");
        panel.className = "lab-help"; panel.id = "lab-help"; panel.hidden = true; panel.setAttribute("aria-label", "Довідка: схема бази і блокнот");
        panel.innerHTML = `<div class="lab-help-h"><div class="lab-help-tabs" role="tablist">
            <button type="button" role="tab" data-ht="schema">Схема бази</button><button type="button" role="tab" data-ht="notes">Блокнот</button></div>
            <button type="button" class="lab-help-x" aria-label="Закрити">✕</button></div>
          <div class="lab-help-s"><input type="search" placeholder="Пошук стовпця або команди…" aria-label="Пошук у довідці" autocomplete="off"></div>
          <div class="lab-help-b" data-hp="schema"><p class="sql-meta">Завантажую базу…</p></div>
          <div class="lab-help-b" data-hp="notes" hidden><p class="sql-meta">Завантажую блокнот…</p></div>`;
        document.body.appendChild(panel);
        tab = document.createElement("button");
        tab.type = "button"; tab.className = "lab-help-tab"; tab.setAttribute("aria-controls", "lab-help"); tab.setAttribute("aria-expanded", "false");
        tab.innerHTML = "<span>Схема · Блокнот</span>";
        document.body.appendChild(tab);
        tab.addEventListener("click", () => (panel.hidden ? open() : close()));
        panel.querySelector(".lab-help-x").addEventListener("click", close);
        panel.querySelectorAll("[data-ht]").forEach((b) => b.addEventListener("click", () => show(b.dataset.ht)));
        panel.querySelector("input").addEventListener("input", filter);
        document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) close(); });
        document.addEventListener("click", (e) => { if (!panel.hidden && panel.classList.contains("sheet") && !panel.contains(e.target) && !tab.contains(e.target)) close(); });
        window.addEventListener("resize", place);
        window.addEventListener("scroll", () => { if (!panel.hidden) place(); }, { passive: true });
      }
      function open(which) {
        if (which) cur = which;
        panel.hidden = false; tab.setAttribute("aria-expanded", "true");
        document.body.classList.add("lab-help-open");
        place(); show(cur);
        try { sessionStorage.setItem(UIK, cur); } catch (e) {}
      }
      function close() {
        panel.hidden = true; tab.setAttribute("aria-expanded", "false");
        document.body.classList.remove("lab-help-open");
        try { sessionStorage.removeItem(UIK); } catch (e) {}
      }
      function show(which) {
        cur = which;
        panel.querySelectorAll("[data-ht]").forEach((b) => { const on = b.dataset.ht === which; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
        panel.querySelectorAll("[data-hp]").forEach((x) => { x.hidden = x.dataset.hp !== which; });
        if (which === "schema" && !built.schema) { built.schema = true; fillSchema(); }
        if (which === "notes" && !built.notes) { built.notes = true; fillNotes(); }
        try { if (!panel.hidden) sessionStorage.setItem(UIK, cur); } catch (e) {}
        filter();
      }
      function fillSchema() {
        const box = panel.querySelector('[data-hp="schema"]');
        db().then((d) => {
          const tables = run(d, "SELECT name FROM sqlite_master WHERE type='table' ORDER BY rowid").values.map((r) => r[0]);
          box.innerHTML = tables.map((t) => {
            const cols = run(d, `PRAGMA table_info(${t})`).values;
            const n = run(d, `SELECT COUNT(*) FROM ${t}`).values[0][0];
            const info = (C.schema && C.schema[t]) || {};
            return `<details class="lab-help-t" ${t === "salons" || t === "bookings" ? "open" : ""} data-hay="${esc((t + " " + (info._ || "")).toLowerCase())}"><summary><b>${t}</b><span class="sql-meta">${n.toLocaleString("uk-UA")} рядків</span></summary>${info._ ? `<p>${esc(info._)}</p>` : ""}<ul>${cols.map((c) => `<li data-hay="${esc((t + " " + c[1] + " " + (info[c[1]] || "")).toLowerCase())}"><code>${c[1]}</code>${info[c[1]] ? ` <span>— ${esc(info[c[1]])}</span>` : ""}</li>`).join("")}</ul></details>`;
          }).join("");
          filter();
        }).catch(() => { box.innerHTML = '<p class="sql-err">Не вдалося завантажити базу.</p>'; });
      }
      function fillNotes() {
        const box = panel.querySelector('[data-hp="notes"]');
        const render = () => {
          const ready = {}; lessons.forEach((l) => { if (l.status === "ready") ready[l.id] = l; });
          const groups = (window.SQL_NOTEBOOK || []).map((g) => ({ g: g.g, items: g.items.filter((it) => ready[it.lesson]) })).filter((g) => g.items.length);
          box.innerHTML = groups.map((g) => `<section class="lab-help-g"><h4>${esc(g.g)}</h4>${g.items.map((it) => `<details class="lab-help-n" data-hay="${esc((it.t + " " + it.s + " " + it.d + " " + (it.trap || "")).toLowerCase())}"><summary><b>${esc(it.t)}</b><span class="sql-meta">урок ${ready[it.lesson].code}</span></summary><code class="lab-help-syn">${esc(it.s)}</code><p>${esc(it.d)}</p><pre class="sql-code">${esc(it.ex)}</pre>${it.trap ? `<p class="lab-help-trap"><b>Пастка.</b> ${esc(it.trap)}</p>` : ""}</details>`).join("")}</section>`).join("") +
            `<a class="lab-help-more" href="${root()}notebook.html" target="_blank" rel="noopener">Повний блокнот з нотатками ↗</a>`;
          filter();
        };
        if (window.SQL_NOTEBOOK) return render();
        const sc = document.createElement("script"); sc.src = C.notebookUrl || (root() + "assets/notebook.js"); sc.onload = render;
        sc.onerror = () => { box.innerHTML = '<p class="sql-err">Не вдалося завантажити блокнот.</p>'; };
        document.head.appendChild(sc);
      }
      function filter() {
        if (!panel) return;
        const v = panel.querySelector("input").value.trim().toLowerCase();
        const pane = panel.querySelector(`[data-hp="${cur}"]`);
        pane.querySelectorAll("[data-hay]").forEach((el) => {
          if (el.tagName === "LI") { el.hidden = v && el.dataset.hay.indexOf(v) < 0; return; }
          if (el.classList.contains("lab-help-t")) {
            const anyCol = [...el.querySelectorAll("li")].some((li) => !v || li.dataset.hay.indexOf(v) >= 0);
            el.hidden = v && !anyCol && el.dataset.hay.indexOf(v) < 0;
            if (v && !el.hidden) el.open = true;
            if (v && el.dataset.hay.indexOf(v) >= 0) el.querySelectorAll("li").forEach((li) => { li.hidden = false; });
            return;
          }
          el.hidden = v && el.dataset.hay.indexOf(v) < 0;
        });
        pane.querySelectorAll(".lab-help-g").forEach((g) => { g.hidden = !g.querySelector(".lab-help-n:not([hidden])"); });
      }
      function init() {
        if (!C.schema) return;
        build();
        document.querySelectorAll("[data-schema]").forEach((b) => b.addEventListener("click", () => open("schema")));
        let was = null; try { was = sessionStorage.getItem(UIK); } catch (e) {}
        if (was && window.innerWidth >= 760) open(was);
      }
      return { init, open, close };
    })();
    /* ---------- «Розбери по кроках»: запит виконується частинами, видно проміжні таблиці ---------- */
    const KWS = /\b(SELECT|FROM|WHERE|AND|OR|NOT|IN|BETWEEN|LIKE|IS|NULL|ORDER|BY|ASC|DESC|LIMIT|AS|DISTINCT|GROUP|HAVING|CASE|WHEN|THEN|ELSE|END|COUNT|SUM|AVG|MIN|MAX|ROUND|JOIN|LEFT|ON|WITH|strftime)\b/g;
    function hlLine(line) {
      const i = line.indexOf("--"), body = i >= 0 ? line.slice(0, i) : line, cm = i >= 0 ? line.slice(i) : "";
      return body.split(/('[^']*')/).map((x) => /^'.*'$/.test(x) ? `<span class="st">${esc(x)}</span>` : esc(x).replace(KWS, '<span class="kw">$1</span>')).join("") + (cm ? `<span class="cm">${esc(cm)}</span>` : "");
    }
    function mountWalk(w) {
      const steps = [...w.querySelectorAll("template.walk-step")].map((t) => ({ title: t.dataset.title || "", note: t.dataset.note || "", sql: t.innerHTML.trim().replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&amp;/g, "&"), max: +(t.dataset.max || 8) }));
      if (!steps.length) return;
      let k = 0, started = false;
      const ui = document.createElement("div");
      ui.className = "walk-ui";
      w.appendChild(ui);
      function render() {
        const st = steps[k], prev = k ? steps[k - 1].sql.split("\n").map((x) => x.trim()) : [];
        const code = st.sql.split("\n").map((line) => `<span class="${k && prev.indexOf(line.trim()) < 0 ? "walk-new" : ""}">${hlLine(line) || " "}</span>`).join("\n");
        ui.innerHTML = `<div class="walk-chips">${steps.map((s, j) => `<button type="button" class="walk-chip${j === k ? " on" : j < k ? " past" : ""}" data-wgo="${j}">${esc(s.title)}</button>`).join("")}</div>
          <pre class="sql-code walk-code">${code}</pre>
          <p class="walk-note">${st.note}</p>
          <div class="walk-out" aria-live="polite"><p class="sql-meta">Виконую…</p></div>
          <div class="walk-nav">${k ? '<button type="button" class="btn ghost sm" data-wprev>← Попередній крок</button>' : "<span></span>"}${k < steps.length - 1 ? '<button type="button" class="btn sm" data-wnext>Наступний крок →</button>' : '<span class="sql-meta">Це повний запит.</span>'}</div>`;
        db().then((d) => {
          const out = ui.querySelector(".walk-out");
          try { out.innerHTML = table(run(d, st.sql), st.max); } catch (e) { out.innerHTML = `<p class="sql-err">${esc(e.message)}</p>`; }
        }).catch(() => { ui.querySelector(".walk-out").innerHTML = '<p class="sql-err">Не вдалося завантажити базу.</p>'; });
      }
      ui.addEventListener("click", (e) => {
        if (e.target.closest("[data-wnext]")) { k++; render(); }
        else if (e.target.closest("[data-wprev]")) { k--; render(); }
        else { const g = e.target.closest("[data-wgo]"); if (g) { k = +g.dataset.wgo; render(); } }
      });
      const scr = w.closest("section.screen");
      const start = () => { if (!started) { started = true; render(); } };
      if (scr && scr.hidden) scr.addEventListener("lab:show", start); else start();
    }
    function init() {
      const boxes = document.querySelectorAll(".sql-box");
      boxes.forEach(mount);
      const walks = document.querySelectorAll(".sql-walk");
      walks.forEach(mountWalk);
      Help.init();
      if (boxes.length || walks.length) setTimeout(() => db().catch(() => {}), 400);
    }
    return { init, db, run };
  })();

  function initLesson(opts = {}) {
    const art = document.querySelector(".lesson-body");
    initPicks(art); initTabs(art);
    SQLLab.init();
    if (opts.quiz) initQuiz(document.getElementById("quiz"), opts.quiz);
    initDone();
    Stepper.init();
  }

  return { lessons, renderSummary, renderProgram, initReset, initLesson, initPicks, initTabs, SQL: SQLLab, Stepper };
})();
