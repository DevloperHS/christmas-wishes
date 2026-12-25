let last = -1e9;
// after a touch press the browser sends a late click, which could hit whatever has just appeared under the finger: drop it
document.addEventListener('click', (e) => { if (e.isTrusted && e.detail > 0 && performance.now() - last < 500) { e.preventDefault(); e.stopPropagation(); } }, true);
/** Button press that also works right after a swipe, when browsers may swallow the click. */
export function onTap(el: HTMLElement, f: () => void) {
  let down = -1;
  el.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') down = e.pointerId; });
  el.addEventListener('pointercancel', () => (down = -1));
  el.addEventListener('pointerup', (e) => { if (e.pointerId !== down) return; down = -1; const r = el.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return; last = performance.now(); f(); });
  el.addEventListener('touchend', (e) => { if (performance.now() - last < 500 && e.cancelable) e.preventDefault(); }, { passive: false });
  el.addEventListener('click', f);
}
