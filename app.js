/* App học buổi tối của Bob. Toàn bộ dữ liệu lưu trên máy (localStorage). */
'use strict';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const KEY = 'bob-hoc-toi-v1';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const pick = a => a[Math.floor(Math.random() * a.length)];

/* ================== Loại bài ================== */
const TASK_TYPES = [
  { id: 'razkids', name: 'Đọc Razkids', say: 'Đọc Ra Kít', icon: 'book', tag: '', stars: 1 },
  { id: 'btvn_tv', name: 'BTVN Tiếng Việt', say: 'Bài tập về nhà Tiếng Việt', icon: 'notebook', tag: 'TV', stars: 2 },
  { id: 'btvn_ta', name: 'BTVN Tiếng Anh', say: 'Bài tập về nhà Tiếng Anh', icon: 'notebook', tag: 'TA', stars: 2 },
  { id: 'btvn_toan', name: 'BTVN Toán', say: 'Bài tập về nhà Toán', icon: 'notebook', tag: 'Toán', stars: 2 },
  { id: 'tapviet', name: 'Luyện viết', say: 'Luyện viết', icon: 'pencil', tag: '', stars: 2 },
  { id: 'phieu_toan', name: 'Phiếu Toán mẹ giao', say: 'Phiếu Toán mẹ giao', icon: 'sheet', tag: 'Toán', stars: 3, phieu: true },
  { id: 'phieu_ta', name: 'Phiếu Tiếng Anh mẹ giao', say: 'Phiếu Tiếng Anh mẹ giao', icon: 'sheet', tag: 'TA', stars: 3, phieu: true },
  { id: 'phieu_tv', name: 'Phiếu Tiếng Việt mẹ giao', say: 'Phiếu Tiếng Việt mẹ giao', icon: 'sheet', tag: 'TV', stars: 3, phieu: true },
];
const TT = Object.fromEntries(TASK_TYPES.map(t => [t.id, t]));
const PHIEU = TASK_TYPES.filter(t => t.phieu).map(t => t.id);
const RATINGS = [
  { id: 'tot', name: 'Tốt', face: '😄', cls: 'r-tot' },
  { id: 'hoanthanh', name: 'Hoàn thành', face: '🙂', cls: 'r-ht' },
  { id: 'cancogang', name: 'Cần cố gắng', face: '💪', cls: 'r-ccg' },
];
const PLANTS = {
  cam: { name: 'Cây cam', fruit: 'quả cam', need: 5, yield: 3 },
  dau: { name: 'Luống dâu', fruit: 'quả dâu', need: 3, yield: 2 },
};
const PETS = [
  { id: 'cho', kind: 'Chó', snd: 'bark' },
  { id: 'meo', kind: 'Mèo', snd: 'meow' },
  { id: 'khunglong', kind: 'Khủng long', snd: 'roar' },
];

/* ================== Dữ liệu ================== */
function defaults() {
  return {
    v: 1, stars: 0, earned: 0,
    fruits: { cam: 0, dau: 0 }, harvested: { cam: 0, dau: 0 },
    pin: null,
    set: {
      taskStars: Object.fromEntries(TASK_TYPES.map(t => [t.id, t.stars])),
      rating: { tot: 5, hoanthanh: 3, cancogang: 1 },
      waterCost: 2, feedCost: 3, careCost: 2, movieLimit: 3,
      rewards: [
        { id: 'phim', name: '5 phút xem phim', cost: 1, icon: 'tv' },
        { id: 'xedien', name: 'Đi xe điện', cost: 3, icon: 'car' },
        { id: 'totuong', name: 'Tô tượng', cost: 5, icon: 'paint' },
        { id: 'dian', name: 'Đi ăn', cost: 10, icon: 'food' },
      ],
      sound: true, voice: true,
      petNames: { cho: 'Cún Vàng', meo: 'Mèo Cam', khunglong: 'Khủng Long Xanh' },
    },
    template: {},
    days: {},
    garden: { cam: { w: 0, fr: null, grown: false }, dau: { w: 0, fr: null, grown: false } },
    pets: { cho: { xp: 0, fed: 0, care: 0 }, meo: { xp: 0, fed: 0, care: 0 }, khunglong: { xp: 0, fed: 0, care: 0 } },
    activePet: 'cho',
    vouchers: [],
    log: [],
  };
}
function merge(base, obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return obj ?? base;
  const out = { ...base };
  for (const k of Object.keys(obj)) {
    out[k] = base && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k]) ? merge(base[k], obj[k]) : obj[k];
  }
  return out;
}
let S;
try { S = merge(defaults(), JSON.parse(localStorage.getItem(KEY) || 'null')); } catch (e) { S = defaults(); }
const save = () => localStorage.setItem(KEY, JSON.stringify(S));

function addStars(n, reason) {
  S.stars = Math.max(0, S.stars + n);
  if (n > 0) S.earned += n;
  S.log.unshift({ t: Date.now(), n, r: reason });
  S.log.length = Math.min(S.log.length, 400);
}

/* ================== Ngày tháng ================== */
const pad = n => String(n).padStart(2, '0');
const keyOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => keyOf(new Date());
const parseKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (k, n) => { const d = parseKey(k); d.setDate(d.getDate() + n); return keyOf(d); };
const WD = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const wdOf = k => parseKey(k).getDay();
const fmt = k => { const d = parseKey(k); return `${WD[d.getDay()]} ${pad(d.getDate())}/${pad(d.getMonth() + 1)}`; };
const weekStart = k => addDays(k, -((wdOf(k) + 6) % 7));

const newTask = (type, note) => ({ id: uid(), type, note: note || '', st: 'todo', grade: null, got: 0 });
function getDay(k) {
  if (S.days[k]) return S.days[k];
  const tpl = S.template[wdOf(k)];
  if (tpl && tpl.length && k >= today()) return ensureDay(k);
  return null;
}
function ensureDay(k) {
  if (!S.days[k]) {
    const tpl = S.template[wdOf(k)] || [];
    S.days[k] = { tasks: tpl.map(x => newTask(x.type, x.note)), rating: null, closed: false, awarded: 0, cel: true };
    save();
  }
  return S.days[k];
}
const taskStars = t => TT[t.type].phieu ? (t.grade ?? S.set.taskStars[t.type]) : S.set.taskStars[t.type];

/* ================== Âm thanh và giọng đọc ================== */
let AC;
function ac() {
  if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
  if (AC.state === 'suspended') AC.resume();
  return AC;
}
function tone(f, dur, type = 'sine', when = 0, vol = 0.18, f2) {
  if (!S.set.sound) return;
  try {
    const c = ac(), o = c.createOscillator(), g = c.createGain(), t = c.currentTime + when;
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
  } catch (e) { }
}
function noise(dur, when = 0, vol = 0.12) {
  if (!S.set.sound) return;
  try {
    const c = ac(), n = c.sampleRate * dur, buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    f.type = 'bandpass'; f.frequency.value = 1800; g.gain.value = vol;
    s.buffer = buf; s.connect(f).connect(g).connect(c.destination); s.start(c.currentTime + when);
  } catch (e) { }
}
const SFX = {
  pop: () => tone(520, 0.1, 'triangle', 0, 0.2, 900),
  ding: () => { tone(988, 0.15); tone(1319, 0.25, 'sine', 0.1); },
  cheer: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.22, 'triangle', i * 0.09)),
  no: () => { tone(300, 0.15, 'square', 0, 0.06); tone(220, 0.2, 'square', 0.14, 0.06); },
  water: () => { noise(0.9, 0, 0.1); tone(700, 0.08, 'sine', 0.2, 0.08, 400); tone(800, 0.08, 'sine', 0.45, 0.08, 450); },
  pick: () => tone(660, 0.12, 'triangle', 0, 0.2, 1320),
  bark: () => { tone(420, 0.09, 'sawtooth', 0, 0.12, 260); tone(460, 0.1, 'sawtooth', 0.16, 0.12, 280); },
  meow: () => tone(700, 0.45, 'triangle', 0, 0.16, 1000),
  roar: () => { tone(140, 0.5, 'sawtooth', 0, 0.12, 90); noise(0.4, 0, 0.05); },
  munch: () => [0, 0.15, 0.3].forEach(w => tone(200, 0.06, 'square', w, 0.06, 120)),
};
function say(text) {
  if (!S.set.voice || !('speechSynthesis' in window)) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'vi-VN'; u.rate = 0.95; u.pitch = 1.1;
    const v = speechSynthesis.getVoices().find(v => v.lang && v.lang.toLowerCase().startsWith('vi'));
    if (v) u.voice = v;
    speechSynthesis.speak(u);
  } catch (e) { }
}
const PRAISE = ['Giỏi lắm!', 'Tuyệt vời!', 'Bob siêu quá!', 'Con làm tốt lắm!', 'Hoan hô Bob!'];

/* ================== Hiệu ứng ================== */
const FX = $('#fx');
function confetti(n = 60, from) {
  const cols = ['#f07a0a', '#ffc531', '#2b9bd6', '#5fb84a', '#f2828a', '#ff8a1a'];
  const r = from ? from.getBoundingClientRect() : null;
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i');
    p.className = 'conf';
    const x = r ? r.left + r.width / 2 : Math.random() * innerWidth;
    const y = r ? r.top + r.height / 2 : -20;
    p.style.left = x + 'px'; p.style.top = y + 'px';
    p.style.background = pick(cols);
    p.style.setProperty('--dx', (Math.random() * 2 - 1) * (r ? 260 : 120) + 'px');
    p.style.setProperty('--dy', (r ? -120 - Math.random() * 200 : 0) + 'px');
    p.style.setProperty('--fall', innerHeight * (0.6 + Math.random() * 0.5) + 'px');
    p.style.setProperty('--rot', Math.random() * 720 + 'deg');
    p.style.animationDuration = 1.4 + Math.random() * 1.2 + 's';
    FX.appendChild(p);
    setTimeout(() => p.remove(), 2800);
  }
}
function flyTo(fromEl, html, toSel, cb) {
  const to = $(toSel);
  if (!fromEl || !to) { cb && cb(); return; }
  const a = fromEl.getBoundingClientRect(), b = to.getBoundingClientRect();
  const f = document.createElement('div');
  f.className = 'fly'; f.innerHTML = html;
  f.style.left = a.left + a.width / 2 - 24 + 'px'; f.style.top = a.top + a.height / 2 - 24 + 'px';
  FX.appendChild(f);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    f.style.transform = `translate(${b.left + b.width / 2 - a.left - a.width / 2}px, ${b.top + b.height / 2 - a.top - a.height / 2}px) scale(.6)`;
    f.style.opacity = '.4';
  }));
  setTimeout(() => { f.remove(); to.classList.remove('bump'); void to.offsetWidth; to.classList.add('bump'); cb && cb(); }, 800);
}
function toast(msg) {
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg;
  FX.appendChild(t);
  setTimeout(() => t.remove(), 2600);
}

/* ================== Hộp thoại ================== */
const MODAL = $('#modal');
let modalBtns = [];
function modal(html, buttons = [{ label: 'Đóng' }], cls = '') {
  modalBtns = buttons;
  MODAL.innerHTML = `<div class="mbox ${cls}"><div class="mbody">${html}</div>
    <div class="mbtns">${buttons.map((b, i) => `<button class="btn ${b.cls || ''}" data-act="modal-btn" data-i="${i}">${b.label}</button>`).join('')}</div></div>`;
  MODAL.hidden = false;
}
function closeModal() { MODAL.hidden = true; MODAL.innerHTML = ''; }
function needStars(n, what) {
  SFX.no();
  modal(`<div class="big-art">${ART.star()}</div><h2>Chưa đủ sao rồi!</h2>
    <p>${what} cần <b>${n}⭐</b>. Con đang có <b>${S.stars}⭐</b>.</p><p>Làm bài tối nay để được thêm sao nhé!</p>`);
  say(`Chưa đủ sao rồi. Con làm bài để được thêm sao nhé`);
}

/* ================== Khung chính ================== */
let view = 'home';
const NAV = [
  { id: 'home', label: 'Bài tối nay', icon: 'navHome' },
  { id: 'garden', label: 'Khu vườn', icon: 'navGarden' },
  { id: 'pet', label: 'Thú cưng', icon: 'navPet' },
  { id: 'shop', label: 'Đổi quà', icon: 'navShop' },
];
function renderTop() {
  const h = new Date().getHours();
  const greet = h < 11 ? 'Chào buổi sáng!' : h < 17 ? 'Chào buổi chiều!' : 'Chào buổi tối!';
  $('#top').innerHTML = `
    <div class="who"><div class="ava">${ART.bob()}</div><div><b>Bob</b><small>${greet}</small></div></div>
    <div class="pills">
      <div class="pill" id="pillStar">${ART.star()}<b>${S.stars}</b></div>
      <div class="pill" id="pillBasket">${ART.orange()}<b>${S.fruits.cam}</b>${ART.strawberry()}<b>${S.fruits.dau}</b></div>
      <button class="lock" data-act="open-me">${ART.lock()}<span>Mẹ</span></button>
    </div>`;
}
function renderNav() {
  $('#nav').innerHTML = NAV.map(n => `<button class="${view === n.id ? 'on' : ''}" data-act="go" data-v="${n.id}">${ART[n.icon]()}<span>${n.label}</span></button>`).join('');
}
function render() {
  renderTop(); renderNav();
  const m = $('#main');
  m.className = 'v-' + view;
  m.innerHTML = { home: viewHome, garden: viewGarden, pet: viewPet, shop: viewShop }[view]();
  if (view === 'home') checkCelebrate();
}

/* ================== Bài tối nay ================== */
function starsRow(n, cls = '') { return `<span class="srow ${cls}">${Array.from({ length: n }, () => ART.star()).join('')}</span>`; }

function homeMessage(d) {
  if (!d || !d.tasks.length) return 'Tối nay mẹ chưa giao bài. Con ra vườn tưới cây nhé!';
  const done = d.tasks.filter(t => t.st !== 'todo').length, n = d.tasks.length;
  if (d.closed) {
    const r = RATINGS.find(r => r.id === d.rating);
    return `Tối nay con được ${d.awarded} sao. Mẹ đánh giá: ${r ? r.name : ''}!`;
  }
  if (done === n) return 'Giỏi quá! Con xong hết rồi. Gọi mẹ vào chấm bài nhé!';
  if (done === 0) return `Tối nay con có ${n} việc. Mình bắt đầu nào!`;
  return `Con xong ${done} việc rồi, còn ${n - done} việc nữa thôi. Cố lên!`;
}
function viewHome() {
  const k = today(), d = getDay(k);
  const msg = homeMessage(d);
  let body = '';
  if (d && d.tasks.length) {
    const n = d.tasks.length, done = d.tasks.filter(t => t.st !== 'todo').length;
    const pct = Math.round(done / n * 100);
    body += `<div class="road"><div class="road-bar"><div class="road-fill" style="width:${pct}%"></div>
        <div class="road-bob" style="left:${pct}%">${ART.bob()}</div></div>
        <div class="road-end">${ART.gift()}</div><div class="road-txt">${done}/${n}</div></div>`;
    body += `<div class="tasks">${d.tasks.map(t => taskCard(t, d)).join('')}</div>`;
  } else {
    body += `<div class="empty"><button class="btn big" data-act="go" data-v="garden">${ART.navGarden()} Ra vườn tưới cây</button></div>`;
  }
  let pose = ART.bobChao;
  if (d && d.tasks.length) {
    const allDone = d.tasks.every(t => t.st !== 'todo');
    pose = d.closed ? ART.bobSao : allDone ? ART.bobLike : ART.bobDoc;
  }
  return `<div class="hello">
      <div class="bob-big">${pose()}</div>
      <div class="bubble"><span>${esc(msg)}</span><button class="spk" data-act="say" data-t="${esc(msg)}">${ART.speaker()}</button></div>
      <div class="date-tag">${fmt(k)}</div>
    </div>${weekBoard()}${body}`;
}

/* Bảng đánh giá trong tuần, Thứ Hai đến Chủ nhật */
function weekBoard() {
  const t = today(), ws = weekStart(t);
  const sum = { tot: 0, hoanthanh: 0, cancogang: 0 };
  let stars = 0;
  const cells = Array.from({ length: 7 }, (_, i) => {
    const k = addDays(ws, i), d = S.days[k], dt = parseKey(k);
    const lbl = i < 6 ? 'T' + (i + 2) : 'CN';
    let cls, face, name, sub = '';
    if (d && d.closed) {
      const r = RATINGS.find(x => x.id === d.rating);
      sum[d.rating]++; stars += d.awarded;
      cls = r.cls; face = r.face; name = r.name; sub = `+${d.awarded}⭐`;
    } else if (d && d.tasks.length) {
      const done = d.tasks.filter(x => x.st !== 'todo').length;
      if (k === t) { cls = 'w-now'; face = '📚'; name = 'Đang học'; sub = `${done}/${d.tasks.length} việc`; }
      else if (k < t) { cls = 'w-wait'; face = '⏳'; name = 'Chờ mẹ chấm'; }
      else { cls = 'w-future'; face = '📅'; name = `${d.tasks.length} việc`; }
    } else if (k < t) { cls = 'w-off'; face = '🌙'; name = 'Nghỉ'; }
    else { cls = 'w-future'; face = '·'; name = ''; }
    return `<button class="wday ${cls} ${k === t ? 'is-today' : ''}" data-act="week-day" data-k="${k}">
      <span class="wlbl">${lbl} <small>${dt.getDate()}/${dt.getMonth() + 1}</small></span>
      <span class="wface">${face}</span><b>${name}</b>${sub ? `<small class="wsub">${sub}</small>` : ''}</button>`;
  }).join('');
  const speak = `Tuần này con được ${sum.tot} buổi Tốt, ${sum.hoanthanh} buổi Hoàn thành, ${sum.cancogang} buổi Cần cố gắng. Tổng cộng ${stars} sao.`;
  return `<div class="week">
    <div class="week-head"><h3>Tuần này của Bob</h3>
      <div class="week-sum"><span class="ws r-tot">😄 ${sum.tot} Tốt</span><span class="ws r-ht">🙂 ${sum.hoanthanh} Hoàn thành</span><span class="ws r-ccg">💪 ${sum.cancogang} Cần cố gắng</span><span class="ws star">${stars}⭐</span></div>
      <button class="spk mini2" data-act="say" data-t="${esc(speak)}">${ART.speaker()}</button></div>
    <div class="wgrid">${cells}</div></div>`;
}
function weekDay(k) {
  const d = S.days[k], title = fmt(k);
  if (!d || !d.tasks.length) {
    const txt = k < today() ? 'Hôm đó con được nghỉ.' : k === today() ? 'Tối nay mẹ chưa giao bài.' : 'Ngày này chưa tới.';
    say(`${title}. ${txt}`);
    return modal(`<h2>${title}</h2><p>${txt}</p>`);
  }
  const r = d.closed ? RATINGS.find(x => x.id === d.rating) : null;
  const rows = d.tasks.map(t => {
    const T = TT[t.type];
    const right = d.closed ? (t.st === 'ok' ? `+${t.got}⭐` : 'Chưa làm') : (t.st !== 'todo' ? '✓ Xong' : 'Chưa xong');
    return `<div class="wd-row"><div class="mi">${ART[T.icon]()}</div><span>${T.name}</span><b>${right}</b></div>`;
  }).join('');
  const head = r ? `<p class="wd-rate ${r.cls}">${r.face} Mẹ đánh giá: <b>${r.name}</b> · +${d.awarded}⭐</p>` : `<p>${k < today() ? 'Mẹ chưa chấm buổi này.' : 'Đang học, chưa chấm.'}</p>`;
  say(r ? `${title}. Mẹ đánh giá ${r.name}. Con được ${d.awarded} sao.` : title);
  modal(`<h2>${title}</h2>${head}<div class="wd-list">${rows}</div>`);
}
function taskCard(t, d) {
  const T = TT[t.type], n = taskStars(t);
  let foot;
  if (d.closed) {
    foot = t.st === 'ok' ? `<div class="stamp">+${t.got}⭐</div>` : `<div class="stamp miss">Chưa làm</div>`;
  } else if (t.st === 'todo') {
    foot = `<button class="btn done-btn" data-act="task-done" data-id="${t.id}">Con xong rồi!</button>`;
  } else {
    foot = `<button class="btn wait-btn" data-act="task-undo" data-id="${t.id}">✓ Chờ mẹ xem</button>`;
  }
  return `<div class="task st-${t.st}" id="t-${t.id}">
    <button class="spk mini" data-act="say" data-t="${esc(T.say + (t.note ? '. ' + t.note : ''))}">${ART.speaker()}</button>
    <div class="ticon">${ART[T.icon]()}${T.tag ? `<span class="tag tag-${T.tag === 'Toán' ? 'toan' : T.tag.toLowerCase()}">${T.tag}</span>` : ''}</div>
    <div class="tname">${T.name}</div>
    ${t.note ? `<div class="tnote">${esc(t.note)}</div>` : ''}
    <div class="tstars">${T.phieu && !d.closed ? '<small>tối đa</small>' : ''}${starsRow(d.closed && t.st === 'ok' ? t.got : (T.phieu ? S.set.taskStars[t.type] : n))}</div>
    ${foot}
  </div>`;
}
function checkCelebrate() {
  const d = S.days[today()];
  if (d && d.closed && !d.cel) {
    d.cel = true; save();
    const r = RATINGS.find(r => r.id === d.rating);
    setTimeout(() => {
      SFX.cheer(); confetti(120);
      modal(`<div class="big-art bounce">${ART.bobNhay()}</div><h2>Hoan hô Bob!</h2>
        <p class="huge">+${d.awarded}⭐</p><p>Mẹ đánh giá buổi học: <b>${r ? r.face + ' ' + r.name : ''}</b></p>
        <p>Con ra vườn tưới cây hoặc chăm thú cưng nhé!</p>`,
        [{ label: 'Ra vườn', fn: () => go('garden') }, { label: 'Thú cưng', cls: 'blue', fn: () => go('pet') }]);
      say(`Hoan hô Bob! Tối nay con được ${d.awarded} sao`);
    }, 300);
  }
}
function go(v) { view = v; render(); $('#main').scrollTop = 0; }

/* ================== Khu vườn ================== */
function plantStage(k) {
  const g = S.garden[k], P = PLANTS[k];
  if (g.fr && g.fr.some(Boolean)) return 4;
  let st = Math.min(3, Math.floor(g.w * 4 / P.need));
  if (g.grown) st = Math.max(2, st);
  return st;
}
function viewGarden() {
  const plot = k => {
    const P = PLANTS[k], g = S.garden[k], st = plantStage(k), ripe = st === 4;
    const drops = Array.from({ length: P.need }, (_, i) => `<i class="drop-dot ${i < g.w || ripe ? 'on' : ''}"></i>`).join('');
    return `<div class="plot" id="plot-${k}">
      <div class="plot-name">${P.name}</div>
      <div class="plant ${ripe ? 'ripe' : ''}">${plantSVG(k, st, g.fr)}</div>
      <div class="drops">${drops}</div>
      ${ripe ? `<div class="hint-ripe">Chạm vào quả để hái!</div>`
        : `<button class="btn blue" data-act="water" data-k="${k}">💧 Tưới nước · ${S.set.waterCost}⭐</button>`}
    </div>`;
  };
  return `<div class="scene">
      <div class="sun">${ART.sun()}</div><div class="cloud c1">${ART.cloud()}</div><div class="cloud c2">${ART.cloud()}</div>
      <div class="plots">${plot('cam')}${plot('dau')}</div>
    </div>
    <p class="note">Cây cam tưới ${PLANTS.cam.need} lần ra ${PLANTS.cam.yield} quả. Dâu tưới ${PLANTS.dau.need} lần ra ${PLANTS.dau.yield} quả. Quả hái được dùng để <b>đổi quà</b>.</p>`;
}
let busy = false;
function water(k, btn) {
  if (busy) return;
  const P = PLANTS[k], g = S.garden[k], cost = S.set.waterCost;
  if (S.stars < cost) return needStars(cost, 'Tưới cây');
  busy = true;
  addStars(-cost, 'Tưới ' + P.name.toLowerCase());
  g.w = Math.min(P.need, g.w + 1);
  const ripe = g.w >= P.need;
  if (ripe) { g.fr = Array(P.yield).fill(true); g.w = P.need; }
  save(); renderTop();
  const plot = $('#plot-' + k);
  btn.disabled = true;
  const can = document.createElement('div');
  can.className = 'can-anim'; can.innerHTML = ART.can();
  plot.appendChild(can);
  for (let i = 0; i < 10; i++) {
    const dp = document.createElement('i');
    dp.className = 'drop'; dp.style.left = 38 + Math.random() * 26 + '%';
    dp.style.animationDelay = 0.35 + Math.random() * 0.6 + 's';
    plot.appendChild(dp);
  }
  SFX.water();
  setTimeout(() => {
    busy = false;
    render();
    const pl = $('#plot-' + k + ' .plant');
    if (pl) pl.classList.add('grow');
    if (ripe) { SFX.cheer(); confetti(50, pl); say(`Ồ! ${P.name} ra quả rồi. Con chạm vào quả để hái nhé`); }
    else SFX.ding();
  }, 1500);
}
function harvest(k, i, el) {
  const g = S.garden[k], P = PLANTS[k];
  if (!g.fr || !g.fr[i]) return;
  g.fr[i] = false;
  S.fruits[k]++; S.harvested[k]++;
  const last = !g.fr.some(Boolean);
  if (last) { g.w = 0; g.fr = null; g.grown = true; }
  save();
  SFX.pick();
  el.style.visibility = 'hidden';
  flyTo(el, k === 'cam' ? ART.orange() : ART.strawberry(), '#pillBasket', () => {
    renderTop();
    if (last) { render(); say(`Con hái được ${P.yield} ${P.fruit}. Giỏi quá!`); }
  });
}

/* ================== Thú cưng ================== */
function petStats(id) {
  const p = S.pets[id], now = Date.now();
  const hunger = p.fed ? clamp(100 - (now - p.fed) / 36e5 * 2.5) : 35;
  const happy = p.care ? clamp(100 - (now - p.care) / 36e5 * 2.5) : 35;
  const level = 1 + Math.floor(p.xp / 10);
  return { hunger, happy, level, sad: hunger < 25 || happy < 25, next: 10 - (p.xp % 10) };
}
function viewPet() {
  const id = S.activePet, P = PETS.find(p => p.id === id), st = petStats(id), name = S.set.petNames[id];
  const sc = 0.78 + Math.min(st.level, 10) * 0.035;
  const bar = (v, c, lbl) => `<div class="bar"><span>${lbl}</span><div><i style="width:${v}%;background:${c}"></i></div></div>`;
  return `<div class="petpick">${PETS.map(p => `<button class="${p.id === id ? 'on' : ''}" data-act="pet-pick" data-id="${p.id}">${petSVG(p.id, false)}<span>${esc(S.set.petNames[p.id])}</span></button>`).join('')}</div>
    <div class="room">
      <div class="petwrap" id="petwrap" data-act="pet-tap" style="--sc:${sc}"><div class="pet ${st.sad ? 'sad' : ''}">${petSVG(id, st.sad)}</div></div>
      <div class="petinfo">
        <h2>${esc(name)}</h2>
        <div class="lv">Cấp ${st.level} <small>· còn ${st.next} lần chăm nữa lên cấp</small></div>
        ${bar(st.hunger, '#ff8a1a', 'No bụng')}${bar(st.happy, '#2b9bd6', 'Vui vẻ')}
        <p class="mood">${st.sad ? `${esc(name)} đang buồn, nhớ Bob quá!` : `${esc(name)} đang rất vui!`}</p>
      </div>
    </div>
    <div class="petacts">
      <button class="btn" data-act="pet-do" data-a="feed">${ART.bowl()} Cho ăn · ${S.set.feedCost}⭐</button>
      <button class="btn blue" data-act="pet-do" data-a="bath">${ART.bubble()} Tắm · ${S.set.careCost}⭐</button>
      <button class="btn green" data-act="pet-do" data-a="play">${ART.ball()} Chơi bóng · ${S.set.careCost}⭐</button>
    </div>`;
}
function petDo(a) {
  if (busy) return;
  const id = S.activePet, p = S.pets[id], st = petStats(id), name = S.set.petNames[id];
  const feed = a === 'feed', cost = feed ? S.set.feedCost : S.set.careCost;
  if (feed && st.hunger > 85) { SFX.no(); toast(`${name} no rồi! Lát nữa cho ăn tiếp nhé`); say(`${name} no rồi`); return; }
  if (!feed && st.happy > 85) { SFX.no(); toast(`${name} đang vui lắm rồi! Lát nữa chơi tiếp nhé`); say(`${name} đang vui lắm rồi`); return; }
  if (S.stars < cost) return needStars(cost, feed ? 'Cho ăn' : a === 'bath' ? 'Tắm' : 'Chơi bóng');
  busy = true;
  const lv0 = st.level;
  addStars(-cost, (feed ? 'Cho ăn ' : a === 'bath' ? 'Tắm cho ' : 'Chơi với ') + name);
  if (feed) { p.fed = Date.now(); p.xp += 3; } else { p.care = Date.now(); p.xp += 2; }
  save(); renderTop();
  const wrap = $('#petwrap'), pet = $('.pet', wrap);
  pet.innerHTML = petSVG(id, false); pet.classList.remove('sad');
  const prop = document.createElement('div');
  if (feed) { prop.className = 'prop bowl-in'; prop.innerHTML = ART.bowl(); pet.classList.add('munch'); SFX.munch(); }
  else if (a === 'bath') {
    pet.classList.add('shake'); noise(0.8, 0, 0.06);
    for (let i = 0; i < 9; i++) { const b = document.createElement('div'); b.className = 'bub'; b.innerHTML = ART.bubble(); b.style.left = 15 + Math.random() * 70 + '%'; b.style.animationDelay = Math.random() * 0.8 + 's'; wrap.appendChild(b); }
  } else { prop.className = 'prop ball-in'; prop.innerHTML = ART.ball(); pet.classList.add('jump'); SFX.pop(); }
  wrap.appendChild(prop);
  setTimeout(() => SFX[PETS.find(x => x.id === id).snd](), 600);
  setTimeout(() => {
    busy = false; render();
    const lv1 = petStats(id).level;
    if (lv1 > lv0) { SFX.cheer(); confetti(80, $('#petwrap')); toast(`${name} lên cấp ${lv1}!`); say(`${name} lên cấp ${lv1} rồi!`); }
    else say(pick([`${name} thích lắm!`, `Cảm ơn Bob!`, `${name} vui quá!`]));
  }, 1700);
}

/* ================== Đổi quà ================== */
const fruitTotal = () => S.fruits.cam + S.fruits.dau;
function movieToday() { return S.vouchers.filter(v => v.rid === 'phim' && v.day === today() && v.st !== 'huy').length; }
function viewShop() {
  const total = fruitTotal();
  const cards = S.set.rewards.map((r, i) => {
    const lim = r.id === 'phim' && movieToday() >= S.set.movieLimit;
    const can = total >= r.cost && !lim;
    return `<div class="reward ${can ? '' : 'off'}">
      <div class="rart">${(ART[r.icon] || ART.gift)()}</div>
      <div class="rname">${esc(r.name)}</div>
      <div class="rcost">${r.cost} quả</div>
      <button class="btn ${can ? '' : 'grey'}" data-act="redeem" data-i="${i}">${lim ? 'Hết lượt tối nay' : 'Đổi'}</button>
    </div>`;
  }).join('');
  const mine = S.vouchers.filter(v => v.st === 'cho' || v.day === today()).slice(0, 8);
  return `<div class="shop-head">Giỏ của con: ${ART.orange()} <b>${S.fruits.cam}</b> ${ART.strawberry()} <b>${S.fruits.dau}</b> = <b>${total} quả</b></div>
    <div class="rewards">${cards}</div>
    ${mine.length ? `<h3 class="sec">Vé thưởng của con</h3><div class="tickets">${mine.map(v => `<div class="ticket t-${v.st}"><b>${esc(v.name)}</b><span>${v.st === 'cho' ? 'Chờ mẹ duyệt' : v.st === 'ok' ? 'Mẹ đã duyệt ✓' : 'Mẹ chưa đồng ý'}</span></div>`).join('')}</div>` : ''}`;
}
function redeem(i, btn) {
  const r = S.set.rewards[i];
  if (!r) return;
  if (r.id === 'phim' && movieToday() >= S.set.movieLimit) { SFX.no(); toast(`Tối nay con xem phim đủ ${S.set.movieLimit} lần rồi`); return; }
  if (fruitTotal() < r.cost) {
    SFX.no();
    modal(`<div class="big-art">${ART.navGarden()}</div><h2>Chưa đủ quả!</h2><p>${esc(r.name)} cần <b>${r.cost} quả</b>, con có <b>${fruitTotal()} quả</b>.</p><p>Ra vườn tưới cây thêm nhé!</p>`,
      [{ label: 'Ra vườn', fn: () => go('garden') }, { label: 'Đóng', cls: 'grey' }]);
    say(`Chưa đủ quả. Con ra vườn tưới cây thêm nhé`);
    return;
  }
  say(`Con muốn đổi ${r.name} bằng ${r.cost} quả phải không?`);
  modal(`<div class="big-art">${(ART[r.icon] || ART.gift)()}</div><h2>${esc(r.name)}</h2><p>Con đổi <b>${r.cost} quả</b> nhé?</p>`,
    [{ label: 'Đổi luôn!', fn: () => doRedeem(r) }, { label: 'Thôi', cls: 'grey' }]);
}
function doRedeem(r) {
  const spent = { cam: 0, dau: 0 };
  for (let n = 0; n < r.cost; n++) { const k = S.fruits.dau >= S.fruits.cam ? 'dau' : 'cam'; S.fruits[k]--; spent[k]++; }
  S.vouchers.unshift({ id: uid(), rid: r.id, name: r.name, cost: r.cost, spent, t: Date.now(), day: today(), st: 'cho' });
  save(); render(); SFX.cheer(); confetti(70);
  modal(`<div class="vticket"><div class="vt-top">VÉ THƯỞNG</div><div class="big-art">${(ART[r.icon] || ART.gift)()}</div><h2>${esc(r.name)}</h2><p>Con đưa vé này cho mẹ duyệt nhé!</p></div>`, [{ label: 'Hay quá!' }]);
  say(`Con đã đổi ${r.name}. Đưa cho mẹ duyệt nhé`);
}

/* ================== Góc của mẹ ================== */
const ME = $('#me');
let meTab = 'tonight', meDate = today();
function openMe() {
  if (!S.pin) return pinPad('Mẹ đặt mã PIN 4 số', pin1 => pinPad('Nhập lại mã PIN', pin2 => {
    if (pin1 !== pin2) { toast('Hai lần nhập không khớp'); return openMe(); }
    S.pin = pin1; save(); showMe();
  }));
  pinPad('Nhập mã PIN của mẹ', p => { if (p === S.pin) showMe(); else { SFX.no(); toast('Sai mã rồi'); } }, true);
}
function pinPad(title, cb, canForget) {
  let v = '';
  const draw = () => {
    MODAL.innerHTML = `<div class="mbox pin"><h2>${title}</h2>
      <div class="pindots">${[0, 1, 2, 3].map(i => `<i class="${i < v.length ? 'on' : ''}"></i>`).join('')}</div>
      <div class="pinpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'x', 0, '⌫'].map(k => `<button data-k="${k}">${k === 'x' ? 'Đóng' : k}</button>`).join('')}</div>
      ${canForget ? `<button class="linkbtn" data-k="forget">Quên mã?</button>` : ''}</div>`;
    MODAL.hidden = false;
    $$('.pinpad button, .linkbtn', MODAL).forEach(b => b.onclick = () => {
      const k = b.dataset.k;
      if (k === 'x') return closeModal();
      if (k === 'forget') return forgotPin();
      if (k === '⌫') v = v.slice(0, -1); else if (v.length < 4) v += k;
      SFX.pop(); draw();
      if (v.length === 4) setTimeout(() => { closeModal(); cb(v); }, 150);
    });
  };
  draw();
}
function forgotPin() {
  const a = 12 + Math.floor(Math.random() * 8), b = 6 + Math.floor(Math.random() * 4);
  modal(`<h2>Câu hỏi cho người lớn</h2><p>${a} × ${b} = ?</p><input id="fp" class="inp" type="number" inputmode="numeric">`,
    [{ label: 'Đặt lại mã', fn: () => { if (Number($('#fp').value) === a * b) { S.pin = null; save(); setTimeout(openMe, 50); } else toast('Chưa đúng'); } }, { label: 'Đóng', cls: 'grey' }]);
}
function showMe() { meDate = today(); ME.hidden = false; renderMe(); }
function closeMe() { ME.hidden = true; ME.innerHTML = ''; render(); }
const ME_TABS = [['tonight', 'Chấm bài'], ['assign', 'Giao bài'], ['stats', 'Thống kê'], ['vouchers', 'Vé thưởng'], ['settings', 'Cài đặt']];
function renderMe() {
  const pend = S.vouchers.filter(v => v.st === 'cho').length;
  ME.innerHTML = `<div class="me-top"><h1>Góc của mẹ</h1>
      <div class="me-tabs">${ME_TABS.map(([id, l]) => `<button class="${meTab === id ? 'on' : ''}" data-act="me-tab" data-t="${id}">${l}${id === 'vouchers' && pend ? ` <em>${pend}</em>` : ''}</button>`).join('')}</div>
      <button class="btn grey" data-act="close-me">Về màn hình của Bob</button></div>
    <div class="me-body">${{ tonight: meTonight, assign: meAssign, stats: meStats, vouchers: meVouchers, settings: meSettings }[meTab]()}</div>`;
}
function dateNav() {
  return `<div class="datenav"><button data-act="me-date" data-d="-1">‹</button><b>${fmt(meDate)}${meDate === today() ? ' (hôm nay)' : ''}</b><button data-act="me-date" data-d="1">›</button>
    ${meDate !== today() ? `<button class="linkbtn" data-act="me-date" data-d="0">Về hôm nay</button>` : ''}</div>`;
}
function liveTotal(d) {
  let s = 0;
  d.tasks.forEach(t => { if (t.st !== 'todo') s += taskStars(t); });
  if (d.rating) s += S.set.rating[d.rating];
  return s;
}
function meTonight() {
  const d = getDay(meDate);
  if (!d || !d.tasks.length) return dateNav() + `<div class="card"><p>Chưa giao bài cho ngày này.</p><button class="btn" data-act="me-tab" data-t="assign">Giao bài</button></div>`;
  const rows = d.tasks.map(t => {
    const T = TT[t.type], max = S.set.taskStars[t.type];
    const grade = T.phieu && t.st !== 'todo'
      ? `<div class="grade">${Array.from({ length: max }, (_, i) => `<button class="${i < taskStars(t) ? 'on' : ''}" data-act="grade" data-id="${t.id}" data-g="${i + 1}" ${d.closed ? 'disabled' : ''}>${ART.star()}</button>`).join('')}</div>`
      : `<div class="grade fixed">${t.st !== 'todo' ? `+${taskStars(t)}⭐` : ''}</div>`;
    return `<div class="mrow ${t.st !== 'todo' ? 'is-done' : ''}">
      <div class="mi">${ART[T.icon]()}</div>
      <div class="mn"><b>${T.name}</b>${t.note ? `<small>${esc(t.note)}</small>` : ''}</div>
      <button class="tog ${t.st !== 'todo' ? 'on' : ''}" data-act="me-toggle" data-id="${t.id}" ${d.closed ? 'disabled' : ''}>${t.st !== 'todo' ? '✓ Đã xong' : 'Chưa xong'}</button>
      ${grade}</div>`;
  }).join('');
  const rate = RATINGS.map(r => `<button class="rate ${r.cls} ${d.rating === r.id ? 'on' : ''}" data-act="rate" data-r="${r.id}" ${d.closed ? 'disabled' : ''}>
      <span class="face">${r.face}</span><b>${r.name}</b><small>+${S.set.rating[r.id]}⭐</small></button>`).join('');
  return dateNav() + `<div class="card"><h3>Bài của Bob</h3><p class="muted">Bob bấm "Con xong rồi" thì việc tự chuyển sang Đã xong. Mẹ có thể bấm để sửa. Phiếu mẹ giao: chọn số sao.</p>${rows}</div>
    <div class="card"><h3>Đánh giá buổi học</h3><div class="rates">${rate}</div></div>
    <div class="card closebar">${d.closed
      ? `<div><b>Đã chốt buổi học: +${d.awarded}⭐</b><small>Muốn sửa thì mở lại, sao sẽ được trừ ra rồi tính lại.</small></div><button class="btn grey" data-act="reopen">Mở lại để sửa</button>`
      : `<div><b>Tổng sao tối nay: ${liveTotal(d)}⭐</b><small>Bấm chốt thì Bob nhận sao và thấy màn hình chúc mừng.</small></div><button class="btn big" data-act="close-day">Chốt buổi học, trao ${liveTotal(d)}⭐</button>`}</div>`;
}
function closeDay() {
  const d = S.days[meDate];
  if (!d) return;
  if (!d.rating) { SFX.no(); toast('Mẹ chọn đánh giá buổi học trước nhé'); return; }
  let total = 0;
  d.tasks.forEach(t => { if (t.st !== 'todo') { t.got = taskStars(t); t.st = 'ok'; total += t.got; } else t.got = 0; });
  total += S.set.rating[d.rating];
  d.awarded = total; d.closed = true; d.cel = meDate !== today();
  addStars(total, 'Buổi học ' + fmt(meDate));
  save(); SFX.ding(); toast(`Đã trao ${total}⭐ cho Bob`); renderMe();
}
function reopenDay() {
  const d = S.days[meDate];
  if (!d || !d.closed) return;
  S.stars = Math.max(0, S.stars - d.awarded); S.earned -= d.awarded;
  S.log.unshift({ t: Date.now(), n: -d.awarded, r: 'Mở lại buổi ' + fmt(meDate) });
  d.closed = false; d.awarded = 0;
  d.tasks.forEach(t => { if (t.st === 'ok') t.st = 'done'; t.got = 0; });
  save(); renderMe();
}
function meAssign() {
  const d = S.days[meDate] || getDay(meDate), wd = wdOf(meDate), tpl = S.template[wd] || [];
  const locked = d && d.closed;
  const chips = TASK_TYPES.map(t => `<button class="chip" data-act="add-task" data-type="${t.id}" ${locked ? 'disabled' : ''}>${ART[t.icon]()}<span>${t.name}</span><small>${S.set.taskStars[t.id]}⭐</small></button>`).join('');
  const list = d && d.tasks.length ? d.tasks.map(t => `<div class="arow">
      <div class="mi">${ART[TT[t.type].icon]()}</div><b>${TT[t.type].name}</b>
      <input class="inp" placeholder="Ghi chú (vd: Week 19.2, trang 34)" value="${esc(t.note)}" data-act-input="note" data-id="${t.id}" ${locked ? 'disabled' : ''}>
      <button class="x" data-act="del-task" data-id="${t.id}" ${locked ? 'disabled' : ''}>✕</button></div>`).join('')
    : `<p class="muted">Chưa có bài nào. Bấm vào các ô ở trên để thêm.</p>`;
  const tplRows = [1, 2, 3, 4, 5, 6, 0].map(w => `<div class="tplrow ${w === wd ? 'cur' : ''}"><b>${WD[w]}</b><span>${(S.template[w] || []).map(x => TT[x.type].name).join(', ') || '<i>trống</i>'}</span></div>`).join('');
  return dateNav() + `<div class="card"><h3>Thêm bài</h3>${locked ? '<p class="warn">Buổi này đã chốt. Mở lại ở mục Chấm bài để sửa.</p>' : ''}<div class="chips">${chips}</div></div>
    <div class="card"><h3>Bài đã giao (${d ? d.tasks.length : 0})</h3>${list}</div>
    <div class="card"><h3>Mẫu bài theo thứ</h3>
      <p class="muted">Lưu bài của ngày này làm mẫu thì mọi ${WD[wd]} sau sẽ tự có sẵn bài, mẹ không phải giao lại.</p>
      <div class="rowbtns"><button class="btn" data-act="tpl-save" ${d && d.tasks.length ? '' : 'disabled'}>Lưu làm mẫu ${WD[wd]}</button>
      <button class="btn blue" data-act="tpl-use" ${tpl.length && !locked ? '' : 'disabled'}>Dùng mẫu ${WD[wd]} cho ngày này</button>
      <button class="btn grey" data-act="tpl-clear" ${tpl.length ? '' : 'disabled'}>Xoá mẫu ${WD[wd]}</button></div>
      <div class="tpl">${tplRows}</div></div>`;
}
function statRange(a, b) {
  const r = { phieu: Object.fromEntries(PHIEU.map(p => [p, 0])), g: 0, gn: 0, rating: { tot: 0, hoanthanh: 0, cancogang: 0 }, done: 0, all: 0, stars: 0, nights: 0 };
  for (const [k, d] of Object.entries(S.days)) {
    if (k < a || k > b || !d.tasks.length) continue;
    r.nights++;
    d.tasks.forEach(t => {
      r.all++;
      if (t.st === 'todo') return;
      r.done++;
      if (TT[t.type].phieu) { r.phieu[t.type]++; if (d.closed) { r.g += t.got / S.set.taskStars[t.type]; r.gn++; } }
    });
    if (d.closed) { if (d.rating) r.rating[d.rating]++; r.stars += d.awarded; }
  }
  return r;
}
function streak() {
  let k = today(), n = 0;
  if (!(S.days[k] && S.days[k].closed)) k = addDays(k, -1);
  for (let i = 0; i < 400; i++, k = addDays(k, -1)) {
    const d = S.days[k];
    if (!d || !d.tasks.length) continue;
    if (d.closed) n++; else break;
  }
  return n;
}
function meStats() {
  const t = today(), ws = weekStart(t), ms = t.slice(0, 8) + '01';
  const box = (title, r) => {
    const np = PHIEU.reduce((s, p) => s + r.phieu[p], 0);
    return `<div class="sbox"><h4>${title}</h4>
      <div class="sbig">${np}<small> phiếu</small></div>
      <div class="sline">Toán <b>${r.phieu.phieu_toan}</b> · Tiếng Anh <b>${r.phieu.phieu_ta}</b> · Tiếng Việt <b>${r.phieu.phieu_tv}</b></div>
      <div class="sline">Điểm phiếu TB: <b>${r.gn ? Math.round(r.g / r.gn * 100) + '%' : '–'}</b></div>
      <div class="sline">Việc xong: <b>${r.done}/${r.all}</b> · ${r.nights} buổi</div>
      <div class="sline">😄 ${r.rating.tot} · 🙂 ${r.rating.hoanthanh} · 💪 ${r.rating.cancogang}</div>
      <div class="sline">Sao nhận: <b>${r.stars}⭐</b></div></div>`;
  };
  const weeks = [];
  for (let i = 7; i >= 0; i--) { const a = addDays(ws, -7 * i); weeks.push({ a, r: statRange(a, addDays(a, 6)) }); }
  const mx = Math.max(1, ...weeks.map(w => PHIEU.reduce((s, p) => s + w.r.phieu[p], 0)));
  const colors = { phieu_toan: '#2b9bd6', phieu_ta: '#5fb84a', phieu_tv: '#9b6bd1' };
  const chart = `<div class="chart">${weeks.map(w => `<div class="col"><div class="stack">${PHIEU.map(p => w.r.phieu[p] ? `<i style="height:${w.r.phieu[p] / mx * 100}%;background:${colors[p]}" title="${w.r.phieu[p]}"></i>` : '').join('')}</div>
      <b>${PHIEU.reduce((s, p) => s + w.r.phieu[p], 0)}</b><small>${parseKey(w.a).getDate()}/${parseKey(w.a).getMonth() + 1}</small></div>`).join('')}</div>
    <div class="legend"><span><i style="background:${colors.phieu_toan}"></i>Phiếu Toán</span><span><i style="background:${colors.phieu_ta}"></i>Phiếu Tiếng Anh</span><span><i style="background:${colors.phieu_tv}"></i>Phiếu Tiếng Việt</span></div>`;
  const hist = Object.keys(S.days).sort().reverse().filter(k => S.days[k].tasks.length).slice(0, 21).map(k => {
    const d = S.days[k], r = RATINGS.find(x => x.id === d.rating);
    return `<tr><td>${fmt(k)}</td><td>${d.tasks.filter(t => t.st !== 'todo').length}/${d.tasks.length}</td>
      <td>${d.tasks.filter(t => TT[t.type].phieu && t.st !== 'todo').map(t => `${TT[t.type].tag} ${d.closed ? t.got + '⭐' : ''}`).join(', ') || '–'}</td>
      <td>${r ? r.face + ' ' + r.name : '<i>chưa chốt</i>'}</td><td>${d.closed ? '+' + d.awarded + '⭐' : ''}</td></tr>`;
  }).join('');
  const log = S.log.slice(0, 25).map(l => `<tr><td>${new Date(l.t).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</td><td class="${l.n >= 0 ? 'pos' : 'neg'}">${l.n >= 0 ? '+' : ''}${l.n}⭐</td><td>${esc(l.r)}</td></tr>`).join('');
  return `<div class="sboxes">${box('Tuần này', statRange(ws, t))}${box('Tháng này', statRange(ms, t))}${box('Từ trước đến nay', statRange('0000', '9999'))}
      <div class="sbox"><h4>Thành tích</h4><div class="sbig">${streak()}<small> buổi liền</small></div>
      <div class="sline">Tổng sao đã nhận: <b>${S.earned}⭐</b></div><div class="sline">Đang có: <b>${S.stars}⭐</b></div>
      <div class="sline">Đã hái: 🍊 <b>${S.harvested.cam}</b> · 🍓 <b>${S.harvested.dau}</b></div>
      <div class="sline">Vé thưởng đã duyệt: <b>${S.vouchers.filter(v => v.st === 'ok').length}</b></div></div></div>
    <div class="card"><h3>Số phiếu mẹ giao Bob làm, 8 tuần gần nhất</h3>${chart}</div>
    <div class="card"><h3>Các buổi gần đây</h3><table class="tbl"><tr><th>Ngày</th><th>Việc xong</th><th>Phiếu</th><th>Đánh giá</th><th>Sao</th></tr>${hist || '<tr><td colspan="5">Chưa có buổi nào</td></tr>'}</table></div>
    <div class="card"><h3>Nhật ký sao</h3><table class="tbl">${log || '<tr><td>Chưa có</td></tr>'}</table></div>`;
}
function meVouchers() {
  const pend = S.vouchers.filter(v => v.st === 'cho');
  const old = S.vouchers.filter(v => v.st !== 'cho').slice(0, 40);
  const when = v => new Date(v.t).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  return `<div class="card"><h3>Chờ mẹ duyệt (${pend.length})</h3>${pend.length ? pend.map(v => `<div class="vrow"><b>${esc(v.name)}</b><span>${v.cost} quả · ${when(v)}</span>
      <button class="btn green" data-act="v-ok" data-id="${v.id}">Duyệt</button><button class="btn grey" data-act="v-no" data-id="${v.id}">Không đồng ý (trả quả)</button></div>`).join('') : '<p class="muted">Không có vé nào đang chờ.</p>'}</div>
    <div class="card"><h3>Đã xử lý</h3><table class="tbl">${old.map(v => `<tr><td>${when(v)}</td><td>${esc(v.name)}</td><td>${v.cost} quả</td><td>${v.st === 'ok' ? '✓ Đã duyệt' : '✕ Trả lại quả'}</td></tr>`).join('') || '<tr><td>Chưa có</td></tr>'}</table></div>`;
}
function meSettings() {
  const num = (path, v, min = 0) => `<input class="inp num" type="number" inputmode="numeric" min="${min}" value="${v}" data-set="${path}">`;
  return `<div class="card"><h3>Sao cho mỗi việc</h3><div class="grid2">${TASK_TYPES.map(t => `<label>${t.name}${TT[t.id].phieu ? ' <small>(tối đa)</small>' : ''}${num('set.taskStars.' + t.id, S.set.taskStars[t.id], 1)}</label>`).join('')}</div></div>
    <div class="card"><h3>Sao đánh giá buổi học</h3><div class="grid2">${RATINGS.map(r => `<label>${r.face} ${r.name}${num('set.rating.' + r.id, S.set.rating[r.id])}</label>`).join('')}</div></div>
    <div class="card"><h3>Giá trong vườn và thú cưng</h3><div class="grid2">
      <label>Tưới cây (sao)${num('set.waterCost', S.set.waterCost, 1)}</label><label>Cho thú ăn (sao)${num('set.feedCost', S.set.feedCost, 1)}</label>
      <label>Tắm, chơi bóng (sao)${num('set.careCost', S.set.careCost, 1)}</label><label>Xem phim tối đa mỗi tối (lần)${num('set.movieLimit', S.set.movieLimit, 1)}</label></div></div>
    <div class="card"><h3>Phần thưởng đổi bằng quả</h3>${S.set.rewards.map((r, i) => `<div class="arow"><div class="mi">${(ART[r.icon] || ART.gift)()}</div>
      <input class="inp" value="${esc(r.name)}" data-set="set.rewards.${i}.name" data-str="1">${num('set.rewards.' + i + '.cost', r.cost, 1)}<span>quả</span>
      <button class="x" data-act="del-reward" data-i="${i}">✕</button></div>`).join('')}
      <button class="btn blue" data-act="add-reward">+ Thêm phần thưởng</button></div>
    <div class="card"><h3>Tên thú cưng</h3><div class="grid2">${PETS.map(p => `<label>${p.kind}<input class="inp" value="${esc(S.set.petNames[p.id])}" data-set="set.petNames.${p.id}" data-str="1"></label>`).join('')}</div></div>
    <div class="card"><h3>Cộng hoặc trừ sao bằng tay</h3><div class="rowbtns"><input id="adjN" class="inp num" type="number" placeholder="vd 5 hoặc -3"><input id="adjR" class="inp" placeholder="Lý do (vd: giúp mẹ dọn nhà)"><button class="btn" data-act="adjust">Lưu</button></div></div>
    <div class="card"><h3>Khác</h3><div class="rowbtns">
      <button class="btn ${S.set.sound ? 'green' : 'grey'}" data-act="toggle-set" data-k="sound">Âm thanh: ${S.set.sound ? 'bật' : 'tắt'}</button>
      <button class="btn ${S.set.voice ? 'green' : 'grey'}" data-act="toggle-set" data-k="voice">Giọng đọc: ${S.set.voice ? 'bật' : 'tắt'}</button>
      <button class="btn blue" data-act="change-pin">Đổi mã PIN</button></div></div>
    <div class="card"><h3>Sao lưu dữ liệu</h3><p class="muted">Dữ liệu chỉ nằm trên máy này. Thỉnh thoảng mẹ tải bản sao lưu về để phòng khi xoá trình duyệt hoặc đổi máy.</p>
      <div class="rowbtns"><button class="btn" data-act="backup">Tải bản sao lưu</button>
      <label class="btn blue">Khôi phục từ file<input type="file" accept=".json,application/json" id="restore" hidden></label>
      <button class="btn red" data-act="wipe">Xoá hết dữ liệu</button></div></div>`;
}
function setPath(path, val) {
  const ks = path.split('.');
  let o = S;
  for (let i = 0; i < ks.length - 1; i++) o = o[ks[i]];
  o[ks[ks.length - 1]] = val;
}

/* ================== Xử lý bấm ================== */
const ACT = {
  go: b => go(b.dataset.v),
  say: b => say(b.dataset.t),
  'week-day': b => weekDay(b.dataset.k),
  'open-me': () => openMe(),
  'close-me': () => closeMe(),
  'modal-btn': b => { const bt = modalBtns[+b.dataset.i]; closeModal(); bt && bt.fn && bt.fn(); },
  'task-done': b => {
    const d = S.days[today()], t = d && d.tasks.find(x => x.id === b.dataset.id);
    if (!t || d.closed) return;
    t.st = 'done'; save();
    const card = $('#t-' + t.id);
    SFX.pop(); setTimeout(SFX.ding, 120); confetti(30, card);
    const allDone = d.tasks.every(x => x.st !== 'todo');
    setTimeout(() => {
      render();
      const c = $('#t-' + t.id); if (c) c.classList.add('just');
      if (allDone) { SFX.cheer(); confetti(120); say('Giỏi quá! Con xong hết rồi. Gọi mẹ vào chấm bài nhé!'); }
      else say(pick(PRAISE));
    }, 350);
  },
  'task-undo': b => {
    const d = S.days[today()], t = d && d.tasks.find(x => x.id === b.dataset.id);
    if (!t || d.closed) return;
    modal(`<h2>Con chưa xong việc này à?</h2><p>${TT[t.type].name}</p>`, [{ label: 'Con chưa xong', cls: 'grey', fn: () => { t.st = 'todo'; save(); render(); } }, { label: 'Con xong rồi' }]);
  },
  water: b => water(b.dataset.k, b),
  harvest: b => harvest(b.dataset.k, +b.dataset.i, b),
  'pet-pick': b => { S.activePet = b.dataset.id; save(); render(); SFX[PETS.find(p => p.id === b.dataset.id).snd](); },
  'pet-tap': b => { if (busy) return; const p = $('.pet', b); p.classList.remove('jump'); void p.offsetWidth; p.classList.add('jump'); SFX[PETS.find(x => x.id === S.activePet).snd](); },
  'pet-do': b => petDo(b.dataset.a),
  redeem: b => redeem(+b.dataset.i, b),
  // Góc của mẹ
  'me-tab': b => { meTab = b.dataset.t; renderMe(); $('.me-body', ME).scrollTop = 0; },
  'me-date': b => { const n = +b.dataset.d; meDate = n ? addDays(meDate, n) : today(); renderMe(); },
  'me-toggle': b => { const d = S.days[meDate], t = d.tasks.find(x => x.id === b.dataset.id); t.st = t.st === 'todo' ? 'done' : 'todo'; save(); renderMe(); },
  grade: b => { const d = S.days[meDate], t = d.tasks.find(x => x.id === b.dataset.id); t.grade = +b.dataset.g; save(); renderMe(); },
  rate: b => { S.days[meDate].rating = b.dataset.r; save(); renderMe(); },
  'close-day': () => closeDay(),
  reopen: () => modal('<h2>Mở lại buổi học?</h2><p>Số sao đã trao sẽ được trừ ra, mẹ sửa xong thì chốt lại.</p>', [{ label: 'Mở lại', fn: reopenDay }, { label: 'Thôi', cls: 'grey' }]),
  'add-task': b => { const d = ensureDay(meDate); if (d.closed) return; d.tasks.push(newTask(b.dataset.type)); save(); renderMe(); },
  'del-task': b => { const d = S.days[meDate]; d.tasks = d.tasks.filter(t => t.id !== b.dataset.id); save(); renderMe(); },
  'tpl-save': () => { const d = S.days[meDate]; S.template[wdOf(meDate)] = d.tasks.map(t => ({ type: t.type, note: '' })); save(); toast('Đã lưu mẫu ' + WD[wdOf(meDate)]); renderMe(); },
  'tpl-use': () => {
    const d = ensureDay(meDate), tpl = S.template[wdOf(meDate)] || [];
    const run = () => { d.tasks = tpl.map(x => newTask(x.type, x.note)); save(); renderMe(); };
    if (d.tasks.length) modal('<h2>Thay bài đã giao bằng mẫu?</h2>', [{ label: 'Thay', fn: run }, { label: 'Thôi', cls: 'grey' }]); else run();
  },
  'tpl-clear': () => { delete S.template[wdOf(meDate)]; save(); renderMe(); },
  'v-ok': b => { const v = S.vouchers.find(x => x.id === b.dataset.id); v.st = 'ok'; save(); renderMe(); },
  'v-no': b => { const v = S.vouchers.find(x => x.id === b.dataset.id); v.st = 'huy'; S.fruits.cam += v.spent.cam; S.fruits.dau += v.spent.dau; save(); renderMe(); },
  'add-reward': () => { S.set.rewards.push({ id: uid(), name: 'Phần thưởng mới', cost: 3, icon: 'gift' }); save(); renderMe(); },
  'del-reward': b => { S.set.rewards.splice(+b.dataset.i, 1); save(); renderMe(); },
  adjust: () => {
    const n = parseInt($('#adjN').value, 10), r = $('#adjR').value.trim() || 'Mẹ điều chỉnh';
    if (!n) return toast('Mẹ nhập số sao nhé');
    addStars(n, r); save(); toast(`${n > 0 ? 'Đã cộng' : 'Đã trừ'} ${Math.abs(n)}⭐`); renderMe();
  },
  'toggle-set': b => { S.set[b.dataset.k] = !S.set[b.dataset.k]; save(); renderMe(); },
  'change-pin': () => { S.pin = null; save(); ME.hidden = true; openMe(); },
  backup: () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' }));
    a.download = `bob-hoc-toi-${today()}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  },
  wipe: () => modal('<h2>Xoá hết dữ liệu?</h2><p>Mọi sao, quả, bài đã giao và thống kê sẽ mất. Không lấy lại được nếu chưa có bản sao lưu.</p>',
    [{ label: 'Xoá hết', cls: 'red', fn: () => { S = defaults(); save(); closeMe(); toast('Đã xoá'); } }, { label: 'Thôi', cls: 'grey' }]),
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b || b.disabled) return;
  try { ac(); } catch (x) { }
  const f = ACT[b.dataset.act];
  if (f) f(b, e);
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.dataset.set) {
    let v = el.dataset.str ? el.value : Math.max(Number(el.min || 0), parseInt(el.value, 10) || 0);
    setPath(el.dataset.set, v); save();
    if (!el.dataset.str) el.value = v;
    if (el.dataset.set.startsWith('set.taskStars')) Object.values(S.days).forEach(d => d.tasks.forEach(t => { if (t.grade && t.grade > S.set.taskStars[t.type]) t.grade = S.set.taskStars[t.type]; }));
    toast('Đã lưu');
  } else if (el.dataset.actInput === 'note') {
    const t = S.days[meDate].tasks.find(x => x.id === el.dataset.id);
    if (t) { t.note = el.value.trim(); save(); }
  } else if (el.id === 'restore' && el.files[0]) {
    const fr = new FileReader();
    fr.onload = () => {
      try {
        const o = JSON.parse(fr.result);
        if (!o || !o.days || !o.set) throw 0;
        modal('<h2>Khôi phục từ file này?</h2><p>Dữ liệu hiện tại sẽ được thay bằng dữ liệu trong file.</p>',
          [{ label: 'Khôi phục', fn: () => { S = merge(defaults(), o); save(); renderMe(); toast('Đã khôi phục'); } }, { label: 'Thôi', cls: 'grey' }]);
      } catch (x) { toast('File không đúng'); }
    };
    fr.readAsText(el.files[0]);
    el.value = '';
  }
});
MODAL.addEventListener('click', e => { if (e.target === MODAL && !$('.pin', MODAL)) closeModal(); });

/* ================== Khởi động ================== */
render();
setInterval(() => { if (ME.hidden && MODAL.hidden && !busy && view === 'pet') render(); }, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && ME.hidden && !busy) render(); });
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  navigator.serviceWorker.register('sw.js').catch(() => { });
}
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
if ('speechSynthesis' in window) speechSynthesis.getVoices();
