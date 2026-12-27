import * as THREE from 'three';
import { Vox, vmesh } from './vox.js';
import { T, KINDS, ROCK, GOLD, GEOMS, ICONS } from './blocks.js';
import { CAST, Doll } from './cast.js';
import * as snd from './audio.js';
const { sfx } = snd, $ = s => document.querySelector(s), rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ── 화면
const ren = new THREE.WebGLRenderer({ canvas: $('#view'), antialias: true, powerPreference: 'high-performance' });
ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; ren.toneMapping = THREE.NeutralToneMapping; ren.toneMappingExposure = 1.05;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1, .5, 200);
{ const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d'), l = g.createLinearGradient(0, 0, 0, 256);[[0, '#241555'], [.45, '#4b2a8c'], [.8, '#a2478f'], [1, '#f08a72']].forEach(a => l.addColorStop(...a)); g.fillStyle = l; g.fillRect(0, 0, 4, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; scene.background = t; }
scene.add(new THREE.HemisphereLight(0xd9e2ff, 0x8a4f94, 1.75));
const sun = new THREE.DirectionalLight(0xfff0d2, 2.7); sun.position.set(-9, 20, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 50 }); sun.shadow.normalBias = .04; scene.add(sun);
const cv = { dist: 25, pitch: .92, yaw: 0, tx: 0, ty: 0, tz: 0 }; let shake = 0;
function size() { const w = innerWidth, h = innerHeight; ren.setPixelRatio(Math.min(devicePixelRatio, 2)); ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
addEventListener('resize', size); size();

// ── 배경: 별 큐브, 복셀 행성, 깃발 탑
const spin = [];
{
  const n = 260, im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ fog: false }), n), m = new THREE.Matrix4(), c = new THREE.Color();
  for (let i = 0; i < n; i++) { const s = rnd(.06, .24); m.makeScale(s, s, s).setPosition(rnd(-55, 55), rnd(-48, -20), rnd(-55, 25)); im.setMatrixAt(i, m); im.setColorAt(i, c.set(pick(['#fff', '#ffe9a8', '#bfe6ff', '#ffc6e2']))); } im.frustumCulled = false; scene.add(im);
  const planet = (r, s, x, y, z, f, ring) => { const v = new Vox().ball(r, f); if (ring) for (let a = -r * 2; a <= r * 2; a++) for (let b = -r * 2; b <= r * 2; b++) { const d = Math.hypot(a, b); if (d > r * 1.4 && d < r * 1.95) v.set(a, 0, b, d < r * 1.65 ? ring[0] : ring[1]); } const g = vmesh(v.geom(s, .5, .5, .5), false); g.receiveShadow = false; g.position.set(x, y, z); g.rotation.set(.4, 0, .35); scene.add(g); spin.push(g); };
  planet(9, .55, -21, -13, -9, (x, y, z) => ['#ff9a6b', '#ffb98a', '#e8705c'][Math.abs(Math.floor((y + Math.sin(x * .5) * 1.2) / 3)) % 3], ['#ffe2a6', '#d9a2ff']);
  planet(7, .5, 21, -12, -3, (x, y, z) => Math.sin(x * .8) + Math.sin(y * .9 + 1) + Math.sin(z * .7) > .3 ? '#5fd07a' : '#3fa9e8');
  planet(4, .5, 17, -9, -15, (x, y, z) => (x * 7 + y * 13 + z * 5) % 6 ? '#d8d2f0' : '#a79fcb');
  for (const s of [-1, 1]) {
    const v = new Vox(), W = '#e9dcff', D = '#b79ee6';
    for (let y = -14; y < 13; y++) { const r = y < -4 ? Math.max(1, 5 + ((y + 4) >> 1)) : 4; for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) if (Math.abs(x) + Math.abs(z) < r * 1.7) v.set(x, y, z, y < -4 ? (y > -7 ? '#59c36a' : '#8b5a4a') : (y % 4 === 0 ? D : W)); }
    for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++) if (Math.abs(x) + Math.abs(z) < 9) { v.set(x, 13, z, D); if ((Math.abs(x) === 5 || Math.abs(z) === 5) && (x + z) % 2) v.set(x, 14, z, W); }
    v.box(0, 14, 0, 1, 12, 1, '#7a4a2a').box(1, 21, 0, 6, 4, 1, s < 0 ? '#ec3b4d' : '#2f86ea').box(-1, 2, 4, 3, 5, 1, '#4b2a8c');
    const g = vmesh(v.geom(.26, .5, 0, .5)); g.position.set(s * 11.6, -1.5, -8.2); g.userData.y = g.position.y; scene.add(g); spin.push(g);
  }
}

// ── 바닥
const H = 5, N = 11, tiles = [];
const MASKS = [
  { n: '둥근 바닥', f: (i, j) => i * i + j * j <= 27 },
  { n: '성벽 바닥', f: (i, j) => { const a = Math.max(Math.abs(i), Math.abs(j)); return a <= 4 || (i + j) % 2 !== 0; } },
  { n: '도넛 바닥', f: (i, j) => { const d = i * i + j * j; return d <= 30 && d >= 3; } },
  { n: '십자 바닥', f: (i, j) => Math.abs(i) <= 2 || Math.abs(j) <= 2 },
  { n: '다이아 바닥', f: (i, j) => Math.abs(i) + Math.abs(j) <= 6 },
];
for (let j = -H; j <= H; j++) for (let i = -H; i <= H; i++) { const m = vmesh(GEOMS[0]); m.position.set(i * T, -.75 * .97, j * T); scene.add(m); tiles.push({ m, i, j, x: i * T, z: j * T, k: 0, on: false, solid: false, y: -30, vy: 0, wait: 0, spin: 0 }); }
const TOP = -.727;                       // 블럭 윗면이 y=0이 되는 높이
const tileAt = (x, z) => { const i = Math.round(x / T) + H, j = Math.round(z / T) + H; return i < 0 || j < 0 || i >= N || j >= N ? null : tiles[j * N + i]; };
const ok = (x, z) => { const t = tileAt(x, z); return !!t && t.on && t.solid; };
function setMask(f) { for (const t of tiles) t.on = f(t.i, t.j); }
function paint(round) {
  const nc = Math.min(KINDS.length, 4 + (round >> 1)), set = KINDS.map((_, i) => i).slice(0, nc), rock = clamp((round - 4) * .065, 0, .58);
  const mode = round < 3 ? 'patch' : pick(['patch', 'patch', 'mixed', 'stripe', 'ring']), off = Math.random() * 20 | 0, seeds = Array.from({ length: nc * 2 }, (_, i) => [rnd(-H, H), rnd(-H, H), set[i % nc]]);
  for (const t of tiles) {
    if (mode === 'patch') t.k = seeds.reduce((b, s) => { const d = (s[0] - t.i) ** 2 + (s[1] - t.j) ** 2; return d < b[0] ? [d, s[2]] : b; }, [1e9, 0])[1];
    else if (mode === 'mixed') t.k = pick(set); else if (mode === 'stripe') t.k = set[(t.i + t.j * 2 + off + 40) % nc]; else t.k = set[(Math.max(Math.abs(t.i), Math.abs(t.j)) + (t.i > 0 ? 2 : 0) + (t.j > 0 ? 3 : 0) + off) % nc];
    if (Math.random() < rock) t.k = ROCK;
  }
  if (!tiles.some(t => t.on && t.k < ROCK)) tiles.find(t => t.on).k = 0;
  dress();
}
const dress = () => { for (const t of tiles) t.m.geometry = GEOMS[t.k]; };
function raise() { for (const t of tiles) { t.solid = t.on; t.vy = 0; t.spin = 0; t.m.rotation.set(0, 0, 0); if (t.on && t.y < -1) t.y = -5 - Math.random() * 4; } }

// ── 조각 튀기기
const PN = 420, pim = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: .7 }), PN), ps = Array.from({ length: PN }, () => ({ l: 0 })), pm = new THREE.Object3D(), pc = new THREE.Color(); let pi = 0; pim.frustumCulled = false; scene.add(pim);
for (let i = 0; i < PN; i++) { pim.setColorAt(i, pc.set('#fff')); pim.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0)); }
function burst(x, y, z, cols, n, v = 5, up = 5) { for (let i = 0; i < n; i++) { const p = ps[pi], a = rnd(0, 6.3), s = rnd(.2, 1) * v; Object.assign(p, { x, y, z, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: rnd(.4, 1) * up, l: rnd(.6, 1.3), s: rnd(.08, .22), r: rnd(0, 6) }); pim.setColorAt(pi, pc.set(pick(cols))); pi = (pi + 1) % PN; } pim.instanceColor.needsUpdate = true; }
function stepParts(dt) { ps.forEach((p, i) => { if (p.l <= 0 && !p.live) return; p.l -= dt; p.live = p.l > 0; p.vy -= 15 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < .1 && p.vy < 0 && ok(p.x, p.z) && p.y > -.4) { p.y = .1; p.vy *= -.4; } pm.position.set(p.x, p.y, p.z); pm.rotation.set(p.r + p.l * 5, p.r, p.l * 4); pm.scale.setScalar(p.live ? p.s * Math.min(1, p.l * 3) : 0); pm.updateMatrix(); pim.setMatrixAt(i, pm.matrix); }); pim.instanceMatrix.needsUpdate = true; }

// ── 하늘에서 떨어지는 블럭
const skyG = new Vox().box(0, 0, 0, 8, 8, 8, '#574f78').box(1, 1, 7, 6, 6, 1, '#7a709e').box(1, 7, 1, 6, 1, 6, '#7a709e').box(2, 4, 7, 1, 2, 1, '#ffcb1f').box(5, 4, 7, 1, 2, 1, '#ffcb1f').box(2, 2, 7, 4, 1, 1, '#ffcb1f').geom(.15, 4, 0, 4);
const warnM = new THREE.MeshBasicMaterial({ color: '#1a0b35', transparent: true, opacity: .6, depthWrite: false }); let sky = [], skyWait = 0;
function dropSky(x, z) { const m = vmesh(skyG), w = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 1.35), warnM); w.rotation.x = -Math.PI / 2; w.position.set(x, .04, z); w.scale.setScalar(.1); m.position.set(x, 18, z); m.rotation.y = rnd(-.3, .3); scene.add(m, w); sky.push({ m, w, x, z, t: 1.25 }); }
const clearSky = () => { sky.forEach(s => scene.remove(s.m, s.w)); sky = []; };
function stepSky(dt) {
  if (G.round >= 4 && (G.st === 'show' || (G.st === 'call' && G.t > 1.35)) && (skyWait -= dt) <= 0) { skyWait = Math.max(.35, 1.5 - G.round * .07) * rnd(.7, 1.3); const p = pick(live()); const t = Math.random() < .45 && p ? tileAt(p.x + p.vx * .5, p.z + p.vz * .5) : pick(tiles.filter(t => t.on)); if (t && t.on) dropSky(t.x, t.z); }
  sky = sky.filter(s => {
    s.t -= dt; s.w.scale.setScalar(clamp(1.2 - s.t, .1, 1)); s.m.position.y = Math.max(0, s.t / 1.25) * 18; if (s.t > 0) return true;
    scene.remove(s.m, s.w); if (!ok(s.x, s.z)) return false;
    burst(s.x, .5, s.z, ['#574f78', '#7a709e', '#ffcb1f'], 16, 5, 6); sfx.crash(); shake = Math.max(shake, .22);
    for (const p of live()) { const dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz); if (d < 1) { p.stun = .75; p.doll.sq = 1; p.kx = dx / (d || 1) * 3; p.kz = dz / (d || 1) * 3; sfx.hit(); } }
    return false;
  });
}

// ── 선수
const SPEED = 6.4, dolls = CAST.map(c => { const d = new Doll(c); d.root.visible = false; scene.add(d.root); const e = document.createElement('div'); e.className = 'tag'; e.textContent = c.name; e.style.setProperty('--c', c.css); e.hidden = true; $('#tags').append(e); d.tag = e; return d; });
const G = { st: 'title', t: 0, round: 0, clock: 0, players: [], n: 0, target: 0, paused: false, limit: 1 };
const live = () => G.players.filter(p => p.alive);
const keys = new Set();
function hopIn(p) { const c = tiles.filter(t => t.on).reduce((b, t) => { const d = (t.x - p.x) ** 2 + (t.z - p.z) ** 2; return d < b[0] ? [d, t] : b; }, [1e9])[1]; p.hop = { x: p.x, z: p.z, tx: c.x, tz: c.z, t: 0 }; }
function movePlayer(p, dt) {
  const d = p.doll;
  if (!p.alive) { if (p.y > -40) { p.vy -= 24 * dt; p.y += p.vy * dt; p.x += p.vx * dt * .5; p.z += p.vz * dt * .5; d.b.rotation.z += dt * 3; } else d.root.visible = false; d.pose(dt, 0, 'fall'); d.root.position.set(p.x, p.y, p.z); d.ring.visible = false; return; }
  if (p.hop) { const h = p.hop; h.t = Math.min(1, h.t + dt * 2.6); p.x = h.x + (h.tx - h.x) * h.t; p.z = h.z + (h.tz - h.z) * h.t; p.y = Math.sin(h.t * Math.PI) * 1.4; p.vx = p.vz = 0; if (h.t >= 1) { p.hop = null; p.y = 0; d.sq = .4; } d.pose(dt, 0, 'cheer'); d.root.position.set(p.x, p.y, p.z); return; }
  let ix = 0, iz = 0; const [u, l, dn, r] = p.cfg.keys, play = G.st === 'show' || G.st === 'call' || G.st === 'drop'; p.stun = Math.max(0, p.stun - dt);
  if (play && !p.stun) { ix = keys.has(r) - keys.has(l); iz = keys.has(dn) - keys.has(u); if (p.bot) [ix, iz] = p.bot(p); const q = Math.hypot(ix, iz); if (q > 1) { ix /= q; iz /= q; } }
  const a = Math.min(1, dt * 13); p.vx += (ix * SPEED - p.vx) * a; p.vz += (iz * SPEED - p.vz) * a; const f = Math.exp(-5 * dt); p.kx *= f; p.kz *= f;
  const mx = (p.vx + p.kx) * dt, mz = (p.vz + p.kz) * dt, free = G.st === 'drop' || !ok(p.x, p.z), R = .3;
  if (free || ok(p.x + mx + Math.sign(mx) * R, p.z)) p.x += mx; else p.kx *= -.4;
  if (free || ok(p.x, p.z + mz + Math.sign(mz) * R)) p.z += mz; else p.kz *= -.4;
  if (G.st === 'drop' && ![[0, 0], [.2, 0], [-.2, 0], [0, .2], [0, -.2]].some(([a, b]) => ok(p.x + a, p.z + b))) { p.alive = false; p.fell = G.round; p.vy = 3; sfx.fall(); d.tag.hidden = true; chips(); }
  const sp = Math.hypot(p.vx, p.vz); if (sp > .6) { let da = Math.atan2(p.vx, p.vz) - p.face; da = Math.atan2(Math.sin(da), Math.cos(da)); p.face += da * Math.min(1, dt * 14); }
  if (G.st === 'end') { p.face *= 1 - Math.min(1, dt * 6); }
  d.root.rotation.y = p.face; d.root.position.set(p.x, p.y, p.z); d.pose(dt, sp, G.st === 'end' ? 'cheer' : p.stun ? 'stun' : 'run');
}
function bump() {
  const L = live().filter(p => !p.hop); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const a = L[i], b = L[j]; let nx = b.x - a.x, nz = b.z - a.z, d = Math.hypot(nx, nz); if (d >= .86) continue; if (d < .01) { nx = 1; nz = 0; d = 1; } else { nx /= d; nz /= d; }
    const push = (.86 - Math.min(d, .86)) / 2; for (const [p, s] of [[a, -1], [b, 1]]) { const x = p.x + nx * push * s, z = p.z + nz * push * s; if (G.st === 'drop' || ok(x, z)) { p.x = x; p.z = z; } }
    const va = a.vx * nx + a.vz * nz, vb = -(b.vx * nx + b.vz * nz); if (va + vb < 2 || (a.bt || 0) > G.clock) continue; a.bt = G.clock + .25;
    const pa = 1.5 + Math.max(0, vb) * .95, pb = 1.5 + Math.max(0, va) * .95; a.kx -= nx * pa; a.kz -= nz * pa; b.kx += nx * pb; b.kz += nz * pb; sfx.bump(); burst((a.x + b.x) / 2, .8, (a.z + b.z) / 2, ['#fff', '#ffe66b'], 6, 3, 3);
  }
}

// ── 진행
const big = (s, d = 1.1) => { const e = $('#big'); e.textContent = s; e.style.setProperty('--d', d + 's'); e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); };
const show = id => ['title', 'pause', 'over'].forEach(k => $('#' + k).hidden = k !== id);
const chips = () => { $('#chips').innerHTML = G.players.map(p => `<span class="chip${p.alive ? '' : ' out'}" style="--c:${p.cfg.css}">${p.cfg.name}</span>`).join(''); };
const fmt = s => `${s / 60 | 0}:${(s % 60).toFixed(1).padStart(4, '0')}`;
function place(p, i, n) { Object.assign(p, { alive: true, x: (i - (n - 1) / 2) * T * 1.4, z: 0, y: 0, vx: 0, vz: 0, vy: 0, kx: 0, kz: 0, stun: 0, face: 0, hop: null }); p.doll.b.rotation.z = 0; p.doll.root.visible = true; p.doll.ring.visible = true; p.doll.tag.hidden = false; p.doll.root.rotation.y = 0; }
function reset(n) { clearSky(); keys.clear(); Object.assign(G, { n, round: 0, clock: 0, paused: false }); dolls.forEach(d => { d.root.visible = false; d.tag.hidden = true; d.wear(false); }); G.players = CAST.slice(0, n).map((cfg, i) => ({ cfg, doll: dolls[i] })); G.players.forEach((p, i) => place(p, i, n)); chips(); }
function start(n) {
  snd.unlock(); reset(n); show(''); $('#hud').hidden = false; $('#call').classList.remove('on'); setMask(MASKS[0].f); paint(1); raise(); G.st = 'intro'; G.t = 3.2; G.last = 4; $('#round').textContent = '준비'; snd.music(true, 1);
}
function nextRound(again) {
  if (!again) G.round++; const r = G.round, mi = ((r - 1) >> 1) % MASKS.length; setMask(MASKS[mi].f); paint(r); raise(); sfx.rise(); G.st = 'show'; G.t = Math.max(1.1, 2.1 - r * .07); skyWait = .5;
  $('#round').textContent = r + '라운드'; $('#call').classList.remove('on'); snd.music(true, Math.min(1.5, 1 + r * .035));
  for (const p of live()) if (!ok(p.x, p.z)) hopIn(p);
  if (again) big('같이 떨어졌다! 다시!', 1.6); else if (r === 4) big('하늘 블럭 조심!', 1.6); else if (r === 5) big('돌 블럭은 꼭 떨어져!', 1.6); else if (r > 1 && r % 2) big(MASKS[mi].n);
}
function callOut() {
  // 살아 있는 모두가 달려갈 수 있는 거리의 블럭만 부른다
  const need = KINDS.map((_, k) => { const ts = tiles.filter(t => t.on && t.k === k); return ts.length ? Math.max(0, ...live().map(p => Math.min(...ts.map(t => Math.hypot(t.x - p.x, t.z - p.z))))) / SPEED * 1.35 + .7 : 1e9; });
  let lim = Math.max(1.6, 5 - G.round * .27), c = need.map((v, k) => k).filter(k => need[k] <= lim); if (c.length > 1) c = c.filter(k => k !== G.target); if (!c.length) { c = [need.indexOf(Math.min(...need))]; lim = Math.max(lim, need[c[0]]); }
  G.target = pick(c); G.st = 'call'; G.t = G.limit = lim; G.last = 9; const k = KINDS[G.target], e = $('#call'); e.style.setProperty('--c', k.c); $('#icon').src = ICONS[G.target]; $('#cname').textContent = k.name; e.classList.add('on'); sfx.call();
}
function drop() { G.st = 'drop'; G.t = 1.9; clearSky(); sfx.drop(); shake = .3; for (const t of tiles) if (t.on) { if (t.k === G.target) t.vy = 0; else { t.solid = false; t.wait = rnd(0, .1); t.spin = rnd(-1.5, 1.5); } } }
function judge() {
  const L = live(); if (L.length) sfx.safe();
  if (G.n === 1 ? !L.length : L.length === 1) return finish(L[0]);
  if (!L.length) { const b = G.players.filter(p => p.fell === G.round); setMask(MASKS[((G.round - 1) >> 1) % MASKS.length].f); b.forEach((p, i) => { place(p, i, b.length); p.fell = 0; }); chips(); return nextRound(true); }
  nextRound();
}
function finish(w) { $('#big').classList.remove('go');
  G.st = 'end'; G.t = 0; G.win = w; clearSky(); snd.music(false); $('#call').classList.remove('on'); setMask((i, j) => i * i + j * j <= 9); for (const t of tiles) t.k = GOLD; dress(); raise();
  if (w) { if (!ok(w.x, w.z) || Math.hypot(w.x, w.z) > .3) w.hop = { x: w.x, z: w.z, tx: 0, tz: 0, t: 0 }; w.doll.wear(true); sfx.win(); $('#ovT').textContent = `${w.cfg.name}, 블럭 피하기 왕!`; $('#ovS').textContent = `${G.round}라운드까지 버텼어요 · ${fmt(G.clock)}`; }
  else { let best = 0; try { best = +localStorage.getItem('blockking.best') || 0; if (G.clock > best) localStorage.setItem('blockking.best', G.clock); } catch { } const rec = G.clock > best; rec ? sfx.win() : sfx.lose(); $('#ovT').textContent = rec ? '새 기록!' : '떨어졌다!'; $('#ovS').textContent = `${G.round}라운드 · ${fmt(G.clock)} 버팀` + (rec ? '' : ` · 최고 ${fmt(best)}`); const p = G.players[0]; place(p, 0, 1); p.hop = { x: 0, z: 0, tx: 0, tz: 0, t: 0 }; p.doll.wear(rec); G.win = p; }
}
function home() { reset(0); $('#hud').hidden = true; show('title'); G.st = 'title'; snd.music(false); setMask(MASKS[1].f); paint(2); raise(); dolls.forEach((d, i) => { d.root.visible = true; d.ring.visible = false; d.b.rotation.z = 0; d.root.position.set((i - 1) * 2.4, 0, 1.5); d.root.rotation.y = 0; }); }

let wt = 0;
function step(dt) {
  wt += dt; const play = G.st === 'show' || G.st === 'call' || G.st === 'drop';
  if (play) { G.clock += dt; $('#time').textContent = fmt(G.clock); } else if (G.st === 'intro') $('#time').textContent = fmt(0);
  if (G.st === 'intro') { G.t -= dt; const c = Math.ceil(G.t - .2); if (c !== G.last && c >= 0) { G.last = c; big(c ? c : '시작!', .9); sfx.count(!c); } if (G.t <= 0) nextRound(); }
  else if (G.st === 'show') { G.t -= dt; if (G.t <= 0) callOut(); }
  else if (G.st === 'call') { G.t -= dt; $('#fuse i').style.transform = `scaleX(${clamp(G.t / G.limit, 0, 1)})`; const c = Math.ceil(G.t / .5); if (c < G.last && c <= 4) sfx.tick(1 - c / 5); G.last = c; if (G.t <= 0) drop(); }
  else if (G.st === 'drop') { G.t -= dt; if (G.t <= 0) judge(); }
  else if (G.st === 'end') { const o = G.t; G.t += dt; if (Math.floor(G.t * 2) > Math.floor(o * 2) && G.t < 5 && G.win.doll.crown) burst(rnd(-3, 3), 3, rnd(-3, 3), KINDS.map(k => k.c), 24, 4, 6); if (o < 1.5 && G.t >= 1.5) { show('over'); $('#over button').focus(); } }
  if (play) stepSky(dt);
  G.players.forEach(p => movePlayer(p, dt)); if (play) bump();
  if (G.st === 'title') dolls.forEach((d, i) => d.pose(dt * .8, 0, (wt * .5 + i | 0) % 3 === 0 ? 'cheer' : 'run'));
  for (const t of tiles) {
    let sx = 0; if (t.on && t.solid) { const wave = G.st === 'title' ? Math.sin(wt * 2 + t.i * .7 + t.j * .5) * .06 - .06 : 0; t.y += (wave - t.y) * Math.min(1, dt * 11); if (G.st === 'call' && G.t < .35 && t.k !== G.target) sx = Math.sin(wt * 70 + t.i * 3) * .05; }
    else if (t.y > -40) { if ((t.wait -= dt) <= 0) { t.vy -= 30 * dt; t.y += t.vy * dt; t.m.rotation.x += t.spin * dt; t.m.rotation.z += t.spin * .7 * dt; } }
    t.m.visible = t.y > -38; t.m.position.set(t.x + sx, t.y + TOP, t.z);
  }
  stepParts(dt);
  spin.forEach((m, i) => { if (m.userData.y !== undefined) m.position.y = m.userData.y + Math.sin(wt * .8 + i) * .2; else m.rotation.y += dt * .08; });
  // 카메라
  const e = G.st === 'end', ti = G.st === 'title', fit = Math.max(1, 1.45 / cam.aspect), g = e ? { dist: 10 * Math.max(1, .9 / cam.aspect), pitch: .32, tx: 0, ty: .15, tz: 0 } : ti ? { dist: 19 * fit, pitch: .55, tx: 0, ty: .2, tz: 0 } : { dist: 28.6 * fit, pitch: .95, tx: 0, ty: 0, tz: -.35 }, k = 1 - Math.exp(-3 * dt);
  for (const q in g) cv[q] += (g[q] - cv[q]) * k; cv.yaw = ti ? Math.sin(wt * .25) * .22 : cv.yaw * (1 - k); shake = Math.max(0, shake - dt);
}
const V = new THREE.Vector3();
function draw() {
  const c = Math.cos(cv.pitch) * cv.dist, s = shake * .5; cam.position.set(cv.tx + Math.sin(cv.yaw) * c + rnd(-s, s), cv.ty + Math.sin(cv.pitch) * cv.dist + rnd(-s, s), cv.tz + Math.cos(cv.yaw) * c); cam.lookAt(cv.tx, cv.ty, cv.tz); cam.updateMatrixWorld();
  for (const p of G.players) if (p.alive) { V.set(p.x, p.y + p.doll.top * .078 + .45, p.z).project(cam); p.doll.tag.hidden = G.st === 'end'; p.doll.tag.style.transform = `translate(${(V.x + 1) / 2 * innerWidth}px,${(1 - V.y) / 2 * innerHeight}px) translate(-50%,-100%)`; }
  ren.render(scene, cam);
}
let last = 0; function loop(t) { requestAnimationFrame(loop); let dt = Math.min(.1, (t - last) / 1000); last = t; if (!G.paused && !G.hold) while (dt > 0) { step(Math.min(dt, 1 / 60)); dt -= 1 / 60; } draw(); }

// ── 입력과 메뉴
const CODES = new Set(CAST.flatMap(c => c.keys));
function pause(on) { if (!['intro', 'show', 'call', 'drop'].includes(G.st)) return; G.paused = on; keys.clear(); show(on ? 'pause' : ''); snd.music(!on, Math.min(1.5, 1 + G.round * .035)); if (on) $('#pause button').focus(); }
addEventListener('keydown', e => {
  if (e.code === 'Escape' && !e.repeat) return pause(!G.paused);
  if (G.st === 'title' && /^(Digit|Numpad)[123]$/.test(e.code)) return start(+e.code.slice(-1));
  if (CODES.has(e.code) && !e.metaKey && !e.ctrlKey) { keys.add(e.code); if (!G.paused && G.st !== 'end' && G.st !== 'title') e.preventDefault(); }
});
addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); pause(true); });
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; snd.unlock(); sfx.ui(); b.blur(); if (b.dataset.n) return start(+b.dataset.n);
  ({ resume: () => pause(false), again: () => start(G.n), home, mute: () => { b.textContent = snd.mute() ? '소리 켜기' : '소리 끄기'; } })[b.dataset.act]?.();
});
$('#title h1').innerHTML = [...'블럭피하기왕'].map((c, i) => `<i style="--c:${KINDS[[0, 6, 2, 3, 7, 1][i]].c};--i:${i}" class="${i === 2 || i === 5 ? 'gap' : ''}">${c}</i>`).join('');
$('#keys').innerHTML = CAST.map(c => `<div style="--c:${c.css}"><em>${c.name}</em>${[...c.caps].map(k => `<kbd>${k}</kbd>`).join('')}</div>`).join('');
home(); $('#load').remove(); window.__G = { G, step, draw, tiles, keys, start, live, cv }; requestAnimationFrame(loop);
