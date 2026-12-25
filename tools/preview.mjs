// reads the built page the way chat apps do: SITE_URL=https://example.com pnpm build && node tools/preview.mjs
import fs from 'fs';
const head = fs.readFileSync('dist/index.html', 'utf8').slice(0, 300000).split('</head>')[0], get = (k) => head.match(new RegExp(`(?:property|name)="${k}" content="([^"]*)"`))?.[1], img = fs.readFileSync('dist/preview.jpg'), bad = [];
for (const k of ['og:title', 'og:description', 'og:url', 'og:image', 'twitter:card', 'twitter:title', 'twitter:image']) if (!get(k)) bad.push(k + ' is missing');
for (const k of ['og:url', 'og:image', 'twitter:image']) if (!/^https:\/\/[^/]+\//.test(get(k) ?? '')) bad.push(k + ' is not a full https address');
if (img[0] !== 0xff || img[1] !== 0xd8) bad.push('picture is not a JPEG'); if (img.length > 300000) bad.push('picture is over 300 KB');
const at = Buffer.byteLength(head.slice(0, head.indexOf('twitter:image')));
console.log({ title: get('og:title'), image: get('og:image'), pictureKB: Math.round(img.length / 1024), tagsEndAtByte: at, problems: bad }); process.exit(bad.length ? 1 : 0);
