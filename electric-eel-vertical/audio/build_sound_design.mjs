#!/usr/bin/env node
/**
 * Comedic Sound Design + Playful Cartoon Science Score Synthesizer
 * Reads ../vo/timeline.json and ../vo/vo-master.wav, renders a rich stereo
 * music + 50-cue cartoon Foley/SFX bed with automatic VO ducking, and outputs
 * ../render/master-audio.m4a (AAC 192k, loudnorm -16 LUFS).
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const FF = "/home/user/.local/lib/python3.11/site-packages/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v9.0.2";

const timeline = JSON.parse(fs.readFileSync(path.join(ROOT, "vo/timeline.json"), "utf8"));
const SR = 44100;
const DUR = timeline.duration;
const N = Math.ceil(DUR * SR);
const B = timeline.beats;
const S = Object.fromEntries(timeline.sections.map((s) => [s.id, s]));

// Stereo buffers: music bed + SFX bus (kept separate so music ducks under VO while SFX punches clearly!)
const musL = new Float32Array(N);
const musR = new Float32Array(N);
const sfxL = new Float32Array(N);
const sfxR = new Float32Array(N);

// Deterministic PRNG for clean reproducible noise/sparks
let seed = 13374201;
function rand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 0xffffffff) * 2 - 1;
}

const TAU = Math.PI * 2;
const midi2hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

function addBuf(L, R, t0, dur, fn, pan = 0, gain = 1) {
  const i0 = Math.max(0, Math.floor(t0 * SR));
  const i1 = Math.min(N, Math.ceil((t0 + dur) * SR));
  const gL = gain * Math.cos((pan + 1) * Math.PI * 0.25);
  const gR = gain * Math.sin((pan + 1) * Math.PI * 0.25);
  for (let i = i0; i < i1; i++) {
    const dt = (i - i0) / SR;
    const v = fn(dt, dur);
    L[i] += v * gL;
    R[i] += v * gR;
  }
}

// ---------- MUSICAL INSTRUMENTS ----------
function addMarimba(t0, midi, dur = 0.22, gain = 0.16, pan = 0) {
  const f = midi2hz(midi);
  addBuf(musL, musR, t0, dur, (dt) => {
    const env = Math.min(1, dt / 0.004) * Math.exp(-dt * 11.5);
    return (
      Math.sin(TAU * f * dt) +
      0.24 * Math.sin(TAU * f * 4 * dt) * Math.exp(-dt * 28) +
      0.08 * Math.sin(TAU * f * 9.2 * dt) * Math.exp(-dt * 60)
    ) * env;
  }, pan, gain);
}

function addPizzBass(t0, midi, dur = 0.32, gain = 0.22, pan = 0) {
  const f = midi2hz(midi);
  addBuf(musL, musR, t0, dur, (dt) => {
    const env = Math.min(1, dt / 0.005) * Math.exp(-dt * 7.2);
    return (
      Math.sin(TAU * f * dt) +
      0.42 * Math.sin(TAU * f * 2 * dt) * Math.exp(-dt * 10) +
      0.16 * Math.sin(TAU * f * 3 * dt) * Math.exp(-dt * 16)
    ) * env;
  }, pan, gain);
}

function addVibe(t0, midi, dur = 0.9, gain = 0.11, pan = 0.2) {
  const f = midi2hz(midi);
  addBuf(musL, musR, t0, dur, (dt) => {
    const env = Math.min(1, dt / 0.006) * Math.exp(-dt * 2.8);
    const trem = 1 + 0.16 * Math.sin(TAU * 5.6 * dt);
    return (Math.sin(TAU * f * dt) + 0.18 * Math.sin(TAU * f * 3 * dt) * Math.exp(-dt * 14)) * env * trem;
  }, pan, gain);
}

function addKick(t0, gain = 0.18) {
  addBuf(musL, musR, t0, 0.14, (dt) => {
    const f = 46 + 98 * Math.exp(-dt * 38);
    const ph = TAU * (46 * dt + (98 / 38) * (1 - Math.exp(-dt * 38)));
    return Math.sin(ph) * Math.exp(-dt * 18);
  }, 0, gain);
}

function addShaker(t0, gain = 0.045, pan = 0.25) {
  let lp = 0;
  addBuf(musL, musR, t0, 0.055, (dt) => {
    const n = rand();
    lp = 0.35 * lp + 0.65 * n;
    const hp = n - lp;
    return hp * Math.min(1, dt / 0.003) * Math.exp(-dt * 55);
  }, pan, gain);
}

function addRim(t0, gain = 0.08, pan = -0.2) {
  addBuf(musL, musR, t0, 0.06, (dt) => {
    const env = Math.exp(-dt * 65);
    return (Math.sin(TAU * 920 * dt) * 0.6 + Math.sin(TAU * 1540 * dt) * 0.4 + rand() * 0.25) * env;
  }, pan, gain);
}

// ---------- COMEDIC SOUND EFFECTS ----------
function sfxZap(t0, dur = 0.55, gain = 0.48, pan = 0) {
  let y1 = 0, y2 = 0;
  addBuf(sfxL, sfxR, t0, dur, (dt) => {
    const env = Math.min(1, dt / 0.004) * Math.pow(Math.max(0, 1 - dt / dur), 1.4);
    // 120Hz + 180Hz electric buzz sawtooth
    const saw = ((dt * 118) % 1) * 2 - 1;
    const saw2 = ((dt * 237 + 0.2 * Math.sin(TAU * 35 * dt)) % 1) * 2 - 1;
    // Crackling spark bursts
    const burst = Math.sin(TAU * 43 * dt) > -0.2 ? 1 : 0.2;
    const n = rand();
    y1 = 0.7 * y1 + 0.3 * n;
    y2 = 0.92 * y2 + 0.08 * y1;
    const crackle = (n - y1) * 1.4 * burst;
    // Punchy electric sub-thump
    const thump = Math.sin(TAU * (120 * Math.exp(-dt * 20) + 45) * dt) * Math.exp(-dt * 14);
    return (0.35 * saw + 0.22 * saw2 + 0.55 * crackle + 0.45 * thump) * env;
  }, pan, gain);
}

function sfxSkeletonRattle(t0, gain = 0.30) {
  // Xylophone bone clatter!
  const notes = [84, 81, 88, 79, 86, 83, 91, 84];
  notes.forEach((m, idx) => {
    const f = midi2hz(m);
    addBuf(sfxL, sfxR, t0 + idx * 0.055, 0.09, (dt) => {
      const env = Math.min(1, dt / 0.002) * Math.exp(-dt * 34);
      return (Math.sin(TAU * f * dt) + 0.35 * Math.sin(TAU * f * 2.98 * dt)) * env;
    }, (idx % 2 === 0 ? -0.3 : 0.3), gain);
  });
}

function sfxBoing(t0, fStart = 170, fEnd = 520, dur = 0.36, gain = 0.36, pan = 0) {
  let ph = 0;
  addBuf(sfxL, sfxR, t0, dur, (dt) => {
    const u = dt / dur;
    const f = fStart + (fEnd - fStart) * (1 - Math.exp(-u * 6)) + Math.sin(TAU * 16 * dt) * 35 * (1 - u);
    ph += TAU * f / SR;
    const env = Math.min(1, dt / 0.008) * Math.exp(-dt * 5.2);
    return (Math.sin(ph) + 0.3 * Math.sin(2 * ph)) * env;
  }, pan, gain);
}

function sfxPop(t0, f0 = 320, f1 = 980, gain = 0.34, pan = 0) {
  let ph = 0;
  addBuf(sfxL, sfxR, t0, 0.09, (dt) => {
    const u = dt / 0.09;
    const f = f0 + (f1 - f0) * Math.pow(u, 0.6);
    ph += TAU * f / SR;
    const env = Math.min(1, dt / 0.004) * Math.exp(-dt * 36);
    return Math.sin(ph) * env;
  }, pan, gain);
}

function sfxSlideWhistle(t0, f0, f1, dur = 0.45, gain = 0.24, pan = 0) {
  let ph = 0;
  addBuf(sfxL, sfxR, t0, dur, (dt) => {
    const u = dt / dur;
    const f = f0 * Math.pow(f1 / f0, u);
    ph += TAU * f / SR;
    const env = Math.sin(Math.PI * u) * 0.85 + 0.15 * Math.min(1, dt / 0.02);
    return (Math.sin(ph) + 0.12 * Math.sin(2 * ph) + 0.04 * rand()) * env;
  }, pan, gain);
}

function sfxSplash(t0, dur = 0.65, gain = 0.34, pan = 0) {
  let lp = 0;
  addBuf(sfxL, sfxR, t0, dur, (dt) => {
    const n = rand();
    lp = 0.86 * lp + 0.14 * n;
    const env = Math.min(1, dt / 0.015) * Math.exp(-dt * 4.8);
    // Plunk tone + bubbly splashes
    const plunk = Math.sin(TAU * (150 + 260 * Math.exp(-dt * 18)) * dt) * Math.exp(-dt * 12);
    return (lp * 1.6 + plunk * 0.55) * env;
  }, pan, gain);
  // 4 little bubbles after splash
  for (let k = 0; k < 4; k++) {
    sfxPop(t0 + 0.10 + k * 0.09, 260 + k * 90, 720 + k * 140, gain * 0.45, (k - 1.5) * 0.25);
  }
}

function sfxDing(t0, freq = 1760, dur = 0.9, gain = 0.30, pan = 0) {
  addBuf(sfxL, sfxR, t0, dur, (dt) => {
    const env = Math.min(1, dt / 0.002) * Math.exp(-dt * 3.8);
    return (
      Math.sin(TAU * freq * dt) +
      0.45 * Math.sin(TAU * freq * 2.003 * dt) * Math.exp(-dt * 6) +
      0.20 * Math.sin(TAU * freq * 3.01 * dt) * Math.exp(-dt * 12)
    ) * env;
  }, pan, gain);
}

function sfxWhoosh(t0, dur = 0.42, gain = 0.24, up = true) {
  let lp = 0;
  addBuf(sfxL, sfxR, t0, dur, (dt) => {
    const u = dt / dur;
    const env = Math.sin(Math.PI * u);
    const n = rand();
    const alpha = up ? (0.04 + 0.28 * u) : (0.32 - 0.28 * u);
    lp = (1 - alpha) * lp + alpha * n;
    const tone = Math.sin(TAU * (up ? (160 + 480 * u) : (640 - 460 * u)) * dt) * 0.18;
    return (lp * 1.8 + tone) * env;
  }, 0, gain);
}

function sfxBubbles(t0, count = 6, span = 1.0, gain = 0.16) {
  for (let i = 0; i < count; i++) {
    const tt = t0 + (i / count) * span + (rand() * 0.04);
    const f0 = 240 + Math.abs(rand()) * 320;
    sfxPop(tt, f0, f0 * 2.4, gain, rand() * 0.6);
  }
}

function sfxErrorChord(t0, gain = 0.44) {
  // Classic retro OS critical stop "BONG-BONG!" (tritone/dissonant FM bell)
  [0, 0.14].forEach((off, idx) => {
    const freqs = idx === 0 ? [415.3, 587.3, 622.25] : [311.13, 440.0, 466.16];
    addBuf(sfxL, sfxR, t0 + off, 0.55, (dt) => {
      const env = Math.min(1, dt / 0.004) * Math.exp(-dt * 5.2);
      let v = 0;
      for (const f of freqs) {
        v += Math.sin(TAU * f * dt + 0.6 * Math.sin(TAU * f * 2 * dt) * Math.exp(-dt * 12));
      }
      return (v / freqs.length) * env;
    }, 0, gain);
  });
}

function sfxRecordScratch(t0, gain = 0.42) {
  let ph = 0;
  addBuf(sfxL, sfxR, t0, 0.42, (dt) => {
    const u = dt / 0.42;
    // Wavy vinyl rip-back pitch
    const f = 920 * Math.exp(-u * 2.4) + 320 * Math.sin(TAU * 9 * u);
    ph += TAU * Math.max(80, f) / SR;
    const env = Math.min(1, dt / 0.01) * (1 - u * 0.7);
    const grit = Math.sin(ph) * 0.5 + (((ph / TAU) % 1) * 2 - 1) * 0.35 + rand() * 0.25;
    return grit * env;
  }, 0, gain);
}

function sfxDunDunDun(t0, gain = 0.34) {
  // Classic dramatic comedy "DUN-DUN-DUUUN!"
  const hits = [
    { off: 0.0, m: 55, d: 0.22 },
    { off: 0.20, m: 54, d: 0.22 },
    { off: 0.40, m: 49, d: 0.90 },
  ];
  for (const h of hits) {
    const f = midi2hz(h.m);
    addBuf(sfxL, sfxR, t0 + h.off, h.d, (dt) => {
      const env = Math.min(1, dt / 0.012) * Math.exp(-dt * (h.d > 0.5 ? 2.4 : 8));
      const brass = Math.sin(TAU * f * dt) + 0.6 * Math.sin(TAU * f * 2 * dt) + 0.35 * Math.sin(TAU * f * 3 * dt) + 0.2 * Math.sin(TAU * f * 4 * dt);
      return brass * 0.45 * env;
    }, 0, gain);
  }
}

function sfxCoolChord(t0, gain = 0.30) {
  // Funky sunglasses drop chord (C9 sparkle + high shing)
  const chord = [60, 64, 67, 70, 74];
  chord.forEach((m, idx) => {
    const f = midi2hz(m);
    addBuf(sfxL, sfxR, t0 + idx * 0.025, 0.75, (dt) => {
      const env = Math.min(1, dt / 0.006) * Math.exp(-dt * 3.8);
      return (Math.sin(TAU * f * dt) + 0.3 * Math.sin(TAU * f * 2 * dt)) * env;
    }, (idx - 2) * 0.25, gain * 0.38);
  });
  sfxDing(t0 + 0.14, 2637, 0.45, gain * 0.65, 0.3);
}

function sfxSonarPing(t0, freq = 1320, gain = 0.26, pan = 0) {
  addBuf(sfxL, sfxR, t0, 0.65, (dt) => {
    const env = Math.min(1, dt / 0.004) * Math.exp(-dt * 4.6);
    return (Math.sin(TAU * freq * dt) + 0.15 * Math.sin(TAU * freq * 2 * dt)) * env;
  }, pan, gain);
}

function sfxBoomThunder(t0, gain = 0.56) {
  let lp = 0;
  addBuf(sfxL, sfxR, t0, 1.15, (dt) => {
    const sub = Math.sin(TAU * (110 * Math.exp(-dt * 9) + 34) * dt) * Math.exp(-dt * 3.2);
    const n = rand();
    lp = 0.88 * lp + 0.12 * n;
    const crack = (n - lp) * Math.exp(-dt * 12) * 0.9;
    const rumble = lp * Math.exp(-dt * 2.2) * 1.4;
    return (sub * 0.85 + crack + rumble) * Math.min(1, dt / 0.005);
  }, 0, gain);
  sfxZap(t0 + 0.02, 0.72, gain * 0.85, 0);
}

function sfxSadTrombone(t0, gain = 0.24) {
  // Playful "wah-wah-waaaah"
  const notes = [
    { off: 0.00, f0: 311, f1: 300, d: 0.22 },
    { off: 0.24, f0: 293, f1: 282, d: 0.22 },
    { off: 0.48, f0: 277, f1: 245, d: 0.52 },
  ];
  for (const n of notes) {
    let ph = 0;
    addBuf(sfxL, sfxR, t0 + n.off, n.d, (dt) => {
      const u = dt / n.d;
      const f = n.f0 + (n.f1 - n.f0) * u + Math.sin(TAU * 6 * dt) * 4;
      ph += TAU * f / SR;
      const env = Math.min(1, dt / 0.015) * Math.pow(1 - u, 0.6);
      return (Math.sin(ph) + 0.55 * Math.sin(2 * ph) + 0.28 * Math.sin(3 * ph)) * 0.45 * env;
    }, 0, gain);
  }
}

function sfxSnareRoll(t0, dur = 1.6, gain = 0.24) {
  const step = 0.065;
  for (let t = 0; t < dur; t += step) {
    const u = t / dur;
    addBuf(sfxL, sfxR, t0 + t, 0.055, (dt) => {
      const env = Math.exp(-dt * 52);
      return (rand() * 0.85 + Math.sin(TAU * 210 * dt) * 0.35) * env;
    }, (Math.round(t / step) % 2 ? 0.15 : -0.15), gain * (0.45 + 0.75 * u));
  }
}

function sfxClick(t0, freq = 880, gain = 0.28, pan = 0) {
  addBuf(sfxL, sfxR, t0, 0.05, (dt) => {
    return (Math.sin(TAU * freq * dt) + rand() * 0.4) * Math.exp(-dt * 95);
  }, pan, gain);
}

function sfxSparkleArp(t0, notes = [72, 76, 79, 84, 88], step = 0.065, gain = 0.22) {
  notes.forEach((m, i) => {
    const f = midi2hz(m);
    addBuf(sfxL, sfxR, t0 + i * step, 0.38, (dt) => {
      const env = Math.min(1, dt / 0.004) * Math.exp(-dt * 7.5);
      return (Math.sin(TAU * f * dt) + 0.25 * Math.sin(TAU * f * 2 * dt)) * env;
    }, (i - (notes.length - 1) / 2) * 0.25, gain);
  });
}

function sfxStamp(t0, gain = 0.34) {
  addBuf(sfxL, sfxR, t0, 0.12, (dt) => {
    const thud = Math.sin(TAU * (150 * Math.exp(-dt * 30) + 52) * dt) * Math.exp(-dt * 26);
    const slap = rand() * Math.exp(-dt * 75) * 0.55;
    return thud * 0.85 + slap;
  }, 0, gain);
}

function sfxBuzzer(t0, dur = 0.32, gain = 0.28) {
  addBuf(sfxL, sfxR, t0, dur, (dt) => {
    const env = Math.min(1, dt / 0.008) * Math.min(1, (dur - dt) / 0.02);
    const sq1 = Math.sin(TAU * 155 * dt) >= 0 ? 1 : -1;
    const sq2 = Math.sin(TAU * 218 * dt) >= 0 ? 1 : -1;
    return (0.45 * sq1 + 0.35 * sq2) * 0.45 * env;
  }, 0, gain);
}

// =========================================================================
// 1. CONTINUOUS PLAYFUL CARTOON SCORE (118 BPM) WITH SECTION PERSONALITY
// =========================================================================
const BPM = 118;
const BEAT = 60 / BPM;
const EIGHTH = BEAT / 2;

// Pause ranges where music dramatically drops out for slapstick punchlines!
const musicMuteWindows = [
  [B.zap.t0 - 0.08, B.buffering.t1 + 0.15],           // ZAP + skeleton + buffering
  [B.marching_band.t0 - 0.1, B.marching_boom.t1 + 0.15], // marching band + BOOM
  [B.fish_exe.t0 - 0.12, B.fish_exe.t1 + 0.05],       // FISH.EXE crash freeze
  [B.not_true_eel.t0 - 0.06, B.knifefish.t0],         // Record scratch plot twist!
  [B.mr_syn_outro.t0 - 0.05, DUR],                    // Dedicated finale sting!
];
const inMute = (t) => musicMuteWindows.some(([a, b]) => t >= a && t <= b);

// Playful C-major / A-minor / F-major / G7 quirky science progressions
const PROG_MAIN = [
  { root: 48, notes: [60, 64, 67, 72, 67, 64, 71, 67] }, // Cmaj7
  { root: 45, notes: [60, 64, 69, 72, 69, 64, 67, 64] }, // Am7
  { root: 41, notes: [60, 65, 69, 72, 69, 65, 67, 65] }, // Fmaj7
  { root: 43, notes: [62, 67, 71, 74, 71, 67, 65, 62] }, // G7
];
const PROG_SNEAK = [
  { root: 45, notes: [57, 60, 64, 63, 64, 60, 57, 56] }, // Am sneaky tiptoe
  { root: 45, notes: [57, 60, 64, 67, 64, 60, 57, 52] },
  { root: 41, notes: [53, 57, 60, 64, 60, 57, 53, 55] }, // F
  { root: 40, notes: [52, 56, 59, 64, 59, 56, 52, 55] }, // E7
];
const PROG_NOIR = [
  { root: 45, notes: [60, 64, 68, 71, 69, 64, 60, 57] }, // Noir detective Am(maj7)
  { root: 43, notes: [59, 62, 67, 71, 67, 62, 59, 55] },
];

const totalEighths = Math.floor((DUR - 2.0) / EIGHTH);
for (let e = 0; e < totalEighths; e++) {
  const t = 0.45 + e * EIGHTH;
  if (inMute(t)) continue;

  const bar = Math.floor(e / 8);
  const step = e % 8;

  // Pick groove flavor per section
  let prog = PROG_MAIN;
  let noir = false;
  let sneak = false;
  if (t >= S["03-hunting"].t0 && t < S["04-settings"].t0) { prog = PROG_SNEAK; sneak = true; }
  else if (t >= S["05-lie"].t0 && t < S["06-ending"].t0) { prog = PROG_NOIR; noir = true; }

  const ch = prog[bar % prog.length];

  // Bouncy bassline on steps 0, 3, 4, 6
  if (noir) {
    if (step % 2 === 0) addPizzBass(t, ch.root + [0, 3, 5, 7][(step / 2) | 0], 0.38, 0.22, -0.1);
    if (step === 0 || step === 4) addVibe(t, ch.notes[step], 0.85, 0.12, step === 0 ? -0.35 : 0.35);
    if (step === 2 || step === 6) addShaker(t, 0.055, 0.3);
  } else if (sneak) {
    // Classic cartoon tiptoe pizzicato!
    if (step % 2 === 0) addPizzBass(t, ch.root + [0, 3, 4, 7][(step / 2) | 0], 0.18, 0.24, -0.15);
    if (step === 1 || step === 5 || step === 7) addMarimba(t, ch.notes[step] + 12, 0.12, 0.11, 0.25);
    if (step === 2 || step === 6) addRim(t, 0.07, -0.25);
  } else {
    if (step === 0) { addPizzBass(t, ch.root, 0.28, 0.24, -0.1); addKick(t, 0.16); }
    if (step === 3) addPizzBass(t, ch.root + 7, 0.20, 0.18, -0.1);
    if (step === 4) { addPizzBass(t, ch.root + 12, 0.22, 0.20, -0.1); addRim(t, 0.085, -0.2); }
    if (step === 6) addPizzBass(t, ch.root + 7, 0.18, 0.17, -0.1);
    // Playful syncopated marimba hook
    if ([0, 2, 3, 5, 6].includes(step)) {
      addMarimba(t, ch.notes[step], 0.18, step === 0 || step === 3 ? 0.14 : 0.10, (step % 2 ? 0.3 : -0.3));
    }
    if (step % 2 === 1) addShaker(t, 0.042, 0.28);
  }
}

// =========================================================================
// 2. FRAME-LOCKED COMEDIC SFX & FOLEY ACROSS ALL 6 SECTIONS
// =========================================================================

// Intro sparkle + river ambience
sfxSparkleArp(0.04, [72, 76, 79, 84], 0.055, 0.22);
sfxBubbles(B.swim.t0, 6, 2.0, 0.16);

// Section 1: Opening — The Big Shock
sfxSlideWhistle(B.suddenly.t0, 420, 820, 0.42, 0.22);
sfxSlideWhistle(B.shock_build.t0 + 0.2, 300, 1250, 0.95, 0.18);
sfxZap(B.zap.t0 - 0.02, 0.72, 0.52, 0);
sfxSkeletonRattle(B.zap.t0 + 0.15, 0.34);
sfxBoing(B.hair_up.t0 + 0.15, 180, 660, 0.40, 0.36, -0.15);
sfxPop(B.eyes_pop.t0 + 0.25, 340, 1100, 0.38, -0.35);
sfxPop(B.eyes_pop.t0 + 0.42, 390, 1220, 0.38, 0.35);
// Buffering retro computer chime + spin
sfxClick(B.buffering.t0 + 0.25, 660, 0.26);
sfxClick(B.buffering.t0 + 0.45, 520, 0.26);
sfxSparkleArp(B.buffering.t0 + 0.70, [64, 67, 71, 67], 0.14, 0.18);
sfxSlideWhistle(B.what_happened.t0 + 0.1, 450, 790, 0.45, 0.18);
// Toaster splash + metallic ding!
sfxSlideWhistle(B.toaster.t0 + 0.2, 1100, 320, 0.65, 0.22);
sfxSplash(B.toaster.t0 + 0.85, 0.72, 0.38);
sfxDing(B.toaster.t0 + 1.35, 2150, 0.65, 0.28, 0.25);
// Nope!
sfxStamp(B.nope.t0, 0.38);
sfxBuzzer(B.nope.t0 + 0.03, 0.20, 0.22);
// Meet the electric eel!
sfxSparkleArp(B.meet_eel.t0, [60, 64, 67, 72, 76], 0.06, 0.24);
sfxZap(B.power_outlet.t0 + 0.55, 0.36, 0.32, 0.2);
// No charger / power bank / cable -> pop-X hits!
sfxPop(B.no_charger.t0 + 0.85, 500, 220, 0.32, -0.3);
sfxPop(B.no_powerbank.t0 + 0.20, 500, 220, 0.32, 0.0);
sfxPop(B.no_cable.t0 + 0.25, 500, 220, 0.32, 0.3);
// It IS the charger!
sfxSparkleArp(B.is_charger.t0 + 0.10, [67, 72, 79, 84], 0.055, 0.28);
sfxZap(B.is_charger.t0 + 0.28, 0.42, 0.36, 0);

// Transition 1 -> 2: Microscope Zoom Whoosh!
sfxWhoosh(S["02-electrocytes"].t0 - 0.38, 0.42, 0.28, true);

// Section 2: Electrocytes & Marching Band
sfxBubbles(B.electrocytes.t0 + 0.6, 10, 2.8, 0.15);
sfxCoolChord(B.sunglasses_cell.t0 + 0.75, 0.32); // Sunglasses drop!
sfxSonarPing(B.small_diff.t0 + 0.6, 980, 0.20, -0.2);
sfxSonarPing(B.small_diff.t0 + 1.3, 1180, 0.20, 0.2);
sfxSlideWhistle(B.brain_signal.t0 + 0.65, 420, 1480, 0.52, 0.22);
sfxSparkleArp(B.activate_together.t0 + 0.4, [60, 62, 64, 67, 69, 72, 76, 79, 84], 0.09, 0.22);
sfxZap(B.combine_discharge.t0 + 1.4, 0.55, 0.38, 0);
// Marching band snare + baton tap + MEGA BOOM!
sfxSnareRoll(B.marching_band.t0 + 0.1, 2.55, 0.28);
sfxClick(B.marching_boom.t0 - 0.14, 1850, 0.32); // Conductor baton tap!
sfxBoomThunder(B.marching_boom.t0 + 0.04, 0.58);
// Wi-Fi joke!
sfxSadTrombone(B.wifi_joke.t1 - 0.35, 0.24);

// Transition 2 -> 3
sfxWhoosh(S["03-hunting"].t0 - 0.38, 0.40, 0.26, false);
sfxBubbles(S["03-hunting"].t0, 5, 1.2, 0.15);

// Section 3: Hunting & FISH.EXE
sfxZap(B.current_spread.t0 + 0.3, 0.45, 0.26, -0.25);
sfxBubbles(B.little_fish.t0, 4, 0.9, 0.18);
sfxZap(B.nerves_muscles.t0 + 0.8, 0.38, 0.28, 0.25);
sfxZap(B.fish_stun.t0 + 0.4, 0.44, 0.36, 0);
// FISH.EXE HAS STOPPED WORKING!
sfxErrorChord(B.fish_exe.t0 + 0.06, 0.46);
// Dinner is served!
sfxDing(B.dinner_served.t0 + 0.05, 1980, 0.95, 0.36, 0.15);
sfxBoing(B.extension_cord.t1 - 0.85, 220, 440, 0.35, 0.28, 0);

// Transition 3 -> 4
sfxWhoosh(S["04-settings"].t0 - 0.38, 0.40, 0.26, true);

// Section 4: Power Settings
sfxSonarPing(B.sonar_sense.t0 + 0.5, 1280, 0.24, -0.3);
sfxSonarPing(B.sonar_sense.t0 + 1.5, 1280, 0.24, 0.3);
sfxSonarPing(B.sonar_sense.t0 + 2.5, 1480, 0.24, 0);
// Eel chat chirps
sfxPop(B.eel_chat.t0 + 0.5, 620, 1180, 0.22, -0.4);
sfxPop(B.eel_chat.t0 + 0.85, 920, 540, 0.22, 0.4);
sfxPop(B.eel_chat.t0 + 1.35, 680, 1260, 0.22, -0.4);
// Control panel slides in
sfxWhoosh(B.panel_enter.t0 + 0.55, 0.35, 0.26, true);
sfxClick(B.panel_enter.t0 + 0.85, 980, 0.32);
// Mode 1: LOW POWER
sfxClick(B.mode_low.t0, 740, 0.34, -0.2);
sfxSonarPing(B.mode_low.t0 + 0.35, 1180, 0.26, -0.2);
// Mode 2: HIGH POWER
sfxClick(B.mode_high.t0, 980, 0.36, 0);
sfxZap(B.mode_high.t0 + 0.45, 0.42, 0.38, 0);
// Mode 3: DINNER MODE
sfxStamp(B.mode_dinner.t0, 0.34);
sfxDing(B.mode_dinner.t0 + 0.75, 2093, 0.70, 0.32, 0.25);
sfxSparkleArp(B.get_idea.t0 + 0.2, [67, 72, 76], 0.08, 0.20);

// Transition 4 -> 5
sfxWhoosh(S["05-lie"].t0 - 0.38, 0.40, 0.26, false);

// Section 5: The Name Is a Lie!
sfxRecordScratch(B.not_true_eel.t0 - 0.05, 0.44);
sfxDunDunDun(B.not_true_eel.t1 + 0.02, 0.32);
sfxDing(B.knifefish.t0 + 0.45, 2350, 0.55, 0.26, 0.2);
// 3 checklist stamps!
sfxStamp(B.so_electric.t0 + 0.15, 0.32);
sfxStamp(B.fish_shaped.t0 + 0.15, 0.32);
sfxBuzzer(B.misleading.t0 + 0.85, 0.28, 0.28);
sfxStamp(B.naming_dept.t0 + 1.1, 0.34);
sfxSadTrombone(B.naming_dept.t1 - 0.30, 0.20);

// Transition 5 -> 6
sfxWhoosh(S["06-ending"].t0 - 0.38, 0.42, 0.28, true);

// Section 6: Ending Payoff & Mr. Syn Outro
sfxSparkleArp(B.recap_cells.t0 + 0.8, [60, 64, 67, 72], 0.08, 0.20);
sfxSlideWhistle(B.recap_nerves.t0 + 0.3, 440, 1280, 0.45, 0.18);
sfxZap(B.recap_combine.t0 + 2.4, 0.48, 0.34, 0);
sfxZap(B.worst_day.t1 - 0.85, 0.32, 0.28, 0.2);
// Handshake gag!
sfxZap(B.handshake.t1 - 0.45, 0.48, 0.46, 0);
sfxBoing(B.handshake.t1 - 0.10, 240, 740, 0.36, 0.34, 0.25);
// Mr. Syn Signature Electric Finale Sting!
const outT = B.mr_syn_outro.t0;
sfxWhoosh(outT - 0.12, 0.32, 0.26, true);
sfxSparkleArp(outT + 0.15, [60, 64, 67, 72, 76, 79, 84], 0.065, 0.28);
sfxZap(outT + 0.95, 0.38, 0.26, 0);
// Warm final resolving Cmaj9 chord tail
[48, 60, 64, 67, 71, 74].forEach((m, idx) => {
  addVibe(outT + 1.10 + idx * 0.02, m, 2.8, 0.16, (idx - 2.5) * 0.22);
});
sfxDing(outT + 1.55, 2093, 1.4, 0.24, 0);

// =========================================================================
// 3. LOAD VO & APPLY SMOOTH AUTO-DUCKING TO MUSIC BED + WRITE STEREO WAV
// =========================================================================
const voPath = path.join(ROOT, "vo/vo-master.wav");
const voRaw = fs.readFileSync(voPath);
// WAV header is 44 bytes (mono 16-bit PCM)
const voSamples = new Int16Array(voRaw.buffer, voRaw.byteOffset + 44, (voRaw.byteLength - 44) / 2);

// Compute smooth VO envelope for music ducking (25ms attack, 240ms release)
const duck = new Float32Array(N);
let env = 0;
const atk = 1 - Math.exp(-1 / (0.025 * SR));
const rel = 1 - Math.exp(-1 / (0.24 * SR));
for (let i = 0; i < N; i++) {
  const a = i < voSamples.length ? Math.abs(voSamples[i]) / 32768 : 0;
  env += (a > env ? atk : rel) * (a - env);
  // Duck music to 0.36 when speaking, swell to 0.85 in pauses!
  const speech = clamp((env - 0.015) / 0.045, 0, 1);
  duck[i] = 0.82 - 0.48 * speech;
}

// Mix VO (centered, full clarity) + Ducked Music + Punchy SFX into stereo 16-bit WAV
const outPCM = new Int16Array(N * 2);
for (let i = 0; i < N; i++) {
  const vo = (i < voSamples.length ? voSamples[i] / 32768 : 0) * 0.95;
  const d = duck[i];
  // Soft tanh limiter so peaks stay crisp and warm
  const l = Math.tanh(vo + musL[i] * d * 0.55 + sfxL[i] * 0.72);
  const r = Math.tanh(vo + musR[i] * d * 0.55 + sfxR[i] * 0.72);
  outPCM[i * 2] = Math.max(-32767, Math.min(32767, Math.round(l * 32767)));
  outPCM[i * 2 + 1] = Math.max(-32767, Math.min(32767, Math.round(r * 32767)));
}

const rawWav = path.join(ROOT, "audio/mixed-raw.wav");
const hdr = Buffer.alloc(44);
hdr.write("RIFF", 0);
hdr.writeUInt32LE(36 + outPCM.byteLength, 4);
hdr.write("WAVEfmt ", 8);
hdr.writeUInt32LE(16, 16);
hdr.writeUInt16LE(1, 20); // PCM
hdr.writeUInt16LE(2, 22); // stereo
hdr.writeUInt32LE(SR, 24);
hdr.writeUInt32LE(SR * 4, 28);
hdr.writeUInt16LE(4, 32);
hdr.writeUInt16LE(16, 34);
hdr.write("data", 36);
hdr.writeUInt32LE(outPCM.byteLength, 40);
fs.writeFileSync(rawWav, Buffer.concat([hdr, Buffer.from(outPCM.buffer)]));

const outM4a = path.join(ROOT, "render/master-audio.m4a");
execFileSync(FF, [
  "-y", "-hide_banner", "-loglevel", "error",
  "-i", rawWav,
  "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
  "-c:a", "aac", "-b:a", "192k", "-ar", "44100", "-ac", "2",
  outM4a,
], { stdio: "inherit" });
fs.unlinkSync(rawWav);

console.log(`SOUND DESIGN MASTER OK -> ${outM4a} (${(fs.statSync(outM4a).size / 1048576).toFixed(2)} MB, ${DUR.toFixed(2)}s)`);
