/* ENCASE · общий хедер и меню.
   Хедер масштабируется вместе с макетом (как шапка первого экрана) и сам темнеет над белыми блоками.
   Бургер открывает меню на весь экран (раскрывается кругом из угла), ссылки ведут к блокам. */
(() => {
  const head = document.getElementById('siteHead'), burger = document.getElementById('burger'), menu = document.getElementById('menu');
  if (!head) return;
  const box = head.querySelector('.sh-box');
  const LIGHT = '.cases-pin, .svc-page, .faq-page, .foot-cap';          // белые блоки
  function layout() {
    const w = document.documentElement.clientWidth || innerWidth, mobile = w < 768;   // не innerWidth: при щипке он меньше — шапка сжималась
    box.style.setProperty('--hs', (w / (mobile ? 390 : 1440)).toFixed(4));
    box.style.left = (mobile ? 14 : 22) * w / (mobile ? 390 : 1440) + 'px';
    box.style.top = (mobile ? 18 : 22) * w / (mobile ? 390 : 1440) + 'px';
  }
  let raf = 0;
  function tone() {
    raf = 0;
    if (document.body.classList.contains('menu-open')) return;
    const y = box.getBoundingClientRect().top + 6;
    // смотрим, что под логотипом и под бургером
    const under = x => document.elementsFromPoint(x, y).find(el => !head.contains(el) && !el.classList.contains('gi--key'));
    const l = under(40), r = under(innerWidth - 40);
    const light = [l, r].some(el => el && el.closest(LIGHT));
    if (head.classList.contains('is-dark') !== light) head.classList.toggle('is-dark', light);
  }
  // на телефоне цвет шапки проверяем не каждый кадр, а раз в ~120 мс: проверка «что под логотипом» заставляет
  // браузер пересчитывать всю раскладку, и на iPhone от этого подрагивали закреплённые блоки
  const touch = matchMedia('(hover: none)').matches;
  let tmr = 0;
  const req = () => {
    if (!touch) { if (!raf) raf = requestAnimationFrame(tone); return; }
    if (!tmr) tmr = setTimeout(() => { tmr = 0; tone(); }, 120);
  };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', () => { layout(); req(); });
  layout(); req();

  /* Блокировка прокрутки под меню и формой. При закрытии страница должна остаться ровно там же:
     запоминаем позицию, на время открытия выключаем точки остановки куба (scroll-snap) — иначе после
     снятия overflow браузер «доводит» страницу к ближайшей точке и снизу подтягивается белый блок кейсов */
  const root = document.documentElement;
  let lockY = null;
  const lock = () => { if (lockY !== null) return; lockY = scrollY; root.style.scrollSnapType = 'none'; root.style.overflow = 'hidden'; };
  const unlock = () => {
    if (lockY === null) return;
    const y = lockY; lockY = null;
    root.style.overflow = '';
    scrollTo({ top: y, behavior: 'instant' });
    setTimeout(() => { if (lockY === null) root.style.scrollSnapType = ''; }, 200);   // точки остановки — обратно, когда страница уже на месте
  };
  const setOpen = open => {
    if (!open && !document.body.classList.contains('menu-open')) return;
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    menu.setAttribute('aria-hidden', !open);
    if (open) lock(); else { unlock(); req(); }
  };
  // бургер: при открытой форме он крестик и закрывает форму, иначе — открывает/закрывает меню
  burger.addEventListener('click', () => {
    if (document.body.classList.contains('modal-open')) return setModal(false);
    setOpen(!document.body.classList.contains('menu-open'));
  });

  /* окно с формой: кнопки data-modal="lead" открывают, крестик, фон и Esc закрывают */
  const modal = document.getElementById('leadModal');
  const setModal = open => {
    if (!modal) return;
    if (open) setOpen(false);
    if (!open && !document.body.classList.contains('modal-open')) return;
    document.body.classList.toggle('modal-open', open);
    modal.setAttribute('aria-hidden', !open);
    burger.setAttribute('aria-label', open ? 'Закрыть форму' : 'Открыть меню');
    if (open) lock(); else unlock();
    // на телефоне поле сразу не фокусируем: клавиатура меняет высоту экрана, и после закрытия страница «прыгает»
    if (open && matchMedia('(hover: hover)').matches) setTimeout(() => modal.querySelector('.lf-field input')?.focus({ preventScroll: true }), 450);
  };
  document.addEventListener('click', e => {
    const opener = e.target.closest('[data-modal="lead"]');
    if (opener) {
      e.preventDefault();
      // кнопки первого экрана выбирают режим формы: «Обсудить проект» — talk, «Получить бесплатный аудит» — audit
      const form = modal && modal.querySelector('.lead-form');
      if (form && form.setMode && opener.dataset.formMode) { form.classList.remove('is-sent'); form.setMode(opener.dataset.formMode); }
      setModal(true);
    }
    else if (e.target.closest('#leadModal [data-close]')) setModal(false);
  });
  addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (document.body.classList.contains('modal-open')) setModal(false); else setOpen(false);
  });

  // все ссылки-якоря на странице: мгновенный переход к блоку (плавная прокрутка через закреплённые блоки тяжёлая)
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href').length < 2) return;
    if (a.matches('[data-modal]')) return;            // открывает форму поверх экрана — страницу не прокручиваем
    const el = document.querySelector(a.getAttribute('href'));
    if (!el) return;
    e.preventDefault();
    setOpen(false);
    const top = el.id === 'hero' ? 0 : el.getBoundingClientRect().top + scrollY - (el.id === 'contact' ? 0 : 0);
    requestAnimationFrame(() => scrollTo(0, top));
  });
})();
