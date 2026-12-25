import { onTap } from './tap';
// One-thumb drag anywhere (touch or mouse), plus WASD / arrows. Output: x right, y forward, length 0..1.
const MAX = 56, DEAD = 7;
export function createInput(el: HTMLElement) {
  const ring = document.getElementById('ring')!, dot = document.getElementById('dot')!;
  const keys = new Set<string>();
  let live = true;
  let id = -1, ox = 0, oy = 0, px = 0, py = 0;
  const at = (e: HTMLElement, x: number, y: number) => (e.style.transform = `translate(${x}px,${y}px)`);
  const show = (on: boolean) => { ring.style.opacity = on ? '.28' : '0'; dot.style.opacity = on ? '.4' : '0'; };
  // zoom: 0 = close, 1 = whole planet
  let zoom = 0, pinch = 0; const fingers = new Map<number, [number, number]>();
  const setZoom = (z: number) => { zoom = Math.max(0, Math.min(1, z)); btn.setAttribute('aria-pressed', String(zoom > 0.5)); };
  const gap = () => { const [a, b] = [...fingers.values()]; return Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])); };
  const btn = document.getElementById('zoom')!;
  onTap(btn, () => { setZoom(zoom > 0.5 ? 0 : 1); el.focus({ preventScroll: true }); });
  el.addEventListener('wheel', (e) => { e.preventDefault(); if (live) setZoom(zoom + Math.max(-60, Math.min(60, e.deltaY * (e.deltaMode ? 30 : 1))) * 0.0022); }, { passive: false });
  const end = () => { id = -1; show(false); };
  el.addEventListener('pointerdown', (e) => {
    if (!live) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    fingers.set(e.pointerId, [e.clientX, e.clientY]); e.preventDefault();
    if (fingers.size === 2) { end(); pinch = gap(); return; } // two fingers: zoom, not walk
    if (id !== -1 || fingers.size > 1) return;
    id = e.pointerId; ox = px = e.clientX; oy = py = e.clientY;
    try { el.setPointerCapture(id); } catch { /* fine without capture */ }
    el.focus({ preventScroll: true });
    at(ring, ox, oy); at(dot, px, py); show(true);
  });
  el.addEventListener('pointermove', (e) => {
    if (fingers.has(e.pointerId)) fingers.set(e.pointerId, [e.clientX, e.clientY]);
    if (fingers.size === 2) { const g = gap(); setZoom(zoom - Math.log(g / pinch) * 0.85); pinch = g; return; }
    if (e.pointerId !== id) return;
    px = e.clientX; py = e.clientY;
    // past the edge the ring follows the thumb, so turning back answers at once
    const d = Math.hypot(px - ox, py - oy);
    if (d > MAX) { ox = px - ((px - ox) / d) * MAX; oy = py - ((py - oy) / d) * MAX; }
    at(ring, ox, oy); at(dot, px, py);
  });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture'] as const)
    el.addEventListener(n, (e) => { fingers.delete(e.pointerId); if (e.pointerId === id) end(); });
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('keydown', (e) => {
    if (!live || e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement).matches?.('input,textarea')) return;
    if (e.code === 'KeyZ' && !e.repeat && live) setZoom(zoom > 0.5 ? 0 : 1);
    keys.add(e.code); if (e.code.startsWith('Arrow')) e.preventDefault();
  });
  addEventListener('keyup', (e) => keys.delete(e.code));
  const reset = () => { keys.clear(); fingers.clear(); end(); };
  addEventListener('blur', reset);
  document.addEventListener('visibilitychange', reset);
  const k = (...c: string[]) => (c.some((x) => keys.has(x)) ? 1 : 0);
  const read = (out: { x: number; y: number; zoom: number }) => {
    out.zoom = zoom;
    if (id !== -1) {
      const dx = px - ox, dy = oy - py, d = Math.hypot(dx, dy);
      const s = d < DEAD ? 0 : Math.min(1, (d - DEAD) / (MAX - DEAD - 8));
      out.x = d ? (dx / d) * s : 0; out.y = d ? (dy / d) * s : 0;
      return;
    }
    out.x = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft');
    out.y = k('KeyW', 'ArrowUp') - k('KeyS', 'ArrowDown');
    const l = Math.hypot(out.x, out.y); if (l > 1) { out.x /= l; out.y /= l; }
  };
  return { read, zoom: setZoom, enable: (on: boolean) => { live = on; if (!on) reset(); } };
}
