// The bestvisa home on a computer: the cloud of paper sheets (moved from deploy/bestvisa/_mockups/home-sheets/, the
// mockup is the place to try changes first). Loaded by src/components/SheetsHome.astro only where that home shows
// (computers), so phones never download three.js. Call mountSheets(root) once with the .shome element.
import * as THREE from './three-0.170.min.js';

// a soft studio room for the environment light (after three.js' RoomEnvironment, which our three.js copy lacks): a big
// box seen from inside and a few glowing panels, baked once into an environment map
function roomEnv() {
  const sc = new THREE.Scene(), box = new THREE.BoxGeometry(), wall = new THREE.MeshStandardMaterial({ side: THREE.BackSide });
  const main = new THREE.PointLight(0xffffff, 900, 28, 2); main.position.set(0.418, 16.199, 0.3); sc.add(main);
  const room = new THREE.Mesh(box, wall); room.position.set(-0.757, 13.219, 0.717); room.scale.set(31.713, 28.305, 28.591); sc.add(room);
  const panel = (v, p, s) => { const m = new THREE.MeshBasicMaterial(); m.color.setScalar(v); const l = new THREE.Mesh(box, m); l.position.set(...p); l.scale.set(...s); sc.add(l); };
  panel(50, [-16.116, 14.37, 8.208], [0.1, 2.428, 2.739]); panel(50, [-16.109, 18.021, -8.207], [0.1, 2.425, 2.751]); panel(17, [14.904, 12.198, -1.832], [0.15, 4.265, 6.331]);
  panel(43, [-0.462, 8.89, 14.52], [4.38, 5.441, 0.088]); panel(20, [3.235, 11.486, -12.541], [2.5, 2.0, 0.1]); panel(100, [0, 20, 0], [1, 0.1, 1]);
  return sc;
}

export function mountSheets(root) {

// Five effects on the paper cloud (no scroll play):
// 1 a paper storm on arrival: the sheets whirl in and settle (once per visit)
// 2 wind: sheets near the pointer / finger are blown aside and swing back
// 3 a hovered service sheet turns over: on its back the price, the term and what is needed
// 4 «разобрали за вас»: a click on a service collects its documents from the chaos into a neat stack, ticks each one,
//   puts the passport with them and shows the price; «×» lets the chaos go again
// 5 the call: every sheet is sucked into the call button, folds into a paper plane that flies off, then the call starts
// The scene is drawn only while something moves.

// kinds of papers in «разобрали за вас», by kind of service
const KIND_OF = { 'Япония': 'jp', 'США': 'us', 'Таиланд': 'th' };
// an example set of papers per kind of service (illustration; the card says the exact list depends on the case)
const DOCS = {
  sch: ['Анкета', 'Выписка из банка', 'Справка с работы', 'Бронь отеля', 'Авиабилеты', 'Страховой полис', 'Две фотографии'],
  jp: ['Анкета', 'Две фотографии', 'Справка с работы', 'Выписка из банка', 'Авиабилеты', 'Бронь отеля'],
  us: ['Анкета', 'Две фотографии', 'Справка с работы', 'Выписка из банка'],
  th: ['Анкета', 'Две фотографии', 'Авиабилеты', 'Бронь отеля', 'Выписка из банка'],
  pass: ['Анкета', 'Две фотографии'],
  gen: ['Анкета', 'Две фотографии', 'Выписка из банка', 'Справка с работы', 'Бронь отеля'],
  svc: ['Анкета', 'Две фотографии'],
};
const WORDS = ['Анкета', 'Бронь отеля', 'Страховой полис', 'Авиабилеты', 'Справка с работы', 'Выписка из банка', 'Запись на подачу', 'Визовый центр', 'Две фотографии', 'Шенген', 'Консульство', 'Биометрия'];
const TONES = ['#f7f4ec', '#efeadf', '#f4f2ec', '#e8e2d3', '#f9f7f1'];
const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = () => innerWidth <= 860;
const now = () => performance.now() / 1000;
const clamp = (v) => Math.min(1, Math.max(0, v));
const ease = (k) => k * k * (3 - 2 * k), out3 = (k) => 1 - Math.pow(1 - k, 3), in3 = (k) => k * k * k;

// ---- the sky ----
{
  const C = ['#61afef', '#c678dd', '#56b6c2', '#d19a66'], POS = [[8, 2], [95, 40], [35, 105], [70, -8]], sky = root.querySelector('#sh-sky');
  C.forEach((c, j) => { const b = document.createElement('div'); b.className = 'blob'; b.style.left = POS[j][0] + '%'; b.style.top = POS[j][1] + '%';
    b.style.background = `radial-gradient(circle,${c} 0,${c}cc 22%,${c}55 36%,${c}00 50%)`; sky.prepend(b); });
  const cv = document.createElement('canvas'); cv.width = cv.height = 200; const x = cv.getContext('2d'), im = x.createImageData(200, 200);
  for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() < 0.5 ? 0 : 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = (Math.random() * 40) | 0; }
  x.putImageData(im, 0, 0); root.querySelector('#sh-grain').style.backgroundImage = `url(${cv.toDataURL()})`;
}
// ---- the list ----
const list = root.querySelector('#sh-list');
// the services of the real home (src/data/bestvisa/prices.js: the price folders, checked against bestvisa.ru), as a
// file tree; a row that has a sheet in the cloud is linked to it (hover = flip, click = «разобрали за вас»)
const FOLDERS = JSON.parse(root.querySelector('[data-folders]').textContent);
// Everything of the real home's folders is a sheet, styled by its type: a country is a photo print, a passport is an
// official-looking document, any other service is a coloured card. Plus the countries that have their own page and
// photo on the site but are not in the folders (no price or term in the site data there: «цена по звонку»).
// [title, price as the site gives it, term, type, page, kind, photo url]
const IMG = (n) => `/shared/assets/images/${n}.webp`;
// large sources only (the 240 px city thumbs were blurry once a print grows in «разобрали за вас»)
const PHOTO_OF = {
  'Япония': IMG('japan-country'), 'Франция': '/media/countries/france.jpg', 'США': IMG('usa-country'), 'Таиланд': IMG('thailand-country'), 'Великобритания': IMG('uk-country'),
  'Италия': IMG('italy-country'), 'Испания': IMG('spain-country'), 'Греция': IMG('greece-country'), 'Германия': IMG('germany-country'), 'Венгрия': IMG('hungary-country'),
  'Болгария': IMG('bulgaria-country'), 'Кипр': IMG('cyprus-country'), 'Китай': IMG('china-country'), 'Южная Корея': IMG('south-korea-country'),
  'Канада': IMG('canada-country'), 'Индия': IMG('india-country'), 'Австралия': IMG('australia-country'), 'Новая Зеландия': IMG('new-zealand-country'),
  'Сингапур': IMG('singapore-country'), 'Тайвань': IMG('taiwan-country'),
};
const MORE_COUNTRIES = [['Австрия', 'viza-v-avstriyu', 'austria-country'], ['Бельгия', 'viza-v-belgiyu', 'belgium-country'], ['Латвия', 'viza-v-latviyu', 'latvia-country'],
  ['Литва', 'viza-v-litvu', 'lithuania-country'], ['Мальта', 'viza-na-maltu', 'malta-country'], ['Нидерланды', 'viza-v-niderlandy', 'netherlands-country'],
  ['Норвегия', 'viza-v-norvegiyu', 'norway-country'], ['Польша', 'viza-v-polshe', 'poland-country'], ['Португалия', 'viza-v-portugaliyu', 'portugal-country'],
  ['Румыния', 'viza-v-rumyniyu', 'romania-country'], ['Словения', 'viza-v-sloveniyu', 'slovenia-country'], ['Финляндия', 'viza-v-finlyandiyu', 'finland-country'],
  ['Хорватия', 'viza-v-khorvatiyu', 'croatia-country'], ['Эстония', 'viza-v-estoniyu', 'estonia-country'], ['Чехия', 'viza-v-chehiyu', 'czech'], ['Словакия', 'viza-v-slovakiyu', 'slovakia']];
const countries = [], passports = [], others = [];
FOLDERS.forEach((f) => f.rows.forEach(([name, term, price, slug]) => {
  if (f.name === 'Загранпаспорт') passports.push([name, price, term, 'passport', slug, 'pass', null]);
  else if (f.name === 'Другие услуги') others.push([name, price, term, 'service', slug, 'svc', null]);
  else if (!countries.some((x) => x[0] === name)) countries.push([name, price, term, 'country', slug, KIND_OF[name] || (['Великобритания', 'Китай', 'Южная Корея', 'Канада', 'Индия', 'Австралия', 'Новая Зеландия', 'Сингапур', 'Тайвань'].includes(name) ? 'gen' : 'sch'), PHOTO_OF[name]]);
}));
MORE_COUNTRIES.forEach(([name, slug, img]) => countries.push([name, '', '', 'country', slug, 'sch', IMG(img)]));
// the order fills the grid from the middle: the popular countries first, passports and services mixed in among them
const ALL = [];
{ const c = countries.slice(), ps = passports.slice(), os = others.slice(); let k = 0;
  while (c.length || ps.length || os.length) { if (c.length) ALL.push(c.shift()); if (c.length && k % 2) ALL.push(c.shift()); if (k % 2 === 0 && ps.length) ALL.push(ps.shift()); else if (os.length && k > 1) ALL.push(os.shift()); k++; } }
const SHEET_OF = (name) => ALL.findIndex((x) => x[0] === name);
// the column (variant В of _mockups/menus): the folders as tabs, the search across all of them, the rows as links
const SHORT = { 'Загранпаспорт': 'Паспорт', 'Популярное': 'Популярное', 'Шенген': 'Шенген', 'Другие страны': 'Страны', 'Другие услуги': 'Услуги' };
// a little passport cover: burgundy, the gold emblem and lines; the years go on a badge
// passport rows show the real Russian cover with the eagle (as the passport sheet and the phone catalog), not a drawn icon
const PASS_ICON = '<img src="/media/thumbs/passport-cover.jpg" alt="" width="22" height="32">';
const SVC_COLOR = ['--pur', '--grn', '--cya', '--yel', '--ora', '--blu'];
const segsEl = root.querySelector('#sh-segs'), qEl = root.querySelector('#sh-q');
let tab = Math.max(0, FOLDERS.findIndex((f) => f.name === 'Популярное'));
function rowEl([name, term, price, slug], fi, k) {
  const a = document.createElement('a'); a.href = '/uslugi/' + slug + '/'; a.className = 'in'; a.style.animationDelay = Math.min(k, 6) * 0.03 + 's';
  const i = SHEET_OF(name); if (i >= 0) a.dataset.i = i;
  const f = FOLDERS[fi].name, photo = PHOTO_OF[name], pass = f === 'Загранпаспорт';
  const icon = photo ? `<i style="background-image:url('${photo}')"></i>` : pass ? `<i class="pass">${PASS_ICON}<u>${(name.match(/\d+/) || [''])[0]}</u></i>`
    : `<i class="svc" style="--c:var(${SVC_COLOR[k % SVC_COLOR.length]})">${name[0]}</i>`;
  a.innerHTML = `${icon}<span><b>${name}</b><small>${term}</small></span><em class="${price ? '' : 'noprice'}">${price ? price.replace(/^от /, '') : 'по звонку'}</em>`;
  return a;
}
// the border beam, in the manner of libraries.dev/beam «Dither» (our own code, no library): along the element's edge a
// grid of 2px «pixels» in a 5px band; a rainbow comet runs round the edge (a bright head going white, a fading tail), strongest at
// the edge and fading inwards; a pixel is lit where that brightness passes its threshold in a 4×4 Bayer matrix (the
// ordered-dither grain). A second, coarse canvas under a CSS blur is the soft halo. About 30 frames a second, only
// while the element has it; paused in a hidden tab. Returns { destroy }.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const BEAM_COLORS = [[255, 50, 100], [255, 120, 40], [240, 50, 180], [180, 40, 240], [100, 70, 255], [40, 140, 255], [30, 185, 170], [50, 200, 80]];
function ditherBeam(host) {
  const layer = document.createElement('div'), dots = document.createElement('canvas'), halo = document.createElement('canvas');
  layer.setAttribute('aria-hidden', 'true');
  layer.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:3;border-radius:inherit;overflow:hidden';
  halo.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;filter:blur(3px) saturate(1.3);mix-blend-mode:plus-lighter;opacity:.45';
  dots.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
  layer.append(halo, dots); host.append(layer);
  const W = host.offsetWidth, H = host.offsetHeight, R = Math.min(devicePixelRatio || 1, 2), C = 2, cols = Math.ceil(W / C), rows = Math.ceil(H / C);
  dots.width = W * R; dots.height = H * R; halo.width = cols; halo.height = rows;
  const g = dots.getContext('2d'), hg = halo.getContext('2d'), P = 2 * (W + H), depth = Math.min(5, H * 0.1); // a thin band along the edge
  // per cell, once: where along the edge it sits (0..1 round the perimeter), how far in from the edge, its threshold, its colour
  const cells = [];
  for (let cy = 0; cy < rows; cy++) for (let cx = 0; cx < cols; cx++) {
    const x = (cx + 0.5) * C, y = (cy + 0.5) * C, dl = x, dr = W - x, dt = y, db = H - y, d = Math.min(dl, dr, dt, db);
    if (d > depth) continue;
    const along = d === dt ? x : d === dr ? W + y : d === db ? W + H + (W - x) : 2 * W + H + (H - y), s = along / P;
    const col = BEAM_COLORS[Math.floor(s * BEAM_COLORS.length) % BEAM_COLORS.length];
    cells.push({ cx, cy, s, edge: Math.pow(1 - d / depth, 1.4), thr: BAYER[(cx & 3) + (cy & 3) * 4], col });
  }
  const DUR = 2.8, TAIL = 0.42, t0 = performance.now(); let raf = 0, timer = 0, alive = true;
  const draw = () => {
    raf = 0; if (!alive) return;
    const t = (performance.now() - t0) / 1000, head = (t / DUR) % 1, fade = Math.min(1, t / 0.6);
    g.setTransform(R, 0, 0, R, 0, 0); g.clearRect(0, 0, W, H); hg.clearRect(0, 0, cols, rows);
    for (const c of cells) {
      const behind = (head - c.s + 1) % 1, ahead = (c.s - head + 1) % 1;
      const along = behind < TAIL ? Math.pow(1 - behind / TAIL, 1.6) : ahead < 0.025 ? 1 - ahead / 0.025 : 0;
      if (!along) continue;
      const v = along * c.edge * fade * 1.05, w = Math.pow(along, 4) * 0.7;                       // w: the head goes white
      const r = c.col[0] + (255 - c.col[0]) * w, gg = c.col[1] + (255 - c.col[1]) * w, b = c.col[2] + (255 - c.col[2]) * w;
      hg.fillStyle = `rgba(${r | 0},${gg | 0},${b | 0},${Math.min(1, v) * 0.9})`; hg.fillRect(c.cx, c.cy, 1, 1);
      if (v > c.thr) { g.fillStyle = `rgba(${r | 0},${gg | 0},${b | 0},${Math.min(1, 0.45 + v * 0.55)})`; g.fillRect(c.cx * C + 0.35, c.cy * C + 0.35, C * 0.77, C * 0.77); }
    }
    timer = setTimeout(() => { if (alive && !document.hidden) raf = requestAnimationFrame(draw); else if (alive) timer = setTimeout(draw, 250); }, 29);
  };
  draw();
  return { destroy() { alive = false; clearTimeout(timer); if (raf) cancelAnimationFrame(raf); layer.remove(); } };
}
// the selected service (the one in «разобрали за вас»): its row gets the beam border, and its folder's tab opens when
// the row is not in the list shown (chosen on a sheet)
let SEL = -1;
function paintSel() {
  list.querySelectorAll('a.sel').forEach((a) => { a.classList.remove('sel'); a.__dither?.destroy(); delete a.__dither; });
  const a = SEL >= 0 && list.querySelector(`a[data-i="${SEL}"]`);
  if (a) { a.classList.add('sel'); a.scrollIntoView({ block: 'nearest' });
    a.__dither = ditherBeam(a); }
}
function markSel(i) {
  SEL = i;
  if (i >= 0 && !qEl.value.trim() && !list.querySelector(`a[data-i="${i}"]`)) { const fi = FOLDERS.findIndex((f) => f.rows.some((r) => SHEET_OF(r[0]) === i)); if (fi >= 0) { tab = fi; renderList(); return; } }
  paintSel();
}
// the search goes over every service of the site: the folder rows (by their name, their folder and their page's
// heading) and then every other service page (by heading, title and the section it sits in). Each word of the query
// is cut to its stem, so «визу», «во францию», «паспорта» find «виза», «Франция», «загранпаспорт»; all words must match
const SERVICES = JSON.parse(root.querySelector('[data-services]')?.textContent || '[]');
const PAGE = Object.fromEntries(SERVICES.map((x) => [x[1], x]));
const norm = (t) => t.toLowerCase().replace(/ё/g, 'е');
const stem = (w) => (w.length >= 6 ? w.slice(0, -2) : w.length >= 4 ? w.slice(0, -1) : w);
const FOLDER_WORDS = { 'Загранпаспорт': 'загранпаспорт паспорт', 'Шенген': 'шенген шенгенская виза', 'Популярное': 'виза', 'Другие страны': 'виза' };
const hayOfRow = (r, f) => { const pg = PAGE['/uslugi/' + r[3] + '/']; return norm([r[0], r[1], f.name, FOLDER_WORDS[f.name] || '', pg ? pg[0] + ' ' + pg[4] : ''].join(' ')); };
const hits = (hay, words) => words.every((w) => hay.includes(w));
function pageRow([name, path, price, term, , slogan], k) {
  const a = document.createElement('a'); a.href = path; a.className = 'in'; a.style.animationDelay = Math.min(k, 6) * 0.03 + 's';
  const icon = /zagran/.test(path) ? `<i class="pass">${PASS_ICON}</i>` : `<i class="svc" style="--c:var(${SVC_COLOR[k % SVC_COLOR.length]})">${name[0]}</i>`;
  a.innerHTML = `${icon}<span><b>${name.replace(/ в Москве$/, '')}</b><small>${term || slogan || 'срок уточним'}</small></span><em class="${price ? '' : 'noprice'}">${price ? price.replace(/^от /, '') : 'по звонку'}</em>`;
  return a;
}
function renderList() {
  const q = qEl.value.trim().toLowerCase();
  segsEl.querySelectorAll('button').forEach((b, k) => { b.classList.toggle('on', !q && k === tab); b.setAttribute('aria-selected', !q && k === tab); });
  list.textContent = '';
  if (q) {
    const words = norm(q).split(/[^a-zа-я0-9]+/).filter(Boolean).map(stem);
    const seen = new Set(), hrefs = new Set(); let k = 0;
    FOLDERS.forEach((f, fi) => f.rows.forEach((r) => {
      if (seen.has(r[0]) || !hits(hayOfRow(r, f), words)) return;
      seen.add(r[0]); hrefs.add('/uslugi/' + r[3] + '/'); list.append(rowEl(r, fi, k++));
    }));
    // a landing subpage («за 5 дней», «Ереван») is hidden when its parent service is shown too
    const bare = (p) => p.replace(/\/$/, '');
    const found = SERVICES.filter((x) => !hrefs.has(x[1]) && hits(norm(x[0] + ' ' + x[4]), words));
    found.forEach((x) => hrefs.add(x[1]));
    const shown = new Set([...hrefs].map(bare));
    const hasParent = (p) => { const s = bare(p).split('/'); for (let i = s.length - 1; i > 2; i--) if (shown.has(s.slice(0, i).join('/'))) return true; return false; };
    found.forEach((x) => { if (!hasParent(x[1])) list.append(pageRow(x, k++)); });
    if (!k) list.insertAdjacentHTML('beforeend', '<div class="none">Не нашли — позвоните, подскажем</div>');
    paintSel(); return;
  }
  const f = FOLDERS[tab];
  f.rows.forEach((r, k) => list.append(rowEl(r, tab, k)));
  if (f.more) { const m = document.createElement('a'); m.className = 'more'; m.href = f.more[1]; m.textContent = f.more[0] + ' →'; list.append(m); }
  paintSel();
}
FOLDERS.forEach((f, k) => {
  const b = document.createElement('button'); b.type = 'button'; b.role = 'tab'; b.textContent = SHORT[f.name] || f.name;
  b.insertAdjacentHTML('beforeend', `<span>${f.rows.length}</span>`); b.style.setProperty('--c', `var(${['--red', '--blu', '--grn', '--pur', '--ora'][k % 5]})`);
  b.addEventListener('click', () => { tab = k; qEl.value = ''; renderList(); list.scrollTop = 0; });
  segsEl.append(b);
});
qEl.addEventListener('input', renderList);
qEl.addEventListener('keydown', (e) => { if (e.key === 'Escape') { qEl.value = ''; renderList(); qEl.blur(); } });
addEventListener('keydown', (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); qEl.focus(); qEl.select(); } });
renderList();

// ---- renderer ----
const canvas = root.querySelector('#sh-scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power', preserveDrawingBuffer: location.search.includes('debug') });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); // the screen's full density: at 1.25 the photos went soft on a retina screen; it costs ~6% more GPU while moving, nothing at rest
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 120);
// light: a soft studio room baked once into an environment map (reflections on the gloss, the plastic and the gold
// foil, soft fill everywhere), plus a warm key light from the upper left that matches the shadows' direction
{ const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(roomEnv(), 0.04).texture; pm.dispose(); }
scene.add(new THREE.HemisphereLight('#fffaf0', '#21252b', 0.35));
const sun = new THREE.DirectionalLight('#fff1dc', 2.1); sun.position.set(-6, 8, 10); scene.add(sun);

// ---- paper ----
// a sheet: a thin box, bowed across (curl), optionally with a corner lifting (corner: 0..1, which corner by its sign
// pair) and with the folds of a letter (fold 1: in half, 2: in three; the same creases as on its relief map)
const bent = (w, h, curl, o = {}) => {
  const d = o.d || 0.02, g = new THREE.BoxGeometry(w, h, d, 14, o.fold || o.corner ? 18 : 1, 1), p = g.attributes.position;
  const cx = (o.cx || 1) * w / 2, cy = (o.cy || -1) * h / 2, R = 0.42 * w;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i); let z = p.getZ(i) + curl * (x * x);
    if (o.fold === 1) z -= Math.abs(y) * 0.05;                                                             // a tent: folded in half
    if (o.fold === 2) { const f = (y + h / 2) / (h / 3), t = f - Math.floor(f); z += (Math.floor(f) % 2 ? t : 1 - t) * 0.035; } // a zigzag: in three
    if (o.corner) { const k = Math.max(0, 1 - Math.hypot(x - cx, y - cy) / R); z += o.corner * k * k * 0.22; }
    p.setZ(i, z);
  }
  g.computeVertexNormals(); return g;
};
const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const canvas2d = (W, H) => { const c = document.createElement('canvas'); c.width = W; c.height = H; return [c, c.getContext('2d')]; };

// ---- realism: relief maps made once in canvases (no image files) ----
// a seeded random, so the paper looks the same on every visit
const rand = (() => { let q = 9; return () => (q = (q * 16807) % 2147483647) / 2147483647; })();
// a height field (0..1 per pixel) → a tangent-space normal map
function normalMap(h, S, T, strength) {
  const [c, g] = canvas2d(S, T), im = g.createImageData(S, T), d = im.data;
  for (let y = 0; y < T; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x, l = h[i - (x > 0)], r = h[i + (x < S - 1)], u = h[i - (y > 0) * S], dn = h[i + (y < T - 1) * S];
    let nx = (l - r) * strength, ny = (dn - u) * strength; const L = Math.hypot(nx, ny, 1);
    d[i * 4] = (nx / L * 0.5 + 0.5) * 255; d[i * 4 + 1] = (ny / L * 0.5 + 0.5) * 255; d[i * 4 + 2] = (1 / L * 0.5 + 0.5) * 255; d[i * 4 + 3] = 255;
  }
  g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}
const heights = (c) => { const S = c.width, T = c.height, d = c.getContext('2d').getImageData(0, 0, S, T).data, h = new Float32Array(S * T); for (let i = 0; i < S * T; i++) h[i] = d[i * 4] / 255; return h; };
// paper: fibres and grain; fold 1 = folded in half, 2 = in three (a letter), 3 = crumpled a little
function paperRelief(fold) {
  const S = 384, T = 480, [c, g] = canvas2d(S, T); g.fillStyle = '#808080'; g.fillRect(0, 0, S, T);
  g.lineWidth = 0.9;
  for (let k = 0; k < 2400; k++) { const x = rand() * S, y = rand() * T, a = rand() * Math.PI, L = 3 + rand() * 12;
    g.strokeStyle = rand() < 0.5 ? 'rgba(0,0,0,.08)' : 'rgba(255,255,255,.08)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
  if (fold === 3) { g.filter = 'blur(5px)'; g.lineWidth = 10;
    for (let k = 0; k < 7; k++) { g.strokeStyle = rand() < 0.5 ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.3)'; g.beginPath(); g.moveTo(rand() * S, rand() * T);
      g.bezierCurveTo(rand() * S, rand() * T, rand() * S, rand() * T, rand() * S, rand() * T); g.stroke(); } g.filter = 'none'; }
  const h = heights(c);
  for (let i = 0; i < h.length; i++) h[i] += (rand() - 0.5) * 0.05;                                   // the grain
  const creases = fold === 1 ? [0.5] : fold === 2 ? [1 / 3, 2 / 3] : [];
  creases.forEach((f) => { const y0 = f * T; for (let y = 0; y < T; y++) { const k = Math.max(0, 1 - Math.abs(y - y0) / 5); if (k) for (let x = 0; x < S; x++) h[y * S + x] += k * 0.5; } });
  return normalMap(h, S, T, 2.6);
}
const PAPER = [0, 1, 2, 3].map(paperRelief);
// the photo print: the photo is glossy, the white border matte (roughness in the green channel)
const PRINT_ROUGH = (() => { const [c, g] = canvas2d(60, 75); g.fillStyle = 'rgb(0,215,0)'; g.fillRect(0, 0, 60, 75); g.fillStyle = 'rgb(0,62,0)'; g.fillRect(3.4, 3.4, 53.2, 56.6); return new THREE.CanvasTexture(c); })();
// the passport: the real Russian cover (passport-cover.png: burgundy, the gold double-headed eagle and lettering). Its
// relief and its gold come from the picture itself: where it is gold, the foil is pressed in, shiny and metal. A paper
// slip with the service, the term and the price is a separate leaf tucked between the covers (see passSlip)
const PASS_W = 552, PASS_H = 804, PASS_SW = 0.92, PASS_SH = 0.92 * PASS_H / PASS_W, SLIP_W = 0.66, SLIP_H = 0.46, SLIP_OUT = 0.25;
let PASS_IMG = null, PASS_RELIEF = null, PASS_RM = null;
function passMaps(img) {
  const S = 276, T = Math.round(S * PASS_H / PASS_W), [c, g] = canvas2d(S, T); g.drawImage(img, 0, 0, S, T);
  const d = g.getImageData(0, 0, S, T).data, h = new Float32Array(S * T), [rc, rg] = canvas2d(S, T), rim = rg.createImageData(S, T);
  for (let i = 0; i < S * T; i++) { const gold = Math.max(0, Math.min(1, (d[i * 4 + 1] - 55) / 70));
    h[i] = 0.6 - gold * 0.35 + (rand() - 0.5) * 0.06;                                                       // leather grain, the foil pressed in
    rim.data[i * 4 + 1] = 150 - gold * 95; rim.data[i * 4 + 2] = gold * 235; rim.data[i * 4 + 3] = 255; }  // roughness (G), metalness (B)
  rg.putImageData(rim, 0, 0); PASS_RELIEF = normalMap(h, S, T, 3); PASS_RM = new THREE.CanvasTexture(rc);
}
// ---- the papers as real documents: a form, a bank statement, a letter with a stamp, a booking with a QR code, a
// boarding pass, a policy, passport photos, an appointment, a ticket, a visa sticker, a consulate letter, fingerprints.
// The title stays big at the top: in «разобрали за вас» the papers are fanned and only their tops show.
const SMALL = ['настоящим подтверждаем', 'в соответствии с запросом', 'данные указаны верно', 'для предъявления по месту требования', 'срок действия документа', 'дата выдачи и подпись', 'сведения о заявителе', 'контактный телефон и адрес'];
function paperBase(g, W, H, tone) {
  g.fillStyle = tone; g.fillRect(0, 0, W, H);
  const v = g.createRadialGradient(W * 0.4, H * 0.35, 60, W / 2, H / 2, H * 0.8); v.addColorStop(0, 'rgba(255,255,255,.25)'); v.addColorStop(1, 'rgba(120,100,70,.12)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  for (let k = 0; k < 500; k++) { g.fillStyle = `rgba(90,70,40,${rand() * 0.08})`; g.fillRect(rand() * W, rand() * H, 1.3, 1.3); }
}
function fitTitle(g, text, x, y, maxW, size = 54) { maxW = Math.min(maxW, g.canvas.width - x - 150); /* the tick of «разобрали за вас» sits at the top right */ g.fillStyle = '#16171a'; let sz = size; g.font = `800 ${sz}px "Manrope Variable"`; while (sz > 30 && g.measureText(text).width > maxW) { sz -= 2; g.font = `800 ${sz}px "Manrope Variable"`; } g.fillText(text, x, y); return sz; }
function smallLines(g, x, y, w, n, gap = 24, size = 15) { g.fillStyle = '#6d675c'; g.font = `500 ${size}px "Manrope Variable"`;
  for (let k = 0; k < n; k++) { let t = ''; while (g.measureText(t).width < w * (k === n - 1 ? 0.55 : 0.97)) t += SMALL[(k * 3 + t.length) % SMALL.length] + ' '; while (g.measureText(t).width > w * (k === n - 1 ? 0.6 : 1)) t = t.slice(0, -1); g.fillText(t, x, y + k * gap); } }
function field(g, label, val, x, y, w) { g.fillStyle = '#7d776b'; g.font = '600 12px "JetBrains Mono Variable"'; g.fillText(label.toUpperCase(), x, y);
  g.fillStyle = '#b9b2a3'; g.fillRect(x, y + 36, w, 1.5); g.fillStyle = INK; g.font = `400 26px ${HAND}`; g.fillText(val, x + 4, y + 31); }
function stampAt(g, x, y, r, ring, mid, color = 'rgba(38,70,170,.78)', rot = -0.25) {
  g.save(); g.translate(x, y); g.rotate(rot); g.strokeStyle = color; g.fillStyle = color; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(0, 0, r - 12, 0, 7); g.stroke();
  g.font = `700 ${Math.round(r * 0.2)}px "Manrope Variable"`; g.textAlign = 'center'; const ch = ring.split(''); ch.forEach((t, k) => { g.save(); g.rotate(k * 2 * Math.PI / ch.length); g.fillText(t, 0, -r + 26); g.restore(); });
  g.font = `800 ${Math.round(r * 0.26)}px "Manrope Variable"`; g.fillText(mid, 0, r * 0.1); g.restore(); g.textAlign = 'left'; }
function signature(g, x, y, w = 120) { g.strokeStyle = INK; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + w * 0.2, y - 34, x + w * 0.35, y + 20, x + w * 0.5, y - 10); g.bezierCurveTo(x + w * 0.62, y - 30, x + w * 0.7, y + 12, x + w, y - 16); g.stroke(); }
function barcode(g, x, y, w, h) { g.fillStyle = '#1a1a1a'; let px = x; while (px < x + w) { const b = 1 + Math.floor(rand() * 4); if (rand() < 0.55) g.fillRect(px, y, b, h); px += b + 1; } }
function qr(g, x, y, s) { const n = 25, c = s / n; g.fillStyle = '#1a1a1a'; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (rand() < 0.48) g.fillRect(x + i * c, y + j * c, c, c);
  [[0, 0], [n - 7, 0], [0, n - 7]].forEach(([i, j]) => { g.fillStyle = '#fff'; g.fillRect(x + i * c, y + j * c, 7 * c, 7 * c); g.fillStyle = '#1a1a1a'; g.fillRect(x + i * c, y + j * c, 7 * c, 7 * c); g.fillStyle = '#fff'; g.fillRect(x + (i + 1) * c, y + (j + 1) * c, 5 * c, 5 * c); g.fillStyle = '#1a1a1a'; g.fillRect(x + (i + 2) * c, y + (j + 2) * c, 3 * c, 3 * c); }); }
// the applicant's photo on the documents: a stock portrait (Pexels 3785574, /media/applicant.jpg), cut to the frame's
// shape around the face; until it loads (or if it fails) a drawn one
let APPLICANT = null;
function portrait(g, x, y, w, h, k = 0) {
  if (APPLICANT) { const iw = APPLICANT.naturalWidth, ih = APPLICANT.naturalHeight, sh = ih * 0.96, sw = Math.min(iw, sh * w / h);
    g.drawImage(APPLICANT, (iw - sw) / 2, 0, sw, sh * Math.min(1, (sw * h / w) / sh), x, y, w, h); return; } const bg = g.createLinearGradient(x, y, x, y + h); bg.addColorStop(0, '#e9eef2'); bg.addColorStop(1, '#cfd8df'); g.fillStyle = bg; g.fillRect(x, y, w, h);
  g.fillStyle = ['#5b4636', '#2e2a28', '#8a6a4a'][k % 3]; g.beginPath(); g.ellipse(x + w / 2, y + h * 0.4, w * 0.27, h * 0.25, 0, 0, 7); g.fill();     // hair
  g.fillStyle = '#e2b898'; g.beginPath(); g.ellipse(x + w / 2, y + h * 0.44, w * 0.21, h * 0.2, 0, 0, 7); g.fill();                                // face
  const cx = x + w / 2, ey = y + h * 0.42, dx = w * 0.075; g.fillStyle = '#3a2a22';
  [-1, 1].forEach((sd) => { g.beginPath(); g.ellipse(cx + sd * dx, ey, w * 0.022, h * 0.012, 0, 0, 7); g.fill(); g.fillRect(cx + sd * dx - w * 0.035, ey - h * 0.035, w * 0.07, h * 0.008); }); // eyes, brows
  g.strokeStyle = 'rgba(150,95,70,.6)'; g.lineWidth = Math.max(1, w * 0.012); g.beginPath(); g.moveTo(cx, ey + h * 0.02); g.lineTo(cx - w * 0.015, ey + h * 0.075); g.lineTo(cx + w * 0.01, ey + h * 0.08); g.stroke(); // nose
  g.strokeStyle = '#a5554a'; g.lineWidth = Math.max(1.2, w * 0.016); g.beginPath(); g.moveTo(cx - w * 0.05, ey + h * 0.125); g.quadraticCurveTo(cx, ey + h * 0.14, cx + w * 0.05, ey + h * 0.125); g.stroke(); // mouth
  g.fillStyle = ['#3b4a63', '#5e3b3b', '#2f4a3a'][k % 3]; g.beginPath(); g.ellipse(x + w / 2, y + h * 1.02, w * 0.48, h * 0.34, 0, Math.PI, 0); g.fill(); } // shoulders
function checkbox(g, x, y, on, label) { g.strokeStyle = '#6d675c'; g.lineWidth = 1.5; g.strokeRect(x, y - 15, 18, 18); if (on) { g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 2, y - 6); g.lineTo(x + 8, y + 2); g.lineTo(x + 22, y - 20); g.stroke(); }
  g.fillStyle = '#2b2b2b'; g.font = '500 17px Manrope'; g.fillText(label, x + 28, y); }
const DOC_FACES = {
  'Анкета': (g, W, H, m) => { fitTitle(g, 'Анкета', m, m + 52, W - 2 * m - 150); g.fillStyle = '#6d675c'; g.font = '500 15px Manrope'; g.fillText('на получение визы · Schengen visa application', m, m + 84);
    g.strokeStyle = '#9d968a'; g.lineWidth = 1.5; g.strokeRect(W - m - 118, m + 6, 118, 150); portrait(g, W - m - 114, m + 10, 110, 142, 1);
    [['1. Фамилия / Surname', 'IVANOVA'], ['2. Имя / Name', 'ANNA'], ['3. Дата рождения', '12.04.1990'], ['4. Гражданство', 'Россия']].forEach(([l, v], k) => field(g, l, v, m, m + 190 + k * 66, k < 2 ? W - 2 * m - 140 : W - 2 * m));
    g.fillStyle = '#7d776b'; g.font = '600 12px "JetBrains Mono Variable"'; g.fillText('5. ЦЕЛЬ ПОЕЗДКИ', m, m + 462); checkbox(g, m, m + 494, true, 'Туризм'); checkbox(g, m + 140, m + 494, false, 'Бизнес'); checkbox(g, m + 280, m + 494, false, 'Учёба');
    field(g, '6. Даты поездки', '14.06 — 28.06', m, m + 530, W - 2 * m); g.fillStyle = '#9d968a'; g.fillRect(m, H - m - 22, 190, 1.5); signature(g, m + 20, H - m - 30, 130); g.fillStyle = '#6d675c'; g.font = '500 13px Manrope'; g.fillText('подпись заявителя', m, H - m); },
  'Выписка из банка': (g, W, H, m) => { g.fillStyle = '#1f5fbf'; g.fillRect(m, m, 34, 34); g.fillStyle = '#16171a'; g.font = '800 18px Manrope'; g.fillText('БАНК «ВОСТОК»', m + 46, m + 24);
    fitTitle(g, 'Выписка из банка', m, m + 100, W - 2 * m); g.fillStyle = '#4d4a44'; g.font = '500 15px "JetBrains Mono Variable"'; g.fillText('Счёт 40817 810 0 0000 2013 · RUB', m, m + 134);
    const rows = [['01.05', 'Зарплата', '+180 000,00'], ['03.05', 'Перевод', '−12 400,00'], ['08.05', 'Магазин', '−3 860,50'], ['15.05', 'Кэшбэк', '+1 240,00'], ['20.05', 'Аренда', '−45 000,00'], ['28.05', 'Проценты', '+6 512,30']];
    g.fillStyle = '#e8e2d4'; g.fillRect(m, m + 156, W - 2 * m, 30); g.fillStyle = '#4d4a44'; g.font = '700 13px "JetBrains Mono Variable"'; g.fillText('ДАТА', m + 8, m + 176); g.fillText('ОПЕРАЦИЯ', m + 90, m + 176); g.textAlign = 'right'; g.fillText('СУММА', W - m - 8, m + 176);
    rows.forEach(([d, o, v], k) => { const y = m + 216 + k * 38; g.textAlign = 'left'; g.fillStyle = '#2b2b2b'; g.font = '500 16px "JetBrains Mono Variable"'; g.fillText(d, m + 8, y); g.font = '500 17px Manrope'; g.fillText(o, m + 90, y);
      g.textAlign = 'right'; g.font = '600 16px "JetBrains Mono Variable"'; g.fillStyle = v[0] === '+' ? '#2f7a3b' : '#2b2b2b'; g.fillText(v, W - m - 8, y); g.fillStyle = '#ddd6c6'; g.fillRect(m, y + 12, W - 2 * m, 1); });
    g.textAlign = 'right'; g.fillStyle = '#16171a'; g.font = '800 22px Manrope'; g.fillText('Остаток: 486 200,00 ₽', W - m - 8, m + 470); g.textAlign = 'left';
    stampAt(g, W - m - 90, H - m - 90, 74, ' БАНК ВОСТОК · МОСКВА · ', 'ВЫПИСКА'); signature(g, m + 10, H - m - 40, 140); },
  'Справка с работы': (g, W, H, m) => { g.fillStyle = '#16171a'; g.font = '800 20px Manrope'; g.fillText('ООО «Северный ветер»', m, m + 22); g.fillStyle = '#6d675c'; g.font = '500 13px "JetBrains Mono Variable"'; g.fillText('ИНН 7701234567 · Москва, ул. Тверская, 7', m, m + 44);
    g.fillStyle = '#16171a'; g.fillRect(m, m + 58, W - 2 * m, 2); fitTitle(g, 'Справка с работы', m, m + 130, W - 2 * m);
    g.fillStyle = '#2b2b2b'; g.font = '500 18px Manrope'; ['Дана Ивановой Анне Сергеевне в том, что', 'она работает в ООО «Северный ветер»', 'в должности менеджера проектов', 'с 12.03.2019 по настоящее время.', 'Средняя заработная плата — 180 000 ₽.', 'Отпуск с 14.06 по 28.06 предоставлен.'].forEach((t, k) => g.fillText(t, m, m + 182 + k * 30));
    smallLines(g, m, m + 380, W - 2 * m, 4); g.fillStyle = '#2b2b2b'; g.font = '600 17px Manrope'; g.fillText('Генеральный директор', m, H - m - 70); g.fillStyle = '#9d968a'; g.fillRect(m, H - m - 30, 170, 1.5);
    signature(g, m + 14, H - m - 38, 130); stampAt(g, W - m - 110, H - m - 96, 82, ' ООО СЕВЕРНЫЙ ВЕТЕР · МОСКВА · ', 'ООО'); },
  'Бронь отеля': (g, W, H, m) => { g.fillStyle = '#2b6cb0'; g.font = '800 15px "JetBrains Mono Variable"'; g.fillText('HOTEL BOOKING CONFIRMATION', m, m + 18); fitTitle(g, 'Бронь отеля', m, m + 86, W - 2 * m);
    g.fillStyle = '#16171a'; g.font = '800 26px Manrope'; g.fillText('Hotel Colosseo ★★★★', m, m + 140); g.fillStyle = '#6d675c'; g.font = '500 16px Manrope'; g.fillText('Via Cavour 1, Roma, Italia', m, m + 166);
    [['ЗАЕЗД', '14', 'июн, пт'], ['ВЫЕЗД', '28', 'июн, пт']].forEach(([l, d, mo], k) => { const x = m + k * 200; g.strokeStyle = '#cfc6b4'; g.lineWidth = 1.5; g.strokeRect(x, m + 196, 184, 112);
      g.fillStyle = '#7d776b'; g.font = '600 12px "JetBrains Mono Variable"'; g.fillText(l, x + 14, m + 218); g.fillStyle = '#16171a'; g.font = '800 52px Manrope'; g.fillText(d, x + 14, m + 278); g.font = '600 16px Manrope'; g.fillText(mo, x + 84, m + 276); });
    g.fillStyle = '#2b2b2b'; g.font = '500 17px Manrope'; ['2 взрослых · Double room', 'Завтрак включён', 'Оплата при заселении'].forEach((t, k) => g.fillText(t, m, m + 350 + k * 28));
    g.font = '600 15px "JetBrains Mono Variable"'; g.fillText('№ 4218 903 117', m, H - m - 120); g.fillStyle = '#2f7a3b'; g.fillRect(m, H - m - 96, 150, 34); g.fillStyle = '#fff'; g.font = '800 15px "JetBrains Mono Variable"'; g.fillText('CONFIRMED', m + 22, H - m - 73);
    qr(g, W - m - 150, H - m - 150, 150); },
  'Авиабилеты': (g, W, H, m) => { g.fillStyle = '#7d776b'; g.font = '700 14px "JetBrains Mono Variable"'; g.fillText('ЭЛЕКТРОННЫЙ БИЛЕТ · E-TICKET', m, m + 18); fitTitle(g, 'Авиабилеты', m, m + 84, W - 2 * m);
    g.fillStyle = '#16171a'; g.font = '800 66px Manrope'; g.fillText('MOW', m, m + 190); g.textAlign = 'right'; g.fillText('FCO', W - m, m + 190); g.textAlign = 'left';
    g.strokeStyle = '#9d968a'; g.lineWidth = 2; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(m + 160, m + 166); g.lineTo(W - m - 160, m + 166); g.stroke(); g.setLineDash([]); g.font = '28px Manrope'; g.fillText('✈', W / 2 - 14, m + 176);
    g.fillStyle = '#6d675c'; g.font = '500 15px Manrope'; g.fillText('Москва', m, m + 214); g.textAlign = 'right'; g.fillText('Рим', W - m, m + 214); g.textAlign = 'left';
    [['РЕЙС', 'SU 2402'], ['ДАТА', '14 JUN'], ['ВЫЛЕТ', '08:35'], ['МЕСТО', '14A']].forEach(([l, v], k) => { const x = m + (k % 2) * 220, y = m + 268 + Math.floor(k / 2) * 74; g.fillStyle = '#7d776b'; g.font = '600 12px "JetBrains Mono Variable"'; g.fillText(l, x, y); g.fillStyle = '#16171a'; g.font = '800 30px Manrope'; g.fillText(v, x, y + 36); });
    g.fillStyle = '#2b2b2b'; g.font = '600 16px "JetBrains Mono Variable"'; g.fillText('IVANOVA / ANNA MRS', m, m + 444);
    g.strokeStyle = '#b9b2a3'; g.setLineDash([4, 6]); g.beginPath(); g.moveTo(0, H - m - 110); g.lineTo(W, H - m - 110); g.stroke(); g.setLineDash([]); barcode(g, m, H - m - 84, W - 2 * m, 70); },
  'Страховой полис': (g, W, H, m) => { g.strokeStyle = 'rgba(47,122,90,.5)'; g.lineWidth = 1; for (let k = 0; k < 7; k++) { g.beginPath(); for (let x = 12; x <= W - 12; x += 4) g.lineTo(x, 16 + k * 3 + Math.sin(x / 9 + k) * 3); g.stroke(); g.beginPath(); for (let x = 12; x <= W - 12; x += 4) g.lineTo(x, H - 16 - k * 3 + Math.sin(x / 9 + k) * 3); g.stroke(); }
    g.fillStyle = '#2f7a5a'; g.font = '800 16px "JetBrains Mono Variable"'; g.fillText('СК «НАДЁЖНАЯ»', m, m + 40); fitTitle(g, 'Страховой полис', m, m + 106, W - 2 * m);
    g.fillStyle = '#4d4a44'; g.font = '600 15px "JetBrains Mono Variable"'; g.fillText('№ VZR-2013-004718', m, m + 140);
    [['ТЕРРИТОРИЯ', 'Шенген'], ['СТРАХОВАЯ СУММА', '30 000 €'], ['ПЕРИОД', '14.06 — 28.06'], ['ЗАСТРАХОВАННЫЙ', 'IVANOVA ANNA']].forEach(([l, v], k) => { const y = m + 186 + k * 66; g.fillStyle = '#7d776b'; g.font = '600 12px "JetBrains Mono Variable"'; g.fillText(l, m, y); g.fillStyle = '#16171a'; g.font = '700 26px Manrope'; g.fillText(v, m, y + 32); g.fillStyle = '#ddd6c6'; g.fillRect(m, y + 44, W - 2 * m, 1); });
    smallLines(g, m, m + 478, W - 2 * m, 3, 22, 14); stampAt(g, W - m - 92, H - m - 100, 76, ' СК НАДЁЖНАЯ · ПОЛИС · ', 'СК', 'rgba(170,40,40,.75)', 0.2); signature(g, m + 6, H - m - 44, 130); },
  'Две фотографии': (g, W, H, m) => { fitTitle(g, 'Две фотографии', m, m + 52, W - 2 * m); g.fillStyle = '#6d675c'; g.font = '500 15px Manrope'; g.fillText('35 × 45 мм · светлый фон · матовые', m, m + 84);
    [[m + 10, m + 130, -0.04], [W / 2 + 6, m + 150, 0.05]].forEach(([x, y, r], k) => { g.save(); g.translate(x + 100, y + 128); g.rotate(r); g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 12; g.shadowOffsetY = 5; g.fillStyle = '#fbfaf7'; g.fillRect(-100, -128, 200, 256); g.shadowColor = 'transparent'; portrait(g, -92, -120, 184, 240, 1); g.restore(); });
    smallLines(g, m, H - m - 70, W - 2 * m, 3, 22, 14); },
  'Запись на подачу': (g, W, H, m) => { g.fillStyle = '#2b6cb0'; g.font = '800 14px "JetBrains Mono Variable"'; g.fillText('ВИЗОВЫЙ ЦЕНТР · МОСКВА', m, m + 18); fitTitle(g, 'Запись на подачу', m, m + 86, W - 2 * m);
    g.fillStyle = '#7d776b'; g.font = '600 12px "JetBrains Mono Variable"'; g.fillText('ДАТА И ВРЕМЯ', m, m + 150); g.fillStyle = '#16171a'; g.font = '800 54px Manrope'; g.fillText('14 июня', m, m + 210); g.fillStyle = '#2b6cb0'; g.fillText('10:30', m, m + 272);
    [['ОКНО', '7'], ['ЗАЯВИТЕЛЬ', 'IVANOVA A.']].forEach(([l, v], k) => { const x = m + k * 140; g.fillStyle = '#7d776b'; g.font = '600 12px "JetBrains Mono Variable"'; g.fillText(l, x, m + 320); g.fillStyle = '#16171a'; g.font = '700 26px Manrope'; g.fillText(v, x, m + 354); });
    smallLines(g, m, m + 410, W - 2 * m, 5, 22, 14); barcode(g, m, H - m - 70, W - 2 * m, 60); },
  'Визовый центр': (g, W, H, m) => { fitTitle(g, 'Визовый центр', m, m + 52, W - 2 * m); g.fillStyle = '#6d675c'; g.font = '500 15px Manrope'; g.fillText('электронная очередь · талон', m, m + 84);
    g.fillStyle = '#16171a'; g.font = '800 150px Manrope'; g.textAlign = 'center'; g.fillText('A042', W / 2, m + 280); g.font = '600 20px "JetBrains Mono Variable"'; g.fillText('14.06 · 10:24 · окно 7', W / 2, m + 328); g.textAlign = 'left';
    g.strokeStyle = '#b9b2a3'; g.setLineDash([4, 6]); g.beginPath(); g.moveTo(m, m + 366); g.lineTo(W - m, m + 366); g.stroke(); g.setLineDash([]); smallLines(g, m, m + 404, W - 2 * m - 170, 6, 22, 14); qr(g, W - m - 150, H - m - 150, 150); },
  'Шенген': (g, W, H, m) => { fitTitle(g, 'Шенген', m, m + 52, W - 2 * m); g.fillStyle = '#6d675c'; g.font = '500 15px Manrope'; g.fillText('визовая марка в паспорте', m, m + 84);
    const x = m - 10, y = m + 116, w = W - 2 * m + 20, h = 330, bg = g.createLinearGradient(x, y, x + w, y + h); bg.addColorStop(0, '#e9d7e3'); bg.addColorStop(0.5, '#dfe9df'); bg.addColorStop(1, '#e6dccb'); g.fillStyle = bg; g.fillRect(x, y, w, h);
    g.strokeStyle = 'rgba(120,80,140,.22)'; g.lineWidth = 1; for (let k = 0; k < 30; k++) { g.beginPath(); for (let px = x; px <= x + w; px += 5) g.lineTo(px, y + 10 + k * 11 + Math.sin(px / 14 + k * 0.6) * 5); g.stroke(); }
    g.fillStyle = '#3a2f4a'; g.font = '800 26px Manrope'; g.fillText('VISA', x + 18, y + 40); g.font = '700 15px "JetBrains Mono Variable"'; g.fillText('SCHENGEN · TYPE C · 01 ENTRY', x + 108, y + 38);
    portrait(g, x + w - 132, y + 60, 112, 142, 1);
    [['VALID FROM', '14.06'], ['UNTIL', '28.06'], ['DURATION', '15 DAYS'], ['SURNAME', 'IVANOVA']].forEach(([l, v], k) => { const fx = x + 18 + (k % 2) * 160, fy = y + 84 + Math.floor(k / 2) * 66; g.fillStyle = '#6a5d74'; g.font = '600 11px "JetBrains Mono Variable"'; g.fillText(l, fx, fy); g.fillStyle = '#1e1a24'; g.font = '700 22px "JetBrains Mono Variable"'; g.fillText(v, fx, fy + 28); });
    g.fillStyle = '#1e1a24'; g.font = '600 17px "JetBrains Mono Variable"'; g.fillText('VCITAIVANOVA<<ANNA<<<<<<<<<<<<<', x + 18, y + h - 46); g.fillText('20130414RUS9004128F2806283<<<<', x + 18, y + h - 20); smallLines(g, m, H - m - 70, W - 2 * m, 3, 22, 14); },
  'Консульство': (g, W, H, m) => { g.strokeStyle = '#6d675c'; g.lineWidth = 2; g.beginPath(); g.arc(W / 2, m + 46, 34, 0, 7); g.stroke(); g.fillStyle = '#6d675c'; g.font = '800 30px Manrope'; g.textAlign = 'center'; g.fillText('★', W / 2, m + 57);
    g.font = '600 13px "JetBrains Mono Variable"'; g.fillText('CONSOLATO GENERALE · MOSCA', W / 2, m + 104); g.textAlign = 'left'; fitTitle(g, 'Консульство', m, m + 170, W - 2 * m);
    g.fillStyle = '#2b2b2b'; g.font = '500 17px Manrope'; ['Уважаемая г-жа Иванова,', 'документы по вашему заявлению приняты', 'к рассмотрению. Решение будет сообщено', 'в визовом центре.'].forEach((t, k) => g.fillText(t, m, m + 220 + k * 28)); smallLines(g, m, m + 360, W - 2 * m, 6, 22, 14);
    stampAt(g, W - m - 96, H - m - 96, 80, ' CONSOLATO GENERALE · ', 'VISTO', 'rgba(120,40,120,.7)', 0.3); signature(g, m + 10, H - m - 40, 140); },
  'Биометрия': (g, W, H, m) => { fitTitle(g, 'Биометрия', m, m + 52, W - 2 * m); g.fillStyle = '#6d675c'; g.font = '500 15px Manrope'; g.fillText('отпечатки пальцев и фото · визовый центр', m, m + 84);
    [[m + 100, m + 260], [W - m - 100, m + 260]].forEach(([x, y], f) => { g.strokeStyle = 'rgba(40,40,40,.7)'; g.lineWidth = 2.2; for (let k = 1; k < 16; k++) { g.beginPath(); g.ellipse(x, y + k * 1.5, k * 5.4, k * 7.2, (f ? 0.15 : -0.1), Math.PI * (0.05 + (k % 3) * 0.02), Math.PI * (1.95 - (k % 4) * 0.03)); g.stroke(); }
      g.fillStyle = '#6d675c'; g.font = '600 13px "JetBrains Mono Variable"'; g.textAlign = 'center'; g.fillText(f ? 'ПРАВЫЙ' : 'ЛЕВЫЙ', x, y + 150); g.textAlign = 'left'; });
    field(g, 'Дата сдачи', '14.06, 10:40', m, m + 470, W - 2 * m); smallLines(g, m, H - m - 46, W - 2 * m, 2, 22, 14); },
};
function cover(word, tone) {
  const W = 512, H = 717, m = 40, [c, g] = canvas2d(W, H); paperBase(g, W, H, tone);
  (DOC_FACES[word] || ((g2) => { fitTitle(g2, word, m, m + 52, W - 2 * m); smallLines(g2, m, m + 120, W - 2 * m, 18); }))(g, W, H, m);
  return tex(c);
}
// k = 2 draws it twice as sharp: only for the one print shown big in «разобрали за вас»
function print(img, title, price, k = 1) {
  const W = 600 * k, H = 750 * k, [c, g] = canvas2d(W, H), b = 34 * k; g.fillStyle = '#f3f0e8'; g.fillRect(0, 0, W, H);
  const iw = W - 2 * b, ih = H - b - 150 * k, s = Math.max(iw / img.width, ih / img.height);
  g.imageSmoothingQuality = 'high';
  g.save(); g.beginPath(); g.rect(b, b, iw, ih); g.clip(); g.drawImage(img, b + (iw - img.width * s) / 2, b + (ih - img.height * s) / 2, img.width * s, img.height * s); g.restore();
  g.fillStyle = '#1b1b1d'; g.font = `800 ${54 * k}px "Manrope Variable"`; g.fillText(title, b, H - 78 * k);
  g.fillStyle = '#8a5a2e'; g.font = `600 ${34 * k}px "Manrope Variable"`; g.fillText(price || 'цена по звонку', b, H - 32 * k);
  return tex(c);
}
// the back of a service sheet: price, term, what is needed
// text that wraps by words into at most `max` lines (the last one cut with «…»); returns the y after it
function wrap(g, text, x, y, w, lh, max) {
  const words = String(text).split(' '); let line = '', n = 0;
  for (let k = 0; k < words.length; k++) {
    const t = line ? line + ' ' + words[k] : words[k];
    if (g.measureText(t).width <= w || !line) { line = t; continue; }
    if (n === max - 1) { while (g.measureText(line + '…').width > w && line) line = line.slice(0, -1); g.fillText(line.trimEnd() + '…', x, y + n * lh); return y + (n + 1) * lh; }
    g.fillText(line, x, y + n * lh); n++; line = words[k];
  }
  if (line) { while (g.measureText(line).width > w && line.length > 1) line = line.slice(0, -2) + '…'; g.fillText(line, x, y + n * lh); n++; }
  return y + n * lh;
}
// a title: the biggest size from `size` down that fits in two lines
function titleWrap(g, text, x, y, w, size, min = 30) {
  let sz = size; const lines = () => { g.font = `800 ${sz}px "Manrope Variable"`; let n = 1, line = ''; for (const wd of text.split(' ')) { const t = line ? line + ' ' + wd : wd; if (g.measureText(t).width > w && line) { n++; line = wd; } else line = t; } return n; };
  while (sz > min && (lines() > 2 || text.split(' ').some((wd) => g.measureText(wd).width > w))) sz -= 2;
  g.font = `800 ${sz}px "Manrope Variable"`; return wrap(g, text, x, y + sz * 0.8, w, sz * 1.02, 2) - sz * 0.2;
}
// the back of a service sheet: price, term, what is needed (everything wraps inside the sheet)
function back(svc, W = 600, H = 750) {
  const [c, g] = canvas2d(W, H), m = 44, wide = W > H, w = W - 2 * m; g.fillStyle = '#282c34'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#c678dd'; g.font = '600 26px "JetBrains Mono Variable"'; wrap(g, '// ' + svc.t.toLowerCase(), m, m + 28, w, 30, 1);
  g.fillStyle = '#d7dae0'; let y = titleWrap(g, svc.t, m, m + 52, w, wide ? 54 : 62);
  g.fillStyle = '#d19a66'; g.font = `600 ${wide ? 38 : 46}px "JetBrains Mono Variable"`; y = wrap(g, svc.p || 'цена по звонку', m, y + (wide ? 44 : 54), w, 50, 1);
  g.fillStyle = '#56b6c2'; g.font = `400 ${wide ? 24 : 27}px "JetBrains Mono Variable"`; y = wrap(g, svc.term, m, y + 8, w, wide ? 30 : 34, wide ? 2 : 3);
  if (!wide) {
    g.fillStyle = '#5c6370'; g.font = '400 25px "JetBrains Mono Variable"'; g.fillText('что нужно:', m, y + 44); y += 92;
    g.font = '500 29px Manrope';
    for (const d of DOCS[svc.kind]) { if (y > H - m - 80) break; g.fillStyle = '#98c379'; g.fillText('✓', m, y); g.fillStyle = '#abb2bf'; wrap(g, d, m + 40, y, w - 40, 34, 1); y += 44; }
  }
  g.fillStyle = '#61afef'; g.font = `600 ${wide ? 28 : 30}px "JetBrains Mono Variable"`; g.fillText(wide ? 'нажмите — оформим →' : 'нажмите — соберём →', m, H - m);
  return tex(c);
}
// the tick
function tickTex() { const S = 128, [c, g] = canvas2d(S, S); g.fillStyle = '#98c379'; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill();
  g.strokeStyle = '#1d2026'; g.lineWidth = 14; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(36, 66); g.lineTo(56, 86); g.lineTo(94, 44); g.stroke(); return tex(c); }
// a service as a contract: number and place, the title, numbered clauses, the signatures
function contractDoc(title, term, price, k) {
  const W = 600, H = 750, [c, g] = canvas2d(W, H), m = 44; g.fillStyle = '#f6f2e8'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#1b1b1d'; g.textAlign = 'center'; g.font = '800 34px Manrope'; g.fillText('ДОГОВОР № ' + (2013 + k) + '-' + String(100 + k * 7), W / 2, m + 36);
  g.font = '500 20px "JetBrains Mono Variable"'; g.fillStyle = '#6b6457'; g.textAlign = 'left'; g.fillText('г. Москва', m, m + 80); g.textAlign = 'right'; g.fillText('BestVisa', W - m, m + 80); g.textAlign = 'left';
  g.fillStyle = '#1b1b1d'; let sz = 50; g.font = `800 ${sz}px "Manrope Variable"`; while (sz > 28 && g.measureText(title).width > W - 2 * m) { sz -= 2; g.font = `800 ${sz}px "Manrope Variable"`; } g.fillText(title, m, m + 150);
  const lines = (txt, y, max) => { g.font = '500 22px Manrope'; let line = '', n = 0; for (const w of txt.split(' ')) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > W - 2 * m - 34 && line) { g.fillText(line, m + 34, y + n * 30); line = w; n++; if (n >= max) return n; } else line = t; } g.fillText(line, m + 34, y + n * 30); return n + 1; };
  g.fillStyle = '#3c3a35'; g.font = '700 22px Manrope'; g.fillText('1.', m, m + 214); let n = lines('Предмет договора: ' + term + '.', m + 214, 3);
  let y = m + 214 + n * 30 + 22; g.font = '700 22px Manrope'; g.fillText('2.', m, y); lines('Стоимость: ' + (price || 'назовём на звонке') + '.', y, 2);
  g.fillStyle = '#d5cdbd'; for (let k2 = 0; k2 < 5; k2++) g.fillRect(m, y + 60 + k2 * 26, W - 2 * m - (k2 === 4 ? 160 : 0), 3);
  g.fillStyle = '#6b6457'; g.font = '500 18px "JetBrains Mono Variable"'; g.fillText('Исполнитель', m, H - 92); g.fillText('Заказчик', W / 2 + 10, H - 92);
  g.fillStyle = '#1b1b1d'; g.fillRect(m, H - 58, W / 2 - m - 30, 2); g.fillRect(W / 2 + 10, H - 58, W / 2 - m - 10, 2);
  g.strokeStyle = '#2c4a6b'; g.lineWidth = 3; g.beginPath(); g.moveTo(m + 10, H - 66); g.bezierCurveTo(m + 50, H - 100, m + 80, H - 40, m + 130, H - 76); g.stroke(); // the executor's signature
  return tex(c);
}
function tile(title, price, k, label = 'Виза') {
  const W = 600, H = 750, [c, g] = canvas2d(W, H), b = 34, C = ['#61afef', '#c678dd', '#56b6c2', '#d19a66', '#98c379', '#e06c75'][k % 6];
  g.fillStyle = '#f3f0e8'; g.fillRect(0, 0, W, H); g.fillStyle = C; g.fillRect(b, b, W - 2 * b, H - b - 150);
  g.fillStyle = 'rgba(29,32,38,.85)'; g.font = '800 120px Manrope'; let sz = 120; while (sz > 40 && g.measureText(title).width > W - 2 * b - 40) { sz -= 6; g.font = `800 ${sz}px "Manrope Variable"`; }
  g.fillText(title, b + 20, H - 190); g.fillStyle = '#1b1b1d'; g.font = '800 54px Manrope'; g.fillText(label, b, H - 78);
  g.fillStyle = '#8a5a2e'; g.font = '600 34px Manrope'; g.fillText(price || 'цена по звонку', b, H - 32); return tex(c);
}
// a passport service as the passport itself: see PASS_W above
const HAND = '"Bradley Hand","Segoe Script","Snell Roundhand","Comic Sans MS",cursive', INK = '#23408a';
function passportDoc() {
  const W = PASS_W, H = PASS_H, [c, g] = canvas2d(W, H);
  g.beginPath(); g.roundRect(0, 0, W, H, 28); g.clip(); g.drawImage(PASS_IMG, 0, 0, W, H); return tex(c);
}
// the slip: only its top part shows above the cover, so the text sits there
function slipTex(title, price, term) {
  const W = 420, H = Math.round(420 * SLIP_H / SLIP_W), [c, g] = canvas2d(W, H); paperBase(g, W, H, '#f8f5ec');
  g.fillStyle = '#7d776b'; g.font = '600 14px "JetBrains Mono Variable"'; g.fillText('BESTVISA · КВИТАНЦИЯ', 22, 30);
  g.fillStyle = '#16171a'; let sz = 38; g.font = `800 ${sz}px "Manrope Variable"`; while (sz > 24 && g.measureText(title).width > W - 44) { sz -= 2; g.font = `800 ${sz}px "Manrope Variable"`; } g.fillText(title, 22, 74);
  g.fillStyle = '#5c574d'; g.font = '500 19px Manrope'; wrap(g, term.split(',')[0], 22, 104, W - 44, 22, 1);
  g.fillStyle = '#8a3a1a'; g.font = '800 28px Manrope'; g.fillText(price || 'цена по звонку', 22, 144);
  return tex(c);
}
// an ID card (Карта АТЭС, ВНЖ): landscape plastic, a light guilloche-like ground, a photo field, a chip, fields, MRZ
function idCard(title, term, label) {
  const W = 856, H = 540, [c, g] = canvas2d(W, H), m = 36, r = 34;
  g.beginPath(); g.roundRect(0, 0, W, H, r); g.clip();
  const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#e3ecf3'); bg.addColorStop(1, '#cfdbe6'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(97,175,239,.18)'; g.lineWidth = 1.5; for (let k = 0; k < 26; k++) { g.beginPath(); for (let x = 0; x <= W; x += 8) g.lineTo(x, 60 + k * 18 + Math.sin(x / 40 + k) * 9); g.stroke(); }
  g.fillStyle = '#2c4a6b'; g.fillRect(0, 0, W, 86); g.fillStyle = '#e3ecf3'; g.font = '700 36px Manrope'; g.fillText(label, m, 56);
  g.font = '500 20px "JetBrains Mono Variable"'; g.textAlign = 'right'; g.fillText('BestVisa', W - m, 54); g.textAlign = 'left';
  g.save(); g.beginPath(); g.roundRect(m, 116, 190, 240, 14); g.clip(); portrait(g, m, 116, 190, 240); g.restore();   // the photo field
  const cg = g.createLinearGradient(0, 0, 0, 60); cg.addColorStop(0, '#e8c77a'); cg.addColorStop(1, '#b8913f'); g.fillStyle = cg; g.beginPath(); g.roundRect(W - m - 96, 116, 96, 72, 12); g.fill(); // the chip
  g.strokeStyle = 'rgba(80,60,20,.45)'; g.lineWidth = 2; [[W - m - 96, 152, W - m, 152], [W - m - 48, 116, W - m - 48, 188]].forEach(([a, b, x, y]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(x, y); g.stroke(); });
  const fx = m + 222; g.fillStyle = '#5b7085'; g.font = '500 20px "JetBrains Mono Variable"'; g.fillText('Услуга', fx, 140);
  g.fillStyle = '#1b2530'; g.font = '800 50px Manrope'; let sz = 50; while (sz > 26 && g.measureText(title).width > W - fx - m - 110) { sz -= 2; g.font = `800 ${sz}px "Manrope Variable"`; } g.fillText(title, fx, 192);
  g.fillStyle = '#5b7085'; g.font = '500 20px "JetBrains Mono Variable"'; g.fillText('Условия', fx, 250);
  g.fillStyle = '#1b2530'; g.font = '600 24px Manrope'; const words = term.split(' '); let line = '', y = 284;
  for (const w of words) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > W - fx - m && line) { g.fillText(line, fx, y); line = w; y += 30; } else line = t; } g.fillText(line, fx, y);
  g.fillStyle = '#5b7085'; g.font = '500 24px "JetBrains Mono Variable"'; g.fillText('<<BESTVISA<<MOSCOW<TVERSKAYA<20<<<<<<<<<<', m, H - 70); g.fillText('2013<<RUS<<CARD<<<<<<<<<<<<<<<<<<<<<<<<', m, H - 36);
  const t2 = tex(c); return t2;
}
// a bank card (Карты иностранных банков): dark plastic, chip, number, holder
function bankCard(title, term) {
  const W = 856, H = 540, [c, g] = canvas2d(W, H), m = 48;
  g.beginPath(); g.roundRect(0, 0, W, H, 34); g.clip();
  const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#2c313a'); bg.addColorStop(0.6, '#3b3552'); bg.addColorStop(1, '#5a3f6b'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(198,120,221,.25)'; g.beginPath(); g.arc(W - 120, 90, 220, 0, 7); g.fill();
  const cg = g.createLinearGradient(0, 0, 0, 70); cg.addColorStop(0, '#e8c77a'); cg.addColorStop(1, '#b8913f'); g.fillStyle = cg; g.beginPath(); g.roundRect(m, 150, 110, 82, 14); g.fill();
  g.fillStyle = '#d7dae0'; g.font = '600 46px "JetBrains Mono Variable"'; g.fillText('5469 •••• •••• 2013', m, 320);
  g.font = '500 22px "JetBrains Mono Variable"'; g.fillStyle = '#abb2bf'; g.fillText(term.toUpperCase().slice(0, 44), m, 372);
  g.fillStyle = '#d7dae0'; g.font = '800 40px Manrope'; g.fillText(title, m, H - 60);
  g.fillStyle = '#e5c07b'; g.font = '700 30px Manrope'; g.textAlign = 'right'; g.fillText('BestVisa', W - m, 90); g.textAlign = 'left';
  return tex(c);
}
const load = (src) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; });

const sheets = [];
// the soft shadow under a sheet: one blurred rectangle texture for all, a plane behind each sheet (its child, so it
// follows wind, hover and flip; seen only from the front, so a flipped sheet hides it)
const SHADOW = (() => {
  const [c, g] = canvas2d(160, 192);
  g.shadowColor = 'rgba(8,10,16,.6)'; g.shadowBlur = 22; g.shadowOffsetX = 1000; g.fillStyle = '#000'; g.fillRect(28 - 1000, 28, 104, 136);
  return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false });
})();
// and a tight, darker contact shadow right under the edge, as where paper lies on paper; it fades as the sheet lifts
const SHADOW_C = (() => {
  const [c, g] = canvas2d(160, 192);
  g.shadowColor = 'rgba(8,10,16,.55)'; g.shadowBlur = 7; g.shadowOffsetX = 1000; g.fillStyle = '#000'; g.fillRect(12 - 1000, 12, 136, 168);
  return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false });
})();
const EDGE = new THREE.MeshStandardMaterial({ color: '#e3dccb', roughness: 1 }), EDGE_CARD = new THREE.MeshStandardMaterial({ color: '#eef0f2', roughness: 0.35 }),
  EDGE_BANK = new THREE.MeshStandardMaterial({ color: '#2c2b35', roughness: 0.35 }), EDGE_PASS = new THREE.MeshStandardMaterial({ color: '#efe8d6', roughness: 0.95 }); // a passport's edge: its pages
// look: the material of the face — paper relief (normal), gloss (rough, rm: a roughness map), metal (metal, mm), the
// edges (edge). Paper by default: the grain relief, matte
function add(geo, front, backMap, base, svc, word, look = {}) {
  const nrm = look.normal === undefined ? PAPER[0] : look.normal, ns = look.ns || 0.6;
  const fm = new THREE.MeshStandardMaterial({ map: front, roughness: look.rough ?? 0.9, metalness: look.metal ?? 0, normalMap: nrm, normalScale: new THREE.Vector2(ns, ns),
    roughnessMap: look.rm || null, metalnessMap: look.mm || null, envMapIntensity: look.env ?? 0.55 });
  const bm = new THREE.MeshStandardMaterial({ ...(backMap ? { map: backMap } : { color: '#ece6d8' }), roughness: 0.9, normalMap: look.edge ? null : PAPER[0], normalScale: new THREE.Vector2(0.5, 0.5), envMapIntensity: 0.5 });
  const dim = Math.max(0.5, Math.min(1, 1 + base.z * 0.055)); fm.color.multiplyScalar(dim); bm.color.multiplyScalar(dim); fm.envMapIntensity *= dim; bm.envMapIntensity *= dim;
  const E = look.edge || EDGE, m = new THREE.Mesh(geo, [E, E, E, E, fm, bm]); scene.add(m);
  geo.computeBoundingBox(); const bb = geo.boundingBox, w = bb.max.x - bb.min.x, h = bb.max.y - bb.min.y;
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.54, h * 1.41), SHADOW); sh.position.set(0.09, -0.13, bb.min.z - 0.1); m.add(sh);
  const ct = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.12, h * 1.1), SHADOW_C); ct.position.set(0.025, -0.04, bb.min.z - 0.04); m.add(ct);
  const s = { mesh: m, base, svc, word, i: sheets.length, k: 0, flip: 0, wind: new THREE.Vector3(), windV: new THREE.Vector3(), from: null, tick: null, shW: sh, shC: ct };
  m.userData.s = s; sheets.push(s); return s;
}
const placed = [];
function spot(i, near) {
  for (let tries = 0; tries < 4000; tries++) {
    const k = i * 31 + tries * 7, wide = true, x = (wide ? -12 + rnd(k, 1) * 24 : -5 + rnd(k, 1) * 10), y = (wide ? -8 + rnd(k, 2) * 16 : -4.2 + rnd(k, 2) * 8.4),
      z = near ? -1 + rnd(k, 3) * 3 : (i >= 100 ? (i % 3 === 0 ? -3.5 + rnd(k, 3) * 2.5 : -13 + rnd(k, 3) * 6) : -3 + rnd(k, 3) * 3.5), r = near || i < 100 ? 1.35 : 1.05;
    if (i >= 100) { const X = -18 + rnd(k, 1) * 36, Y = -12 + rnd(k, 2) * 24; if (placed.some((p) => Math.hypot(p.x - X, p.y - Y) < (p.r + r) * (Math.abs(p.z - z) < 2.5 ? 0.95 : 0.45))) continue; const pp = { x: X, y: Y, z, r }; placed.push(pp); return pp; }
    if (placed.some((p) => Math.hypot(p.x - x, p.y - y) < (p.r + r) * (Math.abs(p.z - z) < 2.5 ? 0.95 : 0.45))) continue;
    const pp = { x, y, z, r }; placed.push(pp); return pp;
  }
  return { x: 6, y: 0, z: -6, r: 1 };
}

let passport = null, TICK = null;
const HEX = { x: 1.95, y: 2.1 }, GRID = { x: 0, y: 0 };
async function build() {
  await Promise.all([document.fonts.load('800 40px Manrope', 'Анкета Bv'), document.fonts.load('500 22px Manrope', 'Москва'), document.fonts.load('600 34px Manrope', 'от ₽ 9'),
    document.fonts.load('600 26px "JetBrains Mono Variable"', 'что нужно ✓')]); await document.fonts.ready;
  const imgs = await Promise.all(ALL.map((s) => (s[6] ? load(s[6]) : null)));
  PASS_IMG = await load('/media/passport-cover.png'); passMaps(PASS_IMG);
  APPLICANT = await load('/media/applicant.jpg');
  // hex cells nearest the middle first, so the photo services sit in the centre (as apps on the Apple Watch grid)
  const cells = [];
  for (let r = -7; r <= 7; r++) for (let c = -9; c <= 9; c++) cells.push({ x: c * HEX.x + (r & 1 ? HEX.x / 2 : 0), y: r * HEX.y });
  cells.sort((a, b) => Math.hypot(a.x, a.y * 0.9) - Math.hypot(b.x, b.y * 0.9));
  const placedCells = [];
  ALL.forEach(([t, p, term, type, page, kind], i) => {
    const svc = { i, t, p, term, page, kind, type }, c0 = cells[i];
    const cell = { x: c0.x + (rnd(i, 40) - 0.5) * HEX.x * 0.5, y: c0.y + (rnd(i, 41) - 0.5) * HEX.y * 0.42, z: (rnd(i, 42) - 0.5) * 2.4, s: 0.82 + rnd(i, 43) * 0.36 };
    // sheets that overlap on screen sit clearly one above the other: at least 0.45 apart in depth, so a tilted sheet
    // never cuts through its neighbour and every sheet reads on its own
    for (let pass = 0; pass < 6; pass++) {
      const clash = placedCells.find((o) => Math.abs(o.x - cell.x) < 1.55 && Math.abs(o.y - cell.y) < 1.9 && Math.abs(o.z - cell.z) < 0.45);
      if (!clash) break; cell.z = clash.z + (cell.z >= clash.z ? 0.5 : -0.5);
    }
    placedCells.push(cell);
    const isId = /АТЭС|ВНЖ/.test(t), isBank = /банков/.test(t), card = isId || isBank;
    const face = type === 'country' ? (imgs[i] ? print(imgs[i], t, p) : tile(t, p, i)) : type === 'passport' ? passportDoc()
      : isId ? idCard(t, term, /АТЭС/.test(t) ? 'КАРТА АТЭС · APEC' : 'ВИД НА ЖИТЕЛЬСТВО') : isBank ? bankCard(t, term) : contractDoc(t, term, p, i);
    const pass = type === 'passport', curl = (rnd(i, 4) - 0.5) * 0.14, corner = rnd(i, 44) < 0.3 ? 0.3 + rnd(i, 45) * 0.4 : 0;
    // the form per type: a plastic card is stiff and thicker, a passport is a booklet, a contract is folded in three,
    // a photo print may lift a corner; the material per type: glossy photo, plastic, embossed leather with gold foil
    const geo = card ? bent(1.45, 0.915, curl * 0.4, { d: 0.035 }) : pass ? bent(PASS_SW, PASS_SH, curl * 0.3, { d: 0.06 })
      : type === 'country' ? bent(1, 1.25, curl, { corner, cx: rnd(i, 46) < 0.5 ? 1 : -1, cy: rnd(i, 47) < 0.5 ? 1 : -1 }) : bent(1, 1.25, curl * 0.5, { fold: 2 });
    const look = card ? { normal: null, rough: isBank ? 0.38 : 0.3, metal: isBank ? 0.12 : 0, edge: isBank ? EDGE_BANK : EDGE_CARD }
      : pass ? { normal: PASS_RELIEF, ns: 0.9, rough: 1, metal: 1, rm: PASS_RM, mm: PASS_RM, edge: EDGE_PASS }
      : type === 'country' ? { normal: PAPER[0], ns: 0.3, rough: 1, rm: PRINT_ROUGH, env: 0.22 } /* a photo facing the camera mirrors the whole studio: weaker reflections keep it from washing out (mean 170 → ~145, deep shadows back) */ : { normal: PAPER[2], ns: 0.7 };
    const sh = add(geo, face, card ? back(svc, 856, 540) : back(svc),
      { x: cell.x, y: cell.y, z: cell.z, rx: (rnd(i, 5) - 0.5) * 0.16, ry: (rnd(i, 6) - 0.5) * 0.22, rz: (rnd(i, 7) - 0.5) * 0.5, s: 1.45 * cell.s }, svc, undefined, look); // the tilt stays mostly in the screen's plane (rz)
    sh.grid = cell; sh.dims = card ? [1.45, 0.915] : pass ? [PASS_SW, PASS_SH + SLIP_OUT] : [1, 1.25]; if (type === 'country' && imgs[i]) sh.photo = imgs[i];
    if (card || pass) { sh.mesh.material[4].alphaTest = 0.5; sh.mesh.material[4].needsUpdate = true; } /* the rounded corners of the plastic and of the passport */
    if (pass) { // the slip, between the covers (in the middle of the booklet's thickness), sticking out at the top
      const dim = Math.max(0.5, Math.min(1, 1 + cell.z * 0.055)), sm = new THREE.MeshStandardMaterial({ map: slipTex(t, p, term), roughness: 0.9, normalMap: PAPER[0], normalScale: new THREE.Vector2(0.5, 0.5), envMapIntensity: 0.5 * dim, side: THREE.DoubleSide });
      sm.color.multiplyScalar(dim); const sl = new THREE.Mesh(new THREE.PlaneGeometry(SLIP_W, SLIP_H), sm);
      sl.position.set(-0.06, PASS_SH / 2 + SLIP_OUT - SLIP_H / 2, 0); sl.rotation.z = 0.035; sh.mesh.add(sl);
    }
    GRID.x = Math.max(GRID.x, Math.abs(cell.x)); GRID.y = Math.max(GRID.y, Math.abs(cell.y));
  });
  for (let j = 0; j < 58; j++) {
    const pos = spot(100 + j, false), word = WORDS[j % WORDS.length], tone = TONES[j % 9 === 4 ? 4 : j % 4];
    const fold = j % 5 === 1 ? 1 : j % 5 === 3 ? 2 : 0, corner = j % 4 === 2 ? 0.4 + rnd(j, 18) * 0.5 : 0;
    add(bent(1, 1.4, (rnd(j, 14) - 0.5) * (fold ? 0.12 : 0.3), { fold, corner, cx: rnd(j, 19) < 0.5 ? 1 : -1, cy: rnd(j, 20) < 0.5 ? 1 : -1 }), cover(word, tone), null, { ...pos, rx: (rnd(j, 15) - 0.5) * 0.6, ry: (rnd(j, 16) - 0.5) * 1.2, rz: (rnd(j, 17) - 0.5) * 0.6, s: 1.3 }, null, word, { normal: PAPER[j % 7 === 5 && !fold ? 3 : fold], ns: 0.75 }); // the relief's creases match the folds
  }
  sheets.filter((s) => s.svc).forEach(proxyFor);
  passport = sheets.find((s) => s.svc && s.svc.kind === 'pass');
  TICK = tickTex();
  if (!still) storm();
  wake();
}

// ---- effect 1: the storm ----
let ST = null; // { t0 }
function storm() {
  ST = { t0: now() };
  sheets.forEach((s, i) => {
    const a = i * 0.9 + rnd(i, 30) * 2, r = 9 + rnd(i, 31) * 7;
    s.from = { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.6, z: -14 + rnd(i, 32) * 26, rx: (rnd(i, 33) - 0.5) * 8, ry: (rnd(i, 34) - 0.5) * 8, rz: (rnd(i, 35) - 0.5) * 8, delay: rnd(i, 36) * 0.7 };
  });
  wake();
}

// ---- effect 2: wind from the pointer ----
const wp = new THREE.Vector3(), plane0 = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), ray = new THREE.Raycaster(), ptr = new THREE.Vector2(9, 9);
// the pointer's position on the paper plane and its velocity, both smoothed in the frame (no sudden kicks)
let windPos = null, rawPos = null, rawVel = new THREE.Vector2(), flow = new THREE.Vector2(), lastWP = null, lastWT = 0;
function blow(cx, cy) {
  ptr.set((cx / innerWidth) * 2 - 1, -(cy / innerHeight) * 2 + 1); ray.setFromCamera(ptr, camera);
  if (!ray.ray.intersectPlane(plane0, wp)) return;
  const t = now();
  if (lastWP && t - lastWT < 0.15) { const dt = Math.max(0.008, t - lastWT); rawVel.set((wp.x - lastWP.x) / dt, (wp.y - lastWP.y) / dt); if (rawVel.length() > 10) rawVel.setLength(10); }
  if (rawVel.length() < 5) rawVel.set(0, 0); // a slow pointer is no gust: the papers stay and nothing is drawn
  lastWP = wp.clone(); lastWT = t; rawPos = wp.clone(); if (!windPos) windPos = wp.clone();
  return rawVel.lengthSq() > 0 || flow.lengthSq() > 0;
}

// ---- effect 4: collect ----
let CL = null; // { svc, t0, docs:[sheet], print }; each sheet eases into or out of its role on its own clock
let restW = 0; // how far the rest of the cloud has stepped back
const doneEl = root.querySelector('#sh-done');
function collect(svc) {
  if (CL && CL.svc === svc) return;
  const used = new Set(), docs = DOCS[svc.kind].map((w) => { const s = sheets.find((x) => x.word === w && !used.has(x)); if (s) used.add(s); return s; }).filter(Boolean);
  docs.forEach((d) => { if (!d.tick) { d.tick = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.26), new THREE.MeshBasicMaterial({ map: TICK, transparent: true, depthWrite: false, depthTest: false })); d.tick.renderOrder = 10; d.tick.position.set(0.37, 0.6, 0.06); /* drawn over the paper: the sheet is bent, a flat tick would sink into its curve */ d.mesh.add(d.tick); d.tick.scale.setScalar(0.001); } });
  const t0 = now(); docs.forEach((d, k) => { if (!d.ticked) d.tickAt = t0 + 0.75 + k * 0.12; });
  if (CL) sharp(CL.print, false);
  CL = { svc, t0, docs, print: sheets.find((s) => s.svc === svc) }; markSel(svc.i);
  if (!phone()) { sharp(CL.print, true); root.classList.add('narrow'); }
  root.querySelector('#sh-dT').textContent = svc.type === 'passport' ? `Загранпаспорт, ${svc.t.toLowerCase()} — соберём всё сами` : svc.type === 'service' ? `${svc.t} — оформим за вас` : `Виза: ${svc.t} — бумаги соберём мы`;
  root.querySelector('#sh-dP').innerHTML = phone() ? `${docs.length} документов, запись на подачу и сопровождение до результата. <b>${svc.p || 'цена по звонку'}</b> · ${svc.term}` : `${docs.length} документов, запись на подачу и сопровождение до результата. Детали и точную цену назовём на звонке.`;
  root.querySelector('#sh-dPr').textContent = svc.p || 'цена по звонку'; root.querySelector('#sh-dPr').classList.toggle('noprice', !svc.p); root.querySelector('#sh-dTerm').textContent = svc.term || 'срок назовём на звонке';
  const nd = docs.length, word = nd % 10 === 1 && nd % 100 !== 11 ? 'документ' : [2, 3, 4].includes(nd % 10) && ![12, 13, 14].includes(nd % 100) ? 'документа' : 'документов';
  root.querySelector('#sh-dN').textContent = `${nd} ${word}, пример набора`;
  root.querySelector('#sh-dDocs').innerHTML = docs.map((d) => `<li>${d.word}</li>`).join('');
  layoutDone();
  root.querySelector('#sh-dGo').href = '/uslugi/' + svc.page + '/';
  doneEl.classList.add('on');
  setHover(null); wake();
}
function release() { if (!CL) return; sharp(CL.print, false); CL = null; markSel(-1); doneEl.classList.remove('on'); root.classList.remove('narrow'); wake(); }
// the big print in «разобрали за вас» (desktop): a twice-as-sharp face while it is shown; the rest of the time the
// cloud keeps its small faces (memory)
function sharp(s, on) {
  if (!s || !s.photo) return;
  const mat = s.mesh.material[4];
  if (on && !s.lo) { s.lo = mat.map; mat.map = print(s.photo, s.svc.t, s.svc.p, 2); }
  else if (!on && s.lo) { mat.map.dispose(); mat.map = s.lo; s.lo = null; }
}
// the scene's area right of the column
// (the column's target edge, not its rect: it may still be narrowing or widening)
function area() { const L = phone() ? 0 : 14 + parseFloat(getComputedStyle(root).getPropertyValue('--colw')); return { L, W: innerWidth - L }; }
function layoutDone() {
  if (phone()) { doneEl.style.left = doneEl.style.width = ''; return; }
  const a = area(); doneEl.style.left = a.L + 16 + 'px'; doneEl.style.width = a.W - 32 + 'px';
}
// the free band above the card (screen px), where the photo and the papers go
function upper() { return { top: innerHeight * 0.05, bot: innerHeight - 16 - doneEl.offsetHeight - 18 }; }
addEventListener('resize', () => CL && layoutDone());
// a screen point at depth z → world (the camera looks straight; the view is offset by the column)
function toWorld(px, py, z) { const w = (2 * (CAM_Z - z) * Math.tan(Math.PI / 12)) / innerHeight, cx = innerWidth / 2 + (phone() ? 0 : 210); return { x: (px - cx) * w, y: (innerHeight / 2 - py) * w, w }; }
root.querySelector('#sh-doneX').addEventListener('click', release);

// ---- effect 5: the call ----
let PL = null; // { t0, at: Vector3 }
const toast = root.querySelector('#sh-toast');
const paperPlane = (() => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.9, -0.55, 0, -0.5, 0, 0.06, -0.35, 0, 0, 0.9, 0, 0.06, -0.35, 0.55, 0, -0.5, 0, 0, 0.9, 0, -0.16, -0.4, 0, 0.06, -0.35], 3));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#f3f0e8', side: THREE.DoubleSide, flatShading: true, roughness: 0.8 }));
  m.visible = false; scene.add(m); return m;
})();
root.querySelectorAll('.call').forEach((a) => a.addEventListener('click', (e) => {
  if (PL) return; /* the tel: link still dials */
  release(); const r = a.getBoundingClientRect(), col = root.querySelector('.col').getBoundingClientRect();
  const sx = phone() ? r.left + r.width / 2 : Math.max(r.left + r.width / 2, col.right + 90), sy = phone() ? r.top - 40 : r.top + r.height / 2;
  ptr.set((sx / innerWidth) * 2 - 1, -(sy / innerHeight) * 2 + 1); ray.setFromCamera(ptr, camera);
  const at = new THREE.Vector3(); ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 0, 1), -4), at);
  PL = { t0: now(), at }; if (still) { toast.classList.add('on'); setTimeout(() => toast.classList.remove('on'), 2500); PL = null; return; }
  wake();
}));

// ---- hover (desktop), effect 3 flip ----
const tip = root.querySelector('#sh-tip');
let hover = null;
// edge panning: the pointer near an edge of the cloud's area slides the whole cloud that way (faster the closer it is)
const pan = { x: 0, y: 0, vx: 0, vy: 0, ex: 0, ey: 0, drag: null, moved: false, snap: null }, EDGE_PX = 130;
if (location.search.includes('debug')) window.__dbg = { pan, get GRID() { return GRID; }, get sheets() { return sheets; }, wake: () => wake(), collect: (svc) => collect(svc), state: () => ({ flow: flow.toArray(), rawVel: rawVel.toArray(), maxWind: Math.max(...sheets.map((x) => x.wind.length() + x.windV.length())), hover: hover && hover.svc.t, restW }) };
const wpp = () => (2 * CAM_Z * Math.tan(Math.PI / 12)) / innerHeight; // world units per screen pixel at the grid's depth
function edgeOf(e) {
  if (phone() || CL || PL || pan.drag || (e.target.closest && e.target.closest('.col, .done'))) { pan.ex = pan.ey = 0; return; }
  const left = root.querySelector('.col').getBoundingClientRect().right, f = (d) => Math.pow(Math.max(0, 1 - d / EDGE_PX), 2);
  pan.ex = f(innerWidth - e.clientX) - f(e.clientX - left); pan.ey = f(e.clientY) - f(innerHeight - e.clientY);
}
document.addEventListener('pointerleave', () => { pan.ex = pan.ey = 0; wake(); });
canvas.addEventListener('pointerdown', (e) => { if (CL || PL) return; pan.drag = { x: e.clientX, y: e.clientY, t: now() }; pan.moved = false; pan.snap = null; pan.vx = pan.vy = 0; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => {
  const d = pan.drag; if (!d) return;
  const dx = e.clientX - d.x, dy = e.clientY - d.y, t = now(), w = wpp();
  if (Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) > 0) { pan.x += dx * w; pan.y -= dy * w; }
  const dt = Math.max(0.008, t - d.t); pan.vx = (dx * w) / dt; pan.vy = (-dy * w) / dt;
  if (Math.hypot(dx, dy) > 0) { d.sum = (d.sum || 0) + Math.hypot(dx, dy); if (d.sum > 6) pan.moved = true; }
  d.x = e.clientX; d.y = e.clientY; d.t = t; wake();
});
const endDrag = () => { if (!pan.drag) return; if (now() - pan.drag.t > 0.08) pan.vx = pan.vy = 0; pan.drag = null; wake(); };
canvas.addEventListener('pointerup', endDrag); canvas.addEventListener('pointercancel', endDrag);
canvas.addEventListener('wheel', (e) => { if (CL || PL) return; e.preventDefault(); const w = wpp(); pan.x -= e.deltaX * w; pan.y += e.deltaY * w; pan.snap = null; wake(); }, { passive: false });
// a moving pointer draws nothing by itself: the scene wakes only for a gust, the edge slide or a hover change (setHover)
addEventListener('pointermove', (e) => {
  edgeOf(e);
  tip.style.left = e.clientX + 'px'; tip.style.top = e.clientY + 'px';
  const gust = (!e.target.closest || !e.target.closest('.col, .done')) && blow(e.clientX, e.clientY);
  pick(e); if (gust || pan.ex || pan.ey) wake();
}, { passive: true });
// hover intent: while the pointer sweeps fast across the cloud the sheets stay put (each lift is ~0.5 s of drawing);
// a sheet answers once the pointer slows down or rests on it
let lastPX = 0, lastPY = 0, lastPT = 0, pSpeed = 0, intentT = 0;
function pick(e) {
  const t = performance.now(), v = (Math.hypot(e.clientX - lastPX, e.clientY - lastPY) / Math.max(1, t - lastPT)) * 1000;
  pSpeed = pSpeed * 0.6 + v * 0.4; lastPX = e.clientX; lastPY = e.clientY; lastPT = t;
  clearTimeout(intentT);
  if (pSpeed > 400) { intentT = setTimeout(() => pickNow(e), 90); return; }
  pickNow(e);
}
function pickNow(e) {
  if (phone() || CL || PL || root.querySelector('.col:hover, .done:hover')) return;
  ptr.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ptr, camera);
  const hit = ray.intersectObjects(proxies)[0];
  clearTimeout(leaveT);
  if (hit) setHover(hit.object.userData.s); else if (hover) leaveT = setTimeout(() => setHover(null), 160);
}
let leaveT = 0;
const proxies = [];
// a still, invisible copy of each service sheet's outline at its place in the cloud, a little larger: what the pointer hits
function proxyFor(s) {
  const b = s.base, d = s.dims || [1, 1.25], m = new THREE.Mesh(new THREE.PlaneGeometry(d[0] * 1.08, d[1] * 1.07), new THREE.MeshBasicMaterial({ visible: false }));
  m.position.set(b.x, b.y, b.z); m.rotation.set(b.rx, b.ry, b.rz); m.scale.setScalar(b.s); m.userData.s = s; scene.add(m); proxies.push(m); s.proxy = m;
}
function setHover(s) {
  if (s === hover) return; hover = s; wake();
  canvas.style.cursor = s ? 'pointer' : 'default';
  root.querySelectorAll('#sh-list a[data-i]').forEach((a) => a.classList.toggle('on', !!s && +a.dataset.i === s.svc.i));
  tip.classList.remove('on');
}
// getting to the service page (it is what search engines index): a click on a service — a row of the list, a sheet —
// shows «разобрали за вас»; only «Посмотреть подробнее» in that card opens the page. The rows stay real links, so
// Cmd/Ctrl/Shift/middle click opens the page in a new tab, as any link
canvas.addEventListener('click', (e) => {
  if (pan.moved) { pan.moved = false; return; }
  if (phone()) return;
  if (CL) {
    ptr.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ptr, camera);
    const hit = ray.intersectObjects(sheets.map((x) => x.mesh))[0], s = hit && hit.object.userData.s;
    if (s && s.cw > 0.5) return;
    if (hover && hover.svc !== CL.svc) return collect(hover.svc);
    return;
  }
  if (hover) collect(hover.svc);
});
list.addEventListener('mouseover', (e) => { const a = e.target.closest('a[data-i]'); if (!CL) setHover(a ? sheets.find((s) => s.svc && s.svc.i === +a.dataset.i) : null); });
list.addEventListener('mouseleave', () => !CL && setHover(null));
list.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-i]'); if (!a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const s = sheets.find((x) => x.svc && x.svc.i === +a.dataset.i); if (!s) return;
  e.preventDefault();
  if (phone()) { pan.snap = { x: -s.grid.x, y: -s.grid.y }; choose(s.svc.i); }
  collect(s.svc);
});

// ---- phone: drag the grid; the sheet nearest the middle is the chosen one, its card collects ----
let idx = 0;
const pickEl = root.querySelector('#sh-pick');
function choose(n, dir = 0) {
  idx = (n + ALL.length) % ALL.length;
  const s = sheets.find((x) => x.svc && x.svc.i === idx); if (!s) return;
  hover = s; wake();
  // the menu follows: its row lit and scrolled into view (its category opens if needed)
  if (!qEl.value.trim() && !list.querySelector(`a[data-i="${s.svc.i}"]`)) { const fi = FOLDERS.findIndex((f) => f.rows.some((r) => SHEET_OF(r[0]) === s.svc.i)); if (fi >= 0) { tab = fi; renderList(); } }
  list.querySelectorAll('a[data-i]').forEach((a) => { const on = +a.dataset.i === s.svc.i; a.classList.toggle('on', on); if (on) a.scrollIntoView({ block: 'nearest', inline: 'center' }); });
  root.querySelector('#sh-pkT').textContent = s.svc.t;
  root.querySelector('#sh-pkM').innerHTML = `<b>${s.svc.p || 'цена по звонку'}</b> · ${s.svc.term}`;
  if (dir) { pickEl.style.setProperty('--from', dir > 0 ? '28px' : '-28px'); pickEl.classList.remove('swap'); void pickEl.offsetWidth; pickEl.classList.add('swap'); }
}
canvas.addEventListener('click', (e) => {
  if (!phone() || pan.moved) return;
  ptr.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ptr, camera);
  const hit = ray.intersectObjects(proxies)[0]; if (!hit) return; const s = hit.object.userData.s;
  if (s === hover) { if (!CL || CL.svc !== s.svc) collect(s.svc); }
  else { release(); pan.snap = { x: -s.grid.x, y: -s.grid.y }; wake(); }
});
let pickDx = 0;
pickEl.addEventListener('pointerdown', (e) => { const x = e.clientX; const up = (u) => { pickDx = u.clientX - x; removeEventListener('pointerup', up); }; addEventListener('pointerup', up); });
pickEl.addEventListener('click', (e) => { e.preventDefault(); if (Math.abs(pickDx) > 8 || !hover) return; if (!CL || CL.svc !== hover.svc) collect(hover.svc); });

// ---- the frame: every sheet's pose = its place, then each effect on top ----
const P = new THREE.Vector3(), R = new THREE.Euler();
let running = false, CAM_Z = 16;
function wake() { if (!running) { running = true; requestAnimationFrame(frame); } }
let lastT = 0;
let frames = 0, lastDraw = 0;
function frame(ms) {
  if (ms - lastDraw < 15) { requestAnimationFrame(frame); return; } lastDraw = ms; // at most 60 frames a second, also on 120 Hz screens
  frames++; if (window.__dbg) window.__dbg.frames = frames;
  const t = now(); let busy = false, hoverBusy = false; /* hoverBusy: a sheet lifting or flipping under the pointer */ const dt = Math.min(0.05, lastT ? t - lastT : 0.016); lastT = t;
  // the pan glides: its speed eases toward what the edge asks for, it slows softly at the cloud's limits
  {
    const LX = Math.max(0, GRID.x - 2), LY = Math.max(0, GRID.y - 1.5);
    if (!pan.drag) {
      if (pan.snap) { const a = 1 - Math.exp(-dt * 7); pan.x += (pan.snap.x - pan.x) * a; pan.y += (pan.snap.y - pan.y) * a; if (Math.hypot(pan.snap.x - pan.x, pan.snap.y - pan.y) < 0.003) pan.snap = null; busy = true; }
      else {
        const edgeV = pan.ex || pan.ey, a = 1 - Math.exp(-dt * (edgeV ? 5 : 3.5));
        pan.vx += (-pan.ex * 6 - pan.vx) * a; pan.vy += (pan.ey * 6 - pan.vy) * a;  // the edge asks for a speed; without it, inertia dies out
        pan.x += pan.vx * dt; pan.y += pan.vy * dt;
      }
      // limits: the edge's slide simply stops at the grid's border (a pointer resting at an edge must not keep the scene
      // drawing); after a drag or a flick, past the border the content is pulled back like rubber and then settles
      const cx_ = Math.max(-LX, Math.min(LX, pan.x)), cy_ = Math.max(-LY, Math.min(LY, pan.y)), ox = pan.x - cx_, oy = pan.y - cy_;
      if (pan.ex && ox && Math.sign(ox) === Math.sign(-pan.ex)) { pan.x = cx_; pan.vx = 0; }
      if (pan.ey && oy && Math.sign(oy) === Math.sign(pan.ey)) { pan.y = cy_; pan.vy = 0; }
      const rx_ = pan.x - Math.max(-LX, Math.min(LX, pan.x)), ry_ = pan.y - Math.max(-LY, Math.min(LY, pan.y));
      if (Math.abs(rx_) > 0.002 || Math.abs(ry_) > 0.002) { pan.x -= rx_ * (1 - Math.exp(-dt * 8)); pan.y -= ry_ * (1 - Math.exp(-dt * 8)); pan.vx *= 0.8; pan.vy *= 0.8; busy = true; }
      else if (rx_ || ry_) { pan.x -= rx_; pan.y -= ry_; }
      const atWall = (pan.ex && (pan.x === LX || pan.x === -LX)) || (pan.ey && (pan.y === LY || pan.y === -LY));
      if (Math.abs(pan.vx) + Math.abs(pan.vy) > 0.01 && !atWall) busy = true; else if (atWall) { pan.vx = pan.vy = 0; }
    } else busy = true;
  }
  camera.position.set(0, 0, CAM_Z); camera.lookAt(0, 0, 0);

  const stT = ST ? t - ST.t0 : 99;            // storm clock
  // the rest of the cloud steps back while a stack is shown, at a constant pace, eased
  const rw = CL ? 1 : 0;
  if (restW !== rw) { restW = rw > restW ? Math.min(1, restW + dt / 0.8) : Math.max(0, restW - dt / 0.8); busy = true; }
  const plT = PL ? t - PL.t0 : -1;
  // smooth the pointer: its velocity eases toward the measured one and dies out when the pointer rests
  if (rawPos) {
    if (t - lastWT > 0.06) rawVel.multiplyScalar(Math.exp(-dt * 10));
    flow.lerp(rawVel, 1 - Math.exp(-dt * 7)); windPos.lerp(rawPos, 1 - Math.exp(-dt * 12));
    if (flow.lengthSq() < 4e-4 && rawVel.lengthSq() < 4e-4) { flow.set(0, 0); rawVel.set(0, 0); } // a fading flow would never reach zero and keep drawing
  }
  const wind = windPos && !CL && !PL;

  let nearest = null, nd = 1e9;
  const R = phone() ? 3.2 : 4.4;
  sheets.forEach((s) => {
    let b = s.base;
    if (s.grid) {
      const gx = s.grid.x + pan.x, gy = s.grid.y + pan.y, d = Math.hypot(gx, gy), core = 1.7;
      const q = clamp((d - core) / (R + 1.5 - core)), f = 1 - ease(q) * 0.62;      // size: full in the middle, ~0.4 at the rim
      const dd = d < core ? d : core + (d - core) * (0.62 + 0.38 * f);          // spacing squeezes toward the rim
      const ux = d > 1e-4 ? gx / d : 0, uy = d > 1e-4 ? gy / d : 0;
      b = { x: ux * dd, y: uy * dd, z: s.grid.z - (1 - f) * 3.2, rx: s.base.rx, ry: s.base.ry, rz: s.base.rz, s: s.base.s * f };
      s.place = b; if (d < nd) { nd = d; nearest = s; }
      if (s.proxy) { s.proxy.position.set(b.x, b.y, b.z); s.proxy.scale.setScalar(b.s); }
    }
    // place, hover, flip
    const on = s === hover ? 1 : 0, fl = s === hover && !phone() && s.svc ? 1 : 0;
    if (s.k !== on) { s.k = on > s.k ? Math.min(on, s.k + dt / 0.32) : Math.max(on, s.k - dt / 0.32); hoverBusy = true; }
    if (s.flip !== fl) { s.flip = fl > s.flip ? Math.min(fl, s.flip + dt / 0.55) : Math.max(fl, s.flip - dt / 0.45); hoverBusy = true; }
    const k = ease(s.k), e = k, fp = ease(s.flip);
    s.shW.position.x = 0.09 + 0.14 * k; s.shW.position.y = -0.13 - 0.18 * k; s.shW.scale.setScalar(1 + 0.16 * k); s.shC.visible = k < 0.4; // lifted: the shadow drifts off and softens
    let x = b.x, y = b.y, z = b.z, rx = b.rx * (1 - k), ry = b.ry * (1 - k) + fp * Math.PI, rz = b.rz * (1 - k), sc = b.s;
    z += k * 1.3; sc *= 1 + k * (phone() ? 0.08 : 0.12); // lifted a little: its shadow stays a soft one

    // 1 storm: fly in from the whirl
    if (stT < 3) {
      const f = s.from, q = out3(clamp((stT - f.delay) / 1.3));
      x = f.x + (x - f.x) * q; y = f.y + (y - f.y) * q; z = f.z + (z - f.z) * q; rx = f.rx + (rx - f.rx) * q; ry = f.ry + (ry - f.ry) * q; rz = f.rz + (rz - f.rz) * q;
      busy = true;
    }
    // 4 collect: every sheet has a role weight that eases in or out on its own, and a target that glides, so switching
    //   from one service to another moves the papers smoothly instead of snapping
    {
      const cx = phone() ? 0 : 0.6, top = phone() ? 3.3 : 2.4, di = CL ? CL.docs.indexOf(s) : -1;
      let tgt = null;
      if (CL && !phone()) {
        /* above the card: the photo big on the left half, the papers in two fans on the right half */
        const a = area(), u = upper(), hU = u.bot - u.top, n = CL.docs.length + 1;
        if (s === CL.print) {
          const z = 3, p = toWorld(a.L + a.W * 0.27, (u.top + u.bot) / 2, z), d = s.dims || [1, 1.25], sw = Math.min((0.46 * a.W * p.w) / d[0], (hU * p.w) / d[1]); /* fits by its own shape: a wide card is limited by width */
          tgt = { x: p.x, y: p.y, z, rx: 0, ry: 0, rz: -0.03, s: sw };
        } else if (di >= 0 || s === passport) {
          const k = di >= 0 ? di : n - 1, m = Math.ceil(n / 2), col = Math.floor(k / m), row = k % m, z = 2.4 + row * 0.12;
          const p0 = toWorld(0, 0, z), colW = a.W * 0.21, sw = Math.min(0.92 * colW * p0.w, (0.62 * hU * p0.w) / 1.4);
          const hS = (s.dims ? s.dims[1] : 1.4) * sw, step = (hU * p0.w - hS) / Math.max(1, m - 1);
          const yTop = toWorld(0, u.top, z).y - hS / 2, ctr = toWorld(a.L + a.W * (0.66 + col * 0.23), 0, z);
          tgt = { x: ctr.x + (row % 2 ? 0.05 : -0.05) * sw, y: yTop - row * step, z, rx: 0, ry: 0, rz: (rnd(k, 50) - 0.5) * 0.06, s: sw };
        }
      }
      else if (di >= 0) tgt = { x: cx + (di % 2) * 0.18, y: top - di * 0.5, z: 3 + di * 0.09, rx: 0, ry: 0, rz: (rnd(di, 50) - 0.5) * 0.08, s: 0.95 };
      else if (CL && s === passport) tgt = { x: cx + 1.15, y: top - 1.0, z: 3.6, rx: 0, ry: 0, rz: 0.1, s: 1.5 };
      else if (CL && s === CL.print) tgt = { x: cx - 1.15, y: top - 0.8, z: 3.4, rx: 0, ry: 0, rz: -0.08, s: 1.5 };
      const want = tgt ? 1 : 0; s.cw = s.cw || 0;
      if (s.cw !== want) { s.cw = want > s.cw ? Math.min(1, s.cw + dt / 0.85) : Math.max(0, s.cw - dt / 0.7); busy = true; }
      if (tgt) {
        if (!s.ct) s.ct = { ...tgt };
        const a = 1 - Math.exp(-dt * 6); let far = 0;
        for (const key in tgt) { const d = tgt[key] - s.ct[key]; s.ct[key] += d * a; far = Math.max(far, Math.abs(d)); }
        if (far > 0.002) busy = true;
      }
      const r = ease(restW) * (1 - ease(s.cw));
      if (r > 0) { z += -6 * r; sc *= 1 - 0.15 * r; }
      const c = ease(s.cw);
      if (c > 0 && s.ct) { const g = s.ct; x += (g.x - x) * c; y += (g.y - y) * c; z += (g.z - z) * c; rx += (g.rx - rx) * c; ry += (g.ry - ry) * c; rz += (g.rz - rz) * c; sc += (g.s - sc) * c; }
      if (!tgt && s.cw === 0) s.ct = null;
      // the tick: pops in once the paper has arrived, shrinks away when the paper leaves the stack
      if (s.tick) {
        const on = di >= 0 && t >= (s.tickAt || 0), cur = s.tick.scale.x, goal = on ? 1 : 0.001;
        if (Math.abs(cur - goal) > 0.002) { const n = on ? Math.min(1, cur + dt / 0.18) : Math.max(0.001, cur - dt / 0.15); s.tick.scale.setScalar(n); busy = true; if (on && n >= 1) s.ticked = true; if (!on) s.ticked = false; }
        else if (di >= 0 && t < (s.tickAt || 0)) busy = true;
      }
    }
    // 5 the call: into the button, then gone
    if (plT >= 0) {
      const q = in3(clamp((plT - rnd(s.i, 60) * 0.35) / 0.55));
      const back = plT > 2.6 ? out3(clamp((plT - 2.6 - rnd(s.i, 61) * 0.5) / 1.1)) : 0;
      x += (PL.at.x - x) * q; y += (PL.at.y - y) * q; z += (PL.at.z - z) * q; sc *= 1 - q * 0.97; ry += q * 4 * (1 - back);
      if (back > 0) { x = PL.at.x + (b.x - PL.at.x) * back; y = PL.at.y + (b.y - PL.at.y) * back; z = PL.at.z + (b.z - PL.at.z) * back; sc = b.s * Math.max(0.03, back); }
      busy = true;
    }
    // 2 wind: pushed away from the pointer, springing back
    // 2 wind: the pointer's smoothed movement defines a soft offset around it; each sheet glides there on a critically
    //   damped spring and glides back when the pointer slows; capped, so nothing jumps under a resting or circling pointer
    let gx = 0, gy = 0, gz = 0;
    if (wind && s !== hover) {
      const d = Math.hypot(x - windPos.x, y - windPos.y), R0 = 2.6;
      if (d < R0) { const f = Math.pow(1 - d / R0, 2) * 0.05; gx = flow.x * f; gy = flow.y * f; gz = Math.min(0.35, flow.length() * f * 0.6); }
      const gl = Math.hypot(gx, gy); if (gl > 0.4) { gx *= 0.4 / gl; gy *= 0.4 / gl; }
    }
    // critically damped spring toward the field's offset: no overshoot, no shaking
    const W = 9, ax = (gx - s.wind.x) * W * W - 2 * W * s.windV.x, ay = (gy - s.wind.y) * W * W - 2 * W * s.windV.y, az = (gz - s.wind.z) * W * W - 2 * W * s.windV.z;
    s.windV.x += ax * dt; s.windV.y += ay * dt; s.windV.z += az * dt; s.wind.addScaledVector(s.windV, dt);
    if (s.wind.lengthSq() + s.windV.lengthSq() > 1e-5 || Math.abs(gx) + Math.abs(gy) > 1e-3) { busy = true; } else { s.wind.set(0, 0, 0); s.windV.set(0, 0, 0); }
    x += s.wind.x; y += s.wind.y; z += s.wind.z; rz += s.wind.x * 0.18; rx += -s.wind.y * 0.2; ry += s.wind.x * 0.15;

    s.mesh.position.set(x, y, z); s.mesh.rotation.set(rx, ry, rz); s.mesh.scale.setScalar(sc);
  });
  if (wind && flow.lengthSq() > 1e-4) busy = true;
  if (phone() && !CL && nearest && nearest !== hover && !pan.drag) choose(nearest.svc.i);
  if (stT >= 3 && ST && stT > 5.3) ST = null;

  // 5 the paper plane
  if (plT >= 0) {
    const a = clamp((plT - 0.55) / 1.6);
    paperPlane.visible = plT > 0.5 && a < 1;
    if (paperPlane.visible) {
      const q = in3(a); paperPlane.position.set(PL.at.x + q * 14, PL.at.y + q * 9 + Math.sin(a * 3) * 0.4, PL.at.z - q * 6);
      paperPlane.rotation.set(-0.3 - a * 0.4, Math.PI * 0.6 - a * 0.5, Math.sin(a * 6) * 0.3); paperPlane.scale.setScalar(0.7 + a * 0.6);
    }
    if (plT > 1.4 && !PL.toast) { PL.toast = true; toast.classList.add('on'); setTimeout(() => toast.classList.remove('on'), 2600); }
    if (plT > 4.4) { PL = null; paperPlane.visible = false; }
    busy = true;
  }
  renderer.render(scene, camera);
  // the hover alone is drawn at 30 frames a second (it is the most frequent motion); everything else at 60
  if (busy) requestAnimationFrame(frame); else if (hoverBusy) setTimeout(() => requestAnimationFrame(frame), 25); else { running = false; lastT = 0; }
}
function size() {
  renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight;
  CAM_Z = phone() ? 19 : 16; // the phone shows the middle of the grid big, like the Watch
  camera.setViewOffset(innerWidth, innerHeight, phone() ? 0 : -210, phone() ? innerHeight * 0.24 : 0, innerWidth, innerHeight);
  camera.updateProjectionMatrix(); wake();
}
addEventListener('resize', size); size(); build();

}
