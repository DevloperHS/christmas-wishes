// Everything that stands on the planet, built from simple shapes. Each builder returns parts plus its lights.
import * as THREE from 'three';
import { ball, box, cyl, gable, lathe, pill, prism, tube, type Part, type V3 } from './bake';
export interface Lamp { p: V3; r: number; i: number }          // light that falls on snow and walls
export interface Bulb { p: V3; c: number; s: number; tree?: number }          // visible glow
export interface Prop { parts: Part[]; lamps?: Lamp[]; bulbs?: Bulb[]; smoke?: V3; open?: boolean }
export const SNOW = 0xeef3ff, WOOD = 0x7a4a2c, DARK = 0x4d2e20, RED = 0xb8242c, GREEN = 0x1f5a3c, CREAM = 0xf3e3c8, WARM = 0xffb55a, GOLD = 0xe9b23c;
const FAIRY = [0xff4b3a, 0xffc24a, 0x4fd27a, 0x58a8ff, 0xff7ac0];
const pi = Math.PI;
const window_ = (x: number, y: number, z: number, w = 0.5, h = 0.6): Part[] => [
  { g: box(w + 0.16, h + 0.16, 0.08), c: CREAM, p: [x, y, z] }, { g: box(w, h, 0.06), c: 0xffa53c, p: [x, y, z + 0.03], l: 1.35 },
  { g: box(0.05, h, 0.04), c: CREAM, p: [x, y, z + 0.06] }, { g: box(w, 0.05, 0.04), c: CREAM, p: [x, y, z + 0.06] }, { g: pill(0.06, w), c: SNOW, p: [x, y - h / 2 - 0.05, z + 0.08], r: [0, 0, pi / 2] }];
export const wreath = (x: number, y: number, z: number, r = 0.2): Part[] => [
  { g: new THREE.TorusGeometry(r, r * 0.36, 6, 14), c: GREEN, p: [x, y, z], n: 0.6 }, { g: ball(r * 0.3, 8), c: RED, p: [x, y - r, z + 0.06], n: 0 },
  ...[0.5, 1.7, 2.9, 4.6].map((a): Part => ({ g: ball(r * 0.17, 6), c: GOLD, p: [x + Math.cos(a) * r, y + Math.sin(a) * r, z + r * 0.34], n: 0 }))];
/** sagging string of small coloured bulbs */
export function string(a: V3, b: V3, n: number, sag = 0.25, cols = FAIRY): Prop {
  const parts: Part[] = [], bulbs: Bulb[] = [], P = (t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * pi) * sag, a[2] + (b[2] - a[2]) * t];
  for (let i = 0; i <= n; i++) { const p = P(i / n), c = cols[i % cols.length]; parts.push({ g: new THREE.OctahedronGeometry(0.055, 0), c, p, l: 1.8 }); bulbs.push({ p, c, s: 0.42 }); }
  for (let i = 0; i < 6; i++) { const p = P(i / 6), q = P((i + 1) / 6), d = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]), L = d.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); parts.push({ g: cyl(0.014, 0.014, L, 4), c: 0x20242e, p: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], r: [e.x, e.y, e.z], n: 0 }); }
  return { parts, bulbs };
}
export const join = (...ps: Prop[]): Prop => ({ parts: ps.flatMap((p) => p.parts), lamps: ps.flatMap((p) => p.lamps ?? []), bulbs: ps.flatMap((p) => p.bulbs ?? []), smoke: ps.find((p) => p.smoke)?.smoke });
export function house(w: number, d: number, h: number, wall: number, roof: number, logs = false): Prop {
  const H = w * 0.52, f = d / 2, W = w / 2 + 0.32, Hr = H + 0.34, parts: Part[] = [
    { g: box(w, h, d), c: wall, p: [0, h / 2, 0], n: 0 }, { g: prism(w / 2, H, d - 0.02), c: wall, p: [0, h, 0], n: 0 },
    { g: gable(w / 2 + 0.32, H + 0.34, d + 0.5, 0.12), c: roof, p: [0, h - 0.3, 0], n: 0 }, { g: gable(W - 0.42, Hr * (1 - 0.42 / W), d + 0.12, 0.2, 0.09), c: SNOW, p: [0, h - 0.18 + (Hr * 0.42) / W, 0] },
    { g: box(w + 0.3, 0.16, d + 0.3), c: 0x6d7488, p: [0, 0.06, 0] },
    { g: box(0.86, 1.5, 0.1), c: CREAM, p: [0, 0.78, f + 0.01], n: 0 }, { g: box(0.68, 1.36, 0.1), c: logs ? RED : GREEN, p: [0, 0.74, f + 0.05], n: 0 }, { g: ball(0.045, 6), c: GOLD, p: [0.24, 0.7, f + 0.13], n: 0 }, { g: box(1.1, 0.14, 0.5), c: 0x8b91a3, p: [0, 0.08, f + 0.32] },
    ...wreath(0, 1.05, f + 0.13), ...window_(-w * 0.33, 0.98, f + 0.01), ...window_(w * 0.33, 0.98, f + 0.01), { g: cyl(0.24, 0.24, 0.08, 16).rotateX(pi / 2), c: 0xffa53c, p: [0, h + H * 0.42, f + 0.01], l: 1.35 }, { g: new THREE.TorusGeometry(0.25, 0.05, 6, 18), c: CREAM, p: [0, h + H * 0.42, f + 0.03], n: 0 },
    { g: box(0.46, 1.5, 0.46), c: 0x9b4a3c, p: [w * 0.27, h + H * 0.85, -d * 0.15], n: 0 }, { g: box(0.58, 0.14, 0.58), c: 0x6f3329, p: [w * 0.27, h + H * 0.85 + 0.74, -d * 0.15], n: 0 }, { g: ball(0.3, 10), c: SNOW, p: [w * 0.27, h + H * 0.85 + 0.82, -d * 0.15], s: [1, 0.35, 1] },
  ];
  // roof windows: the village glows from above too
  const sky: Bulb[] = [], an_ = 0, sw = W, sh = Hr, an = Math.atan2(sh, sw);
  for (const s of [-1, 1]) for (const zz of [-d * 0.22, d * 0.24]) { if (s > 0 && zz < 0) continue; const x = w * 0.27, y = h - 0.18 + an_ + sh * (1 - x / sw) + 0.36, r: V3 = [0, 0, -s * an]; parts.push({ g: box(0.8, 0.14, 0.78), c: DARK, p: [s * x, y - 0.03, zz], r, n: 0 }, { g: box(0.62, 0.18, 0.6), c: 0xffa53c, p: [s * x, y - 0.01, zz], r, l: 1.5 }); sky.push({ p: [s * (x + 0.1), y + 0.1, zz], c: 0xa85a1c, s: 1.7 }); }
  for (const s of [-1, 1]) for (const pt of window_(0, 0, 0)) parts.push({ ...pt, p: undefined, r: undefined, g: pt.g.clone().applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...(pt.p ?? [0, 0, 0])), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(pt.r ?? [0, 0, 0]))), new THREE.Vector3(1, 1, 1))).rotateY((s * pi) / 2).translate((s * w) / 2, 1, 0) });
  if (logs) for (let y = 0.2; y < h; y += 0.27) { for (const s of [-1, 1]) { parts.push({ g: cyl(0.14, 0.14, w + 0.42, 7).rotateZ(pi / 2), c: y % 0.54 < 0.27 ? WOOD : 0x84532f, p: [0, y, s * (f - 0.06)], n: 0.5 }, { g: cyl(0.14, 0.14, d + 0.42, 7).rotateX(pi / 2), c: 0x744628, p: [s * (w / 2 - 0.06), y + 0.13, 0], n: 0.5 }); } }
  const e = h - 0.16, r = w / 2 + 0.3;
  const s1 = string([-r, e, f + 0.27], [0, h + H + 0.02, f + 0.27], 7, 0.03), s2 = string([0, h + H + 0.02, f + 0.27], [r, e, f + 0.27], 7, 0.03);
  return join({ parts, smoke: [w * 0.27, h + H * 0.85 + 0.95, -d * 0.15], lamps: [{ p: [-w * 0.33, 0.9, f + 0.7], r: 1.9, i: 0.8 }, { p: [w * 0.33, 0.9, f + 0.7], r: 1.9, i: 0.8 }, { p: [w / 2 + 0.6, 0.9, 0], r: 1.6, i: 0.6 }, { p: [-w / 2 - 0.6, 0.9, 0], r: 1.6, i: 0.6 }],
    bulbs: [{ p: [-w * 0.33, 0.98, f + 0.15], c: 0x8a4a18, s: 1.8 }, { p: [w * 0.33, 0.98, f + 0.15], c: 0x8a4a18, s: 1.8 }, ...sky] }, s1, s2);
}
export const lamp = (): Prop => ({ parts: [{ g: cyl(0.05, 0.08, 1.9, 8), c: 0x23283a, p: [0, 0.95, 0], n: 0 }, { g: cyl(0.16, 0.2, 0.18, 8), c: 0x23283a, p: [0, 0.09, 0] }, { g: cyl(0.17, 0.12, 0.34, 6), c: 0xffb75a, p: [0, 2.05, 0], l: 1.7 }, { g: new THREE.ConeGeometry(0.27, 0.2, 6), c: 0x23283a, p: [0, 2.32, 0] }, { g: ball(0.2, 8), c: SNOW, p: [0, 2.36, 0], s: [1, 0.45, 1] }, ...wreath(0, 1.55, 0.09, 0.13)], lamps: [{ p: [0, 1.5, 0], r: 2.5, i: 0.95 }], bulbs: [{ p: [0, 2.05, 0], c: 0xc97a30, s: 1.9 }] });
export const cane = (s = 1): Prop => {
  const c = new THREE.CatmullRomCurve3([[0, 0, 0], [0, 0.6, 0], [0, 1.2, 0], [0.07, 1.5, 0], [0.28, 1.64, 0], [0.5, 1.5, 0], [0.55, 1.28, 0]].map((p) => new THREE.Vector3(...(p as V3)))), parts: Part[] = [];
  const N = 11; for (let i = 0; i < N; i++) { const a = c.getPointAt(i / N), b = c.getPointAt((i + 1) / N), m = c.getPointAt((i + 0.5) / N); parts.push({ g: new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, m, b]), 2, 0.09 * s, 8), c: i % 2 ? 0xfaf4ee : 0xd2202c, n: 0.35 }); }
  return { parts: [...parts, { g: ball(0.1 * s, 8), c: 0xd2202c, p: [0.55, 1.27, 0], n: 0 }] };
};
export const snowman = (scarf = RED, hat = true): Prop => ({ parts: [
  { g: ball(0.5, 14), c: SNOW, p: [0, 0.4, 0] }, { g: ball(0.36, 14), c: SNOW, p: [0, 1.02, 0] }, { g: ball(0.27, 14), c: SNOW, p: [0, 1.5, 0] },
  { g: new THREE.ConeGeometry(0.055, 0.32, 8).rotateX(pi / 2), c: 0xf08326, p: [0, 1.5, 0.38], n: 0 }, ...[-0.09, 0.09].map((x): Part => ({ g: ball(0.035, 6), c: 0x1c1a20, p: [x, 1.58, 0.235], n: 0 })), ...[0.92, 1.08].map((y): Part => ({ g: ball(0.04, 6), c: 0x1c1a20, p: [0, y, 0.35], n: 0 })),
  { g: tube(0.25, 0.075, 16, 6), c: scarf, p: [0, 1.29, 0], n: 0 }, { g: box(0.13, 0.42, 0.06), c: scarf, p: [0.16, 1.08, 0.3], r: [-0.25, 0, 0.15], n: 0 },
  { g: cyl(0.02, 0.03, 0.7, 5), c: DARK, p: [-0.6, 1.2, 0], r: [0, 0, 1], n: 0 }, { g: cyl(0.02, 0.03, 0.7, 5), c: DARK, p: [0.6, 1.2, 0], r: [0, 0, -1], n: 0 },
  ...(hat ? [{ g: cyl(0.3, 0.3, 0.05, 14), c: 0x22222c, p: [0, 1.72, 0] as V3 }, { g: cyl(0.19, 0.19, 0.32, 14), c: 0x22222c, p: [0, 1.88, 0] as V3 }, { g: cyl(0.196, 0.196, 0.07, 14), c: RED, p: [0, 1.77, 0] as V3, n: 0 }] : [])] });
export const present = (c: number, ribbon: number, w = 0.6, h = 0.5): Prop => ({ parts: [{ g: box(w, h, w), c, p: [0, h / 2, 0], n: 0.25 }, { g: box(w + 0.05, 0.13, w + 0.05), c, p: [0, h, 0], n: 0.25 }, { g: box(0.12, h + 0.08, w + 0.07), c: ribbon, p: [0, h / 2 + 0.04, 0], n: 0 }, { g: box(w + 0.07, h + 0.08, 0.12), c: ribbon, p: [0, h / 2 + 0.04, 0], n: 0 }, ...[-1, 1].map((s): Part => ({ g: new THREE.TorusGeometry(0.11, 0.04, 6, 12), c: ribbon, p: [0.11 * s, h + 0.17, 0], r: [0, 0.5 * s, 0.4 * s], n: 0 }))] });
/** snow-loaded pine: ragged green skirts under soft white caps */
export function pine(s = 1, tiers = 4, seg = 11, green = 0x1e5440, hs = 2): Part[] {
  const parts: Part[] = [{ g: cyl(0.12, 0.17, 0.7, 6), c: DARK, p: [0, 0.28, 0], n: 0 }];
  for (let i = 0; i < tiers; i++) {
    const t = i / tiers, r = 1.05 * (1 - t * 0.74), y = 0.45 + i * 0.62, h = 1.05 - t * 0.2;
    const sk = new THREE.ConeGeometry(r, h, seg * 2, hs, true), P = sk.attributes.position;
    for (let k = 0; k < P.count; k++) { const x = P.getX(k), z = P.getZ(k), a = Math.atan2(z, x), rr = Math.hypot(x, z) / r, j = Math.cos(a * seg + i * 1.7); P.setX(k, x * (1 + 0.13 * j * rr)); P.setZ(k, z * (1 + 0.13 * j * rr)); P.setY(k, P.getY(k) - 0.13 * rr * rr * (0.6 + j * 0.5)); }
    sk.computeVertexNormals(); parts.push({ g: sk, c: green, p: [0, y + h / 2, 0], n: 0 });
    const cp = new THREE.ConeGeometry(r * 0.8, h * 0.74, seg * 2, hs, true), Q = cp.attributes.position;
    for (let k = 0; k < Q.count; k++) { const x = Q.getX(k), z = Q.getZ(k), a = Math.atan2(z, x), rr = Math.hypot(x, z) / (r * 0.8), j = Math.cos(a * 5 + i * 2.1) * 0.5 + Math.cos(a * 3 + i) * 0.5; Q.setX(k, x * (1 + 0.16 * j * rr)); Q.setZ(k, z * (1 + 0.16 * j * rr)); Q.setY(k, Q.getY(k) - 0.09 * rr * j); }
    cp.computeVertexNormals(); parts.push({ g: cp, c: 0xdfe8fb, p: [0, y + h * 0.66 + 0.03, 0], n: 0 });
  }
  return parts.map((p) => ({ ...p, p: (p.p ?? [0, 0, 0]).map((x) => x * s) as V3, s: [s, s, s] }));
}
export function bigTree(): Prop {
  const parts = pine(2.15, 5, 16, 0x1b5a3e), bulbs: Bulb[] = [], cols = [0xff4338, 0xffc648, 0x5ad48a, 0x62acff, 0xff86c8];
  const rad = (y: number) => { const i = Math.max(0, Math.min(4, Math.floor((y / 2.15 - 0.45) / 0.62))), yy = y / 2.15 - 0.45 - i * 0.62, t = i / 5; return Math.max(0.15, 1.05 * (1 - t * 0.74) * (1 - yy / (1.05 - t * 0.2))) * 2.15 + 0.06; };
  for (let i = 0; i < 118; i++) { const t = i / 118, y = 1.25 + t * 6.2, a = t * 44, r = rad(y), p: V3 = [Math.cos(a) * r, y, Math.sin(a) * r], c = cols[i % 5]; parts.push({ g: new THREE.IcosahedronGeometry(i % 4 ? 0.075 : 0.14, i % 4 ? 0 : 1), c, p, l: 0.9 }); bulbs.push({ p, c, s: i % 4 ? 0.8 : 1.25, tree: t }); }
  const st = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i / 10) * pi * 2 + pi / 2, r = i % 2 ? 0.24 : 0.58; st[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  parts.push({ g: new THREE.ExtrudeGeometry(st, { depth: 0.12, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.07, bevelSegments: 1 }), c: 0xffcf4d, p: [0, 8.05, -0.06], l: 1.2 });
  bulbs.push({ p: [0, 8.05, 0], c: 0xffcf70, s: 4.6, tree: 0.97 });
  return { parts, bulbs, lamps: [{ p: [0, 2, 0], r: 6, i: 1.5 }] };
}
export const sleigh = (): Prop => {
  const side = new THREE.Shape(); side.moveTo(-1, 0.1); side.lineTo(0.75, 0.1); side.quadraticCurveTo(1.25, 0.2, 1.2, 0.85); side.quadraticCurveTo(1, 0.45, 0.4, 0.5); side.quadraticCurveTo(-0.3, 0.5, -0.55, 0.9); side.quadraticCurveTo(-0.8, 1.2, -1.15, 1.1); side.quadraticCurveTo(-1.05, 0.5, -1, 0.1);
  const ex = (d: number, z: number) => new THREE.ExtrudeGeometry(side, { depth: d, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1 }).translate(0, 0.25, z), parts: Part[] = [{ g: ex(0.08, 0.48), c: RED }, { g: ex(0.08, -0.56), c: RED }, { g: box(1.75, 0.1, 1), c: DARK, p: [-0.1, 0.42, 0] }, { g: box(0.12, 0.9, 1), c: RED, p: [-1, 0.85, 0], r: [0, 0, 0.12] }, { g: box(0.5, 0.16, 0.95), c: 0x7c1720, p: [-0.62, 0.72, 0] }];
  for (const z of [-0.5, 0.5]) parts.push({ g: new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-1.2, 0.09, z], [0.9, 0.09, z], [1.35, 0.2, z], [1.5, 0.5, z], [1.3, 0.66, z]].map((p) => new THREE.Vector3(...(p as V3)))), 18, 0.045, 6), c: GOLD, n: 0 }, { g: cyl(0.03, 0.03, 0.3, 5), c: GOLD, p: [-0.7, 0.22, z], n: 0 }, { g: cyl(0.03, 0.03, 0.3, 5), c: GOLD, p: [0.5, 0.22, z], n: 0 });
  parts.push({ g: lathe([[0.02, 0], [0.42, 0.05], [0.48, 0.4], [0.3, 0.8], [0.12, 0.92], [0.2, 1.08]], 14, 10), c: 0x8a5a34, p: [0.1, 0.45, 0], n: 0.4 }, { g: tube(0.14, 0.04, 12, 5), c: GOLD, p: [0.1, 1.38, 0], n: 0 });
  return { parts };
};
export const fence = (len: number): Prop => { const parts: Part[] = [], n = Math.round(len / 0.55); for (let i = 0; i <= n; i++) parts.push({ g: box(0.1, 0.7, 0.1), c: 0x8a5c3a, p: [-len / 2 + (i * len) / n, 0.33, 0] }, { g: ball(0.085, 7), c: SNOW, p: [-len / 2 + (i * len) / n, 0.7, 0], s: [1, 0.6, 1] }); for (const y of [0.28, 0.52]) parts.push({ g: box(len, 0.08, 0.05), c: 0x9a6a44, p: [0, y, 0] }); return { parts }; };
export function barn(): Prop {
  const w = 3.6, d = 3.6, h = 1.9, f = d / 2, X = (x: number, y: number, W: number, H: number): Part[] => { const L = Math.hypot(W, H), a = Math.atan2(H, W); return [{ g: box(W + 0.12, H + 0.12, 0.08), c: CREAM, p: [x, y, f], n: 0 }, { g: box(W, H, 0.09), c: 0x9c1f27, p: [x, y, f + 0.02], n: 0 }, { g: box(L, 0.09, 0.05), c: CREAM, p: [x, y, f + 0.08], r: [0, 0, a], n: 0 }, { g: box(L, 0.09, 0.05), c: CREAM, p: [x, y, f + 0.08], r: [0, 0, -a], n: 0 }]; };
  const parts: Part[] = [{ g: box(w, h, d), c: 0xa9262d, p: [0, h / 2, 0], n: 0 }, { g: prism(w / 2, 1.7, d - 0.02), c: 0xa9262d, p: [0, h, 0], n: 0 }, { g: gable(w / 2 + 0.3, 1.98, d + 0.5, 0.12), c: 0x3f3944, p: [0, h - 0.26, 0], n: 0 }, { g: gable(w / 2 + 0.22, 1.9, d + 0.42, 0.24, 0.1), c: SNOW, p: [0, h - 0.08, 0] },
    ...X(-0.52, 0.8, 0.95, 1.5), ...X(0.52, 0.8, 0.95, 1.5), { g: box(0.62, 0.62, 0.1), c: CREAM, p: [0, 2.6, f], n: 0 }, { g: box(0.48, 0.48, 0.1), c: 0xffa53c, p: [0, 2.6, f + 0.02], l: 1.35 },
    ...[-1, 1].flatMap((s): Part[] => [{ g: box(0.12, h, 0.12), c: CREAM, p: [(s * w) / 2, h / 2, f], n: 0 }]), ...window_(-1.42, 1.05, f + 0.01, 0.36, 0.45), ...window_(1.42, 1.05, f + 0.01, 0.36, 0.45), ...wreath(0, 1.95, f + 0.1, 0.24)];
  return join({ parts, lamps: [{ p: [0, 1.4, f + 1], r: 3, i: 1.1 }, { p: [0, 1, -f - 0.7], r: 1.5, i: 0.4 }], bulbs: [{ p: [0, 2.6, f + 0.15], c: 0x8a4a18, s: 2 }] }, string([-w / 2 - 0.25, h - 0.12, f + 0.27], [0, h + 1.86, f + 0.27], 8, 0.02), string([0, h + 1.86, f + 0.27], [w / 2 + 0.25, h - 0.12, f + 0.27], 8, 0.02));
}
export const hay = (): Prop => ({ parts: [{ g: cyl(0.42, 0.42, 0.7, 14).rotateZ(pi / 2), c: 0xd2a34a, p: [0, 0.4, 0], n: 0.9 }, { g: tube(0.43, 0.02, 14, 4).rotateZ(pi / 2), c: 0x8a6020, p: [0.18, 0.4, 0], n: 0 }, { g: tube(0.43, 0.02, 14, 4).rotateZ(pi / 2), c: 0x8a6020, p: [-0.18, 0.4, 0], n: 0 }] });
export const fire = (): Prop => ({ parts: [...[0, 1, 2, 3, 4].map((i): Part => ({ g: cyl(0.07, 0.08, 0.8, 6), c: DARK, p: [Math.cos(i * 1.26) * 0.16, 0.24, Math.sin(i * 1.26) * 0.16], r: [Math.sin(i * 1.26) * 0.75, 0, -Math.cos(i * 1.26) * -0.75], n: 0 })), ...Array.from({ length: 9 }, (_, i): Part => ({ g: new THREE.DodecahedronGeometry(0.14, 0), c: 0x6b7184, p: [Math.cos(i * 0.7) * 0.58, 0.06, Math.sin(i * 0.7) * 0.58] })), { g: lathe([[0.01, 0], [0.24, 0.12], [0.18, 0.4], [0.02, 0.85]], 9, 8), c: 0xff7a1c, p: [0, 0.12, 0], l: 1.9 }, { g: lathe([[0.01, 0], [0.13, 0.1], [0.09, 0.26], [0.01, 0.52]], 8, 7), c: 0xffd35a, p: [0.05, 0.14, 0.14], l: 1.9 }], lamps: [{ p: [0, 0.8, 0], r: 3.4, i: 1.5 }], bulbs: [{ p: [0, 0.5, 0], c: 0xd86a20, s: 3 }] });
export const logSeat = (): Prop => ({ parts: [{ g: cyl(0.2, 0.2, 1.2, 9).rotateZ(pi / 2), c: WOOD, p: [0, 0.2, 0] }, { g: cyl(0.17, 0.17, 1.22, 9).rotateZ(pi / 2), c: 0xc99a68, p: [0, 0.2, 0], n: 0 }] });
export const bench = (): Prop => ({ parts: [{ g: box(1.4, 0.07, 0.42), c: 0x9a6236, p: [0, 0.45, 0] }, { g: box(1.4, 0.34, 0.06), c: 0x9a6236, p: [0, 0.8, -0.2], r: [-0.15, 0, 0] }, ...[-0.55, 0.55].flatMap((x): Part[] => [{ g: box(0.08, 0.45, 0.4), c: 0x23283a, p: [x, 0.22, 0], n: 0 }])] });
export const stall = (c: number): Prop => {
  const parts: Part[] = [{ g: box(1.9, 0.75, 0.8), c: 0x8a5733, p: [0, 0.38, 0.2] }, { g: box(2, 0.08, 0.95), c: CREAM, p: [0, 0.78, 0.2], n: 0 }, { g: box(1.9, 1.7, 0.08), c: 0x6d4227, p: [0, 0.85, -0.7], n: 0 }];
  for (const x of [-0.92, 0.92]) parts.push({ g: cyl(0.045, 0.045, 1.9, 6), c: 0x5b3722, p: [x, 0.95, 0.6], n: 0 });
  for (let i = 0; i < 7; i++) parts.push({ g: box(0.31, 0.06, 1.75), c: i % 2 ? 0xf8f1e6 : c, p: [-0.93 + i * 0.31, 2, 0], r: [0.24, 0, 0], n: 0.25 }, { g: cyl(0.155, 0.155, 0.05, 10).rotateX(pi / 2), c: i % 2 ? 0xf8f1e6 : c, p: [-0.93 + i * 0.31, 1.76, 0.85], n: 0 });
  parts.push({ g: gable(0.9, 0.05, 1.9, 0.12, 0.05).rotateY(pi / 2), c: SNOW, p: [0, 2.03, -0.35], r: [0, 0, 0] });
  const col = [0xd63b3b, 0x3f9b62, 0xf0c04a, 0x4d86d8, 0xe988b8]; for (let i = 0; i < 6; i++) parts.push(i % 2 ? { g: ball(0.13, 8), c: col[i % 5], p: [-0.75 + i * 0.3, 0.94, 0.3], n: 0 } : { g: box(0.22, 0.22, 0.22), c: col[i % 5], p: [-0.75 + i * 0.3, 0.93, 0.25], r: [0, 0.4, 0], n: 0 });
  return join({ parts, lamps: [{ p: [0, 1.4, 0.9], r: 2.2, i: 1 }] }, string([-0.92, 1.72, 0.88], [0.92, 1.72, 0.88], 8, 0.14, [0xffc060]));
};
export const arch = (): Prop => { const a = cane(1.35).parts, k = 1.75, t = (s: number) => new THREE.Matrix4().compose(new THREE.Vector3(-0.98 * s, 0, 0), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), s > 0 ? 0 : pi), new THREE.Vector3(k, k, k)); return { parts: [...a.map((p) => ({ ...p, m: t(1) })), ...a.map((p) => ({ ...p, m: t(-1) })), ...wreath(0, 2.35, 0.1, 0.24)] }; };
export const igloo = (): Prop => { const parts: Part[] = [{ g: new THREE.SphereGeometry(1.45, 20, 10, 0, pi * 2, 0, pi / 2), c: 0xd6e6fb }]; for (const [y, r] of [[0.36, 1.41], [0.72, 1.27], [1.05, 1.02], [1.3, 0.66]]) parts.push({ g: tube(r, 0.022, 28, 4), c: 0x8fb0de, p: [0, y, 0], n: 0 }); parts.push({ g: new THREE.TorusGeometry(0.56, 0.17, 8, 14, pi), c: 0xe6f0ff, p: [0, 0.05, 1.62] }, { g: cyl(0.6, 0.6, 0.7, 14, ).rotateX(pi / 2), c: 0xcfe0f8, p: [0, 0.05, 1.35] }, { g: new THREE.CircleGeometry(0.44, 14), c: 0xff9c3a, p: [0, 0.08, 1.71], l: 1.5 }); return { parts, lamps: [{ p: [0, 0.6, 2.3], r: 2, i: 1 }], bulbs: [{ p: [0, 0.3, 1.8], c: 0x8a4a18, s: 1.8 }] }; };
export const penguin = (scarf = RED): Prop => ({ parts: [{ g: lathe([[0.02, 0.04], [0.26, 0.08], [0.3, 0.34], [0.22, 0.62], [0.2, 0.8], [0.02, 0.98]], 14, 12), c: 0x1f2738, n: 0.2 }, { g: ball(0.24, 12), c: 0xf6f4ee, p: [0, 0.36, 0.15], s: [0.82, 1.15, 0.85], n: 0 }, { g: new THREE.ConeGeometry(0.05, 0.15, 6).rotateX(pi / 2), c: 0xf39a2b, p: [0, 0.78, 0.24], n: 0 }, ...[-1, 1].flatMap((s): Part[] => [{ g: ball(0.03, 6), c: 0xffffff, p: [0.08 * s, 0.84, 0.165], n: 0 }, { g: ball(0.1, 8), c: 0xf39a2b, p: [0.11 * s, 0.04, 0.1], s: [0.8, 0.4, 1.3], n: 0 }, { g: ball(0.15, 8), c: 0x1f2738, p: [0.3 * s, 0.42, 0], s: [0.35, 1.4, 0.8], r: [0, 0, 0.35 * s], n: 0 }]), { g: tube(0.2, 0.055, 14, 6), c: scarf, p: [0, 0.66, 0], n: 0 }] });
export const rock = (s: number): Prop => ({ parts: [{ g: new THREE.DodecahedronGeometry(s, 1), c: 0x6a7590, p: [0, s * 0.3, 0], s: [1.2, 0.8, 1] }, { g: new THREE.DodecahedronGeometry(s * 0.6, 1), c: 0x5d6884, p: [s * 0.9, s * 0.2, s * 0.3] }] });
export const crystal = (): Prop => ({ parts: [[0, 0, 0, 1], [0.25, 0.1, 0.5, 0.6], [-0.26, 0.05, -0.45, 0.7]].map(([x, z, r, h]): Part => ({ g: new THREE.OctahedronGeometry(0.2, 0), c: 0x7fc4ff, p: [x, 0.4 * h, z], r: [0, 0.4, -r], s: [0.8, 3 * h, 0.8], l: 0.4 })), bulbs: [{ p: [0, 0.6, 0], c: 0x1c4a7a, s: 1.8 }] });
export const bush = (): Prop => ({ parts: [[0, 0, 0.36], [0.36, 0.1, 0.27], [-0.32, 0.12, 0.29]].flatMap(([x, z, r], i): Part[] => [{ g: ball(r, 10), c: 0x235c41, p: [x, r * 0.75, z], n: 1 }, ...[0, 1, 2, 3].map((k): Part => ({ g: ball(0.045, 6), c: 0xe0303a, p: [x + Math.cos(k * 1.5 + i) * r * 0.95, r * (0.6 + (k % 2) * 0.35), z + Math.sin(k * 1.5 + i) * r * 0.95], n: 0 }))]) });
/** knee-high pine wrapped in lights */
export const littleTree = (s = 0.62): Prop => { const parts = pine(s, 3, 8), bulbs: Bulb[] = []; for (let i = 0; i < 16; i++) { const t = i / 16, y = (0.7 + t * 1.5) * s, r = (0.98 - t * 0.7) * s + 0.03, a = i * 2.1, p: V3 = [Math.cos(a) * r, y, Math.sin(a) * r], c = FAIRY[i % 5]; parts.push({ g: new THREE.OctahedronGeometry(0.05, 0), c, p, l: 1.8 }); bulbs.push({ p, c, s: 0.5 }); } return { parts, bulbs, lamps: [{ p: [0, 0.8, 0], r: 1.5, i: 0.6 }] }; };
export const sled = (): Prop => ({ parts: [...[-0.2, 0.2].map((z): Part => ({ g: new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.6, 0.05, z], [0.5, 0.05, z], [0.72, 0.16, z], [0.66, 0.34, z]].map((p) => new THREE.Vector3(...(p as V3)))), 12, 0.03, 5), c: RED, n: 0 })), ...[-0.18, 0, 0.18].map((z): Part => ({ g: box(1.15, 0.05, 0.14), c: 0xa9713f, p: [0, 0.24, z] })), ...[-0.4, 0.35].map((x): Part => ({ g: box(0.07, 0.2, 0.46), c: DARK, p: [x, 0.13, 0], n: 0 }))] });
const wheel = (x: number, y: number, z: number, r: number): Part => ({ g: cyl(r, r, 0.09, 14).rotateX(pi / 2), c: 0x2a2530, p: [x, y, z], n: 0 });
export const engine = (): Prop => ({ parts: [{ g: box(1.5, 0.16, 0.72), c: 0x24202a, p: [0, 0.3, 0], n: 0 }, { g: cyl(0.31, 0.31, 0.95, 16).rotateZ(pi / 2), c: 0xb8242c, p: [0.22, 0.68, 0], n: 0.5 }, { g: cyl(0.33, 0.33, 0.08, 16).rotateZ(pi / 2), c: GOLD, p: [0.66, 0.68, 0], n: 0 }, { g: cyl(0.33, 0.33, 0.06, 16).rotateZ(pi / 2), c: GOLD, p: [0.1, 0.68, 0], n: 0 }, { g: box(0.56, 0.95, 0.76), c: 0x1f6a48, p: [-0.45, 0.82, 0], n: 0 }, { g: box(0.7, 0.1, 0.9), c: 0xb8242c, p: [-0.45, 1.33, 0] }, { g: box(0.3, 0.3, 0.78), c: 0xffa53c, p: [-0.45, 1, 0], l: 1.8 }, { g: cyl(0.13, 0.08, 0.36, 10), c: 0x24202a, p: [0.45, 1.12, 0], n: 0 }, { g: ball(0.11, 10), c: GOLD, p: [0.12, 1.03, 0], n: 0 }, { g: cyl(0.1, 0.1, 0.08, 10).rotateZ(pi / 2), c: 0xffe2a0, p: [0.73, 0.74, 0], l: 2 }, { g: new THREE.ConeGeometry(0.4, 0.4, 4).rotateZ(-pi / 2), c: 0xb8242c, p: [0.86, 0.26, 0], s: [0.8, 0.7, 1], n: 0 }, ...[-0.45, 0.05, 0.5].flatMap((x) => [wheel(x, 0.2, 0.36, 0.2), wheel(x, 0.2, -0.36, 0.2)])] });
export const wagon = (c: number, i: number): Prop => ({ parts: [{ g: box(1.15, 0.14, 0.7), c: 0x24202a, p: [0, 0.3, 0], n: 0 }, { g: box(1.1, 0.42, 0.72), c, p: [0, 0.56, 0], n: 0 }, { g: box(1.16, 0.06, 0.78), c: GOLD, p: [0, 0.78, 0], n: 0 }, ...[-0.36, 0.36].flatMap((x) => [wheel(x, 0.18, 0.34, 0.17), wheel(x, 0.18, -0.34, 0.17)]), ...(i === 1 ? pine(0.42, 3, 7).map((p) => ({ ...p, m: new THREE.Matrix4().makeTranslation(0, 0.7, 0) })) : [[-0.28, 0.05, 0xf0c04a, 0xb8242c], [0.22, -0.1, 0x3f8f5e, 0xf6efe2], [0.05, 0.16, 0xd63b3b, 0xf6efe2]].flatMap(([x, z, a, b]) => present(a, b, 0.4, 0.36).parts.map((p) => ({ ...p, m: new THREE.Matrix4().makeTranslation(x, 0.74, z) }))))] });
