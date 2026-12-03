/* ENCASE · таплинк v6–v9: перелив от наклона телефона (или курсора), без движения — лёгкое покачивание.
   Пишет --gx / --gy (от −1 до 1) в корень страницы; v9 — переворот визитки по нажатию. */
(() => {
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let tx = 0, ty = 0, x = 0, y = 0, last = -1e9;
  const set = (a, b) => { tx = Math.max(-1, Math.min(1, a)); ty = Math.max(-1, Math.min(1, b)); last = performance.now(); };
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') set(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); }, { passive: true });
  addEventListener('deviceorientation', e => { if (e.gamma != null) set(e.gamma / 25, (e.beta - 45) / 25); }, { passive: true });
  // iPhone спрашивает разрешение на датчик наклона — по первому касанию страницы
  if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) {
    addEventListener('touchend', function ask() { DeviceOrientationEvent.requestPermission().catch(() => {}); removeEventListener('touchend', ask); }, { once: true });
  }
  const loop = t => {
    if (t - last > 2500) { tx = Math.sin(t / 1800) * .8; ty = Math.sin(t / 2600) * .4; }
    x += (tx - x) * .06; y += (ty - y) * .06;
    root.style.setProperty('--gx', x.toFixed(3)); root.style.setProperty('--gy', y.toFixed(3));
    requestAnimationFrame(loop);
  };
  if (!still) requestAnimationFrame(loop);
  const card = document.querySelector('[data-flip]');
  if (card) { let f = 0; card.addEventListener('click', () => { f = 1 - f; card.style.setProperty('--flip', f); }); }
})();
