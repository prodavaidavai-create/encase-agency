/* ENCASE · четвёртый блок: галерея в глубине (макеты 1269:50942 — начало, 1269:50975 — конец).
   Каждая картинка — точка в пространстве на своей глубине d (0 — у экрана, больше — дальше).
   Камера по скроллу едет вбок (вправо) и чуть вперёд; проекция: экран = центр + (мир − камера)·k,
   k = P / (P + d − camZ). Поэтому дальние (мелкие) картинки сдвигаются медленнее ближних — объём.
   Дальше: на последний экран обёртки наезжает белая страница «Какой сайт нужен…» (наклон −5.73° →
   ровно), Liquid Mining перелетает в её первую ячейку. В конце страница заворачивается (−9.24°)
   и уходит вверх, открывая оранжевый мокап; на него наезжает чёрный блок. */
(() => {
  const pin = document.getElementById('galPin'), field = document.getElementById('galField');
  if (!pin || !field) return;

  const G = 'assets/gallery/';
  // Лента — длинный фрейм 1269:50942 (2925×900): картинки стоят ровно как в макете, скролл везёт
  // фрейм справа налево. Перед этим долистанная сетка проектов уезжает влево, а РЭМ-Энерго
  // уменьшается и встаёт в ряд с картинками. Объём: каждая картинка парит и слегка развёрнута к центру экрана, как на изгибе.
  // r — x, y, w, h в px макета: положение во фрейме, когда он встал на экран (левый край фрейма = левый край экрана)
  // Картинки вырезаны из экспорта фрейма 1:1 (assets/gallery/f-*.webp, вместе с затемнениями из макета);
  // у тех, что во фрейме обрезаны его краем, rect — только видимая часть, и они не качаются по вертикали
  const ITEMS = [
    { src: 'f-fem',        r: [177, 0, 326, 68], edge: 1 },
    { src: 'f-concrete',   r: [544, 97, 117, 135] },
    { src: 'f-blockchain', r: [891, 173, 326, 376] },
    { src: 'f-news',       r: [732, 294, 116, 136] },
    { src: 'f-sport',      r: [431, 525, 232, 187] },
    { src: 'f-mirage',     r: [199, 755, 160, 145], edge: 1 },
    { src: 'f-unique',     r: [1280, 399, 212, 267] },
    { src: 'f-lmdark',     r: [1023, 734, 469, 166], edge: 1 },
    { src: 'f-lumine',     r: [1550, 201, 195.7, 229.5] },
    { src: 'f-blue',       r: [1666, 587, 224, 168] },
    { src: 'f-green',      r: [2382, 204, 78, 90] },
    { src: 'f-laptop',     r: [2520, 0, 265, 165], edge: 1 },
  ];
  const REM = { r: [700, 700, 232, 152], m: 1 };          // место РЭМ-Энерго в ленте
  const KEY = { src: 'key-md', r: [1991, 316, 469, 444], m: 1 };   // Liquid Mining: в конце ленты встаёт в центр
  const FW = 2925, VW = 1440;                             // ширина фрейма и экрана макета
  const U_END = FW - VW + VW;                             // путь ленты: въезд на экран (1440) + прокрутка фрейма (1485)
  const mOf = () => 1;                                    // все едут вместе — раскладка всё время как во фрейме

  const mk = (src, pos) => {
    const el = document.createElement('div');
    el.className = 'gi';
    el.style.backgroundImage = `url("${G}${src}.webp")`;
    if (pos) el.style.backgroundPosition = pos;
    field.appendChild(el);
    return el;
  };
  for (const it of ITEMS) {
    it.m = mOf(it.r[2]);
    it.d = it.edge ? 1 : .84 + Math.min(1, Math.max(0, (it.r[2] - 78) / 391)) * .34;   // 0.84 — далеко, 1.18 — близко
    it.ph = Math.random() * 6.28; it.ph2 = Math.random() * 6.28;   // своя фаза «парения»
    it.el = mk(it.src, it.pos);
    it.el.style.zIndex = Math.round(it.d * 1000);                  // ближние поверх дальних
    // затемнение дальних — чёрный слой ::after, не filter: iPhone перерисовывал фильтр каждый кадр поворота, и лента дрожала
    it.el.style.setProperty('--dim', it.edge ? 0 : (1 - (.62 + .38 * Math.min(1, (it.d - .84) / .34))).toFixed(2));
    it.el.style.transformOrigin = it.edge ? (it.r[1] <= 0 ? '50% 0' : '50% 100%') : '50% 50%';
  }
  REM.ph = 1.3; REM.ph2 = 4.1;
  KEY.el = mk(KEY.src);
  KEY.el.style.zIndex = 3000;

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const io = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  // экранный x/y картинки при пройденном пути ленты u (px макета)
  const sx = (X, m, u) => CX + (X + (VW - u) * m - VW / 2) * S;
  const sy = Y => CY + (Y - 450) * S;

  // копии ячеек проектов, видимых на последнем экране сетки: галерея ложится поверх сетки
  // ровно в момент, когда сетка долистана, и дальше эти копии уезжают влево вместе с лентой
  const grid = document.getElementById('projGrid');
  let clones = [];
  function cloneCells() {
    for (const c of clones) c.el.remove();
    clones = [];
    if (!grid) return;
    const pr = pin.getBoundingClientRect();
    const cells = [...grid.children];
    cells.forEach((cell, i) => {
      const b = cell.getBoundingClientRect();
      const x = b.left, y = b.top - pr.top;                  // положение на экране в момент, когда лента встаёт
      if (y + b.height < 0 || y > H) return;
      const el = cell.cloneNode(true);
      el.classList.add('gcl');
      el.removeAttribute('href');
      Object.assign(el.style, { width: b.width + 'px', height: b.height + 'px' });
      field.appendChild(el);
      clones.push({ el, x, y, w: b.width, h: b.height, rem: i === cells.length - 1, img: el.querySelector('.pc-img') });
    });
  }

  let S = 1, CX = 720, CY = 450, W = 0, H = 0;
  const CSS_PAR = CSS.supports('animation-timeline: view()');
  const phone = () => W < 768;
  // ТЕЛЕФОН: лента целиком на анимациях браузера, привязанных к прокрутке (scroll-driven animations) — без скрипта
  // на каждом кадре. iPhone двигает такие анимации вместе со скроллом сам, поэтому ничего не дрожит.
  // Упрощения на телефоне: нет перелёта Liquid Mining в белую страницу и нет наклона листов.
  const CSSM = () => phone() && CSS_PAR;
  const GHK = .8;                                          // пауза в начале (доля экрана) — как в render
  // ТЕЛЕФОН: лента — неподвижный коллаж. Блок обычной высоты, без закрепления и без движения от скролла:
  // на iPhone любая привязка картинок к прокрутке дрожала. Берём кадр ленты, где на экране больше всего фото.
  // раскладка коллажа на экране 390×844 (px): [x, y, ширина]; высота — по пропорции картинки
  const COLLAGE = {
    'f-concrete': [22, 120, 96], 'f-blockchain': [146, 96, 214], 'f-green': [52, 262, 48],
    'f-news': [24, 336, 92], 'key-md': [128, 344, 238], 'f-unique': [18, 486, 104],
    'f-lumine': [24, 640, 118], 'f-sport': [170, 600, 196],
  };
  function buildStatic() {
    const k = W / 390, oy = (H - 844 * k) / 2;
    const put1 = (el, r, ratio) => {
      if (!r) { el.style.display = 'none'; return; }
      const w = r[2] * k;
      el.style.display = ''; el.style.animation = 'none'; el.style.visibility = '';
      el.style.width = w + 'px'; el.style.height = w * ratio + 'px';
      el.style.transform = `translate3d(${(r[0] * k).toFixed(1)}px, ${(r[1] * k + oy).toFixed(1)}px, 0)`;
    };
    for (const it of ITEMS) put1(it.el, COLLAGE[it.src], it.r[3] / it.r[2]);
    if (KEY.el.parentNode !== field) { field.appendChild(KEY.el); KEY.el.classList.remove('gi--key'); }
    put1(KEY.el, COLLAGE[KEY.src], KEY.r[3] / KEY.r[2]);
    for (const c of clones) c.el.style.display = 'none';  // копии сетки не нужны — коллаж идёт после сетки
    thumb && thumb.classList.remove('is-waiting');
    page.style.transform = '';
  }
  let sheetCSS = null;
  // ТЕЛЕФОН (облегчённая лента): все фото лежат в ОДНОЙ полосе, и браузер двигает её целиком одной анимацией,
  // привязанной к прокрутке (scroll-driven). Раньше каждая из 13 картинок двигалась своей анимацией со своей
  // скоростью — iPhone не справлялся. Глубина осталась в размерах и затемнении, скорость у всех одна.
  // Feminite и тёмный Liquid Mining на телефоне целиком (на десктопе это обрезанные краем экрана полоски).
  const FULL = { 'f-fem': ['f-fem-full2', [177, -308, 326, 376]], 'f-lmdark': ['f-lmdark-full2', [1023, 734, 469, 376]],
    'f-laptop': ['f-laptop-full2', [2507, -102, 291, 267]] };
  // ТЕЛЕФОН: лента сама медленно плывёт влево по кругу (бегущая строка), блок прокручивается как обычный —
  // без закрепления и без привязки к скроллу. Связку «закреплённый экран + движение от пальца» iPhone
  // рисовал с дрожью при любом облегчении. Бегущую строку браузер ведёт сам, ровно.
  let strip = null, copies = [];
  const MARQ_S = 43;                                       // секунд на полный круг (в 1,5 раза быстрее прежних 65)
  function buildMarquee() {
    if (!strip) { strip = document.createElement('div'); strip.className = 'gal-strip'; field.appendChild(strip); }
    for (const c of copies) c.remove(); copies = [];
    const L = FW * S;                                      // длина круга — весь фрейм ленты
    const place = (el, x, y, w, h) => {
      if (el.parentNode !== strip) strip.appendChild(el);
      Object.assign(el.style, { animation: 'none', visibility: '', display: '', width: w + 'px', height: h + 'px',
        transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)` });
    };
    const twin = (el, x, y) => {                           // вторая копия — сразу за первой, чтобы круг был бесшовным
      const t = el.cloneNode(true); t.removeAttribute('id'); strip.appendChild(t); copies.push(t);
      t.style.transform = `translate3d(${(x + L).toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    };
    for (const it of ITEMS) {
      let [X, Y, w, h] = it.r, edge = it.edge;
      const full = FULL[it.src];
      if (full) { [X, Y, w, h] = full[1]; edge = 0; it.el.style.backgroundImage = `url("${G}${full[0]}.webp")`; it.el.style.setProperty('--dim', 0); }
      const k = edge ? 1 : it.d;
      const x = X * S + w * S * (1 - k) / 2, y = sy(Y) + h * S * (1 - k) / 2;
      place(it.el, x, y, w * S * k, h * S * k); twin(it.el, x, y);
    }
    KEY.el.classList.remove('gi--key');
    place(KEY.el, KEY.r[0] * S, sy(KEY.r[1]), KEY.r[2] * S, KEY.r[3] * S); twin(KEY.el, KEY.r[0] * S, sy(KEY.r[1]));
    for (const c of clones) c.el.style.display = 'none';  // копии сетки не нужны — блок идёт после сетки
    thumb && thumb.classList.remove('is-waiting');
    page.style.transform = '';
    if (!sheetCSS) { sheetCSS = document.createElement('style'); document.head.appendChild(sheetCSS); }
    sheetCSS.textContent = `@keyframes gmarq{from{transform:translate3d(0,0,0)}to{transform:translate3d(${(-L).toFixed(1)}px,0,0)}}`;
    strip.style.animation = `gmarq ${MARQ_S}s linear infinite`;
  }
  // бегущая строка не крутится, пока блок не на экране
  new IntersectionObserver(([en]) => { if (strip) strip.style.animationPlayState = en.isIntersecting ? 'running' : 'paused'; }).observe(pin);
  function layout() {
    W = innerWidth; H = pin.querySelector('.gal').clientHeight;
    S = W < 768 ? W / 820 : Math.max(W / 1440, H / 900);   // фрейм на всю высоту экрана (обрезанные краем картинки прилегают к краю); на телефоне крупнее
    CX = W / 2; CY = H / 2;
    for (const it of ITEMS) { const k = it.edge ? 1 : it.d; it.el.style.width = it.r[2] * S * k + 'px'; it.el.style.height = it.r[3] * S * k + 'px'; }
    cloneCells();
    if (phone()) buildMarquee();
  }
  // поворот к центру экрана — как будто картинки висят на изгибе
  const tilt = xc => `perspective(${Math.round(1400 * S)}px) rotateY(${(clamp((xc - CX) / W, -.8, .8) * -16).toFixed(2)}deg)`;

  // белая страница пятого блока: наезжает на последний экран обёртки галереи
  const svc = document.getElementById('svc'), page = document.getElementById('svcPage');
  const thumb = document.getElementById('svcThumb');
  const mockPin = document.getElementById('mockPin'), mockBg = document.getElementById('mockBg');
  // ключевая картинка летит поверх белой страницы — поэтому она в отдельном фиксированном слое
  document.body.appendChild(KEY.el);
  KEY.el.classList.add('gi--key');

  let tS = -1, tPrev = 0, settling = false, pS = -1;
  // стиль пишем, только если значение поменялось: раньше каждый кадр прокрутки (по всему низу сайта) заново
  // записывались одни и те же стили — iPhone на каждую запись пересобирал слои, и закреплённые блоки дрожали
  const put = (el, prop, v) => { const k = '_s_' + prop; if (el[k] !== v) { el[k] = v; el.style[prop] = v; } };
  const cls = (el, c, on) => { const k = '_c_' + c; if (el[k] !== on) { el[k] = on; el.classList.toggle(c, on); } };
  function render(now = performance.now()) {
    const tt = now / 1000;
    const r = pin.getBoundingClientRect();
    // GH — пауза в начале: последний экран сетки (Бадзоев, РЭМ-Энерго) стоит, лента трогается только со следующего прокрута
    const GH = H * GHK;
    const len = r.height - 2 * H - GH;                    // последний экран — наезд белой страницы
    const p = clamp((-r.top - GH) / Math.max(1, len));
    // на телефоне лента плавно догоняет скролл (≈80 мс): iPhone присылает положение прокрутки неровно — без этого всё подрагивало
    const dtp = Math.min(50, now - (tPrev || now));
    if (!phone() || pS < 0 || Math.abs(p - pS) < .0003) pS = p; else pS += (p - pS) * (1 - Math.exp(-dtp / 80));
    const t1 = pS;
    const sv = svc.getBoundingClientRect().top;
    // 0 — страница внизу за экраном, 1 — встала на место. Колесо мыши крутит рывками, поэтому прогресс
    // плавно догоняет скролл (≈110 мс) — и страница, и летящая картинка двигаются без дёрганья
    // на телефоне перелёт заканчивается раньше (к 80% въезда страницы) и без сглаживания: дальше картинка уже
    // в ячейке страницы и едет вместе с ней сама — а не догоняет её из отдельного слоя (на iPhone это и моросило)
    const tRaw = phone() ? clamp((1 - sv / H) / .8) : clamp(1 - sv / H);
    const dt = Math.min(50, now - (tPrev || now)); tPrev = now;
    if (phone() || tS < 0 || Math.abs(tRaw - tS) < .0008 || (tRaw === 0 && tS < .01) || (tRaw === 1 && tS > .995)) tS = tRaw;
    else tS += (tRaw - tS) * (1 - Math.exp(-dt / 110));
    settling = tS !== tRaw || pS !== p;
    const tIn = tS;
    const eIn = io(tIn);

    const u = t1 * U_END;                                 // пройденный путь ленты, px макета
    if (phone()) return;                                  // телефон: бегущая строка (buildMarquee)
    if (r.bottom > 0 && r.top < H) {
      // лента упрощена, чтобы не дрожала: каждая картинка только сдвигается (translate3d) — без «парения»,
      // поворотов и масштаба, которые пересчитывались каждый кадр. Объём остаётся за счёт глубины:
      // ближние (крупные) едут быстрее и шире, дальние — медленнее и темнее
      for (const it of ITEMS) {
        const [X, Y, w, h] = it.r, k = it.edge ? 1 : it.d;
        const bx = sx(X, 1, u) + w * S / 2, by = sy(Y) + h * S / 2;
        const xc = CX + (bx - CX) * it.d;
        if (xc < -W || xc > 2 * W) { if (it.vis !== false) { put(it.el, 'visibility', 'hidden'); it.vis = false; } continue; }
        const yc = it.edge ? by : CY + (by - CY) * (1 + (it.d - 1) * .5);
        if (it.vis !== true) { put(it.el, 'visibility', ''); it.vis = true; }
        put(it.el, 'transform', `translate3d(${(xc - w * S * k / 2).toFixed(2)}px, ${(yc - h * S * k / 2).toFixed(2)}px, 0)`);
      }
      // ячейки проектов уезжают влево; РЭМ-Энерго по пути уменьшается и встаёт на своё место в ленте
      const eR = io(clamp(u / VW));
      for (const c of clones) {
        let x = c.x - u * S, y = c.y, w = c.w, h = c.h, extra = '';
        if (c.rem) {
          const fy = 0;
          const rx = sx(REM.r[0], 1, u), ry = sy(REM.r[1]) + fy, rw = REM.r[2] * S, rh = REM.r[3] * S;
          x = lerp(c.x - u * S * .35, rx, eR); y = lerp(y, ry, eR);
          w = lerp(w, rw, eR); h = lerp(h, rh, eR);
          cls(c.el, 'is-gone', u > 4);         // подпись гаснет сразу, как карточка поехала (CSS, .2 с)
          put(c.el, 'width', w + 'px'); put(c.el, 'height', h + 'px');
        }
        if (x > W + 50 || x + w < -50) { put(c.el, 'visibility', 'hidden'); continue; }
        put(c.el, 'visibility', '');
        put(c.el, 'transform', `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`);
        if (c.img && !phone()) {                           // Айри: то же движение фото, что в сетке (на телефоне фото неподвижно)
          const top = y + Math.max(0, r.top);
          const pp = clamp((H - top) / (H + h));
          const ex = c.img.offsetHeight - h;
          put(c.img, 'transform', `translate3d(0, ${(-pp * ex).toFixed(1)}px, 0)`);
        }
      }
    }

    // белая страница: снизу под наклоном −5.73° и чуть меньше (как в макете 1269:50975) → ровно;
    // в конце (низ страницы поднялся выше низа экрана) заворачивается на −9.24° и уходит вверх
    const ph = page.offsetHeight, pb = sv + svc.offsetHeight;
    const tOut = io(clamp((H - pb) / (H * .9)));
    const ang = lerp(-5.73, 0, eIn) + lerp(0, -9.24, tOut);
    const sc = lerp(.905, 1, eIn);
    put(page, 'transform', tIn >= 1 && tOut <= 0 ? '' : `rotate(${ang.toFixed(3)}deg) scale(${sc.toFixed(4)})`);

    // Liquid Mining едет в ленте вместе со всеми; пока наезжает страница — перелетает в первую ячейку списка
    const ke = KEY.el;
    if (r.top > H || tIn >= 1) {
      put(ke, 'visibility', 'hidden');
      cls(thumb, 'is-waiting', tIn < 1 && r.top <= H);
    } else {
      put(ke, 'visibility', '');
      cls(thumb, 'is-waiting', true);
      const top0 = Math.max(0, r.top);                    // блок ещё въезжает снизу — сдвиг вместе с ним
      let w = KEY.r[2] * S, h = KEY.r[3] * S;
      let cx = sx(KEY.r[0], 1, u) + w / 2, cy = top0 + sy(KEY.r[1]) + h / 2;
      let rot = 0;
      if (tIn > 0) {
        const b = thumb.getBoundingClientRect();          // центр ячейки (рамка повёрнутой ячейки — центр тот же)
        const e = eIn;
        cx = lerp(cx, b.left + b.width / 2, e); cy = lerp(cy, b.top + b.height / 2, e);
        w = lerp(w, thumb.offsetWidth * sc, e); h = lerp(h, thumb.offsetHeight * sc, e);
        rot = lerp(rot, ang, e);
      }
      put(ke, 'width', w + 'px'); put(ke, 'height', h + 'px');
      put(ke, 'transform', `translate3d(${(cx - w / 2).toFixed(1)}px, ${(cy - h / 2).toFixed(1)}px, 0) rotate(${rot.toFixed(3)}deg)`);
    }

    // оранжевый мокап: выходит из-под страницы и по скроллу поднимается; сверху наезжает блок отзывов (sheets.js)
    const m = mockPin.getBoundingClientRect();
    // пока страница въезжает с наклоном, мокап под ней не должен выглядывать из-за углов
    put(mockPin, 'visibility', tIn < 1 ? 'hidden' : '');
    if (m.top < H && m.bottom > 0 && !phone() && !CSS_PAR) {   // движение ведёт CSS (cube.css), на телефоне фон стоит
      const mp = clamp(-m.top / Math.max(1, m.height - H));          // 0…1 по всей обёртке
      const mh = mockBg.offsetHeight - H;
      put(mockBg, 'transform', `translate3d(0, ${(-mh * clamp((H - m.top) / (m.height))).toFixed(1)}px, 0)`);
    }
  }

  let raf = 0, live = false;
  const tick = now => { raf = 0; render(now); if (settling) raf = requestAnimationFrame(tick); };
  const req = () => { if (!raf) raf = requestAnimationFrame(tick); };
  new IntersectionObserver(([en]) => { live = en.isIntersecting; if (live) req(); }).observe(pin);
  addEventListener('scroll', req, { passive: true });
  // на телефоне панель браузера при прокрутке прячется/появляется — это «resize» только по высоте;
  // пересобирать ленту на каждый такой раз нельзя (картинки дрожат) — пересчёт только при смене ширины
  let lastW = innerWidth;
  addEventListener('resize', () => { if (innerWidth === lastW && matchMedia('(hover: none)').matches) return; lastW = innerWidth; layout(); req(); });
  layout(); req();
})();
