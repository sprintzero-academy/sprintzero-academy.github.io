/* Sprint Zero: вхід, синхронізація з базою, онбординг, аналітика, фідбек, самоперевірка.
   Підключається в кінці <body> після supabase-js і скриптів курсу. */
(function () {
  var C = window.SZ_CONFIG, B = window.SZB;
  if (!C || !B) return;
  var SB = window.supabase && window.supabase.createClient
    ? window.supabase.createClient(C.supabaseUrl, C.supabaseKey, { auth: { flowType: "pkce", detectSessionInUrl: true, persistSession: true, storageKey: "sz-auth" } })
    : null;
  var readyResolve; 
  var SZ = window.SZ = { client: SB, user: null, profile: null, session: null, ready: new Promise(function (r) { readyResolve = r; }) };
  var lessonId = document.body.dataset.lesson || null;
  var course = (/^\/(pm|sql|bi)\//.exec(location.pathname) || [])[1] || null;
  var REST = C.supabaseUrl + "/rest/v1/";

  /* ---------- дрібниці ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function jget(k, d) { try { var v = JSON.parse(B.rawGet(k)); return v == null ? d : v; } catch (e) { return d; } }
  function jset(k, v) { B.rawSet(k, JSON.stringify(v)); }
  function el(html) { var t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstChild; }
  function headers(extra) {
    var h = { apikey: C.supabaseKey, "Content-Type": "application/json" };
    h.Authorization = "Bearer " + (SZ.session ? SZ.session.access_token : C.supabaseKey);
    for (var k in extra || {}) h[k] = extra[k];
    return h;
  }
  var ICON = {
    lock: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    cloud: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M7 18h10a4 4 0 0 0 .5-7.97A6 6 0 0 0 6 9.5 4.25 4.25 0 0 0 7 18z"/></svg>',
    tg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.94 4.6 18.9 19.04c-.23 1.02-.83 1.27-1.69.79l-4.66-3.43-2.25 2.16c-.25.25-.46.46-.94.46l.34-4.76 8.66-7.83c.38-.34-.08-.53-.58-.19L7.07 13.0l-4.6-1.44c-1-.31-1.02-1 .21-1.48l17.98-6.93c.83-.31 1.56.19 1.28 1.45z"/></svg>',
    google: '<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>'
  };

  /* ---------- аналітика ---------- */
  var evQueue = [], evTimer = null;
  function track(name, extra) {
    extra = extra || {};
    evQueue.push({
      name: name, course: extra.course || course, lesson: extra.lesson !== undefined ? extra.lesson : lessonId,
      props: extra.props || {}, anon_id: B.anon, user_id: SZ.user ? SZ.user.id : null
    });
    clearTimeout(evTimer); evTimer = setTimeout(flushEvents, 1500);
  }
  SZ.track = track;
  function flushEvents(keepalive) {
    while (B.events.length) { var e = B.events.shift(); track(e.name, { lesson: e.lesson, props: e.props }); }
    if (!evQueue.length) return;
    var batch = evQueue.splice(0, 50).map(function (e) { e.user_id = SZ.user ? SZ.user.id : null; return e; });
    try {
      fetch(REST + "events", { method: "POST", keepalive: !!keepalive, headers: headers({ Prefer: "return=minimal" }), body: JSON.stringify(batch) }).catch(function () {});
    } catch (e) {}
  }

  /* ---------- синхронізація ---------- */
  var VER = "sz-ver", OWNER = "sz-owner";
  var pushTimer = null, statusEl = null;
  function pmzKeys() {
    var out = [];
    for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && (B.isCourseKey ? B.isCourseKey(k) : k.indexOf("pmz-") === 0)) out.push(k); }
    return out;
  }
  function setStatus(t) { if (statusEl) statusEl.textContent = t; }

  function mergeProgress(a, b) {
    a = a || {}; b = b || {};
    var done = Object.assign({}, b.done || {}, a.done || {}), checks = Object.assign({}, b.checks || {}, a.checks || {});
    return { done: done, checks: checks };
  }
  function mergeWorkbook(server, local) {
    server = server || {}; local = local || {};
    var out = { notes: Object.assign({}, local.notes, server.notes), fields: {}, highlights: {}, meta: Object.assign({}, local.meta, server.meta) };
    var lids = {}; Object.keys(server.fields || {}).concat(Object.keys(local.fields || {})).forEach(function (k) { lids[k] = 1; });
    Object.keys(lids).forEach(function (lid) { out.fields[lid] = Object.assign({}, (local.fields || {})[lid], (server.fields || {})[lid]); });
    var hl = {}; Object.keys(server.highlights || {}).concat(Object.keys(local.highlights || {})).forEach(function (k) { hl[k] = 1; });
    Object.keys(hl).forEach(function (lid) {
      var seen = {}, arr = [];
      ((server.highlights || {})[lid] || []).concat((local.highlights || {})[lid] || []).forEach(function (h) { if (h && !seen[h.id]) { seen[h.id] = 1; arr.push(h); } });
      out.highlights[lid] = arr;
    });
    return out;
  }
  function mergeValue(key, serverVal, localVal) {
    if (localVal == null) return serverVal;
    if (serverVal == null) return localVal;
    try {
      if (key === "pmz-progress-v1") return JSON.stringify(mergeProgress(JSON.parse(serverVal), JSON.parse(localVal)));
      if (key === "pmz-workbook-v1") return JSON.stringify(mergeWorkbook(JSON.parse(serverVal), JSON.parse(localVal)));
      if (key === "pmz-picks-v1") return JSON.stringify(Object.assign({}, JSON.parse(localVal), JSON.parse(serverVal)));
      if (/^(pmz|sqlz|biz)-last-v1$/.test(key)) { var a = JSON.parse(localVal), b = JSON.parse(serverVal); return JSON.stringify((a && a.t || 0) >= (b && b.t || 0) ? a : b); }
      if (/^(sqlz|biz)-progress-v1$/.test(key)) return JSON.stringify(mergeProgress(JSON.parse(serverVal), JSON.parse(localVal)));
      if (/^(sqlz|biz)-(picks|tasks|quiz)-v1$/.test(key)) return JSON.stringify(Object.assign({}, JSON.parse(localVal), JSON.parse(serverVal)));
    } catch (e) {}
    return serverVal;
  }

  function fetchState(withValues) {
    return fetch(REST + "user_state?select=key,updated_at" + (withValues ? ",value" : "") + "&user_id=eq." + SZ.user.id, { headers: headers() })
      .then(function (r) { if (!r.ok) throw new Error("state " + r.status); return r.json(); });
  }

  function reloadOnce() {
    if (sessionStorage.getItem("sz-reloaded")) return false;
    sessionStorage.setItem("sz-reloaded", "1");
    location.reload();
    return true;
  }

  function initialSync() {
    var uid = SZ.user.id, ver = jget(VER, {}), owner = B.rawGet(OWNER);
    return fetchState(owner !== uid).then(function (rows) {
      var server = {}; rows.forEach(function (r) { server[r.key] = r; });
      if (owner !== uid) {
        var localKeys = pmzKeys(), changed = false, newVer = {};
        if (!rows.length) {
          localKeys.forEach(function (k) { B.dirty[k] = true; });
          if (localKeys.length) track("data_migrated", { props: { keys: localKeys.length } });
        } else {
          var all = {}; localKeys.concat(Object.keys(server)).forEach(function (k) { all[k] = 1; });
          Object.keys(all).forEach(function (k) {
            var sv = server[k] ? server[k].value : null, lv = B.rawGet(k);
            var mv = mergeValue(k, sv, lv);
            if (mv !== lv) { B.rawSet(k, mv); changed = true; }
            if (mv !== sv) B.dirty[k] = true;
            if (server[k]) newVer[k] = server[k].updated_at;
          });
        }
        jset(VER, newVer); B.rawSet(OWNER, uid);
        return pushNow().then(function () { if (changed) reloadOnce(); });
      }
      /* той самий користувач: підтягуємо те, що змінилося на іншому пристрої */
      var newer = rows.filter(function (r) { return !B.dirty[r.key] && (!ver[r.key] || r.updated_at > ver[r.key]); });
      pmzKeys().forEach(function (k) { if (!server[k]) B.dirty[k] = true; });
      if (!newer.length) { schedulePush(); sessionStorage.removeItem("sz-reloaded"); return; }
      return fetch(REST + "user_state?select=key,value,updated_at&user_id=eq." + uid + "&key=in.(" + newer.map(function (r) { return '"' + r.key.replace(/"/g, "") + '"'; }).join(",") + ")", { headers: headers() })
        .then(function (r) { return r.json(); })
        .then(function (vals) {
          var changed = false;
          vals.forEach(function (r) { if (B.rawGet(r.key) !== r.value) { B.rawSet(r.key, r.value); changed = true; } ver[r.key] = r.updated_at; });
          jset(VER, ver);
          schedulePush();
          if (changed) reloadOnce(); else sessionStorage.removeItem("sz-reloaded");
        });
    }).catch(function () { setStatus("Немає зв'язку з сервером"); });
  }

  function schedulePush() { clearTimeout(pushTimer); pushTimer = setTimeout(pushNow, 1200); }
  function pushNow(keepalive) {
    clearTimeout(pushTimer);
    if (!SZ.user || B.viewAs) return Promise.resolve();
    var keys = Object.keys(B.dirty);
    if (!keys.length) return Promise.resolve();
    B.dirty = {};
    var uid = SZ.user.id, now = new Date().toISOString(), up = [], del = [];
    keys.forEach(function (k) { var v = B.rawGet(k); if (v == null) del.push(k); else up.push({ user_id: uid, key: k, value: v, updated_at: now }); });
    setStatus("Зберігаю…");
    var body = JSON.stringify(up), jobs = [];
    if (up.length) jobs.push(fetch(REST + "user_state?on_conflict=user_id,key", {
      method: "POST", keepalive: !!keepalive && body.length < 60000,
      headers: headers({ Prefer: "resolution=merge-duplicates,return=representation" }), body: body
    }).then(function (r) { if (!r.ok) throw new Error("push " + r.status); return r.json(); })
      .then(function (rows) { var ver = jget(VER, {}); rows.forEach(function (r) { ver[r.key] = r.updated_at; }); jset(VER, ver); }));
    del.forEach(function (k) {
      jobs.push(fetch(REST + "user_state?user_id=eq." + uid + "&key=eq." + encodeURIComponent(k), { method: "DELETE", keepalive: !!keepalive, headers: headers() }));
    });
    return Promise.all(jobs).then(function () { setStatus("Прогрес збережено в акаунті"); })
      .catch(function () { keys.forEach(function (k) { B.dirty[k] = true; }); setStatus("Не збережено, спробую ще"); pushTimer = setTimeout(pushNow, 8000); });
  }
  B.listeners.push(function () { if (SZ.user) schedulePush(); });
  SZ.push = function () { return pushNow(); };
  SZ.headers = headers; SZ.rest = REST;
  function flushAll() { flushEvents(true); if (SZ.user) pushNow(true); }
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") flushAll(); });
  window.addEventListener("pagehide", flushAll);

  /* ---------- профіль ---------- */
  function afterLogin() {
    var uid = SZ.user.id;
    B.rawSet("sz-was-user", "1");
    return fetch(REST + "profiles?select=*&id=eq." + uid, { headers: headers() }).then(function (r) { return r.json(); }).then(function (rows) {
      var p = rows[0] || {}; SZ.profile = p;
      var patch = { last_seen_at: new Date().toISOString() };
      var consent = jget("sz-consent", null);
      if (consent) {
        if (consent.terms) patch.terms_accepted_at = consent.at;
        patch.marketing_consent = !!consent.marketing; patch.consent_at = consent.at;
        B.rawRemove("sz-consent");
      }
      var ob = jget("sz-onboarding", null);
      if (ob && (!p.onboarding || !Object.keys(p.onboarding).length)) patch.onboarding = ob;
      var utm = jget("sz-utm", null);
      if (utm && (!p.utm || !Object.keys(p.utm).length)) patch.utm = utm;
      if (p.created_at && Date.now() - new Date(p.created_at).getTime() < 10 * 60 * 1000 && !B.rawGet("sz-signup-" + uid)) {
        B.rawSet("sz-signup-" + uid, "1"); track("signup", { props: { utm: utm || null } });
      }
      return fetch(REST + "profiles?id=eq." + uid, { method: "PATCH", headers: headers({ Prefer: "return=representation" }), body: JSON.stringify(patch) })
        .then(function (r) { return r.json(); }).then(function (rr) { if (rr && rr[0]) SZ.profile = rr[0]; });
    }).catch(function () {});
  }

  /* ---------- модальні вікна ---------- */
  function modal(html, opts) {
    opts = opts || {};
    var wrap = el('<div class="sz-modal" role="dialog" aria-modal="true"><div class="sz-card">' + (opts.closable === false ? "" : '<button type="button" class="sz-x" aria-label="Закрити">×</button>') + html + "</div></div>");
    document.body.appendChild(wrap);
    function close() { wrap.remove(); document.removeEventListener("keydown", onKey); if (opts.onClose) opts.onClose(); }
    function onKey(e) { if (e.key === "Escape" && opts.closable !== false) close(); }
    document.addEventListener("keydown", onKey);
    var x = $(".sz-x", wrap); if (x) x.addEventListener("click", close);
    var f = $("button:not(.sz-x), input, a", $(".sz-card", wrap)); if (f && f.focus) setTimeout(function () { f.focus(); }, 30);
    return { el: wrap, close: close };
  }

  /* Вхід і реєстрація: email + пароль. Згода з умовами - текстом під кнопкою реєстрації. */
  var EYE = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  var IC = {
    key: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#FFD43B" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3M18 5l2 2"/></svg>',
    mail: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#FFD43B" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/></svg>'
  };
  function fld(name, label, type, opts) {
    opts = opts || {};
    var pw = type === "password";
    return '<div class="sz-f"><div class="sz-lb"><label for="sz-' + name + '">' + label + "</label>" + (opts.right || "") + "</div>" +
      '<div class="sz-inp"><input id="sz-' + name + '" name="' + name + '" type="' + type + '" autocomplete="' + (opts.ac || "off") + '"' + (opts.value ? ' value="' + esc(opts.value) + '"' : "") + ">" +
      (pw ? '<button type="button" class="sz-eye" aria-label="Показати пароль">' + EYE + "</button>" : "") + "</div>" +
      '<div class="sz-ferr" data-e="' + name + '" hidden></div>' + (opts.hint ? '<div class="sz-hint">' + opts.hint + "</div>" : "") + "</div>";
  }
  var NEWS = "Надсилати новини Sprint Zero і нові курси. Можна відписатися будь-коли";
  var LEGAL = '<p class="sz-legal">Створюючи акаунт, ти погоджуєшся з <a href="/terms.html" target="_blank">умовами</a> і <a href="/privacy.html" target="_blank">політикою конфіденційності</a></p>';
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }
  function errText(e) {
    var m = (e && e.message || "") + "";
    if (/invalid login credentials/i.test(m)) return "Невірний email або пароль. Перевір розкладку і спробуй ще раз.";
    if (/rate limit|too many|seconds/i.test(m)) return "Забагато спроб. Зачекай хвилину і спробуй ще раз.";
    if (/network|fetch/i.test(m)) return "Немає зв'язку з сервером. Перевір інтернет.";
    return "Щось пішло не так: " + m;
  }

  /* opts: mode "in" | "up" | "forgot"; title/text - свій заголовок для реєстрації в онбордингу; cta; onDone; close */
  function authView(root, opts) {
    var mode = opts.mode || "in", email = opts.email || "";
    function busy(btn, on, label) { btn.disabled = on; btn.classList.toggle("sz-busy", on); btn.innerHTML = on ? '<span class="sz-spin"></span>' : label; }
    function modeLinks(scope) { $$("[data-mode]", scope).forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); var em = $("#sz-email", root); if (em) email = em.value.trim(); mode = a.dataset.mode; render(); }); }); }
    function setErr(name, t) { var e = $('[data-e="' + name + '"]', root); if (!e) return; e.hidden = !t; e.innerHTML = t || ""; modeLinks(e); var i = $("#sz-" + name, root); if (i) i.parentNode.classList.toggle("sz-bad", !!t); }
    function msg(t) { var m = $("[data-msg]", root); m.hidden = !t; m.textContent = t || ""; }
    function bindCommon() {
      $$(".sz-eye", root).forEach(function (b) { b.addEventListener("click", function () { var i = b.previousElementSibling; i.type = i.type === "password" ? "text" : "password"; }); });
      modeLinks(root);
      $$("input", root).forEach(function (i) { i.addEventListener("input", function () { setErr(i.name, ""); }); });
      var f = $("input", root); if (f) setTimeout(function () { (email && $("#sz-password", root) && mode === "in" ? $("#sz-password", root) : f).focus(); }, 30);
    }
    function done(ev) {
      track(ev); flushEvents(true);
      if (opts.close) opts.close();
      if (opts.onDone) opts.onDone();
    }
    function render() {
      var pr = root.previousElementSibling; if (pr && pr.classList.contains("sz-prog")) pr.hidden = mode !== "up";
      if (!SB) { root.innerHTML = '<h2>Вхід недоступний</h2><p class="sz-muted">Не вдалося завантажити вхід. Перевір інтернет і онови сторінку.</p>'; return; }
      if (mode === "in") {
        root.innerHTML = '<h2>З поверненням</h2><p class="sz-muted">Увійди, щоб продовжити з того місця, де зупинився.</p>' +
          '<div class="sz-msg" data-msg hidden></div><form class="sz-form" novalidate>' +
          fld("email", "Email", "email", { ac: "email", value: email }) +
          fld("password", "Пароль", "password", { ac: "current-password", right: '<a href="#" data-mode="forgot">Забув пароль?</a>' }) +
          '<button type="submit" class="sz-btn">Увійти</button></form><div class="sz-sep"></div>' +
          '<p class="sz-sw">Ще немає акаунта? <a href="#" data-mode="up">Зареєструватися</a></p>';
        bindCommon();
        $("form", root).addEventListener("submit", function (e) {
          e.preventDefault(); msg("");
          var em = $("#sz-email", root).value.trim(), pw = $("#sz-password", root).value, btn = $(".sz-btn", root);
          if (!validEmail(em)) return setErr("email", "Перевір email: схоже, в ньому помилка");
          if (!pw) return setErr("password", "Введи пароль");
          busy(btn, true); track("login_click");
          SB.auth.signInWithPassword({ email: em, password: pw }).then(function (r) {
            if (r.error) { busy(btn, false, "Увійти"); msg(errText(r.error)); $("#sz-password", root).parentNode.classList.add("sz-bad"); return; }
            done("login");
          });
        });
      } else if (mode === "up") {
        root.innerHTML = '<h2>' + (opts.title || "Створи акаунт") + '</h2><p class="sz-muted">' + (opts.text || "Курс безкоштовний. Прогрес і відповіді збережуться, і ти продовжиш з будь-якого пристрою.") + "</p>" +
          '<div class="sz-msg" data-msg hidden></div><form class="sz-form" novalidate>' +
          fld("name", "Ім'я і прізвище", "text", { ac: "name", hint: "Так буде написано у твоєму сертифікаті" }) +
          fld("email", "Email", "email", { ac: "email", value: email }) +
          fld("password", "Пароль", "password", { ac: "new-password", hint: "Щонайменше 8 символів" }) +
          '<label class="sz-check"><input type="checkbox" data-mkt><span>' + NEWS + "</span></label>" +
          '<button type="submit" class="sz-btn">' + (opts.cta || "Створити акаунт") + "</button>" + LEGAL + "</form><div class=\"sz-sep\"></div>" +
          '<p class="sz-sw">Вже є акаунт? <a href="#" data-mode="in">Увійти</a></p>';
        bindCommon();
        $("form", root).addEventListener("submit", function (e) {
          e.preventDefault(); msg("");
          var nm = $("#sz-name", root).value.trim().replace(/\s+/g, " "), em = $("#sz-email", root).value.trim(), pw = $("#sz-password", root).value, btn = $(".sz-btn", root), bad = false;
          if (nm.length < 2) { setErr("name", "Вкажи ім'я і прізвище"); bad = true; }
          if (!validEmail(em)) { setErr("email", "Перевір email: схоже, в ньому помилка"); bad = true; }
          if (pw.length < 8) { setErr("password", "Замало символів: потрібно щонайменше 8"); bad = true; }
          if (bad) return;
          var label = opts.cta || "Створити акаунт";
          busy(btn, true); track("signup_click");
          jset("sz-consent", { terms: true, marketing: $("[data-mkt]", root).checked, at: new Date().toISOString() });
          SB.auth.signUp({ email: em, password: pw, options: { data: { full_name: nm } } }).then(function (r) {
            var u = r.data && r.data.user;
            if (r.error && /already|registered|exists/i.test(r.error.message)) { busy(btn, false, label); email = em; return setErr("email", 'Цей email вже зареєстрований. <a href="#" data-mode="in">Увійти</a>'); }
            if (r.error) { busy(btn, false, label); return msg(errText(r.error)); }
            if (u && u.identities && !u.identities.length) { busy(btn, false, label); email = em; return setErr("email", 'Цей email вже зареєстрований. <a href="#" data-mode="in">Увійти</a>'); }
            if (!r.data.session) { busy(btn, false, label); return msg("Акаунт створено, але не вдалося увійти. Спробуй увійти ще раз."); }
            done("signup_done");
          });
        });
      } else if (mode === "forgot") {
        root.innerHTML = '<div class="sz-icon">' + IC.key + '</div><h2>Відновлення пароля</h2><p class="sz-muted">Вкажи email, з яким реєструвався. Надішлемо посилання, щоб задати новий пароль.</p>' +
          '<div class="sz-msg" data-msg hidden></div><form class="sz-form" novalidate>' + fld("email", "Email", "email", { ac: "email", value: email }) +
          '<button type="submit" class="sz-btn">Надіслати посилання</button></form><p class="sz-sw"><a href="#" data-mode="in">Повернутися до входу</a></p>';
        bindCommon();
        $("form", root).addEventListener("submit", function (e) {
          e.preventDefault(); msg("");
          var em = $("#sz-email", root).value.trim(), btn = $(".sz-btn", root);
          if (!validEmail(em)) return setErr("email", "Перевір email: схоже, в ньому помилка");
          busy(btn, true); email = em;
          sendReset(em).then(function (r) {
            if (r.error) { busy(btn, false, "Надіслати посилання"); return msg(errText(r.error)); }
            track("reset_sent"); mode = "sent"; render();
          });
        });
      } else if (mode === "sent") {
        root.innerHTML = '<div class="sz-icon">' + IC.mail + '</div><h2>Перевір пошту</h2><p class="sz-muted">Ми надіслали посилання на <b>' + esc(email) + "</b>. Лист приходить за кілька хвилин. Якщо його немає, зазирни в «Спам».</p>" +
          '<button type="button" class="sz-btn" data-mode="in">Повернутися до входу</button><p class="sz-sw" data-again></p>';
        bindCommon();
        var left = 60, again = $("[data-again]", root);
        (function tick() {
          if (!root.isConnected || mode !== "sent") return;
          if (left > 0) { again.textContent = "Не прийшов лист? Надіслати ще раз можна через 0:" + ("0" + left).slice(-2); left--; setTimeout(tick, 1000); }
          else { again.innerHTML = 'Не прийшов лист? <a href="#">Надіслати ще раз</a>'; $("a", again).addEventListener("click", function (e) { e.preventDefault(); sendReset(email); left = 60; tick(); }); }
        })();
      }
    }
    render();
  }
  function sendReset(em) { return SB.auth.resetPasswordForEmail(em, { redirectTo: location.origin + location.pathname }); }

  function openAuth(o) {
    o = o || {};
    if (typeof o === "string") o = { mode: o };
    var m = modal('<div class="sz-auth"></div>', { onClose: o.onClose });
    authView($(".sz-auth", m.el), { mode: o.mode || (B.rawGet("sz-was-user") ? "in" : "up"), onDone: o.onDone, close: m.close });
    track("auth_open"); return m;
  }
  /* Новий пароль після переходу з листа */
  function openNewPassword(change) {
    var cta = change ? "Зберегти пароль" : "Зберегти і увійти";
    var m = modal('<div class="sz-auth"><h2>' + (change ? "Змінити пароль" : "Новий пароль") + '</h2><p class="sz-muted">Для акаунта <b>' + esc(SZ.user && SZ.user.email || "") + "</b>." + (change ? "" : " Після збереження ти одразу увійдеш.") + "</p>" +
      '<div class="sz-msg" data-msg hidden></div><form class="sz-form" novalidate>' + fld("password", "Новий пароль", "password", { ac: "new-password", hint: "Щонайменше 8 символів" }) +
      fld("password2", "Ще раз", "password", { ac: "new-password" }) + '<button type="submit" class="sz-btn">' + cta + "</button></form></div>");
    var root = $(".sz-auth", m.el);
    $$(".sz-eye", root).forEach(function (b) { b.addEventListener("click", function () { var i = b.previousElementSibling; i.type = i.type === "password" ? "text" : "password"; }); });
    function setErr(n, t) { var e = $('[data-e="' + n + '"]', root); e.hidden = !t; e.textContent = t || ""; $("#sz-" + n, root).parentNode.classList.toggle("sz-bad", !!t); }
    $("form", root).addEventListener("submit", function (e) {
      e.preventDefault();
      var a = $("#sz-password", root).value, b = $("#sz-password2", root).value, btn = $(".sz-btn", root);
      setErr("password", ""); setErr("password2", "");
      if (a.length < 8) return setErr("password", "Замало символів: потрібно щонайменше 8");
      if (a !== b) return setErr("password2", "Паролі не збігаються");
      btn.disabled = true; btn.innerHTML = '<span class="sz-spin"></span>';
      SB.auth.updateUser({ password: a }).then(function (r) {
        if (r.error) { btn.disabled = false; btn.textContent = cta; var mm = $("[data-msg]", root); mm.hidden = false; mm.textContent = errText(r.error); return; }
        track("password_reset_done"); m.close();
      });
    });
  }
  SZ.openAuth = openAuth;

  /* ---------- онбординг ---------- */
  var Q = [
    /* [значення в базі, текст на кнопці]: значення лишаються старими, щоб не ламати статистику в адмінці */
    { k: "role", q: "Хто ти зараз?", o: [["Студент(ка)", "Навчаюсь"], ["Переходжу з іншої професії", "Переходжу з іншої професії"], ["Початківець у продакті", "Початківець у продакті"], ["Працюю поруч із продуктом: дизайн, розробка, маркетинг", "Працюю поруч із продуктом: дизайн, розробка, маркетинг"], ["Просто цікаво", "Просто цікаво"]] },
    { k: "goal", q: "Яка твоя головна ціль?", o: [["Знайти першу роботу продактом", "Знайти першу роботу продактом"], ["Рости в поточній ролі", "Рости в поточній ролі"], ["Розібратися, чим займається продакт", "Розібратися, чим займається продакт"], ["Запустити власний продукт", "Запустити власний продукт"]] },
    { k: "hours", q: "Скільки годин на тиждень є на курс?", seg: true, o: [["До 2 годин", "До 2"], ["2-4 години", "2-4"], ["4-6 годин", "4-6"], ["Більше 6 годин", "6+"]] }
  ];
  function progressCount() { var p = jget("pmz-progress-v1", {}); return Object.keys((p && p.done) || {}).length; }
  function needOnboarding() { return course === "pm" && !B.viewAs && !B.rawGet("sz-onboarding") && !(SZ.profile && SZ.profile.onboarding && Object.keys(SZ.profile.onboarding).length) && progressCount() === 0; }

  function runOnboarding(then, onClose) {
    var answers = {}, step = 0;
    var m = modal('<div data-ob></div>', { onClose: function () { track("onboarding_close", { props: { step: step } }); if (onClose) onClose(); } });
    var box = $("[data-ob]", m.el);
    track("onboarding_start");
    function render() {
      var prog = '<div class="sz-prog" aria-hidden="true">' + [0, 1, 2].map(function (i) { return "<i" + (i <= step ? ' class="on"' : "") + "></i>"; }).join("") + "</div>";
      if (step === 0) {
        box.innerHTML = prog + '<h2>Продакт з нуля: що на тебе чекає</h2>' +
          '<ol class="sz-nums"><li><span>01</span><div><b>12 тижнів, 36 уроків.</b> Щотижня два уроки теорії і практика.</div></li>' +
          '<li><span>02</span><div><b>3-4 години на тиждень.</b> Проходиш у своєму темпі.</div></li>' +
          '<li><span>03</span><div><b>Продукт «Слот».</b> Весь курс ти продакт сервісу запису в барбершопи.</div></li>' +
          '<li><span>04</span><div><b>На виході</b> портфоліо з 12 артефактів і сертифікат.</div></li></ol>' +
          '<button type="button" class="sz-btn" data-go>Далі</button>';
        $("[data-go]", box).addEventListener("click", function () { step = 1; render(); });
      } else if (step === 1) {
        box.innerHTML = prog + '<h2>Розкажи трохи про себе</h2><p class="sz-muted">Відповіді бачить тільки автор курсу.</p>' +
          Q.map(function (q) {
            return '<fieldset class="sz-q' + (q.seg ? " sz-seg" : "") + '"><legend>' + q.q + '</legend><div class="sz-opts">' + q.o.map(function (o) {
              return '<button type="button" class="sz-opt" data-k="' + q.k + '" data-v="' + esc(o[0]) + '" aria-pressed="false"><i></i>' + esc(o[1]) + "</button>";
            }).join("") + "</div></fieldset>";
          }).join("") +
          '<div class="sz-row"><button type="button" class="sz-btn" data-go disabled>Далі</button><button type="button" class="sz-plain" data-skip>Пропустити</button></div>';
        var go = $("[data-go]", box);
        $$(".sz-opt", box).forEach(function (b) {
          b.addEventListener("click", function () {
            $$('.sz-opt[data-k="' + b.dataset.k + '"]', box).forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
            b.setAttribute("aria-pressed", "true"); answers[b.dataset.k] = b.dataset.v;
            go.disabled = Q.some(function (q) { return !answers[q.k]; });
          });
        });
        function finish(skipped) {
          answers.at = new Date().toISOString(); if (skipped) answers.skipped = true;
          jset("sz-onboarding", answers);
          track("onboarding_done", { props: answers });
          if (SZ.user) fetch(REST + "profiles?id=eq." + SZ.user.id, { method: "PATCH", headers: headers(), body: JSON.stringify({ onboarding: answers }) });
          step = 2; render();
        }
        go.addEventListener("click", function () { finish(false); });
        $("[data-skip]", box).addEventListener("click", function () { finish(true); });
      } else {
        if (SZ.user) { m.close(); if (then) then(); return; }
        box.innerHTML = prog + '<div class="sz-auth"></div>';
        authView($(".sz-auth", box), { mode: "up", title: "Останній крок: акаунт", text: "Щоб прогрес і відповіді не загубились, а наприкінці ти отримав сертифікат.", cta: "Створити акаунт і почати", close: m.close, onDone: then });
      }
    }
    render();
  }

  /* Вхід обов'язковий тільки для уроків: сторінки про курс відкриті всім */
  function unlock() { document.documentElement.classList.remove("sz-lock"); }
  function courseHome() { return (C.courses && C.courses[course] && C.courses[course].path) || "/"; }
  function needLogin() { return !!(SB && !SZ.user && !B.viewAs); }
  /* після закриття вікна: якщо так і не увійшли, повертаємо на головну курсу */
  function homeIfGuest() { setTimeout(function () { SB.auth.getSession().then(function (r) { if (!(r.data && r.data.session)) location.href = courseHome(); }); }, 50); }
  function gateLesson(go) {
    if (course === "pm" && needOnboarding()) runOnboarding(go, homeIfGuest);
    else openAuth({ onDone: go, onClose: homeIfGuest });
  }
  function initOnboardingHooks() {
    if (!course || B.viewAs) { unlock(); return; }
    if (lessonId) {
      if (needLogin()) { gateLesson(function () { unlock(); if (course === "pm") maybeTips(); }); return; }
      unlock();
      if (course === "pm" && needOnboarding()) runOnboarding(function () { maybeTips(); });
      return;
    }
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href*="lessons/"]');
      if (!a) return;
      var ob = course === "pm" && needOnboarding();
      if (!needLogin() && !ob) return;
      e.preventDefault();
      var go = function () { location.href = a.href; };
      if (ob) runOnboarding(go); else openAuth({ onDone: go });
    }, true);
  }

  /* ---------- підказки по інтерфейсу (перший урок) ---------- */
  function maybeTips() {
    if (lessonId !== "01-1" || B.viewAs || B.rawGet("sz-tips")) return;
    var tips = [
      { sel: "#ls-steps", t: "Урок поділений на 4 кроки. Смужка показує, де ти зараз. Можна повертатися до будь-якого кроку." },
      { sel: ".wb-fab", t: "Виділи будь-який текст в уроці, щоб підсвітити його або додати коментар. Тут - усі твої нотатки до уроку." },
      { sel: ".sz-acct", t: "Тут твій акаунт. Відповіді й прогрес зберігаються автоматично. Наприкінці кожного уроку - коротка оцінка: вона дуже допомагає покращувати курс." }
    ];
    var i = 0, pop = null;
    function show() {
      if (pop) pop.remove();
      var tip = tips[i];
      while (tip && !$(tip.sel)) { i++; tip = tips[i]; }
      if (!tip) { B.rawSet("sz-tips", "1"); return; }
      var target = $(tip.sel), r = target.getBoundingClientRect();
      pop = el('<div class="sz-tip" role="dialog" aria-live="polite"><p>' + tip.t + '</p><div class="sz-actions"><span class="sz-small">' + (i + 1) + " з " + tips.length + '</span><button type="button" class="btn sm" data-n>' + (i === tips.length - 1 ? "Зрозуміло" : "Далі") + "</button></div></div>");
      document.body.appendChild(pop);
      var top = r.bottom + 10, left = Math.max(12, Math.min(window.innerWidth - pop.offsetWidth - 12, r.left));
      if (top + pop.offsetHeight > window.innerHeight - 12) top = Math.max(12, r.top - pop.offsetHeight - 10);
      pop.style.top = top + "px"; pop.style.left = left + "px";
      target.classList.add("sz-glow"); setTimeout(function () { target.classList.remove("sz-glow"); }, 2400);
      $("[data-n]", pop).addEventListener("click", function () { i++; if (i >= tips.length) { pop.remove(); B.rawSet("sz-tips", "1"); track("tips_done"); } else show(); });
    }
    setTimeout(show, 600);
  }

  /* ---------- акаунт у шапці ---------- */
  function renderAccount() {
    var host = $(".hd .in") || $(".ls-bar") || $(".s-head .s-right") || $(".s-head .s-nav");
    if (!host) return;
    var old = $(".sz-acct"); if (old) old.remove();
    var siteNav = !!host.closest(".s-head");
    if (siteNav) {
      /* сторінки платформи: кнопка «Почати безкоштовно» → меню акаунта або «Увійти» */
      var cta = $(":scope > a.s-btn.y", host) || $(":scope > button.s-btn.y", host);
      if (SZ.user) { if (cta) cta.hidden = true; }
      else {
        if (cta && B.rawGet("sz-was-user")) {
          var login = el('<button type="button" class="s-btn y" style="min-height:40px">Увійти</button>');
          cta.replaceWith(login);
          login.addEventListener("click", function () { openAuth("in"); });
        }
        return;
      }
    }
    var box = el('<div class="sz-acct"></div>');
    if (SZ.user) {
      var name = (SZ.profile && SZ.profile.full_name) || SZ.user.email || "Акаунт";
      var ini = esc(name.trim().charAt(0).toUpperCase());
      var I = function (d) { return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>"; };
      var MI = {
        book: I('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M8 7h7"/>'),
        cert: I('<circle cx="12" cy="9" r="5"/><path d="M9 13.5 8 21l4-2 4 2-1-7.5"/>'),
        tg: I('<path d="M21 4 3 11l6 2 2 6 3-4 5 4z"/><path d="m9 13 8-6"/>'),
        key: I('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>'),
        adm: I('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
        out: I('<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10"/>')
      };
      /* прогрес курсів з localStorage: показуємо курси, які людина почала (PM - завжди) */
      var courses = [{ k: "pmz", n: "Продакт з нуля", href: "/pm/", total: 36, always: true }, { k: "sqlz", n: "SQL з нуля", href: "/sql/" }, { k: "biz", n: "BI-аналітик з нуля", href: "/bi/" }]
        .map(function (c) { var d = (jget(c.k + "-progress-v1") || {}).done || {}; c.done = Object.keys(d).filter(function (x) { return d[x]; }).length; return c; })
        .filter(function (c) { return c.always || c.done > 0; });
      var cHtml = courses.map(function (c) {
        var pct = c.total ? Math.round(100 * c.done / c.total) : 0;
        return '<a role="menuitem" class="sz-mc" href="' + c.href + '"><span class="t">' + c.n + "<small>" + (c.total ? c.done + " з " + c.total : c.done + " пройдено") + "</small></span>" +
          (c.total ? '<span class="sz-bar"><i style="width:' + pct + '%"></i></span>' : "") + "</a>";
      }).join("");
      box.innerHTML = '<button type="button" class="sz-avatar" aria-haspopup="menu" aria-expanded="false" title="' + esc(name) + '">' + ini + "</button>" +
        '<div class="sz-menu" role="menu" hidden>' +
        '<div class="sz-mh"><span class="sz-avatar sz-av-lg" aria-hidden="true">' + ini + "</span><div><b>" + esc(name) + "</b><span>" + esc(SZ.user.email || "") + "</span></div></div>" +
        '<div class="sz-ms">Мої курси</div>' + cHtml + '<div class="sz-msep"></div>' +
        '<a role="menuitem" class="sz-mi" href="/pm/zoshyt.html">' + MI.book + "Мій зошит</a>" +
        '<a role="menuitem" class="sz-mi" href="/certificates/">' + MI.cert + 'Сертифікати<span class="n" data-certs></span></a>' +
        (C.telegramGroup ? '<a role="menuitem" class="sz-mi" href="' + esc(C.telegramGroup) + '" target="_blank" rel="noopener" data-tg>' + MI.tg + "Група в Telegram</a>" : "") +
        '<button type="button" role="menuitem" class="sz-mi" data-pass>' + MI.key + "Змінити пароль</button>" +
        (SZ.profile && SZ.profile.is_admin ? '<a role="menuitem" class="sz-mi" href="/admin/">' + MI.adm + '<span>Панель автора<small class="sz-only">Бачиш тільки ти</small></span></a>' : "") +
        '<div class="sz-msep"></div><div class="sz-sync"><i></i><span data-status>Прогрес збережено в акаунті</span></div>' +
        '<button type="button" role="menuitem" class="sz-mi sz-out" data-logout>' + MI.out + "Вийти</button></div>";
      var btn = $(".sz-avatar", box), menu = $(".sz-menu", box), certsAsked = false;
      btn.addEventListener("click", function (e) {
        e.stopPropagation(); menu.hidden = !menu.hidden; btn.setAttribute("aria-expanded", String(!menu.hidden));
        if (!menu.hidden && !certsAsked) {
          certsAsked = true;
          fetch(REST + "certificates?select=id&user_id=eq." + SZ.user.id, { headers: headers() }).then(function (r) { return r.json(); }).then(function (l) { if (Array.isArray(l) && l.length) $("[data-certs]", box).textContent = l.length; }).catch(function () {});
        }
      });
      $("[data-tg]", box) && $("[data-tg]", box).addEventListener("click", function () { track("tg_group_click"); });
      $("[data-pass]", box).addEventListener("click", function () { menu.hidden = true; openNewPassword(true); });
      document.addEventListener("click", function (e) { if (!box.contains(e.target)) { menu.hidden = true; btn.setAttribute("aria-expanded", "false"); } });
      $("[data-logout]", box).addEventListener("click", logout);
      statusEl = $("[data-status]", box);
    } else {
      box.innerHTML = '<button type="button" class="sz-login">Увійти</button>';
      $(".sz-login", box).addEventListener("click", function () { openAuth("in"); });
    }
    if (host.classList.contains("ls-bar")) host.insertBefore(box, $("#ls-count", host) || null); else host.appendChild(box);
    var ft = $(".ft .in span:last-child") || $(".site-footer .wrap span:last-child");
    if (ft && /браузері/.test(ft.textContent)) ft.textContent = SZ.user ? "Прогрес зберігається в акаунті" : "Прогрес зберігається в цьому браузері. Увійди, щоб не загубити його";
  }

  function logout() {
    flushAll();
    var go = function () {
      pmzKeys().forEach(function (k) { B.rawRemove(k); });
      [OWNER, VER].forEach(B.rawRemove);
      location.reload();
    };
    pushNow().then(function () { return SB.auth.signOut(); }).then(go, go);
  }

  /* ---------- нагадування увійти ---------- */
  function maybeNudge() {
    if (SZ.user || B.viewAs || sessionStorage.getItem("sz-nudged") || !lessonId) return;
    var wb = jget("pmz-workbook-v1", {}), n = 0;
    Object.keys(wb.fields || {}).forEach(function (l) { n += Object.keys(wb.fields[l]).length; });
    if (n < 3 && progressCount() < 1) return;
    sessionStorage.setItem("sz-nudged", "1");
    var bar = el('<div class="sz-nudge" role="status"><span>' + ICON.cloud + ' Твої відповіді зберігаються лише в цьому браузері. Увійди, щоб не загубити їх.</span><button type="button" class="btn sm" data-in>Увійти</button><button type="button" class="sz-x" aria-label="Закрити">×</button></div>');
    document.body.appendChild(bar);
    $("[data-in]", bar).addEventListener("click", function () { bar.remove(); openAuth(); });
    $(".sz-x", bar).addEventListener("click", function () { bar.remove(); });
  }

  /* ---------- самоперевірка: еталон після власної відповіді ---------- */
  function weekOf(lid) { return lid ? String(+lid.split("-")[0]) : null; }
  function discussUrl() { var w = weekOf(lessonId); return (course === "pm" && C.telegramTopics && C.telegramTopics[w]) || C.telegramGroup || null; }
  function initSelfCheck() {
    if (!lessonId) return;
    $$("details.more").forEach(function (d) {
      var sum = $("summary", d);
      if (!sum || !/Самоперевірка|Еталон/i.test(sum.textContent)) return;
      var scope = d.closest(".screen") || d.parentElement;
      var fields = $$("[data-field]", scope).filter(function (f) { return !d.contains(f); });
      if (!fields.length || B.viewAs) { addDiscuss(d); return; }
      var hint = el('<span class="sz-lock">' + ICON.lock + " Відкриється після твоєї відповіді вище</span>");
      sum.appendChild(hint);
      function filled() { return fields.some(function (f) { return (f.value || "").trim().length >= 3; }); }
      function paint() { var ok = filled(); d.classList.toggle("sz-locked", !ok); hint.hidden = ok; }
      paint();
      fields.forEach(function (f) { f.addEventListener("input", paint); });
      sum.addEventListener("click", function (e) {
        if (!filled()) { e.preventDefault(); hint.classList.remove("sz-shake"); void hint.offsetWidth; hint.classList.add("sz-shake"); var f = fields.find(function (x) { return !(x.value || "").trim(); }) || fields[0]; if (f && f.focus) f.focus(); }
        else if (!d.open) track("selfcheck_open", { props: { screen: scope.id || null } });
      });
      addDiscuss(d);
    });
  }
  /* розбір автора в практичному уроці відкривається після власної роботи */
  var REVIEW_MIN = { "01-3": 11, "02-3": 10, "03-3": 10, "04-3": 11, "05-3": 9, "06-3": 7, "07-3": 6, "08-3": 25, "09-3": 6, "10-3": 3, "11-3": 6, "12-3": 6 };
  function initReviewGate() {
    if (course !== "pm" || !lessonId || !REVIEW_MIN[lessonId] || B.viewAs) return;
    var screens = $$('.screen[data-name="Розбір"], .screen[data-name^="Приклад"]');
    if (!screens.length) return;
    var all = $$(".screen"), first = all.indexOf(screens[0]);
    var before = all.slice(0, first).filter(function (s) { return +s.dataset.step > 0; });
    var step = before.length ? +before[before.length - 1].dataset.step : +screens[0].dataset.step;
    var fields = before.reduce(function (a, s) { return a.concat($$("[data-field]", s)); }, []);
    var need = Math.min(REVIEW_MIN[lessonId], fields.length);
    if (!need) return;
    var notes = screens.map(function (scr) {
      var n = el('<div class="sz-gate"><span class="label">' + ICON.lock + ' Розбір автора</span><b>Спершу зроби свою частину</b><p>Розбір і приклад автора відкриються, коли ти заповниш свої відповіді. Так ти порівняєш власне рішення з прикладом, а не просто перепишеш його.</p><p class="sz-small" data-cnt></p><button type="button" class="btn sm" data-jump="' + step + '">Повернутися до завдання</button></div>');
      scr.insertBefore(n, scr.firstChild);
      return n;
    });
    function filled() { return fields.filter(function (f) { return (f.value || "").trim().length >= 3; }).length; }
    function paint() {
      var have = filled(), open = have >= need;
      screens.forEach(function (scr, i) { scr.classList.toggle("sz-gated", !open); notes[i].hidden = open; $("[data-cnt]", notes[i]).textContent = "Заповнено " + have + " з " + need + " потрібних полів."; });
    }
    paint();
    fields.forEach(function (f) { f.addEventListener("input", paint); });
    var was = filled() >= need;
    fields.forEach(function (f) { f.addEventListener("input", function () { if (!was && filled() >= need) { was = true; track("review_unlocked"); } }); });
  }
  function addDiscuss(d) {
    var url = discussUrl(); if (!url) return;
    var body = $("div", d) || d;
    body.appendChild(el('<p class="sz-discuss"><a class="btn ghost sm" target="_blank" rel="noopener" href="' + esc(url) + '">Обговорити в групі тижня ' + weekOf(lessonId) + "</a></p>"));
    $(".sz-discuss a", body).addEventListener("click", function () { track("discuss_click"); });
  }

  /* ---------- фідбек ---------- */
  function initFeedback() {
    if (!lessonId || B.viewAs) return;
    var done = $("#done-btn"); if (!done) return;
    var host = done.parentElement;
    var isPractice = /-3$/.test(lessonId), week = weekOf(lessonId);
    var blocks = [isPractice ? { scope: "week", ref: week, title: "Як тобі тиждень " + week + "?", scale: 5 } : { scope: "lesson", ref: lessonId, title: "Як тобі цей урок?", scale: 5 }];
    if (course === "pm" && lessonId === "12-3") blocks.push({ scope: "final", ref: "pm", title: "Наскільки ймовірно, що ти порекомендуєш курс другу?", scale: 10 });
    blocks.forEach(function (b) {
      var sentKey = "sz-fb-" + (course && course !== "pm" ? course + "-" : "") + b.scope + "-" + b.ref;
      var nums = []; for (var i = b.scale === 10 ? 0 : 1; i <= b.scale; i++) nums.push(i);
      var box = el('<div class="sz-fb" data-scope="' + b.scope + '"><span class="label">Твій відгук</span><b class="sz-fb-t">' + b.title + "</b>" +
        '<div class="sz-rate" role="radiogroup" aria-label="Оцінка">' + nums.map(function (n) { return '<button type="button" role="radio" aria-checked="false" data-r="' + n + '">' + n + "</button>"; }).join("") + "</div>" +
        '<div class="sz-rate-legend"><span>' + (b.scale === 10 ? "Точно ні" : "Погано") + "</span><span>" + (b.scale === 10 ? "Точно так" : "Чудово") + "</span></div>" +
        '<label class="sz-small" for="fb-' + b.scope + '">Що було незрозуміло або що варто покращити? (за бажанням)</label>' +
        '<textarea id="fb-' + b.scope + '" rows="3" class="wb-ignore"></textarea>' +
        '<div class="sz-actions"><button type="button" class="btn sm" data-send disabled>Надіслати</button><span class="sz-small" data-msg></span></div></div>');
      host.appendChild(box);
      if (B.rawGet(sentKey)) { box.innerHTML = '<span class="label">Твій відгук</span><p class="sz-thanks">Дякуємо за відгук! Він допомагає робити курс кращим.</p>'; return; }
      var rating = null, send = $("[data-send]", box), msg = $("[data-msg]", box), ta = $("textarea", box);
      $$("[data-r]", box).forEach(function (btn) {
        btn.addEventListener("click", function () {
          rating = +btn.dataset.r; send.disabled = false;
          $$("[data-r]", box).forEach(function (x) { x.setAttribute("aria-checked", String(x === btn)); });
        });
      });
      send.addEventListener("click", function () {
        if (!SZ.user) {
          sessionStorage.setItem("sz-fb-draft", JSON.stringify({ scope: b.scope, rating: rating, comment: ta.value }));
          openAuth({ title: "Увійди, щоб надіслати відгук", text: "Відгук прив'язується до акаунту, щоб ми могли зрозуміти, на якому етапі курсу ти зараз. Твій прогрес теж збережеться." });
          return;
        }
        send.disabled = true; msg.textContent = "Надсилаю…";
        fetch(REST + "feedback", { method: "POST", headers: headers({ Prefer: "return=minimal" }), body: JSON.stringify({ user_id: SZ.user.id, course: course || "pm", scope: b.scope, ref: b.ref, rating: rating, comment: ta.value.trim() || null }) })
          .then(function (r) {
            if (!r.ok) throw 0;
            B.rawSet(sentKey, "1"); track("feedback_sent", { props: { scope: b.scope, rating: rating } });
            box.innerHTML = '<span class="label">Твій відгук</span><p class="sz-thanks">Дякуємо за відгук! Він допомагає робити курс кращим.</p>';
          })
          .catch(function () { send.disabled = false; msg.textContent = "Не вдалося надіслати. Спробуй ще раз."; });
      });
      try {
        var dr = JSON.parse(sessionStorage.getItem("sz-fb-draft") || "null");
        if (dr && dr.scope === b.scope) { ta.value = dr.comment || ""; var rb = $('[data-r="' + dr.rating + '"]', box); if (rb) rb.click(); sessionStorage.removeItem("sz-fb-draft"); }
      } catch (e) {}
    });
    if (course === "pm" && lessonId === "12-3") host.appendChild(el('<a class="btn" href="/certificates/">Отримати сертифікат</a>'));
  }

  /* ---------- режим перегляду адміном ---------- */
  function initViewAs() {
    if (!B.viewAs) return;
    var bar = el('<div class="sz-viewbar" role="status">Перегляд як <b>' + esc(B.viewAs.name || "студент") + '</b> · тільки читання <button type="button" class="btn sm">Вийти з перегляду</button></div>');
    document.body.appendChild(bar);
    $("button", bar).addEventListener("click", function () { sessionStorage.removeItem("sz-viewas"); location.href = "/admin/#u=" + B.viewAs.uid; });
    function lock() { $$("textarea, input, select").forEach(function (x) { if (!x.closest(".sz-viewbar")) { x.readOnly = true; if (x.type === "checkbox" || x.type === "radio") x.disabled = true; } }); }
    lock(); setTimeout(lock, 800);
    $$("details.more").forEach(function (d) { d.open = true; });
  }

  /* ---------- старт ---------- */
  function start(session) {
    SZ.session = session || null; SZ.user = session ? session.user : null;
    var p = SZ.user ? afterLogin() : Promise.resolve();
    return p.then(function () {
      renderAccount();
      if (SZ.user && !B.viewAs) return initialSync();
    });
  }

  /* ---------- підвал: окремий скрипт, щоб працював і на сторінках без app.js ---------- */
  if (!window.SZFooterDone) { var fs = document.createElement("script"); fs.src = "/assets/sz/footer.js?v=3"; document.body.appendChild(fs); }
  if (!/^\/admin\//.test(location.pathname)) { var cs = document.createElement("script"); cs.src = "/assets/sz/chat.js?v=4"; document.body.appendChild(cs); }

  initViewAs();
  initSelfCheck();
  initReviewGate();
  initFeedback();
  var firstUtm = jget("sz-utm") || {};
  track("page_view", { props: { path: location.pathname, ref: document.referrer ? document.referrer.slice(0, 120) : null, src: firstUtm.utm_source ? (firstUtm.utm_source + (firstUtm.utm_medium ? " / " + firstUtm.utm_medium : "")).slice(0, 60) : null } });
  setInterval(function () { if (B.events.length) flushEvents(); }, 5000);

  if (!SB) { unlock(); renderAccount(); initOnboardingHooks(); readyResolve(SZ); return; }
  SB.auth.getSession().then(function (r) {
    var s = r.data && r.data.session;
    if (location.search.indexOf("code=") >= 0) { try { history.replaceState(null, "", location.pathname + location.hash); } catch (e) {} if (s) track("login", { props: {} }); }
    return start(s);
  }).then(function () { readyResolve(SZ); initOnboardingHooks(); maybeNudge(); if (!needOnboarding()) maybeTips(); }, function () { readyResolve(SZ); });
  SB.auth.onAuthStateChange(function (ev, s) {
    if (ev === "TOKEN_REFRESHED") SZ.session = s;
    if (ev === "SIGNED_IN" && !SZ.user && s) start(s);
    if (ev === "PASSWORD_RECOVERY") SZ.ready.then(function () { if (SZ.user) openNewPassword(); });
  });
})();
