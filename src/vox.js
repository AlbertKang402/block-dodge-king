// 복셀 모델러: 칸을 채우면 보이는 면만 만들고, 모서리 그늘(AO)을 정점 색으로 굽는다
import * as THREE from 'three';
const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const SHADE = [.52, .7, .86, 1], col = new THREE.Color();
export class Vox {
  constructor() { this.m = new Map(); }
  set(x, y, z, c) { const k = x + ',' + y + ',' + z; c == null ? this.m.delete(k) : this.m.set(k, [x, y, z, c]); return this; }
  box(x, y, z, w, h, d, c) { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) for (let k = 0; k < d; k++) this.set(x + i, y + j, z + k, c); return this; }
  ball(r, f) { for (let x = -r; x <= r; x++) for (let y = -r; y <= r; y++) for (let z = -r; z <= r; z++) if (x * x + y * y + z * z <= r * r + r * .6) this.set(x, y, z, f(x, y, z)); return this; }
  // s: 한 칸 크기, (ox,oy,oz): 원점이 될 칸 좌표
  geom(s = 1, ox = 0, oy = 0, oz = 0, { bottom = true, jitter = .035 } = {}) {
    const P = [], N = [], C = [], I = [], has = (x, y, z) => this.m.has(x + ',' + y + ',' + z);
    for (const [x, y, z, c] of this.m.values()) {
      const j = 1 + ((Math.abs(Math.sin(x * 12.9 + y * 78.2 + z * 37.7) * 43758.5) % 1) - .5) * 2 * jitter;
      col.set(c);
      for (const n of DIRS) {
        if (!bottom && n[1] < 0) continue;
        const a = x + n[0], b = y + n[1], d = z + n[2]; if (has(a, b, d)) continue;
        const u = [n[1], n[2], n[0]].map(Math.abs), v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]], ao = [], base = P.length / 3;
        for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          const e = has(a + p * u[0], b + p * u[1], d + p * u[2]), f = has(a + q * v[0], b + q * v[1], d + q * v[2]), g = has(a + p * u[0] + q * v[0], b + p * u[1] + q * v[1], d + p * u[2] + q * v[2]);
          const o = e && f ? 0 : 3 - e - f - g; ao.push(o); const k = SHADE[o] * j;
          P.push((x + .5 + (n[0] + p * u[0] + q * v[0]) / 2 - ox) * s, (y + .5 + (n[1] + p * u[1] + q * v[1]) / 2 - oy) * s, (z + .5 + (n[2] + p * u[2] + q * v[2]) / 2 - oz) * s);
          N.push(...n); C.push(col.r * k, col.g * k, col.b * k);
        }
        ao[0] + ao[2] < ao[1] + ao[3] ? I.push(base + 1, base + 2, base + 3, base + 1, base + 3, base) : I.push(base, base + 1, base + 2, base, base + 2, base + 3);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I);
    return g;
  }
}
export const VMAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .72 });
export const vmesh = (g, cast = true) => { const m = new THREE.Mesh(g, VMAT); m.castShadow = cast; m.receiveShadow = true; return m; };
