// "Make a card": type one name, share the link. Everything else is already written.
import { clean, cut, encode, GREET, LIMIT, type Card } from './card';
import { onTap } from './tap';
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
// inside the Claude preview the page can't see its own address, so it is given here
const HOME = 'https://claude.ai/artifact/9MyNk4p1ANMvo9mhaDRDLk';
const base = () => (/^https?:$/.test(location.protocol) && !/claude/.test(location.hostname) && location.origin !== 'null' ? location.href.split('#')[0] : HOME);
export function createMaker(preview: (c: Card) => void, closed: () => void, opened: () => void) {
  const f = $<HTMLFormElement>('maker'), to = $<HTMLInputElement>('m-to'), link = $<HTMLInputElement>('m-link'), say = $('m-say'), out = $('m-out'), err = $('m-err'), see = $('m-see');
  const read = (): Card => ({ to: clean(to.value, LIMIT) });
  const fresh = () => { out.hidden = err.hidden = true; say.textContent = ''; to.removeAttribute('aria-invalid'); see.textContent = `${GREET}${read().to ? `, ${read().to}` : ''}`; };
  const trim = () => { const v = cut(to.value, LIMIT); if (v !== to.value) to.value = v; };
  to.addEventListener('input', (e) => { if (!(e as InputEvent).isComposing) trim(); fresh(); }); to.addEventListener('compositionend', () => { trim(); fresh(); });
  const ok = () => { if (read().to) return true; to.setAttribute('aria-invalid', 'true'); err.hidden = false; to.focus(); return false; };
  const copy = async (u: string) => { try { await navigator.clipboard.writeText(u); return true; } catch { link.focus(); link.select(); try { return document.execCommand('copy'); } catch { return false; } } };
  const told = async () => { say.textContent = (await copy(link.value)) ? 'Link copied. Paste it in any chat.' : 'Press and hold the link to copy it.'; };
  const share = async () => {
    if (!ok()) return; const c = read(), u = base() + '#' + encode(c); to.blur(); link.value = u; out.hidden = false; let done = false;
    if (navigator.share && base() !== HOME) { try { await navigator.share({ title: 'Christmas wishes', text: `${c.to}, I sent you Christmas wishes. Find the five gifts, then look up at the sky.`, url: u }); done = true; say.textContent = 'Shared.'; } catch (e) { if ((e as Error).name === 'AbortError') { say.textContent = 'Not sent yet. You can still copy the link.'; done = true; } } }
    if (!done) await told(); out.scrollIntoView({ block: 'nearest' });
  };
  f.addEventListener('submit', (e) => { e.preventDefault(); share(); }); $('m-copy').addEventListener('click', told);
  $('m-try').addEventListener('click', () => { if (ok()) { close(false); preview(read()); } });
  const rest = () => [...document.body.children].filter((e) => e !== f && e instanceof HTMLElement && e.tagName !== 'SCRIPT') as HTMLElement[];
  const close = (tell = true) => { f.classList.add('off'); f.inert = true; for (const e of rest()) e.inert = false; if (tell) closed(); };
  onTap($('m-x'), () => close()); document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !f.inert) close(); });
  f.inert = true;
  return { open() { to.value = ''; fresh(); f.inert = false; f.classList.remove('off'); for (const e of rest()) e.inert = true; f.firstElementChild!.scrollTop = 0; opened(); if (matchMedia('(pointer:fine)').matches) setTimeout(() => to.focus({ preventScroll: true }), 60); }, isOpen: () => !f.inert, shut() { if (!f.inert) close(false); } };
}
