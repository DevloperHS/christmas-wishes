// Shape of the planet: where everything is, how high the ground is, where the train runs.
import * as THREE from 'three';
export const R = 14;
const D = Math.PI / 180;
export const dir = (lat: number, lon: number) => new THREE.Vector3().setFromSphericalCoords(1, (90 - lat) * D, lon * D);
/** 0 village, 1 forest, 2 pond, 3 barn, 4 north pole, 5 always-lit extras */
export const C = { village: dir(14, 20), forest: dir(-42, 78), pond: dir(-8, 268), barn: dir(-20, 165), pole: dir(90, 0), market: dir(36, 128), igloo: dir(-68, 235) };
const spots = Object.values(C);
// train loop: search for the circle that stays furthest from every place
export const track = { axis: new THREE.Vector3(), off: 0, r: 0 };
{
  let best = -1; const a = new THREE.Vector3();
  for (let i = 0; i < 1600; i++) {
    const y = 1 - (i + 0.5) / 1600, k = Math.sqrt(1 - y * y), f = i * 2.39996; a.set(Math.cos(f) * k, y, Math.sin(f) * k);
    const an = spots.map((s) => Math.PI / 2 - s.angleTo(a));
    for (let o = -0.5; o <= 0.5; o += 0.05) { const m = Math.min(...an.map((x) => Math.abs(x - o))) - Math.abs(o) * 0.1; if (m > best) { best = m; track.axis.copy(a); track.off = o; } }
  }
  track.r = best;
}
export const offTrack = (d: THREE.Vector3) => Math.abs(Math.asin(Math.max(-1, Math.min(1, d.dot(track.axis)))) - track.off);
const ss = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Ground height above R at a unit direction. Level near places and rails. */
export function height(d: THREE.Vector3) {
  let f = ss(0.05, 0.2, offTrack(d));
  for (const s of spots) f *= ss(0.3, 0.52, Math.acos(Math.min(1, d.dot(s))));
  return f * (0.34 + 0.34 * Math.sin(3.7 * d.x + 1.2) * Math.sin(3.3 * d.y + 0.4) + 0.24 * Math.sin(5.1 * d.z - 2.6 * d.x + 0.8));
}
export const flatTo = (v: THREE.Vector3, up: THREE.Vector3) => v.addScaledVector(up, -v.dot(up)).normalize();
export interface Zone { id: number; c: THREE.Vector3; X: THREE.Vector3; Z: THREE.Vector3 }
export const zone = (id: number, c: THREE.Vector3, toward: THREE.Vector3): Zone => { const Z = flatTo(toward.clone(), c); return { id, c, Z, X: new THREE.Vector3().crossVectors(c, Z) }; };
export const on = (z: Zone, x: number, y: number) => z.c.clone().multiplyScalar(R).addScaledVector(z.X, x).addScaledVector(z.Z, y).normalize();
/** Matrix that stands something on the ground at a direction, facing `front`. */
export function stand(d: THREE.Vector3, front: THREE.Vector3, yaw = 0, s = 1, sink = 0.03) {
  const z = flatTo(front.clone(), d).applyAxisAngle(d, yaw), x = new THREE.Vector3().crossVectors(d, z);
  return new THREE.Matrix4().makeBasis(x, d, z).scale(new THREE.Vector3(s, s, s)).setPosition(d.clone().multiplyScalar(R + height(d) - sink));
}
