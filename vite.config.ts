import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
// link previews need a full address; Vercel gives it at build time
const host = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '');
const tags = `<link rel="artifact-thumbnail" href="thumbnail.png">
<meta property="og:type" content="website"><meta property="og:title" content="Someone sent you Christmas wishes"><meta property="og:description" content="Open it, find five gifts, and see what is written in the sky.">
<meta property="og:image" content="${host}/thumbnail.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${host}/thumbnail.png">`;
export default defineConfig({ base: './', plugins: [viteSingleFile(), { name: 'share', transformIndexHtml: (h) => h.replace('<!--share-->', tags) }], build: { target: 'es2022', chunkSizeWarningLimit: 2000 } });
