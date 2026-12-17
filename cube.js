/* ENCASE · первый экран: прелоадер, сборка куба, управление кубом мышью.
   Куб отрендерен в Blender (куб-blender/anim.py), камера неподвижна, фон прозрачный:
   assets/seq-b/f000… — сначала сборка (meta.intro кадров, 24 fps), потом серия «поворот за мышью»
   (meta.turn кадров: финальная поза, куб ±18° вокруг вертикали; средний кадр = последний кадр сборки).
   meta.json — для каждого кадра кроп (x,y,w,h в px рендера) и где куб (cx,cy,ch — одинаковые везде).
   Прошлая версия на кадрах Kling — в папке «куб-kling-резерв». */
(() => {
  const V = 'b12';                                   // версия кадров — сбрасывает кэш браузера
  const DIR = 'assets/seq-b/';
  const SRC = i => `${DIR}f${String(i).padStart(3, '0')}.webp?v=${V}`;
  let FPS = 24;                                     // кадров сборки в секунду рендера (из meta.introFps)
  const canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;   // поворот за мышью нужен только тут

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  const $ = id => document.getElementById(id);
  const body = document.body, hero = $('hero'), canvas = $('cube'), ctx = canvas.getContext('2d');
  const pl = $('pl'), hint = $('hint');
  const pars = [...document.querySelectorAll('.par')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (matchMedia('(hover: none)').matches) hint.textContent = 'Коснитесь экрана - куб соберётся заново';

  /* ---------- загрузка ----------
     Прелоадер ждёт только сборку и финальный кадр (~6.5 МБ). Серия «поворот за мышью» (~10 МБ)
     догружается после появления экрана и только там, где есть мышь; кадры — от середины к краям,
     пока их нет, рисуется ближайший загруженный. На телефоне поворота нет — она не грузится вовсе. */
  let FRAMES = 0, INTRO = 0, TURN = 0, MOUSE_FROM = 0, MOUSE_TO = 0, REST = 0;
  let frames = [], meta = null, loaded = 0, need = 1;
  const loadFrame = i => new Promise(res => {
    if (frames[i]) return res();
    const im = new Image();
    im.decoding = 'async';
    im.onload = () => { frames[i] = im; loaded++; res(); };
    im.onerror = () => { loaded++; res(); };
    im.src = SRC(i);
  });
  const ready = Promise.all([
    fetch(`${DIR}meta.json?v=${V}`).then(r => r.json()).then(j => {
      meta = j.frames; INTRO = j.intro; TURN = j.turn; FRAMES = INTRO + TURN; FPS = j.introFps || 24;
      MOUSE_FROM = INTRO; MOUSE_TO = FRAMES - 1; REST = INTRO + (TURN - 1) / 2;
      frames = new Array(FRAMES);
      const first = [...Array(INTRO).keys(), REST];
      need = first.length;
      return Promise.all(first.map(loadFrame));
    }),
    document.fonts ? document.fonts.ready : Promise.resolve(),
  ]);
  function loadTurn() {
    if (!canHover || !TURN) return;
    const order = [];
    for (let d = 1; d <= (TURN - 1) / 2; d++) order.push(REST - d, REST + d);
    let k = 0;
    const next = () => { if (k < order.length) loadFrame(order[k++]).then(next); };
    for (let n = 0; n < 4; n++) next();               // 4 запроса параллельно, сборке не мешает
  }
  // ближайший загруженный кадр серии поворота (пока догружается)
  function avail(i) {
    if (frames[i] || i < INTRO) return i;
    for (let d = 1; d < TURN; d++) {
      if (i - d >= INTRO && frames[i - d]) return i - d;
      if (i + d < FRAMES && frames[i + d]) return i + d;
    }
    return REST;
  }

  /* ---------- прелоадер: фон сайта, по центру печатаются и стираются слова ----------
     Когда кадры загружены и очередное слово допечатано — экран делится по вертикали:
     левая половина уезжает вверх, правая вниз, под ними уже собирается куб. */
  // печатается только «Encase Agency»: допечатали — держим, пока грузятся кадры, — стираем — фон расходится
  const WORD = 'Encase Agency';
  const TYPE_MS = 38, ERASE_MS = 19, HOLD_MS = 325, SPLIT_MS = 600;
  const plTexts = [...document.querySelectorAll('.pl-type')];
  let done = false;
  body.style.overflow = 'hidden';
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const show = t => plTexts.forEach(el => { el.textContent = t; });
  (async function typewriter() {
    if (reduced) { await ready; return finishLoader(); }
    for (let i = 1; i <= WORD.length; i++) { show(WORD.slice(0, i)); await wait(TYPE_MS); }
    await Promise.all([wait(HOLD_MS), ready]);
    for (let i = WORD.length - 1; i >= 0; i--) { show(WORD.slice(0, i)); await wait(ERASE_MS); }
    pl.classList.add('is-empty'); await wait(125);
    finishLoader();
  })();

  function finishLoader() {
    if (done) return; done = true;
    const reveal = () => {
      body.classList.add('is-reveal');                   // текст выезжает, куб начинает сборку
      if (!reduced) startIntro(350);                     // половинки разъезжаются — разлёт кубиков уже виден
      setTimeout(() => { body.classList.remove('is-loading'); body.classList.add('is-live'); }, 1450);
    };
    if (reduced) { pl.remove(); body.style.overflow = ''; mode = 'live'; cur = goal = REST; turnStarted = true; loadTurn(); reveal(); return; }
    // первые кадры сборки распаковываются заранее — без рывка на старте
    Promise.race([
      Promise.all(Array.from({ length: 24 }, (_, i) => want(i))),
      wait(600),
    ]).then(() => {
      pl.classList.add('is-split');                       // левая половина вверх, правая вниз
      reveal();
      setTimeout(() => { pl.remove(); body.style.overflow = ''; }, SPLIT_MS + 50);
    });
  }

  /* ---------- раскладка сцены ---------- */
  let mobile = false, W = 1440, S = 1, SH = 900, DPR = 1;
  let cube = { cx: 720, cy: 462, h: 486 };
  function layout() {
    mobile = innerWidth < 768;
    W = mobile ? 390 : 1440;
    const H0 = mobile ? 844 : 900;
    S = innerWidth / W;
    SH = hero.clientHeight / S;
    document.documentElement.style.setProperty('--s', S);
    document.documentElement.style.setProperty('--sh', SH + 'px');
    document.documentElement.classList.toggle('hero-short', !mobile && SH < 702);   // строке доверия негде встать между подзаголовком и AGENCY
    DPR = Math.min(mobile ? 3 : 2, devicePixelRatio || 1);   // на iPhone экран 3x — иначе куб мылится
    canvas.width = Math.round(innerWidth * DPR);
    canvas.height = Math.round(hero.clientHeight * DPR);
    const fit = Math.min(1, SH / H0);
    cube = mobile
      ? { cx: 195, cy: SH * 570 / 844, h: 276 * fit }   // куб 250×276, центр на 570 — не заходит на строку «50+ проектов» над AGENCY
      : { cx: 720, cy: SH * 462 / 900, h: 486 * fit };
  }

  // кадр рендера → макет: куб на месте и размере из макета. Камера в Blender неподвижна,
  // поэтому одно и то же преобразование для всех кадров — движение показывается как есть
  function place() {
    const m = meta[0], k = cube.h / m.ch;
    return { k, x: cube.cx - m.cx * k, y: cube.cy - m.cy * k };
  }

  /* ---------- распакованные кадры ----------
     Браузер распаковывает webp только при первой отрисовке (15–30 мс на кадр) — это давало рывки.
     Поэтому кадры заранее распаковываются в фоне (createImageBitmap) окном впереди текущего кадра;
     серию «поворот за мышью» держим всегда. */
  const bmp = [], pending = new Map();
  const AHEAD = 36;                                    // запас распакованных кадров (~1.5 с сборки)
  function bmpSize(i) {
    const im = frames[i], m = meta[i];
    const hPx = m.h * (cube.h / m.ch) * S * DPR * 1.04;
    return hPx < im.naturalHeight * 0.92
      ? { resizeHeight: Math.round(hPx), resizeWidth: Math.round(hPx * im.naturalWidth / im.naturalHeight), resizeQuality: 'high' }
      : null;
  }
  function want(i) {
    if (bmp[i]) return Promise.resolve();
    if (pending.has(i)) return pending.get(i);
    const im = frames[i];
    if (!im || !im.naturalWidth || !window.createImageBitmap) return Promise.resolve();
    const opt = bmpSize(i);
    const pr = (opt ? createImageBitmap(im, opt) : createImageBitmap(im))
      .then(b => { pending.delete(i); bmp[i] = b; }, () => pending.delete(i));
    pending.set(i, pr);
    return pr;
  }
  function manageBitmaps() {
    const c = Math.floor(cur);
    for (let i = 0; i < FRAMES; i++) {
      const keep = (i >= MOUSE_FROM && frames[i] && (canHover || i === REST)) || (mode === 'intro' && i >= c - 2 && i <= c + AHEAD) || (mode === 'wait' && i < 24);
      if (keep) want(i);
      else if (bmp[i]) { bmp[i].close(); bmp[i] = null; }
    }
  }
  function resetBitmaps() { bmp.forEach((b, i) => { if (b) { b.close(); bmp[i] = null; } }); }

  /* ---------- состояние ---------- */
  let cur = 0, vel = 0;        // текущий кадр (дробный — соседние кадры смешиваются) и его скорость
  let goal = 0;                // сглаженная цель от мыши
  let mode = 'wait';           // wait → intro → live
  let introStart = 0, introMs = 0;
  let mx = 0.5, my = 0.5, smx = 0.5, smy = 0.5, lastMove = 0, moved = false;
  let breath = 0, liveSince = 0, turnStarted = false;

  // сборка в 2 раза быстрее рендера (24 → 48 кадров в секунду), соседние кадры смешиваются
  const SPEED = 2;
  // hold — сколько мс первый кадр (кубики разлетелись) стоит на месте, прежде чем они полетят
  function startIntro(hold = 250) { mode = 'intro'; introMs = (INTRO - 1) / (FPS * SPEED) * 1000; introStart = performance.now() + hold; cur = 0; vel = 0; }

  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    mx = e.clientX / innerWidth; my = e.clientY / innerHeight;
    lastMove = performance.now();
    if (!moved && body.classList.contains('is-live')) { moved = true; setTimeout(() => hint.classList.add('is-off'), 2500); }
  }, { passive: true });

  // клик по экрану (не по ссылкам) — куб снова разлетается и собирается
  hero.addEventListener('click', e => {
    if (e.target.closest('a, button') || !body.classList.contains('is-live')) return;
    startIntro();
  });

  /* ---------- цикл отрисовки ---------- */
  let tLoop = performance.now();
  function loop(now) {
    const dt = Math.min(50, now - tLoop); tLoop = now;
    const ePar = 1 - Math.exp(-dt / 320);

    if (mode === 'intro') {
      const u = clamp((now - introStart) / introMs);
      cur = (INTRO - 1) * u;
      if (u >= 1) { mode = 'live'; cur = goal = REST; vel = 0; liveSince = now; if (!turnStarted) { turnStarted = true; loadTurn(); } }
    } else if (mode === 'live') {
      // мышь поворачивает куб; без мыши он спокойно возвращается в финальную позу.
      // цель сначала сглаживается, потом кадр догоняет её пружиной без перелёта — без рывков
      const active = moved && !mobile && now - lastMove < 3000;
      const m = clamp(mx), mm = m * m * (3 - 2 * m);
      const target = active ? lerp(MOUSE_FROM, MOUSE_TO, mm) : REST;
      goal += (target - goal) * (1 - Math.exp(-dt / 140));
      const w0 = 2 * Math.PI / 0.85;                   // критически задемпфированная пружина ≈0.4 с — без «залипания»
      const sec = dt / 1000;
      vel += (w0 * w0 * (goal - cur) - 2 * w0 * vel) * sec;
      cur = clamp(cur + vel * sec, MOUSE_FROM, MOUSE_TO);
    }

    // после сборки куб плавно уменьшается на 10% и дальше «дышит» уже в этом размере
    const want1 = mode === 'live' ? 1 : 0;
    breath += (want1 - breath) * (1 - Math.exp(-dt / 1400));
    const ph = (now - liveSince) / 1000;
    const scale = (1 - breath * 0.10) * (1 + breath * 0.035 * (0.5 - 0.5 * Math.cos(ph * Math.PI * 2 / 5.2)));
    const lift = breath * -7 * Math.sin(ph * Math.PI * 2 / 7.4);

    // параллакс: куб и текст слегка расходятся за мышью
    smx += ((moved ? mx : 0.5) - smx) * ePar;
    smy += ((moved ? my : 0.5) - smy) * ePar;
    const ox = (smx - 0.5) * -26, oy = (smy - 0.5) * -18;
    pars.forEach(el => {
      const k = +el.dataset.k;
      el.style.transform = `translate3d(${ox * k}px, ${oy * k}px, 0)`;
    });

    if (meta && frames[0]) manageBitmaps();
    if (mode !== 'wait' && meta) draw(cur, scale, ox, oy + lift);
    if (heroOn) requestAnimationFrame(loop); else looping = false;
  }

  function draw(f, scale, ox, oy) {
    // соседние кадры смешиваются только внутри своей серии (сборка / поворот)
    const hi = f < INTRO ? INTRO - 1 : FRAMES - 1;
    const f0 = avail(Math.floor(f)), f1 = avail(Math.min(hi, Math.floor(f) + 1)), t = f - Math.floor(f);
    const r = place();
    const k = r.k * scale;                               // «дыхание» — вокруг центра куба
    const x = cube.cx + (r.x - cube.cx) * scale + ox, y = cube.cy + (r.y - cube.cy) * scale + oy;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const s = S * DPR;
    ctx.setTransform(s, 0, 0, s, 0, 0);
    ctx.imageSmoothingQuality = 'high';
    const put = (i, a, op) => {
      const im = bmp[i] || frames[i], m = meta[i];
      if (!im || !(im.width || im.naturalWidth) || a <= 0.002) return;
      ctx.globalAlpha = a; ctx.globalCompositeOperation = op;
      ctx.drawImage(im, x + m.x * k, y + m.y * k, m.w * k, m.h * k);
    };
    put(f0, 1 - t, 'source-over');
    put(f1, t, 'lighter');
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }

  // куб рисуется только пока первый экран виден: раньше холст перерисовывался каждый кадр на всём сайте,
  // телефону не хватало сил — и все остальные анимации при прокрутке подрагивали
  // первый экран закреплён (sticky) под всем сайтом до самого низа — когда блок кейсов его полностью закрыл,
  // прячем его совсем: иначе в щель в 1px под закреплёнными блоками просвечивал оранжевый фон («оранжевая линия»)
  let heroOn = true, looping = true;
  const casesPin = document.getElementById('casesPin');
  const heroCheck = () => {
    const on = !casesPin || casesPin.getBoundingClientRect().top > 0;
    if (on === heroOn) return;
    heroOn = on; hero.style.visibility = on ? '' : 'hidden';
    if (heroOn && !looping) { looping = true; tLoop = performance.now(); requestAnimationFrame(loop); }
  };
  addEventListener('scroll', heroCheck, { passive: true });
  heroCheck();
  layout();
  let lastW = innerWidth;   // панель браузера на телефоне меняет только высоту — куб не перестраиваем
  addEventListener('resize', () => { if (innerWidth === lastW && matchMedia('(hover: none)').matches) return; lastW = innerWidth; layout(); resetBitmaps(); });
  requestAnimationFrame(loop);
})();
