import * as THREE from 'three';
import { createAudio } from './audio';
import { bake } from './bake';
import { card, decode, GREET, lines, WISH, type Card } from './card';
import { createMaker } from './maker';
import { createDeer } from './deer';
import { createSparks, nameWords, plate, sign, skyWords } from './fx';
import { createHeading, type Line } from './heading';
import { createInput } from './input';
import { C, height, offTrack, R } from './planet';
import { present } from './props';
import { createSanta } from './santa';
import { U } from './shade';
import { createSmoke } from './smoke';
import { onTap } from './tap';
import { createSky } from './sky';
import { createWorld, START } from './world';

const $ = (id: string) => document.getElementById(id)!, canvas = $('c') as HTMLCanvasElement;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let renderer: THREE.WebGLRenderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { $('err').style.display = 'grid'; $('title').classList.add('off'); throw e; }
let pr = Math.min(2, devicePixelRatio || 1);
renderer.setPixelRatio(pr); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;

const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1, 0.3, 700);
scene.add(new THREE.HemisphereLight(0x6f8ff5, 0x2c3870, 0.95));
const moon = new THREE.DirectionalLight(0xc4d6ff, 1.75); moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024);
Object.assign(moon.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 34 }); moon.shadow.normalBias = 0.05; moon.shadow.radius = 3; scene.add(moon, moon.target);
const world = createWorld(scene), { colliders, gifts } = world, santa = createSanta(), deer = createDeer(1.05), sky = createSky(scene, cam, calm), sparks = createSparks(scene), smoke = createSmoke(cam, calm), heading = createHeading(cam, calm), audio = createAudio();
scene.add(santa.root, deer.root);

// gifts, each with a soft beam of light
const beamMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uT: U.uT, uFar: U.uFar, uK: { value: 1 } }, vertexShader: 'varying vec2 v;varying float f;void main(){v=uv;vec4 p=modelViewMatrix*vec4(position,1.);f=abs(dot(normalize(normalMatrix*normal),normalize(p.xyz)));gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec2 v;varying float f;uniform float uT,uK,uFar;void main(){float a=pow(1.-v.y,1.35)*f*f*(.42+.07*sin(uT*2.2+v.y*9.));gl_FragColor=vec4(vec3(1.,.74,.32)*a*uK*(1.+uFar),1.);}' });
const beamGeo = new THREE.CylinderGeometry(1.25, 0.5, 24, 20, 1, true).translate(0, 12, 0), giftMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, emissive: 0xffffff, emissiveIntensity: 0 });
giftMat.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance=diffuseColor.rgb*.38;'); };
const cols = [[0xd3222d, 0xffe2a0], [0x2f8a5b, 0xffe2a0], [0x3a78d8, 0xffffff], [0xf0b93c, 0xc9222c], [0xd3222d, 0xffffff]], UP = new THREE.Vector3(0, 1, 0);
const items = gifts.map((d, i) => { const g = new THREE.Group(), m = new THREE.Mesh(bake(present(cols[i][0], cols[i][1], 0.78, 0.62).parts), giftMat), b = new THREE.Mesh(beamGeo, beamMat); m.castShadow = true; b.renderOrder = 5; g.add(m, b); g.position.copy(d).multiplyScalar(R + height(d)); g.quaternion.setFromUnitVectors(UP, d); scene.add(g); return { d, g, m, b, got: false, pop: 0, shake: 0 }; });
// footprints
const FP = 150, foot = new THREE.InstancedMesh(new THREE.CircleGeometry(0.15, 10).scale(0.8, 1.35, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x4f66a8, transparent: true, opacity: 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), FP);
foot.frustumCulled = false; foot.renderOrder = 1; scene.add(foot); let fi = 0; const hide = new THREE.Matrix4().makeScale(0, 0, 0); const clearFeet = () => { for (let i = 0; i < FP; i++) foot.setMatrixAt(i, hide); foot.instanceMatrix.needsUpdate = true; }; clearFeet();

// All directions are carried along the ground as he walks (no poles, no flips).
const MAX = 4.65, n = START.clone(), north = C.pole;
const flat = (v: THREE.Vector3) => v.addScaledVector(n, -v.dot(n)).normalize();
const camF = flat(north.clone()), face = camF.clone().negate(), side = new THREE.Vector3().crossVectors(camF, n), vel = new THREE.Vector3();
const inp = { x: 0, y: 0, zoom: 0 }, input = createInput(canvas);
const V = () => new THREE.Vector3(), q = new THREE.Quaternion(), ax = V(), t1 = V(), t2 = V(), old = V(), pos = V(), look = V(), sN = n.clone(), sF = camF.clone(), scr = V(), m = new THREE.Matrix4();
let mode: 'title' | 'play' | 'end' = 'title', dist = 8, high = 4.6, far = 70, endFar = 70, endShift = 13, titleShift = 0, titleX = 0, panX = 0, titleFar = 1, panF = 1, first = true, sm = 0, z = 1, turnS = 0, ground = 0, T = 0, tE = 0, tP = 99, pan = 0, wave = 0, hop = 0, lastFoot = -1, count = 0, flash = 0;
const angle = (a: THREE.Vector3, b: THREE.Vector3) => Math.atan2(ax.crossVectors(a, b).dot(n), a.dot(b));
const sat = (x: number) => Math.max(0, Math.min(1, x)), ease = (x: number) => { x = sat(x); return x * x * (3 - 2 * x); };
// reindeer
const dN = world.bed.d.clone(), dF = world.bed.f.clone(); let awake = false, dS = 0; const trail: THREE.Vector3[] = [], hv2 = V(), dR = V(); let deerFirst = true;

function pick(i: number) {
  const it = items[i]; it.got = true; it.pop = 0.001; count++; U.uLit.value[i] = Math.max(U.uLit.value[i], 0.43); sparks.uG.value.copy(n).multiplyScalar(-7);
  t1.copy(it.d).multiplyScalar(R + height(it.d) + 0.6); for (let k = 0; k < 70; k++) { t2.randomDirection().addScaledVector(it.d, 0.9).multiplyScalar(2 + Math.random() * 5); sparks.add(t1, t2, [0xffc850, 0xff5a4a, 0x7fe0a0, 0xffffff][k % 4], T, 0.7 + Math.random() * 0.9, 0.16 + Math.random() * 0.16, k % 5 ? 0 : 5); }
  hop = 0.001; audio.pop(i); audio.set(count, false); hud(); { const l = lines(card.to)[count - 1]; $('msg').textContent = l; smoke.say(l, count === 5); }
  if (count === 4) { items[4].b.visible = true; setTimeout(() => audio.ready(), 900); }
  if (count === 5) { mode = 'end'; tE = 0; lastShow = -1; $('zoom').classList.add('off'); input.enable(false); }
}
const hud = () => [...$('hud').children].forEach((e, i) => e.classList.toggle('got', i < count));

// ---- ending: crackers ----
const B = { r: V(), u: V(), f: V() }; // camera right, up, forward
const at = (x: number, y: number, o = V()) => { const h = Math.tan((cam.fov * Math.PI) / 360) * endFar; return o.copy(cam.position).addScaledVector(B.f, endFar).addScaledVector(B.r, x * h * cam.aspect).addScaledVector(B.u, y * h); };
const PAL = [[0xffc24a, 0xffe6a8], [0xff3b32, 0xffc24a], [0x3fe07a, 0xeafff0], [0xffffff, 0xffd06a], [0xff4a3a, 0xffffff]];
function rocket(x: number, y: number, kind: number, size = 1) {
  const e = at(x, y), s = e.clone().addScaledVector(B.f, -e.dot(B.f)).normalize().multiplyScalar(R * 0.97), d = V().subVectors(e, s), up = 0.95, u = slow ? 0.45 : 1; audio.whistle(up);
  for (let i = 0; i < 16; i++) { const k = i / 16, p = V().copy(s).addScaledVector(d, 1 - (1 - k) ** 1.7); sparks.add(p, t2.randomDirection().multiplyScalar(0.7), 0xffc46a, T + k * up, 0.65, 0.95 * unit * (0.6 + 0.4 * k), 3, 1.4); }
  const [a, b] = PAL[Math.floor(Math.random() * PAL.length)], t0 = T + up, v = (kind === 4 ? 11.5 : 21) * size * unit;
  if (kind === 4) { const N = Math.round(26 * u); for (let i = 0; i < N; i++) { t1.randomDirection().multiplyScalar(v * (0.6 + Math.random() * 0.5)).addScaledVector(B.u, v * 0.25); for (let k = 0; k < 5; k++) sparks.add(e, t1, k ? 0xffa53a : 0xffe2a0, t0 + k * 0.075, 2.7 - k * 0.1, (1.35 - k * 0.2) * unit, 4, 1.7 - k * 0.26); } }
  else { const N = Math.round((kind === 1 ? 84 : 62) * u), tr = kind === 1 ? 1 : 3; for (let i = 0; i < N; i++) { const y1 = 1 - (2 * (i + 0.5)) / N, r1 = Math.sqrt(1 - y1 * y1), f1 = i * 2.39996, inner = i % 4 === 0, w = Math.random() * 0.03; t1.set(Math.cos(f1) * r1, y1, Math.sin(f1) * r1).multiplyScalar(v * (inner ? 0.55 : 0.93 + Math.random() * 0.12)); for (let k = 0; k < tr; k++) sparks.add(e, t1, k ? a : inner ? b : a, t0 + w + k * 0.07, (kind === 1 ? 2.1 : 1.8) + Math.random() * 0.4, (kind === 1 ? 1.35 : 1.5 - k * 0.38) * unit, kind, 1.7 - k * 0.5); } }
  if (size > 0.7) sparks.add(e, t1.set(0, 0, 0), a, t0, 0.55, 15 * size * unit, 5, 0.42); // glow at the heart of the burst
  booms.push({ t: t0, c: a, k: size, cr: kind === 1 });
}
const booms: { t: number; c: number; k: number; cr: boolean }[] = []; let slow = false, unit = 1, nextR = 0, lastBurst = 0, nR = 0, gathered = false, nextAnar = 0;
const flashC = new THREE.Color();
let words: ReturnType<typeof skyWords>, wordP: ReturnType<typeof sign> | null = null, nameP: ReturnType<typeof plate> | null = null, lastShow = -1;
function layout() {
  const tall = cam.aspect < 1; words = skyWords(GREET, tall); const nm = nameWords(card.to);
  for (const p of [wordP, nameP]) p?.drop();
  wordP = sign(cam, words, 20); nameP = plate(cam, nm, 21, calm, 0.45, 0.9); const h = 2 * 10 * Math.tan((cam.fov * Math.PI) / 360), w = h * cam.aspect, W = tall ? Math.min(w * 0.96, h * 0.62) : Math.min(w * 0.62, h * 1.35), H = W * words.ratio, top = h * (tall ? 0.45 : 0.485) + W * 0.07, short = !tall && innerHeight < 520, W2 = tall ? W * 0.82 : W * (short ? 0.46 : 0.62);
  wordP.scale.set(W, H, 1); wordP.position.set(0, top - H / 2, -10); nameP.scale.set(W2, W2 * nm.ratio, 1); nameP.position.set(0, top - H - W2 * nm.ratio * 0.36, -10);
  wordP.visible = nameP.visible = false;
}
function ending(dt: number) {
  tE += dt; const run = (a: number, b: number) => ease((tE - a) / (b - a));
  U.uRise.value = run(0.5, 3) * 1.1; U.uLit.value[4] = 0.05 + run(0.5, 3) * 0.95; U.uAur.value = run(2.6, 6.4); U.uStar.value = 1 + run(2.6, 6) * 0.5; if (tE > 3.4) { $('hud').classList.add('off'); } if (tE > 0.6 && tE - dt <= 0.6) audio.set(5, true);
  B.f.set(0, 0, -1).applyQuaternion(cam.quaternion); B.u.set(0, 1, 0).applyQuaternion(cam.quaternion); B.r.set(1, 0, 0).applyQuaternion(cam.quaternion); if (tE > 3.5) sparks.uG.value.copy(B.u).multiplyScalar(-4.2 * unit);
  const tall = cam.aspect < 1, sx = tall ? 0.66 : 0.74;
  if (tE > 4.2 && tE > nextR) {
    const show = tE < 11.4, late = tE > 11.4; // one rocket, then more and more, a big finish, then a few quiet ones to the sides
    if (show) { const grand = tE > 9.3, x = nR === 0 ? 0.05 : ((nR * 0.618) % 1) * 2 * sx - sx, y = nR === 0 ? 0.5 : 0.16 + ((nR * 0.37 + 0.2) % 1) * 0.62; rocket(x, y, nR === 0 ? 4 : [0, 1, 4, 0, 1][nR % 5], grand ? 1.12 : 0.9 + (nR % 3) * 0.08); nR++; nextR = tE + (calm ? 2 : grand ? 0.42 : Math.max(0.55, 1.35 - nR * 0.12)); }
    else if (late && tE > 14) { const s = nR++ % 2 ? 1 : -1; rocket(s * (tall ? 0.8 : 0.86), tall ? 0.02 : -0.1 + (nR % 3) * 0.1, [0, 4, 1][nR % 3], tall ? 0.42 : 0.6); nextR = tE + (calm ? 5 : 2.6); }
  }
  if (tE > 5 && tE > nextAnar && (tE < 13 || nR % 2)) { nextAnar = tE + (calm ? 0.2 : 0.07); for (const [i, a] of [-1.1, 1.1, 2.6].entries()) { t1.copy(n).applyAxisAngle(t2.copy(camF), a * 0.42).applyAxisAngle(ax.crossVectors(n, camF).normalize(), i === 2 ? -0.5 : 0.12).normalize(); const p = V().copy(t1).multiplyScalar(R + height(t1) + 0.1); if (!slow || i < 2) { t2.randomDirection().multiplyScalar(2.6).addScaledVector(t1, 11 + Math.random() * 6); sparks.add(p, t2, Math.random() < 0.3 ? 0xfff0c0 : 0xffb03a, T, 0.9 + Math.random() * 0.6, 0.85 * unit, 0, 1.4); } } }
  for (let i = booms.length - 1; i >= 0; i--) if (T >= booms[i].t) { const b = booms.splice(i, 1)[0]; flashC.setHex(b.c); flash = Math.min(1, b.k * 0.9); audio.boom(b.k, b.cr); lastBurst = T; }
  if (!gathered && tE > 11) { gathered = true; const L = words.target, k = calm ? 200 : 620, sc = wordP!.scale, h = 2 * 10 * Math.tan((cam.fov * Math.PI) / 360), w = h * cam.aspect; for (let i = 0; i < k; i++) { const [a, b] = L[Math.floor((i / k) * L.length)], nx = ((a * sc.x) / w) * 2, ny = ((wordP!.position.y + b * sc.y) / h) * 2, e = at(nx, ny), s = at((Math.random() * 2 - 1) * 0.95, Math.random() * 0.9); sparks.add(s, e, [0xff4a3e, 0xffd27a, 0xffffff][i % 3], T + Math.random() * 0.5, 2.2, 1.1 * unit, 2, 1.3); } }
  const away = maker.isOpen(); wordP!.show(away ? 0 : sat((tE - 12) / 1)); nameP!.show(card.to && !away ? sat((tE - 12.9) / 2.2) : 0);
  const show = tE > 15.6 ? 2 : tE > 14.4 ? 1 : 0; if (show !== lastShow) { lastShow = show; $('end').classList.toggle('off', !show); $('acts').classList.toggle('off', show < 2); if (show === 2) $('own').focus({ preventScroll: true }); }
}
function reset() {
  mode = 'play'; count = 0; tE = nextR = nR = nextAnar = 0; tP = 0; gathered = false; booms.length = 0; sparks.clear(); U.uLit.value = [0.42, 0.42, 0.42, 0.42, 0, 1, 0]; U.uRise.value = U.uAur.value = 0; U.uStar.value = 1; flash = 0; for (const o of [wordP, nameP]) o!.visible = false;
  items.forEach((it, i) => { it.got = false; it.pop = it.shake = 0; it.g.visible = it.m.visible = true; it.m.scale.setScalar(1); it.b.visible = i < 4; }); n.copy(START); flat(camF.copy(north)); face.copy(camF).negate(); side.crossVectors(camF, n); vel.set(0, 0, 0); dN.copy(world.bed.d); dF.copy(world.bed.f); awake = false; trail.length = 0; clearFeet(); audio.set(0); hud(); lastShow = -1;
  $('end').classList.add('off'); smoke.clear(); $('zoom').classList.remove('off'); $('hud').classList.remove('off'); input.enable(true); input.zoom(0); sN.copy(n); sF.copy(camF);
}

function step(dt: number) {
  T += dt; tP += dt; U.uT.value = T; const play = mode === 'play'; const ix = play ? inp.x : 0, iy = play ? inp.y : 0, want = Math.hypot(ix, iy);
  if (mode === 'title') { camF.applyAxisAngle(n, dt * (calm ? 0.02 : 0.11)); face.copy(camF).negate(); }
  else if (tP < 3) { t1.copy(north); camF.applyAxisAngle(n, angle(camF, flat(t1)) * (1 - Math.exp(-2.2 * dt)) * (want > 0.05 ? 0.2 : 1)); }
  t1.crossVectors(camF, n); t2.copy(camF).multiplyScalar(iy * MAX).addScaledVector(t1, ix * MAX);
  vel.lerp(t2, 1 - Math.exp(-(want > 0.01 ? 7.5 : 10) * dt)); if (want < 0.01 && vel.lengthSq() < 0.004) vel.set(0, 0, 0);
  // he only moves where he faces, so feet stay true
  let turn = 0, speed = vel.length();
  if (mode === 'end' && tE < 5) { t1.copy(C.village).negate(); camF.applyAxisAngle(n, angle(camF, flat(t1)) * (1 - Math.exp(-2 * dt))); } // village turns to face us
  if (mode === 'end' && speed < 0.1) { t1.copy(camF).negate(); const a = angle(face, t1); turnS += (Math.max(-5, Math.min(5, a * 5)) - turnS) * (1 - Math.exp(-14 * dt)); face.applyAxisAngle(n, turnS * dt); turn = turnS; }
  else if (speed > 0.03) { const a = angle(face, t1.copy(vel).normalize()); turnS += (Math.max(-9, Math.min(9, a * 10)) - turnS) * (1 - Math.exp(-22 * dt)); turn = turnS; face.applyAxisAngle(n, turn * dt); speed *= Math.max(0, Math.cos(a)) ** 0.5; } else turnS = 0;
  if (want > 0.01) camF.applyAxisAngle(n, Math.sin(angle(camF, face)) * 0.85 * (speed / MAX) * dt);
  old.copy(n);
  if (speed) { n.applyAxisAngle(ax.crossVectors(n, face).normalize(), (speed * dt) / R); push(n, 0.42); }
  n.normalize(); q.setFromUnitVectors(old, n); for (const v of [camF, face, side, vel]) { const l = v.length(); v.applyQuaternion(q); v.addScaledVector(n, -v.dot(n)); if (l) v.setLength(l); }
  const moved = (old.angleTo(n) * R) / dt; sm = moved < 0.02 ? 0 : moved;
  pos.copy(n).multiplyScalar(R + height(n)); santa.root.position.copy(pos); t1.crossVectors(n, face); santa.root.quaternion.setFromRotationMatrix(m.makeBasis(t1, n, face));
  // zoomed out he grows a little, so he is easy to spot
  const zt = mode === 'title' ? 1 : mode === 'end' ? (tE > 1.1 ? 1 : z) : inp.zoom, rate = tP < 3 || mode === 'end' ? 1.9 : 5; z += (zt - z) * (first ? 1 : 1 - Math.exp(-rate * dt)); const e = z * z * (3 - 2 * z), size = 1 + 0.53 * e;
  if (hop > 0) { hop += dt / 0.55; if (hop >= 1) hop = 0; } wave += ((mode === 'end' && tE > 3 ? 1 : mode === 'title' ? 1 : 0) - wave) * (1 - Math.exp(-4 * dt));
  santa.root.scale.setScalar(size); santa.update(dt, sm / size, turn, MAX / size, wave < 0.01 ? 0 : wave, hop ? Math.sin(hop * Math.PI) * 0.75 : 0);
  // footprints and snow crunch
  const st = sm > 0.3 ? santa.stance() : -1; if (st >= 0 && st !== lastFoot) { if (play) audio.step(); if (n.angleTo(C.pond) * R > 3.1 && z < 0.5) { santa.feet[st].updateWorldMatrix(true, false); t1.setFromMatrixPosition(santa.feet[st].matrixWorld).normalize(); t2.crossVectors(t1, face).normalize(); m.makeBasis(t2, t1, V().crossVectors(t2, t1)).setPosition(t1.clone().multiplyScalar(R + height(t1) + 0.012)); foot.setMatrixAt(fi, m); fi = (fi + 1) % FP; foot.instanceMatrix.needsUpdate = true; } } if (st >= 0) lastFoot = st; else if (!sm) lastFoot = -1;
  // gifts
  items.forEach((it, i) => {
    it.b.visible = mode !== 'title' && (i < 4 || count >= 4);
    const d = it.d.angleTo(n) * R; if (it.got) { if (it.pop) { it.pop += dt / 0.4; const u = sat(it.pop); it.m.scale.setScalar(u < 0.35 ? 1 + u * 1.2 : Math.max(0.001, 1.42 * (1 - (u - 0.35) / 0.65))); it.b.scale.set(1 + u * 2, 1, 1 + u * 2); if (it.pop >= 1) { it.pop = 0; it.g.visible = false; it.b.scale.setScalar(1); } } return; }
    const locked = i === 4 && count < 4; it.shake = Math.max(0, it.shake - dt * 1.7); it.m.position.y = locked ? 0 : 0.22 + Math.sin(T * 2 + i) * 0.1; it.m.rotation.set(0, locked ? 0.4 : T * 0.8 + i, Math.sin(T * 38) * 0.13 * it.shake); it.m.scale.setScalar(1 + 0.4 * e);
    if (play && d < 1.25) { if (!locked) pick(i); else if (it.shake === 0) { it.shake = 1; audio.nope(); for (const o of items) if (!o.got && o !== it) o.shake = 1; } }
  });
  for (let i = 0; i < 4; i++) if (items[i].got) U.uLit.value[i] += (1 - U.uLit.value[i]) * (1 - Math.exp(-1.6 * dt));
  // reindeer
  const dd = dN.angleTo(n) * R; if (!awake && play && dd < 2.7) { awake = true; trail.push(n.clone()); }
  if (awake) { const lt = trail[trail.length - 1]; if (!lt || lt.angleTo(n) * R > 0.3) trail.push(n.clone()); let len = trail.length ? dN.angleTo(trail[0]) * R + (trail.length - 1) * 0.3 : 0; const go = deer.up() > 0.85 && len > 2.3 && dd > 1.9 ? Math.min(6, (len - 1.7) * 1.7) : 0; dS += (go - dS) * (1 - Math.exp(-6 * dt)); if (dS < 0.05) dS = 0;
    if (dS && trail.length) { t1.copy(trail[0]).addScaledVector(dN, -trail[0].dot(dN)).normalize(); dF.addScaledVector(dN, -dF.dot(dN)).normalize().lerp(t1, 1 - Math.exp(-8 * dt)).normalize(); dN.applyAxisAngle(ax.crossVectors(dN, t1).normalize(), Math.min((dS * dt) / R, dN.angleTo(trail[0]))); while (trail.length > 1 && dN.angleTo(trail[0]) * R < 0.2) trail.shift(); } }
  dF.addScaledVector(dN, -dF.dot(dN)).normalize();
  // he trots a little to the side, so he never hides Santa
  t1.crossVectors(dF, dN); hv2.copy(dN).applyAxisAngle(ax.crossVectors(dN, t1).normalize(), (1.25 * (awake ? deer.up() : 0)) / R); push(hv2, 0.3); { const g = hv2.angleTo(n) * R, lim = 1.15; if (awake && g < lim) { t1.copy(hv2).addScaledVector(n, -hv2.dot(n)).normalize(); hv2.applyAxisAngle(ax.crossVectors(n, t1).normalize(), (lim - g) / R); } } if (deerFirst || !awake) dR.copy(hv2); else dR.lerp(hv2, 1 - Math.exp(-9 * dt)).normalize(); deerFirst = false; const dF2 = t2.copy(dF).addScaledVector(dR, -dF.dot(dR)).normalize();
  deer.root.position.copy(dR).multiplyScalar(R + height(dR)); deer.root.scale.setScalar(1.05 * (1 + 0.35 * e)); t1.crossVectors(dR, dF2); deer.root.quaternion.setFromRotationMatrix(m.makeBasis(t1, dR, dF2)); deer.update(dt, dS, awake);
  if (awake && dd < 1.5 && !dS) { t1.copy(dN).addScaledVector(n, -dN.dot(n)).normalize(); dN.applyAxisAngle(ax.crossVectors(n, t1).normalize(), ((1.5 - dd) * 3 * dt) / R); }
  world.spin(dt, n);

  // camera sits on an arc: close behind Santa at one end, whole planet in view at the other
  const k = first ? 1 : 1 - Math.exp(-7 * dt); first = false; sN.lerp(n, k).normalize(); sF.lerp(camF, k); sF.addScaledVector(sN, -sF.dot(sN)).normalize(); ground += (height(n) - ground) * k;
  const eEnd = mode === 'end' ? ease((tE - 1.1) / 2.4) : 0, fr = far * panF + (endFar - far) * eEnd, r0 = Math.hypot(R + high, dist), a0 = Math.atan2(dist, R + high), rad = r0 * (fr / r0) ** e, tilt = a0 + (0.78 + 0.27 * eEnd - a0) * e;
  cam.position.copy(sN).multiplyScalar(Math.cos(tilt) * rad + ground * (1 - e)).addScaledVector(sF, -Math.sin(tilt) * rad); look.copy(sN).multiplyScalar(R + ground + 1.35).addScaledVector(sF, 1.1).multiplyScalar(1 - e);
  panF += ((mode === 'title' ? titleFar : 1) - panF) * (T < 0.1 ? 1 : 1 - Math.exp(-2.2 * dt)); pan += ((mode === 'title' ? titleShift : 0) - pan) * (T < 0.1 ? 1 : 1 - Math.exp(-2.2 * dt)); const sh = pan * e + endShift * eEnd; if (Math.abs(sh) > 0.01) { t1.copy(cam.position).normalize(); scr.copy(sN).addScaledVector(t1, -sN.dot(t1)).normalize(); cam.position.addScaledVector(scr, sh); look.addScaledVector(scr, sh); }
  panX += ((mode === 'title' ? titleX : 0) - panX) * (T < 0.1 ? 1 : 1 - Math.exp(-2.2 * dt)); if (panX * e > 0.01) { t1.copy(cam.position).sub(look).normalize(); scr.copy(sN).addScaledVector(t1, -sN.dot(t1)).normalize(); scr.cross(t1); cam.position.addScaledVector(scr, -panX * e); look.addScaledVector(scr, -panX * e); }
  // things stay whole, so when one would hide him the camera climbs over it; it looks a little ahead of his walk and comes down slowly
  { let want = 0; if (play) { from.copy(sN).multiplyScalar(R + ground + 1.1); t1.subVectors(cam.position, from); want = clearLift(sN, t1, sN); ahead.copy(sN).addScaledVector(face, (speed * 0.4) / R).normalize(); want = Math.max(want, clearLift(ahead, t1, sN)); }
    if (want >= lift - 0.04) liftHold = 0.35; else liftHold -= dt; if (want > lift || liftHold < 0) lift += (want - lift) * (1 - Math.exp(-(want > lift ? 7 : 1.8) * dt));
    if (lift > 0.002 && mode !== 'title') { from.copy(sN).multiplyScalar(R + ground + 1.1); arm.subVectors(cam.position, from); arm.applyAxisAngle(lean.crossVectors(arm, sN).normalize(), lift); cam.position.addVectors(from, arm); } }
  cam.up.copy(sN); cam.lookAt(look); cam.updateMatrixWorld();
  moon.target.position.copy(pos).multiplyScalar(1 - e); moon.position.copy(moon.target.position).addScaledVector(n, 14 + 22 * e).addScaledVector(side, 8 * (1 - e)).addScaledVector(t1.crossVectors(sF, sN), 13 * e).addScaledVector(sF, -30 * e); moon.shadow.intensity = 1 - 0.5 * e; moon.intensity = 1.75 - 0.5 * e; U.uFar.value = e;
  const ext = 9 + 11 * e, sc = moon.shadow.camera; if (Math.abs(sc.right - ext) > 0.01) { sc.right = sc.top = ext; sc.left = sc.bottom = -ext; sc.far = 34 + 45 * e; sc.updateProjectionMatrix(); }
  U.uSanta.value.copy(pos).addScaledVector(n, size); U.uHalo.value = 0.42 + 0.9 * e; flash *= Math.exp(-3.2 * dt); U.uFlash.value.copy(flashC).multiplyScalar(flash);
  sky.update(dt, sN, e, t1.copy(pos).multiplyScalar(1 - e * 0.6).lerp(cam.position, 0.35 * (1 - e)));
  if (mode === 'end') ending(dt);
  smoke.update(dt); heading.update(dt); guide();
}
// The gift finder. Close up, one gold gift at the screen edge points to the nearest one you can't see.
// Zoomed out, every gift left gets a marker: right above it, or at the planet's rim if it is round the back. The nearest is biggest.
const pin0 = $('hint'), pins = items.map((_, i) => { const e = i ? (pin0.cloneNode(true) as HTMLElement) : pin0; e.id = 'hint' + i; e.className = 'hint'; if (i) $('zoom').before(e); return { e, on: false }; }), hv = V();
function guide() {
  const w = innerWidth, h = innerHeight, wide = z > 0.35; let near_ = -1, bd = 9; if (mode === 'play' && tP > 2.5) items.forEach((it, i) => { const d = it.d.angleTo(n); if (!it.got && (i < 4 || count === 4) && d < bd) { bd = d; near_ = i; } });
  items.forEach((it, i) => {
    let x = 0, y = 0, a = 0, on = near_ >= 0 && !it.got && (i < 4 || count === 4) && (wide || i === near_);
    if (on && wide) {
      t2.copy(it.d).multiplyScalar(R + 1); const front = t1.copy(cam.position).sub(t2).normalize().dot(it.d) > 0.04; hv.copy(t2).project(cam); x = (hv.x * 0.5 + 0.5) * w; y = (0.5 - hv.y * 0.5) * h;
      if (front) { y -= 46 + Math.sin(T * 4) * 4; a = Math.PI; }
      else { hv.set(0, 0, 0).project(cam); const cx = (hv.x * 0.5 + 0.5) * w, cy = (0.5 - hv.y * 0.5) * h, dx = x - cx, dy = y - cy, l = Math.hypot(dx, dy) || 1, rim = ((h / 2) * Math.tan(Math.asin(Math.min(0.99, (R + 1.5) / cam.position.length())))) / Math.tan((cam.fov * Math.PI) / 360) + 24 + Math.sin(T * 4) * 3; x = cx + (dx / l) * rim; y = cy + (dy / l) * rim; a = Math.atan2(dx, -dy); }
      x = Math.max(34, Math.min(w - 34, x)); y = Math.max(84, Math.min(h - 40, y));
    } else if (on) {
      hv.copy(it.g.position).addScaledVector(it.d, 1).project(cam); if (bd * R < 9 && hv.z < 1 && Math.abs(hv.x) < 0.9 && Math.abs(hv.y) < 0.9) on = false;
      else { t1.crossVectors(camF, n); hv.copy(it.d).addScaledVector(n, -it.d.dot(n)).normalize(); const dx = hv.dot(t1), dy = hv.dot(camF), k = Math.min((w / 2 - 34) / Math.max(0.001, Math.abs(dx)), (h * 0.27) / Math.max(0.001, Math.abs(dy))); x = w / 2 + dx * k; y = h * 0.52 - dy * k; a = Math.atan2(dx, dy); }
    }
    const p = pins[i]; if (on) { p.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${wide && i !== near_ ? 0.74 : 1})`; (p.e.firstElementChild as SVGElement).style.transform = `rotate(${a.toFixed(2)}rad)`; }
    if (on !== p.on) { p.on = on; p.e.style.opacity = on ? '1' : '0'; }
  });
}
// Is Santa hidden from a camera sitting along `v`? Walks up the line from his chest and checks it against everything tall.
const chest = V(), arm = V(), sp = V(), lean = V(), close: { o: (typeof world.tall)[number]; pad: number }[] = [];
function clearLift(at: THREE.Vector3, v: THREE.Vector3, up: THREE.Vector3) {
  chest.copy(at).multiplyScalar(R + height(at) + 1.1); close.length = 0;
  for (const o of world.tall) if (o.foot.distanceToSquared(chest) < 150) { sp.subVectors(chest, o.foot); const h = sp.dot(o.up), k = Math.sqrt(Math.max(0, sp.lengthSq() - h * h)), rad = o.cone ? o.r * (1 - h / o.h) : o.r; close.push({ o, pad: Math.min(o.cone ? 0.6 : 0.4, k - rad - 0.04) }); }
  if (!close.length) return 0; const L = Math.min(11, v.length()), el = Math.PI / 2 - v.angleTo(up), top = 1.4 - el; lean.crossVectors(v, up).normalize();
  for (let a = 0; a < top; a += 0.07) {
    arm.copy(v).normalize().applyAxisAngle(lean, a); let ok = true;
    for (let t = 0.25; t <= L && ok; t += 0.25) { sp.copy(chest).addScaledVector(arm, t); for (const { o, pad } of close) { t2.subVectors(sp, o.foot); const h = t2.dot(o.up); if (h > o.h + 0.15) continue; if (Math.sqrt(Math.max(0, t2.lengthSq() - h * h)) < (o.cone ? o.r * Math.max(0.06, 1 - h / o.h) : o.r) + pad) { ok = false; break; } } }
    if (ok) return a;
  }
  return Math.max(0, top);
}
let lift = 0, liftHold = 0; const ahead = V(), from = V();
function push(p: THREE.Vector3, r: number) { for (const c of colliders) { const min = c.a + r / R; if (p.dot(c.d) > Math.cos(min)) { const d = p.angleTo(c.d); if (d < min) p.applyAxisAngle(ax.crossVectors(c.d, p).normalize(), min - d); } } }
function resize() {
  const w = innerWidth, h = innerHeight, tall = h > w; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = tall ? 54 : 42; dist = tall ? 8.2 : 8.6; high = tall ? 5 : 4.2; cam.updateProjectionMatrix();
  const half = Math.tan((cam.fov * Math.PI) / 360), fit = (x: number, y: number) => Math.max((R + x) / Math.sin(Math.atan(half * cam.aspect)), (R + y) / Math.sin(Math.atan(half)));
  far = fit(3.4, 7.5); endFar = tall ? fit(2.6, 17) : fit(3, 19); endShift = endFar * half * (tall ? (cam.aspect > 0.5 ? 0.45 : 0.38) : 0.47); titleFar = tall && cam.aspect > 0.5 ? 1.2 : 1; titleShift = far * titleFar * half * (tall ? (cam.aspect > 0.5 ? 0.24 : 0.12) : 0); titleX = h * 1.2 > w ? 0 : far * half * cam.aspect * 0.44; unit = Math.min(1, (endFar * half * Math.min(1, cam.aspect * 1.4)) / 25); U.uPx.value = (h * pr) / (2 * half); sky.uD.value = pr * Math.max(0.85, Math.min(1.3, h / 800)); layout(); smoke.resize(); heading.resize();
}
addEventListener('resize', resize);
let intro: Line[] = [];
function dress(c: Card | null) { // put a card's words everywhere; plain text only
  if (c) Object.assign(card, c); const sent = !!c; $('tt').textContent = !sent ? 'Send someone Christmas wishes' : card.to ? `${card.to}, you have Christmas wishes` : 'You have Christmas wishes';
  intro = !sent ? [['Send someone', 0.86], ['Christmas wishes', 1.16]] : card.to ? [[card.to, 1], ['you have', 0.72], ['Christmas wishes', 1.12]] : [['You have', 0.86], ['Christmas wishes', 1.16]];
  $('open').textContent = sent ? 'Open it' : 'Just play'; $('open').classList.toggle('quiet', !sent); $('make').classList.toggle('gone', sent); $('git').classList.toggle('gone', sent); // the code link is only on the home page, never on a card
}
$('wish').textContent = WISH; if (matchMedia('(pointer:fine)').matches) $('how-1').textContent = 'Use the arrow keys, or drag with the mouse.';
dress(decode(location.hash));
items[4].b.visible = false; hud(); resize(); input.enable(false); input.zoom(0);
// lights up on the intro and the form; the sound button only shows once there is sound
const quiet = (on: boolean) => { $('lights').classList.toggle('off', !on); $('mute').classList.toggle('off', on); };
const maker = createMaker((c) => { dress(c); resize(); steps(); }, () => { if (mode === 'title') { heading.say(intro); $('title').classList.remove('off'); } else heading.leave(); quiet(mode === 'title'); setTimeout(() => (mode === 'end' ? $('own') : $('make')).focus({ preventScroll: true }), 80); }, () => { heading.say([['Make a card', 1]], true); quiet(true); $('title').classList.add('off'); });
onTap($('make'), () => maker.open()); onTap($('own'), () => maker.open());
addEventListener('hashchange', () => { const c = decode(location.hash); if (c) { maker.shut(); $('how').classList.add('off'); dress(c); resize(); reset(); input.enable(false); mode = 'title'; $('hud').classList.add('off'); $('zoom').classList.add('off'); $('title').classList.remove('off'); quiet(true); heading.say(intro); } });
// everyone sees the steps once before the first walk
const steps = () => { mode = 'title'; $('title').classList.add('off'); $('end').classList.add('off'); $('hud').classList.add('off'); $('zoom').classList.add('off'); input.enable(false); for (const o of [wordP, nameP]) o!.visible = false; quiet(true); heading.say([['How to play', 1]], true); $('how').classList.remove('off'); setTimeout(() => $('go').focus({ preventScroll: true }), 80); };
const begin = () => { $('how').classList.add('off'); heading.leave(); quiet(false); audio.start(); $('title').classList.add('off'); reset(); z = 1; canvas.focus({ preventScroll: true }); };
onTap($('open'), steps); onTap($('go'), begin);
onTap($('again'), () => { audio.start(); reset(); canvas.focus({ preventScroll: true }); });
onTap($('mute'), () => { const on = $('mute').getAttribute('aria-pressed') !== 'true'; $('mute').setAttribute('aria-pressed', String(on)); audio.mute(on); });
document.addEventListener('visibilitychange', () => audio.sleep(document.hidden));

// warm up the ending while the title is showing, so the fifth gift never freezes the game
step(0.016); smoke.warm(true); for (const o of [sky.aur, wordP!, nameP!]) o.visible = true; renderer.compile(scene, cam); renderer.render(scene, cam); smoke.warm(false); heading.say(intro); for (const o of [wordP!, nameP!]) o.visible = false;
// far away, shadows barely move, so they are redrawn less often
let shadowTick = 0, lastZ = -1; renderer.shadowMap.autoUpdate = false;
function draw() { sparks.flush(); if (z < 0.4 || Math.abs(z - lastZ) > 0.0005 || shadowTick++ % 3 === 0) renderer.shadowMap.needsUpdate = true; lastZ = z; renderer.render(scene, cam); }
const showFps = /[?&]fps/.test(location.search);
let last = 0, auto = true, frames = 0, since = 0, low = 0;
function frame(now: number) {
  requestAnimationFrame(frame); if (!auto) return; const raw = (now - last) / 1000; last = now; input.read(inp);
  let left = Math.min(0.1, Math.max(0.001, raw)); const c = Math.ceil(left / 0.017); left /= c; for (let i = 0; i < c; i++) step(left); // small steps keep springs steady
  draw(); if (raw > 0.5) { frames = 0; since = now; return; } frames++;
  if (now - since > 1000) { const fps = (frames * 1000) / (now - since); frames = 0; since = now; if (showFps) $('fps').textContent = `${Math.round(fps)} fps`; low = fps < 45 ? low + 1 : 0;
    if (low >= 2) { low = 0; slow = true; if (pr > 1) { pr = Math.max(1, pr - 0.25); renderer.setPixelRatio(pr); resize(); if (mode === 'end') lastShow = -1; } else if (moon.castShadow) moon.castShadow = false; } }
}
requestAnimationFrame(frame);
void offTrack; void lastBurst;
// test hook: drive the game by hand
(window as any).__tnp = { stop: () => { auto = false; }, inp, step, read: () => input.read(inp), draw, n, face, camF, info: renderer.info, colliders, santa, deer, gifts, cam, scene, world, U, dress, resize, sky, smoke, heading, audio, thumb: () => { const w = skyWords('Christmas Wishes', false), h = 2 * 10 * Math.tan((cam.fov * Math.PI) / 360), o = sign(cam, w, 30); o.show(1); o.scale.set(h * 1.25, h * 1.25 * w.ratio, 1); o.position.set(0, h * 0.32, -10); wordP!.visible = nameP!.visible = false; cam.zoom = 1.4; cam.updateProjectionMatrix(); U.uPx.value *= 1.4; o.scale.multiplyScalar(1 / 1.25); o.position.y = h * 0.245; draw(); }, wordP: () => wordP, nameP: () => nameP, tri: () => { const o: any[] = []; scene.traverse((x: any) => { if (x.isMesh) { const g = x.geometry, k = (g.index ? g.index.count : g.attributes.position.count) / 3; o.push([Math.round(k * (x.count ?? 1)), x.castShadow]); } }); return o.sort((a, b) => b[0] - a[0]).slice(0, 14).join(' | '); }, speed: () => sm, lift: () => lift, tall: world.tall, state: () => ({ mode, count, tE, z, awake }), deerN: dR,
  goto: (d: THREE.Vector3, f: THREE.Vector3) => { n.copy(d).normalize(); flat(camF.copy(f)); face.copy(camF); side.crossVectors(camF, n); vel.set(0, 0, 0); first = true; tP = 9; step(0.016); } };
