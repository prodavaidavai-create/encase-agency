/* ENCASE · вопросы-аккордеон и форма заявки.
   Вопросы: открыт первый, по клику раскрывается выбранный, остальные закрываются.
   Форма: переключатель «Консультация / Аудит сайта» (для аудита появляется поле со ссылкой),
   свечение за курсором, кнопка заливается по мере заполнения полей, проверка и экран «Заявка у нас».
   Отправка пока никуда не уходит — место для подключения помечено ниже. */
(() => {
  /* ---------- вопросы ---------- */
  // Раскрытие без пересчёта страницы на каждом кадре (приём FLIP). Раньше высота ответа росла плавно —
  // и браузер каждый кадр заново раскладывал весь длинный сайт и сдвигал форму с тенью и бегущим контуром:
  // кадры не успевали, всё дрожало. Теперь раскладка меняется ОДИН раз, а вопросы ниже и форма «доезжают»
  // на место сдвигом (transform) — его видеокарта делает сама, без пересчёта страницы.
  const items = [...document.querySelectorAll('.faq-item')];
  const D = 420, EASE = 'cubic-bezier(.22, 1, .36, 1)';
  const below = it => {                                   // что под вопросом: следующие вопросы и блок с формой
    const list = it.parentElement, out = [];
    for (let n = it.nextElementSibling; n; n = n.nextElementSibling) out.push(n);
    for (let n = list.nextElementSibling; n; n = n.nextElementSibling) out.push(n);
    return out;
  };
  items.forEach(it => it.querySelector('.faq-q').addEventListener('click', () => {
    const faq = it.closest('.faq');
    if (faq) { faq.classList.add('is-anim'); clearTimeout(faq._t); faq._t = setTimeout(() => faq.classList.remove('is-anim'), D + 80); }
    const els = below(it);
    const h0 = it.offsetHeight;
    const open = it.classList.toggle('is-open');
    it.querySelector('.faq-q').setAttribute('aria-expanded', String(open));
    const dh = it.offsetHeight - h0;                      // на сколько изменилась высота — один пересчёт
    for (const el of els) {
      el.style.transition = 'none';
      el.style.transform = `translate3d(0, ${-dh}px, 0)`; // визуально оставляем на старом месте…
    }
    requestAnimationFrame(() => requestAnimationFrame(() => {
      for (const el of els) {
        el.style.transition = `transform ${D}ms ${EASE}`;
        el.style.transform = '';                          // …и плавно доводим до нового
      }
      setTimeout(() => { for (const el of els) el.style.transition = ''; }, D + 50);
    }));
  }));

  /* ---------- форма ----------
     Режимы: «Аудит сайта» (по умолчанию) и «Обсудить проект». Подсказка, подпись поля со ссылкой,
     кнопка и текст после отправки меняются по режиму — тексты в data-audit-t / data-talk-t в разметке.
     Та же форма стоит в окне заявки — копия делается здесь, обе работают одинаково. */
  const base = document.getElementById('leadForm');
  if (!base) return;
  const box = document.querySelector('#leadModal .modal-box');
  if (box) {
    const copy = base.cloneNode(true);
    copy.removeAttribute('id');
    copy.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
    box.appendChild(copy);
  }
  // Куда отправлять заявку: <meta name="encase-form-endpoint" content="https://…"> в index.html.
  // Обработчик должен принять POST с JSON и ответить 2xx. Пока адреса нет — заявка не уходит,
  // форма честно показывает ошибку и оставляет введённые данные (успех — только после ответа обработчика).
  const ENDPOINT = (document.querySelector('meta[name="encase-form-endpoint"]') || {}).content || '';

  /* ---------- поле «Телефон, Telegram или почта» ----------
     Начали с цифры или «+» — это телефон: слева флажок с кодом страны (выбор — системным списком),
     буквы в номер не попадают, номер собирается по маске и проверяется по длине для страны.
     Начали с буквы или «@» — это Telegram или почта, проверяем их формат. */
  const COUNTRIES = [   // флаг, страна, код, длина номера без кода (одна цифра или [мин, макс])
    ['🇷🇺', 'Россия', '7', 10], ['🇰🇿', 'Казахстан', '7', 10], ['🇧🇾', 'Беларусь', '375', 9], ['🇺🇦', 'Украина', '380', 9],
    ['🇦🇲', 'Армения', '374', 8], ['🇬🇪', 'Грузия', '995', 9], ['🇦🇿', 'Азербайджан', '994', 9], ['🇺🇿', 'Узбекистан', '998', 9],
    ['🇰🇬', 'Киргизия', '996', 9], ['🇹🇯', 'Таджикистан', '992', 9], ['🇲🇩', 'Молдова', '373', 8], ['🇹🇷', 'Турция', '90', 10],
    ['🇦🇪', 'ОАЭ', '971', 9], ['🇮🇹', 'Италия', '39', [9, 10]], ['🇩🇪', 'Германия', '49', [10, 11]], ['🇫🇷', 'Франция', '33', 9],
    ['🇪🇸', 'Испания', '34', 9], ['🇬🇧', 'Великобритания', '44', 10], ['🇺🇸', 'США', '1', 10], ['🇮🇱', 'Израиль', '972', 9],
    ['🇨🇾', 'Кипр', '357', 8], ['🇷🇸', 'Сербия', '381', [8, 9]], ['🇲🇪', 'Черногория', '382', 8], ['🇵🇱', 'Польша', '48', 9],
    ['🇹🇭', 'Таиланд', '66', 9], ['🇮🇩', 'Индонезия', '62', [9, 12]], ['🇨🇳', 'Китай', '86', 11], ['🌐', 'Другая страна', '', [6, 14]],
  ];
  const byCode = [...COUNTRIES].filter(c => c[2]).sort((a, b) => b[2].length - a[2].length);
  const lenOk = (c, n) => Array.isArray(c[3]) ? n >= c[3][0] && n <= c[3][1] : n === c[3];
  const maxLen = c => Array.isArray(c[3]) ? c[3][1] : c[3];
  const fmt = d => d.length === 10 ? d.replace(/^(\d{3})(\d{0,3})(\d{0,2})(\d{0,2}).*/, (m, a, b, c, e) => [a, b && ' ' + b, c && '-' + c, e && '-' + e].join(''))
    : d.replace(/(\d{3})(?=\d)/g, '$1 ');
  const RE_MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, RE_TG = /^(?:@|(?:https?:\/\/)?t\.me\/)?[a-z][a-z0-9_]{4,31}$/i;

  function setupContact(f) {
    const input = f.querySelector('input[name="contact"]');
    if (!input) return;
    const field = input.closest('.lf-field');
    field.classList.add('lf-field--contact');
    field.insertAdjacentHTML('afterbegin', `<span class="lf-cc" aria-hidden="false"><i class="lf-cc-f"></i><i class="lf-cc-c"></i><select aria-label="Код страны">${COUNTRIES.map((c, i) => `<option value="${i}">${c[0]} ${c[1]}${c[2] ? ' +' + c[2] : ''}</option>`).join('')}</select></span>`);
    field.insertAdjacentHTML('beforeend', '<em class="lf-msg" aria-live="polite"></em>');
    const sel = field.querySelector('.lf-cc select'), flag = field.querySelector('.lf-cc-f'), code = field.querySelector('.lf-cc-c'), msg = field.querySelector('.lf-msg');
    let cc = COUNTRIES[0], phone = false;
    const box = field.querySelector('.lf-cc');
    const show = () => {
      flag.textContent = cc[0]; code.textContent = cc[2] ? '+' + cc[2] : '+'; sel.value = COUNTRIES.indexOf(cc);
      const plus = phone && input.value.startsWith('+');        // код набирают прямо в поле — флажок без кода
      field.classList.toggle('is-phone', phone); field.classList.toggle('is-plus', plus);
      box.style.top = input.offsetTop + 'px'; box.style.height = input.offsetHeight + 'px'; box.style.bottom = 'auto';   // ровно по строке ввода
      input.style.paddingLeft = phone ? (box.offsetWidth + 10) + 'px' : '';
    };
    function onInput() {
      let v = input.value;
      phone = /^\s*[+\d(]/.test(v);
      if (phone) {
        let d = v.replace(/\D/g, '');
        if (/^\s*\+/.test(v)) {                    // ввели с кодом: +39 …, +7 … — выбираем страну по коду
          const m = byCode.find(c => d.startsWith(c[2]));
          if (m && d.length > m[2].length) { cc = m[2] === '7' && /^7[67]/.test(d) ? COUNTRIES[1] : m; d = d.slice(m[2].length); }
          else {                                   // код ещё набирают: оставляем «+цифры», флажок — когда код узнали
            if (m) cc = m; else if (d.length >= 3) cc = COUNTRIES[COUNTRIES.length - 1];
            input.value = '+' + d.slice(0, 4); msg.textContent = ''; field.classList.remove('is-bad'); show(); return;
          }
        } else if (cc[2] === '7' && d.length > 10 && /^[78]/.test(d)) d = d.slice(1);   // 8 909 … и 7 909 …
        else if (cc[2] === '7' && d[0] === '8' && d.length === 1) d = '';               // привычная «8» в начале
        d = d.slice(0, maxLen(cc));
        input.value = fmt(d);
        phone = true;
      }
      msg.textContent = ''; field.classList.remove('is-bad');
      show();
    }
    input.addEventListener('input', onInput);
    sel.addEventListener('change', () => { cc = COUNTRIES[+sel.value]; phone = true; onInput(); input.focus(); });
    // готовый контакт для заявки и проверка: '' — всё хорошо, иначе текст ошибки
    f.contactValue = () => !phone || input.value.startsWith('+') ? input.value.trim() : (cc[2] ? '+' + cc[2] + ' ' : '+') + input.value;
    f.contactError = () => {
      const v = input.value.trim();
      if (!v) return '';
      if (phone) return !v.startsWith('+') && lenOk(cc, v.replace(/\D/g, '').length) ? '' : 'Проверьте номер — не хватает или лишние цифры';
      return RE_MAIL.test(v) || RE_TG.test(v) ? '' : 'Укажите телефон, ник в Telegram (@name) или почту';
    };
    f.contactShow = t => { msg.textContent = t; };
    show();
  }

  document.querySelectorAll('.lead-form').forEach(f => {
    const btns = [...f.querySelectorAll('.lf-switch button')];
    const site = f.querySelector('input[name="site"]');
    const err = f.querySelector('.lf-error');
    const required = () => [...f.querySelectorAll('.lf-field input[required]')];
    setupContact(f);
    // «Готово» на экране после отправки: окно закрывается (data-close), форма снова пустая и готова к новой заявке
    f.querySelector('.lf-ok')?.addEventListener('click', () => {
      setTimeout(() => {
        const mode = f.dataset.mode;
        f.reset(); f.classList.remove('is-sent');
        f.querySelectorAll('input').forEach(i => i.dispatchEvent(new Event('input', { bubbles: true })));
        f.setMode && f.setMode(mode);
      }, f.closest('.modal') ? 450 : 0);
    });

    // «Аудит сайта»: ссылка на сайт обязательна; «Обсудить проект»: необязательна
    function setMode(mode) {
      f.dataset.mode = mode;
      btns.forEach(o => { const on = o.dataset.mode === mode; o.classList.toggle('is-on', on); o.setAttribute('aria-checked', on); });
      f.querySelectorAll('[data-audit-t]').forEach(el => { el.textContent = el.dataset[mode + 'T']; });
      if (site) { site.required = mode === 'audit'; if (mode !== 'audit') site.closest('.lf-field').classList.remove('is-bad'); }
      progress();
    }
    f.setMode = setMode;
    btns.forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));

    // кнопка заливается оранжевым по мере заполнения обязательных полей
    function progress() {
      const list = required(), done = list.filter(i => i.value.trim()).length;
      f.style.setProperty('--fill', (.34 + .66 * done / Math.max(1, list.length)).toFixed(3));
      f.classList.toggle('is-ready', done === list.length);
    }
    f.addEventListener('input', e => { e.target.closest('.lf-field')?.classList.remove('is-bad'); if (err) err.hidden = true; progress(); });
    setMode('audit');

    // свечение за курсором
    f.addEventListener('pointermove', e => {
      const r = f.getBoundingClientRect();
      f.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      f.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });

    f.addEventListener('submit', async e => {
      e.preventDefault();
      if (f.classList.contains('is-sending')) return;
      const cErr = f.contactError ? f.contactError() : '';
      const bad = required().filter(i => !i.value.trim() || (cErr && i.name === 'contact'));
      if (cErr) f.contactShow(cErr);
      if (bad.length) {
        bad.forEach(i => { const l = i.closest('.lf-field'); l.classList.remove('is-bad'); void l.offsetWidth; l.classList.add('is-bad'); });
        bad[0].focus();
        return;
      }
      // данные: имя, контакт (телефон, Telegram или почта — достаточно одного), ссылка, «Коротко о задаче» и режим
      const data = Object.fromEntries(new FormData(f));
      if (f.contactValue) data.contact = f.contactValue();
      data.mode = f.dataset.mode;
      f.lastData = data;
      if (err) err.hidden = true;
      f.classList.add('is-sending');
      let ok = false;
      try {
        if (ENDPOINT) {
          // text/plain — «простой» запрос без предварительной проверки CORS (Google Apps Script её не поддерживает)
          try { data.page = decodeURI(location.href); } catch (_) { data.page = location.href; }
          const res = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data) });
          ok = res.ok && (await res.text()).trim() === 'ok';
        }
      } catch (_) { ok = false; }
      f.classList.remove('is-sending');
      if (ok) f.classList.add('is-sent');
      else if (err) err.hidden = false;          // поля не очищаем
    });
  });

  // все «Получить аудит / Получить аудит сайта» ведут к форме (#contact) и включают режим «Аудит сайта»
  document.addEventListener('click', e => {
    if (e.target.closest('[data-audit]') && base.setMode) base.setMode('audit');
  }, true);
})();
