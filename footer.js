/* ENCASE · футер: когда долистали до конца, из-под края белого листа высыпаются макеты
   (раскадровка 1482:6190): вылетают, падают, разок отскакивают вверх и проваливаются вниз,
   по пути переворачиваясь. Быстро — около полутора секунд. Уйти вверх и вернуться — повторится. */
(() => {
  const foot = document.getElementById('foot'), rain = document.getElementById('footRain');
  if (!foot || !rain || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const SRC = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm2', 'm4'].map(n => `assets/footer/${n}.webp`);
  const cards = SRC.map(src => { const im = new Image(); im.src = src; im.alt = ''; im.decoding = 'async'; rain.appendChild(im); return im; });
  const rnd = (a, b) => a + Math.random() * (b - a);
  let raf = 0, running = false, played = false, parts = [];

  function start() {
    const U = foot.clientWidth / 1440;
    const edge = 240;                                    // край белого листа над футером (футер заходит под лист на 240), px макета
    parts = cards.map((el, i) => {
      // половина вылетает слева, половина справа — как в раскадровке
      const left = i % 2 === 0;
      const x = left ? rnd(220, 560) : rnd(860, 1340);
      return {
        el, x, y: edge - rnd(40, 90),
        vx: (left ? 1 : -1) * rnd(-120, 380) * (Math.random() < .3 ? -1 : 1),
        vy: rnd(-520, -180),                              // выскакивают чуть вверх из-под края
        a: rnd(-40, 40), va: rnd(-420, 420),
        floor: edge + rnd(320, 460), bounced: false,
        delay: i * .045 + rnd(0, .06), t: 0, U,
      };
    });
    running = true; played = true;
    let prev = performance.now();
    const G = 4200;                                       // ускорение падения, px макета/с²
    const step = now => {
      const dt = Math.min(.034, (now - prev) / 1000); prev = now;
      let alive = 0;
      for (const p of parts) {
        p.t += dt;
        if (p.t < p.delay) continue;
        p.vy += G * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt;
        if (!p.bounced && p.vy > 0 && p.y > p.floor) {     // отскок: вверх с потерей скорости, кручение меняется
          p.y = p.floor; p.vy *= -.42; p.vx *= .7; p.va = -p.va * .6 + rnd(-160, 160); p.bounced = true;
        }
        const out = p.y > foot.clientHeight / p.U + 150;
        p.el.style.visibility = out ? 'hidden' : 'visible';
        p.el.style.transform = `translate3d(${(p.x * p.U).toFixed(1)}px, ${(p.y * p.U).toFixed(1)}px, 0) translate(-50%, -50%) rotate(${p.a.toFixed(1)}deg)`;
        if (!out) alive++;
      }
      raf = alive || parts.some(p => p.t < p.delay) ? requestAnimationFrame(step) : 0;
      if (!raf) running = false;
    };
    raf = requestAnimationFrame(step);
  }

  const check = () => {
    const r = foot.getBoundingClientRect();
    if (!played && !running && r.bottom <= innerHeight + 60) start();
    if (played && !running && r.top > innerHeight) played = false;   // ушли вверх — в следующий раз снова высыплются
  };
  addEventListener('scroll', check, { passive: true });
  check();
})();
