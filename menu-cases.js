/* ENCASE · в меню у пункта «Кейсы» — шеврон: по нажатию раскрывается список всех 13 кейсов (тот же шрифт, что у пунктов меню,
   только мельче). Работает и на главной, и на страницах кейсов: скрипт сам находит пункт «Кейсы» и добавляет список. */
(() => {
  const nav = document.querySelector('.menu .menu-nav');
  if (!nav) return;
  const link = nav.children[1];                 // второй пункт меню — «Кейсы»
  if (!link || link.tagName !== 'A') return;
  const CASES = [
    ['Легендариум', 'legendarium.html'], ['DDX Fitness', 'ddx.html'], ['LABIT', 'labit.html'], ['Liquid Mining', 'liquid.html'],
    ['Blockchain Sports', 'blockchain.html'], ['Mirage', 'mirage.html'], ['garipova.biz', 'garipova.html'], ['Stretch On', 'stretch.html'],
    ['Айри', 'airi.html'], ['Astro', 'astro.html'], ['Stop for Fit', 'stopfit.html'], ['Badzoev', 'badzoev.html'], ['РЭМ-Энерго', 'rem.html'],
  ];
  const here = location.pathname.split('/').pop();

  const css = document.createElement('style');
  css.textContent = `
    .mn-cases { display: flex; flex-direction: column; }
    .mn-row { display: flex; align-items: center; gap: 4px; }
    .mn-chev { flex: none; width: 1.1em; height: 1.1em; padding: 0; border: 0; background: none; cursor: pointer; color: #fff; font-size: inherit;
      display: grid; place-items: center; opacity: 0; transition: opacity .6s .45s, color .3s; }
    body.menu-open .mn-chev { opacity: 1; }
    .mn-chev svg { width: 55%; height: auto; transition: transform .5s cubic-bezier(.22, 1, .36, 1); }
    .mn-chev:hover { color: #ff6816; }
    .mn-cases.is-open .mn-chev svg { transform: rotate(180deg); }
    .mn-list { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .55s cubic-bezier(.22, 1, .36, 1); }
    .mn-cases.is-open .mn-list { grid-template-rows: 1fr; }
    .mn-list > div { overflow: hidden; display: flex; flex-wrap: wrap; gap: .25em 1em; }
    .menu-nav .mn-list a { padding: 0; overflow: visible; }
    .menu-nav .mn-list a span { font-size: .45em; transform: none; transition: letter-spacing .5s, opacity .4s; opacity: .85; }
    .menu-nav .mn-list a:hover span { opacity: 1; }
    .menu-nav .mn-list a.is-here span { background-image: linear-gradient(90deg, #ff6816, #ffc49e); opacity: 1; }
    .mn-list > div { padding: .1em 0 .35em; }
    .mn-cases:not(.is-open) .mn-list > div { visibility: hidden; transition: visibility 0s .55s; }
    @media (min-width: 768px) { .mn-list > div { max-width: min(860px, 60vw); } }   /* на компьютере не тянется под контакты справа */
  `;
  document.head.appendChild(css);

  const wrap = document.createElement('div'); wrap.className = 'mn-cases';
  const row = document.createElement('div'); row.className = 'mn-row';
  nav.insertBefore(wrap, link);
  row.appendChild(link); wrap.appendChild(row);
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'mn-chev'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Показать все кейсы');
  btn.innerHTML = '<svg viewBox="0 0 16 10" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 1.5 8 8l6.5-6.5"/></svg>';
  // шеврон — того же размера, что буквы пункта
  btn.style.fontSize = getComputedStyle(link.querySelector('span') || link).fontSize;
  row.appendChild(btn);
  const list = document.createElement('div'); list.className = 'mn-list'; list.id = 'mnCases';
  btn.setAttribute('aria-controls', 'mnCases');
  list.innerHTML = '<div>' + CASES.map(([t, h]) => `<a href="${h}"${h === here ? ' class="is-here" aria-current="page"' : ''}><span>${t}</span></a>`).join('') + '</div>';
  wrap.appendChild(list);
  const resize = () => { btn.style.fontSize = getComputedStyle(link.querySelector('span') || link).fontSize; list.style.fontSize = btn.style.fontSize; };
  resize(); addEventListener('resize', resize);
  btn.addEventListener('click', e => {
    e.preventDefault(); e.stopPropagation();
    const open = !wrap.classList.contains('is-open');
    wrap.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', open);
  });
})();
