/* Sprint Zero: спільний підвал. Замінює старий footer на сторінках платформи й курсів (не в уроках). */
(function () {
  if (window.SZFooterDone) return; window.SZFooterDone = true;
  var C = window.SZ_CONFIG || {};
  function $(s) { return document.querySelector(s); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function el(html) { var t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstChild; }

  
  function renderFooter() {
    var old = $("footer.s-foot") || $("footer.ft") || $("footer.site-footer");
    if (!old || document.body.dataset.lesson) return;
    if (!$("#szf-css")) {
      var st = document.createElement("style"); st.id = "szf-css";
      st.textContent = ".szf{background:#0C0B09;color:#F4F1EA;border-top:1px solid #222;font:15px/1.55 Manrope,system-ui,sans-serif;margin-top:64px}" +
        ".szf a{color:#D9D5CC;text-decoration:none}.szf a:hover{color:#FFD43B}" +
        ".szf-in{width:min(1152px,calc(100% - 48px));margin:0 auto;padding:56px 0 0}" +
        ".szf-grid{display:grid;grid-template-columns:1.6fr 1fr 1fr 1fr;gap:40px}" +
        ".szf-brand{display:flex;flex-direction:column;gap:14px;padding-right:24px}" +
        ".szf-logo{display:inline-flex;align-items:center;gap:10px;color:#F4F1EA!important;font:800 17px Unbounded,sans-serif}" +
        ".szf-mark{width:30px;height:30px;border-radius:50%;border:4px solid #FFD43B;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center}" +
        ".szf-mark i{width:4px;height:12px;background:#FFD43B;border-radius:2px;transform:rotate(35deg)}" +
        ".szf p{margin:0;color:#D9D5CC}.szf .szf-note{font-size:13px;color:#8E8A82}" +
        ".szf nav{display:flex;flex-direction:column;gap:12px}" +
        ".szf h4{margin:0 0 2px;font:700 14px Manrope,sans-serif;letter-spacing:0;color:#FFD43B}" +
        ".szf-soc a{display:inline-flex;align-items:center;gap:10px}" +
        ".szf-ic{width:24px;height:24px;border-radius:7px;display:inline-flex;align-items:center;justify-content:center;flex:none}" +
        ".szf-ic svg{width:14px;height:14px}" +
        ".szf-bot{margin-top:48px;border-top:1px solid #222;padding:22px 0;display:flex;flex-wrap:wrap;gap:12px 24px;justify-content:space-between;font-size:14px;color:#8E8A82}" +
        ".szf-bot span:last-child{display:flex;flex-wrap:wrap;gap:6px 20px}.szf-bot a{color:#8E8A82}" +
        "@media(max-width:900px){.szf-grid{grid-template-columns:1fr 1fr}.szf-brand{grid-column:1/-1;padding:0}}" +
        "@media(max-width:520px){.szf-grid{grid-template-columns:1fr;gap:32px}.szf nav a{padding:4px 0}}";
      document.head.appendChild(st);
    }
    var tg = C.telegramChannel || "#", ig = C.instagram || "#", th = C.threads || "#";
    var ext = ' target="_blank" rel="noopener"';
    var f = el('<footer class="szf"><div class="szf-in"><div class="szf-grid">' +
      '<div class="szf-brand"><a class="szf-logo" href="/"><span class="szf-mark" aria-hidden="true"><i></i></span>SPRINT ZERO ACADEMY</a>' +
      '<p>Практичні курси для старту в IT. Вчимося, роблячи: кожен курс - це робота над живим продуктом і портфоліо на виході. Поки що всі курси безкоштовні.</p>' +
      '<p class="szf-note">Компанія «Слот» і персонажі курсів вигадані, будь-які збіги випадкові. Сертифікат Sprint Zero підтверджує проходження курсу і не є документом про освіту державного зразка.</p></div>' +
      '<nav aria-label="Навчання"><h4>Навчання</h4><a href="/courses/">Усі курси</a><a href="/pm/">Продакт з нуля</a><a href="/pm/certificate.html">Мої сертифікати</a><a href="/pm/zoshyt.html">Мій зошит</a></nav>' +
      '<nav aria-label="Проєкт"><h4>Проєкт</h4><a href="/about.html">Про компанію</a><a href="/contact/">Написати нам</a><a href="/roadmap/">План розвитку</a><a href="/#support">Підтримати проєкт</a></nav>' +
      '<nav aria-label="Ми в соцмережах" class="szf-soc"><h4>Ми в соцмережах</h4>' +
      '<a href="' + esc(tg) + '"' + ext + '><span class="szf-ic" style="background:linear-gradient(135deg,#37AEE2,#1E96C8)"><svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M21.5 3.6 2.9 10.8c-1.1.4-1.1 1.1-.2 1.4l4.8 1.5 1.8 5.6c.2.6.4.8.9.8.4 0 .6-.2.9-.4l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.8-1.4-1.5zM8.6 13.4l9.6-6c.5-.3.9-.1.5.2l-8.1 7.3-.3 3.4-1.7-4.9z"/></svg></span>Telegram</a>' +
      '<a href="' + esc(ig) + '"' + ext + '><span class="szf-ic" style="background:radial-gradient(circle at 30% 110%,#FDD56A 0%,#F58529 25%,#DD2A7B 55%,#8134AF 80%,#515BD4 100%)"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/></svg></span>Instagram</a>' +
      '<a href="' + esc(th) + '"' + ext + '><span class="szf-ic" style="background:#F4F1EA"><svg viewBox="0 0 24 24" fill="none" stroke="#121212" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M16.5 11.2c-.4-3-2.3-4.4-4.8-4.4-3 0-4.9 2.3-4.9 5.4 0 3.3 2 5.4 5.2 5.4 2.7 0 4.5-1.5 4.5-3.6 0-1.8-1.4-3-3.6-3-2.1 0-3.3 1-3.3 2.3 0 1.2 1 2 2.4 2 2.4 0 3.4-2 3.4-4.8"/></svg></span>Threads</a></nav>' +
      '</div><div class="szf-bot"><span>© 2026 Sprint Zero Academy</span><span><a href="/privacy.html">Політика конфіденційності</a><a href="/terms.html">Умови використання</a></span></div></div></footer>');
    old.replaceWith(f);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", renderFooter); else renderFooter();
})();
