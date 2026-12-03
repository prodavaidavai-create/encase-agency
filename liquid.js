/* ENCASE · кейс Liquid Mining: если браузер не умеет анимацию по скроллу (animation-timeline),
   наклон чёрного листа ведём отсюда — та же кривая, что в liquid.css. */
(() => {
  const sheet = document.querySelector('.lq-sheet');
  if (!sheet || CSS.supports('animation-timeline: view()') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  let raf = 0;
  const frame = () => {
    raf = 0;
    const r = sheet.getBoundingClientRect(), vh = innerHeight;
    const p = Math.min(1, Math.max(0, (vh - r.top) / vh));   // верх листа: от низа экрана (0) до верха (1)
    const k = 1 - ease(p);
    sheet.style.transform = k > 0.001 ? `rotate(${(-5.73 * k).toFixed(3)}deg) scale(${(1 - .095 * k).toFixed(4)})` : 'none';
  };
  const req = () => { if (!raf) raf = requestAnimationFrame(frame); };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
  req();
})();
