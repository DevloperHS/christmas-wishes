// Santa: built from simple shapes. Feet are tied to distance walked, so they never slide.
// Beard and hat hang on springs. Faces +Z, stands on y = 0, about 2 units tall.
import * as THREE from 'three';
import { ball, bake, lathe, pill, tube, type Part } from './bake';
const RED = 0xc8202b, FUR = 0xf6f2ea, SKIN = 0xf0b48e, BLK = 0x26222a, GOLD = 0xe8b23a, MIT = 0x2f6b45;

class Spring {
  x = 0; v = 0;
  constructor(private k: number, private c: number, private lim: number) {}
  step(target: number, dt: number) {
    this.v += ((target - this.x) * this.k - this.v * this.c) * dt; this.x += this.v * dt;
    if (Math.abs(this.x) > this.lim) { this.x = Math.sign(this.x) * this.lim; this.v = 0; }
    return this.x;
  }
}

export function createSanta() {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
  // a little warmth of his own, so he never sinks into the night
  mat.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'float rm=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),2.5);totalEmissiveRadiance+=diffuseColor.rgb*vec3(.2,.15,.13)+vec3(.20,.26,.5)*rm*.55;'); };
  const mesh = (parts: Part[]) => { const o = new THREE.Mesh(bake(parts), mat); o.castShadow = true; return o; };
  const at = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number, parent: THREE.Object3D) => { o.position.set(x, y, z); parent.add(o); return o; };
  const root = new THREE.Group(), body = at(new THREE.Group(), 0, 0, 0, root);
  // round coat, fur hem, front fur strip, belt
  at(mesh([
    { g: lathe([[0.02, 0.26], [0.42, 0.27], [0.56, 0.4], [0.6, 0.64], [0.52, 0.92], [0.34, 1.14], [0.16, 1.24], [0.02, 1.25]]), c: RED },
    { g: tube(0.53, 0.095), c: FUR, p: [0, 0.33, 0] },
    { g: pill(0.075, 0.3), c: FUR, p: [0, 0.8, 0.54], r: [-0.22, 0, 0], s: [1, 1, 0.6] },
    { g: tube(0.585, 0.05), c: BLK, p: [0, 0.62, 0], s: [1, 1.5, 1] },
    { g: new THREE.TorusGeometry(0.09, 0.028, 6, 4, Math.PI * 2).rotateZ(Math.PI / 4), c: GOLD, p: [0, 0.62, 0.66], s: [1.25, 1, 1] },
  ]), 0, 0, 0, body);

  const head = at(new THREE.Group(), 0, 1.36, 0.03, body);
  at(mesh([
    { g: ball(0.31, 22), c: SKIN, s: [1, 0.96, 0.95] },
    { g: ball(0.085), c: 0xe88a70, p: [0, -0.02, 0.32] },
    { g: ball(0.075), c: 0xec9a80, p: [-0.18, -0.05, 0.215], s: [1, 0.8, 0.5] }, { g: ball(0.075), c: 0xec9a80, p: [0.18, -0.05, 0.215], s: [1, 0.8, 0.5] },
    { g: ball(0.038), c: BLK, p: [-0.105, 0.065, 0.275] }, { g: ball(0.038), c: BLK, p: [0.105, 0.065, 0.275] },
    { g: pill(0.03, 0.07), c: FUR, p: [-0.115, 0.16, 0.265], r: [0, 0, 1.85] }, { g: pill(0.03, 0.07), c: FUR, p: [0.115, 0.16, 0.265], r: [0, 0, -1.85] },
    { g: ball(0.11), c: FUR, p: [-0.27, -0.03, 0.02], s: [0.7, 1.3, 1] }, { g: ball(0.11), c: FUR, p: [0.27, -0.03, 0.02], s: [0.7, 1.3, 1] },
    { g: pill(0.058, 0.13), c: 0xffffff, p: [-0.105, -0.115, 0.32], r: [0, 0.3, 1.9] }, { g: pill(0.058, 0.13), c: 0xffffff, p: [0.105, -0.115, 0.32], r: [0, -0.3, -1.9] },
    { g: ball(0.16), c: FUR, p: [0, 0.02, -0.19], s: [1.6, 1.3, 0.8] },
  ]), 0, 0, 0, head);
  const beard = at(mesh([
    { g: ball(0.3, 20), c: FUR, p: [0, -0.2, 0.05], s: [1, 1.05, 0.62] },
    { g: ball(0.15), c: FUR, p: [-0.21, -0.07, 0.02] }, { g: ball(0.15), c: FUR, p: [0.21, -0.07, 0.02] },
    { g: ball(0.14), c: FUR, p: [-0.15, -0.33, 0.1] }, { g: ball(0.14), c: FUR, p: [0.15, -0.33, 0.1] }, { g: ball(0.15), c: FUR, p: [0, -0.44, 0.11] },
  ]), 0, -0.1, 0.17, head);
  // hat: three floppy joints and a pompom
  const cone = (a: number, b: number, h: number): Part[] => [{ g: new THREE.CylinderGeometry(b, a, h, 18, 1), c: RED, p: [0, h / 2, 0] }, { g: ball(b, 14), c: RED, p: [0, h, 0] }];
  const h1 = at(mesh([{ g: tube(0.285, 0.085), c: FUR }, ...cone(0.29, 0.205, 0.24)]), 0, 0.17, -0.02, head);
  const h2 = at(mesh(cone(0.205, 0.125, 0.22)), 0, 0.24, 0, h1);
  const h3 = at(mesh([...cone(0.125, 0.06, 0.2), { g: ball(0.115), c: FUR, p: [0, 0.26, 0] }]), 0, 0.22, 0, h2);
  // arms bend at the elbow
  const arm = (s: number) => {
    const upper = at(mesh([{ g: pill(0.14, 0.2), c: RED, p: [0, -0.13, 0] }]), 0.41 * s, 1.02, 0.02, body);
    const fore = at(mesh([
      { g: pill(0.125, 0.14), c: RED, p: [0, -0.09, 0] }, { g: tube(0.12, 0.052), c: FUR, p: [0, -0.2, 0] },
      { g: ball(0.135), c: MIT, p: [0, -0.33, 0.01], s: [0.9, 1.1, 0.95] }, { g: ball(0.055), c: MIT, p: [-0.08 * s, -0.29, 0.08] },
    ]), 0, -0.27, 0, upper);
    return { s, upper, fore };
  };
  const arms = [arm(-1), arm(1)];
  // legs with knees: hip and boot are placed, the knee is worked out
  const BONE = 0.4, HIPX = 0.18;
  const foot = (s: number) => at(mesh([
    { g: ball(0.18), c: BLK, p: [0, 0.13, 0.09], s: [0.9, 0.74, 1.45] }, { g: new THREE.CylinderGeometry(0.145, 0.13, 0.3, 12), c: BLK, p: [0, 0.26, 0] }, { g: tube(0.14, 0.04), c: FUR, p: [0, 0.39, 0] },
  ]), HIPX * s, 0, 0, root);
  const feet = [foot(-1), foot(1)];
  const bone = (r: number) => at(mesh([{ g: pill(r, BONE), c: 0xa81a25, p: [0, -BONE / 2, 0] }]), 0, 0, 0, root);
  const legs = feet.map(() => [bone(0.15), bone(0.125)]);
  const DOWN = new THREE.Vector3(0, -1, 0), hip = new THREE.Vector3(), knee = new THREE.Vector3(), ank = new THREE.Vector3(), d = new THREE.Vector3();
  const place = (o: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3) => { o.position.copy(a); o.quaternion.setFromUnitVectors(DOWN, d.subVectors(b, a).normalize()); };
  const mix = (a: number, b: number, t: number) => a + (b - a) * t, sat = (x: number) => Math.max(0, Math.min(1, x));

  const LEG = 0.37;
  const sBx = new Spring(150, 11, 0.85), sBz = new Spring(150, 11, 0.4), sHx = new Spring(70, 5.5, 0.9), sHz = new Spring(70, 5.5, 0.9), sLean = new Spring(90, 14, 0.4), sPitch = new Spring(90, 13, 0.4), sWalk = new Spring(120, 20, 1.2);
  let phase = 0, duty = 0.58, t = 0, lastV = 0, lastBob = 0, bobV = 0, look = 0, lookT = 0, nextLook = 3, still = 0;
  /** speed in units/s, turn in rad/s (left positive). Slow = a walk, fast = an easy jog. */
  function update(dt: number, speed: number, turn: number, max: number, wave = 0, hop = 0) {
    t += dt;
    const f = sat(speed / max), w = sat(sWalk.step(speed > 0.05 ? 1 : 0, dt)), run = sat((f - 0.35) / 0.5);
    const stride = mix(0.5, 0.92, f);           // ground covered while one boot is planted
    duty = mix(0.6, 0.37, run);                 // share of the cycle a boot is on the ground
    phase = (phase + (speed * dt * duty) / stride) % 1;
    const mid = phase - duty / 2, over = Math.cos(mid * Math.PI * 2), c0 = Math.cos(phase * Math.PI * 2);
    const bob = Math.cos(mid * Math.PI * 4) * mix(0.022, -0.05, run) * w, breathe = Math.sin(t * 2.1) * (1 - w);
    const acc = Math.max(-25, Math.min(25, (speed - lastV) / dt)); lastV = speed;
    const roll = over * 0.032 * w, lean = sLean.step(-turn * speed * 0.016, dt), pitch = sPitch.step(0.13 * f + acc * 0.007, dt);
    const lift = LEG + bob - 0.03 * run;
    body.position.set(-over * 0.025 * w, lift + breathe * 0.008, 0);
    body.rotation.set(pitch, -c0 * 0.11 * w, roll + lean);
    body.scale.set(1 + breathe * 0.008, 1, 1 + breathe * 0.012);
    feet.forEach((ft, i) => {
      const p = (phase + i * 0.5) % 1, s = i ? 1 : -1;
      let z: number, y = 0, tip: number;
      if (p < duty) { const u = p / duty; z = stride * (0.5 - u); tip = -0.3 * sat(1 - u * 5) + 0.55 * sat((u - 0.65) / 0.35) ** 2; y = Math.max(0, tip) * 0.2; }
      else { // swing: heel kicks up behind, knee comes through, toes up to land
        const u = (p - duty) / (1 - duty), e = u * u * (3 - 2 * u); z = stride * (e - 0.5);
        tip = mix(0.55 + 0.55 * run * Math.sin(Math.min(1, u * 1.6) * Math.PI), -0.3, e); y = Math.sin(Math.pow(u, 0.85) * Math.PI) * mix(0.1, 0.27, run) + 0.11 * (1 - u) ** 3;
      }
      ft.position.set(HIPX * s, y * w, z * w); ft.rotation.set(tip * w, 0.1 * s, 0);
      hip.set(HIPX * s - over * 0.02 * w, 0.55 + lift, 0); ank.set(0, 0.32, 0).applyEuler(ft.rotation).add(ft.position);
      d.subVectors(ank, hip); const len = Math.min(d.length(), BONE * 1.98), bend = Math.sqrt(BONE * BONE - (len * len) / 4); d.normalize();
      knee.copy(hip).addScaledVector(d, len / 2); knee.y += d.z * bend; knee.z -= d.y * bend;
      place(legs[i][0], hip, knee); place(legs[i][1], knee, ank);
    });
    // idle: he looks around
    still = speed > 0.05 ? 0 : still + dt;
    if (still > nextLook) { lookT = Math.random() * 1.2 - 0.6; nextLook = still + 1.8 + Math.random() * 2.5; }
    if (!still) { lookT = Math.max(-0.45, Math.min(0.45, turn * 0.12)); nextLook = 2.5; }
    look += (lookT - look) * (1 - Math.exp(-6 * dt));
    head.rotation.set(-pitch * 0.7, look + c0 * 0.09 * w, -(roll + lean) * 0.7);
    // beard and hat lag behind, gently
    const v = (bob - lastBob) / dt, bobA = Math.max(-14, Math.min(14, (v - bobV) / dt)); lastBob = bob; bobV = v;
    beard.rotation.set(sBx.step(-0.5 - 0.05 * f - acc * 0.012 - bobA * 0.012, dt), 0, sBz.step(-roll - lean * 0.8, dt));
    const hx = sHx.step(-0.42 - 0.22 * f - acc * 0.02 - bobA * 0.012, dt), hz = sHz.step(-0.22 - roll * 1.5 - lean + breathe * 0.02, dt);
    h1.rotation.set(-0.16 + hx * 0.15, 0, hz * 0.15); h2.rotation.set(hx, 0, hz); h3.rotation.set(hx * 1.5, 0, hz * 1.5);
    // arms swing against the legs
    for (const { s, upper, fore } of arms) {
      const sw = -s * c0 * mix(0.38, 0.62, run) * w;
      const wv = s > 0 ? wave : 0;
      upper.rotation.set((sw + 0.12 * run * w) * (1 - wv), 0, wv * (2.45 + Math.sin(t * 7) * 0.22) + (1 - wv) * s * (0.44 + 0.03 * breathe)); fore.rotation.set(-(0.25 + (0.75 * run + 0.1) * w + Math.max(0, -sw) * 0.35), 0, -s * 0.16 * (1 - wv) + wv * Math.sin(t * 7) * 0.35);
      if (wv) fore.rotation.x *= 1 - wv;
    }
    if (hop) { body.position.y += hop; feet.forEach((o) => (o.position.y += hop * 0.8)); legs.forEach((l) => l.forEach((o) => (o.position.y += hop * 0.9))); }
  }
  return { root, feet, update, stance: () => (phase < duty ? 0 : (phase + 0.5) % 1 < duty ? 1 : -1) };
}
