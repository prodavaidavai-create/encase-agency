/* ENCASE · электронная визитка Азамата Бадзоева (открывается по NFC и QR с бумажной визитки).
   Общее для всех вариантов: контакты, переключатель RU / EN, кнопка «Сохранить контакт» (файл azamat.vcf). */
(() => {
  const T = {
    ru: { role: 'Основатель и CEO', about: 'Основатель студии дизайна и разработки ENCASE agency. Сайты, приложения и UX/UI для бизнеса.',
          name1: 'Азамат', name2: 'Бадзоев', call: 'Позвонить', tg: 'Telegram', wa: 'WhatsApp', max: 'MAX', web: 'Сайт студии', mail: 'Почта',
          save: 'Сохранить контакт', saved: 'Контакт скачан — откройте файл', more: 'Кейсы и услуги — на сайте', stat: '50+ проектов · 7 лет опыта команды в цифровых продуктах', flip: 'Нажмите на визитку' },
    en: { role: 'Founder & CEO', about: 'Founder of ENCASE agency — a design and development studio. Websites, apps and UX/UI for business.',
          name1: 'Azamat', name2: 'Badzoev', call: 'Call', tg: 'Telegram', wa: 'WhatsApp', max: 'MAX', web: 'Studio website', mail: 'Email',
          save: 'Save contact', saved: 'Contact downloaded — open the file', more: 'Cases and services on the website', stat: '50+ projects · 7 years of team experience in digital products', flip: 'Tap the card' },
  };
  let lang = (navigator.language || 'ru').toLowerCase().startsWith('ru') ? 'ru' : 'en';
  try { const s = localStorage.getItem('encase_tap_lang'); if (s === 'ru' || s === 'en') lang = s; } catch (e) {}
  const apply = l => {
    lang = l; document.documentElement.lang = l;
    document.querySelectorAll('[data-t]').forEach(el => { const v = T[l][el.dataset.t]; if (v != null) el.textContent = v; });
    document.querySelectorAll('[data-l]').forEach(b => b.classList.toggle('is-on', b.dataset.l === l));
    document.title = (l === 'ru' ? 'Азамат Бадзоев' : 'Azamat Badzoev') + ' — ENCASE agency';
    try { localStorage.setItem('encase_tap_lang', l); } catch (e) {}
  };
  document.querySelectorAll('[data-l]').forEach(b => b.addEventListener('click', () => apply(b.dataset.l)));
  apply(lang);
  // сохранить контакт: на iPhone открывается карточка контакта, на Android — файл .vcf
  document.querySelectorAll('[data-save]').forEach(b => b.addEventListener('click', () => {
    const tip = b.querySelector('[data-t="save"]');
    setTimeout(() => { if (tip) { tip.textContent = T[lang].saved; setTimeout(() => { tip.textContent = T[lang].save; }, 3500); } }, 400);
  }));
  // куб: лёгкий наклон за пальцем / наклоном телефона
  const cube = document.querySelector('[data-cube]');
  if (cube && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let tx = 0, ty = 0, cx = 0, cy = 0;
    const set = (x, y) => { tx = Math.max(-1, Math.min(1, x)); ty = Math.max(-1, Math.min(1, y)); };
    addEventListener('pointermove', e => set(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1), { passive: true });
    addEventListener('deviceorientation', e => { if (e.gamma != null) set(e.gamma / 25, (e.beta - 45) / 25); }, { passive: true });
    const loop = t => {
      cx += (tx - cx) * .06; cy += (ty - cy) * .06;
      const fl = Math.sin(t / 900) * 8;
      cube.style.transform = `translate3d(${cx * 14}px, ${cy * 10 + fl}px, 0) rotateY(${cx * 14}deg) rotateX(${-cy * 10}deg)`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
})();
