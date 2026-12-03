/* ENCASE · английская версия сайта.
   Язык страницы задаёт её адрес: русская — /страница.html, английская — /en/страница.html (копии собирает
   _setup/seo-build.py: английские title, description и превью ссылок). Переключатель RU / EN у бургера ведёт на парную страницу.
   Перевод текста на английской странице: каждая надпись и подпись (alt, aria-label, placeholder) ищется в словаре EN
   по русскому тексту; то, что скрипты добавляют позже (карточки, форма, меню, cookie), переводится на лету.
   Юридические документы остаются на русском. */
(() => {
  const KEY = 'encase_lang';
  const lang = document.documentElement.lang === 'en' ? 'en' : 'ru';
  try { localStorage.setItem(KEY, lang); } catch (e) {}   // страницы ошибок берут язык отсюда
  const LEGAL = /^(soglasie|soglashenie|personalnye-dannye|konfidencialnost|cookie-policy|\d{3})\.html$/;
  const file = () => (location.pathname.split('/').pop() || 'index.html');

  /* ---------- переключатель: ведёт на ту же страницу на другом языке ---------- */
  function mountSwitch() {
    const box = document.querySelector('.site-head .sh-box');
    if (!box || box.querySelector('.lang')) return;
    const sw = document.createElement('div');
    sw.className = 'lang';
    sw.innerHTML = `<a href="#" data-l="ru"${lang === 'ru' ? ' class="is-on" aria-current="true"' : ''}>RU</a><a href="#" data-l="en"${lang === 'en' ? ' class="is-on" aria-current="true"' : ''}>EN</a>`;
    sw.setAttribute('aria-label', lang === 'en' ? 'Language' : 'Язык');
    const f = file();
    // базовый адрес сайта: на английских страницах <base href="../"> уже указывает на корень
    sw.querySelector('[data-l="ru"]').href = new URL(f, document.baseURI).href;
    sw.querySelector('[data-l="en"]').href = new URL('en/' + f, document.baseURI).href;
    sw.addEventListener('click', e => {
      const a = e.target.closest('a'); if (!a) return;
      e.preventDefault(); e.stopPropagation();
      if (a.dataset.l === lang) return;
      try { localStorage.setItem(KEY, a.dataset.l); } catch (err) {}
      location.href = a.href;
    }, true);
    box.appendChild(sw);
  }
  mountSwitch();
  if (lang !== 'en') return;

  /* ---------- английская страница: ссылки на страницы сайта ведут на английские копии ---------- */
  const fixLink = el => {
    for (const at of ['href', 'data-next']) {
      const v = el.getAttribute && el.getAttribute(at);
      if (!v) continue;
      if (v === './' || v === '.' ) { el.setAttribute(at, 'en/'); continue; }
      const m = v.match(/^([a-z0-9\-]+\.html)(#.*)?$/i);
      if (m && !LEGAL.test(m[1])) el.setAttribute(at, 'en/' + v);
    }
  };
  // якоря «#раздел»: из-за <base href="../"> браузер увёл бы на русскую главную — оставляем на этой странице
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || a.closest('.lang')) return;
    e.preventDefault();
    const id = a.getAttribute('href');
    if (a.hasAttribute('data-modal')) return;                       // окно с формой открывает form.js
    const y0 = scrollY;
    setTimeout(() => {                                               // если menu.js уже прокрутил — не мешаем
      if (Math.abs(scrollY - y0) > 2) return;
      const el = id.length > 1 && document.querySelector(id);
      if (el) el.scrollIntoView({ behavior: 'smooth' }); else if (id === '#') scrollTo({ top: 0, behavior: 'smooth' });
    }, 60);
  }, true);

  const EN = {
    /* ---------- шапка, меню, форма, футер — общие ---------- */
    'Главная': 'Home', 'Кейсы': 'Cases', 'Услуги': 'Services', 'Отзывы': 'Reviews', 'Контакты': 'Contacts',
    'Контакты для связи': 'Get in touch', 'Обсудить проект': 'Discuss a project', 'Расскажите': 'Tell us', 'о задаче': 'about your task',
    'Расскажите о задаче': 'Tell us about your task',
    '3–5 наблюдений со скриншотами за 2 рабочих дня после получения ссылки и уточнения задачи': '3–5 findings with screenshots within 2 business days after we get the link and clarify the task',
    'Аудит сайта': 'Website audit', 'Как вас зовут': 'Your name',
    '🇷🇺 Россия +7': '🇷🇺 Russia +7', '🇰🇿 Казахстан +7': '🇰🇿 Kazakhstan +7', '🇧🇾 Беларусь +375': '🇧🇾 Belarus +375', '🇺🇦 Украина +380': '🇺🇦 Ukraine +380',
    '🇦🇲 Армения +374': '🇦🇲 Armenia +374', '🇬🇪 Грузия +995': '🇬🇪 Georgia +995', '🇦🇿 Азербайджан +994': '🇦🇿 Azerbaijan +994', '🇺🇿 Узбекистан +998': '🇺🇿 Uzbekistan +998',
    '🇰🇬 Киргизия +996': '🇰🇬 Kyrgyzstan +996', '🇹🇯 Таджикистан +992': '🇹🇯 Tajikistan +992', '🇲🇩 Молдова +373': '🇲🇩 Moldova +373', '🇹🇷 Турция +90': '🇹🇷 Turkey +90',
    '🇦🇪 ОАЭ +971': '🇦🇪 UAE +971', '🇮🇹 Италия +39': '🇮🇹 Italy +39', '🇩🇪 Германия +49': '🇩🇪 Germany +49', '🇫🇷 Франция +33': '🇫🇷 France +33',
    '🇪🇸 Испания +34': '🇪🇸 Spain +34', '🇬🇧 Великобритания +44': '🇬🇧 United Kingdom +44', '🇺🇸 США +1': '🇺🇸 USA +1', '🇮🇱 Израиль +972': '🇮🇱 Israel +972',
    '🇨🇾 Кипр +357': '🇨🇾 Cyprus +357', '🇷🇸 Сербия +381': '🇷🇸 Serbia +381', '🇲🇪 Черногория +382': '🇲🇪 Montenegro +382', '🇵🇱 Польша +48': '🇵🇱 Poland +48',
    '🇹🇭 Таиланд +66': '🇹🇭 Thailand +66', '🇮🇩 Индонезия +62': '🇮🇩 Indonesia +62', '🇨🇳 Китай +86': '🇨🇳 China +86', '🌐 Другая страна': '🌐 Other country',
    'Телефон, Telegram или почта': 'Phone, Telegram or email', 'Ссылка на сайт': 'Website link', 'Коротко о задаче': 'Your task in brief',
    'Получить аудит': 'Get an audit',
    'Не удалось отправить заявку. Введённые данные сохранены — попробуйте ещё раз или напишите нам в': 'We couldn’t send your request. Your details are saved — try again or message us on',
    'или на': 'or by', 'почту': 'email',
    'Нажимая кнопку, вы соглашаетесь с': 'By clicking the button, you agree to the', 'политикой обработки персональных данных': 'personal data policy',
    'и даёте': 'and give your', 'согласие на обработку': 'consent to data processing',
    'Заявка успешно': 'Request', 'отправлена': 'sent', 'Мы ответим в ближайшее время': 'We’ll get back to you shortly', 'Готово': 'Done',
    'Бесплатная встреча на 30 минут': 'A free 30-minute call', 'Что вас интересует': 'What are you interested in', 'Код страны': 'Country code',
    'Ссылка на сайт или приложение, если есть': 'Link to your website or app, if any', 'например, редизайн, мало заявок с рекламы': 'e.g. redesign, few leads from ads',
    'Проверьте номер — не хватает или лишние цифры': 'Check the number — digits are missing or extra',
    'Укажите телефон, ник в Telegram (@name) или почту': 'Enter a phone number, Telegram handle (@name) or email',
    'Навигация': 'Navigation', 'ИП Бадзоев Азамат Артурович': 'Sole proprietor Azamat Badzoev',
    'ИНН: 151109383005': 'TIN (INN): 151109383005', 'ОГРНИП: 318151300029074': 'OGRNIP: 318151300029074',
    'Пользовательское соглашение': 'Terms of use', 'Политика обработки персональных данных': 'Personal data policy',
    'Согласие на обработку персональных данных': 'Consent to personal data processing',
    'ENCASE agency — наверх': 'ENCASE agency — back to top', 'ENCASE agency — на главную': 'ENCASE agency — home',
    'Открыть меню': 'Open menu', 'Закрыть меню': 'Close menu', 'Закрыть форму': 'Close form', 'Меню': 'Menu', 'Оставить заявку': 'Leave a request', 'Закрыть': 'Close',
    'Файлы cookie': 'Cookies',
    'Мы используем файлы cookie, чтобы сайт работал корректно и был удобным. Продолжая пользоваться сайтом, вы соглашаетесь с': 'We use cookies to keep the site working properly and make it convenient. By continuing to use the site, you agree to the',
    'Принять все': 'Accept all', 'Только необходимые': 'Necessary only',
    'Следующий кейс': 'Next case', 'Предыдущий кейс': 'Previous case', 'Кейс оформляется': 'Case study in progress',
    'Скоро здесь появится больше информации о проекте': 'More about this project is coming soon',

    /* ---------- главная ---------- */
    'ENCASE — сайты, приложения и UX/UI для бизнеса': 'ENCASE — websites, apps and UX/UI for business',
    'Создаём сайты под ключ и проектируем интерфейсы цифровых продуктов. Соединяем логику продаж, исследования и дизайн. Бесплатный аудит сайта за 2 рабочих дня.': 'We build turnkey websites and design digital product interfaces. We combine sales logic, research and design. Free website audit in 2 business days.',
    'Создаем': 'We create', 'Сайты,которые': 'websites that', 'Помогают': 'help', 'бизнесу': 'businesses', 'расти': 'grow',
    'Получить бесплатный аудит': 'Get a free audit',
    'Соединяем логику продаж, исследования и дизайн: помогаем клиенту понять ценность предложения и сделать следующий шаг.': 'We combine sales logic, research and design to help customers see the value of an offer and take the next step.',
    'Создаём сайты под ключ и проектируем интерфейсы цифровых продуктов.': 'We build turnkey websites and design digital product interfaces.',
    '50+ проектов · 7 лет опыта команды в цифровых продуктах': '50+ projects · 7 years of team experience in digital products',
    'Подвигайте мышью · клик - собрать заново': 'Move your mouse · click to rebuild',
    'Коснитесь экрана - куб соберётся заново': 'Tap the screen to rebuild the cube',
    'Кейсы: сайты, лендинги, приложения': 'Cases: websites, landing pages, apps',
    'Легендариум': 'Legendarium', '4, 23 мин на сайте': '4:23 min on site', 'Избранное': 'Featured', '≈2X короче путь к записи': '≈2X shorter path to booking',
    'брендинг с нуля': 'branding from scratch', '+20% конверсия': '+20% conversion',
    'Легендариум — 4, 23 мин на сайте': 'Legendarium — 4:23 min on site', 'DDX Fitness — ≈2X короче путь к записи': 'DDX Fitness — ≈2X shorter path to booking',
    'LABIT — брендинг с нуля': 'LABIT — branding from scratch', 'Liquid Mining — +20% конверсия': 'Liquid Mining — +20% conversion',
    'Проекты, в которых': 'Projects where', 'дизайн решает': 'design solves', 'задачи бизнеса': 'business problems', 'Проекты': 'Projects',
    'Создаём новые сайты и улучшаем действующие продукты. В каждом проекте связываем структуру, содержание и интерфейс с задачей бизнеса.': 'We create new websites and improve existing products. In every project we tie structure, content and interface to the business goal.',
    '23 → 39% конверсия': '23 → 39% conversion', '+15% удержание': '+15% retention',
    'Разработали UX/UI-дизайн сайта, визуальную концепцию и графические материалы международного спортивного продукта. После запуска нового сайта конверсия посетителей в заявку выросла с 23,3% до 39% за шесть месяцев.': 'We designed the website UX/UI, visual concept and graphics for an international sports product. After the new site launched, visitor-to-lead conversion grew from 23.3% to 39% in six months.',
    'Сделали UX/UI-дизайн и визуальную концепцию сайта спортивного продукта. Конверсия в заявку выросла с 23,3% до 39% за полгода.': 'We designed the UX/UI and visual concept of a sports product website. Lead conversion grew from 23.3% to 39% in six months.',
    'По аналитике проекта за январь–июнь 2025 года': 'Based on project analytics for January–June 2025',
    '7 UX-проблем устранено': '7 UX issues fixed', '1 дизайн-система': '1 design system',
    'Спроектировали Oasis — AI-ассистента для исследований и аналитики. Пользователь задаёт вопрос в чате, уточняет запрос и получает разбор с источниками, дашборд и PDF-отчёт по данным из соцсетей и СМИ.': 'We designed Oasis, an AI assistant for research and analytics. The user asks a question in chat, refines it and gets a sourced breakdown, a dashboard and a PDF report based on social media and news data.',
    '100+ UX-проблем устранено': '100+ UX issues fixed', 'новый клиентский путь': 'new customer journey',
    'На старом сайте Танзили Гариповой было непонятно, что за продукт и зачем к ней идти. Пересобрали дизайн-стратегию с нуля: устранили больше 100 UX-проблем, выстроили новый путь клиента — от знакомства с экспертом до заявки.': 'Tanzilya Garipova’s old website didn’t explain what the product was or why to choose her. We rebuilt the design strategy from scratch: fixed over 100 UX issues and built a new customer journey — from meeting the expert to submitting a request.',
    '+24% заявок за месяц': '+24% leads in a month',
    'Переработали пользовательский путь до заявки. За первый месяц количество заявок выросло на 24%.': 'We reworked the user journey to the request form. In the first month, leads grew by 24%.',
    '10+ UX-проблем устранено': '10+ UX issues fixed', 'UI и UX приложения': 'App UI and UX', 'Айри': 'Ayiri',
    'Спроектировали сайт и приложение для сервиса знакомств. Создали единый визуальный образ и простой путь к первому знакомству — от регистрации до общения.': 'We designed a website and app for a dating service. We created a unified visual identity and a simple path to the first match — from sign-up to chatting.',
    '2 дизайн-системы': '2 design systems', 'концепция с нуля': 'concept from scratch',
    'Спроектировали астрологическое приложение для персональных прогнозов. Упаковали большой объём данных в простой интерфейс: единая система для натальной карты и совместимости и выразительный визуальный стиль.': 'We designed an astrology app for personal forecasts. We packed a large amount of data into a simple interface: one system for the natal chart and compatibility, with an expressive visual style.',
    'редизайн приложения': 'app redesign', 'новая логика записи': 'new booking logic',
    'Обновили дизайн фитнес-приложения с учётом айдентики бренда — чтобы запись на тренировку занимала минимум действий. Упростили выбор клуба, запись и доступ к расписанию, абонементу и результатам.': 'We refreshed a fitness app design in line with the brand identity so that booking a workout takes minimal steps. We simplified choosing a club, booking, and access to the schedule, membership and results.',
    'сайт с нуля': 'website from scratch',
    'Разработали логотип и запустили персональный сайт Азамата Бадзоева. На сайте представлены услуги по развитию продаж и бесплатные материалы для бизнеса.': 'We designed a logo and launched Azamat Badzoev’s personal website, featuring sales development services and free materials for businesses.',
    'редизайн сайта': 'website redesign', 'рэм-энерго': 'REM-Energo',
    'Подготовили дизайн лендинга по ремонту и перемотке электродвигателей, восстановили логотип и создали тематические визуальные материалы.': 'We designed a landing page for electric motor repair and rewinding, restored the logo and created themed visuals.',
    'Blockchain Sports. Разработали UX/UI-дизайн сайта, визуальную концепцию и графические материалы международного спортивного продукта. После запуска нового сайта конверсия посетителей в заявку выросла с 23,3% до 39% за шесть месяцев. По аналитике проекта за январь–июнь 2025 года.': 'Blockchain Sports. We designed the website UX/UI, visual concept and graphics for an international sports product. Lead conversion grew from 23.3% to 39% in six months.',
    'mirage. Спроектировали Oasis — AI-ассистента для исследований и аналитики. Пользователь задаёт вопрос в чате, уточняет запрос и получает разбор с источниками, дашборд и PDF-отчёт по данным из соцсетей и СМИ.': 'mirage. We designed Oasis, an AI assistant for research and analytics.',
    'garipova.biz. На старом сайте Танзили Гариповой было непонятно, что за продукт и зачем к ней идти. Пересобрали дизайн-стратегию с нуля: устранили больше 100 UX-проблем, выстроили новый путь клиента — от знакомства с экспертом до заявки.': 'garipova.biz. We rebuilt the design strategy from scratch and fixed over 100 UX issues.',
    'stretch on. Переработали пользовательский путь до заявки. За первый месяц количество заявок выросло на 24%.': 'stretch on. We reworked the user journey; leads grew by 24% in the first month.',
    'Айри. Спроектировали сайт и приложение для сервиса знакомств. Создали единый визуальный образ и простой путь к первому знакомству — от регистрации до общения.': 'Ayiri. We designed a website and app for a dating service.',
    'astro app. Спроектировали астрологическое приложение для персональных прогнозов. Упаковали большой объём данных в простой интерфейс: единая система для натальной карты и совместимости и выразительный визуальный стиль.': 'astro app. We designed an astrology app for personal forecasts.',
    'stop for fit. Обновили дизайн фитнес-приложения с учётом айдентики бренда — чтобы запись на тренировку занимала минимум действий. Упростили выбор клуба, запись и доступ к расписанию, абонементу и результатам.': 'stop for fit. We redesigned a fitness app so booking takes minimal steps.',
    'badzoev.. Разработали логотип и запустили персональный сайт Азамата Бадзоева. На сайте представлены услуги по развитию продаж и бесплатные материалы для бизнеса.': 'badzoev. We designed a logo and launched a personal website for a sales expert.',
    'рэм-энерго. Подготовили дизайн лендинга по ремонту и перемотке электродвигателей, восстановили логотип и создали тематические визуальные материалы.': 'REM-Energo. We designed a landing page for electric motor repair.',
    'Галерея проектов': 'Project gallery', 'С какой задачей вы пришли': 'What brings you here',
    'С какой задачей': 'What brings', 'вы пришли?': 'you here?',
    'Запустить новый бренд, представить компанию, вернуть заявки на старый сайт или довести пользователей до цели в приложении. Сдаём готовый продукт - выберите свою ситуацию.': 'Launch a new brand, present your company, bring leads back to an old website or guide users to their goal in an app. We deliver a finished product — choose your situation.',
    'Аналитика → Структура → Тексты → Дизайн → Разработка': 'Analytics → Structure → Copy → Design → Development',
    'Сайт для компании': 'Company website',
    'Для бизнеса, который клиенты изучают перед сделкой. Собираем услуги, доводы и доказательства так, чтобы человек понял, почему стоит обратиться к вам, и легко сделал следующий шаг.': 'For businesses that clients research before a deal. We arrange services, arguments and proof so people understand why to choose you and easily take the next step.',
    'Оффер → Структура → Тексты → Дизайн → Запуск': 'Offer → Structure → Copy → Design → Launch',
    'Лендинг для продукта или услуги': 'Landing page for a product or service',
    'Для запуска продукта или рекламной кампании. Одна страница отвечает на вопросы, которые клиент задал бы менеджеру, и ведёт к одному действию - заявке, звонку или покупке.': 'For a product launch or ad campaign. One page answers the questions a customer would ask a manager and leads to one action — a request, a call or a purchase.',
    'Аудит → Структура → Тексты → Дизайн → Запуск': 'Audit → Structure → Copy → Design → Launch',
    'Редизайн сайта': 'Website redesign',
    'Для сайта, который устарел или перестал приносить заявки. Сначала находим, где посетители уходят и что им непонятно, затем меняем то, что влияет на обращения.': 'For a website that is outdated or no longer brings leads. First we find where visitors leave and what confuses them, then we change what affects inquiries.',
    'Исследование → Сценарии → Интерфейс': 'Research → Scenarios → Interface',
    'Мобильное или веб-приложение': 'Mobile or web app',
    'Исследуем пользовательский путь и проектируем интерфейс нового или действующего продукта. Помогаем упростить регистрацию, выбор, оплату и другие ключевые сценарии.': 'We research the user journey and design the interface of a new or existing product. We help simplify sign-up, selection, payment and other key flows.',
    'Нейминг → Логотип → Айдентика → Брендбук': 'Naming → Logo → Identity → Brand book', 'Брендинг': 'Branding',
    'Для нового бизнеса, продукта или ребрендинга. Придумываем название, разрабатываем логотип и фирменный стиль, собираем правила в брендбук, чтобы бренд выглядел одинаково на сайте, в соцсетях и в презентациях. Можно заказать вместе с сайтом.': 'For a new business, product or rebrand. We come up with a name, design the logo and identity, and collect the rules in a brand book so the brand looks consistent on the website, social media and presentations. Can be ordered together with a website.',
    'Получить аудит сайта': 'Get a website audit',
    'Что говорят': 'What clients', 'клиенты о работе': 'say about working', 'с ENCASE': 'with ENCASE',
    'Нам важно разобраться в задаче и быть на связи весь проект. Вот что говорят те, с кем мы работали.': 'We dig into the task and stay in touch throughout the project. Here’s what the people we’ve worked with say.',
    'Андрей Лукин, основатель Легендариума · структура и дизайн сайта': 'Andrey Lukin, founder of Legendarium · website structure and design',
    'Евгений, основатель компании': 'Evgeny, company founder',
    'Танзиля Гарипова, основатель группы компаний «Академия Ассистентов»': 'Tanzilya Garipova, founder of the Assistants Academy group',
    'Марине, основательница сервиса знакомств АЙРИ · сайт и приложение': 'Marine, founder of the AYIRI dating service · website and app',
    'Сайт Академии ассистентов Танзили Гариповой': 'Tanzilya Garipova’s Assistants Academy website',
    'Отзыв Танзили Гариповой: «Да супер. Очень всё удобно и классно»': 'Review by Tanzilya Garipova: “Super. Everything is very convenient and great”',
    'Остались вопросы?': 'Still have questions?', 'Остались вопросы': 'Still have questions',
    'Что входит в бесплатный аудит сайта?': 'What’s included in the free website audit?',
    'За 2 рабочих дня подготовим 3–5 наблюдений со скриншотами и приоритетными рекомендациями. Покажем, что может мешать посетителю обратиться и что стоит исправить сначала.': 'Within 2 business days we’ll prepare 3–5 findings with screenshots and prioritized recommendations. We’ll show what may stop visitors from contacting you and what to fix first.',
    'Чем аудит отличается от консультации?': 'How is an audit different from a consultation?',
    'Аудит — письменный разбор действующего сайта. На бесплатной 30-минутной встрече обсудим задачу, возможный формат работы и предварительный бюджет.': 'An audit is a written review of your current website. On a free 30-minute call we’ll discuss the task, a possible work format and a preliminary budget.',
    'Сколько стоит?': 'How much does it cost?',
    'Лендинг - от 50 000 ₽, сайт компании - от 300 000 ₽, редизайн - от 200 000 ₽, интернет-магазин - от 500 000 ₽. Стоимость приложения и брендинга рассчитываем после обсуждения задачи и состава работ.': 'Landing page — from 50,000 ₽, company website — from 300,000 ₽, redesign — from 200,000 ₽, online store — from 500,000 ₽. App and branding costs are estimated after discussing the task and scope.',
    'Сколько длится проект?': 'How long does a project take?',
    'Срок зависит от объёма: в нашем плане отдельно предусмотрены бриф, аналитика, дизайн, разработка и проверка перед запуском. Календарь и этапы согласуем до начала работы.': 'It depends on the scope: our plan includes a brief, analytics, design, development and pre-launch testing. We agree on the timeline and stages before we start.',
    'Вы делаете только дизайн или продукт целиком?': 'Do you do only design or the whole product?',
    'Сайты создаём под ключ: от аналитики и текстов до разработки и запуска. Для цифровых продуктов согласуем нужный объём исследований, UX/UI и дальнейшей реализации.': 'We build websites turnkey: from analytics and copy to development and launch. For digital products we agree on the needed scope of research, UX/UI and implementation.',
    'Можно заказать бренд и сайт вместе?': 'Can I order a brand and a website together?',
    'Да, и так проще: название, стиль и сайт делает одна команда в одной логике, без передачи материалов между подрядчиками.': 'Yes, and it’s easier: one team creates the name, style and website with one logic, without passing materials between contractors.',
    'Тексты пишете вы?': 'Do you write the copy?',
    'Да. От вас - ответы на вопросы о продукте и клиентах на старте и согласование.': 'Yes. From you — answers about the product and customers at the start, and approvals.',
    'Вы гарантируете рост заявок?': 'Do you guarantee more leads?',
    'До старта определяем целевые действия и показатели, по которым будем оценивать изменения. Рост заявок зависит также от качества трафика, предложения и работы продаж, поэтому фиксированный процент заранее не обещаем.': 'Before we start, we define target actions and metrics to evaluate changes. Lead growth also depends on traffic quality, the offer and sales work, so we don’t promise a fixed percentage in advance.',
    'Работаете с приложениями, если продукт уже запущен?': 'Do you work on apps that are already live?',
    'Да. Начинаем с разбора текущих сценариев и данных: где пользователи бросают путь. Затем проектируем изменения там, где они сильнее всего влияют на цель продукта.': 'Yes. We start by reviewing current flows and data to see where users drop off. Then we design changes where they matter most for the product goal.',
    'Обсудим, что поможет вашему проекту': 'Let’s discuss what will help your project',
    'Расскажите о задаче — предложим следующий шаг. Если сайт уже работает, можно начать с бесплатного аудита.': 'Tell us about your task and we’ll suggest the next step. If your website is already live, you can start with a free audit.',
    'Удобнее написать сразу?': 'Prefer to message us directly?',

    /* ---------- страницы кейсов: общее ---------- */
    'Задача': 'Task', 'Создано': 'Created', 'Сайт': 'Website', 'Сайт и приложение': 'Website and app', 'Лендинг': 'Landing page',
    'Личный сайт': 'Personal website', 'Web-приложение': 'Web app', 'Фитнес приложение': 'Fitness app',
    '01 О проекте': '01 About the project', '01 Задача': '01 Task', '01 Контекст': '01 Context', '02 Результат': '02 Result',

    /* ---------- Легендариум ---------- */
    'Легендариум — кейс ENCASE agency': 'Legendarium — ENCASE agency case study',
    'Сайт образовательной платформы «Легендариум» Андрея Лукина: структура, визуальный язык и мобильная версия.': 'Website of Andrey Lukin’s Legendarium education platform: structure, visual language and mobile version.',
    'Образовательная': 'Educational', 'платформа': 'platform', 'Андрея': 'of Andrey', 'Лукина': 'Lukin',
    'Превратили сложный образовательный продукт в понятный путь от первого знакомства до заявки': 'We turned a complex educational product into a clear path from first contact to a request',
    'Превратить недоверие в интерес': 'Turn distrust into interest',
    'У Легендариума уже был сайт, но он не объяснял, чем занимается Андрей Лукин, как устроено обучение и почему этому стоит доверять.': 'Legendarium already had a website, but it didn’t explain what Andrey Lukin does, how the training works or why it can be trusted.',
    'Рынок онлайн-образования перегружен громкими обещаниями. Нужен был сайт, который донесёт ценность программы, раскроет личность основателя и сформирует доверие ещё до первого контакта с менеджером — и превратит посетителей в потенциальных участников.': 'The online education market is overloaded with loud promises. The goal was a website that conveys the program’s value, reveals the founder’s personality and builds trust before the first contact with a manager — turning visitors into potential students.',
    '02 Проблема': '02 Problem', 'Сайт, который не продавал': 'A website that didn’t sell',
    'Старый сайт держался на одном громком обещании — «доход 100–300+ тысяч с нуля» — и почти ничего не объяснял: ни программы, ни формата обучения, ни того, кто стоит за проектом.': 'The old site relied on a single loud promise — “income of 100–300K+ from scratch” — and explained almost nothing: not the program, not the format, not who was behind the project.',
    'Шаблонный чёрно-золотой дизайн не отражал суть онлайн-школы, на телефоне вёрстка разваливалась, а доказательств — лицензии, историй выпускников, наставников — посетитель не видел. Доверию было не на что опереться, и сайт не приводил к заявке.': 'The template black-and-gold design didn’t reflect the school, the layout broke on phones, and visitors saw no proof — no license, graduate stories or mentors. Trust had nothing to rest on, and the site didn’t lead to requests.',
    '03 Что сделали': '03 What we did', 'Продуманный путь до заявки': 'A well-designed path to a request',
    'Вместо стандартного лендинга собрали последовательный сценарий вовлечения — от сильного оффера до понятного призыва к действию.': 'Instead of a standard landing page, we built a consistent engagement flow — from a strong offer to a clear call to action.',
    'Пересобрали структуру: 6 шагов от первого экрана до заявки': 'Rebuilt the structure: 6 steps from the first screen to a request',
    'Переписали оффер и объяснили, как устроено обучение': 'Rewrote the offer and explained how the training works',
    'Вывели на первый план Андрея Лукина и его экспертность': 'Brought Andrey Lukin and his expertise to the forefront',
    'Показали лицензию, программу и истории выпускников': 'Showed the license, program and graduate stories',
    'Соединили концепцию «Выхода из матрицы» с конкретными аргументами': 'Combined the “Escape the Matrix” concept with concrete arguments',
    'Отрисовали десктопную и мобильную версии под каждый экран': 'Designed desktop and mobile versions for every screen',
    'Сайт до редизайна': 'Website before the redesign', '04 Результат': '04 Result',
    'Из презентации —': 'From a presentation —', 'в инструмент продаж': 'to a sales tool',
    'Создали полноценную цифровую площадку, которая объясняет ценность продукта, последовательно закрывает возражения и направляет пользователей к заявке.': 'We created a full-fledged digital platform that explains the product’s value, handles objections step by step and guides users to a request.',
    'Клиент получил адаптивный сайт с продуманной структурой, сильным визуальным позиционированием и возможностью развивать конверсионную воронку на основе пользовательских данных.': 'The client got a responsive website with a thoughtful structure, strong visual positioning and the ability to grow the conversion funnel based on user data.',
    'минуты — среднее время на сайте': 'minutes — average time on site', 'отказов — люди остаются и читают': 'bounce rate — people stay and read',
    'рост времени на сайте за неделю': 'growth in time on site in a week', 'визитов за неделю': 'visits per week',
    'По данным Яндекс Метрики, 19–25 ноября 2026': 'Yandex Metrica data, November 19–25, 2026',
    '05 О проекте': '05 About the project', 'Больше, чем': 'More than', 'онлайн-школа': 'an online school',
    'Легендариум — образовательная экосистема Андрея Лукина, объединяющая обучение востребованным профессиям, наставничество и мужское сообщество. Более 12 направлений, 1 000+ выпускников и государственная образовательная лицензия.': 'Legendarium is Andrey Lukin’s educational ecosystem combining training in in-demand professions, mentoring and a men’s community. Over 12 programs, 1,000+ graduates and a state education license.',
    'направлений обучения': 'study programs', 'выпускников': 'graduates', 'Гос.': 'State', 'образовательная лицензия': 'education license',
    'Сайт Легендариума на планшете': 'Legendarium website on a tablet', 'Десктопная версия сайта на ноутбуке': 'Desktop version of the website on a laptop',
    'Старая версия сайта Легендариума': 'Old version of the Legendarium website', 'Сайт Легендариума на iPhone': 'Legendarium website on an iPhone',
    'Мобильная версия сайта на двух телефонах': 'Mobile version of the website on two phones',

    /* ---------- DDX ---------- */
    'DDX Fitness — кейс ENCASE agency': 'DDX Fitness — ENCASE agency case study',
    'Полтора года раздел за разделом обновляли интерфейс приложения DDX Fitness — одной из крупнейших сетей фитнес-клубов в России.': 'For a year and a half, section by section, we updated the app interface of DDX Fitness, one of the largest fitness club chains in Russia.',
    'Редизайн': 'Redesign', 'приложения': 'of the app', 'и дизайн-': 'and design', 'системы': 'system',
    'Полтора года раздел за разделом обновляли интерфейс приложения одной из крупнейших сетей фитнес-клубов в России': 'For a year and a half, section by section, we updated the app interface of one of Russia’s largest fitness club chains',
    'Приложение': 'The app', 'устарело': 'was outdated',
    'DDX Fitness — одна из крупнейших сетей фитнес-клубов в России. Дизайнер нашей студии прорабатывал интерфейс главных разделов приложения. Посмотреть, как всё сделано, можно в самом приложении.': 'DDX Fitness is one of the largest fitness club chains in Russia. Our studio’s designer worked on the interface of the app’s main sections. You can see how it all turned out in the app itself.',
    'Подход, исследования и цифры раскрыть не можем: проект под NDA.': 'We can’t disclose the approach, research or numbers: the project is under NDA.',
    'Скачать в App Store': 'Download on the App Store', 'Новое': 'A new', 'приложение,': 'app,', 'собранное': 'built', 'по разделам': 'section by section',
    'Полтора года наш дизайнер вёл проект и обновлял приложение раздел за разделом. Всё, что получилось, уже работает у клиентов клубов — скачайте приложение и посмотрите сами.': 'For a year and a half our designer led the project and updated the app section by section. Everything we made is already live for club members — download the app and see for yourself.',
    '1,5 года': '1.5 years', 'вели проект, обновляя раздел за разделом': 'leading the project, updating it section by section',
    'Девушка показывает приложение DDX Fitness на телефоне': 'A woman showing the DDX Fitness app on her phone',
    'Сторис: «Видишь, что меняется в теле»': 'Story: “See how your body changes”', 'Сторис: «Всё из Infinity остаётся с тобой»': 'Story: “Everything from Infinity stays with you”',

    /* ---------- LABIT ---------- */
    'LABIT — кейс ENCASE agency': 'LABIT — ENCASE agency case study',
    'Брендинг и сайт LABIT — AI-ассистента врача для анализа МРТ и КТ печени.': 'Branding and website for LABIT, an AI assistant for doctors analyzing liver MRI and CT scans.',
    'LABIT брендинг': 'LABIT branding', 'и сайт ИИ-': '& website for', 'ассистента': 'an AI doctor’s', 'врача': 'assistant',
    'Создали бренд с нуля и сайт для лаборатории интеллектуальных технологий, который помогает врачу всесторонне оценить состояние пациента с помощью ИИ': 'We created a brand from scratch and a website for an intelligent technology lab that helps doctors fully assess a patient’s condition with AI',
    'Второе мнение': 'A second opinion', 'для врача': 'for the doctor',
    'LABIT — AI-ассистент врача для анализа МРТ и КТ печени. Нейросеть находит изменения на снимках, считает объёмы долей печени и помогает подготовить пациента к операции, а решение всегда остаётся за врачом. Резидент «Сколково», 180 000+ исследований в базе, 15+ врачей в медицинской части проекта.': 'LABIT is an AI assistant for doctors that analyzes liver MRI and CT scans. The neural network finds changes in images, calculates liver lobe volumes and helps prepare the patient for surgery, while the decision always stays with the doctor. A Skolkovo resident, 180,000+ studies in the database, 15+ doctors in the medical team.',
    'Сайт LABIT на ноутбуке': 'LABIT website on a laptop', 'Запись прокрутки сайта LABIT': 'LABIT website scroll recording',

    /* ---------- Liquid Mining ---------- */
    'Liquid Mining — кейс ENCASE agency': 'Liquid Mining — ENCASE agency case study',
    'Сайт платформы облачного майнинга Liquid Mining: понятный путь от первого экрана до старта майнинга.': 'Website of the Liquid Mining cloud mining platform: a clear path from the first screen to starting mining.',
    'майнинг-': 'mining', 'платформы': 'platform',
    'Пересобрали сайт майнинговой платформы так, чтобы в продукт было легко поверить — конверсия выросла на 20%': 'We rebuilt a mining platform website so the product is easy to believe in — conversion grew by 20%',
    'Майнинг —': 'Mining', 'это просто': 'made simple',
    'Liquid Mining — платформа облачного майнинга: реальное оборудование в дата-центрах, NFT-контракты и мобильное приложение. Мы сделали сайт, который объясняет сложную технологию простым языком и ведёт от первого экрана до старта майнинга. Конверсия выросла на 20%.': 'Liquid Mining is a cloud mining platform: real hardware in data centers, NFT contracts and a mobile app. We made a website that explains complex technology in plain language and leads from the first screen to starting mining. Conversion grew by 20%.',
    'Сайт Liquid Mining на ноутбуке': 'Liquid Mining website on a laptop', 'Запись прокрутки сайта Liquid Mining': 'Liquid Mining website scroll recording',
    'Экраны сайта Liquid Mining: вход, блог, оборудование, коллекции, розыгрыш, доходность': 'Liquid Mining website screens: sign-in, blog, hardware, collections, giveaway, returns',
    'Экран Liquid Mining': 'Liquid Mining screen',

    /* ---------- Blockchain Sports ---------- */
    'Blockchain Sports — кейс ENCASE agency': 'Blockchain Sports — ENCASE agency case study',
    'Сайт международной спортивной экосистемы Blockchain Sports: UX/UI-дизайн и визуальная концепция.': 'Website of the international sports ecosystem Blockchain Sports: UX/UI design and visual concept.',
    'спортивной': 'sports', 'экосистемы': 'ecosystem',
    'Разработали UX/UI-дизайн и визуальную концепцию международного спортивного продукта — конверсия в заявку выросла с 23% до 39%': 'We designed the UX/UI and visual concept of an international sports product — lead conversion grew from 23% to 39%',
    'Большой спорт —': 'Big sport', 'для каждого': 'for everyone',
    'Blockchain Sports — международная экосистема на стыке спорта и технологий: футбол, XR, медиа, дрифт и автоспорт, NFT-контракты игроков. Мы разработали UX/UI-дизайн сайта, визуальную концепцию и графику — после запуска конверсия в заявку выросла с 23,3% до 39% за полгода.': 'Blockchain Sports is an international ecosystem at the intersection of sports and technology: football, XR, media, drifting and motorsport, NFT player contracts. We designed the website UX/UI, visual concept and graphics — after launch, lead conversion grew from 23.3% to 39% in six months.',
    'Сайт Blockchain Sports на ноутбуке': 'Blockchain Sports website on a laptop', 'Запись прокрутки сайта Blockchain Sports': 'Blockchain Sports website scroll recording',

    /* ---------- Mirage ---------- */
    'Mirage — кейс ENCASE agency': 'Mirage — ENCASE agency case study',
    'Oasis by Mirage — AI-ассистент для исследований и аналитики: чат, дашборд и PDF-отчёты.': 'Oasis by Mirage — an AI assistant for research and analytics: chat, dashboard and PDF reports.',
    'AI-ассистент': 'AI assistant', 'для': 'for', 'аналитики': 'analytics',
    'Спроектировали Oasis — AI-ассистента, который собирает данные из соцсетей и СМИ и превращает запрос в разбор с источниками, дашборд и PDF-отчёт': 'We designed Oasis, an AI assistant that collects data from social media and news and turns a query into a sourced breakdown, a dashboard and a PDF report',
    'Исследование —': 'Research', 'за один запрос': 'in one query',
    'Oasis by Mirage — AI-ассистент для исследований и аналитики. Пользователь задаёт вопрос в чате, ассистент уточняет запрос, предлагает копнуть глубже и выдаёт разбор со ссылками на источники. Результат можно сохранить в PDF или посмотреть на дашборде, а источники — соцсети и СМИ — выбрать в настройках.': 'Oasis by Mirage is an AI assistant for research and analytics. The user asks a question in chat, the assistant refines it, offers to dig deeper and returns a breakdown with links to sources. The result can be saved as a PDF or viewed on a dashboard, and the sources — social media and news — are chosen in settings.',
    'Телефон с приложением Mirage на белых подушках': 'Phone with the Mirage app on white pillows', 'Чат Oasis: разбор запроса со ссылками на источники': 'Oasis chat: a query breakdown with source links',
    'Мокапы Oasis: экраны приложения на телефонах и ноутбуке': 'Oasis mockups: app screens on phones and a laptop', 'Экран Oasis': 'Oasis screen',

    /* ---------- Гарипова ---------- */
    'garipova.biz — кейс ENCASE agency': 'garipova.biz — ENCASE agency case study',
    'Сайт академии ассистентов Танзили Гариповой: новая дизайн-стратегия и путь клиента до заявки.': 'Website of Tanzilya Garipova’s Assistants Academy: a new design strategy and customer journey to a request.',
    'Сайт академии': 'Website of the', 'ассистентов': 'Assistants Academy', 'Танзили': 'of Tanzilya', 'Гариповой': 'Garipova',
    'Пересобрали сайт академии, которая подбирает и обучает ассистентов для бизнеса: устранили больше 100 UX-проблем и выстроили путь клиента — от знакомства с экспертом до заявки': 'We rebuilt the website of an academy that recruits and trains assistants for businesses: fixed over 100 UX issues and built a customer journey from meeting the expert to a request',
    'Ассистент': 'An assistant', 'за 3 рабочих дня': 'in 3 business days',
    'Академия ассистентов Танзили Гариповой подбирает ассистентов, обучает их по авторской методике и внедряет в бизнес за 3–7 дней — с бесплатной заменой в течение 3 месяцев по договору. На старом сайте было непонятно, что это за продукт и зачем идти к Танзиле. Мы пересобрали дизайн-стратегию с нуля, устранили больше 100 UX-проблем и выстроили путь клиента от знакомства с экспертом до заявки.': 'Tanzilya Garipova’s Assistants Academy recruits assistants, trains them with its own method and places them in a business in 3–7 days — with a free replacement within 3 months under contract. The old website didn’t make clear what the product was or why to choose Tanzilya. We rebuilt the design strategy from scratch, fixed over 100 UX issues and built a customer journey from meeting the expert to a request.',
    'Сайт академии ассистентов на телефоне в руке': 'Assistants Academy website on a phone in hand', 'Запись прокрутки сайта академии ассистентов': 'Assistants Academy website scroll recording',

    /* ---------- Stretch On ---------- */
    'Stretch On — кейс ENCASE agency': 'Stretch On — ENCASE agency case study',
    'Сайт студии растяжки Stretch On Space: путь до заявки, +24% заявок за первый месяц.': 'Website of the Stretch On Space studio: the path to a request, +24% leads in the first month.',
    'студии': 'studio', 'растяжки': 'stretching',
    'Переработали путь пользователя до заявки — за первый месяц заявок стало на 24% больше': 'We reworked the user journey to a request — leads grew by 24% in the first month',
    'Растяжка': 'Stretching', 'от чемпионки мира': 'by a world champion',
    'Stretch On Space — студия растяжки Ханны Турчак, трёхкратной чемпионки мира по современной хореографии. Здесь групповые и индивидуальные тренировки, вибро- и флай-стретчинг, пилатес, детская акробатика и программы для профессиональных спортсменов. Мы переработали путь пользователя до заявки: направления видны с первого экрана, а пробное занятие со скидкой 50% — в один клик. За первый месяц заявок стало на 24% больше.': 'Stretch On Space is the stretching studio of Hanna Turchak, three-time world champion in contemporary choreography. It offers group and private classes, vibro and fly stretching, Pilates, kids’ acrobatics and programs for professional athletes. We reworked the user journey to a request: programs are visible from the first screen, and a trial class at 50% off is one click away. Leads grew by 24% in the first month.',
    'Сайт Stretch On Space на ноутбуке': 'Stretch On Space website on a laptop', 'Блок сайта Stretch On Space о вибростретчинге': 'Stretch On Space website section about vibro stretching',

    /* ---------- Айри ---------- */
    'Айри — кейс ENCASE agency': 'Ayiri — ENCASE agency case study',
    'Айри — сайт и приложение для знакомств: путь от регистрации до первого сообщения.': 'Ayiri — a dating website and app: the path from sign-up to the first message.',
    'Айри сайт': 'Ayiri website', 'и приложение для': 'and app for', 'знакомств': 'dating',
    'Создали единый визуальный образ и простой путь к первому знакомству — от регистрации до общения. Приложение готовится к выходу в сторы': 'We created a unified visual identity and a simple path to the first match — from sign-up to chatting. The app is getting ready for release in the stores',
    'Знакомства': 'Dating', 'без лишних шагов': 'without extra steps',
    'Айри — сервис знакомств: сайт и мобильное приложение. Мы спроектировали путь от регистрации до первого сообщения: анкета с подсказкой, насколько заполнен профиль, подбор с процентом совместимости, люди рядом, чаты и места для первой встречи. Для сайта и приложения собрали единый визуальный образ. Сейчас приложение готовится к публикации в App Store и Google Play.': 'Ayiri is a dating service: a website and a mobile app. We designed the path from sign-up to the first message: a profile with a completeness hint, matching with a compatibility score, people nearby, chats and places for a first date. We created a unified visual identity for the website and app. The app is now being prepared for release on the App Store and Google Play.',
    'Приложение Айри на телефоне': 'Ayiri app on a phone', 'Экраны приложения Айри: профиль, чаты, подбор, люди рядом, места для встречи': 'Ayiri app screens: profile, chats, matching, people nearby, places to meet',

    /* ---------- Astro ---------- */
    'astro app — кейс ENCASE agency': 'astro app — ENCASE agency case study',
    'Astro — астрологическое приложение с AI-астрологом: натальная карта, карта дня и совместимость.': 'Astro — an astrology app with an AI astrologer: natal chart, daily chart and compatibility.',
    'астрологическое': 'astrology', 'приложение': 'app',
    'Упаковали большой объём данных в простой интерфейс: единая система для натальной карты, совместимости и прогнозов': 'We packed a large amount of data into a simple interface: one system for the natal chart, compatibility and forecasts',
    'Звёзды —': 'The stars', 'простым языком': 'in plain language',
    'Astro — астрологическое приложение с AI-астрологом. Пользователь вводит дату, время и место рождения и получает натальную карту, карту дня, разборы по сферам жизни — например, любви и браку — и совместимость с партнёром. Мы придумали концепцию с нуля, собрали две дизайн-системы и упаковали большой объём данных в простой интерфейс с выразительным визуальным стилем.': 'Astro is an astrology app with an AI astrologer. The user enters the date, time and place of birth and gets a natal chart, a daily chart, readings on areas of life — such as love and marriage — and compatibility with a partner. We came up with the concept from scratch, built two design systems and packed a large amount of data into a simple interface with an expressive visual style.',
    'Приложение Astro на телефоне': 'Astro app on a phone', 'Экраны приложения Astro: вход, натальная карта, данные рождения, любовь и брак, совместимость': 'Astro app screens: sign-in, natal chart, birth data, love and marriage, compatibility',

    /* ---------- Stop for Fit ---------- */
    'stop for fit — кейс ENCASE agency': 'stop for fit — ENCASE agency case study',
    'Дизайн фитнес-приложения Stop for Fit в фирменном красном цвете: запись на тренировку в минимум действий.': 'Stop for Fit fitness app design in the brand’s red: booking a workout in minimal steps.',
    'редизайн': 'redesign', 'фитнес-': 'of a fitness',
    'Тестовую версию приложения собрали разработчики клиента, а мы сделали для неё дизайн в красном цвете по брендбуку — с записью на тренировку в минимум действий': 'The client’s developers built a test version of the app, and we designed it in red according to the brand book — with workout booking in minimal steps',
    'Фитнес-клуб': 'A fitness club', 'в одном приложении': 'in one app',
    'Stop for Fit — фитнес-клуб с собственным приложением. Тестовую версию приложения собрали разработчики клиента, а мы сделали для неё дизайн в фирменном красном цвете по брендбуку. Упростили вход, выбор клуба на карте и запись на тренировку, собрали в одном месте профиль, абонемент, достижения, историю тренировок и таймер.': 'Stop for Fit is a fitness club with its own app. The client’s developers built a test version, and we designed it in the brand’s red according to the brand book. We simplified sign-in, choosing a club on the map and booking a workout, and gathered the profile, membership, achievements, workout history and timer in one place.',
    'Приложение Stop for Fit на телефоне': 'Stop for Fit app on a phone', 'Экраны приложения Stop for Fit: вход, клубы на карте, профиль, тренировки, таймер': 'Stop for Fit app screens: sign-in, clubs on the map, profile, workouts, timer',

    /* ---------- Бадзоев ---------- */
    'badzoev. — кейс ENCASE agency': 'badzoev. — ENCASE agency case study',
    'Логотип и личный сайт эксперта по продажам Азамата Бадзоева.': 'Logo and personal website for sales expert Azamat Badzoev.',
    'Азамат Бадзоев': 'Azamat Badzoev', 'личный сайт': 'personal website',
    'Разработали логотип и личный сайт эксперта по продажам — от первого экрана до записи на бесплатную консультацию': 'We designed a logo and a personal website for a sales expert — from the first screen to booking a free consultation',
    'Продажи —': 'Sales', 'от сайта до сделки': 'from website to deal',
    'Азамат Бадзоев — эксперт по продажам: больше 16 лет в продажах и управлении командами, обучил 1500+ сотрудников и построил 60+ отделов продаж. Мы разработали логотип и личный сайт, который объясняет услуги — от стратегической сессии до построения отдела продаж, — показывает результаты проектов и ведёт к бесплатной консультации.': 'Azamat Badzoev is a sales expert with over 16 years in sales and team management; he has trained 1,500+ employees and built 60+ sales departments. We designed a logo and a personal website that explains his services — from a strategy session to building a sales department — shows project results and leads to a free consultation.',
    'Сайт Азамата Бадзоева на ноутбуке': 'Azamat Badzoev’s website on a laptop', 'Запись прокрутки сайта Азамата Бадзоева': 'Azamat Badzoev website scroll recording',

    /* ---------- РЭМ-Энерго ---------- */
    'рэм-энерго — кейс ENCASE agency': 'REM-Energo — ENCASE agency case study',
    'Лендинг РЭМ-Энерго по ремонту и перемотке электродвигателей: дизайн, логотип и визуальные материалы.': 'REM-Energo landing page for electric motor repair and rewinding: design, logo and visuals.',
    'лендинг по ремонту': 'landing page for', 'электро-': 'electric motor', 'двигателей': 'repair',
    'Подготовили дизайн лендинга по ремонту и перемотке электродвигателей, восстановили логотип и создали визуальные материалы': 'We designed a landing page for electric motor repair and rewinding, restored the logo and created visuals',
    'Лендинг РЭМ-Энерго на мониторе': 'REM-Energo landing page on a monitor',
    'РЭМ-Энерго': 'REM-Energo', 'Показать все кейсы': 'Show all cases',
  };

  const norm = s => s.replace(/\s+/g, ' ').trim();
  const tr = s => { const k = norm(s); return k && Object.prototype.hasOwnProperty.call(EN, k) ? EN[k] : null; };
  const ATTRS = ['alt', 'aria-label', 'placeholder', 'title', 'data-audit-t', 'data-talk-t', 'content'];
  const CYR = /[А-Яа-яЁё]/;

  function textNode(n) {
    const v = n.nodeValue; if (!CYR.test(v)) return;
    const t = tr(v); if (t == null) return;
    const lead = v.match(/^\s*/)[0], tail = v.match(/\s*$/)[0];
    n.nodeValue = lead + t + tail;
  }
  function el(e) {
    fixLink(e);
    for (const a of ATTRS) {
      if (a === 'content' && !(e.tagName === 'META' && /description/.test(e.getAttribute('name') || e.getAttribute('property') || ''))) continue;
      const v = e.getAttribute && e.getAttribute(a);
      if (v && CYR.test(v)) { const t = tr(v); if (t != null) e.setAttribute(a, t); }
    }
  }
  function walk(root) {
    if (root.nodeType === 3) return textNode(root);
    if (root.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(root.nodeName)) return;
    el(root);
    root.querySelectorAll('*').forEach(el);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => /^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName) ? 2 : 1 });
    let n; while ((n = w.nextNode())) textNode(n);
  }

  document.documentElement.lang = 'en';
  const t = tr(document.title); if (t) document.title = t;
  document.querySelectorAll('meta[name="description"], meta[property="og:description"], meta[property="og:title"]').forEach(el);
  walk(document.body);
  new MutationObserver(ms => {
    for (const m of ms) {
      if (m.type === 'characterData') textNode(m.target);
      else if (m.type === 'attributes') el(m.target);
      else m.addedNodes.forEach(walk);
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
})();
