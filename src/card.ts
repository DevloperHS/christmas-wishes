// The words on the card, and the link that carries them. Everything lives after the # in the link: no server, no login.
export const GREET = ['Merry Christmas', 'Happy New Year', 'Happy Holidays'];
export const WISH = ['Wishing you a warm, bright Christmas.', 'Wishing you a bright, happy New Year.', 'Wishing you warm, happy holidays.'];
export const LINES = ['A big thank you, for all the times you made me laugh.', 'A long nap. You have earned it.', 'Your favourite food, and no dishes to wash.', 'A new year that goes easy on you.', 'And a big hug, from me to you.'];
export const LIMIT = { name: 20, line: 60, wish: 140 };
export interface Card { to: string; from: string; g: number; lines: string[]; wish: string }
export const blank = (): Card => ({ to: '', from: '', g: 0, lines: [...LINES], wish: WISH[0] });
export const card: Card = blank();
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
  const d: unknown[] = [c.to, c.from, c.g, c.wish === WISH[c.g] ? 0 : c.wish, ...c.lines.map((l, i) => (l === LINES[i] ? 0 : l))]; while (d[d.length - 1] === 0) d.pop();
  let b = ''; for (const x of new TextEncoder().encode(JSON.stringify(d))) b += String.fromCharCode(x);
  return 'card-' + btoa(b).replace(/=+$/, '').replace(/\+/g, '-a').replace(/\//g, '-b');
}
/** a broken or empty link gives null, and the game still plays */
export function decode(hash: string): Card | null {
  try {
    const m = /^#?card-([A-Za-z0-9-]{1,6000})$/.exec(hash.trim()); if (!m) return null; const b = atob(m[1].replace(/-a/g, '+').replace(/-b/g, '/'));
    const d = JSON.parse(new TextDecoder().decode(Uint8Array.from(b, (x) => x.charCodeAt(0)))); if (!Array.isArray(d)) return null;
    const g = d[2] === 1 || d[2] === 2 ? d[2] : 0; return { to: clean(d[0], LIMIT.name), from: clean(d[1], LIMIT.name), g, wish: clean(d[3], LIMIT.wish) || WISH[g], lines: LINES.map((l, i) => clean(d[4 + i], LIMIT.line) || l) };
  } catch { return null; }
}
