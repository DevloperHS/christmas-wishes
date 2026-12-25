// The video for X, drawn frame by frame from the real game, so it is smooth however slow this machine is.
//   node tools/video.mjs stills            three small pictures of every shot -> shots/v-*.jpg
//   node tools/video.mjs                   1920x1080, 60 fps, with the game's own sound -> media/christmas-wishes-x.mp4
import { chromium } from 'playwright'; import fs from 'fs'; import { spawn, spawnSync } from 'child_process'; import { stripTypeScriptTypes } from 'module';
const stills = process.argv[2] === 'stills', only = (process.argv[3] || '').split(',').filter(Boolean), FPS = 60, TMP = 'shots/video', OUT = 'media/christmas-wishes-x.mp4', NAME = 'Priya', LINK = 'christmas-wishes-theta.vercel.app';
// [name, seconds, words on screen]. Best moment first, a new shot about every 3 s, nothing twice, bright and wide at the end.
export const CUT = [['wishes', 3.4], ['jog', 3, 'A Christmas card you can play'], ['planet', 3.2, 'Santa has a whole tiny planet'], ['gift', 4.4, 'Find five gifts'], ['crackers', 3.2], ['pond', 3], ['make', 3.8], ['open', 2.6], ['deer', 2.3], ['train', 2.8], ['tree', 3], ['end', 5.2]];
const LEN = CUT.reduce((a, c) => a + c[1], 0);
fs.mkdirSync(TMP, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
async function open(shot, cap) {
  const ui = shot === 'make' || shot === 'open', w = ui ? 768 : 960, p = await b.newPage({ viewport: { width: w, height: (w * 9) / 16 }, deviceScaleFactor: (stills ? 960 : 1920) / w }); // bigger words when the page itself is the subject
   p.on('pageerror', (e) => console.log(shot, e.message));
  await p.addInitScript(() => { window.requestAnimationFrame = () => 0; let s = 7; Math.random = () => ((s = (s * 16807) % 2147483647) / 2147483647); try { delete Navigator.prototype.share; } catch {} });
  await p.goto('file://' + process.cwd() + '/dist/index.html' + (['make'].includes(shot) ? '' : '#card-' + Buffer.from(JSON.stringify([NAME])).toString('base64').replace(/=+$/, '')));
  await p.evaluate(([shot, cap, NAME, LINK]) => {
    const T = __tnp, V = T.n.constructor, $ = (i) => document.getElementById(i), Z = T.world.Z, R = 14, sat = (x) => Math.min(1, Math.max(0, x)), ease = (x) => { x = sat(x); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
    const css = document.createElement('style'); css.textContent = `*{transition:none!important;animation-play-state:paused!important;caret-color:transparent!important}#fps,#zoom,.hint,#mute,#hud${shot === 'make' || shot === 'open' ? '' : ',.ui'}{display:none!important}
      #cap{position:fixed;left:0;right:0;bottom:44px;z-index:9;text-align:center;color:#fff;font:800 30px/1.2 ui-rounded,"SF Pro Rounded",Nunito,"Arial Rounded MT Bold",Roboto,system-ui,sans-serif;text-shadow:0 2px 3px #050a26cc,0 0 22px #050a26}#cap.top{bottom:auto;top:52px;font-size:42px}#cap small{display:block;margin-top:12px;font-size:25px;color:#ffe2a6}`; document.head.append(css);
    const capEl = document.createElement('div'); capEl.id = 'cap'; document.body.append(capEl); if (cap) capEl.textContent = cap;
    // the log of sounds, played back later by the same sound code
    const ev = []; let now = 0; for (const k of ['step', 'pop', 'nope', 'ready', 'whistle', 'boom', 'toot']) T.audio[k] = (...a) => ev.push([now, k, a]);
    const run = (s) => { for (let i = 0; i < Math.round(s * 60); i++) T.step(1 / 60); }, on = (z, x, y) => Z[z].c.clone().multiplyScalar(R).addScaledVector(Z[z].X, x).addScaledVector(Z[z].Z, y).normalize();
    const put = (z, x, y, tx, ty) => { const d = on(z, x, y); T.goto(d, on(z, tx, ty).sub(d)); }, begin = () => { $('open').click(); $('go').click(); run(4); }, glow = () => { T.U.uLit.value = [1, 1, 1, 1, 0.1, 1, 0]; };
    const finish = (tE) => { for (let i = 0; i < 5; i++) { T.goto(T.gifts[i], T.camF); run(i < 4 ? 0.7 : 0.02); } run(tE); };
    // a hand-made camera: position and target given around Santa (or any point) as forward, side, up
    const up = new V(), F = new V(), S = new V(), at = (o, f, s, u) => o.clone().addScaledVector(F, f).addScaledVector(S, s).addScaledVector(up, u);
    const view = (pos, look, u, fov = 42) => { T.cam.fov = fov; T.cam.updateProjectionMatrix(); T.cam.position.copy(pos); T.cam.up.copy(u); T.cam.lookAt(look); T.cam.updateMatrixWorld(); T.sky.update(0, u, 0, look.clone().lerp(pos, 0.35)); };
    const basis = (f) => { up.copy(T.n); F.copy(f).addScaledVector(up, -f.dot(up)).normalize(); S.crossVectors(F, up); }, santa = () => T.santa.root.position.clone(), hide = () => { T.wordP().visible = T.nameP().visible = false; };
    let f0, el; const smooth = (v, k) => { f0 ??= v.clone(); return f0.lerp(v, k).normalize(); };
    // the most open way to walk from here, so nothing gets between the camera and Santa
    const openWay = (o, side) => { const u = o.clone().normalize(), e = new V(0.3, 0.5, 0.8).cross(u).normalize(); let best = null, bd = -1; for (let k = 0; k < 24; k++) { const f = e.clone().applyAxisAngle(u, (k * Math.PI) / 12), r = new V().crossVectors(f, u); let d = 9; for (let i = 0; i <= 8; i++) for (const c of [0, side * 0.5, side]) { const q = o.clone().addScaledVector(f, i).addScaledVector(r, c).normalize(); for (const t of T.tall) d = Math.min(d, q.angleTo(t.up) * R - t.r); for (const t of T.colliders) if (c === 0) d = Math.min(d, (q.angleTo(t.d) - t.a) * R + 0.3); } if (d > bd) { bd = d; best = f; } } return best; };
    const shots = {
      wishes: { go() { begin(); finish(11.2); } },
      jog: { go() { begin(); glow(); put(0, -0.1, 1.5, -0.5, 9); T.inp.y = 0.5; run(0.5); }, cam(t) { basis(smooth(T.face, 0.05)); view(at(santa(), 3.6, mix(1.9, 0.5, ease(t / 3)), 1.05), at(santa(), 0, 0, 1.25), up, 48); } },
      planet: { go() { begin(); glow(); put(1, 0.4, 7.6, 0, 0); T.inp.y = 0.9; run(0.3); }, move(t) { T.inp.zoom = t > 0.45 ? 1 : 0; T.inp.y = t > 0.9 ? 0.35 : 0.9; } },
      gift: { go() { begin(); put(0, 0.4, 7.2, 0.4, 2); T.inp.y = 0.9; run(0.35); }, move(t) { if (t > 0.95) T.inp.y = 0; } },
      crackers: { go() { begin(); finish(8.3); }, cam(t) { hide(); const c = T.cam.position.clone(), l = Math.hypot(c.x, c.y, c.z), q = new V(0, 0, 1).applyQuaternion(T.cam.quaternion), r = new V(1, 0, 0).applyQuaternion(T.cam.quaternion), u = new V(0, 1, 0).applyQuaternion(T.cam.quaternion), top = T.n.clone().multiplyScalar(R); view(top.clone().addScaledVector(q, 38 - t).addScaledVector(r, -12 + t * 1.6).addScaledVector(u, 1.5), top.clone().addScaledVector(u, 13), u, 60); void l; } },
      pond: { go() { begin(); glow(); put(2, 0.2, 3.0, 0, 0); T.inp.y = 0.3; run(0.25); }, move(t) { if (t > 2.1) T.inp.y = 0; }, cam(t) { basis(Z[2].Z.clone().negate()); const o = Z[2].c.clone().multiplyScalar(R); view(at(o, 0.4 - t * 0.25, 3.3, 1.15), at(o, -0.75 + t * 0.12, 0, 1.0), up, 58); } },
      make: { go() { run(1); $('make').click(); run(1.6); capEl.classList.add('gone'); }, move(t) { const i = $('m-to'), k = Math.floor((t - 0.45) / 0.17), v = NAME.slice(0, Math.max(0, k)); if (i.value !== v) { i.value = v; i.dispatchEvent(new Event('input')); } if (t > 2.05 && !el) { el = 1; navigator.clipboard.writeText = async () => {}; $('m-share').style.transform = 'translateY(2px) scale(.96)'; } if (t > 2.2 && el === 1) { el = 2; $('m-share').style.transform = ''; $('m-share').click(); $('m-link').value = 'https://' + LINK + '/#card'; } if (el === 2) $('m-link').value = 'https://' + LINK + '/#card'; } },
      open: { go() { run(0.7); }, move(t) { if (t > 2.35) $('open').style.transform = 'translateY(2px) scale(.95)'; } },
      deer: { go() { begin(); glow(); put(3, -0.6, 2.4, -2, 1.9); T.inp.y = 0; run(2.4); const f = openWay(T.n.clone().multiplyScalar(R), 4.4); T.goto(T.n.clone(), f); T.inp.y = 0.6; run(2.5); T.inp.y = 0.3; run(0.45); }, cam(t) { basis(smooth(T.face, 0.05)); const m = santa().lerp(T.deer.root.position, 0.5); view(at(m, 1.5 - t * 0.2, 2.9, 1.3), at(m, 0.1, 0, 0.95), up, 66); } },
      train: { go() { begin(); glow(); const e = (this.e = T.scene.children.filter((o) => o.isMesh && !o.matrixAutoUpdate)[0]); const p = new V().setFromMatrixPosition(e.matrix), f = new V().setFromMatrixColumn(e.matrix, 0), s = new V().setFromMatrixColumn(e.matrix, 2); this.s = s.clone(); this.f = f.clone(); T.goto(p.clone().addScaledVector(f, 8.4).addScaledVector(s, -2.6).normalize(), s.clone().negate()); T.face.copy(s); T.inp.y = 0; run(1.5); this.p = p.clone().addScaledVector(f, 7.6).addScaledVector(s, 3.2).normalize().multiplyScalar(R + 1.15); }, cam(t) { const p = new V().setFromMatrixPosition(this.e.matrix); view(this.p, p.clone().addScaledVector(p.clone().normalize(), 0.7), this.p.clone().normalize(), 50); } },
      tree: { go() { begin(); finish(0.45); }, cam(t) { hide(); const o = Z[4].c.clone().multiplyScalar(R); basis(Z[4].Z); view(at(o, 8.5 - t * 0.3, 6.6 - t * 0.8, 0.9 + t * 0.15), at(o, 0, 0, 3.7), up, 54); } },
      end: { go() { begin(); finish(17); }, cam(t) { hide(); const q = new V(0, 0, 1).applyQuaternion(T.cam.quaternion), r = new V(1, 0, 0).applyQuaternion(T.cam.quaternion), u = new V(0, 1, 0).applyQuaternion(T.cam.quaternion), a = 0.5 - t * 0.05; view(new V().addScaledVector(q, Math.cos(a) * 68).addScaledVector(r, Math.sin(a) * 68).addScaledVector(u, 20), new V().addScaledVector(u, 11), u, 42); capEl.className = 'top'; capEl.innerHTML = 'Make one for someone<small>' + LINK + '</small>'; capEl.style.opacity = ease((t - 0.2) / 0.5); } },
    };
    const s = shots[shot]; s.go(); ev.length = 0; $('title').style.display = shot === 'open' ? '' : 'none';
    window.__frame = (t, dt, show = true) => { now = t; s.move?.(t); T.step(dt); s.cam?.(t); if (shot !== 'gift') T.smoke.mesh.visible = false; if (cap) capEl.style.opacity = ease((t - 0.15) / 0.35); if (show) T.draw(); for (const a of document.getAnimations()) a.currentTime = t * 1000; };
    window.__ev = () => ev;
  }, [shot, cap, NAME, LINK]);
  return p;
}
if (stills) {
  for (const [name, len, cap] of CUT) { if (only.length && !only.includes(name)) continue; const p = await open(name, cap); let i = 0; for (let k = 0; k < 3; k++) { const to = Math.round(len * [0.05, 0.5, 0.97][k] * 60); await p.evaluate(([a, b]) => { for (; a <= b; a++) __frame(a / 60, 1 / 60, a === b); }, [i, to]); i = to + 1; await p.screenshot({ path: `shots/v-${name}-${k}.jpg`, type: 'jpeg', quality: 88 }); } await p.close(); }
  await b.close(); process.exit(0);
}
// pictures: every frame of every shot; a finished shot is kept, so a stopped run carries on
for (const [name, len, cap] of CUT) {
  const file = `${TMP}/${name}.mp4`; if (fs.existsSync(file) && (!only.length || !only.includes(name))) continue; const t0 = Date.now(), p = await open(name, cap), N = Math.round(len * FPS);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', file + '.part.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < N; i++) { await p.evaluate((i) => __frame(i / 60, 1 / 60), i); const jpg = await p.screenshot({ type: 'jpeg', quality: 96, timeout: 120000 }); if (!ff.stdin.write(jpg)) await new Promise((r) => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r)); fs.writeFileSync(`${TMP}/${name}.json`, JSON.stringify(await p.evaluate(() => __ev()))); fs.renameSync(file + '.part.mp4', file); await p.close(); console.log(name, N, 'frames', ((Date.now() - t0) / 1000).toFixed(0) + ' s');
}
// sound: the game's own sound code, run through an offline mixer with every step, pop and cracker at its frame
const code = stripTypeScriptTypes(fs.readFileSync('src/audio.ts', 'utf8')).replace('export function', 'function');
const LAYERS = { wishes: [5, true], jog: [1], planet: [2], gift: [3], crackers: [5, true], pond: [3], make: [2], open: [3], deer: [4], train: [4], tree: [4], end: [5, true] }, events = []; let at = 0;
for (const [name, len] of CUT) { events.push([at, 'set', LAYERS[name]]); for (const [t, k, a] of JSON.parse(fs.readFileSync(`${TMP}/${name}.json`))) events.push([at + t, k, a]); if (name === 'train') events.push([at + 0.5, 'toot', []]); at += len; }
const p = await b.newPage(), wav = await p.evaluate(async ([code, events, LEN]) => {
  const rate = 48000, ctx = new OfflineAudioContext(2, Math.ceil(LEN * rate), rate); let tick; window.AudioContext = function () { return ctx; }; window.setInterval = (f) => { tick = f; return 1; };
  const audio = new Function(code + ';return createAudio')()(); audio.start(); const slot = (t) => Math.max(1, Math.round((t * rate) / 128)), jobs = new Map(), add = (s, f) => (jobs.has(s) ? jobs.get(s) : jobs.set(s, []).get(s)).push(f);
  audio.set(5, true); tick(); for (const [t, k, a] of events) add(slot(t), () => audio[k](...a)); for (let t = 0.09; t < LEN; t += 0.09) add(slot(t), () => tick());
  for (const [s, fs] of jobs) if (s * 128 < LEN * rate) ctx.suspend((s * 128) / rate).then(() => { for (const f of fs) f(); ctx.resume(); });
  const buf = await ctx.startRendering(), L = buf.getChannelData(0), Rr = buf.getChannelData(1), o = new Int16Array(L.length * 2); let peak = 0; for (let i = 0; i < L.length; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(Rr[i])); const g = 0.9 / peak; for (let i = 0; i < L.length; i++) { o[i * 2] = L[i] * g * 32767; o[i * 2 + 1] = Rr[i] * g * 32767; }
  let s = ''; const u = new Uint8Array(o.buffer); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s);
}, [code, events, LEN]); await b.close(); fs.writeFileSync(`${TMP}/sound.pcm`, Buffer.from(wav, 'base64'));
fs.writeFileSync(`${TMP}/list.txt`, CUT.map(([n]) => `file '${n}.mp4'`).join('\n'));
const snd = ['-f', 's16le', '-ar', '48000', '-ac', '2', '-i', `${TMP}/sound.pcm`], tail = `afade=t=in:d=0.03,afade=t=out:st=${(LEN - 1).toFixed(2)}:d=1`, probe = spawnSync('ffmpeg', ['-hide_banner', ...snd, '-af', `${tail},loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json`, '-f', 'null', '-'], { encoding: 'utf8' }), q = JSON.parse(/\{[^{}]*"input_i"[^{}]*\}/.exec(probe.stderr)[0]);
const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', `${TMP}/list.txt`, ...snd, '-af', `${tail},loudnorm=I=-14:TP=-1.2:LRA=11:measured_I=${q.input_i}:measured_TP=${q.input_tp}:measured_LRA=${q.input_lra}:measured_thresh=${q.input_thresh}:offset=${q.target_offset}:linear=true,aresample=48000`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-maxrate', '16M', '-bufsize', '32M', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-r', '60', '-g', '120', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', OUT], { stdio: 'inherit' });
console.log(r.status ? 'failed' : `${OUT}: ${CUT.length} shots, ${LEN.toFixed(1)} s`);
