const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/T3TCYCL4NB';

// Add the label of the published link, never raw visitor parameters.
function withChecklistSource(lead) {
  if (typeof URLSearchParams !== 'function') return lead;
  const params = new URLSearchParams(location.search);
  const one = key => params.getAll(key).length === 1 ? params.get(key) : '';
  if (one('utm_campaign') !== 'start27') return lead;
  const labels = new Map([
    ["max_1/channel", "MAX · Пятигорск и мой КМВ"],
    ["max_2/channel", "MAX · Пятигорск INFO"],
    ["max_3/channel", "MAX · Курорты.рф"],
    ["max_4/channel", "MAX · Недвижимость · новости и обзоры"],
    ["qr/offline", "QR-код"],
    ["vk/post", "ВКонтакте"],
    ["partner/referral", "Партнёр"],
    ["maps/profile", "Карты"],
    ["message/reply", "Личное сообщение"],
    ["checklist/referral", "Памятка без метки площадки"]
  ]);
  const channel = labels.get(one('utm_source') + '/' + one('utm_medium'));
  return channel ? { ...lead, 'Метка источника': channel } : lead;
}

(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // старт: герой собирается после загрузки главной картинки
  const heroImg = $('.hero__img img');
  const ready = () => document.documentElement.classList.add('is-ready');
  if (heroImg && !heroImg.complete) { heroImg.addEventListener('load', ready, { once: true }); setTimeout(ready, 1200); }
  else requestAnimationFrame(() => requestAnimationFrame(ready));
  document.documentElement.classList.add('is-ready-fallback');

  // шапка
  const top = $('#top');
  const burger = $('#burger');
  const nav = $('#nav');
  const onScroll = () => top.classList.toggle('scrolled', window.scrollY > 24 || nav.classList.contains('is-open'));
  burger?.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(open));
    burger.textContent = open ? 'Закрыть' : 'Меню';
    top.classList.toggle('menu-open', open);
    onScroll();
  });
  $$('a', nav).forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('is-open'); top.classList.remove('menu-open');
    burger.setAttribute('aria-expanded', 'false'); burger.textContent = 'Меню'; onScroll();
  }));

  // плавный якорь
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const t = $(id);
    if (!t) return;
    e.preventDefault();
    window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 56, behavior: reduce ? 'auto' : 'smooth' });
  }));

  // появление блоков
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
  }), { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
  $$('[data-r]').forEach(el => io.observe(el));
  const shutterIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); shutterIO.unobserve(e.target);
  }), { threshold: 0.2 });
  $$('[data-shutter]').forEach(el => shutterIO.observe(el));

  // счётчики
  const countIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target; countIO.unobserve(el);
    const to = parseInt(el.dataset.count, 10);
    if (reduce) { el.textContent = to; return; }
    const t0 = performance.now();
    const tick = t => {
      const p = Math.min(1, (t - t0) / 1400);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }), { threshold: 0.5 });
  $$('[data-count]').forEach(el => { if (!reduce) el.textContent = '0'; countIO.observe(el); });

  // силуэт Бештау: линия рисуется по мере прокрутки
  const sky = $('#sky');
  const line = $('#skyLine');
  const dots = $$('.dot', sky);
  let len = 0;
  if (line) { len = line.getTotalLength(); line.style.strokeDasharray = len; }
  const drawSky = () => {
    if (!line || reduce) { dots.forEach(d => d.classList.add('on')); if (line) line.style.strokeDashoffset = 0; return; }
    const r = sky.getBoundingClientRect(), vh = innerHeight;
    const p = clamp((vh * 0.9 - r.top) / (r.height + vh * 0.25), 0, 1);
    line.style.strokeDashoffset = len * (1 - p);
    [100, 300, 500, 700, 900].forEach((x, i) => dots[i].classList.toggle('on', p >= x / 1000 - 0.02));
  };

  // лёгкий параллакс картинок
  const pars = $$('[data-par]');
  const par = () => {
    if (reduce) return;
    const vh = innerHeight;
    pars.forEach(img => {
      const box = img.parentElement.getBoundingClientRect();
      if (box.bottom < -100 || box.top > vh + 100) return;
      const k = parseFloat(img.dataset.par);
      const off = (box.top + box.height / 2 - vh / 2) * -k;
      img.style.transform = `translate3d(0, ${off.toFixed(1)}px, 0)`;
    });
    const hi = $('.hero__img');
    if (hi && window.scrollY < innerHeight * 1.2) hi.style.transform = `translate3d(0, ${(window.scrollY * 0.22).toFixed(1)}px, 0)`;
  };

  let ticking = false;
  const frame = () => { ticking = false; onScroll(); drawSky(); par(); };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener('resize', frame);
  frame();

  // калькулятор семейной ипотеки
  const fmt = n => Math.round(n).toLocaleString('ru-RU').replace(/ /g, ' ');
  const rub = n => fmt(n) + ' ₽';
  const price = $('#price'), down = $('#down'), term = $('#term');
  const out = { pay: $('#pay'), rate: $('#rate'), downSum: $('#downSum'), loan: $('#loan'), over: $('#over') };
  let shown = 0, raf = 0;
  const tween = to => {
    cancelAnimationFrame(raf);
    if (reduce) { shown = to; out.pay.textContent = fmt(to); return; }
    const from = shown, t0 = performance.now();
    const step = t => {
      const p = Math.min(1, (t - t0) / 450);
      shown = from + (to - from) * (1 - Math.pow(1 - p, 3));
      out.pay.textContent = fmt(shown);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  };
  const exampleWrap = document.querySelector('[data-example-wrap]');
  const attachExample = document.getElementById('attach-example');
  const exampleText = document.getElementById('calc-example');
  const calc = () => {
    const rate = parseFloat($('input[name="kids"]:checked').value);
    const P = +price.value, d = +down.value, years = +term.value;
    const L = P * (1 - d / 100), n = years * 12, r = rate / 100 / 12;
    const pay = L * r / (1 - Math.pow(1 + r, -n));
    $('#priceV').textContent = rub(P);
    $('#downV').textContent = d + ' %';
    $('#termV').textContent = years + ' ' + (years % 10 === 1 && years !== 11 ? 'год' : (years % 10 >= 2 && years % 10 <= 4 && (years < 12 || years > 14)) ? 'года' : 'лет');
    out.rate.textContent = String(rate).replace('.', ',') + ' %' + (rate === 1.95 ? ' и ниже по лоту' : '');
    out.rate.textContent = (rate === 1.95 ? 'от ' : '') + String(rate).replace('.', ',') + ' %';
    out.downSum.textContent = rub(P * d / 100);
    out.loan.textContent = rub(L);
    out.over.textContent = rub(pay * n - L);
    exampleText.textContent = ['Цена ' + rub(P), 'взнос ' + $('#downV').textContent, $('#termV').textContent, out.rate.textContent, 'платёж ' + rub(pay)].join(' · ');
    tween(pay);
  };
  [price, down, term].forEach(el => el.addEventListener('input', calc));
  $$('input[name="kids"]').forEach(el => el.addEventListener('change', calc));
  calc();
  function offerExample() {
    exampleWrap.hidden = false;
  }
  document.getElementById('calcForm')?.addEventListener('input', offerExample);
  [price, down, term].forEach(el => el.addEventListener('input', offerExample));
  $$('input[name="kids"]').forEach(el => el.addEventListener('change', offerExample));
  document.querySelector('[data-example-link]')?.addEventListener('click', offerExample);

  // маска телефона
  // Preserve the full value during typing and paste. Format a complete local number on blur.
  function leadPhoneValue(raw) {
    const s = String(raw || '').trim();
    if (!/^\+?[\d\s().–—-]+$/.test(s)) return '';
    const digits = s.replace(/\D/g, '');
    if (s.startsWith('+')) {
      if (digits.startsWith('7')) return digits.length === 11 ? s : '';
      return /^[1-9]\d{7,14}$/.test(digits) ? s : '';
    }
    if (/^[78]\d{10}$/.test(digits)) return '+7' + digits.slice(1);
    if (/^[349]\d{9}$/.test(digits)) return '+7' + digits;
    return '';
  }
  function finishLeadPhone(field) {
    const phone = leadPhoneValue(field.value);
    if (!phone) return;
    if (!phone.startsWith('+7')) return;
    const d = phone.replace(/\D/g, '');
    field.value = '+7 (' + d.slice(1, 4) + ') ' + d.slice(4, 7) + '-' + d.slice(7, 9) + '-' + d.slice(9);
  }
  document.querySelectorAll('#leadForm input[name="phone"]').forEach(field => {
    field.addEventListener('blur', () => finishLeadPhone(field));
  });

  // заявка → Worker → Telegram
  const form = $('#leadForm');
  let sendingLead = false;
  async function submitLead(options) {
    const request = new AbortController();
    const deadline = setTimeout(() => request.abort(), 15000);
    sendingLead = true;
    try {
      const response = await fetch(LEAD_ENDPOINT, { ...options, signal: request.signal });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const receipt = await response.json();
      if (!receipt || receipt.ok !== true) throw new Error('No delivery confirmation');
    } finally {
      clearTimeout(deadline);
      sendingLead = false;
    }
  }

  form?.addEventListener('submit', async e => {
    e.preventDefault();
    const phoneInput = e.currentTarget.elements.namedItem('phone');
    const dial = leadPhoneValue(phoneInput.value);
    if (dial && !phoneInput.value.trim().startsWith('+')) phoneInput.value = dial;
    if (sendingLead) return;
    const btn = form.querySelector('button[type="submit"]');
    if (btn.disabled) return;
    const orig = 'Получить подборку';
    const payload = {};
    new FormData(form).forEach((v, k) => { payload[k] = v; });
    if (payload._gotcha) return;
    payload.name = (payload.name || '').trim();
    if (!payload.name || !dial) {
      btn.textContent = 'Проверьте имя и телефон';
      setTimeout(() => { btn.textContent = orig; }, 2500);
      return;
    }
    if (!payload.consent) {
      btn.textContent = 'Нужно согласие на обработку данных';
      setTimeout(() => { btn.textContent = orig; }, 2500);
      return;
    }
    delete payload.consent;
    if (attachExample.checked && !exampleWrap.hidden) payload.calc = exampleText.textContent;
    btn.disabled = true; btn.textContent = 'Отправляем…';
    try {
      await submitLead({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(withChecklistSource(payload)) });
      btn.textContent = 'Заявка отправлена. Мы свяжемся с вами';
      form.reset();
      exampleWrap.hidden = true;
    } catch (err) {
      console.error(err);
      btn.textContent = 'Нет подтверждения. Напишите в Telegram';
    } finally {
      setTimeout(() => { btn.textContent = orig; btn.disabled = false; }, 4000);
    }
  });

  // cookie-плашка
  (() => {
    let ok = false; try { ok = localStorage.getItem('cookieOk') === '1'; } catch (e) {}
    if (ok) return;
    const b = document.createElement('div'); b.className = 'cookie'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Уведомление о cookie');
    const p = document.createElement('p'); p.append('Сайт использует cookie и данные браузера, чтобы работать корректно. Подробнее в ');
    const a = document.createElement('a'); a.href = 'privacy.html'; a.textContent = 'политике конфиденциальности'; p.append(a, '.');
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'btn'; btn.textContent = 'Понятно';
    btn.addEventListener('click', () => { try { localStorage.setItem('cookieOk', '1'); } catch (e) {} b.remove(); });
    b.append(p, btn); document.body.append(b);
  })();
})();
