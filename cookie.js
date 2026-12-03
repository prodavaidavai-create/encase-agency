/* ENCASE · плашка cookie — как на encase-agency.ru: выбор («all» / «necessary») запоминается в браузере
   (ключ тот же, что на старом сайте), плашка больше не показывается. На главной ждём, пока закончится прелоадер. */
(() => {
  const KEY = 'encase_cookie_consent';
  // ?cookie в адресе — показать плашку заново (для проверки), даже если выбор уже сделан
  try { if (/[?&]cookie\b/.test(location.search)) localStorage.removeItem(KEY); } catch (e) {}
  try { if (localStorage.getItem(KEY)) return; } catch (e) {}
  const b = document.createElement('div');
  b.className = 'cookie-banner'; b.hidden = true;
  b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Файлы cookie');
  b.innerHTML = `<button type="button" class="cookie-banner__close" aria-label="Закрыть"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M1 1L13 13M13 1L1 13" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></button>
    <p class="cookie-banner__text">Мы используем файлы cookie, чтобы сайт работал корректно и был удобным. Продолжая пользоваться сайтом, вы соглашаетесь с <a href="cookie-policy.html" target="_blank" rel="noopener">Cookie Policy</a>.</p>
    <div class="cookie-banner__actions"><button type="button" class="cookie-banner__btn cookie-banner__btn--primary">Принять все<i></i></button><button type="button" class="cookie-banner__btn cookie-banner__btn--secondary">Только необходимые<i></i></button></div>`;
  const choose = v => {
    try { localStorage.setItem(KEY, v); } catch (e) {}
    b.hidden = true;
    document.dispatchEvent(new CustomEvent('cookieconsent', { detail: { consent: v } }));
  };
  b.querySelector('.cookie-banner__btn--primary').addEventListener('click', () => choose('all'));
  b.querySelector('.cookie-banner__btn--secondary').addEventListener('click', () => choose('necessary'));
  b.querySelector('.cookie-banner__close').addEventListener('click', () => choose('necessary'));
  const show = () => { document.body.appendChild(b); b.hidden = false; };
  const start = () => {
    const body = document.body;
    if (!body.classList.contains('is-loading')) return show();       // нет прелоадера или он уже прошёл
    const mo = new MutationObserver(() => { if (!body.classList.contains('is-loading')) { mo.disconnect(); setTimeout(show, 600); } });
    mo.observe(body, { attributes: true, attributeFilter: ['class'] });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
