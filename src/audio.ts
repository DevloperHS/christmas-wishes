// All sound is made here, live. A slow original music-box tune that gains an instrument with every gift.
export function createAudio() {
  let c: AudioContext | null = null, out: GainNode, music: GainNode, fx: GainNode, noise: AudioBuffer, muted = false, layers = 0, end = false, next = 0, beat = 0, timer = 0;
  const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);
  const env = (g: GainNode, t: number, a: number, peak: number, d: number) => { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
  const tone = (f: number, t: number, d: number, v: number, type: OscillatorType = 'sine', to: AudioNode = music, a = 0.005) => { const o = c!.createOscillator(), g = c!.createGain(); o.type = type; o.frequency.value = f; env(g, t, a, v, d); o.connect(g).connect(to); o.start(t); o.stop(t + a + d + 0.05); return o; };
  const hiss = (t: number, d: number, v: number, f: number, q: number, type: BiquadFilterType = 'bandpass', to: AudioNode = fx, a = 0.004) => { const s = c!.createBufferSource(), b = c!.createBiquadFilter(), g = c!.createGain(); s.buffer = noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; env(g, t, a, v, d); s.connect(b).connect(g).connect(to); s.start(t, Math.random() * 1.5); s.stop(t + a + d + 0.05); return b; };
  const box = (m: number, t: number, v: number) => { const f = hz(m); tone(f, t, 1.7, v); tone(f * 2.003, t, 0.9, v * 0.32); tone(f * 5.41, t, 0.18, v * 0.14); };
  // [beat, note] in F, 8 bars of 4
  const tune = [[0, 72], [1, 77], [1.5, 79], [2, 81], [3.5, 79], [4, 77], [5, 74], [6, 77], [8, 70], [9, 74], [9.5, 77], [10, 79], [11.5, 77], [12, 76], [13, 72], [14, 79], [16, 81], [17, 79], [17.5, 77], [18, 84], [19.5, 81], [20, 82], [21, 77], [22, 74], [24, 79], [25, 77], [25.5, 74], [26, 76], [27, 72], [28, 77], [30, 84]];
  const chords = [[53, 57, 60], [50, 53, 57], [46, 50, 53], [48, 52, 55], [53, 57, 60], [46, 50, 53], [48, 52, 55], [53, 57, 60]], spb = 0.72;
  const sched = () => { if (!c) return; while (next < c.currentTime + 0.35) { const b = beat % 32, bar = Math.floor(b / 4), ch = chords[bar], t = Math.max(next, c.currentTime + 0.01);
    if (Number.isInteger(b)) { if (layers >= 1 && b % 2 === 0) tone(hz(ch[b % 4 ? 2 : 0] - 12), t, 1.2, 0.13, 'triangle', music, 0.02);
      if (layers >= 2 && b % 4 === 0) for (const n of ch) { tone(hz(n + 12), t, 3, 0.022, 'triangle', music, 0.7); tone(hz(n + 12) * 1.004, t, 3, 0.018, 'sawtooth', lp, 0.8); }
      if (layers >= 4) { hiss(t, 0.09, 0.05, 7600, 5, 'bandpass', music); hiss(t + spb / 2, 0.06, 0.028, 8600, 5, 'bandpass', music); }
      if (end && b % 4 === 0) { for (const n of ch) tone(hz(n + 24), t, 2.8, 0.02, 'sawtooth', lp, 0.5); tone(hz(ch[0] - 12), t, 2.4, 0.1, 'sine', music, 0.03); } }
    if (layers >= 3) box(ch[[0, 1, 2, 1][(b * 2) % 4 | 0]] + 24, t, 0.028);
    for (const [k, n] of tune) if (k === b) { box(n, t, 0.12); if (end) box(n + 12, t, 0.05); }
    beat += 0.5; next += spb / 2; } };
  let lp: BiquadFilterNode;
  const later = (f: () => void) => { if (c && !muted) f(); };
  return {
    start() {
      if (c) { c.resume(); return; } const AC = window.AudioContext || (window as any).webkitAudioContext; if (!AC) return; try { c = new AC(); } catch { return; }
      out = c.createGain(); out.gain.value = muted ? 0 : 0.8; const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; out.connect(comp).connect(c.destination); music = c.createGain(); music.gain.value = 0.85; fx = c.createGain(); fx.gain.value = 0.9; fx.connect(out); music.connect(out);
      const dl = c.createDelay(1), fb = c.createGain(), wet = c.createGain(); dl.delayTime.value = 0.36; fb.gain.value = 0.32; wet.gain.value = 0.28; music.connect(dl); dl.connect(fb).connect(dl); dl.connect(wet).connect(out); lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(music);
      noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const w = c.createBufferSource(), wf = c.createBiquadFilter(), wg = c.createGain(), lfo = c.createOscillator(), lg = c.createGain(); w.buffer = noise; w.loop = true; wf.type = 'bandpass'; wf.frequency.value = 420; wf.Q.value = 0.7; wg.gain.value = 0.03; lfo.frequency.value = 0.09; lg.gain.value = 170; lfo.connect(lg).connect(wf.frequency); w.connect(wf).connect(wg).connect(out); w.start(); lfo.start();
      next = c.currentTime + 0.25; timer = window.setInterval(sched, 90); void timer;
    },
    mute(m: boolean) { muted = m; if (c) out.gain.setTargetAtTime(m ? 0 : 0.8, c.currentTime, 0.05); }, sleep(s: boolean) { if (c) s ? c.suspend() : c.resume(); }, set(n: number, e = false) { layers = n; end = e; },
    step() { later(() => { const t = c!.currentTime; hiss(t, 0.09, 0.075, 1500 + Math.random() * 700, 0.8); hiss(t + 0.03, 0.07, 0.05, 3300 + Math.random() * 900, 1.2); }); },
    pop(i: number) { later(() => { const t = c!.currentTime; const o = tone(300, t, 0.12, 0.22, 'sine', fx); o.frequency.exponentialRampToValueAtTime(900, t + 0.08); [0, 4, 7, 12, 16].forEach((k, j) => box(77 + k + (i > 3 ? 5 : 0), t + 0.08 + j * 0.075, 0.075)); }); },
    nope() { later(() => { const t = c!.currentTime; tone(210, t, 0.1, 0.09, 'triangle', fx); tone(175, t + 0.13, 0.14, 0.09, 'triangle', fx); }); }, ready() { later(() => { const t = c!.currentTime; [0, 7, 12, 19, 24].forEach((k, j) => box(72 + k, t + j * 0.12, 0.07)); }); },
    whistle(d: number) { later(() => { const t = c!.currentTime, o = tone(700, t, d, 0.012, 'sine', fx, 0.05); o.frequency.exponentialRampToValueAtTime(1900, t + d); }); },
    boom(big: number, crackle: boolean) { later(() => { const t = c!.currentTime + 0.05; const o = tone(95, t, 0.5, 0.17 * big, 'sine', fx); o.frequency.exponentialRampToValueAtTime(38, t + 0.4); hiss(t, 0.4, 0.07 * big, 520, 0.5, 'lowpass'); if (crackle) for (let i = 0; i < 12; i++) hiss(t + 0.3 + Math.random() * 0.8, 0.018, 0.03, 3800 + Math.random() * 2500, 2); }); },
    toot() { later(() => { const t = c!.currentTime; for (const f of [622, 740, 932]) tone(f, t, 0.45, 0.012, 'triangle', fx, 0.06); }); },
  };
}
