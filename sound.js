/* ULIST: âm thanh, tạo ngay trong trình duyệt bằng Web Audio nên không cần tệp nào.
   Bật, tắt ở nút loa trên bản đồ hoặc trong Hồ sơ; lựa chọn được nhớ trên máy. */
'use strict';
const SND = { on: true, c: null, out: null, last: '', at: 0 };
try { SND.on = localStorage.getItem('ulist.am') !== '0'; } catch (e) {}
function tone(c, o, t, f0, f1, d, g, type = 'sine', vib = 0) {
  const a = c.createOscillator(), e = c.createGain(); a.type = type; a.frequency.setValueAtTime(f0, t); a.frequency.exponentialRampToValueAtTime(f1, t + d);
  e.gain.setValueAtTime(.0001, t); e.gain.exponentialRampToValueAtTime(g, t + Math.min(.03, d * .3)); e.gain.exponentialRampToValueAtTime(.0001, t + d);
  if (vib) { const l = c.createOscillator(), k = c.createGain(); l.frequency.value = 23; k.gain.value = vib; l.connect(k).connect(a.frequency); l.start(t); l.stop(t + d); }
  a.connect(e).connect(o); a.start(t); a.stop(t + d + .02);
}
function hiss(c, o, t, d, g, f) {
  const n = Math.ceil(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = c.createBufferSource(), l = c.createBiquadFilter(), e = c.createGain(); s.buffer = b; l.type = 'lowpass'; l.frequency.value = f; e.gain.value = g; s.connect(l).connect(e).connect(o); s.start(t);
}
const FX = {
  step: (c, o, t, i = 0) => { hiss(c, o, t, .06, .5, i % 2 ? 950 : 700); tone(c, o, t, i % 2 ? 170 : 145, 90, .06, .16); },          // bước chân
  coo: (c, o, t) => { [[0, .16, 400, 430], [.2, .34, 470, 385], [.6, .2, 420, 370]].forEach(([s, d, a, b]) => { tone(c, o, t + s, a, b, d, .2, 'sine', 14); tone(c, o, t + s, a * 2, b * 2, d, .025, 'triangle', 20); }); },   // gù gù
  tap: (c, o, t) => tone(c, o, t, 640, 520, .05, .09),
  pop: (c, o, t) => tone(c, o, t, 360, 760, .09, .16),
  ok: (c, o, t) => { tone(c, o, t, 659, 662, .16, .13); tone(c, o, t + .1, 880, 884, .24, .13); },
  no: (c, o, t) => tone(c, o, t, 290, 205, .22, .16, 'triangle'),
  msg: (c, o, t) => { tone(c, o, t, 880, 884, .11, .12); tone(c, o, t + .1, 1175, 1178, .2, .12); },
  coin: (c, o, t) => { tone(c, o, t, 988, 990, .08, .1, 'triangle'); tone(c, o, t + .07, 1319, 1322, .3, .12, 'triangle'); },
  win: (c, o, t) => [523, 659, 784, 1047].forEach((f, i) => { tone(c, o, t + i * .1, f, f * 1.003, i > 2 ? .5 : .2, .14, 'triangle'); })
};
function snd(k, i) {
  if (!SND.on || document.hidden || navigator.userActivation?.hasBeenActive === false) return;
  const now = Date.now(); if (now - SND.at < 700 && (SND.last === 'win' || SND.last === 'coin') && k !== 'win') return;   // không chồng lên tiếng dài hơn
  try {
    if (!SND.c) { SND.c = new (window.AudioContext || window.webkitAudioContext)(); SND.out = SND.c.createGain(); SND.out.gain.value = .55; SND.out.connect(SND.c.destination); }
    if (SND.c.state === 'suspended') SND.c.resume(); FX[k](SND.c, SND.out, SND.c.currentTime + .01, i); SND.last = k; SND.at = now;
  } catch (e) {}
}
const sndBtn = (cls = '', txt) => `<button class="${cls}" data-act="snd" data-t="${txt ? 1 : ''}" aria-pressed="${SND.on}" aria-label="${SND.on ? 'Tắt' : 'Bật'} âm thanh" title="${SND.on ? 'Tắt' : 'Bật'} âm thanh">${ic(SND.on ? 'snd' : 'mute')}${txt ? `Âm thanh: ${SND.on ? 'bật' : 'tắt'}` : ''}</button>`;
