// 바닥 블럭: 색 + 무늬 (색을 구별하기 어려워도 무늬로 알 수 있게)
import { Vox } from './vox.js';
export const T = 1.5;
export const KINDS = [
  { name: '빨강 하트', c: '#ec3b4d', b: '.11..11.|11111111|11111111|11111111|.111111.|..1111..|...11...|........' },
  { name: '노랑 별', c: '#ffcb1f', b: '...11...|...11...|11111111|.111111.|..1111..|.111111.|.11..11.|........' },
  { name: '초록 새싹', c: '#2fae4b', b: '11....11|111..111|.111111.|..1111..|...11...|...11...|...11...|...11...' },
  { name: '파랑 달', c: '#2f58e0', b: '..1111..|.111....|111.....|111.....|111....1|.111..11|..11111.|........' },
  { name: '분홍 꽃', c: '#ff82c0', b: '.11..11.|.11..11.|...11...|...11...|.11..11.|.11..11.|........|........' },
  { name: '하늘 물방울', c: '#43cdf0', b: '...11...|...11...|..1111..|.111111.|.111111.|.111111.|..1111..|........' },
  { name: '주황 해', c: '#ff8a1c', b: '1..11..1|..1111..|.111111.|11111111|11111111|.111111.|..1111..|1..11..1' },
  { name: '보라 보석', c: '#8a43d6', b: '........|..1111..|.111111.|11111111|.111111.|..1111..|...11...|........' },
];
export const ROCK = KINDS.length, GOLD = ROCK + 1;
const mix = (h, k, w) => { const n = parseInt(h.slice(1), 16), f = i => Math.round(((n >> i) & 255) * (1 - k) + w * k); return '#' + [16, 8, 0].map(i => f(i).toString(16).padStart(2, '0')).join(''); };
function block(c, bits, mark) {
  const v = new Vox(), hi = mix(c, .25, 255), lo = mix(c, .34, 20), S = 12;
  for (let x = 0; x < S; x++) for (let z = 0; z < S; z++) for (let y = 0; y < 6; y++) {
    const ex = x === 0 || x === S - 1, ez = z === 0 || z === S - 1;
    if ((ex && ez) || (y === 5 && (ex || ez))) continue;                       // 모서리 깎기
    const rim = y === 5 && (x === 1 || z === 1 || x === S - 2 || z === S - 2);
    const m = y === 5 && x > 1 && x < 10 && z > 1 && z < 10 && bits[z - 2][x - 2] === '1';
    v.set(x, y, z, m ? mark : rim ? hi : y < 2 ? lo : c);
  }
  return v.geom(T / S * .97, 6, 6, 6, { bottom: false });
}
export const GEOMS = KINDS.map(k => block(k.c, k.b.split('|'), k.name[0] === '노' ? '#fff6cf' : '#ffffff'));
GEOMS.push(block('#6f6a86', '........|.1......|.11.....|..11....|...111..|.....1..|.....11.|........'.split('|'), '#3f3a56'));
GEOMS.push(block('#ffc531', '........|1.1..1.1|11111111|11111111|.111111.|.111111.|........|........'.split('|'), '#fff3b8'));
export const ICONS = KINDS.map(k => {
  const c = document.createElement('canvas'); c.width = c.height = 12; const g = c.getContext('2d');
  g.fillStyle = k.c; g.fillRect(0, 0, 12, 12); g.fillStyle = '#fff'; k.b.split('|').forEach((r, y) => [...r].forEach((b, x) => b === '1' && g.fillRect(x + 2, y + 2, 1, 1)));
  return c.toDataURL();
});
