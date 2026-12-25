// The video for X: a calm walk from gift to gift, drawn frame by frame from the real game, so it is smooth however slow this machine is.
//   node tools/video.mjs stills            three small pictures of every shot -> shots/v-*.jpg
//   node tools/video.mjs                   1920x1080, 60 fps, with the game's own sound -> media/christmas-wishes-x.mp4
import { chromium } from 'playwright'; import fs from 'fs'; import { spawn, spawnSync } from 'child_process'; import { stripTypeScriptTypes } from 'module';
const stills = process.argv[2] === 'stills', only = (process.argv[3] || '').split(',').filter(Boolean), FPS = 60, TMP = 'shots/video', OUT = 'media/christmas-wishes-x.mp4', FADE = 1.4;
// [place, seconds, music layer]. In the order of the game; every cut is a slow dissolve.
const CUT = [['space', 6.5, 0], ['village', 8, 1], ['forest', 8, 1], ['pond', 8, 2], ['barn', 8, 3], ['tree', 8.5, 3], ['sky', 12, 3]];
const START = CUT.map((_, i) => CUT.slice(0, i).reduce((a, c) => a + c[1] - FADE, 0)), LEN = START.at(-1) + CUT.at(-1)[1];
fs.mkdirSync(TMP, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
async function open(shot, len) {
  const p = await b.newPage({ viewport: { width: 960, height: 540 }, deviceScaleFactor: stills ? 1 : 2 }); p.on('pageerror', (e) => console.log(shot, e.message));
  await p.addInitScript(() => { window.requestAnimationFrame = () => 0; let s = 7; Math.random = () => ((s = (s * 16807) % 2147483647) / 2147483647); });
  await p.goto('file://' + process.cwd() + '/dist/index.html');
  await p.evaluate(([shot, len]) => {
    const T = __tnp, V = T.n.constructor, $ = (i) => document.getElementById(i), Z = T.world.Z, R = 14, ease = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
    const css = document.createElement('style'); css.textContent = 'body>*:not(#c){display:none!important}'; document.head.append(css);
    // the log of sounds, played back later by the same sound code
    const ev = []; let now = 0; for (const k of ['step', 'pop', 'nope', 'ready', 'whistle', 'boom', 'toot']) T.audio[k] = (...a) => ev.push([now, k, a]);
    const run = (s) => { for (let i = 0; i < Math.round(s * 60); i++) T.step(1 / 60); }, on = (z, x, y) => Z[z].c.clone().multiplyScalar(R).addScaledVector(Z[z].X, x).addScaledVector(Z[z].Z, y).normalize();
    const put = (z, x, y, tx, ty) => { const d = on(z, x, y); T.goto(d, on(z, tx, ty).sub(d)); }, P = (z, [x, y, h]) => on(z, x, y).multiplyScalar(R + h);
    const view = (pos, look, u, fov) => { T.cam.fov = fov; T.cam.updateProjectionMatrix(); T.cam.position.copy(pos); T.cam.up.copy(u); T.cam.lookAt(look); T.cam.updateMatrixWorld(); T.sky.update(0, u, 0, look.clone().lerp(pos, 0.35)); };
    // a slow glide between two camera spots in a place, always looking softly at the same thing
    const glide = (z, a, b, la, lb, fov) => (t) => { const k = 0.35 * (t / len) + 0.65 * ease(t / len); view(P(z, a).lerp(P(z, b), k), P(z, la).lerp(P(z, lb), k), on(z, 0, 1.5), fov); };
    // Santa strolls up to the gift of this place; the gifts before it are already open, so the planet gets warmer as the film goes on
    const stroll = (k, z, x, y, tx, ty, stop) => ({ go() { for (let i = 0; i < k; i++) { T.goto(T.gifts[i], T.camF); run(0.8); } run(2); put(z, x, y, tx, ty); T.inp.y = 0.25; run(0.5); }, move(t) { T.inp.y = 0.25 * (1 - ease((t - stop) / 0.9)); if (T.inp.y < 0.02) T.inp.y = 0; } });
    const shots = {
      space: { go() { T.inp.zoom = 1; run(3); }, cam(t) { const c = Z[0].c.clone(), s = new V(0, 1, 0).cross(c).normalize(), a = -0.75 + (t / len) * 0.6, d = 82 - 16 * ease(t / len) - t * 0.5; view(c.clone().multiplyScalar(Math.cos(a) * d).addScaledVector(s, Math.sin(a) * d).add(new V(0, 14, 0)), new V(0, 2.5, 0), new V(0, 1, 0), 38); } },
      village: { ...stroll(0, 0, -0.5, 6.9, 0.4, 2.7, 3.3), cam: glide(0, [3.2, 8.8, 1.9], [0.9, 9.0, 2.1], [0.1, 1.5, 1.5], [0, 1.2, 1.7], 44) },
      forest: { ...stroll(1, 1, -0.3, 6.0, -0.2, 2.7, 2.6), cam: glide(1, [2.5, 7.6, 1.7], [1.2, 7.4, 1.9], [-0.3, 1.2, 1.3], [-0.2, 0.8, 1.45], 50) },
      pond: { ...stroll(2, 2, 0.1, 4.6, 0, 0.3, 2.7), cam: glide(2, [-3.2, -1.3, 1.3], [-3.3, -0.3, 1.5], [0.2, 1.7, 1.0], [0.2, 1.1, 1.05], 58) },
      barn: { ...stroll(3, 3, -0.9, 5.8, -0.9, 2, 2.9), cam: glide(3, [2.2, 5.9, 1.5], [1.0, 6.9, 1.9], [-0.9, 1.2, 1.4], [-0.9, 0.7, 1.6], 52) },
      tree: { ...stroll(4, 4, 0.2, 7.2, 0, 3.3, 3), cam: glide(4, [-7.0, 8.6, 1.0], [-5.0, 9.0, 1.4], [-0.4, 1.2, 3.1], [-0.2, 0.4, 3.7], 52) },
      sky: { go() { for (let i = 0; i < 5; i++) { T.goto(T.gifts[i], T.camF); run(i < 4 ? 0.8 : 0.02); } run(4.6); } },
    };
    $('open').click(); if (shot !== 'space') { $('go').click(); run(4); } else { $('go').click(); }
    const s = shots[shot]; s.go(); ev.length = 0;
    window.__frame = (t, dt, show = true) => { now = t; s.move?.(t); T.step(dt); s.cam?.(t); T.smoke.mesh.visible = T.heading.hide?.() ?? false; if (shot === 'tree') T.wordP().visible = T.nameP().visible = false; if (show) T.draw(); };
    window.__ev = () => ev;
  }, [shot, len]);
  return p;
}
if (stills) {
  for (const [name, len] of CUT) { if (only.length && !only.includes(name)) continue; const p = await open(name, len); let i = 0; for (let k = 0; k < 4; k++) { const to = Math.round(len * [0.03, 0.35, 0.65, 0.98][k] * 60); await p.evaluate(([a, b]) => { for (; a <= b; a++) __frame(a / 60, 1 / 60, a === b); }, [i, to]); i = to + 1; await p.screenshot({ path: `shots/v-${name}-${k}.jpg`, type: 'jpeg', quality: 88 }); } await p.close(); }
  await b.close(); process.exit(0);
}
// pictures: every frame of every shot; a finished shot is kept, so a stopped run carries on
for (const [name, len] of CUT) {
  const file = `${TMP}/${name}.mp4`; if (fs.existsSync(file) && !only.includes(name)) continue; const t0 = Date.now(), p = await open(name, len), N = Math.round(len * FPS);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', file + '.part.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < N; i++) { await p.evaluate((i) => __frame(i / 60, 1 / 60), i); const jpg = await p.screenshot({ type: 'jpeg', quality: 96, timeout: 120000 }); if (!ff.stdin.write(jpg)) await new Promise((r) => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r)); fs.writeFileSync(`${TMP}/${name}.json`, JSON.stringify(await p.evaluate(() => __ev()))); fs.renameSync(file + '.part.mp4', file); await p.close(); console.log(name, N, 'frames', ((Date.now() - t0) / 1000).toFixed(0) + ' s');
}
// sound: the game's own sound code run through an offline mixer, every step and gift at its frame. Slower music and soft, far-off crackers keep it restful.
const code = stripTypeScriptTypes(fs.readFileSync('src/audio.ts', 'utf8')).replace('export function', 'function').replace('spb = 0.72', 'spb = 0.95'), events = [];
if (!code.includes('spb = 0.95')) throw new Error('the tempo line moved in src/audio.ts');
CUT.forEach(([name, , layer], i) => { events.push([START[i] + FADE / 2, 'set', [layer, name === 'sky']]); for (const [t, k, a] of JSON.parse(fs.readFileSync(`${TMP}/${name}.json`))) if (k !== 'whistle') events.push([START[i] + t, k, k === 'boom' ? [a[0] * 0.3, false] : a]); });
const p = await b.newPage(), pcm = await p.evaluate(async ([code, events, LEN]) => {
  const rate = 48000, ctx = new OfflineAudioContext(2, Math.ceil(LEN * rate), rate); let tick; window.AudioContext = function () { return ctx; }; window.setInterval = (f) => { tick = f; return 1; };
  const audio = new Function(code + ';return createAudio')()(); audio.start(); const slot = (t) => Math.max(1, Math.round((t * rate) / 128)), jobs = new Map(), add = (s, f) => (jobs.has(s) ? jobs.get(s) : jobs.set(s, []).get(s)).push(f);
  audio.set(0); tick(); for (const [t, k, a] of events) add(slot(t), () => audio[k](...a)); for (let t = 0.09; t < LEN; t += 0.09) add(slot(t), () => tick());
  for (const [s, fs] of jobs) if (s * 128 < LEN * rate) ctx.suspend((s * 128) / rate).then(() => { for (const f of fs) f(); ctx.resume(); });
  const buf = await ctx.startRendering(), L = buf.getChannelData(0), Rr = buf.getChannelData(1), o = new Int16Array(L.length * 2); let peak = 0; for (let i = 0; i < L.length; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(Rr[i])); const g = 0.9 / peak; for (let i = 0; i < L.length; i++) { o[i * 2] = L[i] * g * 32767; o[i * 2 + 1] = Rr[i] * g * 32767; }
  let s = ''; const u = new Uint8Array(o.buffer); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s);
}, [code, events, LEN]); await b.close(); fs.writeFileSync(`${TMP}/sound.pcm`, Buffer.from(pcm, 'base64'));
const snd = ['-f', 's16le', '-ar', '48000', '-ac', '2', '-i', `${TMP}/sound.pcm`], tail = `lowpass=f=9000,afade=t=in:d=1.5,afade=t=out:st=${(LEN - 2.5).toFixed(2)}:d=2.5`, norm = 'loudnorm=I=-16:TP=-1.5:LRA=11';
const probe = spawnSync('ffmpeg', ['-hide_banner', ...snd, '-af', `${tail},${norm}:print_format=json`, '-f', 'null', '-'], { encoding: 'utf8' }), q = JSON.parse(/\{[^{}]*"input_i"[^{}]*\}/.exec(probe.stderr)[0]);
let last = '0:v', graph = ''; for (let i = 1; i < CUT.length; i++) { graph += `[${last}][${i}:v]xfade=transition=fade:duration=${FADE}:offset=${START[i].toFixed(3)}[x${i}];`; last = 'x' + i; }
graph += `[${last}]fade=t=in:d=1,fade=t=out:st=${(LEN - 1.4).toFixed(2)}:d=1.4,format=yuv420p[v];[${CUT.length}:a]${tail},${norm}:measured_I=${q.input_i}:measured_TP=${q.input_tp}:measured_LRA=${q.input_lra}:measured_thresh=${q.input_thresh}:offset=${q.target_offset}:linear=true,aresample=48000[a]`;
const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...CUT.flatMap(([n]) => ['-i', `${TMP}/${n}.mp4`]), ...snd, '-filter_complex', graph, '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-maxrate', '14M', '-bufsize', '28M', '-profile:v', 'high', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-r', '60', '-g', '120', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', OUT], { stdio: 'inherit' });
console.log(r.status ? 'failed' : `${OUT}: ${CUT.length} places, ${LEN.toFixed(1)} s`);
