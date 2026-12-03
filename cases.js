/* ENCASE · второй блок: «комната» с бегущей строкой по стенам + куб из карточек проектов.
   Комната — вид сверху из Фигмы (траектория 1422:1601): левая стена → дальняя → правая.
   Рисуется на canvas: стены вертикальные, значит каждый столбик экрана видит кусок стены
   на одной глубине — берём из ленты текста узкую полоску и масштабируем по глубине.
   Куб карточек — CSS 3D: передняя карточка и две соседние, загнутые за её края; поворачивается по скроллу. */
(() => {
  /* ===================== карточки ===================== */
  // tag — плашка с ценностью кейса (макеты 1269:50715, 50780, 50816, 50852); dark: тёмный заголовок (для светлой картинки); favDark: тёмное «Избранное»; href — страница кейса (пока нет — пусто)
  const CASES_ALL = [
    { title: 'Легендариум', tag: '4, 23 мин на сайте', img: 'assets/cards/c1.webp?v=5', dark: true, href: 'legendarium.html' },
    { title: 'DDX Fitness', tag: '≈2X короче путь к записи', img: 'assets/cards/c2.webp?v=7', href: 'ddx.html' },
    { title: 'LABIT', tag: 'брендинг с нуля', img: 'assets/cards/c3.webp?v=3', href: 'labit.html' },
    { title: 'Liquid Mining', tag: '+20% конверсия', img: 'assets/cards/c4.webp?v=3', href: 'liquid.html' },
    { title: 'Blockchain Sports', tag: '39% конверсия', img: 'assets/projects/blockchain.webp', favDark: true, href: 'blockchain.html', pos: '54% center' },
  ];
  // на телефоне Blockchain Sports в кубе нет (и нет перелёта в сетку): последняя карточка — Liquid Mining,
  // а Blockchain Sports сразу стоит в блоке проектов с картинкой и текстом
  const CASES = matchMedia('(max-width: 767px)').matches ? CASES_ALL.slice(0, -1) : CASES_ALL;

  /* ===================== комната ===================== */
  const WORDS = ['дизайн', 'сайты', 'продажи', 'цифровые продукты'];
  const FONT = '700 51.73px "Bounded"';  // Bounded Bold 51.73, капсом
  const GAP = 92, SPEED = 70;            // интервал между словами и скорость ленты, px макета
  const PERSP = 620, DZ = 1.6;           // перспектива и глубина комнаты (меньше PERSP — сильнее объём)
  const STRIP = 80;
  const P = [[0, 348], [386, 0], [1006.5, 0], [1440.5, 318.5]];   // траектория (вид сверху)
  const DEPTH = 348, EXT = 600;

  const section = document.getElementById('cases');
  if (!section) return;
  const cv = document.getElementById('room'), ctx = cv.getContext('2d');
  const deck = document.getElementById('deck'), cube = document.getElementById('deckCube');

  // стены в мире: x от центра, z от плоскости экрана вглубь; крайние продлены к зрителю
  const pts = P.map(([x, y]) => [x - 720, (DEPTH - y) * DZ]);
  const ext = (a, b, d) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] - (b[0] - a[0]) / L * d, a[1] - (b[1] - a[1]) / L * d]; };
  pts[0] = ext(pts[0], pts[1], EXT); pts[3] = ext(pts[3], pts[2], EXT);
  const segs = []; let acc = 0;
  for (let i = 0; i < 3; i++) {
    const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    segs.push({ a, b, L, s0: acc }); acc += L;
  }
  // луч из глаза (0, −PERSP) через точку экрана X → длина по ленте и глубина
  function hit(X) {
    let best = null;
    for (const g of segs) {
      const ex = g.b[0] - g.a[0], ez = g.b[1] - g.a[1];
      const den = X * ez - PERSP * ex;
      if (Math.abs(den) < 1e-9) continue;
      const ax = g.a[0], az = g.a[1] + PERSP;
      const t = (ax * ez - az * ex) / den, u = (ax * PERSP - az * X) / den;
      if (t <= 0 || u < 0 || u > 1) continue;
      const z = -PERSP + t * PERSP;
      if (z < -PERSP * 0.9) continue;
      if (!best || t < best.t) best = { t, s: g.s0 + u * g.L, z };
    }
    return best;
  }

  // лента: петля слов, нарисованная дважды — сдвигается без шва
  const tape = document.createElement('canvas'), tctx = tape.getContext('2d');
  let cycle = 1, R = 2;
  function buildTape(res) {
    R = res;
    tctx.font = FONT;
    const ws = WORDS.map(w => tctx.measureText(w.toUpperCase()).width);
    cycle = ws.reduce((a, w) => a + w + GAP, 0);
    R = Math.min(R, 8000 / (cycle * 2));                  // iPhone не рисует canvas шире ~8 тыс. px
    tape.width = Math.ceil(cycle * 2 * R) + 4; tape.height = Math.ceil(STRIP * R);
    tctx.setTransform(R, 0, 0, R, 0, 0);
    tctx.font = FONT; tctx.fillStyle = '#000'; tctx.textBaseline = 'middle';
    let x = 0;
    for (let k = 0; k < 2; k++) WORDS.forEach((w, i) => { tctx.fillText(w.toUpperCase(), x, STRIP / 2 + 2); x += ws[i] + GAP; });
  }

  let SR = 1, DPR = 1, CX = 720, CY = 450, cols = [];
  function layout() {
    const w = section.clientWidth, h = section.clientHeight;
    const mobile = w < 768;
    // на телефоне (макет 1490:10298) строка крупная — буквы ~38px на дальней стене — и стоит выше, у верхнего края карточки
    SR = mobile ? 1.39 * w / 390 : w / 1440;
    DPR = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(w * DPR); cv.height = Math.round(h * DPR);
    CX = w / SR / 2; CY = mobile ? (h / 2 - 204 * w / 390) / SR : h / SR / 2;   // строка у верхнего края карточки
    const step = 1.5 / (SR * DPR);
    cols = [];
    for (let X = -CX; X < CX; X += step) {
      const h0 = hit(X + step * 0.5); if (!h0) continue;
      const h1 = hit(X + step * 1.5);
      const k = PERSP / (PERSP + h0.z);
      cols.push({ x: X + CX, w: step, s: h0.s, ds: Math.min(h1 ? Math.abs(h1.s - h0.s) : step / k, 400), k });
    }
    buildTape(Math.min(4, Math.max(2, SR * DPR * 2)));

    // куб карточек: в макете центр карточки на 23px ниже строки
    const dk = mobile ? Math.min(1, (w - 110) / 473, (h - 200) / 622) : Math.min(1, (h - 120) / 622) * Math.max(w / 1440, .7);
    deck.style.setProperty('--dk', dk);
    deck.style.setProperty('--dy', (mobile ? -9.74 * w / 390 : 23 * SR) + 'px');   // на телефоне карточка на 24px выше середины — снизу стрелки
  }

  function drawRoom(now) {
    const off = (now / 1000 * SPEED) % cycle;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.setTransform(SR * DPR, 0, 0, SR * DPR, 0, 0);
    ctx.imageSmoothingQuality = 'high';
    const tw = cycle * R, ext = 0.6 / (SR * DPR);
    for (const c of cols) {
      let sx = ((c.s + off) % cycle) * R;
      const sw = Math.max(0.5, c.ds * R);
      if (sx + sw > tw * 2) sx -= tw;
      const h = STRIP * c.k;
      ctx.drawImage(tape, sx, 0, sw, tape.height, c.x, CY - h / 2, c.w + ext, h);
    }
  }

  /* ===================== куб карточек ===================== */
  const cards = CASES.map((c, i) => {
    const a = document.createElement('a');
    a.className = 'card' + (c.dark ? ' card--dark' : '');
    if (c.href) a.href = c.href;   // страниц кейсов пока нет — без адреса карточка не ведёт на «#»
    a.style.backgroundImage = `url("${c.img}")`;
    a.innerHTML = `<span class="card-title">${c.title}<i></i></span><span class="card-tag">${c.tag}</span><span class="card-fav">Избранное</span>`;
    if (c.pos) a.style.backgroundPosition = c.pos;
    if (c.favDark) a.querySelector('.card-fav').style.color = '#000';   // низ карточки светлый
    a.setAttribute('aria-label', `${c.title} — ${c.tag}`);
    cube.appendChild(a);
    return a;
  });

  /* ===================== телефон: лента карточек вниз вместо куба =====================
     Обычный скролл, без стрелок и без 3D. Как барабан выбора времени: карточка в центре экрана — полного размера,
     верхняя и нижняя чуть меньше (~20px по ширине). Бегущей строки на телефоне нет. */
  if (matchMedia('(max-width: 767px)').matches) {
    section.classList.add('is-list');
    const list = document.createElement('div'); list.className = 'mc';
    cards.forEach(a => { const it = document.createElement('div'); it.className = 'mc-i'; it.appendChild(a); list.appendChild(it); });
    section.appendChild(list);
    const items = cards.map(a => a.parentNode);
    let raf = 0;
    const upd = () => {
      raf = 0;
      const c = innerHeight / 2;
      for (const it of items) {
        const r = it.getBoundingClientRect();
        if (r.bottom < -100 || r.top > innerHeight + 100) continue;
        const d = Math.min(1, Math.abs(r.top + r.height / 2 - c) / r.height);
        const s = 1 - (20 / r.width) * (d * d * (3 - 2 * d));     // в центре — 1, у соседей — на 20px уже
        it.firstChild.style.transform = `translate3d(0,0,0) scale(${s.toFixed(4)})`;
      }
    };
    const req = () => { if (!raf) raf = requestAnimationFrame(upd); };
    addEventListener('scroll', req, { passive: true });
    addEventListener('resize', req);
    upd();
    return;
  }
  // Карточки стоят по граням многогранника: соседние загнуты за края передней на 80°, между гранями
  // зазор 6px. Вся фигура поворачивается вокруг вертикальной оси за передней карточкой:
  // при листании передняя уходит на левую грань, правая выходит вперёд — как грани куба.
  const N = CASES.length;
  const HALF = 236.5, CARD_GAP = 6, STEP = 80;
  const CZ = -(HALF + CARD_GAP / 2) / Math.tan(STEP / 2 * Math.PI / 180);   // ось поворота — за карточкой
  const PERSP_CARDS = 3000;
  let phi = 0;
  function pose() {
    cards.forEach((el, i) => {
      let k = ((i - phi) % N + N) % N; if (k >= N / 2) k -= N;       // −N/2…N/2: 0 — спереди, ±1 — грани
      const a = STEP * k, r = a * Math.PI / 180;
      const x = -CZ * Math.sin(r), z = CZ - CZ * Math.cos(r);
      // перспектива — в transform каждой карточки (точка схода — центр колоды): так одинаково
      // в Chrome и Safari, Safari терял перспективу родителя с preserve-3d
      el.style.transform = `perspective(${PERSP_CARDS}px) translate3d(${x}px, 0, ${z}px) rotateY(${a}deg)`;
      el.style.zIndex = 10 - Math.round(Math.abs(k) * 4);           // ближняя к зрителю — сверху
      el.style.setProperty('--shade', Math.min(0.55, Math.abs(k) * 0.24));
      el.style.visibility = Math.abs(k) > 1.6 ? 'hidden' : '';
      el.tabIndex = Math.abs(k) < 0.5 ? 0 : -1;
    });
  }
  pose();

  /* ---------- поворот по скроллу ----------
     Блок закреплён (sticky) внутри высокой обёртки #casesPin: пока её прокручиваешь, куб
     поворачивается от первой карточки к последней. На каждой карточке — небольшая «остановка»
     (крутится только средняя часть каждого отрезка), чтобы карточку успели рассмотреть. */
  const pin = document.getElementById('casesPin');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  // поворот — плавный старт и плавная остановка (smootherstep), чтобы карточка чётко «садилась» на место
  const smooth = t => t * t * t * (t * (t * 6 - 15) + 10);
  const DWELL = 0.3;                                    // доля отрезка с каждой стороны, когда карточка стоит (поворот — средние 40%)
  // остановка на первой карточке нужна только на телефоне (листание свайпами); на компьютере «Легендариум»
  // поворачивается уже с первого прокрута колеса — раньше приходилось прокручивать дважды
  const phoneCases = matchMedia('(max-width: 767px)');
  const holdH = () => phoneCases.matches ? innerHeight * .8 : 0;
  function scrollTarget() {
    const pad = parseFloat(getComputedStyle(pin).paddingTop) || 0;   // белое поле сверху — до него куб стоит
    // HOLD — остановка на первой карточке: блок раскрылся, «Легендариум» стоит, куб крутится только со следующего скролла
    const HOLD = holdH();
    const r = pin.getBoundingClientRect(), len = r.height - pad - 2 * innerHeight - HOLD;   // последний экран — наезд третьего блока
    const raw = clamp((-(r.top + pad) - HOLD) / Math.max(1, len)) * (N - 1);
    const n = Math.min(N - 2, Math.floor(raw)), f = raw - n;
    // с первой карточки на компьютере — сразу и быстрее: поворот на первых ~половине отрезка, дальше DDX стоит
    if (n === 0 && !phoneCases.matches) return smooth(clamp((f - .02) / .5));
    return n + smooth(clamp((f - DWELL) / (1 - 2 * DWELL)));
  }
  /* точки остановки: прокрутка мягко доводит до карточки (scroll-snap proximity — только рядом с точкой,
     в остальной странице скролл свободный). Точка — середина остановки на каждой карточке */
  const snaps = [];
  function placeSnaps() {
    const pad = parseFloat(getComputedStyle(pin).paddingTop) || 0;
    const HOLD = holdH(), len = pin.offsetHeight - pad - 2 * innerHeight - HOLD;
    for (let k = 0; k < N; k++) {
      if (!snaps[k]) { snaps[k] = document.createElement('i'); snaps[k].className = 'case-snap'; snaps[k].setAttribute('aria-hidden', 'true'); pin.appendChild(snaps[k]); }
      snaps[k].style.top = (k === 0 ? pad + HOLD * .6 : pad + HOLD + len * k / (N - 1)) + 'px';
      // на компьютере у первой карточки точки нет: она «притягивала» скролл обратно, и поворот начинался только со второго раза
      snaps[k].style.scrollSnapAlign = k === 0 && !phoneCases.matches ? 'none' : '';
    }
  }
  // клик по краю куба — прокрутить к следующей / предыдущей карточке; по центру — ссылка карточки
  deck.addEventListener('click', e => {
    const r = deck.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
    if (x > 0.2 && x < 0.8) return;
    e.preventDefault();
    const n = clamp(Math.round(phi) + (x >= 0.8 ? 1 : -1), 0, N - 1);
    const pad = parseFloat(getComputedStyle(pin).paddingTop) || 0;
    const HOLD = holdH(), len = pin.offsetHeight - pad - 2 * innerHeight - HOLD;
    scrollTo({ top: pin.offsetTop + pad + HOLD + len * n / (N - 1), behavior: 'smooth' });
  });

  /* ---------- мобилка: один свайп — одна карточка ----------
     Пока экран с кубом закреплён, свайп не прокручивает страницу свободно, а плавно ведёт к соседней
     карточке. После последней — к блоку проектов (карточка улетает в сетку). На первой карточке свайп
     назад отдаёт обычный скролл (к первому экрану). Стрелки делают то же самое. */
  function initPaging() {
    const mq = matchMedia('(max-width: 767px)');
    const root = document.documentElement;
    const snapY = k => pin.offsetTop + snaps[k].offsetTop;
    const endY = () => pin.offsetTop + pin.offsetHeight - innerHeight;      // блок проектов закрыл экран
    const posY = k => k >= N ? endY() : snapY(Math.max(0, k));
    const nearest = () => { let b = 0; for (let k = 1; k < N; k++) if (Math.abs(scrollY - snapY(k)) < Math.abs(scrollY - snapY(b))) b = k; return b; };
    const inRange = () => scrollY >= snapY(0) - 6 && scrollY <= snapY(N - 1) + 6;
    let anim = 0, animating = false;
    function go(k) {
      const from = scrollY, to = posY(k), t0 = performance.now(), D = k >= N ? 1300 : 750;   // перелёт в проекты — чуть дольше и мягче
      cancelAnimationFrame(anim); animating = true;
      const ease = k >= N ? (t => -(Math.cos(Math.PI * t) - 1) / 2)   // синус: без резкого разгона в середине
                          : (t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      const step = now => {
        const t = Math.min(1, (now - t0) / D);
        scrollTo(0, from + (to - from) * ease(t));
        if (t < 1) anim = requestAnimationFrame(step); else { animating = false; updateArrows(); }
      };
      anim = requestAnimationFrame(step);
    }
    // стрелки
    const arrows = document.querySelector('.case-arrows');
    if (arrows) document.body.appendChild(arrows);          // свой закреплённый слой, вне экрана с 3D-кубом
    const prev = document.querySelector('.case-arrow--prev'), next = document.querySelector('.case-arrow--next');
    // показываем, только пока экран с кейсами закреплён (до наезда блока проектов) — переключение один раз на границе
    let shown = null;
    const showArrows = () => {
      const on = mq.matches && scrollY >= pin.offsetTop - 2 && scrollY < snapY(N - 1) + innerHeight * .35;
      if (on !== shown && arrows) { shown = on; arrows.classList.toggle('is-on', on); }
    };
    function updateArrows() {}   // стрелки всегда видны одинаково — без затухания на первой карточке (мигали при листании)
    prev && prev.addEventListener('click', () => { if (!animating) go(nearest() - 1); });
    next && next.addEventListener('click', () => { if (!animating) go(nearest() + 1); });
    // свайпы
    let touching = false, handle = false, decided = false, y0 = 0, dy = 0, k0 = 0;
    // ВАЖНО: обработчики касаний — только на блоке с кубом, не на всём окне. Обработчик touchmove, который может
    // отменить прокрутку (passive: false), на всём окне заставлял iPhone согласовывать со скриптом КАЖДОЕ движение
    // пальца по всему сайту — прокрутка шла рывками везде (FAQ, мокап, лента)
    pin.addEventListener('touchstart', e => {
      if (!mq.matches || e.touches.length > 1) return;
      if (document.body.classList.contains('menu-open') || document.body.classList.contains('modal-open')) return;   // меню и форма листаются сами
      touching = true; decided = false; dy = 0; y0 = e.touches[0].clientY;
      handle = !animating && inRange(); k0 = nearest();
      if (animating) handle = true;                         // пока карточка доезжает — новый свайп не скроллит страницу
    }, { passive: true });
    pin.addEventListener('touchmove', e => {
      if (!touching || !handle) return;
      dy = e.touches[0].clientY - y0;
      if (!decided && Math.abs(dy) > 4) { decided = true; if (dy > 0 && k0 === 0 && !animating) { handle = false; return; } }
      if (e.cancelable) e.preventDefault();
    }, { passive: false });
    addEventListener('touchend', () => {
      if (!touching) return; touching = false;
      if (!handle || animating) return;
      if (Math.abs(dy) > 24) go(k0 + (dy < 0 ? 1 : -1));    // палец вверх — следующая карточка
    }, { passive: true });
    // инерция снаружи: свайп с первого экрана или из проектов не должен проскочить карточки
    let lastY = scrollY;
    addEventListener('scroll', () => {
      if (!mq.matches || animating || touching) { lastY = scrollY; showArrows(); return; }
      const a = snapY(0), z = snapY(N - 1);
      if (Math.abs(scrollY - lastY) > innerHeight * .9) { lastY = scrollY; showArrows(); return; }   // переход по ссылке меню — не инерция
      if (lastY < a - 2 && scrollY > a + 2 && scrollY < endY()) { root.style.overflow = 'hidden'; scrollTo(0, a); requestAnimationFrame(() => { root.style.overflow = ''; }); }
      else if (lastY > z + 2 && lastY <= endY() + 2 && scrollY < z - 2 && scrollY > a) { root.style.overflow = 'hidden'; scrollTo(0, z); requestAnimationFrame(() => { root.style.overflow = ''; }); }
      lastY = scrollY; updateArrows(); showArrows();
    }, { passive: true });
    showArrows();
    updateArrows();
  }

  /* ===================== запуск ===================== */
  let raf = 0, tPrev = 0;
  const projSec = document.getElementById('proj');
  const loop = now => {
    const dt = Math.min(64, now - (tPrev || now)); tPrev = now;
    phi += (scrollTarget() - phi) * (1 - Math.exp(-dt / 110));   // мягко догоняет скролл
    pose();
    // когда блок проектов закрыл больше половины экрана, строку за ним не перерисовываем — телефону легче вести перелёт карточки
    if (!projSec || projSec.getBoundingClientRect().top > innerHeight * .45) drawRoom(now);
    raf = requestAnimationFrame(loop);
  };
  new IntersectionObserver(([en]) => {
    cancelAnimationFrame(raf); tPrev = 0;
    if (en.isIntersecting) raf = requestAnimationFrame(loop);
  }, { rootMargin: '100px' }).observe(section);

  (document.fonts ? document.fonts.load(FONT) : Promise.resolve()).then(() => {
    layout(); placeSnaps();
    let lastW = innerWidth;   // панель браузера на телефоне меняет только высоту — холст и точки не пересчитываем
    addEventListener('resize', () => { if (innerWidth === lastW && matchMedia('(hover: none)').matches) return; lastW = innerWidth; layout(); placeSnaps(); });
    initPaging();
  });
})();
