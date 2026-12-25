// The words on the card, and the link that carries the name. The name lives after the # in the link: no server, no login.
export const GREET = 'Merry Christmas', LIMIT = 20;
/** what each gift says, in order; the last one points at the sky */
const LINES = ['A thank you, for every day you made better.', 'A day off. Nobody needs anything from you.', 'The biggest slice of cake. I saved it for you.', 'Good luck, for everything you start next year.'];
export const WISH = 'I hope this Christmas is as warm as you make other people feel.';
export const lines = (to: string) => [...LINES, `And a big hug. Now look up${to ? `, ${to}` : ''}.`];
export interface Card { to: string }
export const card: Card = { to: '' };
/** plain text only: no control or direction-flipping characters, cut by whole letters so Hindi and emoji never break */
export function clean(v: unknown, max: number): string {
  if (typeof v !== 'string') return ''; const s = v.slice(0, 2000).replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim();
  return cut(s, max).trim();
}
/** first `max` whole letters */
export function cut(s: string, max: number): string {
  const S = (Intl as any).Segmenter; const a: string[] = S ? Array.from(new S(undefined, { granularity: 'grapheme' }).segment(s), (x: any) => x.segment) : Array.from(s); return a.length > max ? a.slice(0, max).join('') : s;
}
// letters, digits and "-" only, so every chat app keeps the whole link
export function encode(c: Card): string {
  let b = ''; for (const x of new TextEncoder().encode(JSON.stringify([c.to]))) b += String.fromCharCode(x);
  return 'card-' + btoa(b).replace(/=+$/, '').replace(/\+/g, '-a').replace(/\//g, '-b');
}
/** a broken or empty link gives null, and the game still plays. Older, longer links open too: only the name is read. */
export function decode(hash: string): Card | null {
  try {
    const m = /^#?card-([A-Za-z0-9-]{1,6000})$/.exec(hash.trim()); if (!m) return null; const b = atob(m[1].replace(/-a/g, '+').replace(/-b/g, '/'));
    const d = JSON.parse(new TextDecoder().decode(Uint8Array.from(b, (x) => x.charCodeAt(0)))); return Array.isArray(d) ? { to: clean(d[0], LIMIT) } : null;
  } catch { return null; }
}
