// A small generative surf-electronica band: drums, bass, plucked guitar, pads. Layers come in with the action.
export const LOW = [1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0], TAK = [0, 0, 1, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 1, 1, 1]; // dhol strokes per bar, shared with the drummers' hands
export function makeMusic() {
  let c, out, nb, step = 0, at = 0, desi = false, id = null, hot = 0, key = 0; const hz = m => 440 * 2 ** ((m - 69) / 12);
  const env = (t, a, d, to = out) => { const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(a, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + d); g.connect(to); return g; };
  const osc = (ty, f, t, d, a, cut) => { const o = c.createOscillator(); o.type = ty; o.frequency.setValueAtTime(f, t); let n = env(t, a, d); if (cut) { const l = c.createBiquadFilter(); l.type = 'lowpass'; l.frequency.setValueAtTime(cut, t); l.frequency.exponentialRampToValueAtTime(cut * .25, t + d); l.Q.value = 4; l.connect(n); n = l; } o.connect(n); o.start(t); o.stop(t + d + .02); return o; };
  const noise = (t, d, a, ty, f) => { const s = c.createBufferSource(); s.buffer = nb; const l = c.createBiquadFilter(); l.type = ty; l.frequency.value = f; s.connect(l).connect(env(t, a, d)); s.start(t, Math.random()); s.stop(t + d + .02); };
  const CH = [[45, 0, 3, 7, 10], [41, 0, 4, 7, 11], [48, 0, 4, 7, 9], [43, 0, 4, 7, 9]], KICK = [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0], RIFF = [0, -1, 2, -1, 3, 2, -1, 4, -1, 3, -1, 2, 1, -1, 2, -1], BASS = [1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0];
  function play(i, t) {
    const b = i % 16, bar = i / 16 | 0, ch = CH[bar % 4], r = ch[0] + key;
    if (KICK[b]) osc('sine', 150, t, .22, .75).frequency.exponentialRampToValueAtTime(42, t + .11);
    if (b === 4 || b === 12) { noise(t, .17, .34, 'highpass', 1500); osc('triangle', 190, t, .09, .22); }
    if (b % 2 === 0 || hot > .55) noise(t, b % 4 === 2 ? .09 : .035, b % 4 === 2 ? .13 : .07, 'highpass', 8000);
    if (BASS[b]) osc('sawtooth', hz(r - 12 + (b === 14 ? 7 : 0)), t, .2, .25, 420 + 700 * hot);
    if (hot > .25 && RIFF[b] >= 0) { const n = RIFF[b], m = r + 24 + (n < 4 ? ch[1 + n] : 12); osc('triangle', hz(m), t, .3, .11 + .05 * hot, 2600); osc('sawtooth', hz(m), t, .16, .035, 3200); }
    if (b === 0) for (let k = 1; k < 5; k++) osc('triangle', hz(r + 12 + ch[k]), t, 1.9, .035, 900);
    if (hot > .8 && b % 4 === 0) osc('square', hz(r + 36 + ch[1 + (bar + b / 4) % 4]), t, .12, .03, 4000);
  }
  // dhol, plucked string and claps for the dance (an original tune in a Hijaz-style scale)
  const SC = [0, 1, 4, 5, 7, 8, 10, 12], TUNE = [[4, -1, 4, 5, 4, -1, 3, 2, 3, -1, 4, -1, 2, 1, 0, -1], [2, -1, 2, 3, 4, -1, 3, -1, 2, 1, 2, -1, 1, -1, 0, -1], [7, -1, 7, 6, 5, -1, 4, -1, 5, 4, 3, -1, 4, -1, 4, -1], [4, 3, 2, -1, 3, 2, 1, -1, 2, 1, 0, -1, 0, -1, 0, 0]];
  function playDesi(i, t) {
    const b = i % 16, bar = i / 16 | 0; if (b % 2) t += .018; const r = 50, m = SC[Math.max(0, TUNE[bar % 4][b])];
    if (LOW[b]) { osc('sine', 128, t, .30, .85).frequency.exponentialRampToValueAtTime(58, t + .13); noise(t, .03, .14, 'lowpass', 900); }
    if (TAK[b]) { osc('triangle', 410, t, .055, .26).frequency.exponentialRampToValueAtTime(300, t + .05); noise(t, .035, .20, 'bandpass', 2600); }
    if (b % 4 === 0) osc('sawtooth', hz(r - 12 + [0, 0, 5, 0][bar % 4]), t, .24, .26, 500);
    if (b % 8 === 4) { noise(t, .10, .34, 'bandpass', 1500); noise(t + .012, .08, .2, 'bandpass', 1900); }
    if (TUNE[bar % 4][b] >= 0) { osc('sawtooth', hz(r + 12 + m), t, .20, .13, 4200); osc('square', hz(r + 24 + m), t, .12, .045, 5200); }
    if (bar % 2 && b === 14) for (const k of [0, 7]) { const o = osc('sawtooth', hz(r + 7 + k), t, .20, .09, 1700); o.frequency.linearRampToValueAtTime(hz(r + 10 + k), t + .12); }
  }
  return {
    desi(y) { if (desi === y) return; desi = y; if (c) { step = 0; at = c.currentTime + .06; } },
    start(ctx, dest) { if (id) return; c = ctx; out = c.createGain(); out.gain.value = .42; out.connect(dest); nb = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; at = c.currentTime + .1; id = setInterval(() => { if (c.state !== 'running') return; if (at < c.currentTime) at = c.currentTime + .05; while (at < c.currentTime + .18) { (desi ? playDesi : play)(step++, at); at += 60 / (desi ? 128 : 122) / 4; } }, 50); },
    level(h, vol) { hot = h; if (out) out.gain.setTargetAtTime(desi ? .5 : vol, c.currentTime, .2); }, key(k) { key = [0, 2, -2, 3][k % 4]; },
    ping(n) { if (!c) return; const s = [0, 2, 4, 7, 9], m = 76 + s[n % 5] + 12 * Math.min(2, n / 5 | 0); osc('sine', hz(m), c.currentTime, .28, .22); osc('triangle', hz(m + 12), c.currentTime, .12, .06); },
    fanfare() { if (!c) return; [[67, 0, .16], [67, .18, .16], [67, .36, .16], [72, .54, .5], [67, 1.08, .3], [72, 1.4, .3], [76, 1.72, .3], [79, 2.04, 1.5]].forEach(([m, t, d]) => { for (const [k, a] of [[0, .10], [-12, .07], [m > 71 ? -5 : -3, .05]]) osc('sawtooth', hz(m + k), c.currentTime + t, d + .15, a, 2600); }); },
    chord() { if (!c) return; [0, 4, 7, 12, 16].forEach((k, i) => osc('triangle', hz(69 + k), c.currentTime + i * .06, .6, .14)); },
  };
}
