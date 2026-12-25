// One fixed pool of sparks for everything: gift pops, crackers, fountains, and the sparks that write the words.
// Movement is worked out on the graphics chip from launch time; nothing is created while playing.
import * as THREE from 'three';
import { U } from './shade';
import { smokeMap, smokeMat } from './smoke';
export const MAX = 2000;
export function createSparks(scene: THREE.Scene) {
  const A = new Float32Array(MAX * 3), B = new Float32Array(MAX * 3), C = new Float32Array(MAX * 3), M = new Float32Array(MAX * 4).fill(-99);
  const g = new THREE.BufferGeometry(), at = (n: string, a: Float32Array, k: number) => { const b = new THREE.BufferAttribute(a, k); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, b); return b; };
  const all = [at('position', A, 3), at('aB', B, 3), at('aC', C, 3), at('aM', M, 4)];
  const uG = { value: new THREE.Vector3(0, -1, 0) };
  const pts = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: U.uT, uPx: U.uPx, uG },
    vertexShader: `attribute vec3 aB,aC;attribute vec4 aM;uniform float uT,uPx;uniform vec3 uG;varying vec3 vC;void main(){float t=uT-aM.x,L=aM.y,u=t/L;int k=int(aM.w);vec3 p=position;float a=0.,s=aM.z;
      if(t>=0.&&u<1.){if(k==2){float e=1.-pow(1.-min(1.,u*1.5),3.);p=mix(position,aB,e);p+=vec3(sin(aM.x*91.+u*5.),cos(aM.x*77.+u*4.),0.)*(1.-e)*1.2;a=smoothstep(0.,.08,u)*smoothstep(1.,.72,u);s*=1.-.35*e;}
      else if(k==3){p+=aB*(1.-pow(1.-u,1.7));a=(1.-u)*(1.-u);}
      else{float d=k==4?1.1:2.1;p+=aB*(1.-exp(-d*t))/d+uG*t*t*.5*(k==4?1.4:k==5?.0:.62);a=1.-u*u*u;if(k==1)a*=step(.45,fract(sin(floor(uT*22.)*12.9+aM.x*999.+position.x)*4375.5))*1.6;if(k==4)a*=.8;s*=1.-.45*u;}}
      vC=aC*a;vec4 mv=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=a<=0.?0.:clamp(s*uPx/-mv.z,1.6,320.);}`,
    fragmentShader: 'varying vec3 vC;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(.36,0.,d)+max(0.,1.-d)*max(0.,1.-d)*.4;gl_FragColor=vec4(vC*a+vec3(1.)*smoothstep(.22,0.,d)*max(vC.r,max(vC.g,vC.b))*.45,1.);}' }));
  pts.frustumCulled = false; pts.renderOrder = 6; scene.add(pts);
  let i = 0, lo = MAX, hi = -1; const c = new THREE.Color();
  /** kinds: 0 spark, 1 crackle, 2 gather to a point, 3 trail dot, 4 slow golden willow, 5 floats */
  const add = (p: THREE.Vector3, b: THREE.Vector3, col: number, t0: number, life: number, size: number, kind: number, gain = 1) => { p.toArray(A, i * 3); b.toArray(B, i * 3); c.setHex(col).multiplyScalar(gain).toArray(C, i * 3); M.set([t0, life, size, kind], i * 4); lo = Math.min(lo, i); hi = Math.max(hi, i); i = (i + 1) % MAX; };
  const flush = () => { if (hi < 0) return; for (const b of all) { b.clearUpdateRanges(); b.addUpdateRange(lo * b.itemSize, (hi - lo + 1) * b.itemSize); b.needsUpdate = true; } lo = MAX; hi = -1; };
  const clear = () => { M.fill(-99); lo = 0; hi = MAX - 1; flush(); };
  return { add, flush, clear, uG, pts };
}
/** "Merry Christmas" in Santa red with a fluffy white edge, drawn once to a flat picture. Returns points for the sparks to fly to. */
export function skyWords(greeting: string, two: boolean) {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = two ? 670 : 350; const x = cv.getContext('2d', { willReadFrequently: true })!;
  const w = greeting.trim().split(/\s+/), k = w.length < 3 ? 1 : [...w.keys()].slice(1).sort((a, b) => Math.max(w.slice(0, a).join(' ').length, w.slice(a).join(' ').length) - Math.max(w.slice(0, b).join(' ').length, w.slice(b).join(' ').length))[0], lines = two && w.length > 1 ? [w.slice(0, k).join(' '), w.slice(k).join(' ')] : [greeting];
  const font = (s: number) => `900 ${s}px "Arial Rounded MT Bold","SF Pro Rounded",ui-rounded,Nunito,"Baloo 2",Roboto,system-ui,sans-serif`; let s = two ? 230 : 170;
  do { x.font = font(s); s -= 4; } while (s > 40 && Math.max(...lines.map((l) => x.measureText(l).width)) > 880); s += 4;
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; const Y = (i: number) => cv.height / 2 + 46 + (i - (lines.length - 1) / 2) * s * 1.13 + s * 0.04;
  const draw = (f: (t: string, y: number) => void) => lines.forEach((l, i) => f(l, Y(i)));
  // edge mask, then stamp little fur tufts all along it
  x.lineWidth = s * 0.2; x.strokeStyle = '#fff'; draw((t, y) => x.strokeText(t, 512, y)); const d = x.getImageData(0, 0, 1024, cv.height).data, on = (a: number, b: number) => a >= 0 && b >= 0 && a < 1024 && b < cv.height && d[(b * 1024 + a) * 4 + 3] > 128;
  const edge: [number, number][] = [], target: [number, number][] = []; for (let b = 0; b < cv.height; b += 3) for (let a = 0; a < 1024; a += 3) if (on(a, b)) { if (!on(a - 4, b) || !on(a + 4, b) || !on(a, b - 4) || !on(a, b + 4)) edge.push([a, b]); if ((a * 7 + b * 13) % 11 === 0) target.push([a / 1024 - 0.5, 0.5 - b / cv.height]); }
  x.clearRect(0, 0, 1024, cv.height); x.save(); x.shadowColor = 'rgba(255,90,70,.75)'; x.shadowBlur = 34; draw((t, y) => x.strokeText(t, 512, y)); x.restore(); x.strokeStyle = '#f3f1f4'; draw((t, y) => x.strokeText(t, 512, y));
  let seed = 3; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (const [a, b] of edge) { const r = s * (0.018 + rnd() * 0.026); x.fillStyle = ['#ffffff', '#f7f6fb', '#e6e9f6', '#fffaf4'][Math.floor(rnd() * 4)]; x.beginPath(); x.arc(a + (rnd() - 0.5) * 6, b + (rnd() - 0.5) * 6, r, 0, 7); x.fill(); }
  draw((t, y) => { const g = x.createLinearGradient(0, y - s * 0.45, 0, y + s * 0.42); g.addColorStop(0, '#ff4a44'); g.addColorStop(0.5, '#dd1f2b'); g.addColorStop(1, '#a30f1e'); x.fillStyle = '#8d0c19'; x.fillText(t, 512, y + s * 0.018); x.fillStyle = g; x.fillText(t, 512, y); });
  x.save(); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = 0.16; draw((t, y) => { x.save(); x.beginPath(); x.rect(0, y - s * 0.5, 1024, s * 0.36); x.clip(); x.fillStyle = '#fff'; x.fillText(t, 512, y - s * 0.012); x.restore(); }); x.restore();
  // a Santa cap on the first letter
  x.font = font(s); const first = Array.from(lines[0])[0], mt = x.measureText(first), a = mt.width * 0.5, H = s * 0.55, puff = (px: number, py: number, rr: number) => { x.fillStyle = ['#ffffff', '#f7f6fb', '#e3e7f5', '#fffaf4'][Math.floor(rnd() * 4)]; x.beginPath(); x.arc(px, py, rr, 0, 7); x.fill(); };
  x.save(); x.translate(512 - x.measureText(lines[0]).width / 2 + a * 0.93, Y(0) - mt.actualBoundingBoxAscent - s * 0.015); x.rotate(-0.17);
  const cap = () => { x.beginPath(); x.moveTo(a * 0.95, 0); x.bezierCurveTo(a * 0.86, -H * 0.72, a * 0.3, -H * 1.28, -a * 0.62, -H * 1.0); x.quadraticCurveTo(-a * 1.3, -H * 0.8, -a * 1.42, -H * 0.3); x.quadraticCurveTo(-a * 1.12, -H * 0.62, -a * 0.8, -H * 0.56); x.bezierCurveTo(-a * 0.9, -H * 0.36, -a * 0.95, -H * 0.15, -a * 0.95, 0); x.closePath(); };
  x.save(); x.shadowColor = 'rgba(255,90,70,.6)'; x.shadowBlur = 24; x.lineWidth = s * 0.035; x.strokeStyle = '#7d0a16'; cap(); x.stroke(); x.restore(); const cg = x.createLinearGradient(-a, -H, a * 0.8, 0); cg.addColorStop(0, '#b01322'); cg.addColorStop(0.55, '#e8262f'); cg.addColorStop(1, '#c0182a'); x.fillStyle = cg; cap(); x.fill();
  x.lineWidth = s * 0.022; x.lineCap = 'round'; x.strokeStyle = 'rgba(110,8,20,.55)'; x.beginPath(); x.moveTo(-a * 0.8, -H * 0.56); x.quadraticCurveTo(-a * 0.35, -H * 0.62, -a * 0.1, -H * 0.86); x.stroke(); x.strokeStyle = 'rgba(255,190,180,.5)'; x.beginPath(); x.moveTo(a * 0.66, -H * 0.3); x.quadraticCurveTo(a * 0.45, -H * 0.8, -a * 0.05, -H * 0.98); x.stroke();
  for (let i = 0; i <= 46; i++) { const k = (i / 46) * 2 - 1; puff(k * a * 1.08 + (rnd() - 0.5) * 5, -s * 0.012 - Math.cos(k * 1.5) * s * 0.018 + (rnd() - 0.5) * s * 0.06, s * (0.052 + rnd() * 0.028)); }
  for (let i = 0; i < 26; i++) { const k = rnd() * 6.28, d = Math.sqrt(rnd()) * s * 0.082; puff(-a * 1.44 + Math.cos(k) * d, -H * 0.2 + Math.sin(k) * d, s * (0.046 + rnd() * 0.026)); }
  x.restore();
  return { cv, target, ratio: cv.height / 1024, em: s };
}
export function nameWords(name: string) {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 190; const x = cv.getContext('2d')!; let s = 128; const f = () => (x.font = `800 ${s}px "Arial Rounded MT Bold","SF Pro Rounded",ui-rounded,Nunito,Roboto,"Noto Sans Devanagari",system-ui,sans-serif`);
  f(); while (s > 40 && x.measureText(name).width > 900) { s -= 4; f(); } x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = s * 0.05; x.strokeStyle = '#ffe2a6'; x.strokeText(name, 512, 100); x.fillStyle = '#fff1cf'; x.fillText(name, 512, 100); return { cv, ratio: 190 / 1024, em: s };
}
/** a flat picture in front of the camera, shown as smoke. It keeps its own colours. */
export function plate(cam: THREE.Camera, w: { cv: HTMLCanvasElement; em: number }, order: number, calm: boolean, soft: number, wisp: number) {
  const { mat, u } = smokeMat(calm, { soft, wisp, shade: 0.16, pad: PAD }); u.map.value = smokeMap(w.cv); u.uSolid.value = 1; u.uA.value = w.cv.width / w.cv.height; u.uE.value = w.cv.height / w.em;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(PAD[0], PAD[1]).translate(0, PAD[1] / 2 - PAD[2] - 0.5, 0), mat); m.renderOrder = order; m.frustumCulled = false; cam.add(m);
  return Object.assign(m, { show: (k: number) => { u.uIn.value = k; m.visible = k > 0; }, drop: () => { cam.remove(m); u.map.value!.dispose(); mat.dispose(); m.geometry.dispose(); } });
}
/** a flat picture in front of the camera, solid and sharp */
export function sign(cam: THREE.Camera, w: { cv: HTMLCanvasElement }, order: number) {
  const t = new THREE.CanvasTexture(w.cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const mat = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, opacity: 0 }), m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); m.renderOrder = order; m.frustumCulled = false; cam.add(m);
  return Object.assign(m, { show: (k: number) => { mat.opacity = k * k * (3 - 2 * k); m.visible = k > 0; }, drop: () => { cam.remove(m); t.dispose(); mat.dispose(); m.geometry.dispose(); } });
}
const PAD: [number, number, number] = [1.14, 1.6, 0.15];
