// The words on the card, and the link that carries them. Everything lives after the # in the link: no server, no login.
export const GREET = ['Merry Christmas', 'Happy New Year', 'Happy Holidays'];
// ready-made words, picked by who the card is for: friend, family, partner, work. New ones go at the end, because links store the number.
const HAVE = ['Have a warm, bright Christmas.', 'Have a bright, happy New Year.', 'Have warm, happy holidays.'];
export const PACKS: { wish: string[]; lines: string[] }[] = [
  { wish: ['Wishing you a warm, bright Christmas.', 'Wishing you a bright, happy New Year.', 'Wishing you warm, happy holidays.'], lines: ['A big thank you, for all the times you made me laugh.', 'A long nap. You have earned it.', 'Your favourite food, and no dishes to wash.', 'A new year that goes easy on you.', 'And a big hug, from me to you.'] },
  { wish: HAVE.map((h) => `So glad you are my family. ${h}`), lines: ['Thank you for always looking out for me.', 'A quiet day with nothing to do.', 'All the good food, and seconds too.', 'Good health, all year long.', 'And a big hug, from me to you.'] },
  { wish: HAVE.map((h) => `My favourite gift is you. ${h}`), lines: ['Every day is better with you in it.', 'A slow morning, just the two of us.', 'The last bite of dessert. All yours.', 'More trips, more photos, more us.', 'And one very long hug.'] },
  { wish: HAVE.map((h) => `Thank you for a great year. ${h}`), lines: ['A big thank you, for all your help this year.', 'A full day with zero meetings.', 'Coffee that stays hot till the last sip.', 'A new year with a calm inbox.', 'And a proper break. You have earned it.'] },
];
export const LIMIT = { name: 20, line: 60, wish: 140 };
export interface Card { to: string; from: string; g: number; p: number; lines: string[]; wish: string }
export const blank = (): Card => ({ to: '', from: '', g: 0, p: 0, lines: [...PACKS[0].lines], wish: PACKS[0].wish[0] });
export const packNo = (v: unknown) => (typeof v === 'number' && PACKS[v] ? v : 0);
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
  const P = PACKS[c.p], d: unknown[] = [c.to, c.from, c.g, c.wish === P.wish[c.g] ? 0 : c.wish, ...c.lines.map((l, i) => (l === P.lines[i] ? 0 : l)), c.p]; while (d[d.length - 1] === 0) d.pop();
  let b = ''; for (const x of new TextEncoder().encode(JSON.stringify(d))) b += String.fromCharCode(x);
  return 'card-' + btoa(b).replace(/=+$/, '').replace(/\+/g, '-a').replace(/\//g, '-b');
}
/** a broken or empty link gives null, and the game still plays */
export function decode(hash: string): Card | null {
  try {
    const m = /^#?card-([A-Za-z0-9-]{1,6000})$/.exec(hash.trim()); if (!m) return null; const b = atob(m[1].replace(/-a/g, '+').replace(/-b/g, '/'));
    const d = JSON.parse(new TextDecoder().decode(Uint8Array.from(b, (x) => x.charCodeAt(0)))); if (!Array.isArray(d)) return null;
    const g = d[2] === 1 || d[2] === 2 ? d[2] : 0, p = packNo(d[9]), P = PACKS[p]; return { to: clean(d[0], LIMIT.name), from: clean(d[1], LIMIT.name), g, p, wish: clean(d[3], LIMIT.wish) || P.wish[g], lines: P.lines.map((l, i) => clean(d[4 + i], LIMIT.line) || l) };
  } catch { return null; }
}
