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
let W, H, small, gut;
const sec = { top: $('#top'), frames: $('#frames'), work: $('#work'), edit: $('#edit'), about: $('#about'), contact: $('#contact') };
const R = {};
function measure() {
  W = document.documentElement.clientWidth; H = innerHeight; small = W <= 760;
  gut = parseFloat(getComputedStyle($('#nav')).paddingLeft);
  for (const k in sec) { const r = sec[k].getBoundingClientRect(); R[k] = { t: r.top + scrollY, h: r.height } }
  const cl = $('#about .cell').getBoundingClientRect(); R.cell = { x: cl.left, w: cl.width, t: cl.top + scrollY, h: cl.height };
  fitName(); fitBig(); fitTitles(); fitGag(); fitCurve(); chs.forEach(c => c.L = c.track.offsetHeight * 114 / 64 * 12); fitRail();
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
  const im = el('img'); im.src = f.thumb; im.alt = ''; im.draggable = false; const tcd = el('span', 'tcd'), run = el('i', 'run'); tcd.ariaHidden = 'true'; b.append(im, tcd, run); deck.append(b);
  const y = N > 1 ? 1 - 2 * (i + .5) / N : 0, a = i * 2.39996, r = Math.sqrt(1 - y * y);
  return { b, f, tcd, run, at: i * 7.3 % f.seconds, fr: -1, ar: clamp(f.ratio, .5625, 1.9), x: Math.cos(a) * r, y, z: Math.sin(a) * r, k: null, hov: 0, h: 0 };
});
/* seven cards make the fan; the first one is the big one in the middle */
[0, 1, 2, 3, 4, 5, 6].forEach((n, i) => { const c = cards[n]; if (c) { c.k = [0, -1, 1, -2, 2, -3, 3][i]; if (Math.abs(c.k) % 2) c.b.classList.add('tint') } });
let rot = 0, vel = .1, dir = 1, intro = calm ? 1 : 0, dragX = null, moved = 0;
deck.addEventListener('pointerdown', e => { dragX = e.clientX; moved = 0 });
addEventListener('pointermove', e => { if (dragX === null) return; const d = e.clientX - dragX; dragX = e.clientX; moved += Math.abs(d); if (moved > 6) deck.classList.add('grab'); spin(d) });
/* the frames in front go the way the hand goes, and keep drifting that way after it lets go */
const spin = d => { if (!d) return; dir = d > 0 ? -1 : 1; rot -= d * .005; vel = clamp(-d * .22, -4, 4) };
deck.addEventListener('wheel', e => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); spin(clamp(-e.deltaX * .5, -40, 40)) }, { passive: false });
const drop = () => { dragX = null; deck.classList.remove('grab') };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
deck.addEventListener('click', e => { const c = e.target.closest('.card'); if (c && moved < 8) play(c.dataset.id, c) });

function drawTop(p, dt, q) {
  const st = seg(p, .16, .36), s = io(st), fan = outE(seg(p, .36, .5)), stair = io(seg(p, .64, .8)), exit = seg(p, .78, .95);
  if (dragX === null) { vel += ((calm ? 0 : .13 * dir) - vel) * Math.min(1, dt * 1.6); rot += vel * dt }
  deck.classList.toggle('fan', st > .6);
  const cx = W / 2, low = small && H < 720, cy = H * (low ? .42 : small ? .47 : .5), rx = small ? W * .43 : Math.min(W * .41, H * .86), ry = low ? H * .25 : small ? H * .29 : H * .33;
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
    const front = s > .5 ? c.k !== null : Z > .15 && inn > .9; c.b.classList.toggle('front', front); c.b.classList.toggle('slim', w < 84);
    if (!calm) c.at = (c.at + dt) % c.f.seconds; if (front) { const n = c.at * 24 | 0; if (n !== c.fr) { c.fr = n; c.tcd.textContent = `${time(c.at)}:${String(n % 24).padStart(2, '0')}`; c.run.style.setProperty('--k', (c.at / c.f.seconds).toFixed(4)) } }
    e.transform = `translate3d(${(x - w / 2).toFixed(1)}px,${(y - h / 2).toFixed(1)}px,0)`; e.visibility = w < 2 ? 'hidden' : 'visible';
  });
  /* the name leaves the centre and parks on the grid corner */
  const nx = (W - nameW) / 2, ny = cy - nameH * .5, ns = small ? .58 : clamp((W * .28 - gut - 14) / nameW, .2, 1), tx = small ? gut : G.x2 + 12, tyy = small ? 76 : G.y1 + 12, m = io(seg(p, .18, .4));
  nameEl.style.transform = `translate3d(${mix(nx, tx, m)}px,${mix(ny, tyy, m)}px,0) scale(${mix(1, ns, m)})`;
  rows.forEach((r, ri) => [...r.children].forEach((l, li) => { const t = calm ? 1 : outE(clamp(intro * 1.9 - .35 - ri * .12 - li * .045)), u = io(clamp(q * 12 - .1 - ri * .1 - li * .05)); l.style.transform = t < 1 ? `translateY(${(1 - t) * 104}%)` : u ? `translateY(${-u * 106}%)` : 'none' }));
  const t = 1 - seg(p, .08, .18), hint = seg(intro, .75, 1) * t; $('.role').style.opacity = hint; $('.hint').style.opacity = hint;
  const say = $('.say'); if (say) { const a = seg(p, .42, .52) * (1 - seg(p, .78, .86)); say.style.opacity = a; say.style.transform = `translateY(${(1 - seg(p, .42, .52)) * 26}px)` }
  const A = small ? [.05, .95, .13, low ? .7 : .78] : [.07, .93, .14, .86], B = small ? [.05, .95, .3, .72] : [.1, .72, .17, .79];
  const g = A.map((a, i) => mix(a, B[i], m)), wob = calm ? 0 : Math.sin(now * .0006) * 4;
  if (intro < 1 && !calm) { const k = outE(clamp(intro * 1.6)); setT(mix(.5, g[0], k) * W, mix(.5, g[1], k) * W, mix(.5, g[2], k) * H, mix(.5, g[3], k) * H) }
  else setT(g[0] * W + wob, g[1] * W + wob * .6, g[2] * H - wob * .5, g[3] * H + wob * .5);
  drawCurve(1 - seg(p, .04, .2), dt);
  return drawGag(q);
}

/* ---------- behind the name: a keyframe graph, the way an edit is eased. The playhead runs along it and every keyframe answers ---------- */
const lead = $('#lead'), curve = $('#curve'), cph = $('.cph', lead), KEYS = [[-.02, .78], [.14, .78], [.33, .2], [.6, .74], [.83, .19], [1.02, .19]]; let kf = [], line = [], head = 0, drawn = -1;
function fitCurve() {
  const P = KEYS.map(([x, y]) => [x * W, (small ? .1 + y * .82 : y) * H]), n = v => v.toFixed(1); let d = `M${n(P[0][0])} ${n(P[0][1])}`, h = '', k = ''; line = [];
  for (let i = 1; i < P.length; i++) {
    const [a, b] = P[i - 1], [x, y] = P[i], c = (x - a) * .52; d += `C${n(a + c)} ${n(b)} ${n(x - c)} ${n(y)} ${n(x)} ${n(y)}`;
    for (let s = 0; s < 40; s++) { const u = s / 40, w = 1 - u; line.push([w * w * w * a + 3 * w * w * u * (a + c) + 3 * w * u * u * (x - c) + u * u * u * x, (w * w * w + 3 * w * w * u) * b + (3 * w * u * u + u * u * u) * y]) }
  }
  P.slice(1, -1).forEach(([x, y], i) => {
    const l = i ? (x - P[i][0]) * .52 : 0, r = i < 3 ? (P[i + 2][0] - x) * .52 : 0, dot = v => `<circle cx="${n(v)}" cy="${n(y)}" r="4"/>`;
    h += `<path d="M${n(x - l)} ${n(y)}H${n(x + r)}"/>` + (l ? dot(x - l) : '') + (r ? dot(x + r) : ''); k += `<g transform="translate(${n(x)} ${n(y)})"><rect x="-6" y="-6" width="12" height="12"/></g>`;
  });
  curve.setAttribute('viewBox', `0 0 ${W} ${H}`); curve.innerHTML = `<g class="hd">${h}</g><path class="ln" pathLength="1" d="${d}"/>${k}`; kf = $$('rect', curve).map((e, i) => ({ e, x: P[i + 1][0], a: intro < 1 ? -1 : 0 })); drawn = -1;
}
function drawCurve(o, dt) {
  lead.style.visibility = o ? 'visible' : 'hidden'; if (!o) return; lead.style.opacity = o;
  const k = calm ? 1 : io(clamp(intro * 1.15)); if (drawn !== k) { drawn = k; $('.ln', curve).style.strokeDashoffset = 1 - k; $('.hd', curve).style.opacity = seg(k, .7, 1) }
  head = calm ? W * .6 : intro < 1 ? k * W : head + dt * W / 8; if (head > W * 1.06) head = -W * .06;
  let i = 0; while (i < line.length - 2 && line[i + 1][0] < head) i++; const a = line[i], b = line[i + 1], y = mix(a[1], b[1], clamp((head - a[0]) / Math.max(1, b[0] - a[0])));
  cph.style.transform = `translate3d(${head.toFixed(1)}px,0,0)`; cph.firstChild.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
  kf.forEach(q => { const hit = Math.max(0, 1 - Math.abs(head - q.x) / (W * .035)); q.a += ((k < 1 && head < q.x ? -1 : hit) - q.a) * Math.min(1, dt * 9); q.e.style.transform = `rotate(45deg) scale(${Math.max(0, 1 + q.a * .9).toFixed(3)})` });
}

/* ---------- after the opening: the export that never ends. Its bar floods the screen and becomes the first cell ---------- */
const gagEl = $('#gag'), flood = $('#flood'), GAG = (C.gag || []).filter(g => g.file); let gagOn = -1;
const gn = GAG.map(g => { const e = el('p', 'heavy', g.file); $('.names', gagEl).append(e); return e }), go = GAG.slice(0, -1).map(g => { const e = el('li', '', g.file); $('.old', gagEl).append(e); return e });
function fitGag() { const b = small ? .9 : .68; gn.forEach(e => { e.style.fontSize = '100px'; const r = document.createRange(); r.selectNodeContents(e); e.style.fontSize = Math.min((W * b - (small ? 24 : 56)) / Math.max(1, r.getBoundingClientRect().width) * 100, H * (small ? .2 : .27)) + 'px' }) }
function drawGag(q) {
  const on = q > .015, n = GAG.length; gagEl.classList.toggle('off', !on); flood.classList.toggle('off', !on); if (!on) { gagOn = -1; return 0 }
  const box = small ? [.05, .95, .36, .6] : [.16, .84, .3, .66], k = io(seg(q, .01, .1)), fl = io(seg(q, .84, .985));
  const m = i => mix(mix([T.x1 / W, T.x2 / W, T.y1 / H, T.y2 / H][i], box[i], k), i % 2, fl); { const a = [0, 1, 2, 3].map(m); setT(a[0] * W, a[1] * W, a[2] * H, a[3] * H) }
  const f = n ? seg(q, .07, .8) * (n + .35) : 1, i = Math.min(n - 1, Math.floor(f)), l = f - i, end = i === n - 1;
  const pc = !n ? 1 : end ? (l < .5 ? outE(l / .5) * .99 : l < .95 ? .99 : 1) : outE(seg(l, .02, .5));
  if (i !== gagOn) { if (gagOn >= 0) S.step(); gagOn = i }
  gn.forEach((e, x) => { const a = x === i ? outE(seg(l, 0, x ? .16 : .3)) : 0; e.style.visibility = x === i ? 'visible' : 'hidden'; e.style.transform = `translate3d(0,${((1 - a) * 60).toFixed(1)}%,0)`; e.style.opacity = a });
  go.forEach((e, x) => e.classList.toggle('on', x < i));
  const note = $('.note', gagEl), done = end ? l >= .95 : l > .55, tx = !n ? '' : done ? GAG[i].note : end && l > .5 ? 'Still at 99%. Every editor knows this part.' : 'Exporting'; if (note.textContent !== tx) note.textContent = tx; note.classList.toggle('say2', done);
  const pt = Math.floor(pc * 100) + '%', pe = $('.pct', gagEl); if (pe.textContent !== pt) pe.textContent = pt;
  const bh = small ? 10 : 14, top = mix(G.y2 - bh, G.y1, clamp(fl * 1.8)), over = fl * 3;
  flood.style.clipPath = `inset(${Math.max(0, top - over).toFixed(1)}px ${Math.max(0, W - G.x1 - (G.x2 - G.x1) * pc - over).toFixed(1)}px ${Math.max(0, H - G.y2 - over).toFixed(1)}px ${Math.max(0, G.x1 - over).toFixed(1)}px)`;
  gagEl.style.opacity = 1 - seg(fl, .1, .4);
  return fl;
}

/* ---------- chapters: a monitor in the grid cell, and under it the timeline that is playing in it ---------- */
const SHOT = 1.4, SHOTS = 6, DUR = SHOT * SHOTS;
let speed = 0;
const fstage = $('#frames .stage');
const pick = (id, type, n) => byId[id] || films.filter(f => f.type === type)[n] || films[0];
const chs = types.map(t => {
  const d = el('div', 'ch' + (t.tone === 'red' ? ' red' : '')), of = films.filter(f => f.type === t.id), main = pick(t.from, t.id, 0);
  const pic = (f, c) => { const b = el('button', 'pic ' + c); b.dataset.id = f.id; b.ariaLabel = `Play ${f.title}`; const im = el('img'); im.loading = 'lazy'; im.src = f.poster; im.alt = ''; b.append(im, el('span', '', f.title)); return b };
  const h = el('h2', 'ttl'); t.title.forEach(w => { const s = el('span'); s.append(el('i', '', w)); h.append(s) });
  const list = el('div', 'list'); [...of].sort((a, b) => !!b.orbit - !!a.orbit).slice(0, 6).forEach(f => { const b = el('button', '', f.title); b.dataset.id = f.id; list.append(b) });
  const open = el('button', 'open'); open.dataset.id = main.id; open.ariaLabel = `Play ${main.title}`;
  const all = el('button', 'all link', of.length > 1 ? `See all ${of.length}` : 'See it in the index'); all.onclick = () => { filter(t.id); sec.work.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }) };
  const c = el('div', 'c'), v = el('video'); v.muted = v.loop = v.playsInline = true; v.preload = 'none'; v.tabIndex = -1; v.dataset.src = `media/chap/${t.id}`; c.append(v);
  const reel = el('div', 'reel'), track = el('div', 'track'), film = el('i', 'film'), wave = el('i', 'wave'), nm = el('span', 'nm'), tc = el('span', 'tc'); reel.ariaHidden = 'true'; track.append(film, wave); reel.append(track, el('i', 'ph'), nm, tc);
  { let s = t.id.length * 977 + 13, q = ''; const r = () => (s = s * 16807 % 2147483647) / 2147483647, n = 228; for (let j = 0; j < n; j++) { const cut = j % (n / SHOTS) / (n / SHOTS), a = (8 + r() * 26) * (.45 + .55 * Math.abs(Math.sin(j * .23))) + 16 * Math.exp(-cut * 9); q += `M${j * 6 + 3} ${(50 - a).toFixed(1)}V${(50 + a).toFixed(1)}` }
    wave.style.setProperty('--w', `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1368 100' preserveAspectRatio='none'><path d='${q}' stroke='#000' stroke-width='2.4'/></svg>`)}")`) }
  d.append(c, reel, pic(pick(t.a, t.id, 1), 'a'), pic(pick(t.b, t.id, 2), 'b'), h, el('p', 'cap', t.note), list, open, all);
  d.addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) play(b.dataset.id, b.classList.contains('open') || b.closest('.list') ? d.querySelector('.c') : b) });
  $('#chapters').append(d); return { t, d, v, film, wave, track, nm, tc, open, main, tt: 0, shot: -1, ids: (t.shots || []).map(i => byId[i]) };
});
sec.frames.style.height = chs.length * 160 + 40 + 'vh';
let chOn = -1;
const gridOf = t => small ? [.05, .95, .33, .63] : t.grid;
const ready = c => { if (!c || c.v.src) return; c.v.poster = c.v.dataset.src + '.jpg'; c.film.style.backgroundImage = `url(${c.v.dataset.src}-strip.jpg)`; if (!calm) { c.v.preload = 'auto'; c.v.src = c.v.dataset.src + '.mp4' } };
let mon = null, aOn = false;
function monitor(c) { if (mon === c) return; mon?.v.pause(); mon = c; if (c && !calm) c.v.play().catch(() => {}) }
function drawFrames(P, dt = 0) {
  const f = clamp(P) * chs.length, i = Math.min(chs.length - 1, Math.floor(f)), l = f - i, c = chs[i], { t, d, v } = c;
  if (i !== chOn) { chs.forEach((c, n) => c.d.classList.toggle('on', n === i)); if (chOn >= 0) S.step(); chOn = i; ready(c); ready(chs[i + 1]) }
  const g = gridOf(t), pr = i ? gridOf(chs[i - 1].t) : [0, 1, 0, 1], k = io(seg(l, i ? 0 : .02, i ? .16 : .24)), z = seg(l, .16, 1) * (small ? .008 : .024);
  setT((mix(pr[0], g[0], k) - z) * W, (mix(pr[1], g[1], k) + z) * W, (mix(pr[2], g[2], k) - z) * H, (mix(pr[3], g[3], k) + z) * H);
  const o = i ? 0 : .08, set = (n, x) => d.style.setProperty(n, x.toFixed(3));
  set('--g', i ? outE(seg(l, .03, .17)) : 1); set('--v', io(seg(l, .07 + o, .22 + o))); set('--t', outE(seg(l, .1 + o, .26 + o))); { const a = io(seg(l, .01 + o, .18 + o)); aOn = a * G.y1 > 30; set('--a', a) } set('--z', mix(1.16, 1, l));
  vars(fstage);
  if (dt) {   /* the strip runs on the clip's own clock, so each cut passes the playhead when the picture cuts */
    let e = v.currentTime - c.tt; e -= Math.round(e / DUR) * DUR; if (!v.paused && v.readyState > 2) c.tt += dt; c.tt += Math.abs(e) > .2 ? e : e * Math.min(1, dt * 5); c.tt = (c.tt % DUR + DUR) % DUR;
    c.track.style.transform = `translate3d(${((G.x2 - G.x1) / 2 - c.tt / DUR * c.L).toFixed(1)}px,0,0)`;
    const s = Math.min(SHOTS - 1, c.tt / SHOT | 0), fr = c.tt * 24 | 0; c.tc.textContent = [0, fr / 24 | 0, fr % 24].map(n => String(n).padStart(2, '0')).join(':');
    if (s !== c.shot) { c.shot = s; const m = c.ids[s] || c.main; c.nm.textContent = m.title; c.open.dataset.id = m.id; c.open.ariaLabel = `Play ${m.title}` }
  }
  return t.tone === 'red' || (!i && l < .1) ? (!i ? 2 : 1) : 0;
}

/* long words shrink so a title never leaves its cell */
function fitTitles() {
  chs.forEach(({ t, d }) => {
    const h = $('.ttl', d); h.style.fontSize = '';
    const ws = $$('i', h).map(i => { const r = document.createRange(); r.selectNodeContents(i); return r.getBoundingClientRect().width });
    const room = small ? W * .6 - gut - 10 : (t.grid[0] - .024) * W - 16 - 22, w = Math.max(...ws);
    if (w > room) h.style.fontSize = parseFloat(getComputedStyle(h).fontSize) * room / w + 'px';
  });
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

/* ---------- over a film the pointer turns into the play button ---------- */
if (!touch) {
  const cur = $('#cur'), body = document.body.classList; let over = null, mouse = false;
  const show = () => { const on = mouse && !!over && !P.open && !deck.classList.contains('grab'); cur.classList.toggle('on', on); body.toggle('cur', on) };
  const move = e => { mouse = e.pointerType === 'mouse'; cur.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`; const t = e.target.closest?.('.card,.pic,.ch .open,.tile .im') || null; over = t; show() };
  addEventListener('pointermove', move, { passive: true }); addEventListener('pointerover', move, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { over = null; show() });
  addEventListener('pointerdown', () => cur.classList.add('down')); addEventListener('pointerup', () => { cur.classList.remove('down'); show() });
  addEventListener('click', () => requestAnimationFrame(show));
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
function fitBig() { let8.forEach(l => l.i.style.fontStretch = '62%'); big.style.fontSize = '100px'; const w = let8.reduce((a, l) => a + l.i.getBoundingClientRect().width, 0); big.style.fontSize = (W - 2 * gut) * .8 / w * 100 + 'px'; sec.contact.style.setProperty('--bh', big.offsetHeight + $('footer').offsetHeight - 1 + 'px'); let8.forEach(l => l.w = 62) }
/* the sky clip plays only while the section is on screen */
const sky = $('#sky video'); sky.dataset.src = `media/chap/contact${innerWidth <= 760 ? '-tall' : ''}`; let skyOn = 0;
function drawSky(on) {
  if (on && !sky.poster) sky.poster = sky.dataset.src + '.jpg';
  if (on && !calm && !sky.src) sky.src = sky.dataset.src + '.mp4';
  if (on !== skyOn) { skyOn = on; if (sky.src) on ? sky.play().catch(() => { skyOn = 0 }) : sky.pause() }
}
function drawContact(dt) {
  { const r = big.getBoundingClientRect(), k = calm ? 1 : clamp((H - r.top) / (r.height + 60) * 1.25 - .15); let8.forEach((l, i) => l.i.style.transform = `translate3d(0,${((1 - outE(clamp(k * 1.7 - i * .1))) * 104).toFixed(1)}%,0)`) }
  if (!calm) { const r = big.getBoundingClientRect(), near = !touch && py > r.top - 160;
    let8.forEach((l, i) => { const c = r.left + (i + .5) / let8.length * r.width, v = near ? 62 + 58 * Math.exp(-Math.pow((px - c) / (r.width * .13), 2)) : 62 + 26 * Math.pow(Math.max(0, Math.sin(now * .0011 - i * .7)), 3); l.w += (v - l.w) * Math.min(1, dt * 8); l.i.style.fontStretch = l.w.toFixed(1) + '%' }) }
}

/* ---------- the way down: next-scene button, the page as a timeline, and a nudge like the one in Reels ---------- */
const cue = $('#cue'), peek = $('#peek'), rail = $('#rail'), railHead = $('.pl', rail), marks = []; let railH = 0, gl = 0, glTo = null;
const chapterY = i => R.frames.t + (i + .45) / chs.length * (R.frames.h - H);
const stops = () => { const U = R.top.h / 7.6; return [0, U * 2.2, U * 5.05, ...chs.map((c, i) => chapterY(i)), R.work.t] };
function halt() { cancelAnimationFrame(gl); glTo = null }
function glide(y) {
  halt(); if (calm) return scrollTo(0, y); glTo = y; const a = scrollY, d = clamp(Math.abs(y - a) / H * 950, 700, 3200); let t0;
  const go = t => { t0 ??= t; const k = clamp((t - t0) / d); scrollTo(0, a + (y - a) * (k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k))); k < 1 ? gl = requestAnimationFrame(go) : glTo = null }; gl = requestAnimationFrame(go);
}
['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(n => addEventListener(n, () => glTo !== null && halt(), { passive: true }));
let from = null; cue.addEventListener('pointerdown', () => from = glTo, true);
cue.onclick = () => { const y = from ?? scrollY; from = null; glide(stops().find(s => s > y + H * .2) ?? R.work.t) };
[['Intro', () => 0, 1], ...chs.map(({ t }, i) => [t.label, () => chapterY(i)]), ['All work', () => R.work.t, 1], ['Short film', () => R.edit.t, 1], ['About', () => R.about.t, 1], ['Contact', () => R.contact.t, 1]].forEach(([name, y, maj]) => {
  const b = el('button', maj ? 'maj' : ''); b.type = 'button'; b.append(el('span', '', name)); b.onclick = () => { halt(); scrollTo({ top: y(), behavior: calm ? 'auto' : 'smooth' }) }; rail.append(b); marks.push({ b, y });
});
const pageEnd = () => Math.max(1, document.documentElement.scrollHeight - H);
function fitRail() { railH = rail.offsetHeight; const m = pageEnd(); marks.forEach(k => k.b.style.top = clamp(k.y() / m) * 100 + '%'); rail.end = m; peek.style.setProperty('--up', liftMax() + 'px') }
/* nobody has scrolled for a while: the screen slides up, shows what is below, and drops back. Twice at most, never after a scroll */
const liftMax = () => H * (small ? .15 : .17), NUDGE = 2.1; let idle = 0, nudges = 0, nt = -1, lift = 0, lifted = false;
const wave = t => t < .3 ? outE(t / .3) : t < .62 ? 1 : t < .8 ? 1 - Math.pow((t - .62) / .18, 2) : .13 * Math.sin((t - .8) / .2 * Math.PI);
function drawNudge(dt) {
  if (sy > 4) nudges = 9;
  const busy = dragX !== null || P.open || calm || intro < 1 || cards.some(c => c.hov);
  if (nt >= 0) { nt += dt / NUDGE; if (nudges === 9 || P.open || dragX !== null || nt >= 1) nt = -1 }
  else if (nudges < 2) { idle = busy ? 0 : idle + dt; if (idle > (nudges ? 5 : 3)) { idle = 0; nudges++; nt = 0 } }
  const to = nt >= 0 ? wave(nt) * liftMax() : 0; lift = nt >= 0 ? to : lift * Math.exp(-dt * 12); if (lift < .3 && nt < 0) lift = 0;
  if (!lift && !lifted) return; lifted = lift > 0; const y = lifted ? `translate3d(0,${-lift.toFixed(1)}px,0)` : '';
  topStage.style.transform = y; lines.style.transform = y; cue.style.setProperty('--lift', -lift.toFixed(1) + 'px'); cue.classList.toggle('lifting', lifted); peek.style.visibility = lifted ? 'visible' : 'hidden';
}
function drawWay(dt, red, inTop) {
  const small1 = sy > H * .25, on = intro >= 1 && !P.open && sy < R.work.t - H * .75, c = cue.classList;
  c.toggle('on', on); c.toggle('sm', small1); c.toggle('tuck', !inTop); c.toggle('inv', !!red);
  const k = clamp(sy / rail.end); rail.style.setProperty('--k', k.toFixed(4)); railHead.style.transform = `translate3d(0,${(k * railH).toFixed(1)}px,0)`; rail.classList.toggle('on', intro >= 1); rail.classList.toggle('inv', !!red || sy + H * .5 > R.about.t);
  drawNudge(dt);
}
addEventListener('load', () => { $('i', peek).style.backgroundImage = `url(media/chap/${types[0].id}-strip.jpg)` });

/* ---------- frame loop ---------- */
let now = 0, last = 0, sy = scrollY, topOn = null; const topStage = $('#top .stage');
const at = (r, y) => y >= r.t && y < r.t + r.h;
function frame(ms) {
  requestAnimationFrame(frame); const dt = Math.min(.1, (ms - last) / 1000 || .016); last = ms; now = ms;
  const s = scrollY, was = sy; sy += (s - sy) * (calm ? 1 : 1 - Math.exp(-dt * 11)); if (Math.abs(s - sy) < .2) sy = s; speed += (Math.abs(sy - was) / dt - speed) * Math.min(1, dt * 12); S.scroll(sy - was, P.open);
  if (intro < 1) intro = sy > H * .2 ? 1 : Math.min(1, intro + dt / 1.9);
  if (override) Object.assign(T, override);
  const k = 1 - Math.exp(-dt * (override ? 15 : intro < 1 ? 14 : 10)); for (const n in G) G[n] += (T[n] - G[n]) * k;
  drawLines(); if (P.open) placeUi();
  const mid = sy + H * .5, prog = r => clamp((sy - r.t) / Math.max(1, r.h - H)); let red = false;
  const U = R.top.h / 7.6, inTop = (sy < R.frames.t || s < R.frames.t) && s < R.frames.t + U * .9; let cover = 0;
  if (inTop !== topOn) { topOn = inTop; topStage.classList.toggle('off', !inTop) }
  if (inTop) { cover = drawTop(clamp(sy / (U * 3.6)), dt, clamp((sy - U * 3.2) / (R.frames.t - U * 3.2))); red = cover > .5; vars(topStage); if (sy + H > R.frames.t) { const k = { ...T }; drawFrames(0); Object.assign(T, k) } }
  else if (at(R.frames, mid)) { red = drawFrames(prog(R.frames), dt); cover = red === 2 }
  else if (at(R.work, mid)) setT(gut * .5, W - gut * .5, -30, H + 30);
  else if (at(R.edit, mid)) { setT(gut * .5, W - gut * .5, H * .48, H + 30); red = true }
  else if (at(R.about, mid) && C.portrait.full) { setT(gut * .5, W - gut * .5, R.about.t - s, R.contact.t - s); red = true }
  else if (at(R.about, mid)) setT(R.cell.x, R.cell.x + R.cell.w, R.cell.t - s, R.cell.t + R.cell.h - s);
  else setT(gut * .5, W - gut * .5, -30, big.getBoundingClientRect().top);
  if (sy + H > R.edit.t && sy < R.edit.t + R.edit.h) drawEdit(prog(R.edit));
  if (sy + H > R.about.t && sy < R.about.t + R.about.h) sec.about.style.setProperty('--p', calm ? 1 : outE(clamp((sy + H - R.about.t - H * .25) / (H * .6))).toFixed(4));
  if (sy + H > R.contact.t) drawContact(dt); if (!sky.poster && sy + H * 2.5 > R.contact.t) sky.poster = sky.dataset.src + '.jpg'; drawSky(+(sy + H > R.contact.t && !P.open));
  if (sy + H * 2.5 > R.frames.t) ready(chs[0]);
  monitor(!inTop && !P.open && sy < R.frames.t + R.frames.h ? chs[chOn] : null);
  if (touch) touchLoops(dt);
  drawWay(dt, red, inTop);
  const c = document.body.classList, inE = at(R.edit, sy + 30), inF = !inTop && at(R.frames, sy + 30), rc = inF ? !!red : cover > .97;
  lines.classList.toggle('on-red', !override && red); const inC = !small && sy + 36 > R.contact.t + H * .13; const onP = !!C.portrait.full && at(R.about, sy + 36); const solid = at(R.work, sy + 60) || (small && sy + 60 > R.about.t); c.toggle('solid', solid); c.toggle('end', !small && sy + H > R.contact.t + H && big.getBoundingClientRect().top < H * .92); c.toggle('light-l', !solid && (inE || onP || (inF && (chOn > 0 || aOn)) || inC || rc)); c.toggle('nav-red', !solid && (inE || rc)); c.toggle('light-r', !solid && (inE || inC || onP || rc)); c.toggle('dark', !!C.portrait.full && (small ? sy + 60 > R.about.t : sy > R.about.t + 30 && sy + 40 < R.contact.t));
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
  fly.classList.remove('ready'); $$('.tile video, .card video').forEach(v => { if (v.src) { v.pause(); v.removeAttribute('src'); v.load(); v.remove() } }); $$('.live').forEach(e => e.classList.remove('live'));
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
const begin = () => { measure(); requestAnimationFrame(ms => { frame(ms); document.body.classList.add('go') }) };
Promise.race([document.fonts ? document.fonts.load('900 40px Archivo').then(() => document.fonts.ready) : 0, new Promise(r => setTimeout(r, 1500))]).then(begin, begin);
addEventListener('load', measure); document.fonts?.ready.then(measure);
new ResizeObserver(() => { clearTimeout(rz); rz = setTimeout(measure, 80) }).observe(tilesEl);
})();
