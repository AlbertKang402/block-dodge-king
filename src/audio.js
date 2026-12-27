// 효과음과 음악: 파일 없이 전부 합성
let ac, out, bus, noise, muted = false, on = false, rate = 1, next = 0, step = 0;
const hz = n => 440 * 2 ** ((n - 69) / 12);
export function unlock() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  ac = new AudioContext(); const comp = ac.createDynamicsCompressor(); comp.connect(ac.destination);
  out = ac.createGain(); out.gain.value = muted ? 0 : .7; out.connect(comp); bus = ac.createGain(); bus.gain.value = .34; bus.connect(out);
  noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  setInterval(sched, 50);
}
export const mute = () => { muted = !muted; if (out) out.gain.value = muted ? 0 : .7; return muted; };
export const music = (p, r = 1) => { on = p; rate = r; if (ac) next = Math.max(next, ac.currentTime + .05); };
function tone(f, t, d, v = .3, type = 'square', to = 0, dst = out) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(dst); o.start(t); o.stop(t + d + .02); }
function hiss(t, d, v, f, to = f, dst = out) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; b.type = 'bandpass'; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(b).connect(g).connect(dst); s.start(t); s.stop(t + d); }
// 자작 반복 가락 (도리안 음계, 16박 x 4마디)
const ROOT = [50, 53, 48, 55], LEAD = [0, , 7, , 10, 9, , 5, , 3, , 5, 7, , , , 12, , 10, , 7, , 9, 5, , 7, 3, , 0, , , ,];
function sched() {
  if (!on || ac.state !== 'running') return; if (next < ac.currentTime - .3) next = ac.currentTime;
  while (next < ac.currentTime + .15) {
    const b = step % 16, bar = (step >> 4) % 4, r = ROOT[bar], t = next, len = .118 / rate;
    if (b % 4 === 0) tone(130, t, .13, .7, 'sine', 45, bus); if (b % 8 === 4) hiss(t, .1, .5, 1800, 1200, bus); if (b % 2) hiss(t, .03, .22, 7000, 7000, bus);
    if ([0, 3, 6, 8, 11, 14].includes(b)) tone(hz(r - 12), t, len * 1.7, .42, 'triangle', 0, bus);
    const n = LEAD[step % 32]; if (n !== undefined && (step >> 6) % 2 === 0) tone(hz(62 + n), t, len * 1.8, .16, 'square', 0, bus);
    if ((step >> 6) % 2 && b % 2 === 0) tone(hz(r + 12 + [0, 7, 12, 15][(b >> 1) % 4]), t, len * 1.5, .15, 'square', 0, bus);
    next += len; step++;
  }
}
const s = f => (...a) => { if (ac && ac.state === 'running') f(ac.currentTime, ...a); };
export const sfx = {
  call: s(t => { tone(620, t, .1, .25); tone(930, t + .09, .2, .25); }),
  tick: s((t, k) => tone(500 + k * 500, t, .05, .2)),
  drop: s(t => { hiss(t, .7, .8, 900, 120); tone(170, t, .6, .5, 'sawtooth', 38); }),
  rise: s(t => tone(220, t, .3, .16, 'triangle', 660)),
  safe: s(t => { tone(780, t, .09, .18, 'triangle'); tone(1170, t + .08, .16, .18, 'triangle'); }),
  fall: s(t => tone(900, t, .9, .3, 'triangle', 110)),
  bump: s(t => { tone(210, t, .12, .4, 'triangle', 90); hiss(t, .06, .4, 1400); }),
  crash: s(t => { hiss(t, .3, .9, 700, 150); tone(120, t, .25, .6, 'sine', 40); }),
  hit: s(t => tone(420, t, .35, .3, 'square', 90)),
  count: s((t, go) => tone(go ? 880 : 440, t, go ? .5 : .18, .3)),
  ui: s(t => tone(560, t, .08, .2, 'square', 840)),
  win: s(t => [62, 69, 67, 72, 74, 81].forEach((n, i) => { tone(hz(n), t + i * .13, .4, .24); tone(hz(n - 12), t + i * .13, .4, .24, 'triangle'); })),
  lose: s(t => [65, 62, 58, 50].forEach((n, i) => tone(hz(n), t + i * .19, .35, .26, 'triangle'))),
};
