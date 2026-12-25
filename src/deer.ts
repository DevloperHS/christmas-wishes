// A sleepy reindeer. Wakes when Santa comes close, then trots along in his footsteps.
import * as THREE from 'three';
import { ball, bake, cyl, pill, tube, type Part, type V3 } from './bake';
const FUR = 0x9a6a42, LIGHT = 0xe6cfae, HOOF = 0x3a2a22, ANT = 0xd9bb8a, RED = 0xc8202b, GOLD = 0xe9b23c;
export function createDeer(k = 1) {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), M = (p: Part[]) => { const o = new THREE.Mesh(bake(p), mat); o.castShadow = true; return o; };
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); const add = <T extends THREE.Object3D>(o: T, p: V3, to: THREE.Object3D) => { o.position.set(...p); to.add(o); return o; };
  add(M([{ g: pill(0.3, 0.55), c: FUR, r: [Math.PI / 2, 0, 0], s: [1, 1.05, 1] }, { g: ball(0.27, 12), c: LIGHT, p: [0, -0.07, 0.22], s: [0.85, 0.9, 1.1] }, { g: ball(0.1, 8), c: LIGHT, p: [0, 0.14, -0.62], s: [0.8, 1.2, 0.8] }, { g: tube(0.315, 0.05, 20, 6), c: RED, p: [0, 0, -0.02], r: [Math.PI / 2, 0, 0] }, { g: ball(0.05, 8), c: GOLD, p: [0, 0.35, -0.02] }]), [0, 0.86, 0], body);
  const neck = add(new THREE.Group(), [0, 0.98, 0.42], body);
  add(M([{ g: pill(0.15, 0.36), c: FUR, p: [0, 0.2, 0.1], r: [0.45, 0, 0] }, { g: ball(0.17, 10), c: LIGHT, p: [0, 0.05, 0.13], s: [0.9, 1.2, 0.8] }, { g: tube(0.18, 0.05, 16, 6), c: RED, p: [0, 0.2, 0.1], r: [0.45, 0, 0] }, { g: ball(0.055, 8), c: GOLD, p: [0, 0.1, 0.27] }]), [0, 0, 0], neck);
  const head = add(new THREE.Group(), [0, 0.47, 0.22], neck), ant = (s: number): Part[] => [{ g: cyl(0.018, 0.032, 0.42, 6), c: ANT, p: [0.15 * s, 0.34, -0.06], r: [-0.2, 0, -0.5 * s] }, { g: cyl(0.014, 0.022, 0.3, 6), c: ANT, p: [0.27 * s, 0.6, -0.08], r: [0, 0, 0.15 * s] }, { g: cyl(0.012, 0.02, 0.24, 6), c: ANT, p: [0.15 * s, 0.46, 0.05], r: [0.9, 0, -0.2 * s] }, { g: cyl(0.012, 0.018, 0.2, 6), c: ANT, p: [0.35 * s, 0.52, -0.08], r: [0, 0, -1 * s] }];
  add(M([{ g: ball(0.19, 14), c: FUR, s: [0.92, 0.95, 1.05] }, { g: ball(0.14, 12), c: LIGHT, p: [0, -0.06, 0.2], s: [0.9, 0.8, 1.1] }, { g: ball(0.05, 8), c: 0x3b2622, p: [0, -0.01, 0.345] }, ...[-1, 1].flatMap((s): Part[] => [{ g: ball(0.1, 8), c: FUR, p: [0.21 * s, 0.09, -0.06], s: [1.2, 0.5, 0.35], r: [0, 0, 0.35 * s] }, ...ant(s)])]), [0, 0, 0], head);
  const eyes = add(M([-1, 1].map((s): Part => ({ g: ball(0.034, 8), c: 0x1c1a20, p: [0.115 * s, 0.05, 0.15] }))), [0, 0, 0], head);
  const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z]) => { const g = add(new THREE.Group(), [0.17 * x, 0.72, 0.33 * z], root), lo = new THREE.Group(); add(M([{ g: pill(0.075, 0.26), c: FUR, p: [0, -0.15, 0] }]), [0, 0, 0], g); add(lo, [0, -0.34, 0], g); add(M([{ g: pill(0.055, 0.24), c: LIGHT, p: [0, -0.13, 0] }, { g: cyl(0.065, 0.075, 0.1, 8), c: HOOF, p: [0, -0.32, 0] }]), [0, 0, 0], lo); return { g, lo, ph: (x * z > 0 ? 0 : 0.5) }; });
  root.scale.setScalar(k); let ph = 0, t = 0, up = 0;
  return { root, up: () => up, wake: (v: number) => (up = v),
    update(dt: number, sp: number, awake: boolean) {
      t += dt; up += ((awake ? 1 : 0) - up) * (1 - Math.exp(-3.2 * dt)); const f = Math.min(1, sp / 3), w = Math.min(1, sp / 0.6) * up; ph = (ph + (sp * dt) / (0.9 + 0.8 * f) / k) % 1;
      const br = Math.sin(t * (awake ? 2.2 : 1.2)) * 0.012; body.position.y = -0.5 * (1 - up) + br + Math.abs(Math.sin(ph * Math.PI * 2)) * 0.07 * f * w; body.rotation.x = Math.sin(ph * Math.PI * 4) * 0.03 * w;
      neck.rotation.x = 0.95 * (1 - up) + Math.sin(ph * Math.PI * 4 + 1) * 0.07 * w; head.rotation.set(0.25 * (1 - up) - 0.05, Math.sin(t * 0.7) * 0.25 * (1 - w) * up, 0); eyes.scale.y = up < 0.6 ? 0.15 : (t % 3.4 < 0.12 ? 0.15 : 1);
      legs.forEach((l, i) => { const p = (ph + l.ph) * Math.PI * 2, s = Math.sin(p); l.g.position.y = 0.72 - 0.5 * (1 - up); l.g.rotation.x = -s * (0.35 + 0.3 * f) * w + (1 - up) * (i < 2 ? -1.45 : 1.45); l.lo.rotation.x = Math.max(0, Math.cos(p)) * (0.5 + 0.5 * f) * w + (1 - up) * (i < 2 ? 2.7 : -2.7); });
    } };
}
