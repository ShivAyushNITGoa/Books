import voUrl from "../assets/vo-demo.mp3";
import { AB_SEGS } from "./abacusLogic";
import { SHOTS } from "./director";
import { FILM, rng, sstep } from "./util";

/**
 * Procedural score + sound design, rendered offline into a stereo buffer.
 * Voice-over is mixed on top (ducking baked in). The same mix is used for
 * live preview and — when approved — the final export.
 */
const SR = 44100;
const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

function noiseBuffer(ctx: BaseAudioContext, secs: number, seed = 1) {
  const b = ctx.createBuffer(1, Math.floor(secs * SR), SR);
  const d = b.getChannelData(0);
  const r = rng(seed);
  for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1;
  return b;
}

export async function renderScore(): Promise<AudioBuffer> {
  const dur = FILM.duration;
  const ctx = new OfflineAudioContext(2, Math.ceil(dur * SR), SR);
  const master = ctx.createGain();
  master.gain.value = 0.9;
  master.connect(ctx.destination);
  const music = ctx.createGain();
  music.connect(master);
  const sfx = ctx.createGain();
  sfx.gain.value = 0.8;
  sfx.connect(master);
  // music ducking against the voice-over (VO is almost continuous; swell in the gaps)
  music.gain.setValueAtTime(0.5, 0);
  const swells: [number, number, number][] = [
    [0, 0.5, 0.5],
    [23.6, 0.95, 0.9],
    [28.7, 1.0, 0.9],
    [30.2, 0.5, 0.5],
    [86.9, 0.9, 0.7],
    [90, 0.9, 0.9],
  ];
  swells.forEach(([t, g]) => music.gain.linearRampToValueAtTime(g, t));
  const noise = noiseBuffer(ctx, 3, 7);

  const tone = (type: OscillatorType, f: number, t0: number, len: number, vol: number, dest: AudioNode, a = 0.02, rel = 0.3, pan = 0) => {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = f;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + len + rel);
    const p = ctx.createStereoPanner();
    p.pan.value = pan;
    o.connect(g).connect(p).connect(dest);
    o.start(t0);
    o.stop(t0 + len + rel + 0.05);
  };
  const pluck = (f: number, t0: number, vol: number, pan = 0) => {
    tone("triangle", f, t0, 0.05, vol, music, 0.004, 0.9, pan);
    tone("sine", f * 2, t0, 0.03, vol * 0.4, music, 0.004, 0.5, pan);
  };
  const hit = (t0: number, vol: number, f0 = 120, f1 = 45, len = 0.35) => {
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(f0, t0);
    o.frequency.exponentialRampToValueAtTime(f1, t0 + len);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
    o.connect(g).connect(music);
    o.start(t0);
    o.stop(t0 + len + 0.05);
    const n = ctx.createBufferSource();
    n.buffer = noise;
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = 900;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(vol * 0.35, t0);
    ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.08);
    n.connect(f).connect(ng).connect(music);
    n.start(t0, Math.random() * 1.5);
    n.stop(t0 + 0.12);
  };
  const burst = (t0: number, len: number, f0: number, f1: number, vol: number, q = 1, type: BiquadFilterType = "bandpass", dest: AudioNode = sfx, attack = 0.02) => {
    const n = ctx.createBufferSource();
    n.buffer = noise;
    n.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(f0, t0);
    f.frequency.exponentialRampToValueAtTime(f1, t0 + len);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
    n.connect(f).connect(g).connect(dest);
    n.start(t0, Math.random() * 1.5);
    n.stop(t0 + len + 0.05);
  };
  const click = (t0: number, vol = 0.25, f = 2400) => burst(t0, 0.035, f, f * 0.7, vol, 4, "bandpass", sfx, 0.001);
  const pad = (notes: number[], t0: number, len: number, vol: number, cut = 1100) => {
    notes.forEach((m, i) => {
      for (const det of [-6, 5]) {
        const o = ctx.createOscillator();
        o.type = "sawtooth";
        o.frequency.value = mtof(m);
        o.detune.value = det + i * 2;
        const f = ctx.createBiquadFilter();
        f.type = "lowpass";
        f.frequency.value = cut;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, t0);
        g.gain.linearRampToValueAtTime(vol, t0 + len * 0.35);
        g.gain.linearRampToValueAtTime(0.0001, t0 + len);
        const p = ctx.createStereoPanner();
        p.pan.value = (i - 1) * 0.3;
        o.connect(f).connect(g).connect(p).connect(music);
        o.start(t0);
        o.stop(t0 + len + 0.1);
      }
    });
  };

  /* ===== 0–11.4 modern: sub drone + electronic pulses ===== */
  tone("sine", 55, 0, 11.6, 0.35, music, 1.5, 0.8);
  pad([50, 57, 62], 0, 11.6, 0.012, 700);
  const pent = [62, 65, 67, 69, 72, 74];
  for (let t = 1.0; t < 11.3; t += 0.25) tone("sine", mtof(pent[Math.floor(t * 4) % 6] + 12), t, 0.04, 0.03 + 0.02 * sstep(2, 9, t), music, 0.003, 0.2, ((t * 7) % 2) - 1);
  burst(9.9, 1.5, 300, 6000, 0.35, 0.8, "bandpass", sfx, 1.2);
  hit(11.4, 0.9, 160, 40, 0.8);

  /* ===== 11.4–24 ancient: frame drum + lyre + mechanical ticks ===== */
  const ancient = [50, 53, 55, 57, 60, 62]; // D phrygian-ish
  pad([50, 57, 65], 11.4, 12, 0.012, 900);
  for (let t = 11.4; t < 23.9; t += 0.75) {
    hit(t, 0.28, 110, 55, 0.3);
    if (Math.round((t - 11.4) / 0.75) % 4 === 2) hit(t + 0.375, 0.12, 180, 90, 0.15);
  }
  const phrase = [0, 2, 3, 2, 4, 3, 2, 0];
  for (let i = 0; i < 24; i++) pluck(mtof(ancient[phrase[i % 8]] + 12), 12.0 + i * 0.5, 0.09, Math.sin(i) * 0.4);
  for (let t = 11.5; t < 24; t += 0.18) click(t, 0.05 + 0.05 * sstep(19.8, 21.5, t), 3000 + (t % 0.5) * 2000);
  burst(11.3, 0.35, 8000, 500, 0.4, 0.7, "bandpass", sfx, 0.01);
  burst(16.8, 0.4, 200, 4000, 0.2, 1);
  tone("sine", 5, 17, 0.1, 0.0, music);

  /* ===== 23.9–28.9 timeline corridor: riser ===== */
  burst(23.6, 5.3, 200, 9000, 0.55, 0.9, "bandpass", sfx, 4.5);
  for (let i = 0; i < 16; i++) tone("sawtooth", mtof(38 + i * 1.5 + 12), 23.9 + i * 0.3, 0.2, 0.025, music, 0.02, 0.5, Math.sin(i));
  [24.9, 26.1, 27.0, 27.7, 28.3].forEach((t, i) => burst(t - 0.2, 0.5, 400, 3000 + i * 800, 0.22, 1.2));
  hit(28.9, 1.3, 220, 35, 1.2);
  burst(28.9, 2.5, 6000, 300, 0.5, 0.6, "bandpass", sfx, 0.01);

  /* ===== 28.9–71.5 market & abacus: warm strings, drums, murmur ===== */
  const chords = [
    [50, 57, 62, 65],
    [46, 53, 58, 62],
    [48, 55, 60, 64],
    [43, 55, 59, 62],
  ];
  for (let b = 0; b < 6; b++) pad(chords[b % 4], 29 + b * 7, 8, 0.01, 1400);
  for (let t = 29; t < 71.5; t += 0.75) {
    hit(t, 0.17, 100, 55, 0.28);
    if (Math.round((t - 29) / 0.75) % 2 === 1) hit(t, 0.07, 220, 140, 0.1);
  }
  for (let i = 0; i < 80; i++) pluck(mtof(ancient[phrase[(i * 3) % 8]] + (i % 5 === 0 ? 24 : 12)), 31 + i * 0.5, 0.06, Math.sin(i * 1.3) * 0.5);
  // market murmur
  const murmur = ctx.createGain();
  murmur.gain.value = 0;
  murmur.gain.linearRampToValueAtTime(0.05, 31);
  murmur.gain.setValueAtTime(0.05, 41);
  murmur.gain.linearRampToValueAtTime(0.0, 71.5);
  murmur.connect(sfx);
  const mn = ctx.createBufferSource();
  mn.buffer = noise;
  mn.loop = true;
  const mf = ctx.createBiquadFilter();
  mf.type = "bandpass";
  mf.frequency.value = 650;
  mf.Q.value = 0.6;
  mn.connect(mf).connect(murmur);
  mn.start(29);
  mn.stop(71.6);
  [34.3, 35.95, 36.75, 37.45, 45.0, 46.3, 47.2, 48.0, 49.2, 54.1, 55.35, 56.6].forEach((t) => burst(t - 0.08, 0.22, 300, 5000, 0.16, 1.2));
  // clunks for the keywords
  [36.0, 36.8, 37.5].forEach((t) => hit(t, 0.35, 260, 90, 0.25));
  // abacus beads
  AB_SEGS.forEach((s) => {
    for (let t = s.t0; t < s.t1; t += 0.11 + ((t * 13) % 0.07)) click(t, 0.3, 1800 + ((t * 977) % 1200));
  });
  [35.95, 56.9].forEach((t) => [0, 0.08, 0.15].forEach((d) => click(t + d, 0.22)));
  // coins at the pay moment
  [69.9, 70.05, 70.22, 70.4].forEach((t, i) => tone("sine", 2800 + i * 330, t, 0.03, 0.06, sfx, 0.001, 0.25));
  // brain overload: dissonant cluster
  pad([49, 50, 56, 57], 52.2, 2.2, 0.01, 900);

  /* ===== 71.5–80.3 globe: mysterious pad + bells ===== */
  pad([45, 52, 57, 60], 71.5, 9, 0.011, 800);
  [72.6, 76.0, 76.62, 77.24, 77.86].forEach((t, i) => {
    tone("sine", mtof(81 + i * 2), t, 0.1, 0.1, sfx, 0.003, 1.4, i * 0.4 - 0.8);
    tone("sine", mtof(93 + i * 2), t, 0.1, 0.04, sfx, 0.003, 1.0, i * 0.4 - 0.8);
  });

  /* ===== 80.3–85.4 workshop: mechanical rhythm ===== */
  for (let t = 80.4; t < 85.4; t += 0.25) hit(t, 0.12, 400, 150, 0.06);
  for (let t = 80.4; t < 85.4; t += 0.125) click(t + 0.01, 0.05, 3500);
  for (let t = 81; t < 82.3; t += 0.05) click(t, 0.07, 700); // abacus slides
  for (let t = 82.7; t < 85.3; t += 0.1) click(t, 0.18, 2000 + (t % 0.3) * 3000);
  pad([50, 57, 62, 65], 82, 5, 0.012, 1200);

  /* ===== 85.4–90 sea: swell, splash, underwater ===== */
  burst(85.3, 2.2, 400, 2500, 0.25, 0.7, "bandpass", sfx, 1.5);
  pad([38, 45, 50, 53], 85.2, 5, 0.018, 700);
  tone("sine", 41, 85.4, 4.6, 0.38, music, 1.8, 1.0);
  burst(88.0, 0.9, 5000, 400, 0.65, 0.7, "bandpass", sfx, 0.01); // splash
  burst(88.05, 2.0, 1200, 120, 0.25, 0.8, "lowpass", sfx, 0.05);
  const uw = ctx.createBufferSource();
  uw.buffer = noise;
  uw.loop = true;
  const uf = ctx.createBiquadFilter();
  uf.type = "lowpass";
  uf.frequency.value = 350;
  const ug = ctx.createGain();
  ug.gain.setValueAtTime(0, 87.9);
  ug.gain.linearRampToValueAtTime(0.18, 88.6);
  ug.gain.linearRampToValueAtTime(0, 90);
  uw.connect(uf).connect(ug).connect(sfx);
  uw.start(87.9);
  uw.stop(90.1);
  for (let i = 0; i < 18; i++) tone("sine", 420 + Math.random() * 500, 88.4 + i * 0.09, 0.02, 0.025, sfx, 0.004, 0.2, Math.random() - 0.5); // bubbles
  [88.9, 89.15].forEach((t) => tone("sine", mtof(91), t, 0.1, 0.07, sfx, 0.003, 1.5));
  hit(89.2, 0.9, 90, 30, 1.2);

  /* ===== whips on hard cuts ===== */
  SHOTS.forEach((s) => {
    if (s.whipIn) burst(s.t0 - 0.06, 0.28, 500, 5000, 0.3, 0.8, "bandpass", sfx, 0.12);
  });
  return ctx.startRendering();
}

export async function loadVO(): Promise<AudioBuffer> {
  const ab = await (await fetch(voUrl)).arrayBuffer();
  const ctx = new OfflineAudioContext(1, 1, SR);
  return ctx.decodeAudioData(ab);
}

/** Final stereo mix (VO + score) — used by preview playback and the locked export. */
export async function mixdown(vo: AudioBuffer, score: AudioBuffer): Promise<AudioBuffer> {
  const ctx = new OfflineAudioContext(2, Math.ceil(FILM.duration * SR), SR);
  const a = ctx.createBufferSource();
  a.buffer = score;
  const ag = ctx.createGain();
  ag.gain.value = 0.62;
  a.connect(ag).connect(ctx.destination);
  a.start(0);
  const v = ctx.createBufferSource();
  v.buffer = vo;
  const vg = ctx.createGain();
  vg.gain.value = 1.0;
  const comp = ctx.createDynamicsCompressor();
  v.connect(vg).connect(comp).connect(ctx.destination);
  v.start(0);
  return ctx.startRendering();
}
