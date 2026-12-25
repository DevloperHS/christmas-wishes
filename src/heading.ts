// Big words on the intro and above the card form, written in the same smoke as the gift messages.
import * as THREE from 'three';
import { FONT, smokeMap, smokeMat } from './smoke';
export type Line = [text: string, size: number, gold?: boolean];
export function createHeading(cam: THREE.PerspectiveCamera, calm: boolean) {
  const cv = document.createElement('canvas'), x = cv.getContext('2d')!, { mat, u } = smokeMat(calm, { soft: 0.62, wisp: 1, shade: 0.2 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); mesh.renderOrder = 23; mesh.frustumCulled = false; mesh.visible = false; cam.add(mesh);
  let lines: Line[] = [], form = false, t = 0, leaving = -1;
  function draw() {
    const w = innerWidth, h = innerHeight, tall = h * 1.2 > w, short = h < 520, side = !tall && !form; // on wide screens the intro words sit left of the planet
    const W = side ? w * 0.46 : Math.min(w, 620), k = 1024 / W, base = (form ? (short ? 30 : Math.min(46, w * 0.112)) : tall ? Math.min(56, w * (h < w * 1.95 ? 0.122 : 0.137)) : Math.min(76, w * 0.056, h * 0.13)) * k, max = 1024 - 44 * k;
    const face = (px: number) => { x.font = `700 ${px}px ${FONT}`; }, sizes = lines.map(([s, z]) => { let px = base * z; face(px); const m = x.measureText(s).width; if (m > max) px *= max / m; return px; });
    const top = base * 1.5, pad = base * 0.55, tot = sizes.reduce((a, b) => a + b * 1.16, 0); cv.width = 1024; cv.height = Math.ceil(top + tot + pad); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    let y = top; lines.forEach(([s, , gold], i) => { face(sizes[i]); x.fillStyle = x.strokeStyle = gold ? '#ffd27a' : '#fffaf2'; x.lineWidth = sizes[i] * 0.03; x.strokeText(s, 512, y + sizes[i] * 0.58); x.fillText(s, 512, y + sizes[i] * 0.58); y += sizes[i] * 1.16; });
    u.map.value?.dispose(); u.map.value = smokeMap(cv); u.uA.value = 1024 / cv.height; u.uE.value = cv.height / base;
    const unit = (2 * 10 * Math.tan((cam.fov * Math.PI) / 360)) / h, H = cv.height / k, half = tot / 2 / k, cy = form ? (short ? 60 : 104) : side ? h * (short ? 0.42 : 0.4) : Math.max(80 + half, h * 0.175); // middle of the words, in screen pixels
    mesh.scale.set(W * unit, H * unit, 1); mesh.position.set((side ? w * 0.035 + W / 2 - w / 2 : 0) * unit, (h / 2 - (cy - (top + tot / 2) / k + H / 2)) * unit, -10);
  }
  return {
    say(l: Line[], inForm = false, solid = false) { lines = l; u.uSolid.value = solid ? 1 : 0; form = inForm; t = 0; leaving = -1; u.uOut.value = 0; draw(); mesh.visible = true; },
    leave() { if (mesh.visible && leaving < 0) leaving = 0; }, resize() { if (mesh.visible) draw(); }, hide() { mesh.visible = false; },
    update(dt: number) { if (!mesh.visible) return; t += dt; u.uIn.value = Math.min(1, t / (form ? 1.3 : 2.2)); if (leaving >= 0) { leaving += dt / 1.7; u.uOut.value = Math.min(1, leaving); if (leaving >= 1) mesh.visible = false; } },
  };
}
