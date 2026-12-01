/* =========================================================
   Чисто — скрипты лендинга
   ========================================================= */

/* ---------- НАСТРОЙКИ ЦЕН (меняйте здесь) ---------- */
const PRICES = {
  types: {
    support: { name: 'Поддерживающая', base: 2490 },
    general: { name: 'Генеральная',    base: 4990 },
    rent:    { name: 'Перед сдачей',   base: 3990 },
    windows: { name: 'Мытьё окон',     perWindow: 290 },
  },
  // коэффициент к базовой цене в зависимости от жилья
  // (для поддерживающей уборки даёт 2 490 / 5 990 / 12 990 ₽ — как в тарифах на первом экране)
  area: {
    40:    { label: 'до 40 м²',  k: 1 },
    60:    { label: '41–60 м²',  k: 1.35 },
    80:    { label: '61–80 м²',  k: 1.7 },
    100:   { label: 'от 80 м²',  k: 5990 / 2490 },
    house: { label: 'Коттедж',   k: 12990 / 2490 },
  },
  extras: { balcony: 590, sofa: 1490, carpet: 990 },
  extrasNames: { balcony: 'Балкон', sofa: 'Диван', carpet: 'Ковёр' },
  discount: 0.20,
};

/* ---------- ОТПРАВКА ЗАЯВОК ----------
   Сейчас заявки только выводятся в консоль.
   Подключите сюда свой обработчик: Telegram-бот, почту, CRM (amoCRM/Bitrix24)
   или серверный скрипт, например:
   return fetch('/send.php', { method: 'POST', body: JSON.stringify(data) });
*/
async function sendLead(data) {
  console.log('Новая заявка:', data);
  // Цель для Яндекс.Метрики (раскомментируйте и укажите номер счётчика):
  // if (window.ym) ym(XXXXXXXX, 'reachGoal', 'lead');
  return new Promise((r) => setTimeout(r, 500));
}

/* ---------- Плывущие пузыри на первом экране ---------- */
(function bubbles() {
  const box = document.getElementById('bubbles');
  // [положение по горизонтали %, размер px, длительность с]
  const set = [
    [2, 90, 19], [7, 34, 13], [13, 56, 17], [20, 22, 11], [27, 120, 27], [34, 40, 15],
    [41, 70, 21], [47, 26, 12], [53, 98, 24], [59, 44, 16], [64, 30, 13], [69, 130, 29],
    [75, 52, 18], [80, 24, 11], [85, 84, 22], [90, 38, 14], [94, 62, 20], [97, 28, 12],
  ];
  box.innerHTML = set.map(([left, size, time], i) =>
    `<i style="left:${left}%;width:${size}px;height:${size}px;animation-duration:${time}s;animation-delay:-${(i * 7.3) % time}s"></i>`
  ).join('');
})();

/* ---------- Бегущая строка: дублируем содержимое для бесшовности ---------- */
const ticker = document.getElementById('ticker');
ticker.innerHTML += ticker.innerHTML;
ticker.innerHTML += ticker.innerHTML;

/* =========================================================
   Игра «Протрите стекло»
   ========================================================= */
(function wipeGlass() {
  const box = document.getElementById('wipe'), cv = document.getElementById('wipeCanvas');
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  const prizeBtn = box.querySelector('[data-promo]');
  let last = null, moves = 0, open = false, width = 0;
  prizeBtn.tabIndex = -1;

  function paint() {
    if (open || cv.clientWidth === width) return;
    width = cv.width = cv.clientWidth;
    const w = cv.width, h = cv.height = cv.clientHeight;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#c8d5ff'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < w * h / 700; i++) {
      ctx.fillStyle = Math.random() > .5 ? 'rgba(255,255,255,.7)' : 'rgba(36,87,255,.18)';
      ctx.beginPath(); ctx.arc(Math.random() * w, Math.random() * h, Math.random() * 3.5, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#000'; ctx.textAlign = 'center';
    const size = Math.min(44, w / 13);
    ctx.font = `700 ${size}px Onest, sans-serif`;
    ctx.fillText('Протрите стекло', w / 2, h / 2);
    ctx.font = `500 ${Math.max(14, size * .45)}px Onest, sans-serif`;
    ctx.fillText('под грязью спрятан подарок', w / 2, h / 2 + size);
  }

  function reveal() {
    open = true; box.classList.add('is-open'); prizeBtn.tabIndex = 0;
  }

  function wipe(e) {
    if (open) return;
    const r = cv.getBoundingClientRect();
    const p = { x: e.clientX - r.left, y: e.clientY - r.top };
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = 80; ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo((last || p).x, (last || p).y); ctx.lineTo(p.x + .1, p.y);
    ctx.stroke();
    last = p;
    if (++moves % 8 === 0) {
      const d = ctx.getImageData(0, 0, cv.width, cv.height).data;
      let clear = 0, total = 0;
      for (let i = 3; i < d.length; i += 4 * 50) { total++; if (d[i] < 40) clear++; }
      if (clear / total > .42) reveal();
    }
  }

  cv.addEventListener('pointermove', wipe);
  cv.addEventListener('pointerdown', wipe);
  ['pointerleave', 'pointerup', 'pointercancel'].forEach((n) => cv.addEventListener(n, () => { last = null; }));
  document.getElementById('wipeSkip').addEventListener('click', reveal);
  prizeBtn.addEventListener('click', () => document.getElementById('calc').scrollIntoView({ behavior: 'smooth' }));
  paint();
  document.fonts.ready.then(() => { if (!moves) { width = 0; paint(); } });
  addEventListener('resize', paint);
})();

/* ---------- Шапка, меню, мобильная кнопка ---------- */
const header = document.getElementById('header');
const mobileCta = document.querySelector('.mobile-cta');
const calcSection = document.getElementById('calc');
function onScroll() {
  const y = window.scrollY;
  header.classList.toggle('is-scrolled', y > 30);
  const cr = calcSection.getBoundingClientRect();
  const inCalc = cr.top < innerHeight * .6 && cr.bottom > innerHeight * .3;
  mobileCta.classList.toggle('is-show', y > innerHeight * .7 && !inCalc);
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

const burger = document.getElementById('burger');
const nav = document.getElementById('nav');
burger.addEventListener('click', () => {
  burger.classList.toggle('is-open');
  nav.classList.toggle('is-open');
});
nav.addEventListener('click', (e) => {
  if (e.target.tagName === 'A') { burger.classList.remove('is-open'); nav.classList.remove('is-open'); }
});

/* ---------- Появление при скролле ---------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
  });
}, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach((el) => {
  // каскадная задержка для соседних элементов
  const sibs = [...el.parentElement.children].filter((s) => s.classList.contains('reveal'));
  const i = sibs.indexOf(el);
  if (sibs.length > 1) el.style.setProperty('--d', `${Math.min(i, 6) * 0.08}s`);
  io.observe(el);
});

/* ---------- Счётчики ---------- */
const fmt = (n) => Math.round(n).toLocaleString('ru-RU');
const countIO = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    const el = en.target, to = +el.dataset.count, suf = el.dataset.suffix || '';
    const t0 = performance.now(), dur = 1600;
    (function tick(t) {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt(to * e) + suf;
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
    countIO.unobserve(el);
  });
}, { threshold: .5 });
document.querySelectorAll('[data-count]').forEach((el) => countIO.observe(el));

/* =========================================================
   КВИЗ-КАЛЬКУЛЯТОР
   ========================================================= */
const quiz = document.getElementById('quiz');
const state = { type: null, area: null, windows: 3, rooms: new Set(), date: null, customDate: '', contact: 'Звонок' };
let step = 1;
const TOTAL = 5;

const $ = (s, r = document) => r.querySelector(s);
const btnNext = $('#quizNext'), btnBack = $('#quizBack');

function calcPrice() {
  if (!state.type) return null;
  const t = PRICES.types[state.type];
  let sum;
  if (state.type === 'windows') sum = state.windows * t.perWindow;
  else sum = t.base * (state.area ? PRICES.area[state.area].k : 1);
  state.rooms.forEach((r) => { if (PRICES.extras[r]) sum += PRICES.extras[r]; });
  sum = Math.round(sum / 10) * 10;
  return { full: sum, final: Math.round(sum * (1 - PRICES.discount) / 10) * 10 };
}

function renderSide() {
  const p = calcPrice();
  const oldEl = $('#priceOld'), newEl = $('#priceNew');
  if (p) {
    const fromText = (state.type !== 'windows' && !state.area) ? 'от ' : '';
    oldEl.textContent = fmt(p.full) + ' ₽';
    newEl.textContent = fromText + fmt(p.final) + ' ₽';
    newEl.classList.remove('bump'); void newEl.offsetWidth; newEl.classList.add('bump');
    setTimeout(() => newEl.classList.remove('bump'), 300);
  } else { oldEl.textContent = ''; newEl.textContent = '—'; }

  const rows = [];
  if (state.type) rows.push(['Уборка', PRICES.types[state.type].name]);
  if (state.type === 'windows') rows.push(['Окон', state.windows]);
  else if (state.area) rows.push(['Площадь', PRICES.area[state.area].label]);
  const ex = [...state.rooms].filter((r) => PRICES.extras[r]).map((r) => PRICES.extrasNames[r]);
  if (ex.length) rows.push(['Дополнительно', ex.join(', ')]);
  if (state.date) rows.push(['Когда', state.date === 'custom' ? (state.customDate ? new Date(state.customDate).toLocaleDateString('ru-RU') : 'выберите дату') : state.date]);
  $('#quizSummary').innerHTML = rows.map(([a, b]) => `<li><span>${a}</span><span>${b}</span></li>`).join('');
}

function stepValid() {
  switch (step) {
    case 1: return !!state.type;
    case 2: return state.type === 'windows' ? state.windows > 0 : !!state.area;
    case 3: return true;
    case 4: return !!state.date && (state.date !== 'custom' || !!state.customDate);
    default: return true;
  }
}

function showStep(n) {
  step = n;
  quiz.querySelectorAll('.quiz__step').forEach((s) => s.classList.toggle('is-active', s.dataset.step == n));
  const done = n === 'done';
  $('#quizBar').style.width = done ? '100%' : `${(n / TOTAL) * 100}%`;
  $('#quizStepNum').textContent = done ? 'Готово' : `Шаг ${n} из ${TOTAL}`;
  btnBack.style.visibility = n > 1 && !done ? 'visible' : 'hidden';
  btnNext.style.display = n === TOTAL || done ? 'none' : '';
  $('#quizNav').classList.toggle('is-hidden', done);
  btnNext.disabled = !stepValid();
}

// выбор вариантов
quiz.querySelectorAll('[data-field]').forEach((group) => {
  const field = group.dataset.field, multi = group.hasAttribute('data-multi');
  group.addEventListener('click', (e) => {
    const b = e.target.closest('[data-value]');
    if (!b) return;
    const v = b.dataset.value;
    if (multi) {
      b.classList.toggle('is-on');
      state.rooms.has(v) ? state.rooms.delete(v) : state.rooms.add(v);
    } else {
      group.querySelectorAll('[data-value]').forEach((x) => x.classList.toggle('is-on', x === b));
      state[field] = v;
    }
    if (field === 'type') quiz.classList.toggle('is-windows', v === 'windows');
    if (field === 'date') {
      const d = $('#customDate');
      d.hidden = v !== 'custom';
      if (v === 'custom') d.focus();
    }
    renderSide();
    btnNext.disabled = !stepValid();
    // автопереход на следующий шаг для одиночного выбора
    if (!multi && field !== 'contact' && !(field === 'date' && v === 'custom')) {
      setTimeout(() => { if (stepValid() && step < TOTAL) showStep(step + 1); }, 380);
    }
  });
});

$('#customDate').min = new Date().toISOString().slice(0, 10);
$('#customDate').addEventListener('input', (e) => {
  state.customDate = e.target.value; renderSide(); btnNext.disabled = !stepValid();
});

quiz.querySelectorAll('[data-win]').forEach((b) => b.addEventListener('click', () => {
  state.windows = Math.max(1, Math.min(30, state.windows + +b.dataset.win));
  $('#winCount').textContent = state.windows;
  renderSide();
}));

btnNext.addEventListener('click', () => { if (stepValid()) showStep(step + 1); });
btnBack.addEventListener('click', () => { if (step > 1) showStep(step - 1); });

$('#quizForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target, phone = f.phone;
  if (!validPhone(phone) || !agreed(f)) return;
  const p = calcPrice();
  await sendLead({
    source: 'Квиз',
    name: f.elements.name.value.trim(),
    phone: phone.value,
    contact: state.contact,
    type: PRICES.types[state.type]?.name,
    area: state.type === 'windows' ? `${state.windows} окон` : PRICES.area[state.area]?.label,
    rooms: [...state.rooms].map((r) => PRICES.extrasNames[r] || r).join(', '),
    date: state.date === 'custom' ? state.customDate : state.date,
    price: p ? `${p.full} ₽ → ${p.final} ₽ со скидкой` : '',
  });
  showStep('done');
});

// кнопки в тарифах и услугах: сразу подставляют выбор в калькулятор
function setChoice(field, value) {
  state[field] = value;
  quiz.querySelectorAll(`[data-field="${field}"] [data-value]`).forEach((x) => x.classList.toggle('is-on', x.dataset.value === value));
}
document.querySelectorAll('[data-pick]').forEach((b) => b.addEventListener('click', () => {
  const type = b.dataset.pick, area = b.dataset.area;
  setChoice('type', type);
  quiz.classList.toggle('is-windows', type === 'windows');
  if (area) setChoice('area', area);
  renderSide();
  showStep(area ? 3 : 2);
  calcSection.scrollIntoView({ behavior: 'smooth' });
}));

showStep(1);
renderSide();

/* ---------- Маска телефона ---------- */
function maskPhone(input) {
  input.addEventListener('input', () => {
    let d = input.value.replace(/\D/g, '');
    if (d.startsWith('8')) d = '7' + d.slice(1);
    if (!d.startsWith('7')) d = '7' + d;
    d = d.slice(0, 11);
    let r = '+7';
    if (d.length > 1) r += ' (' + d.slice(1, 4);
    if (d.length >= 4) r += ') ' + d.slice(4, 7);
    if (d.length >= 7) r += '-' + d.slice(7, 9);
    if (d.length >= 9) r += '-' + d.slice(9, 11);
    input.value = r;
    input.classList.remove('is-error');
  });
  input.addEventListener('focus', () => { if (!input.value) input.value = '+7 ('; });
  input.addEventListener('blur', () => { if (input.value.replace(/\D/g, '').length <= 1) input.value = ''; });
}
function validPhone(input) {
  const ok = input.value.replace(/\D/g, '').length === 11;
  input.classList.toggle('is-error', !ok);
  if (!ok) input.focus();
  return ok;
}
document.querySelectorAll('[data-phone]').forEach(maskPhone);

// без согласия на обработку данных форма не отправляется
function agreed(form) {
  const box = form.elements.agree;
  if (!box) return true;
  box.parentElement.classList.toggle('is-error', !box.checked);
  return box.checked;
}

/* ---------- Простые формы (обратный звонок, финальный блок) ---------- */
const toast = document.getElementById('toast');
document.querySelectorAll('[data-lead-form]').forEach((f) => f.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!validPhone(f.phone) || !agreed(f)) return;
  await sendLead({ source: f.closest('.modal') ? 'Обратный звонок' : 'Финальная форма', name: f.elements.name.value.trim(), phone: f.phone.value });
  f.reset();
  closeModal();
  toast.classList.add('is-show');
  setTimeout(() => toast.classList.remove('is-show'), 3500);
}));

/* ---------- Модалка ---------- */
const modal = document.getElementById('modal');
function closeModal() { modal.classList.remove('is-open'); modal.setAttribute('aria-hidden', 'true'); }
document.querySelectorAll('[data-modal-open]').forEach((b) => b.addEventListener('click', () => {
  modal.classList.add('is-open'); modal.setAttribute('aria-hidden', 'false');
  setTimeout(() => modal.querySelector('[data-phone]').focus(), 200);
}));
document.querySelectorAll('[data-modal-close]').forEach((b) => b.addEventListener('click', closeModal));
addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

/* ---------- До / После ---------- */
(function beforeAfter() {
  const ba = document.getElementById('ba'), range = document.getElementById('baRange');
  const set = (v) => ba.style.setProperty('--pos', v + '%');
  range.addEventListener('input', () => set(range.value));
  // лёгкая «подсказка» при первом появлении
  const hintIO = new IntersectionObserver(([en]) => {
    if (!en.isIntersecting) return;
    hintIO.disconnect();
    const seq = [50, 30, 70, 50]; let i = 0, from = 50; const t0 = performance.now();
    (function anim(t) {
      const seg = Math.floor((t - t0) / 600);
      if (seg >= seq.length - 1) { set(50); range.value = 50; return; }
      const p = ((t - t0) % 600) / 600, e = .5 - Math.cos(p * Math.PI) / 2;
      set(seq[seg] + (seq[seg + 1] - seq[seg]) * e);
      requestAnimationFrame(anim);
    })(t0);
  }, { threshold: .6 });
  hintIO.observe(ba);
})();

/* ---------- Слайдер отзывов ---------- */
const track = document.getElementById('reviewsTrack');
document.querySelectorAll('[data-rev]').forEach((b) => b.addEventListener('click', () => {
  const card = track.querySelector('.review');
  track.scrollBy({ left: +b.dataset.rev * (card.offsetWidth + 24), behavior: 'smooth' });
}));

/* ---------- Только одно открытое FAQ ---------- */
document.querySelectorAll('.faq details').forEach((d) => d.addEventListener('toggle', () => {
  if (d.open) document.querySelectorAll('.faq details').forEach((o) => { if (o !== d) o.open = false; });
}));
