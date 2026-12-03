/* ENCASE · страница кейса: шапка и меню, тексты слева меняются на месте, макеты высыпаются
   в чёрном блоке (как в футере главной), лист следующего кейса раскрывается по скроллу. */
(() => {
  const mob = matchMedia('(max-width: 767px)');

  /* пришли с листа предыдущего кейса: белый экран с той же строкой «Следующий кейс — название — тип» и допечатанным
     «Encase Agency»; как только картинка первого экрана готова — слово стирается, экран расходится (как на главной) */
  (() => {
    const html = document.documentElement;
    let a = null; try { a = JSON.parse(sessionStorage.getItem('cxArrive') || 'null'); sessionStorage.removeItem('cxArrive'); } catch (e) {}
    if (!a) { html.classList.remove('cx-arriving', 'cx-hold'); return; }
    // экран со строкой и «Encase Agency» уже нарисован скриптом в <head> (с первого кадра новой страницы — без пустого белого
    // экрана и без мигания текста); если его почему-то нет — строим здесь
    let pl = document.querySelector('.cx-pl');
    if (!pl) {
      const esc = t => String(t || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
      const inner = `<div class="cx-pl-in"><div class="cx-card-top"><p class="cx-k">${esc(a.k || 'Следующий кейс')}</p><p class="cx-card-name">${esc(a.name)}</p><p class="cx-card-t">${esc(a.type)}</p></div><p class="cx-pl-word"><span>Encase Agency</span><i class="cx-pl-caret"></i></p></div>`;
      pl = document.createElement('div'); pl.className = 'cx-pl'; pl.setAttribute('aria-hidden', 'true');
      pl.innerHTML = `<div class="cx-pl-half cx-pl-half--l">${inner}</div><div class="cx-pl-half cx-pl-half--r">${inner}</div>`;
      document.body.appendChild(pl);
    }
    html.classList.remove('cx-arriving');
    const wait = ms => new Promise(r => setTimeout(r, ms));
    // ждём ту картинку первого экрана, которая реально видна: на телефоне это фон блока (m-hero), на компьютере — <img>
    const decode = im => im.decode ? im.decode().catch(() => {}) : new Promise(r => { im.complete ? r() : (im.onload = im.onerror = r); });
    let ready = Promise.resolve();
    const bg = mob.matches && (getComputedStyle(document.querySelector('.cx-hero') || html).backgroundImage.match(/url\("?([^")]+)"?\)/) || [])[1];
    if (bg) { const im = new Image(); im.src = bg; ready = decode(im); }
    else { const img = document.querySelector('.dx-girl') || document.querySelector('.cx-hero-pic img'); if (img) ready = decode(img); }
    if (document.fonts && document.fonts.ready) ready = Promise.all([ready, document.fonts.ready]);
    // упрощено: без стирания слова и без расхода двух половинок (на телефоне давало микрорывок и мигание текста) —
    // белый экран целиком плавно растворяется, под ним уже стоит первый экран
    (async () => {
      await Promise.race([ready, wait(1500)]);
      html.classList.remove('cx-hold'); pl.classList.add('is-fade');
      setTimeout(() => pl.remove(), 650);
    })();
  })();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* шапка масштабируется вместе с макетом, как на главной */
  const box = document.querySelector('.sh-box');
  // ширина — по макету страницы (clientWidth), а не innerWidth: на телефоне при щипке/зуме innerWidth временно меньше
  // и шапка сжималась вдвое (бургер уезжал в середину экрана)
  const layout = () => box && box.style.setProperty('--hs', (document.documentElement.clientWidth / (mob.matches ? 390 : 1440)).toFixed(4));
  addEventListener('resize', layout); addEventListener('pageshow', layout); addEventListener('load', layout); layout();

  /* меню: бургер открывает, Esc и ссылки закрывают */
  const burger = document.getElementById('burger'), menu = document.getElementById('menu'), root = document.documentElement;
  const setOpen = open => {
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    menu.setAttribute('aria-hidden', !open);
    root.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setOpen(!document.body.classList.contains('menu-open')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });

  /* тексты слева: какая картинка справа пересекает середину экрана — тот шаг и показываем */
  const pin = document.getElementById('cxPin');
  const groups = [...document.querySelectorAll('.cx-g')];
  const steps = groups.map(g => { const s = g.querySelector('.cx-mt').cloneNode(true); s.className = 'cx-step'; s.setAttribute('aria-hidden', 'true'); pin.appendChild(s); return s; });
  let cur = -1;
  const set = i => { if (i === cur) return; cur = i; steps.forEach((s, k) => s.classList.toggle('is-on', k === i)); groups.forEach((g, k) => g.classList.toggle('is-cur', k === i)); };
  set(0);
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) set(groups.indexOf(e.target)); }), { rootMargin: '-50% 0px -50% 0px' });
  groups.forEach(g => io.observe(g));

  /* чёрный блок: когда встал на весь экран — из-под верхнего края высыпаются макеты (логика футера главной) */
  const end = document.querySelector('.cx-end'), stick = end.querySelector('.cx-stick'), rain = document.getElementById('cxRain');
  const SRC = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm2', 'm4'].map(n => `assets/footer/${n}.webp`);
  const cards = reduce ? [] : SRC.map(src => { const im = new Image(); im.src = src; im.alt = ''; im.decoding = 'async'; rain.appendChild(im); return im; });
  const rnd = (a, b) => a + Math.random() * (b - a);
  let running = false, played = false;
  function burst() {
    const W = stick.clientWidth, H = stick.clientHeight, m = mob.matches, S = m ? W / 700 : W / 1440;
    const edge = m ? 150 : 250 * W / 1440;                // из-под заголовка «Обсудить проект»
    const parts = cards.map((el, i) => {
      const left = i % 2 === 0;
      return {
        el, x: (left ? rnd(.15, .39) : rnd(.6, .93)) * W, y: edge - rnd(40, 90) * S,
        vx: (left ? 1 : -1) * rnd(-120, 380) * (Math.random() < .3 ? -1 : 1) * S,
        vy: rnd(-520, -180) * S, a: rnd(-40, 40), va: rnd(-420, 420),
        floor: edge + rnd(320, 460) * S, bounced: false, delay: i * .045 + rnd(0, .06), t: 0,
      };
    });
    running = played = true;
    const G = 4200 * S;
    let prev = performance.now();
    const step = now => {
      const dt = Math.min(.034, (now - prev) / 1000); prev = now;
      let alive = 0, waiting = false;
      for (const p of parts) {
        p.t += dt;
        if (p.t < p.delay) { waiting = true; continue; }
        p.vy += G * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt;
        if (!p.bounced && p.vy > 0 && p.y > p.floor) { p.y = p.floor; p.vy *= -.42; p.vx *= .7; p.va = -p.va * .6 + rnd(-160, 160); p.bounced = true; }
        const out = p.y > H + 150;
        p.el.style.visibility = out ? 'hidden' : 'visible';
        p.el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${p.a.toFixed(1)}deg)`;
        if (!out) alive++;
      }
      if (alive || waiting) requestAnimationFrame(step); else running = false;
    };
    requestAnimationFrame(step);
  }

  /* лист следующего кейса. Где браузер умеет анимацию по скроллу — её ведёт CSS; иначе двигаем отсюда */
  const card = document.getElementById('cxCard'), top = card.querySelector('.cx-card-top');
  const cssDriven = CSS.supports('animation-timeline: --a');
  const next = end.dataset.next;
  let raf = 0, gone = false;
  function frame() {
    raf = 0;
    const r = end.getBoundingClientRect(), vh = innerHeight;
    if (cards.length && !played && !running && r.top <= vh * .05 && r.bottom > vh) burst();
    if (played && !running && r.top > vh) played = false;           // ушли вверх — в следующий раз снова высыплются
    const total = end.offsetHeight - vh;
    const p = Math.min(1, Math.max(0, (-r.top / total - .15) / .85));
    if (false && !cssDriven && !auto) {   // лист больше не ведём за прокруткой — он стоит внизу, пока не запустится подъём
      const W = stick.clientWidth, H = stick.clientHeight, m = mob.matches;
      const cx = m ? -10 : -20 * W / 1440, cy = m ? H - 184 : H - 104 * W / 1440, k = 1 - p;
      card.style.transform = `translate(${(cx * k).toFixed(1)}px, ${(cy * k).toFixed(1)}px) rotate(${(-4.82 * k).toFixed(3)}deg) scale(${(1 + .03 * k).toFixed(4)})`;
      card.style.borderRadius = (35 * k).toFixed(1) + 'px';
      top.style.transform = `translateY(${((m ? 44 : 48 * W / 1440) * p).toFixed(1)}px)`;
    }
    // лист раскрылся целиком — переходим на страницу следующего кейса (когда она есть)
    if (next && !prefetched && r.top < vh * 2) prefetch();
    // лист не ходит за пальцем: как только блок «Обсудить проект» закрепился и его чуть прокрутили (макеты успели высыпаться),
    // лист один раз плавно встаёт на весь экран сам
    if (next && !auto && r.top <= -Math.min(vh * .18, 160)) finish();
  }
  /* доводим лист до конца сами: берём его текущее положение (его вела анимация по скроллу), снимаем анимацию
     и одним плавным движением ставим на весь экран; встал — печатаем «Encase Agency» и уходим на следующий кейс */
  let auto = false;
  // пока лист сам встаёт на экран, страница не прокручивается дальше: иначе по инерции доезжали до самого низа страницы,
  // и Safari / Яндекс выдвигали свою нижнюю панель с адресом — экран дёргался
  const stopTouch = e => { if (e.cancelable) e.preventDefault(); };
  const lockScroll = on => {
    document.documentElement.style.overflow = on ? 'hidden' : '';
    document.body.style.touchAction = on ? 'none' : '';
    if (on) { addEventListener('touchmove', stopTouch, { passive: false }); addEventListener('wheel', stopTouch, { passive: false }); }
    else { removeEventListener('touchmove', stopTouch); removeEventListener('wheel', stopTouch); }
  };
  function finish() {
    auto = true;
    lockScroll(true);
    if (!prefetched) prefetch();
    const cs = getComputedStyle(card), tt = getComputedStyle(top).transform;
    const from = cs.transform;
    card.style.animation = top.style.animation = 'none';
    card.style.transform = from; top.style.transform = tt;
    card.offsetWidth;
    // двигаем только transform (это делает видеокарта); скругление не анимируем — его перерисовка на весь экран
    // каждый кадр и давала подлагивание на телефоне. Углы убираем одним шагом, когда лист уже встал
    const e = 'cubic-bezier(.65, 0, .35, 1)', d = reduce ? 0 : 650;
    card.style.transition = `transform ${d}ms ${e}`;
    top.style.transition = `transform ${d}ms ${e}`;
    card.style.transform = 'none';
    top.style.transform = 'translateY(var(--ty))';
    setTimeout(() => { card.style.borderRadius = '0'; leave(); }, d + 40);
  }
  /* переход на следующий кейс: лист остаётся белым, по центру быстро печатается «Encase Agency» (как прелоадер главной),
     и сразу открываем страницу — там тот же белый экран с той же строкой сверху расходится и показывает первый экран */
  let prefetched = false;
  function prefetch() {
    prefetched = true;
    const add = (href, as) => { const l = document.createElement('link'); l.rel = 'prefetch'; l.href = href; if (as) l.as = as; document.head.appendChild(l); };
    add(next, 'document');
    const m = (card.getAttribute('style') || '').match(/--card-img:url\('([^']+)'\)/); if (m) add(m[1], 'image');
  }
  function leave() {
    gone = true;
    const q = s => (card.querySelector(s) || {}).textContent || '';
    try { sessionStorage.setItem('cxArrive', JSON.stringify({ k: q('.cx-k'), name: q('.cx-card-name'), type: q('.cx-card-t') })); } catch (e) {}
    const w = document.createElement('p'); w.className = 'cx-pl-word'; w.innerHTML = '<span></span><i class="cx-pl-caret"></i>'; card.appendChild(w);
    const sp = w.firstChild, WORD = 'Encase Agency'; let i = 0;
    const t = setInterval(() => { sp.textContent = WORD.slice(0, ++i); if (i >= WORD.length) { clearInterval(t); setTimeout(() => { location.href = next; }, 120); } }, 22);
  }
  const req = () => { if (!raf) raf = requestAnimationFrame(frame); };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
  addEventListener('pageshow', e => { if (e.persisted) { gone = auto = false; lockScroll(false); card.querySelectorAll(':scope > .cx-pl-word').forEach(w => w.remove()); ['animation', 'transform', 'borderRadius', 'transition'].forEach(k => { card.style[k] = ''; top.style[k] = ''; }); } req(); });
  req();
})();

/* видео в шаге 01 — как гифка: без звука, по кругу. Стартует с начала, когда блок с видео появился на экране
   (видно хотя бы наполовину); ушли с блока — пауза, вернулись — снова с начала */
(() => {
  const vids = [...document.querySelectorAll('video')];   // все видео кейса: старт с начала, только когда видео на экране
  vids.forEach(v => {
    v.muted = true; v.controls = false; v.removeAttribute('autoplay'); v.pause();
    v.addEventListener('pause', () => { if (!document.hidden && v.dataset.vis === '1') v.play().catch(() => {}); });   // браузер остановил сам — продолжаем
  });
  const io = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting && v.dataset.vis !== '1') { v.dataset.vis = '1'; v.currentTime = 0; v.play().catch(() => {}); }
    else if (!e.isIntersecting && v.dataset.vis === '1') { v.dataset.vis = ''; v.pause(); }
  }), { threshold: .5 });
  vids.forEach(v => io.observe(v));
})();

/* все видео на страницах кейсов — без звука и по кругу: закончилось — сразу с начала */
(() => {
  document.querySelectorAll('video').forEach(v => {
    v.muted = true; v.loop = true; v.playsInline = true; v.controls = false;
    v.addEventListener('ended', () => { v.currentTime = 0; v.play().catch(() => {}); });
  });
})();
