/* All sounds are made here in code: no audio files to load.
   Browsers keep a page silent until the first click, tap or key press. */
window.SFX = (() => {
  const AC = window.AudioContext || window.webkitAudioContext, KEY = 'hrsh-sound';
  let on = true, cx = null, out, noise, air, airF, lastTick = 0, acc = 0, hush = false, watch = null;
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
    // moving air under the scroll
    const s = cx.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = (n - f) / cx.sampleRate; airF = cx.createBiquadFilter(); airF.type = 'bandpass'; airF.Q.value = .7; airF.frequency.value = 260;
    air = cx.createGain(); air.gain.value = 0; s.connect(airF).connect(air).connect(out); s.start();
  }
  const wake = () => { if (!on) return; start(); if (cx && cx.state !== 'running') cx.resume().catch(() => {}) };
  const ready = () => on && cx && cx.state === 'running';

  function tone(t, f0, f1, len, vol, type = 'sine', pan = 0) {
    const o = cx.createOscillator(), g = cx.createGain(), p = cx.createStereoPanner(); o.type = type; p.pan.value = pan;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .002); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g).connect(p).connect(out); o.start(t); o.stop(t + len + .02);
  }
  function hiss(t, type, f0, f1, len, vol, q = 1, attack = .001, pan0 = 0, pan1 = 0) {
    const s = cx.createBufferSource(), f = cx.createBiquadFilter(), g = cx.createGain(), p = cx.createStereoPanner(); s.buffer = noise; s.loop = true;
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    p.pan.setValueAtTime(pan0, t); p.pan.linearRampToValueAtTime(pan1, t + len);
    s.connect(f).connect(g).connect(p).connect(out); s.start(t, Math.random() * 1.5); s.stop(t + len + .02);
  }
  const play = fn => { if (ready()) fn(cx.currentTime + .004); else if (on && cx) cx.resume().then(() => ready() && fn(cx.currentTime + .004)).catch(() => {}) };

  const api = {
    /* camera shutter: open, close, a little body */
    click: () => play(t => { hiss(t, 'bandpass', 3400, 2300, .022, .75, 1.1); tone(t, 210, 84, .075, .42); hiss(t + .052, 'bandpass', 2300, 1500, .026, .42, 1.3); tone(t + .052, 1180, 720, .02, .06, 'triangle') }),
    hover: () => play(t => tone(t, 1560, 1240, .026, .035, 'sine', rnd(-.25, .25))),
    /* a film perforation passing the gate */
    tick: (v = .5, down = true) => play(t => { const f = (down ? 1 : 1.12) * rnd(.97, 1.03); hiss(t, 'bandpass', 2700 * f, 1900 * f, .014, .2 + .16 * v, 2.2); tone(t, 620 * f, 410 * f, .032, .09 + .07 * v, 'triangle') }),
    /* the grid sliding to a new layout */
    slide: (down = true) => play(t => { const d = down ? 1 : -1; hiss(t, 'bandpass', 340, 1900, .46, .3, .9, .2, -.5 * d, .5 * d); tone(t + .2, 118, 52, .3, .34) }),
    open: () => play(t => { hiss(t, 'bandpass', 260, 3000, .52, .34, .8, .32); tone(t + .3, 150, 46, .42, .42); tone(t + .3, 587, 586, .7, .045); tone(t + .34, 880, 879, .8, .03) }),
    close: () => play(t => { hiss(t, 'bandpass', 2400, 240, .4, .28, .8, .05); tone(t + .26, 96, 50, .2, .26) }),
    /* called every frame with the eased scroll position */
    scroll(dy, dt, quiet) {
      if (!ready()) { acc = 0; return }
      const v = quiet ? 0 : Math.min(1, Math.abs(dy) / Math.max(dt, .008) / 4200), t = cx.currentTime;
      air.gain.setTargetAtTime(v < .012 ? 0 : Math.pow(v, 1.3) * .32, t, .07); airF.frequency.setTargetAtTime(240 + v * 1150, t, .09);
      if (quiet) return; acc += Math.abs(dy);
      if (acc > 86) { acc %= 86; if (t - lastTick > .055) { lastTick = t; api.tick(v, dy > 0) } }
    },
    /* off while a film has the speakers */
    hush(h) { hush = h; if (h && ready()) air.gain.setTargetAtTime(0, cx.currentTime, .04) },
    get hushed() { return hush },
    get on() { return on },
    toggle() { on = !on; try { localStorage.setItem(KEY, on ? 'on' : 'off') } catch {} if (on) { wake(); if (cx) out.gain.setTargetAtTime(.75, cx.currentTime, .02); api.click() } else if (cx) out.gain.setTargetAtTime(0, cx.currentTime, .02); watch?.(on) },
    onchange(f) { watch = f }
  };
  for (const e of ['pointerdown', 'pointerup', 'touchend', 'keydown']) addEventListener(e, wake, { passive: true, capture: true });
  document.addEventListener('visibilitychange', () => { if (!cx) return; document.hidden ? cx.suspend() : on && cx.resume().catch(() => {}) });
  return api;
})();
