/* Інтерактивний тест: вибір відповіді, пояснення, підсумок. Результат зберігається в зошиті. */
const Quiz = (() => {
  function init(opts) {
    const el = opts.el, lid = opts.lesson, qs = opts.questions;
    let answers = [];
    /* стабільне перемішування варіантів: однаковий порядок при кожному відкритті, але правильна відповідь не завжди на тому самому місці */
    const order = qs.map((q, i) => {
      let h = 2166136261;
      for (const ch of lid + ":" + i + ":" + q.q) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
      const idx = q.options.map((_, j) => j);
      for (let j = idx.length - 1; j > 0; j--) {
        h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
        const k = h % (j + 1);
        [idx[j], idx[k]] = [idx[k], idx[j]];
      }
      return idx;
    });
    try { answers = JSON.parse(WB.getField(lid, "quiz-raw") || "[]"); } catch (e) {}

    function save() {
      WB.setField(lid, "quiz-raw", JSON.stringify(answers), "quiz", 0, true);
      const done = answers.filter((a) => a != null).length;
      const right = qs.filter((q, i) => answers[i] === q.correct).length;
      WB.setField(lid, "quiz", done === qs.length ? `${right} з ${qs.length} правильних відповідей` : "", "Тест", opts.order || 999);
    }

    /* нове оформлення уроку: одне питання на екран */
    const one = document.body.classList.contains("ln");
    const nextOpen = (from) => { for (let k = 0; k < qs.length; k++) { const i = (from + k) % qs.length; if (answers[i] == null) return i; } return qs.length; };
    let cur = nextOpen(0);
    let review = false;
    const ARROW = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    function verdict(right) { return right === qs.length ? "Чудово, тему засвоєно." : right >= qs.length - 1 ? "Добре. Переглянь пояснення до помилки." : "Варто повернутися до теорії і пройти тест ще раз."; }
    function qHtml(i) {
      const q = qs[i], a = answers[i], answered = a != null;
      return `<fieldset class="qz-q${answered ? " answered" : ""}">
          <legend><span class="label">Питання ${i + 1} з ${qs.length}</span><span class="qz-text">${q.q}</span></legend>
          <div class="qz-opts">${order[i].map((j) => {
            const cls = !answered ? "" : j === q.correct ? " correct" : j === a ? " wrong" : " dim";
            return `<button type="button" class="qz-opt${cls}" data-q="${i}" data-o="${j}" ${answered ? "disabled" : ""}>${q.options[j]}</button>`;
          }).join("")}</div>
          ${answered ? `<div class="qz-explain ${a === q.correct ? "ok" : "no"}"><b>${a === q.correct ? "Правильно." : "Не зовсім."}</b> ${q.explain}</div>` : ""}
        </fieldset>`;
    }
    function renderOne() {
      const right = qs.filter((q, i) => answers[i] === q.correct).length;
      const bar = `<div class="qz-bar" aria-hidden="true">${qs.map((q, i) => `<span class="${answers[i] == null ? (i === cur ? "cur" : "") : answers[i] === q.correct ? "ok" : "no"}"></span>`).join("")}</div>`;
      if (cur >= qs.length) {
        el.innerHTML = bar + `<div class="qz-total" style="border-top:0;padding-top:4px"><div class="mx-score"><b>${right} з ${qs.length}</b><span>${verdict(right)}</span></div></div>
          <div class="qz-nav"><button type="button" class="btn ghost" data-review>${review ? "Сховати відповіді" : "Переглянути відповіді"}</button><button type="button" class="btn ghost" data-reset>Пройти ще раз</button></div>` +
          (review ? `<div class="quiz" style="margin-top:12px">${qs.map((_, i) => qHtml(i)).join("")}</div>` : "");
        return;
      }
      const answered = answers[cur] != null;
      el.innerHTML = `<p class="qz-count">Питання ${cur + 1} з ${qs.length}</p>` + bar + qHtml(cur) + (answered ? `<div class="qz-nav"><button type="button" class="btn" data-qnext><span>${cur === qs.length - 1 ? "Показати результат" : "Наступне питання"}</span>${ARROW}</button></div>` : "");
    }

    function render() {
      if (one) return renderOne();
      const done = answers.filter((a) => a != null).length;
      const right = qs.filter((q, i) => answers[i] === q.correct).length;
      el.innerHTML = qs.map((q, i) => {
        const a = answers[i];
        const answered = a != null;
        return `<fieldset class="qz-q${answered ? " answered" : ""}">
          <legend><span class="label">Питання ${i + 1} з ${qs.length}</span><span class="qz-text">${q.q}</span></legend>
          <div class="qz-opts">${order[i].map((j) => {
            const o = q.options[j];
            const cls = !answered ? "" : j === q.correct ? " correct" : j === a ? " wrong" : " dim";
            return `<button type="button" class="qz-opt${cls}" data-q="${i}" data-o="${j}" ${answered ? "disabled" : ""}>${o}</button>`;
          }).join("")}</div>
          ${answered ? `<div class="qz-explain ${a === q.correct ? "ok" : "no"}"><b>${a === q.correct ? "Правильно." : "Не зовсім."}</b> ${q.explain}</div>` : ""}
        </fieldset>`;
      }).join("") + `<div class="qz-total">${done === qs.length
        ? `<div class="mx-score"><b>${right} з ${qs.length}</b><span>${right === qs.length ? "Чудово, тему засвоєно." : right >= qs.length - 1 ? "Добре. Переглянь пояснення до помилки." : "Варто повернутися до теорії і пройти тест ще раз."}</span></div><button type="button" class="btn ghost" data-reset>Пройти ще раз</button>`
        : `<span class="saved-note">Відповідей: ${done} з ${qs.length}</span>`}</div>`;
    }

    el.addEventListener("click", (e) => {
      const b = e.target.closest(".qz-opt");
      if (b && !b.disabled) {
        answers[+b.dataset.q] = +b.dataset.o;
        save(); render();
        const fs = el.querySelectorAll(".qz-q")[+b.dataset.q];
        const ex = fs && fs.querySelector(".qz-explain");
        if (ex) ex.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      if (e.target.closest("[data-qnext]")) { cur = nextOpen(cur + 1); render(); el.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
      if (e.target.closest("[data-review]")) { review = !review; render(); return; }
      if (e.target.closest("[data-reset]")) {
        answers = []; cur = 0; review = false; save(); render();
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
    render();
  }
  return { init };
})();
