/* Sprint Zero: чат «Написати нам».
   Сторінка /contact/ (елемент #sz-chat-page) і значок у правому нижньому куті на інших сторінках.
   Дані йдуть через функції chat_* у Supabase (supabase/003_chat.sql). */
(function () {
  if (window.SZChat || !window.SZ || !SZ.ready) return;
  var C = window.SZ_CONFIG || {};
  var page = document.getElementById("sz-chat-page");
  var path = location.pathname;
  if (!page && /^\/admin\//.test(path)) return;

  var TOPICS = ["Питання по уроку", "Помилка на сайті", "Ідея", "Співпраця", "Інше"];
  var LS_GUEST = "sz-chat-guest", LS_SKIP = "sz-chat-skip", LS_TOPIC = "sz-chat-topic";
  var st = { thread: null, topic: null, busy: false, err: "", open: false, loaded: false, contactKind: "tg" };
  var views = [];

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function uuid() { return (crypto.randomUUID && crypto.randomUUID()) || "10000000-1000-4000-8000-100000000000".replace(/[018]/g, function (c) { return (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16); }); }
  function guest(create) { var g = lsGet(LS_GUEST); if (!g && create) { g = uuid(); lsSet(LS_GUEST, g); } return g; }
  function hm(s) { var d = new Date(s); return d.toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit" }); }
  function day(s) { var d = new Date(s), t = new Date(); if (d.toDateString() === t.toDateString()) return "Сьогодні"; return d.toLocaleDateString("uk-UA", { day: "numeric", month: "long" }); }

  function rpc(name, args) {
    return fetch(SZ.rest + "rpc/" + name, { method: "POST", headers: SZ.headers(), body: JSON.stringify(args || {}) })
      .then(function (r) { return r.text().then(function (t) { var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) {} if (!r.ok) { var e2 = new Error((j && j.message) || ("HTTP " + r.status)); throw e2; } return j; }); });
  }

  /* ---------- стилі ---------- */
  var css = document.createElement("style"); css.id = "szc-css";
  css.textContent = [
    ".szc{--y:#FFD43B;background:#161616;border:1px solid #262626;border-radius:16px;color:#F4F1EA;font:15px/1.5 Manrope,system-ui,sans-serif;display:flex;flex-direction:column;min-height:0;text-align:left}",
    ".szc *{box-sizing:border-box}",
    ".szc-h{display:flex;align-items:center;gap:12px;padding:14px 16px;border-bottom:1px solid #262626}",
    ".szc-av{width:38px;height:38px;border-radius:50%;flex:none;background:linear-gradient(135deg,#FFE68F,#FFD43B 50%,#FFB800);display:inline-flex;align-items:center;justify-content:center}",
    ".szc-av i{width:18px;height:18px;border-radius:50%;border:3px solid #1A1400}",
    ".szc-h div{flex:1;display:flex;flex-direction:column;line-height:1.3}.szc-h b{font-size:15px}.szc-h small{font-size:13px;color:#7CE0A3}",
    ".szc-ib{width:36px;height:36px;border-radius:9px;border:0;background:transparent;color:#D9D5CC;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;text-decoration:none}",
    ".szc-ib:hover{background:#222;color:#fff}",
    ".szc-list{flex:1;overflow-y:auto;padding:18px 16px;display:flex;flex-direction:column;gap:12px;min-height:200px}",
    ".szc-day{align-self:center;font-size:12px;color:#8E8A82}",
    ".szc-m{max-width:80%;padding:10px 14px;border-radius:16px;white-space:pre-wrap;word-wrap:break-word}",
    ".szc-m small{display:block;margin-top:4px;font-size:11px;opacity:.75}",
    ".szc-me{align-self:flex-end;background:linear-gradient(135deg,#FFE68F,#FFD43B 55%,#FFC21A);color:#1A1400;border-bottom-right-radius:4px}",
    ".szc-me small{text-align:right;color:#5A4B00;opacity:1}",
    ".szc-them{align-self:flex-start;background:#222;border:1px solid #2E2E2E;border-bottom-left-radius:4px}",
    ".szc-them small{color:#A8A49C;opacity:1}",
    ".szc-bot{align-self:flex-start;width:285px;max-width:100%;background:#222;border:1px solid #2E2E2E;border-radius:16px 16px 16px 4px;padding:12px 14px;display:flex;flex-direction:column;gap:10px}",
    ".szc-topics{display:flex;flex-direction:column;gap:6px}",
    ".szc-t{min-height:42px;padding:0 14px;border-radius:10px;border:1px solid #333;background:transparent;color:#D9D5CC;font:500 14px Manrope,sans-serif;text-align:left;cursor:pointer}",
    ".szc-t:hover:not([disabled]){border-color:#5A5A5A;color:#fff}",
    ".szc-t[aria-pressed=true]{border-color:var(--y);background:#2A2410;color:var(--y);font-weight:600}",
    ".szc-t[disabled]{cursor:default}",
    ".szc-card{align-self:flex-start;width:min(100%,420px);background:#1A1A1A;border:1px solid var(--y);border-radius:16px 16px 16px 4px;padding:14px;display:flex;flex-direction:column;gap:10px}",
    ".szc-card p{margin:0;font-size:14px;color:#D9D5CC}",
    ".szc-seg{display:flex;gap:6px}",
    ".szc-seg button{min-height:34px;padding:0 14px;border-radius:999px;border:1px solid #333;background:transparent;color:#D9D5CC;font:600 13px Manrope,sans-serif;cursor:pointer}",
    ".szc-seg button[aria-pressed=true]{border-color:var(--y);background:#2A2410;color:var(--y)}",
    ".szc-in{font:15px Manrope,sans-serif;padding:11px 12px;border-radius:10px;border:1px solid #333;background:#0F0F0F;color:#F4F1EA;width:100%}",
    ".szc-in:focus,.szc-ta:focus{outline:2px solid rgba(255,212,59,.5);outline-offset:1px}",
    ".szc-row{display:flex;gap:8px;flex-wrap:wrap}",
    ".szc-btn{min-height:42px;padding:0 16px;border-radius:10px;border:1px solid #333;background:#1E1E1E;color:#F4F1EA;font:600 14px Manrope,sans-serif;cursor:pointer}",
    ".szc-btn.y{border:0;color:#1A1400;background:linear-gradient(110deg,#FFE68F,#FFD43B 40%,#FFB800)}",
    ".szc-btn[disabled]{opacity:.6;cursor:default}",
    ".szc-hint{font-size:13px;color:#A8A49C}.szc-hint a{color:var(--y);cursor:pointer;text-decoration:underline}",
    ".szc-f{border-top:1px solid #262626;padding:12px;display:flex;gap:8px;align-items:flex-end}",
    ".szc-ta{flex:1;min-width:0;resize:none;max-height:140px;font:15px/1.45 Manrope,sans-serif;padding:11px 12px;border-radius:12px;border:1px solid #333;background:#0F0F0F;color:#F4F1EA}",
    ".szc-send{width:46px;height:46px;flex:none;border-radius:12px;border:0;cursor:pointer;color:#1A1400;background:linear-gradient(135deg,#FFE68F,#FFD43B 50%,#FFB800);display:inline-flex;align-items:center;justify-content:center}",
    ".szc-send[disabled]{opacity:.5;cursor:default}",
    ".szc-err{margin:0 12px 10px;font-size:13px;color:#FF8A80}",
    ".szc-fab{position:fixed;right:24px;bottom:24px;z-index:900;width:58px;height:58px;border-radius:50%;border:0;cursor:pointer;color:#1A1400;background:linear-gradient(135deg,#FFE68F,#FFD43B 50%,#FFB800);box-shadow:0 10px 28px rgba(0,0,0,.45),0 0 0 4px rgba(255,212,59,.12);display:flex;align-items:center;justify-content:center;transition:transform .15s}",
    ".szc-fab:hover{transform:translateY(-2px)}",
    ".szc-fab b{position:absolute;top:-3px;right:-3px;min-width:22px;height:22px;padding:0 6px;border-radius:11px;background:#FF5A4E;color:#fff;font:700 12px/22px Manrope,sans-serif;border:2px solid #0C0C0C}",
    ".szc-pop{position:fixed;right:24px;bottom:96px;z-index:901;width:380px;height:min(560px,calc(100vh - 130px));box-shadow:0 24px 60px rgba(0,0,0,.55)}",
    ".szc-lesson .szc-fab{right:20px;bottom:calc(env(safe-area-inset-bottom,0px) + 148px)}.szc-lesson .szc-pop{bottom:220px;height:min(500px,calc(100vh - 250px))}",
    "@media(min-width:1400px){.szc-lesson .szc-fab{bottom:calc(env(safe-area-inset-bottom,0px) + 16px)}.szc-lesson .szc-pop{bottom:90px;height:min(560px,calc(100vh - 120px))}}",
    "@media(max-width:600px){.szc-pop{inset:0;width:auto;height:auto;border-radius:0;bottom:0}.szc-fab{right:16px;bottom:16px}.szc-lesson .szc-fab{bottom:calc(env(safe-area-inset-bottom,0px) + 146px)}}",
    "@media(prefers-reduced-motion:reduce){.szc-fab{transition:none}}"
  ].join("");
  document.head.appendChild(css);

  var ICON = {
    send: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    chat: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>',
    full: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg>',
    down: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'
  };

  /* ---------- одне вікно чату (на сторінці або в кутку) ---------- */
  function View(host, mode) {
    this.host = host; this.mode = mode;
    host.classList.add("szc");
    host.innerHTML =
      '<div class="szc-h"><span class="szc-av" aria-hidden="true"><i></i></span><div><b>Sprint Zero</b><small>Відповідаємо протягом доби</small></div>' +
      (mode === "pop" ? '<a class="szc-ib" href="/contact/" aria-label="Відкрити чат на всю сторінку">' + ICON.full + '</a><button type="button" class="szc-ib" data-close aria-label="Згорнути чат">' + ICON.down + "</button>" : "") +
      '</div><div class="szc-list" aria-live="polite"></div><p class="szc-err" hidden></p>' +
      '<form class="szc-f"><label class="szc-sr" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)" for="szc-ta-' + mode + '">Повідомлення</label>' +
      '<textarea class="szc-ta" id="szc-ta-' + mode + '" rows="1" placeholder="Напиши повідомлення…"></textarea>' +
      '<button class="szc-send" type="submit" aria-label="Надіслати">' + ICON.send + "</button></form>";
    this.list = host.querySelector(".szc-list"); this.err = host.querySelector(".szc-err");
    this.ta = host.querySelector(".szc-ta"); this.form = host.querySelector("form");
    var self = this;
    this.form.addEventListener("submit", function (e) { e.preventDefault(); sendMsg(self.ta); });
    this.ta.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); sendMsg(self.ta); } });
    this.ta.addEventListener("input", function () { self.ta.style.height = "auto"; self.ta.style.height = Math.min(140, self.ta.scrollHeight) + "px"; });
    var cl = host.querySelector("[data-close]"); if (cl) cl.addEventListener("click", function () { toggle(false); });
    views.push(this);
  }
  View.prototype.paint = function () {
    var t = st.thread, msgs = (t && t.messages) || [], topic = (t && t.topic) || st.topic, h = "";
    h += '<div class="szc-bot"><span>Привіт! Про що хочеш написати? Обери тему - так автор швидше відповість.</span><div class="szc-topics" role="group" aria-label="Тема">' +
      TOPICS.map(function (x) { return '<button type="button" class="szc-t" data-topic="' + esc(x) + '" aria-pressed="' + (x === topic) + '"' + (t && t.topic ? " disabled" : "") + ">" + esc(x) + "</button>"; }).join("") + "</div></div>";
    var lastDay = "";
    msgs.forEach(function (m) {
      var d = day(m.at); if (d !== lastDay) { h += '<span class="szc-day">' + esc(d) + "</span>"; lastDay = d; }
      h += '<div class="szc-m ' + (m.author === "user" ? "szc-me" : "szc-them") + '">' + esc(m.body) + "<small>" + hm(m.at) + "</small></div>";
    });
    if (t && !SZ.user && !t.contact && !lsGet(LS_SKIP)) {
      var tg = st.contactKind === "tg";
      h += '<div class="szc-card"><b>Куди тобі відповісти?</b><p>Залиш Telegram або email - напишемо, навіть якщо ти закриєш сторінку. Можна пропустити: тоді відповідь буде тільки тут, у цьому браузері.</p>' +
        '<div class="szc-seg" role="group" aria-label="Спосіб зв\'язку"><button type="button" data-kind="tg" aria-pressed="' + tg + '">Telegram</button><button type="button" data-kind="email" aria-pressed="' + !tg + '">Email</button></div>' +
        '<input class="szc-in" data-contact aria-label="' + (tg ? "Telegram" : "Email") + '" placeholder="' + (tg ? "@username" : "name@gmail.com") + '" ' + (tg ? "" : 'type="email"') + ">" +
        '<div class="szc-row"><button type="button" class="szc-btn y" data-save>Зберегти</button><button type="button" class="szc-btn" data-skip>Пропустити</button></div>' +
        '<span class="szc-hint">Або <a data-login tabindex="0">увійди через Google</a> - переписка збережеться в акаунті.</span></div>';
    }
    this.list.innerHTML = h;
    this.err.hidden = !st.err; this.err.textContent = st.err;
    this.form.querySelector(".szc-send").disabled = st.busy;
    var self = this;
    this.list.querySelectorAll("[data-topic]").forEach(function (b) { b.addEventListener("click", function () { st.topic = b.dataset.topic; lsSet(LS_TOPIC, st.topic); paintAll(); self.ta.focus(); }); });
    this.list.querySelectorAll("[data-kind]").forEach(function (b) { b.addEventListener("click", function () { st.contactKind = b.dataset.kind; paintAll(); }); });
    var sv = this.list.querySelector("[data-save]"); if (sv) sv.addEventListener("click", function () { saveContact(self.list.querySelector("[data-contact]").value); });
    var sk = this.list.querySelector("[data-skip]"); if (sk) sk.addEventListener("click", function () { lsSet(LS_SKIP, "1"); paintAll(); });
    var lg = this.list.querySelector("[data-login]"); if (lg) lg.addEventListener("click", function () { if (SZ.openAuth) SZ.openAuth({ title: "Увійти", text: "Увійди через Google, щоб переписка зберігалася в акаунті." }); });
    this.list.scrollTop = this.list.scrollHeight;
  };
  function paintAll() { views.forEach(function (v) { v.paint(); }); paintFab(); }

  /* ---------- дані ---------- */
  function args() { return { p_guest: SZ.user ? (lsGet(LS_GUEST) || null) : guest(false) }; }
  function load(read) {
    if (!SZ.user && !guest(false)) { st.loaded = true; paintAll(); return Promise.resolve(); }
    var a = args(); a.p_read = !!read;
    return rpc("chat_get", a).then(function (t) { st.thread = t; st.loaded = true; paintAll(); }, function () { st.loaded = true; paintAll(); });
  }
  function sendMsg(ta) {
    var body = ta.value.trim(); if (!body || st.busy) return;
    st.busy = true; st.err = ""; paintAll();
    var a = { p_body: body, p_topic: (st.thread && st.thread.topic) || st.topic || lsGet(LS_TOPIC) || null, p_guest: SZ.user ? (lsGet(LS_GUEST) || null) : guest(true) };
    rpc("chat_send", a).then(function (t) {
      st.thread = t; ta.value = ""; ta.style.height = "auto"; st.busy = false; paintAll();
      if (SZ.track) SZ.track("chat_send", { props: { topic: a.p_topic } });
    }, function (e) {
      st.busy = false;
      st.err = /rate_limit/.test(e.message) ? "Забагато повідомлень за годину. Спробуй трохи пізніше." : /too_long/.test(e.message) ? "Повідомлення задовге, скороти його, будь ласка." : "Не вдалося надіслати. Перевір інтернет і спробуй ще раз.";
      paintAll();
    });
  }
  function saveContact(v) {
    v = (v || "").trim(); if (!v) return;
    rpc("chat_set_contact", { p_contact: (st.contactKind === "tg" ? "Telegram: " : "Email: ") + v, p_guest: guest(false) })
      .then(function () { if (st.thread) st.thread.contact = v; paintAll(); }, function () { st.err = "Не вдалося зберегти контакт."; paintAll(); });
  }

  /* ---------- значок у кутку ---------- */
  var fab = null, pop = null, popView = null;
  function paintFab() {
    if (!fab) return;
    var n = (st.thread && st.thread.unread) || 0;
    fab.innerHTML = ICON.chat + (n && !st.open ? "<b>" + n + "</b>" : "");
    fab.setAttribute("aria-label", n ? "Чат з автором, нових повідомлень: " + n : "Написати нам");
    fab.setAttribute("aria-expanded", String(st.open));
  }
  function toggle(on) {
    st.open = on; pop.hidden = !on;
    if (on) { load(true); popView.ta.focus(); } else fab.focus();
    paintFab();
  }
  function mountFab() {
    var wrap = document.createElement("div");
    if (document.body.dataset.lesson) wrap.className = "szc-lesson";
    fab = document.createElement("button"); fab.type = "button"; fab.className = "szc-fab";
    pop = document.createElement("section"); pop.className = "szc-pop"; pop.hidden = true; pop.setAttribute("aria-label", "Чат з автором");
    wrap.appendChild(pop); wrap.appendChild(fab); document.body.appendChild(wrap);
    popView = new View(pop, "pop");
    fab.addEventListener("click", function () { toggle(!st.open); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && st.open) toggle(false); });
  }

  window.SZChat = { open: function () { if (pop) toggle(true); else if (page) page.querySelector(".szc-ta").focus(); } };

  SZ.ready.then(function () {
    st.topic = lsGet(LS_TOPIC);
    if (page) new View(page, "page"); else mountFab();
    paintAll();
    load(!!page);
    setInterval(function () {
      if (document.hidden) return;
      if (page || st.open) load(true);
      else if (SZ.user || guest(false)) load(false);
    }, page ? 15000 : 60000);
  });
})();
