// "Send your own": type a name, tap who they are, and the words are written for you. All of them can still be changed.
import { blank, card, clean, cut, encode, GREET, LIMIT, packNo, PACKS, type Card } from './card';
import { onTap } from './tap';
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T, KEY = 'tiny-north-pole-draft';
// inside the Claude preview the page can't see its own address, so it is given here
const HOME = 'https://claude.ai/artifact/9MyNk4p1ANMvo9mhaDRDLk';
const base = () => (/^https?:$/.test(location.protocol) && !/claude/.test(location.hostname) && location.origin !== 'null' ? location.href.split('#')[0] : HOME);
export function createMaker(preview: (c: Card) => void, closed: () => void, opened: () => void) {
  const f = $<HTMLFormElement>('maker'), to = $<HTMLInputElement>('m-to'), from = $<HTMLInputElement>('m-from'), wish = $<HTMLTextAreaElement>('m-wish'), lines = PACKS[0].lines.map((_, i) => $<HTMLInputElement>('m-l' + i)), link = $<HTMLInputElement>('m-link'), say = $('m-say'), out = $('m-out');
  let g = 0, p = 0; const radios = GREET.map((_, i) => $<HTMLInputElement>('m-g' + i)), who = PACKS.map((_, i) => $<HTMLInputElement>('m-p' + i)), see = $('m-see');
  const read = (): Card => ({ to: clean(to.value, LIMIT.name), from: clean(from.value, LIMIT.name), g, p, wish: clean(wish.value, LIMIT.wish) || PACKS[p].wish[g], lines: lines.map((l, i) => clean(l.value, LIMIT.line) || PACKS[p].lines[i]) });
  const fill = (c: Card) => { to.value = c.to; from.value = c.from; g = c.g; p = c.p; radios[g].checked = who[p].checked = true; wish.value = c.wish; lines.forEach((l, i) => (l.value = c.lines[i])); };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(read())); } catch { /* private mode */ } };
  const load = (): Card | null => { try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (!d) return null; const b = blank(); b.to = clean(d.to, LIMIT.name); b.from = clean(d.from, LIMIT.name); b.g = d.g === 1 || d.g === 2 ? d.g : 0; b.p = packNo(d.p); b.wish = clean(d.wish, LIMIT.wish) || PACKS[b.p].wish[b.g]; b.lines = PACKS[b.p].lines.map((l, i) => clean(d.lines?.[i], LIMIT.line) || l); return b; } catch { return null; } };
  const err = $('m-err'), note = () => { see.textContent = read().wish; };
  const stale = () => { out.hidden = true; say.textContent = ''; };
  // a tap rewrites the ready-made words, and never touches words the person typed
  const turn = (g2: number, p2: number) => { const A = PACKS[p], B = PACKS[p2]; if (!wish.value.trim() || wish.value === A.wish[g]) wish.value = B.wish[g2]; lines.forEach((l, i) => { if (!l.value.trim() || l.value === A.lines[i]) l.value = B.lines[i]; }); g = g2; p = p2; note(); grow(); save(); stale(); };
  radios.forEach((r, i) => r.addEventListener('change', () => turn(i, p))); who.forEach((r, i) => r.addEventListener('change', () => turn(g, i)));
  const max = new Map<HTMLInputElement | HTMLTextAreaElement, number>([[to, LIMIT.name], [from, LIMIT.name], [wish, LIMIT.wish], ...lines.map((l) => [l, LIMIT.line] as [HTMLInputElement, number])]);
  const grow = () => { wish.style.height = 'auto'; wish.style.height = wish.scrollHeight + 4 + 'px'; };
  const trim = (e: Event) => { const t = e.target as HTMLInputElement, k = max.get(t); if (!k) return; const v = cut(t.value, k); if (v !== t.value) t.value = v; };
  f.addEventListener('input', (e) => { if (!(e as InputEvent).isComposing) trim(e); if (e.target === wish) grow(); save(); stale(); to.removeAttribute('aria-invalid'); err.hidden = true; note(); });
  f.addEventListener('compositionend', (e) => { trim(e); save(); });
  const ok = () => { if (clean(to.value, LIMIT.name)) return true; to.setAttribute('aria-invalid', 'true'); err.hidden = false; to.focus(); to.scrollIntoView({ block: 'center' }); return false; };
  const copy = async (u: string) => { try { await navigator.clipboard.writeText(u); return true; } catch { link.focus(); link.select(); try { return document.execCommand('copy'); } catch { return false; } } };
  const share = async () => {
    if (!ok()) return; const c = read(), u = base() + '#' + encode(c); link.value = u; out.hidden = false; let done = false;
    if (navigator.share && base() !== HOME) { try { await navigator.share({ title: 'Christmas wishes', text: `${c.to}, I sent you Christmas wishes. ${GREET[c.g]}!`, url: u }); done = true; say.textContent = 'Shared.'; } catch (e) { if ((e as Error).name === 'AbortError') { say.textContent = 'Not sent yet. You can still copy the link.'; done = true; } } }
    if (!done) say.textContent = (await copy(u)) ? 'Link copied. Paste it in any chat.' : 'Press and hold the link to copy it.';
    out.scrollIntoView({ block: 'nearest' });
  };
  $('m-more').addEventListener('toggle', grow);
  f.addEventListener('submit', (e) => { e.preventDefault(); share(); });
  $('m-copy').addEventListener('click', async () => { say.textContent = (await copy(link.value)) ? 'Link copied. Paste it in any chat.' : 'Press and hold the link to copy it.'; });
  $('m-try').addEventListener('click', () => { if (ok()) { close(false); preview(read()); } });
  const rest = () => [...document.body.children].filter((e) => e !== f && e instanceof HTMLElement && e.tagName !== 'SCRIPT') as HTMLElement[];
  const close = (tell = true) => { f.classList.add('off'); f.inert = true; for (const e of rest()) e.inert = false; if (tell) closed(); };
  onTap($('m-x'), () => close()); document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !f.inert) close(); });
  f.inert = true;
  return { open() { const d = load(), b = blank(); if (!d && card.to) b.from = card.to; fill(d ?? b); stale(); err.hidden = true; to.removeAttribute('aria-invalid'); note(); f.inert = false; f.classList.remove('off'); for (const e of rest()) e.inert = true; grow(); f.firstElementChild!.scrollTop = 0; opened(); if (matchMedia('(pointer:fine)').matches) setTimeout(() => to.focus({ preventScroll: true }), 60); }, isOpen: () => !f.inert, shut() { if (!f.inert) close(false); } };
}
