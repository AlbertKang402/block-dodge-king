// 우주 · 아빠 · 엄마 복셀 인형
import * as THREE from 'three';
import { Vox, vmesh } from './vox.js';
export const CAST = [
  { id: 'woozu', name: '우주', css: '#ffa033', keys: ['KeyW', 'KeyA', 'KeyS', 'KeyD'], caps: 'WASD' },
  { id: 'dad', name: '아빠', css: '#55abff', keys: ['KeyI', 'KeyJ', 'KeyK', 'KeyL'], caps: 'IJKL' },
  { id: 'mom', name: '엄마', css: '#ff7fa8', keys: ['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'], caps: '↑←↓→' },
];
const U = .078, SK = '#ffcfa3', INK = '#2b2038';
function parts(id) {
  const W = id === 'woozu', D = id === 'dad', M = id === 'mom';
  const cloth = W ? '#ff8f1f' : D ? '#2f86ea' : '#f0527f', hair = W ? '#4a2c22' : D ? '#262338' : '#7a3f27', pants = W ? '#3553b5' : D ? '#454062' : '#fff0df', shoe = W ? '#ffffff' : D ? '#7a4a2a' : '#c92f58';
  const lh = D ? 5 : 4, bh = D ? 7 : 6;
  const leg = new Vox().box(0, 0, 0, 3, lh, 3, pants).box(0, 0, 0, 3, 1, 4, shoe);
  const arm = new Vox().box(0, 0, 0, 2, 6, 3, cloth).box(0, 0, 0, 2, 2, 3, SK);
  const body = new Vox().box(0, 0, 0, 8, bh, 5, cloth);
  if (W) { body.box(0, 0, 0, 8, 1, 5, '#d96c0c'); [[3, 2], [4, 2], [2, 3], [3, 3], [4, 3], [5, 3], [3, 4], [4, 4]].forEach(([x, y]) => body.set(x, y, 4, '#ffe66b')); body.box(1, 0, -1, 6, 6, 1, '#37c6b5'); body.box(0, 5, -1, 8, 1, 7, '#37c6b5'); }
  if (D) { body.box(3, 1, 4, 2, 6, 1, '#ffffff').box(3, 2, 4, 2, 4, 1, '#ffc531').box(0, 0, 0, 8, 1, 5, '#2a2540'); }
  if (M) { body.box(-1, 0, -1, 10, 2, 7, cloth).box(0, 3, 0, 8, 1, 5, '#fff0df'); }
  const h = new Vox().box(0, 0, 0, 10, 9, 9, SK);
  h.box(-1, 3, 3, 1, 2, 2, SK).box(10, 3, 3, 1, 2, 2, SK);
  h.box(0, 7, 0, 10, 3, 9, hair).box(0, 2, 0, 10, 6, 3, hair).box(0, 5, 3, 1, 3, 3, hair).box(9, 5, 3, 1, 3, 3, hair);
  h.box(2, 3, 8, 1, 2, 1, INK).box(7, 3, 8, 1, 2, 1, INK).box(4, 1, 8, 2, 1, 1, '#c5504f');
  h.set(1, 2, 8, '#ff9d8a').set(8, 2, 8, '#ff9d8a');
  if (W) { h.box(1, 7, 9, 3, 2, 1, hair).box(5, 8, 9, 3, 1, 1, hair).box(4, 10, 3, 3, 2, 3, hair).box(6, 12, 3, 2, 1, 2, hair); }
  if (D) { h.box(1, 2, 9, 3, 4, 1, INK).box(6, 2, 9, 3, 4, 1, INK).box(4, 4, 9, 2, 1, 1, INK).box(2, 3, 9, 1, 2, 1, '#dff6ff').box(7, 3, 9, 1, 2, 1, '#dff6ff').box(0, 8, 9, 7, 2, 1, hair); }
  if (M) { h.box(-1, -2, 0, 2, 11, 5, hair).box(9, -2, 0, 2, 11, 5, hair).box(1, 7, 9, 8, 2, 1, hair).box(3, 10, 1, 4, 3, 4, hair).box(3, 10, 5, 4, 1, 1, cloth).box(2, 10, 1, 1, 1, 4, cloth).box(7, 10, 1, 1, 1, 4, cloth); }
  return { leg, arm, body, h, lh, bh };
}
export const crownGeom = (s = U) => { const v = new Vox(), G = '#ffc531'; for (let x = 0; x < 10; x++) for (let z = 0; z < 10; z++) { if (x && z && x < 9 && z < 9) continue; const e = x % 9 === 0 ? z : x, top = [4, 3, 2, 3, 4, 4, 3, 2, 3, 4][e]; for (let y = 0; y < top; y++) v.set(x, y, z, y ? G : '#e09a12'); if (e === 4 || e === 5) v.set(x, 1, z, x % 9 ? '#ec3b4d' : '#43cdf0'); } return v.geom(s, 5, 0, 5); };
export class Doll {
  constructor(cfg) {
    const { leg, arm, body, h, lh, bh } = parts(cfg.id), R = this.root = new THREE.Group(), B = this.b = new THREE.Group(); R.add(B);
    const joint = (g, x, y, z = 0) => { const p = new THREE.Group(); p.position.set(x * U, y * U, z * U); p.add(vmesh(g)); B.add(p); return p; };
    this.legs = [-1, 1].map(s => joint(leg.geom(U, 1.5, lh, 1.5), s * 2.1, lh));
    this.body = joint(body.geom(U, 4, 0, 2.5), 0, lh);
    this.arms = [-1, 1].map(s => joint(arm.geom(U, 1, 5.5, 1.5), s * 5.1, lh + bh - .4));
    this.head = joint(h.geom(U, 5, 0, 4.5), 0, lh + bh);
    this.top = lh + bh + 10; this.ph = 0; this.crown = null; this.sq = 0;
    const ring = new THREE.Mesh(new THREE.RingGeometry(.42, .56, 4, 1, Math.PI / 4), new THREE.MeshBasicMaterial({ color: cfg.css, transparent: true, opacity: .95, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = .03; R.add(ring); this.ring = ring;
  }
  wear(on) { if (on && !this.crown) { this.crown = vmesh(crownGeom()); this.crown.position.y = 3; this.head.add(this.crown); } else if (!on && this.crown) { this.head.remove(this.crown); this.crown = null; } }
  // mode: run / stun / fall / cheer
  pose(dt, speed, mode) {
    this.ph += dt * (mode === 'fall' ? 22 : mode === 'cheer' ? 9 : 4 + speed * 2.1); const s = Math.sin(this.ph), k = Math.min(1, speed / 4), L = this.legs, A = this.arms;
    this.sq += (0 - this.sq) * Math.min(1, dt * 7); let y = Math.abs(Math.cos(this.ph)) * .1 * k; B: {
      if (mode === 'fall') { A[0].rotation.set(0, 0, -2.5 + s * .4); A[1].rotation.set(0, 0, 2.5 + s * .4); L[0].rotation.x = s; L[1].rotation.x = -s; break B; }
      if (mode === 'cheer') { y = Math.abs(s) * .45; A[0].rotation.set(0, 0, -2.6 + s * .3); A[1].rotation.set(0, 0, 2.6 - s * .3); L[0].rotation.x = L[1].rotation.x = 0; break B; }
      A[0].rotation.set(-s * .9 * k, 0, -.12); A[1].rotation.set(s * .9 * k, 0, .12); L[0].rotation.x = s * .95 * k; L[1].rotation.x = -s * .95 * k;
    }
    this.b.position.y = y; this.b.rotation.x = k * .12; this.head.rotation.z = mode === 'stun' ? Math.sin(this.ph * 3) * .3 : s * .05 * k;
    this.b.scale.set(1 + this.sq * .5, 1 - this.sq * .65, 1 + this.sq * .5);
    if (this.crown) this.crown.position.y += (10.2 * U - this.crown.position.y) * Math.min(1, dt * 4);
  }
}
