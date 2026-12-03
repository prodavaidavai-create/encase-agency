/* ENCASE · таплинк: переключение RU/EN через прелоадер «Encase Agency» (как на главной сайта) */
(function () {
  var WORD = 'Encase Agency', TYPE = 38, ERASE = 19, root = document.documentElement, pl = document.getElementById('pl');
  var texts = pl.querySelectorAll('.pl-type');
  function show(s) { for (var i = 0; i < texts.length; i++) texts[i].textContent = s; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // другая версия грузится заранее, чтобы переключение было мгновенным
  document.querySelectorAll('[data-lang]').forEach(function (a) {
    if (a.classList.contains('is-on')) return;
    var l = document.createElement('link'); l.rel = 'prefetch'; l.href = a.href; document.head.appendChild(l);
  });
  // нажали RU/EN: чёрный экран, печатается «Encase Agency», открывается другая версия
  document.querySelectorAll('[data-lang]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      try { localStorage.setItem('encase_tap_lang', a.dataset.lang); } catch (err) {}
      if (a.classList.contains('is-on')) { e.preventDefault(); return; }
      if (reduced) return;
      e.preventDefault();
      show(''); pl.classList.remove('is-split', 'is-empty'); pl.classList.add('is-in'); root.classList.add('pl-on');
      (async function () {
        await wait(200);
        for (var i = 1; i <= WORD.length; i++) { show(WORD.slice(0, i)); await wait(TYPE); }
        try { sessionStorage.setItem('tap_pl', '1'); } catch (err) {}
        await wait(120);
        location.href = a.href;
      })();
    });
  });
  // пришли переключением: дождались шрифтов и фона — стираем слово и раскрываем экран
  if (root.classList.contains('pl-on')) {
    try { sessionStorage.removeItem('tap_pl'); } catch (err) {}
    var bg = new Image(); bg.src = 'tap-bg.webp';
    var ready = Promise.all([document.fonts ? document.fonts.ready : 0, bg.decode ? bg.decode().catch(function () {}) : 0]);
    Promise.race([ready, wait(1500)]).then(async function () {
      await wait(200);
      for (var i = WORD.length - 1; i >= 0; i--) { show(WORD.slice(0, i)); await wait(ERASE); }
      pl.classList.add('is-empty'); await wait(125);
      pl.classList.add('is-split'); await wait(650);
      root.classList.remove('pl-on'); pl.classList.remove('is-split', 'is-empty', 'is-in');
    });
  }
  // вернулись кнопкой «назад» из кэша — прелоадер не должен висеть
  addEventListener('pageshow', function (e) { if (e.persisted) { root.classList.remove('pl-on'); pl.classList.remove('is-split', 'is-empty', 'is-in'); } });
})();
