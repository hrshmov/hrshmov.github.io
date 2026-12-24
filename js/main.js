(() => {
const C = window.SITE, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const mix = (a, b, t) => a + (b - a) * t;
const seg = (p, a, b) => clamp((p - a) / (b - a));
const io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const outE = t => 1 - Math.pow(1 - t, 4);
const back = t => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e };
const time = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const touch = matchMedia('(hover:none)').matches;
const films = C.films.filter(f => !f.hidden), byId = Object.fromEntries(films.map(f => [f.id, f]));
const S = window.SFX;
const label = Object.fromEntries(C.types.map(t => [t.id, t.label]));
const types = C.types.filter(t => films.some(f => f.type === t.id));

/* ---------- text from content.js ---------- */
$$('[data-t]').forEach(e => { const v = e.dataset.t.split('.').reduce((o, k) => o?.[k], C); if (v) e.textContent = v; else e.remove() });
document.title = `${C.handle} | ${C.name.join(' ').toLowerCase().replace(/(^|\s)\S/g, m => m.toUpperCase())}, video editor`;
const me = $('.me'); me.src = C.portrait.src; me.alt = C.portrait.alt; $('#about').classList.toggle('photo', !!C.portrait.full); if (C.portrait.line) $('#about').style.setProperty('--hand', C.portrait.line);
C.services.forEach(s => { const li = el('li'); li.append(el('b', '', s.title), el('span', '', s.text)); $('#services').append(li) });
{ const w = $('#ways'), c = C.contact, plain = v => /^~/.test(v || '') ? atob(v.slice(1).split('').reverse().join('')) : v || '';
  const add = (txt, href, alt) => { const b = el(typeof href === 'string' ? 'a' : 'button', 'btn' + (alt ? ' alt' : ''), txt); if (typeof href === 'string') { b.href = href; b.target = '_blank'; b.rel = 'noopener' } else b.onclick = href; w.append(b) };
  const wa = plain(c.whatsapp).replace(/\D/g, ''), mail = plain(c.email);
  if (wa) add('Chat on WhatsApp', () => window.open(`https://wa.me/${wa}?text=${encodeURIComponent('Hi Harsh, I saw your work on HRSH.MOV and I have footage for you.')}`, '_blank', 'noopener'));
  if (c.instagram) add('Slide into my Instagram', 'https://www.instagram.com/' + encodeURIComponent(c.instagram) + '/', 1);
  if (mail) add('Drop a brief on Gmail', () => { const sub = encodeURIComponent('New edit for HRSH.MOV'); touch ? location.href = `mailto:${mail}?subject=${sub}` : window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(mail)}&su=${sub}`, '_blank', 'noopener') }, 1) }

/* ---------- sizes ---------- */
let W, H, small, gut; const FA = 1177 / 818; /* shape of the cloth frames */
const sec = { top: $('#top'), frames: $('#frames'), work: $('#work'), edit: $('#edit'), about: $('#about'), contact: $('#contact') };
const R = {};
function measure() {
  W = document.documentElement.clientWidth; H = innerHeight; small = W <= 760;
  gut = parseFloat(getComputedStyle($('#nav')).paddingLeft);
  for (const k in sec) { const r = sec[k].getBoundingClientRect(); R[k] = { t: r.top + scrollY, h: r.height } }
  const cl = $('#about .cell').getBoundingClientRect(); R.cell = { x: cl.left, w: cl.width, t: cl.top + scrollY, h: cl.height };
  fitName(); fitBig(); fitTitles();
  { const bt = big.offsetTop, room = small ? bt - $('.ask').offsetHeight - 24 : bt, h = Math.min(room, W * (small ? .96 : .6) / FA);
    flag.style.height = h + 'px'; flag.style.width = h * FA + 'px'; flag.style.top = bt - h + 'px' }
  for (const cv of [flag]) { const d = Math.min(devicePixelRatio || 1, 2); cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; cv._d = d; cv._k = '' }
}

/* ---------- lines: one state, eased every frame ---------- */
const lines = $('#lines'), [v1, v2] = $$('.v', lines), [h1, h2] = $$('.h', lines), dots = $$('b', lines);
const G = { x1: 0, x2: 0, y1: 0, y2: 0 }, T = { x1: 0, x2: 0, y1: 0, y2: 0 };
let override = null;
const setT = (a, b, c, d) => { T.x1 = a; T.x2 = b; T.y1 = c; T.y2 = d };
function drawLines() {
  v1.style.transform = `translate3d(${G.x1}px,0,0)`; v2.style.transform = `translate3d(${G.x2}px,0,0)`;
  h1.style.transform = `translate3d(0,${G.y1}px,0)`; h2.style.transform = `translate3d(0,${G.y2}px,0)`;
  [[G.x1, G.y1], [G.x2, G.y1], [G.x1, G.y2], [G.x2, G.y2]].forEach((p, i) => dots[i].style.transform = `translate3d(${p[0]}px,${p[1]}px,0)`);
}
const vars = (e) => { for (const k in G) e.style.setProperty('--' + k, G[k].toFixed(1) + 'px') };

/* ---------- name lockup: line one stretches to the width of line two ---------- */
const nameEl = $('#name'); let nameW = 1, nameH = 1, wideStretch = 125;
nameEl.setAttribute('aria-label', C.name.join(' '));
const rows = C.name.map(w => { const s = el('span'); s.ariaHidden = 'true'; [...w].forEach(c => s.append(el('i', '', c))); nameEl.append(s); return s });
function widthOf(s) { return [...s.children].reduce((a, i) => a + i.getBoundingClientRect().width, 0) }
function fitName() {
  const keep = nameEl.style.transform; nameEl.style.transform = 'none';
  rows.forEach(r => { r.style.fontStretch = '62%'; r.style.fontSize = '1em' });
  if (rows[1]) {
    const goal = widthOf(rows[1]); let a = 62, b = 125;
    for (let i = 0; i < 9; i++) { const m = (a + b) / 2; rows[0].style.fontStretch = m + '%'; widthOf(rows[0]) < goal ? a = m : b = m }
    wideStretch = a; const w = widthOf(rows[0]); rows[0].style.fontSize = (goal / w).toFixed(3) + 'em';
  }
  nameW = Math.max(...rows.map(widthOf)); nameH = nameEl.offsetHeight; nameEl.style.transform = keep;
}

/* ---------- opening: orbit, then stack, fan, stairs ---------- */
const deck = $('#deck'); const pool = [];
{ const q = types.map(t => films.filter(f => f.type === t.id && f.orbit)); while (q.some(a => a.length)) q.forEach(a => a.length && pool.push(a.shift())) }
const N = Math.min(pool.length, innerWidth <= 760 ? 12 : 20), cards = pool.slice(0, N).map((f, i) => {
  const b = el('button', 'card'); b.dataset.id = f.id; b.ariaLabel = `Play ${f.title}`;
  const im = el('img'); im.src = f.thumb; im.alt = ''; im.draggable = false; b.append(im); deck.append(b);
  const y = N > 1 ? 1 - 2 * (i + .5) / N : 0, a = i * 2.39996, r = Math.sqrt(1 - y * y);
  return { b, f, ar: clamp(f.ratio, .5625, 1.9), x: Math.cos(a) * r, y, z: Math.sin(a) * r, k: null, hov: 0, h: 0 };
});
/* seven cards make the fan; the first one is the big one in the middle */
[0, 1, 2, 3, 4, 5, 6].forEach((n, i) => { const c = cards[n]; if (c) c.k = [0, -1, 1, -2, 2, -3, 3][i] });
let rot = 0, vel = .1, intro = calm ? 1 : 0, dragX = null, moved = 0;
deck.addEventListener('pointerdown', e => { dragX = e.clientX; moved = 0 });
addEventListener('pointermove', e => { if (dragX === null) return; const d = e.clientX - dragX; dragX = e.clientX; moved += Math.abs(d); if (moved > 6) deck.classList.add('grab'); rot += d * .005; vel = clamp(d * .22, -4, 4) });
const drop = () => { dragX = null; deck.classList.remove('grab') };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
deck.addEventListener('click', e => { const c = e.target.closest('.card'); if (c && moved < 8) play(c.dataset.id, c) });

function drawTop(p, dt) {
  const st = seg(p, .16, .36), s = io(st), fan = outE(seg(p, .36, .5)), stair = io(seg(p, .64, .8)), exit = seg(p, .8, 1);
  if (dragX === null) { vel += ((calm ? 0 : .13) - vel) * Math.min(1, dt * 1.6); rot += vel * dt }
  deck.classList.toggle('fan', st > .6);
  const cx = W / 2, cy = H * (small ? .47 : .5), rx = small ? W * .43 : Math.min(W * .41, H * .86), ry = small ? H * .29 : H * .33;
  const area = Math.sqrt(W * H) * (small ? .18 : .155), S = small ? W * .4 : Math.min(H * .42, W * .24);
  const fx = small ? W * .5 : mix(W * .1, W * .72, .5), fy = small ? H * .47 : H * .49;
  const ti = .32, co = Math.cos(rot), si = Math.sin(rot);
  cards.forEach((c, i) => {
    const X = c.x * co - c.z * si, Z0 = c.x * si + c.z * co, Y = c.y * Math.cos(ti) - Z0 * Math.sin(ti), Z = c.y * Math.sin(ti) + Z0 * Math.cos(ti);
    c.h += (c.hov - c.h) * Math.min(1, dt * 10);
    const sc = (.82 + .3 * Z) * (1 + .22 * c.h), inn = back(clamp(intro * 2.1 - i / N)), w0 = area * Math.sqrt(c.ar) * sc, h0 = area / Math.sqrt(c.ar) * sc;
    let x = cx + X * rx * (1 + .1 * Math.max(0, Z)) * inn, y = cy + Y * ry * (1 + .35 * Math.max(0, Z)) * inn, w = w0 * inn, h = h0 * inn, o = Z > 0 ? 1 : mix(1, .34, clamp(-Z * 1.5)), z = Z > 0 ? 560 + Z * 300 | 0 : 300 + Z * 200 | 0;
    o = mix(o, 1, c.h);
    if (s > 0) {
      if (c.k === null) { x = mix(x, fx, s); y = mix(y, fy, s); w *= 1 - s; h *= 1 - s }
      else {
        const q = Math.abs(c.k), d = S * (1 - q * .13), ex = io(clamp(exit * 1.9 - (3 - c.k) * .13));
        const tx = fx + c.k * S * (small ? .3 : .6) * fan + ex * W * 1.1, ty = fy + c.k * S * (small ? .27 : .34) * stair + ex * H * 1.1 + (q ? 0 : 0);
        x = mix(x, tx, s); y = mix(y, ty, s); w = mix(w, d, s); h = mix(h, d, s); o = mix(o, 1, s); z = s > .5 ? 520 - q * 10 : z;
      }
    }
    const e = c.b.style; e.width = w.toFixed(1) + 'px'; e.height = h.toFixed(1) + 'px'; e.zIndex = z; e.opacity = o.toFixed(3);
    e.transform = `translate3d(${(x - w / 2).toFixed(1)}px,${(y - h / 2).toFixed(1)}px,0)`; e.visibility = w < 2 ? 'hidden' : 'visible';
  });
  /* the name leaves the centre and parks on the grid corner */
  const nx = (W - nameW) / 2, ny = cy - nameH * .5, ns = small ? .58 : clamp((W * .28 - gut - 14) / nameW, .2, 1), tx = small ? gut : G.x2 + 12, tyy = small ? 76 : G.y1 + 12, m = io(seg(p, .18, .4));
  nameEl.style.transform = `translate3d(${mix(nx, tx, m)}px,${mix(ny, tyy, m)}px,0) scale(${mix(1, ns, m)})`;
  rows.forEach((r, ri) => [...r.children].forEach((l, li) => { const t = calm ? 1 : outE(clamp(intro * 1.9 - .35 - ri * .12 - li * .045)); l.style.transform = t < 1 ? `translateY(${(1 - t) * 104}%)` : 'none' }));
  const t = 1 - seg(p, .08, .18), hint = seg(intro, .75, 1) * t; $('.role').style.opacity = hint; $('.hint').style.opacity = hint;
  const say = $('.say'); if (say) { const a = seg(p, .42, .52) * (1 - seg(p, .84, .93)); say.style.opacity = a; say.style.transform = `translateY(${(1 - seg(p, .42, .52)) * 26}px)` }
  const A = small ? [.05, .95, .13, .83] : [.07, .93, .14, .86], B = small ? [.05, .95, .3, .72] : [.1, .72, .17, .79];
  const g = A.map((a, i) => mix(a, B[i], m)), wob = calm ? 0 : Math.sin(now * .0006) * 4;
  if (intro < 1 && !calm) { const k = outE(clamp(intro * 1.6)); setT(mix(.5, g[0], k) * W, mix(.5, g[1], k) * W, mix(.5, g[2], k) * H, mix(.5, g[3], k) * H) }
  else setT(g[0] * W + wob, g[1] * W + wob * .6, g[2] * H - wob * .5, g[3] * H + wob * .5);
}

/* ---------- chapters: a window onto moving work. It opens from a grid cell over the chapter before it, until it fills the screen ---------- */
const FR = 26, seqs = {};
const load = n => seqs[n] ||= Array.from({ length: FR }, (_, i) => { const im = new Image(); im.decoding = 'async'; im.src = `media/seq/${n}/${String(i + 1).padStart(2, '0')}.webp`; return im });
const flag = $('#flag'), fstage = $('#frames .stage');
const chs = types.map((t, n) => {
  const d = el('div', 'ch'), of = films.filter(f => f.type === t.id), main = byId[t.from] || of[0], file = `media/chap/${t.id}${innerWidth <= 760 ? '-tall' : ''}`;
  const title = c => { const h = el(c ? 'p' : 'h2', 'ttl heavy ' + c); if (c) h.ariaHidden = 'true'; t.title.forEach(w => { const s = el('span'); s.append(el('i', '', w)); h.append(s) }); return h };
  const win = el('div', 'win'), vd = el('video'); vd.muted = vd.loop = vd.playsInline = true; vd.preload = 'none'; vd.dataset.src = file + '.mp4'; vd.dataset.poster = file + '.jpg'; vd.ariaHidden = 'true'; vd.tabIndex = -1;
  const open = el('button', 'open'); open.dataset.id = main.id; open.ariaLabel = `Play ${main.title}`;
  const side = el('div', 'side'), list = el('div', 'list'); [...of].sort((a, b) => !!b.orbit - !!a.orbit).slice(0, 5).forEach(f => { const b = el('button', '', f.title); b.dataset.id = f.id; list.append(b) });
  const all = el('button', 'all link', `See all ${of.length}`); all.onclick = () => { filter(t.id); sec.work.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }) };
  side.append(el('p', 'cap', t.note), list, all); win.append(vd, open, title(''), side); if (!n) d.append(title('out')); d.append(win);
  d.addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) play(b.dataset.id, open) });
  $('#chapters').append(d); return { t, d, win, vd, on: false };
});
sec.frames.style.height = chs.length * 160 + 40 + 'vh';
/* one clip runs at a time, and only while the page is not racing past. Clips far away give back their decoder and their download */
let speed = 0;
function reel(c, on) {
  const v = c.vd;
  if (on === 'off') { if (c.src) { c.on = c.src = false; v.pause(); v.removeAttribute('src'); v.load() } return }
  if (!v.poster) v.poster = v.dataset.poster;
  if (on === 'warm') return;
  if (on && !c.src && !calm) { c.src = true; v.src = v.dataset.src }
  if (c.on === on) return; c.on = on; if (!c.src) return; on ? v.play().catch(() => { c.on = false }) : v.pause();
}
const rest = () => { if (chs.some(c => c.src)) chs.forEach(c => reel(c, 'off')) };
let chOn = -1;
const FULL = () => { const m = small ? 10 : gut * .5; return [m, W - m, small ? 66 : 68, H - m] };
const cellOf = t => { const g = small ? [.16, .84, .3, .66] : t.grid; return [g[0] * W, g[1] * W, g[2] * H, g[3] * H] };
function drawFrames(pos) {
  const f = clamp(pos) * chs.length, i = Math.min(chs.length - 1, Math.floor(f)), l = f - i, c = chs[i], full = FULL(), cell = cellOf(c.t);
  if (i !== chOn) { chs.forEach((x, n) => { x.d.classList.toggle('on', n === i); x.d.classList.toggle('under', n === i - 1) }); if (chOn >= 0) S.step(i); chOn = i; if (i) chs[i - 1].win.style.clipPath = clip(full) }
  chs.forEach((x, n) => { if (n < i - 1 || n > i + 1) reel(x, 'off'); else if (n === i + 1) reel(x, 'warm'); else if (n !== i || P.open) reel(x, false); else if (l < .04 || speed > 2600) reel(x, false); else if (speed < 1500) reel(x, true) });
  const from = i ? full : small ? [.05 * W, .95 * W, .3 * H, .72 * H] : [.1 * W, .72 * W, .17 * H, .79 * H], k = io(seg(l, 0, .13)), e = io(seg(l, .17, .52));
  setT(...from.map((a, n) => mix(mix(a, cell[n], k), full[n], e)));
  /* the cell opens as a red shutter, then the picture rises inside it */
  const g = outE(seg(l, .07, .18)), v = outE(seg(l, .08, .23)), my = (G.y1 + G.y2) / 2;
  c.win.style.clipPath = clip([G.x1, G.x2, mix(my, G.y1, g), mix(my, G.y2, g)]);
  c.vd.style.clipPath = `inset(${mix(H, 0, v).toFixed(1)}px 0 0 0)`;
  c.vd.style.transform = `scale(${(mix(.82, 1, e) + .05 * seg(l, .52, 1)).toFixed(4)})`; c.vd.style.transformOrigin = `${(cell[0] + cell[1]) / 2}px ${(cell[2] + cell[3]) / 2}px`;
  c.d.style.setProperty('--t', outE(i ? seg(l, .3, .48) : seg(l, .06, .2)).toFixed(3)); c.d.style.setProperty('--s', outE(seg(l, .42, .56)).toFixed(3)); c.d.classList.toggle('open', l > .42);
  if (i) { const u = chs[i - 1].d.style; u.setProperty('--t', (1 - io(seg(l, 0, .09))).toFixed(3)); u.setProperty('--s', (1 - seg(l, 0, .06)).toFixed(3)) }
  vars(fstage);
  return i > 0 || e > .5;
}
const clip = r => `inset(${r[2].toFixed(1)}px ${(W - r[1]).toFixed(1)}px ${(H - r[3]).toFixed(1)}px ${r[0].toFixed(1)}px)`;

/* long words shrink so a title never leaves the frame */
function fitTitles() {
  chs.forEach(({ d }) => $$('.ttl', d).forEach(h => {
    h.style.fontSize = ''; const w = Math.max(...$$('i', h).map(i => { const r = document.createRange(); r.selectNodeContents(i); return r.getBoundingClientRect().width })), room = small ? W - 52 : W * .62;
    if (w > room) h.style.fontSize = parseFloat(getComputedStyle(h).fontSize) * room / w + 'px';
  }));
}

/* ---------- index ---------- */
const tilesEl = $('#tiles'); let cur = types[0]?.id;
const tiles = films.map(f => {
  const b = el('button', 'tile'); b.dataset.id = f.id; const ar = f.ratio < .8 ? .5625 : f.ratio < 1.15 ? 1 : f.ratio < 1.5 ? 1.25 : 1.7778; b.style.setProperty('--ar', ar); b.hidden = f.type !== cur; b.ariaLabel = `Play ${f.title}, ${label[f.type]}`;
  const im = el('span', 'im'), i = el('img'); i.loading = 'lazy'; i.alt = ''; i.sizes = `(max-width:760px) ${ar < 1 ? 48 : 96}vw, ${ar < 1 ? 20 : 42}vw`; i.srcset = `${f.thumb} ${f.ratio < 1.05 ? 640 : 1000}w, ${f.poster} ${f.ratio < 1.05 ? 1080 : 1920}w`; i.src = f.thumb; if (f.focus) i.style.objectPosition = f.focus; im.append(i);
  const tx = el('span', 'tx'); tx.append(el('b', '', f.title), el('span', '', time(f.seconds))); b.append(im, tx); tilesEl.append(b);
  b.onclick = () => play(f.id, im); return { f, b, im };
});
const seen = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && (e.target.classList.add('in'), seen.unobserve(e.target))), { rootMargin: '0px 0px -6% 0px' });
tiles.forEach(t => seen.observe(t.b));
const fb = $('#filters');
types.map(t => [t.id, t.label, films.filter(f => f.type === t.id).length]).forEach(([id, name, n]) => { const b = el('button', '', name); b.append(el('sup', '', n)); b.dataset.f = id; b.ariaPressed = id === cur; b.onclick = () => filter(id); fb.append(b) });
function filter(id) {
  if (id === cur) return; cur = id;
  const go = () => { tiles.forEach(t => { t.b.hidden = t.f.type !== id }); $$('button', fb).forEach(b => b.ariaPressed = b.dataset.f === id); measure() };
  if (!document.startViewTransition || calm) return go();
  document.startViewTransition(go);
}

/* small loops play under the pointer. On touch: the first two tiles in view, once the page has come to rest */
const near = new Set(), running = new Set(); let still = 0;
function touchLoops(dt) {
  still = speed > 60 || P.open ? 0 : still + dt; if (!near.size && !running.size) return;
  const want = still > .25 ? tiles.filter(t => near.has(t.b)).slice(0, 2) : [];
  for (const t of running) if (!want.includes(t)) { running.delete(t); t.b.classList.remove('live'); const v = $('video', t.im); if (v) { v.pause(); v.removeAttribute('src'); v.load(); v.remove() } }
  for (const t of want) if (!running.has(t)) { running.add(t); loop(t.b, t.im, t.f, 1) }
}
function loop(host, box, f, on) {
  let v = $('video', box);
  if (on) { if (!v) { v = el('video'); v.muted = v.loop = v.playsInline = true; v.src = f.loop; box.append(v); v.onplaying = () => host.classList.add('live') } v.play().catch(() => {}) }
  else if (v) { host.classList.remove('live'); v.pause() }
}
if (!touch) {
  tiles.forEach(t => { t.b.onpointerenter = () => { S.hover(); loop(t.b, t.im, t.f, 1) }; t.b.onpointerleave = () => loop(t.b, t.im, t.f, 0) });
  cards.forEach(c => { c.b.onpointerenter = () => { c.hov = 1; S.hover(); loop(c.b, c.b, c.f, 1) }; c.b.onpointerleave = () => { c.hov = 0; loop(c.b, c.b, c.f, 0) } });
} else if (!calm) {
  const vis = new IntersectionObserver(es => es.forEach(e => { e.isIntersecting ? near.add(e.target) : near.delete(e.target) }), { threshold: .85 });
  tiles.forEach(t => vis.observe(t.b));
}

/* ---------- short film timeline ---------- */
const tl = $('#tl'), clips = []; let ph, tcode;
{ let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647, n = 5, top = 17;
  tcode = el('span', 'tc', '00:00:00'); tl.append(tcode);
  for (let i = 0; i < n; i++) { const tr = el('div', 'tr'), hh = (100 - top) / n; tr.style.top = top + i * hh + '%'; tr.style.height = hh + '%'; tl.append(tr);
    let x = i < 2 ? r() * 14 : r() * 5;
    while (x < 97) { const w = i > 2 ? 14 + r() * 22 : 4 + r() * (i ? 11 : 8), c = el('div', 'cl'); c.style.left = x + '%'; c.style.width = w - .25 + '%';
      if (i > 2) { let p = '', m = 50; const q = Math.round(w * 5); for (let j = 0; j < q; j++) { const a = (6 + r() * 40) * (.35 + .65 * Math.abs(Math.sin(j * .19 + i))); p += `M${(j + .5) / q * 100} ${m - a}V${m + a}` }
        c.style.background = 'rgba(0,0,0,.2)'; c.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${p}" stroke="#fff" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>` }
      else { const k = r(); c.style.background = k < .45 ? '#fff' : k < .8 ? '#7d0b10' : 'transparent'; if (k >= .8) c.style.boxShadow = 'inset 0 0 0 1px #fff' }
      tr.append(c); clips.push({ c, x, d: x / 100 * .5 + r() * .12, dx: (r() - .3) * 60, dy: (r() > .5 ? 1 : -1) * (60 + r() * 160) }); x += w + (i < 1 ? r() * 16 : i < 3 ? r() * 3 : r() * 5) } }
  ph = el('div', 'ph'); tl.append(ph) }
function drawEdit(p) {
  const x = seg(p, .08, 1) * 100;
  clips.forEach(k => { const t = calm ? 1 : outE(seg(p, k.d * .8, k.d * .8 + .22)); k.c.style.transform = t < 1 ? `translate3d(${(1 - t) * k.dx}vw,${(1 - t) * k.dy}%,0)` : 'none'; k.c.style.opacity = t * (k.x < x ? 1 : .55) });
  ph.style.transform = `translate3d(${x / 100 * W}px,0,0)`;
  const f = Math.round(x / 100 * 24 * 90); tcode.textContent = [f / 1440 | 0, (f / 24 | 0) % 60, f % 24].map(n => String(n).padStart(2, '0')).join(':');
}

/* ---------- contact: letters lean toward the pointer ---------- */
const big = $('#big'), let8 = [...C.handle].map(c => { const i = el('i', '', c); big.append(i); return { i, w: 62 } }); let px = -1, py = 0;
addEventListener('pointermove', e => { px = e.clientX; py = e.clientY }, { passive: true });
function fitBig() { let8.forEach(l => l.i.style.fontStretch = '62%'); big.style.fontSize = '100px'; const w = let8.reduce((a, l) => a + l.i.getBoundingClientRect().width, 0); big.style.fontSize = (W - 2 * gut) * .8 / w * 100 + 'px'; let8.forEach(l => l.w = 62) }
let fAcc = 0;
function drawContact(dt) {
  if (!calm) { const r = big.getBoundingClientRect(), near = !touch && py > r.top - 160;
    let8.forEach((l, i) => { const c = r.left + (i + .5) / let8.length * r.width, v = near ? 62 + 58 * Math.exp(-Math.pow((px - c) / (r.width * .13), 2)) : 62 + 26 * Math.pow(Math.max(0, Math.sin(now * .0011 - i * .7)), 3); l.w += (v - l.w) * Math.min(1, dt * 8); l.i.style.fontStretch = l.w.toFixed(1) + '%' }) }
  const q = load('flag'); fAcc += dt * 11; const n = calm ? 14 : (k => k < FR ? k : 2 * FR - 2 - k)(Math.floor(fAcc) % (2 * FR - 2)), im = q[n];
  if (flag._k !== n && im.complete && im.naturalWidth) { flag._k = n; const x = flag.getContext('2d'); x.clearRect(0, 0, flag.width, flag.height); x.drawImage(im, 0, 0, flag.width, flag.height) }
}

/* ---------- frame loop ---------- */
let now = 0, last = 0, sy = scrollY, hasWarm = 0;
const at = (r, y) => y >= r.t && y < r.t + r.h;
function frame(ms) {
  requestAnimationFrame(frame); const dt = Math.min(.1, (ms - last) / 1000 || .016); last = ms; now = ms;
  const s = scrollY, was = sy; sy += (s - sy) * (calm ? 1 : 1 - Math.exp(-dt * 11)); if (Math.abs(s - sy) < .2) sy = s; speed += (Math.abs(sy - was) / dt - speed) * Math.min(1, dt * 12); S.scroll(sy - was, P.open);
  if (intro < 1) intro = sy > H * .2 ? 1 : Math.min(1, intro + dt / 1.9);
  if (override) Object.assign(T, override);
  const k = 1 - Math.exp(-dt * (override ? 15 : intro < 1 ? 14 : 10)); for (const n in G) G[n] += (T[n] - G[n]) * k;
  drawLines(); if (P.open) placeUi();
  const mid = sy + H * .5, prog = r => clamp((sy - r.t) / Math.max(1, r.h - H)); let red = false;
  if (mid < R.frames.t) { drawTop(prog(R.top), dt); vars($('#top .stage')); if (sy + H > R.frames.t) { const k = { ...T }; drawFrames(0); Object.assign(T, k) } }
  else if (at(R.frames, mid)) red = drawFrames(prog(R.frames));
  else if (at(R.work, mid)) setT(gut * .5, W - gut * .5, -30, H + 30);
  else if (at(R.edit, mid)) { setT(gut * .5, W - gut * .5, H * .48, H + 30); red = true }
  else if (at(R.about, mid)) setT(R.cell.x, R.cell.x + R.cell.w, R.cell.t - s, R.cell.t + R.cell.h - s);
  else setT(gut * .5, W - gut * .5, flag.offsetTop > 130 && !small ? -30 : flag.getBoundingClientRect().top, big.getBoundingClientRect().top);
  if (sy + H > R.edit.t && sy < R.edit.t + R.edit.h) drawEdit(prog(R.edit));
  if (sy + H > R.about.t && sy < R.about.t + R.about.h) sec.about.style.setProperty('--p', calm ? 1 : outE(clamp((sy + H - R.about.t - H * .25) / (H * .6))).toFixed(4));
  if (sy + H > R.contact.t) drawContact(dt); else if (!hasWarm && sy + H > R.work.t) { hasWarm = 1; load('flag') }
  if (sy + H * 2.5 > R.frames.t && chs[0]) reel(chs[0], 'warm');
  if (touch) touchLoops(dt);
  if (P.open || sy >= R.frames.t + R.frames.h - 2 || sy + H < R.frames.t) rest();
  const c = document.body.classList, inE = at(R.edit, sy + 30);
  lines.classList.toggle('on-red', !override && red); const inC = !small && typeof flag._k === 'number' && at(R.contact, sy + H * .5) && flag.getBoundingClientRect().top < 40; const y = sy + 36 - R.cell.t, onP = !!C.portrait.full && y > R.cell.h * .5 && y < R.cell.h; const solid = at(R.work, sy + 60) || (small && sy + 60 > R.about.t); c.toggle('solid', solid); c.toggle('light-l', !solid && (inE || onP)); c.toggle('light-r', !solid && (inE || inC));
}

/* ---------- player: the grid becomes the frame, its bottom line is the scrubber ---------- */
const P = { el: $('#player'), open: false }, fly = $('.fly', P.el), vid = $('video', fly), pim = $('img', fly), seek = $('#seek'), ptitle = $('.ptitle', P.el), bar = $('.bar', P.el);
function target(f) {
  const a = f.ratio, tall = a < 1 && !small, top = small ? 150 : tall ? 58 : Math.min(190, H * .22), bot = small ? 120 : 84, mw = W - 2 * gut; let h = H - top - bot, w = h * a; if (w > mw) { w = mw; h = w / a }
  return { x: (W - w) / 2, y: top + Math.max(0, (H - top - bot - h) / (small ? 2 : 3)), w, h, tall };
}
function placeUi() {
  const r = P.r, bw = Math.max(r.w, Math.min(W - 2 * gut, 600)); seek.style.left = r.x + 'px'; seek.style.width = r.w + 'px'; seek.style.top = r.y + r.h - 16 + 'px';
  bar.style.width = bw + 'px'; bar.style.left = (W - bw) / 2 + 'px'; bar.style.top = r.y + r.h + 12 + 'px';
  const t = ptitle.style;
  if (r.tall) { t.left = gut + 'px'; t.right = W - r.x + 22 + 'px'; t.textAlign = 'right'; t.bottom = H - r.y - r.h + 4 + 'px' } else { t.left = r.x + 'px'; t.right = gut + 'px'; t.textAlign = 'left'; t.bottom = H - r.y + 12 + 'px' }
}
const box = r => ({ left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
const rectOf = e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height } };
function put(f, from) {
  P.want = 0;   P.f = f; P.r = target(f); const r = P.r; override = { x1: r.x, x2: r.x + r.w, y1: r.y, y2: r.y + r.h };
  fly.classList.remove('ready'); rest(); $$('.tile video, .card video').forEach(v => { if (v.src) { v.pause(); v.removeAttribute('src'); v.load(); v.remove() } }); $$('.live').forEach(e => e.classList.remove('live'));
  pim.src = f.thumb; { const big = new Image(); big.src = f.poster; big.decode().then(() => { if (P.f === f) pim.src = f.poster }, () => {}) } vid.preload = 'auto'; vid.src = f.film; seek.value = 0; seek.style.setProperty('--k', '0%');
  $('h2', ptitle).textContent = f.title; $('p', ptitle).textContent = `${f.note}. ${f.excerpt ? 'Excerpt, ' : ''}${time(f.seconds)}`;
  const fl = $('.full', ptitle); /^https?:\/\//.test(f.fullUrl || '') ? fl.href = f.fullUrl : fl.removeAttribute('href');
  Object.assign(fly.style, box(r)); fly.getAnimations().forEach(a => a.cancel());
  P.el.classList.remove('ui'); fly.animate([box(from), box(r)], { duration: calm ? 1 : 620, easing: 'cubic-bezier(.22,1.12,.36,1)' }).finished.then(() => P.open && P.el.classList.add('ui'), () => {});
  vid.play().catch(() => sync()); sync();
}
function play(id, from) {
  const f = byId[id]; if (!f || P.open) return; P.open = true; S.open(); P.back = document.activeElement; P.src = from;
  P.el.hidden = false; const r = from ? rectOf(from) : { x: W / 2, y: H / 2, w: 2, h: 2 };
  document.body.classList.add('playing', 'locked'); $('main').inert = true; lines.classList.add('top'); put(f, r);
  requestAnimationFrame(() => P.el.classList.add('on')); $('.x', P.el).focus({ preventScroll: true });
}
function close() {
  if (!P.open) return; P.open = false; S.close(); vid.pause(); override = null; P.el.classList.remove('on', 'ui');
  const opts = [P.src, ...$$(`[data-id="${CSS.escape(P.f.id)}"]`)], vis = opts.find(e => { if (!e || !(e === P.src ? P.f.id === (e.dataset.id || e.closest('[data-id]')?.dataset.id || P.f.id) : 1)) return false; const r = e.getBoundingClientRect(); return r.width > 4 && r.bottom > 0 && r.top < H && getComputedStyle(e).visibility !== 'hidden' });
  const to = vis ? rectOf(vis) : { x: W / 2, y: H / 2, w: 0, h: 0 };
  const a = fly.animate([box(P.r), { ...box(to), opacity: vis ? 1 : 0 }], { duration: calm ? 1 : 460, easing: 'cubic-bezier(.3,0,.1,1)', fill: 'forwards' });
  a.finished.then(() => { if (P.open) return; a.cancel(); P.el.hidden = true; vid.removeAttribute('src'); vid.load(); lines.classList.remove('top') }, () => {});
  document.body.classList.remove('playing', 'locked'); $('main').inert = false; P.back?.focus?.({ preventScroll: true });
}
const step = d => { const list = films.filter(f => f.type === P.f.type); put(list[(list.indexOf(P.f) + d + list.length) % list.length], P.r) };
const toggle = () => vid.paused ? vid.play().catch(() => {}) : vid.pause();
const sync = () => { $('.pp', bar).textContent = vid.paused ? 'Play' : 'Pause'; $('.snd', bar).textContent = vid.muted ? 'Sound off' : 'Sound on' };
vid.onplay = vid.onpause = vid.onvolumechange = sync; vid.onplaying = () => fly.classList.add('ready');
vid.ontimeupdate = () => { const d = vid.duration || P.f?.seconds || 1, k = vid.currentTime / d; if (!P.drag) { seek.value = k * 1000; seek.style.setProperty('--k', k * 100 + '%') } $('.tc', bar).textContent = `${time(vid.currentTime)} / ${time(d)}` };
vid.onended = () => step(1);
seek.oninput = () => { P.drag = true; seek.style.setProperty('--k', seek.value / 10 + '%'); if (vid.duration) vid.currentTime = seek.value / 1000 * vid.duration; else P.want = seek.value / 1000 }; vid.onloadedmetadata = () => { if (P.want) vid.currentTime = P.want * vid.duration; P.want = 0 }; seek.onchange = () => P.drag = false;
$('.face', fly).onclick = toggle; $('.pp', bar).onclick = toggle; $('.snd', bar).onclick = () => vid.muted = !vid.muted; $('.next', bar).onclick = () => step(1); $('.prev', bar).onclick = () => step(-1); $('.x', P.el).onclick = close; $('.veil', P.el).onclick = close;
$('.fs', bar).onclick = () => (vid.requestFullscreen ? vid.requestFullscreen().catch(() => {}) : vid.webkitEnterFullscreen?.());
addEventListener('keydown', e => { if (!P.open) return; const typing = e.target === seek; if (e.key === 'Escape') close(); else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); toggle() } else if (e.key === 'ArrowRight' && !typing) step(1); else if (e.key === 'ArrowLeft' && !typing) step(-1);
  else if (e.key === 'Tab') { const q = $$('button,input,a[href]', P.el).filter(b => b.offsetParent !== null), i = q.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); q.at(-1).focus() } else if (!e.shiftKey && i === q.length - 1) { e.preventDefault(); q[0].focus() } } });

/* ---------- sound: every click, and a switch in the menu ---------- */
addEventListener('click', e => { if (!e.target.closest?.('#sfx')) S.click() }, true);
{ const b = $('#sfx'), show = () => { $('span', b).textContent = S.on ? 'Sound on' : 'Sound off'; b.ariaPressed = S.on; b.title = S.on ? 'Turn sound off' : 'Turn sound on' }; b.onclick = () => S.toggle(); S.onchange(show); show() }

/* ---------- every click leaves a mark ---------- */
if (!calm) addEventListener('pointerdown', e => {
  const m = el('div', 'mark'), o = { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' }; m.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
  [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([x, y]) => { const i = el('i'); i.style.cssText = x ? 'width:22px;height:1.5px;margin:-.75px -11px' : 'height:22px;width:1.5px;margin:-11px -.75px'; m.append(i); i.animate([{ transform: 'translate(0,0) scale(.2)', opacity: 1 }, { transform: `translate(${x * 34}px,${y * 34}px) scale(${x ? '0,1' : '1,0'})`, opacity: 1 }], o) });
  const d = el('i'); d.style.cssText = 'width:9px;height:9px;margin:-4.5px;border-radius:50%'; m.append(d); d.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.3)' }, { transform: 'scale(0)' }], o);
  document.body.append(m); setTimeout(() => m.remove(), 560);
}, { passive: true });

$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault(); t.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); history.replaceState(null, '', a.getAttribute('href')) }));
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { measure(); if (P.open) { P.r = target(P.f); override = { x1: P.r.x, x2: P.r.x + P.r.w, y1: P.r.y, y2: P.r.y + P.r.h }; Object.assign(fly.style, box(P.r)) } }, 80) });
measure(); Object.assign(G, { x1: W / 2, x2: W / 2, y1: H / 2, y2: H / 2 });
const begin = () => { measure(); requestAnimationFrame(frame) };
Promise.race([document.fonts ? document.fonts.load('900 40px Archivo').then(() => document.fonts.ready) : 0, new Promise(r => setTimeout(r, 1500))]).then(begin, begin);
addEventListener('load', measure); document.fonts?.ready.then(measure);
new ResizeObserver(() => { clearTimeout(rz); rz = setTimeout(measure, 80) }).observe(tilesEl);
})();
