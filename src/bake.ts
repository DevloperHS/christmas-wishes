// Merge simple shapes into one mesh with colour, glow and snow baked in, so big groups are a single draw call.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export type V3 = [number, number, number];
/** l = glow strength, n = how much snow settles on top, m = extra placement */
export interface Part { g: THREE.BufferGeometry; c: number; p?: V3; r?: V3; s?: V3; l?: number; n?: number; m?: THREE.Matrix4; a?: [number, number, number, number] }
const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
export function bake(parts: Part[]) {
  return mergeGeometries(parts.map(({ g: g0, c, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], l = 0, n = 1, m: mm, a: an = [0, 0, 0, 0] }) => {
    const g = g0.index ? g0.toNonIndexed() : g0.clone();
    m.compose(new THREE.Vector3(...p), q.setFromEuler(e.set(...r)), new THREE.Vector3(...s)); if (mm) m.premultiply(mm);
    g.applyMatrix4(m); g.deleteAttribute('uv');
    const col = new THREE.Color(c), k = g.attributes.position.count, a = new Float32Array(k * 3);
    for (let i = 0; i < k; i++) col.toArray(a, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    g.setAttribute('aGlow', new THREE.BufferAttribute(new Float32Array(k).fill(l), 1));
    g.setAttribute('aSnow', new THREE.BufferAttribute(new Float32Array(k).fill(l ? 0 : n), 1));
    const an4 = new Float32Array(k * 4); for (let i = 0; i < k; i++) an4.set(an, i * 4); g.setAttribute('aAnc', new THREE.BufferAttribute(an4, 4));
    return g;
  }));
}
export const ball = (r: number, d = 16) => new THREE.SphereGeometry(r, d, Math.ceil(d * 0.7));
export const tube = (r: number, t: number, a = 28, b = 8) => new THREE.TorusGeometry(r, t, b, a).rotateX(Math.PI / 2);
export const pill = (r: number, h: number) => new THREE.CapsuleGeometry(r, h, 5, 12);
export const box = (x: number, y: number, z: number) => new THREE.BoxGeometry(x, y, z);
export const cyl = (a: number, b: number, h: number, n = 10) => new THREE.CylinderGeometry(a, b, h, n);
export const lathe = (pts: [number, number][], n = 28, k = 18) => {
  const c = new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  return new THREE.LatheGeometry(c.getPoints(k), n);
};
/** a gable roof sheet: half width, rise, length, thickness, soft edges */
export const gable = (w: number, h: number, len: number, t: number, bev = 0) => {
  const s = new THREE.Shape(); s.moveTo(-w, 0); s.lineTo(0, h); s.lineTo(w, 0); s.lineTo(w, t); s.lineTo(w * 0.12, h + t); s.quadraticCurveTo(0, h + t * 1.25, -w * 0.12, h + t); s.lineTo(-w, t);
  return new THREE.ExtrudeGeometry(s, { depth: len - bev * 2, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 4 }).translate(0, 0, -len / 2 + bev);
};
export const prism = (w: number, h: number, len: number) => {
  const s = new THREE.Shape(); s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(0, h);
  return new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false }).translate(0, 0, -len / 2);
};
