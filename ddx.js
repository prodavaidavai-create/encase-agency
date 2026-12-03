/* ENCASE · кейс DDX: блоки проявляются при прокрутке; раскрывашки открываются плавно (высота анимируется). */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const secs = [...document.querySelectorAll('.dx-sec')];
  if (reduce || !('IntersectionObserver' in window)) secs.forEach(s => s.classList.add('is-in'));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: .2 });
    secs.forEach(s => io.observe(s));
  }

  /* раскрывашки: <details> работает и без скрипта; со скриптом — плавно */
  document.querySelectorAll('.dx-it').forEach(d => {
    const sum = d.querySelector('summary'), body = d.querySelector('.dx-body');
    let anim = null;
    sum.addEventListener('click', e => {
      if (reduce || !body.animate) return;
      e.preventDefault();
      if (anim) anim.cancel();
      const opening = !d.open;
      const start = body.offsetHeight;
      if (opening) d.open = true;
      const end = opening ? body.scrollHeight : 0;
      if (!opening) body.style.height = start + 'px';
      anim = body.animate([{ height: (opening ? 0 : start) + 'px', opacity: opening ? 0 : 1 }, { height: end + 'px', opacity: opening ? 1 : 0 }],
        { duration: opening ? 650 : 450, easing: 'cubic-bezier(.22, 1, .36, 1)' });
      anim.onfinish = () => { anim = null; body.style.height = ''; if (!opening) d.open = false; };
      anim.oncancel = () => { body.style.height = ''; };
    });
  });
})();

/* шапка: светлый блок под ней — делаем чёрной, тёмный — белой */
(() => {
  const head = document.getElementById('siteHead');
  if (!head) return;
  const dark = '.cx-hero, .cx-end, .dx-res, .menu';
  let raf = 0;
  const check = () => {
    raf = 0;
    if (document.body.classList.contains('menu-open')) { head.classList.remove('is-light'); return; }
    const y = Math.min(40, innerHeight / 20);
    const el = document.elementsFromPoint(innerWidth / 2, y).find(e => !head.contains(e));
    const card = el && el.closest('.cx-card');
    const washed = card && parseFloat(getComputedStyle(card).getPropertyValue('--wash') || '1') > .5;
    head.classList.toggle('is-light', card ? (washed || card.dataset.tone !== 'dark') : !(el && el.closest(dark)));
  };
  const req = () => { if (!raf) raf = requestAnimationFrame(check); };
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', req);
  document.getElementById('burger')?.addEventListener('click', () => setTimeout(check, 0));
  check();
})();
