/* ENCASE · листы, которые вылетают снизу под наклоном (как в макетах 1269:51150 и 1269:51410):
   пока верх блока поднимается от низа экрана к верху, лист повёрнут на −5.73° и чуть уменьшен,
   а к моменту, когда он встал, — ровный. Работает для любых .sheet > .sheet-page.
   У листа с data-out конец уходит наискосок (−4.82°, макет 1269:51178): пока его низ поднимается
   над низом экрана, лист поворачивается вокруг нижнего края и открывает футер под собой. */
(() => {
  const sheets = [...document.querySelectorAll('.sheet')].map(el => ({ el, page: el.querySelector('.sheet-page'), out: el.hasAttribute('data-out') }));
  if (!sheets.length) return;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const io = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  // стиль пишем, только если поменялся — повторные записи каждый кадр заставляли iPhone пересобирать слои (дрожь)
  const put = (el, prop, v) => { const k = '_s_' + prop; if (el[k] !== v) { el[k] = v; el.style[prop] = v; } };
  let raf = 0;
  // на телефоне листы без наклона: въезжают ровно, как обычный блок — без скрипта на каждом кадре (на iPhone дрожало)
  const phone = matchMedia('(max-width: 767px)');
  function render() {
    raf = 0;
    if (phone.matches) { for (const { page } of sheets) put(page, 'transform', ''); return; }
    const H = innerHeight;
    let moving = false;
    for (const sh of sheets) {
      const { el, page, out } = sh;
      const r = el.getBoundingClientRect();
      if (r.top > H || r.bottom < -H) { sh.t = undefined; continue; }
      // плавность: значение не прыгает за колесом, а догоняет прокрутку (≈ 0.25 с)
      const target = clamp(1 - r.top / H);
      sh.t = sh.t === undefined ? target : sh.t + (target - sh.t) * .16;
      if (Math.abs(target - sh.t) > .0008) moving = true; else sh.t = target;
      const eIn = io(sh.t);
      if (eIn < 1) {
        put(page, 'transformOrigin', '50% 0');
        put(page, 'transform', `rotate(${(-5.73 * (1 - eIn)).toFixed(3)}deg) scale(${(.905 + .095 * eIn).toFixed(4)})`);
      } else if (out && r.bottom < H) {
        const eOut = io(clamp((H - r.bottom) / (H * .6)));
        put(page, 'transformOrigin', '50% 100%');
        put(page, 'transform', `rotate(${(-4.82 * eOut).toFixed(3)}deg)`);
      } else put(page, 'transform', '');
    }
    if (moving) req();
  }
  const req = () => { if (!raf) raf = requestAnimationFrame(render); };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
  req();
})();
