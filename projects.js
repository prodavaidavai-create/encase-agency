/* ENCASE · третий блок «Проекты, в которых дизайн решает задачи бизнеса» (макет 1269:50888).
   1) Сетка проектов — данные в PROJECTS (описания и метрики — тексты владельца, у метрик есть источник).
   2) Айри — широкая ячейка, фото выше ячейки и едет при скролле (фото 1478:5748).
   3) Переход: блок наезжает на куб карточек; последняя карточка куба (Blockchain Sports)
      вырастает и встаёт на место первой ячейки — летит копия карточки (.fly), положение
      считается из скролла: от прямоугольника карточки в кубе к прямоугольнику ячейки. */
(() => {
  // Сетка как была; из новой версии — только тексты к этим кейсам (text, src — источник метрики).
  // Тексты mirage, astro app, stop for fit и Айри — из презентаций кейсов в Фигме (755:6088, 6109, 6137, 6095).
  // dark — тёмный текст (светлая картинка); wide — на всю ширину
  const PROJECTS = [
    { name: 'Blockchain Sports', href: 'blockchain.html', img: 'assets/projects/blockchain.webp', dark: true, fly: true, chipsLight: true, chips: [['23 → 39% конверсия', 1]],
      text: 'Разработали UX/UI-дизайн сайта, визуальную концепцию и графические материалы международного спортивного продукта. После запуска нового сайта конверсия посетителей в заявку выросла с 23,3% до 39% за шесть месяцев.',
      textM: 'Сделали UX/UI-дизайн и визуальную концепцию сайта спортивного продукта. Конверсия в заявку выросла с 23,3% до 39% за полгода.',   // телефон: вдвое короче
      src: 'По аналитике проекта за январь–июнь 2025 года' },
    { name: 'mirage', href: 'mirage.html', img: 'assets/projects/mirage.webp', dark: true, chips: [['7 UX-проблем устранено']],
      text: 'Спроектировали Oasis — AI-ассистента для исследований и аналитики. Пользователь задаёт вопрос в чате, уточняет запрос и получает разбор с источниками, дашборд и PDF-отчёт по данным из соцсетей и СМИ.' },
    { name: 'garipova.biz', href: 'garipova.html', img: 'assets/projects/garipova.webp', chips: [['100+ UX-проблем устранено']],
      text: 'На старом сайте Танзили Гариповой было непонятно, что за продукт и зачем к ней идти. Пересобрали дизайн-стратегию с нуля: устранили больше 100 UX-проблем, выстроили новый путь клиента — от знакомства с экспертом до заявки.' },
    { name: 'stretch on', href: 'stretch.html', img: 'assets/projects/stretch.webp', dark: true, chips: [['редизайн']],
      text: 'Переработали пользовательский путь до заявки. За первый месяц количество заявок выросло на 24%.' },
    { name: 'Айри', href: 'airi.html', chips: [['10+ UX-проблем устранено']], img: 'assets/projects/airi-scene.webp?v=2', bg: 'assets/projects/airi-bg.svg', wide: true,
      text: 'Спроектировали сайт и приложение для сервиса знакомств. Создали единый визуальный образ и простой путь к первому знакомству — от регистрации до общения.' },   // сцена с прозрачностью поверх градиента из PSD; вариант в цветах — airi-flowers.webp
    { name: 'astro app', href: 'astro.html', img: 'assets/projects/astro.webp?v=2', dark: true, chips: [['концепция с нуля']],
      text: 'Спроектировали астрологическое приложение для персональных прогнозов. Упаковали большой объём данных в простой интерфейс: единая система для натальной карты и совместимости и выразительный визуальный стиль.' },
    { name: 'stop for fit', href: 'stopfit.html', img: 'assets/projects/stopfit.webp?v=2', chips: [['редизайн приложения']],
      text: 'Обновили дизайн фитнес-приложения с учётом айдентики бренда — чтобы запись на тренировку занимала минимум действий. Упростили выбор клуба, запись и доступ к расписанию, абонементу и результатам.' },
    { name: 'badzoev.', href: 'badzoev.html', img: 'assets/projects/badzoev-hq.webp?v=2', clear: true, chips: [['сайт с нуля']],
      text: 'Разработали логотип и запустили персональный сайт Азамата Бадзоева. На сайте представлены услуги по развитию продаж и бесплатные материалы для бизнеса.' },
    { name: 'рэм-энерго', href: 'rem.html', img: 'assets/projects/rem.webp?v=2', dark: true, chips: [['редизайн']],   // последняя ячейка — в галерее она уменьшается и встаёт в ленту
      text: 'Подготовили дизайн лендинга по ремонту и перемотке электродвигателей, восстановили логотип и создали тематические визуальные материалы.' },
  ];

  const grid = document.getElementById('projGrid');
  const sec = document.getElementById('proj');
  if (!grid || !sec) return;

  let target = null, wide = null, wideImg = null;
  for (const p of PROJECTS) {
    // ссылок на страницы кейсов пока нет — без адреса ячейка не кликабельная (div, а не ссылка на «#»)
    const a = document.createElement(p.href ? 'a' : 'div');
    if (p.href) a.href = p.href;
    a.className = 'pc' + (p.dark ? ' pc--dark' : '') + (p.wide ? ' pc--wide' : '') + (p.text ? ' pc--text' : '') + (p.chipsLight ? ' pc--chips-light' : '') + (p.clear ? ' pc--clear' : '');   // pc--text — затемнение снизу под описанием
    if (p.wide) {
      wideImg = document.createElement('span');
      wideImg.className = 'pc-img';
      wideImg.style.backgroundImage = `url("${p.img}")` + (p.bg ? `, url("${p.bg}")` : '');
      a.appendChild(wideImg); wide = a;
    } else a.style.backgroundImage = `url("${p.img}")`;
    // чипы в стиле «site / app» с куба: метрика проекта (is-up — со стрелкой роста) или тип работы
    if (p.chips) a.insertAdjacentHTML('beforeend', `<span class="pc-chips">${p.chips.map(([t, up]) => `<span class="pc-chip${up ? ' is-up' : ''}">${t}</span>`).join('')}</span>`);
    a.insertAdjacentHTML('beforeend', `<span class="pc-name">${p.name}</span>` +
      (p.text ? `<span class="pc-text">${p.textM ? `<span class="pc-t-d">${p.text}</span><span class="pc-t-m">${p.textM}</span>` : p.text}${p.src ? `<small class="pc-src">${p.src}</small>` : ''}</span>` : ''));
    a.setAttribute('aria-label', p.name + (p.text ? '. ' + p.text + (p.src ? ' ' + p.src + '.' : '') : ''));
    grid.appendChild(a);
    if (p.fly) target = a;
  }

  /* ---------- Айри: параллакс ----------
     пока ячейка проходит экран снизу вверх, фото едет от верхнего края к нижнему */
  // на телефоне фото стоит неподвижно (CSS, макет 1503:2264); на компьютере — едет ровно вместе со скроллом,
  // без сглаживания: фото внутри ячейки «живое», поднимается и опускается сразу за прокруткой
  const mobileWide = matchMedia('(max-width: 767px)');
  function parallax() {
    if (!wide || mobileWide.matches) return false;
    const r = wide.getBoundingClientRect();
    if (r.bottom < -50 || r.top > innerHeight + 50) return false;
    const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));
    wideImg.style.transform = `translate3d(0, ${(-p * (wideImg.offsetHeight - r.height)).toFixed(1)}px, 0)`;
    return false;
  }

  /* ---------- перелёт карточки из куба в сетку ---------- */
  const deck = document.getElementById('deck');
  const src = deck && deck.querySelector('.deck-cube').lastElementChild;   // последняя карточка куба
  let fly = null;
  // на телефоне перелёта нет: карточки Blockchain Sports в кубе там нет, ячейка в сетке сразу заполнена
  if (src && target && !matchMedia('(max-width: 767px)').matches) {
    fly = document.createElement('div');
    fly.className = 'fly ' + src.className.replace('is-flying', '');
    fly.style.backgroundImage = src.style.backgroundImage;
    fly.style.backgroundPosition = src.style.backgroundPosition;
    fly.innerHTML = src.innerHTML;
    fly.setAttribute('aria-hidden', 'true');
    document.body.appendChild(fly);
  }
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  let state = -1, tS = -1, tPrev = 0;
  // Колесо мыши крутит страницу рывками по ~100px — если вести карточку прямо по скроллу, она
  // прыгает. Поэтому прогресс перелёта плавно догоняет скролл (≈90 мс), а положение и размер
  // берутся из живых прямоугольников колоды и ячейки в том же кадре.
  const touchDevice = matchMedia('(hover: none), (max-width: 767px)').matches;
  let lastOut = '';
  function flight(now) {
    if (!fly) return false;
    // t: 0 — третий блок только показался снизу, 1 — он закрыл экран (ячейка на своём месте)
    const top = sec.getBoundingClientRect().top;
    let tRaw = Math.min(1, Math.max(0, 1 - top / innerHeight));
    // «прилипание»: у самого конца (доли пикселя, отскок прокрутки на iPhone) карточка считается севшей —
    // иначе она то садится, то снова взлетает и дёргается
    if (tRaw > .985) tRaw = 1;
    const dt = Math.min(50, now - (tPrev || now)); tPrev = now;
    // на телефоне скролл и так плавный (палец или анимация листания кейсов) — второе сглаживание только
    // добавляло отставание и «догоняющий» рывок, поэтому там карточка идёт ровно за прокруткой
    if (touchDevice || tS < 0 || Math.abs(tRaw - tS) < .0008 || (tRaw === 0 && tS < .02) || (tRaw === 1 && tS > .98)) tS = tRaw;
    else tS += (tRaw - tS) * (1 - Math.exp(-dt / 90));
    const t = tS, settling = t !== tRaw;
    const flying = t > 0 && t < 1;
    const s = flying ? 1 : t >= 1 ? 2 : 0;
    if (s !== state) {
      state = s;
      fly.style.display = flying ? 'block' : 'none';
      src.classList.toggle('is-flying', s > 0);
      target.classList.toggle('is-waiting', s < 2);
    }
    // соседние грани куба не пропадают рывком под наезжающим блоком, а плавно растворяются, пока карточка летит
    const out = String(flying ? Math.min(1, ease(t) * 1.7).toFixed(3) : t >= 1 ? 1 : 0);
    if (out !== lastOut) { lastOut = out; deck.style.setProperty('--out', out); }   // писали каждый кадр по всему сайту — iPhone от этого дрожал
    if (!flying) return settling;
    const a = deck.getBoundingClientRect(), b = target.getBoundingClientRect();
    const e = ease(t);
    const sc = a.width / 473;                                  // масштаб колоды
    const w = lerp(a.width, b.width, e), h = lerp(a.height, b.height, e);
    fly.style.width = w / sc + 'px';                           // внутри — размеры карточки, снаружи — масштаб,
    fly.style.height = h / sc + 'px';                          // чтобы подписи не прыгали
    fly.style.transform = `translate3d(${lerp(a.left, b.left, e)}px, ${lerp(a.top, b.top, e)}px, 0) scale(${sc})`;
    fly.style.borderRadius = 42 * (1 - e) + 'px';
    const fade = Math.max(0, 1 - e * 2.2);                     // подписи карточки гаснут в первой половине пути
    for (const el of fly.children) el.style.opacity = fade;
    return settling;
  }

  let raf = 0;
  const tick = now => { raf = 0; if (flight(now)) req(); };
  // Айри — свой отдельный цикл, чтобы перелёт карточки никак не мог его остановить
  let praf = 0;
  const ptick = now => { praf = 0; let more = false; try { more = parallax(now); } catch (e) {} if (more) preq(); };
  const preq = () => { if (!praf) praf = requestAnimationFrame(ptick); };
  addEventListener('scroll', preq, { passive: true });
  addEventListener('resize', preq);
  preq();
  const req = () => { if (!raf) raf = requestAnimationFrame(tick); };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
  req();
})();
