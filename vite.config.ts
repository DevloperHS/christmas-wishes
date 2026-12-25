import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
// Link previews need full addresses. Vercel gives the public one at build time; anywhere else set SITE_URL.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL, host = (process.env.SITE_URL || (vercel ? `https://${vercel}` : '')).replace(/\/+$/, '');
if (process.env.VERCEL && !host) console.warn('No public address found: link previews will have no picture. Set SITE_URL in the project settings.');
const title = 'Someone sent you Christmas wishes', text = 'Open it, walk Santa around a tiny snowy planet, find five gifts, and see what is written in the sky.', image = `${host}/preview.jpg`, alt = 'A tiny snowy planet at night with a lit Christmas tree, northern lights and the words Christmas Wishes';
const og = { type: 'website', site_name: 'Christmas Wishes', title, description: text, ...(host ? { url: `${host}/` } : {}), image, ...(host ? { 'image:secure_url': image } : {}), 'image:type': 'image/jpeg', 'image:width': '1200', 'image:height': '630', 'image:alt': alt };
const x = { card: 'summary_large_image', title, description: text, image, 'image:alt': alt };
const tags = ['<link rel="artifact-thumbnail" href="preview.jpg">', ...(host ? [`<link rel="canonical" href="${host}/">`] : []), ...Object.entries(og).map(([k, v]) => `<meta property="og:${k}" content="${v}">`), ...Object.entries(x).map(([k, v]) => `<meta name="twitter:${k}" content="${v}">`), '<meta name="theme-color" content="#0a1233">'].join('\n');
export default defineConfig({ base: './', plugins: [viteSingleFile(), { name: 'share', transformIndexHtml: (h) => h.replace('<!--share-->', tags) }], build: { target: 'es2022', chunkSizeWarningLimit: 2000 } });
