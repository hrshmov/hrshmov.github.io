/* All sounds are made here in code: no audio files to load.
   Browsers keep a page silent until the first click, tap or key press. */
window.SFX = (() => {
  const AC = window.AudioContext || window.webkitAudioContext, KEY = 'hrsh-sound';
  let on = true, cx = null, out, room, noise, lastTick = 0, acc = 0, watch = null;
  try { on = localStorage.getItem(KEY) !== 'off' } catch {}
  const rnd = (a, b) => a + Math.random() * (b - a);

  function start() {
    if (!AC || cx) return;
    cx = new AC(); const n = cx.sampleRate * 2, b = noise = cx.createBuffer(1, n, cx.sampleRate), d = b.getChannelData(0);
    let l = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; l = .96 * l + .04 * w; d[i] = w * .35 + l * 2.2 }
    const f = n >> 5; for (let i = 0; i < f; i++) { const k = i / f; d[i] = d[i] * k + d[n - f + i] * (1 - k) } // hides the loop seam
    out = cx.createGain(); out.gain.value = on ? .75 : 0;
    const lim = cx.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 6; lim.attack.value = .002; lim.release.value = .16;
    out.connect(lim).connect(cx.destination);
    // a small, soft room, so the sounds sit in a space instead of on the glass
    const rn = cx.sampleRate * .42 | 0, ir = cx.createBuffer(2, rn, cx.sampleRate);
    for (let c = 0; c < 2; c++) { const q = ir.getChannelData(c); let y = 0; for (let i = 0; i < rn; i++) { const k = i / rn, a = .5 - .44 * k; y += a * ((Math.random() * 2 - 1) - y); q[i] = y * Math.pow(1 - k, 3.2) } }
    const cv = cx.createConvolver(), wet = cx.createGain(); cv.buffer = ir; wet.gain.value = .3; room = cx.createGain(); room.connect(cv).connect(wet).connect(out);
  }
  const wake = () => { if (!on) return; start(); if (cx && cx.state !== 'running') cx.resume().catch(() => {}) };
  const ready = () => on && cx && cx.state === 'running';

  function tone(t, f0, f1, len, vol, type = 'sine', pan = 0, dry = 0) {
    const o = cx.createOscillator(), g = cx.createGain(), p = cx.createStereoPanner(); o.type = type; p.pan.value = pan;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .002); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g).connect(p); p.connect(out); if (!dry) p.connect(room); o.start(t); o.stop(t + len + .02);
  }
  function hiss(t, type, f0, f1, len, vol, q = 1, attack = .001, pan0 = 0, pan1 = 0, dry = 0) {
    const s = cx.createBufferSource(), f = cx.createBiquadFilter(), g = cx.createGain(), p = cx.createStereoPanner(); s.buffer = noise; s.loop = true;
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    p.pan.setValueAtTime(pan0, t); p.pan.linearRampToValueAtTime(pan1, t + len);
    s.connect(f).connect(g).connect(p); p.connect(out); if (!dry) p.connect(room); s.start(t, Math.random() * 1.5); s.stop(t + len + .02);
  }
  /* a wheel tick: a 4 ms snap of the pawl and a very short knock of the body. Nothing glides, nothing rings */
  function tick(t, v, k) { hiss(t, 'bandpass', 3400 * k, 3000 * k, .0055, .2 * v, 1.1, .0006, 0, 0, 1); tone(t, 1560 * k, 1500 * k, .009, .034 * v, 'sine', 0, 1); tone(t, 410 * k, 395 * k, .013, .06 * v, 'sine', 0, 1) }
  const play = fn => { if (ready()) fn(cx.currentTime + .004); else if (on && cx) cx.resume().then(() => ready() && fn(cx.currentTime + .004)).catch(() => {}) };

  const api = {
    /* camera shutter: crisp first curtain, warm body, softer second curtain */
    click: () => play(t => { const k = rnd(.97, 1.03); hiss(t, 'highpass', 5200, 4200, .009, .3, .7); hiss(t, 'bandpass', 2900 * k, 1900 * k, .02, .62, 1.2); tone(t, 196 * k, 72, .085, .5); tone(t, 880 * k, 520, .014, .12, 'triangle'); hiss(t + .058, 'bandpass', 2100 * k, 1300, .024, .36, 1.4); tone(t + .058, 150, 88, .05, .2) }),
    hover: () => play(t => tone(t, 990, 930, .03, .022, 'sine', rnd(-.2, .2))),
    /* a new chapter: the same tick as scrolling, one size bigger */
    step: () => play(t => tick(t, 1.9, .72)),
    open: () => play(t => { hiss(t, 'lowpass', 180, 1500, .42, .3, .5, .28); tone(t + .26, 120, 48, .34, .46); tone(t + .26, 293.7, 293, .7, .06); tone(t + .3, 440, 439, .8, .045); tone(t + .34, 587.3, 586, .9, .03) }),
    close: () => play(t => { hiss(t, 'lowpass', 1300, 160, .32, .26, .5, .03); tone(t + .2, 110, 54, .18, .34); tone(t + .02, 440, 293.7, .24, .035) }),
    /* scrolling: tiny dry ticks, one every so many pixels, like the picker wheel on a phone. No notes, no echo */
    scroll(dy, quiet) {
      if (!ready() || quiet) { acc = 0; return }
      acc += Math.abs(dy); const t = cx.currentTime, gap = Math.max(96, innerHeight * .13);
      if (acc > gap) { acc %= gap; if (t - lastTick > .05) { const rush = Math.min(1, Math.max(0, .16 - (t - lastTick)) / .11); lastTick = t; tick(t + .002, 1 - .45 * rush, rnd(.97, 1.03)) } }
    },
    get on() { return on },
    toggle() { on = !on; try { localStorage.setItem(KEY, on ? 'on' : 'off') } catch {} if (on) { wake(); if (cx) out.gain.setTargetAtTime(.75, cx.currentTime, .02); api.click() } else if (cx) out.gain.setTargetAtTime(0, cx.currentTime, .02); watch?.(on) },
    onchange(f) { watch = f }
  };
  for (const e of ['pointerdown', 'pointerup', 'touchend', 'keydown']) addEventListener(e, wake, { passive: true, capture: true });
  document.addEventListener('visibilitychange', () => { if (!cx) return; document.hidden ? cx.suspend() : on && cx.resume().catch(() => {}) });
  return api;
})();
