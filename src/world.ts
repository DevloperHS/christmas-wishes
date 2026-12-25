// Lays out the whole planet: five places, a market, an igloo, paths with lanterns, a train, woods in between.
import * as THREE from 'three';
import { bake, box, cyl, type Part } from './bake';
import { C, dir, flatTo, height, offTrack, on, R, stand, track, zone, type Zone } from './planet';
import * as P from './props';
import { halos, U, worldMat, type Glow } from './shade';
export interface Collider { d: THREE.Vector3; a: number }
/** something that can stand between the camera and Santa */
export interface Tall { foot: THREE.Vector3; up: THREE.Vector3; r: number; h: number; cone: boolean }

export function createWorld(scene: THREE.Scene) {
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const N = C.pole, Z: Zone[] = [zone(0, C.village, new THREE.Vector3(0, -1, 0)), zone(1, C.forest, C.village), zone(2, C.pond, C.pole), zone(3, C.barn, C.market), zone(4, N, C.village), zone(5, C.market, C.pole), zone(5, C.igloo, C.pond)];
  const parts: Part[][] = Z.map(() => []), glows: Glow[] = [], lamps: { p: THREE.Vector3; r: number; i: number; z: number }[] = [], colliders: Collider[] = [], smokes: THREE.Vector3[] = [];
  // every thing is solid to its real edge: round things get one circle, long ones a row of circles. Tall ones are also listed for the camera.
  const tall: Tall[] = [], solids: { d: THREE.Vector3; a: number; id: number }[] = [], bb = new THREE.Box3(), one = new THREE.Box3(), pm = new THREE.Matrix4(); let thing = 0;
  const footprint = (p: P.Prop, M: THREE.Matrix4) => {
    bb.makeEmpty(); for (const x of p.parts) { x.g.computeBoundingBox(); pm.compose(new THREE.Vector3(...(x.p ?? [0, 0, 0])), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(x.r ?? [0, 0, 0]))), new THREE.Vector3(...(x.s ?? [1, 1, 1]))); if (x.m) pm.premultiply(x.m); bb.union(one.copy(x.g.boundingBox!).applyMatrix4(pm)); }
    const s = M.getMaxScaleOnAxis(), H = bb.max.y * s, hx = ((bb.max.x - bb.min.x) / 2) * s, hz = ((bb.max.z - bb.min.z) / 2) * s, w = Math.max(hx, hz), t = Math.min(hx, hz); if (p.open || H < 0.35 || bb.min.y > 0.6) return;
    const cone = H / w > 2.4, foot = new THREE.Vector3((bb.min.x + bb.max.x) / 2, 0, (bb.min.z + bb.max.z) / 2).applyMatrix4(M); if (H > 1.7 && w > 0.35) tall.push({ foot, up: foot.clone().normalize(), r: w, h: H, cone });
    const a = Math.max(0.12, t * (cone ? 0.9 : 0.95)), n = Math.ceil((w - t) / (a * 0.7)), ax = new THREE.Vector3().setFromMatrixColumn(M, hx > hz ? 0 : 2).normalize(); thing++;
    for (let i = 0; i <= n; i++) solids.push({ d: foot.clone().addScaledVector(ax, n ? (w - t) * ((2 * i) / n - 1) : 0).normalize(), a: a / R, id: thing });
  };
  const extra: Part[] = []; // paths and things in between
  const putM = (list: Part[], id: number, p: P.Prop, M: THREE.Matrix4) => {
    footprint(p, M); for (const x of p.parts) list.push({ ...x, m: x.m ? M.clone().multiply(x.m) : M });
    for (const b of p.bulbs ?? []) glows.push({ p: new THREE.Vector3(...b.p).applyMatrix4(M), c: b.c, s: b.s, z: id, tree: b.tree });
    for (const l of p.lamps ?? []) lamps.push({ p: new THREE.Vector3(...l.p).applyMatrix4(M), r: l.r, i: l.i, z: id });
    if (p.smoke) smokes.push(new THREE.Vector3(...p.smoke).applyMatrix4(M));
  };
  const put = (zi: number, p: P.Prop, x: number, y: number, yaw = 0, solid = 0, s = 1) => { const z = Z[zi], d = on(z, x, y); putM(parts[zi], z.id, p, stand(d, z.Z, yaw, s)); if (solid) colliders.push({ d, a: solid / R }); };
  // a string of lights between two spots on the ground, on poles
  const poles = (zi: number, pts: [number, number][], h: number, cols?: number[]) => {
    const z = Z[zi], tops = pts.map(([x, y]) => { const d = on(z, x, y), M = stand(d, z.Z); putM(parts[zi], z.id, { parts: [{ g: cyl(0.045, 0.06, h, 6), c: 0x5b3722, p: [0, h / 2, 0], n: 0 }, { g: new THREE.SphereGeometry(0.09, 8, 6), c: P.SNOW, p: [0, h, 0] }] }, M); colliders.push({ d, a: 0.1 / R }); return d.clone().multiplyScalar(R + height(d) + h - 0.05); });
    for (let i = 1; i < tops.length; i++) { const a = tops[i - 1], b = tops[i], mid = a.clone().add(b).multiplyScalar(0.5), up = mid.clone().normalize(), x = b.clone().sub(a), L = x.length(); x.normalize(); const M = new THREE.Matrix4().makeBasis(x, up, new THREE.Vector3().crossVectors(x, up)).setPosition(mid); putM(parts[zi], z.id, P.string([-L / 2, 0, 0], [L / 2, 0, 0], Math.round(L * 2.6), 0.38, cols), M); }
  };

  // village
  put(0, P.house(3.1, 2.7, 1.75, P.WOOD, 0xa32a2c, true), 0, -1.1, 0, 1.72);
  put(0, P.house(2.3, 2.1, 1.55, 0x4f7fa8, 0x2c5d94), -4.6, 0.1, 0.55, 1.35); put(0, P.house(2.3, 2.1, 1.55, 0xd9a24a, 0x2c7350), 4.6, 0, -0.55, 1.35);
  put(0, P.lamp(), -1.7, 1.7, 0, 0.2); put(0, P.lamp(), 1.7, 1.7, 0, 0.2);
  put(0, P.snowman(), -3.3, 2.6, 0.35, 0.5); put(0, P.sleigh(), 3.5, 3, -2.5, 1.1); put(0, P.present(0x2f7d55, 0xf6efe2, 0.5, 0.42), 0.85, 0.66, 0.3); put(0, P.present(0x3d6fc4, 0xf0c04a, 0.4, 0.36), 1.3, 0.6, 0.9);
  put(0, P.fence(2), -5, 2.4, 0.3); put(0, P.fence(1.7), 5.6, 1.9, -0.5); put(0, { parts: P.pine(0.95) }, 0.3, -3.6, 0, 0.5); put(0, { parts: P.pine(1.15) }, -1.2, -4, 1, 0.6);
  // forest camp
  for (const [x, y, s] of [[-4.3, -1.4, 1.25], [-2.2, -3.8, 1.4], [0.9, -4.5, 1.2], [3.6, -3, 1.45], [4.8, 0, 1.1], [-4.6, 1.6, 1.05], [3.9, 3, 1.2], [-3.2, 4, 0.95]] as const) {
    const t: P.Prop = { parts: P.pine(s), bulbs: [] };
    if (s > 1.15) for (let i = 0; i < 26; i++) { const u = i / 26, yy = (0.75 + u * 2.1) * s, a = u * 20 + x, k = Math.floor((yy / s - 0.45) / 0.62), in_ = yy / s - 0.45 - k * 0.62, tt = k / 4, r = Math.max(0.1, 1.05 * (1 - tt * 0.74) * (1 - in_ / (1.05 - tt * 0.2))) * s + 0.05, p: [number, number, number] = [Math.cos(a) * r, yy, Math.sin(a) * r]; t.parts.push({ g: new THREE.OctahedronGeometry(0.05, 0), c: 0xffc868, p, l: 1.6 }); t.bulbs!.push({ p, c: 0xffb04a, s: 0.5 }); }
    put(1, t, x, y, x, 0.72 * s);
  }
  put(1, P.fire(), 0, 0, 0, 1.75); put(1, P.logSeat(), -1.5, 0.3, 1.4); put(1, P.logSeat(), 0.4, -1.55, 0.2); put(1, P.logSeat(), 1.5, 0.5, -1.2);
  put(1, P.crystal(), -4.9, 0.1); put(1, P.crystal(), 2.4, 4.6, 1);
  // pond
  const ice: Part[] = [{ g: new THREE.SphereGeometry(R + 0.045, 40, 8, 0, Math.PI * 2, 0, 3 / R).translate(0, -R, 0), c: 0x79aee0, n: 0 }];
  for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2, r = 3.02 + rnd() * 0.12, d = on(Z[2], Math.cos(a) * r, Math.sin(a) * r); if (Math.abs(a - Math.PI / 2) > 0.3) putM(parts[2], 2, { parts: [{ g: new THREE.SphereGeometry(0.42, 9, 6), c: P.SNOW, s: [1, 0.4 + rnd() * 0.25, 1] }] }, stand(d, Z[2].Z, a)); }
  for (let i = 0; i < 9; i++) { const c: THREE.Vector3[] = [], r = 0.7 + rnd() * 1.7, a0 = rnd() * 6, k = 1.2 + rnd() * 1.8; for (let j = 0; j < 10; j++) { const a = a0 + (j / 9) * k, x = Math.cos(a) * r, y = Math.sin(a) * r * 0.9; c.push(new THREE.Vector3(x, Math.sqrt((R + 0.05) ** 2 - x * x - y * y) - R, y)); } ice.push({ g: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c), 14, 0.016, 3), c: 0xe4f2ff, n: 0 }); }
  put(2, { parts: ice }, 0, 0);
  poles(2, [0, 1, 2, 3, 4, 5, 6].map((i): [number, number] => { const a = 2.2 + i * 0.95; return [Math.cos(a) * 3.8, Math.sin(a) * 3.8]; }), 2.1);
  put(2, P.bench(), -3.9, -0.6, 1.7, 0.7); put(2, P.bench(), 3.8, -0.9, -1.8, 0.7); put(2, P.snowman(0x2f7d55), 2.9, -3.1, 2.6, 0.5); put(2, P.snowman(0xe0a030, false), 1.9, -3.6, 2.8, 0.45, 0.72); put(2, P.lamp(), -1.8, 4, 0, 0.2); put(2, P.lamp(), 1.8, 4, 0, 0.2);
  // barn
  put(3, P.barn(), 0, -1.5, 0, 2.35); put(3, P.hay(), 2.7, 0.9, 0.5, 0.5); put(3, P.hay(), 3.4, 0.4, 1.2, 0.5); put(3, P.fence(2.4), -3.6, 1.1, 0.9); put(3, P.fence(2.4), -2.7, 3.3, -0.2); put(3, P.fence(2.4), 3.6, 2.8, -0.9);
  put(3, P.lamp(), 1.6, 2.1, 0, 0.2); put(3, { parts: P.pine(1.2) }, 3.6, -2.6, 0, 0.6); put(3, { parts: P.pine(1) }, -3.4, -2.3, 0, 0.5);
  // north pole
  put(4, P.bigTree(), 0, 0, 0, 2.4);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.39; put(4, P.cane(), Math.cos(a) * 4.2, Math.sin(a) * 4.2, -a + Math.PI, 0.15); }
  const PC = [[0xd63b3b, 0xf6efe2], [0x2f7d55, 0xf0c04a], [0x3d6fc4, 0xf6efe2], [0xf0c04a, 0xb8242c], [0x8a4fb0, 0xf0c04a]]; for (let i = 0; i < 9; i++) { const a = 2.3 + i * 0.55, r = 1.95 + (i % 2) * 0.35, [a1, b1] = PC[i % 5]; put(4, P.present(a1, b1, 0.42 + rnd() * 0.35, 0.36 + rnd() * 0.35), Math.cos(a) * r, Math.sin(a) * r, a); }
  // market and igloo
  put(5, P.stall(0xc92b32), -2.3, -0.8, 0.5, 1.1); put(5, P.stall(0x2f7d55), 0, -1.7, 0, 1.1); put(5, P.stall(0x3d6fc4), 2.3, -0.8, -0.5, 1.1); put(5, { ...P.arch(), open: true }, 0, 3.1, 0); colliders.push({ d: on(Z[5], -1.7, 3.1), a: 0.15 / R }, { d: on(Z[5], 1.7, 3.1), a: 0.15 / R }); put(5, P.snowman(0x8a4fb0), 3.1, 1.6, -0.7, 0.5); put(5, P.lamp(), -3, 1.7, 0, 0.2);
  poles(5, [[-3.4, 1], [-1.6, 2.4], [1.6, 2.4], [3.4, 0.7]], 2.4, [0xffc060]);
  put(6, P.igloo(), 0, -0.6, 0, 1.6); put(6, P.penguin(), 1.5, 1.9, -0.4, 0.3); put(6, P.penguin(0x3d6fc4), 0.7, 2.6, -0.1, 0.3, 0.8); put(6, P.penguin(0x2f7d55), -1.7, 1.7, 0.7, 0.3, 1.1); put(6, P.crystal(), -2.4, -0.6, 0, 0.35, 1.3); put(6, P.crystal(), 2.3, -1, 1, 0.35); put(6, P.cane(1), -2.6, 1.6, 0.5, 0.15);

  // paths: stepping stones with lanterns
  const links: [THREE.Vector3, THREE.Vector3][] = [[on(Z[0], -2.45, 1.6), on(Z[4], 0, 2.6)], [on(Z[0], 0.6, 2.2), on(Z[1], 0, 1.4)], [on(Z[0], -0.6, 2.2), on(Z[2], 0.6, 3.6)], [on(Z[4], 1.9, -1.9), on(Z[5], 0, 1.6)], [on(Z[5], 0.4, 1.4), on(Z[3], 0, 1.4)], [on(Z[2], 0, -3.6), on(Z[6], 0, 2.6)], [on(Z[1], 1.2, 1.4), on(Z[3], 0.4, 2.2)]];
  const path: THREE.Vector3[] = [], q = new THREE.Quaternion(), clear = (d: THREE.Vector3, r: number) => colliders.every((c) => d.angleTo(c.d) > c.a + r / R);
  links.forEach(([a, b], li) => {
    const L = a.angleTo(b) * R, n = Math.round(L / 0.62), ax = new THREE.Vector3().crossVectors(a, b).normalize();
    for (let i = 0; i <= n; i++) {
      const d = a.clone().applyQuaternion(q.setFromAxisAngle(ax, (a.angleTo(b) * i) / n)), fwd = new THREE.Vector3().crossVectors(ax, d), w = Math.sin((i / n) * Math.PI) * Math.sin(i * 0.33 + li) * 0.9;
      d.addScaledVector(ax, w / R).normalize(); path.push(d.clone());
      if (offTrack(d) * R > 0.75 && clear(d, 0.3)) for (const s of [-0.3, 0.3]) { const e = d.clone().addScaledVector(ax, (s + (rnd() - 0.5) * 0.15) / R).normalize(); putM(extra, 5, { parts: [{ g: cyl(0.24 + rnd() * 0.07, 0.3, 0.1, 7), c: [0x8d94ab, 0x9aa0b4, 0x7f88a2][Math.floor(rnd() * 3)], p: [0, 0.03, 0], n: 0.28, s: [1, 1, 0.75 + rnd() * 0.3] }] }, stand(e, fwd, rnd() * 3)); }
      if (i % 7 === 0 && i > 2 && i < n - 2) { // something to look at every few steps
        const sd = i % 14 ? 1.75 : -1.75, e = d.clone().addScaledVector(ax, sd / R).normalize(); if (clear(e, 1.4) && offTrack(e) * R > 1.7 && e.angleTo(START) > 0.12) { const k = (li * 3 + i / 7) % 5 | 0; putM(extra, 5, [P.littleTree(), P.bush(), P.sled(), P.fence(1.6), P.present([0xd63b3b, 0x3d6fc4, 0x2f7d55][i % 3], 0xf6efe2)][k], stand(e, fwd, k === 3 ? Math.PI / 2 : rnd() * 3)); colliders.push({ d: e, a: 0.5 / R }); } }
      if (i % 7 === 3) { const e = d.clone().addScaledVector(ax, (i % 14 === 3 ? 1.15 : -1.15) / R).normalize(); if (clear(e, 1.05) && offTrack(e) * R > 1.3) { putM(extra, 5, i % 14 === 3 || rnd() < 0.5 ? P.lamp() : P.cane(1), stand(e, fwd, rnd() * 0.6)); colliders.push({ d: e, a: 0.2 / R }); } }
    }
  });
  // rails
  const up = track.axis, e1 = flatTo(new THREE.Vector3(1, 0.3, 0.2), up), e2 = new THREE.Vector3().crossVectors(up, e1), so = Math.sin(track.off), co = Math.cos(track.off);
  const railDir = (a: number, off = 0, o = new THREE.Vector3()) => o.copy(e1).multiplyScalar(Math.cos(a) * co).addScaledVector(e2, Math.sin(a) * co).addScaledVector(up, so + off).normalize();
  for (const s of [-1, 1]) { const pts = Array.from({ length: 90 }, (_, i) => railDir((i / 90) * Math.PI * 2, (s * 0.3) / R).multiplyScalar(R + 0.12)); extra.push({ g: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 180, 0.035, 5, true), c: 0x7d879c, n: 0.2 }); }
  const ties = Math.round((Math.PI * 2 * co * R) / 0.5); for (let i = 0; i < ties; i++) { const a = (i / ties) * Math.PI * 2, d = railDir(a), f = railDir(a + 0.02).sub(d); extra.push({ g: box(0.86, 0.08, 0.17), c: 0x5e3c28, p: [0, 0.05, 0], n: 0.45, m: stand(d, f) }); }
  // train
  const mat = worldMat(), train = [P.engine(), P.wagon(0x2a5fae, 0), P.wagon(0xc0392f, 1), P.wagon(0x2f7d55, 2)].map((p) => mkMesh(bake(p.parts), []));
  // woods, rocks and drifts in the open ground
  const open = (d: THREE.Vector3, r: number) => offTrack(d) * R > 1 + r && Z.every((z) => d.angleTo(z.c) > (4.9 + r) / R) && path.every((p) => d.angleTo(p) > (1 + r) / R) && clear(d, r + 1) && d.angleTo(START) > 0.3;
  const trees: THREE.Matrix4[] = [], v = new THREE.Vector3();
  for (let i = 0; i < 9000 && trees.length < 105; i++) { v.set(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).normalize(); const grove = Math.sin(v.x * 5 + 1) * Math.sin(v.y * 4 + 2) + Math.sin(v.z * 6); if (grove < -0.15 && rnd() < 0.8) continue; const s = 0.55 + rnd() ** 1.6 * 0.8; if (open(v, 0.68 * s)) { trees.push(stand(v, e1, rnd() * 6, s)); colliders.push({ d: v.clone(), a: (0.68 * s) / R }); const foot = new THREE.Vector3().setFromMatrixPosition(trees[trees.length - 1]); tall.push({ foot, up: v.clone(), r: 1.05 * s, h: 3.4 * s, cone: true }); solids.push({ d: v.clone(), a: (0.95 * s) / R, id: ++thing }); } }
  for (let i = 0; i < 400; i++) { v.set(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).normalize(); const k = i % 16; if (!open(v, 0.5)) continue; const M = stand(v, e1, rnd() * 6); if (k === 0) { putM(extra, 5, P.rock(0.35 + rnd() * 0.3), M); colliders.push({ d: v.clone(), a: 0.6 / R }); } else if (k === 1) { putM(extra, 5, P.crystal(), M); colliders.push({ d: v.clone(), a: 0.3 / R }); } else if (k < 5) putM(extra, 5, { parts: [[0, 0, 0.62], [0.62, 0.2, 0.42], [-0.5, 0.3, 0.38]].map(([x, z, r]) => ({ g: new THREE.SphereGeometry(r, 14, 8), c: P.SNOW, p: [x, -0.08, z] as [number, number, number], s: [1.25, 0.5, 1] as [number, number, number] })) }, M); else if (k < 7) { putM(extra, 5, P.bush(), M); colliders.push({ d: v.clone(), a: 0.4 / R }); } else if (k === 7) { putM(extra, 5, P.littleTree(0.5 + rnd() * 0.3), M); colliders.push({ d: v.clone(), a: 0.4 / R }); } }

  // --- turn it all into meshes, with lamp light baked in ---
  function warm(g: THREE.BufferGeometry, id: number | null) {
    const p = g.attributes.position, n = g.attributes.normal, k = p.count, W = new Float32Array(k), Q = new Float32Array(k).fill(id ?? 5), a = new THREE.Vector3(), nn = new THREE.Vector3(), l = new THREE.Vector3();
    for (let i = 0; i < k; i++) { a.fromBufferAttribute(p, i); nn.fromBufferAttribute(n, i); let best = 0, sum = 0; for (const L of lamps) { if (id !== null && L.z !== id) continue; l.subVectors(L.p, a); const d = l.length(), x = d / L.r; if (x > 2.2) continue; const v = (L.i * (0.3 + 0.7 * Math.max(0, l.dot(nn) / (d + 0.001)))) / (1 + x * x * 3) * (1 - x / 2.2); sum += v; if (v > best) { best = v; if (id === null) Q[i] = L.z; } } W[i] = Math.min(1.6, sum); }
    g.setAttribute('aWarm', new THREE.BufferAttribute(W, 1)); g.setAttribute('aZone', new THREE.BufferAttribute(Q, 1)); return g;
  }
  function mkMesh(g: THREE.BufferGeometry, _: unknown[], id = 5) { if (!g.attributes.aWarm) warm(g, id); const o = new THREE.Mesh(g, mat); o.castShadow = o.receiveShadow = true; scene.add(o); return o; }
  Z.forEach((z, i) => mkMesh(warm(bake(parts[i]), z.id), []));
  mkMesh(warm(bake(extra), 5), []);
  const tg = bake(P.pine(1, 4, 7, 0x1e5440, 1)); tg.setAttribute('aWarm', new THREE.BufferAttribute(new Float32Array(tg.attributes.position.count), 1)); tg.setAttribute('aZone', new THREE.BufferAttribute(new Float32Array(tg.attributes.position.count).fill(5), 1));
  const inst = new THREE.InstancedMesh(tg, mat, trees.length); trees.forEach((m, i) => inst.setMatrixAt(i, m)); inst.castShadow = inst.receiveShadow = true; inst.frustumCulled = false; scene.add(inst);
  // ground
  const g = new THREE.IcosahedronGeometry(1, 44), pos = g.attributes.position, nrm = new Float32Array(pos.count * 3), col = new Float32Array(pos.count * 3), a = new THREE.Vector3(), b = new THREE.Vector3(), p0 = new THREE.Vector3(), t1 = new THREE.Vector3(), t2 = new THREE.Vector3(), c = new THREE.Color(), cs = new THREE.Color(0xdde6fa), cp = new THREE.Color(0xa7b3d4);
  const surf = (d: THREE.Vector3, o: THREE.Vector3) => o.copy(d).normalize().multiplyScalar(R + height(o));
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).normalize(); surf(v, p0); t1.set(v.y, -v.x, 0.01).cross(v).normalize(); t2.crossVectors(v, t1);
    surf(a.copy(v).addScaledVector(t1, 0.02), a).sub(p0); surf(b.copy(v).addScaledVector(t2, 0.02), b).sub(p0); a.cross(b).normalize().toArray(nrm, i * 3); pos.setXYZ(i, p0.x, p0.y, p0.z);
    let best = -1; for (const p of path) { const k = p.dot(v); if (k > best) best = k; } const pd = Math.acos(Math.min(1, best)) * R; c.copy(cs).lerp(cp, Math.max(0, 1 - pd / 1.1) * 0.75 + Math.max(0, 1 - (offTrack(v) * R) / 0.9) * 0.5).toArray(col, i * 3);
  }
  g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); warm(g, null);
  const ground = new THREE.Mesh(g, worldMat(true)); ground.receiveShadow = true; scene.add(ground);
  scene.add(halos(glows));

  // chimney smoke
  const S = smokes.length * 9, sp = new Float32Array(S * 3), sa = new Float32Array(S); smokes.forEach((s, i) => { for (let j = 0; j < 9; j++) { s.toArray(sp, (i * 9 + j) * 3); sa[i * 9 + j] = j / 9 + i * 0.03; } });
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('aO', new THREE.BufferAttribute(sa, 1));
  const smoke = new THREE.Points(sg, new THREE.ShaderMaterial({ uniforms: { uT: U.uT, uPx: U.uPx }, transparent: true, depthWrite: false, vertexShader: 'attribute float aO;uniform float uT,uPx;varying float vA;void main(){float t=fract(uT*.13+aO);vec3 u=normalize(position),s=normalize(cross(u,vec3(.3,.8,.5)));vec3 p=position+u*t*2.6+s*(sin(uT*.7+t*5.+aO*9.)*.25*t+t*t*.7);vA=smoothstep(0.,.12,t)*(1.-t)*.34;vec4 mv=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=(.35+t*1.1)*uPx/-mv.z;}', fragmentShader: 'varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.68,.74,.92,vA*smoothstep(1.,.1,d));}' }));
  smoke.frustumCulled = false; smoke.renderOrder = 2; scene.add(smoke);

  let ta = 0.4, tv = 0.12; const td = new THREE.Vector3(), tf = new THREE.Vector3(), tm = new THREE.Matrix4(), tx = new THREE.Vector3();
  const spin = (dt: number, n: THREE.Vector3) => { // the train waits politely if Santa is on the rails
    let stop = false; for (let i = 0; i < 5; i++) if (railDir(ta + 0.05 + i * 0.05, 0, td).angleTo(n) * R < 1.3) stop = true;
    tv += ((stop ? 0 : 0.13) - tv) * (1 - Math.exp(-(stop ? 9 : 1.5) * dt)); ta += tv * dt;
    train.forEach((o, i) => { const a = ta - (i ? 0.03 + i * 0.098 : 0) / co; railDir(a, 0, td); railDir(a + 0.02, 0, tf); flatTo(tf.sub(td), td); tx.crossVectors(tf, td); o.matrixAutoUpdate = false; o.matrix.copy(tm.makeBasis(tf, td, tx)).setPosition(td.x * (R + 0.12), td.y * (R + 0.12), td.z * (R + 0.12)); o.matrixWorldNeedsUpdate = true; });
  };
  // gaps too narrow for Santa are closed, so he can never wedge himself between two things
  colliders.push(...solids); const own = (c: Collider) => (c as { id?: number }).id; const n0 = colliders.length; for (let i = 0; i < n0; i++) for (let j = i + 1; j < n0; j++) { const A = colliders[i], B = colliders[j]; if (own(A) && own(A) === own(B)) continue; const g = (A.d.angleTo(B.d) - A.a - B.a) * R; if (g > 0.95 || g < -0.3) continue; const f = A.a * R + Math.max(0, g) / 2, t = f / (A.d.angleTo(B.d) * R); colliders.push({ d: A.d.clone().lerp(B.d, Math.min(0.9, t)).normalize(), a: Math.max(0.15, Math.min(A.a, B.a) * R * 0.8) / R }); }
  spin(0.01, N);
  const gifts = [on(Z[0], 0.4, 2.7), on(Z[1], -0.2, 2.7), on(Z[2], 0, 0.3), on(Z[3], -0.9, 2), on(Z[4], 0, 3.3)];
  return { colliders, tall, gifts, spin, bed: { d: on(Z[3], -2.4, 1.6), f: Z[3].Z.clone().applyAxisAngle(Z[3].c, 0.7) }, Z, trainOn: () => tv > 0.05, stats: { trees: trees.length, lamps: lamps.length, halos: glows.length, clear: track.r * R } };
}
export const START = dir(-13, 16);
