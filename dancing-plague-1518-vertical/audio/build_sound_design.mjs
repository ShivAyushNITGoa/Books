import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = "/home/user/Books/dancing-plague-1518-vertical";
const FF = "/home/user/.local/lib/python3.11/site-packages/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v9.0.2";
const SR = 44100;

const voBuf = fs.readFileSync(path.join(ROOT, "vo/vo-master.wav"));
const voSamples = new Int16Array(voBuf.buffer, voBuf.byteOffset + 44, (voBuf.byteLength - 44) / 2);
const N = voSamples.length;
const DUR = N / SR;

const L = new Float32Array(N);
const R = new Float32Array(N);

let seed = 15180714;
function rand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 0xffffffff;
}
function nRand() { return rand() * 2 - 1; }

function addStereo(i, lv, rv) {
  if (i >= 0 && i < N) { L[i] += lv; R[i] += rv; }
}
function addPan(i, v, pan = 0) {
  if (i >= 0 && i < N) {
    const gL = Math.cos((pan + 1) * Math.PI * 0.25);
    const gR = Math.sin((pan + 1) * Math.PI * 0.25);
    L[i] += v * gL;
    R[i] += v * gR;
  }
}

// Smooth speech envelope for intelligent ducking
const voEnv = new Float32Array(N);
let env = 0;
for (let i = 0; i < N; i++) {
  const a = Math.abs(voSamples[i] / 32768);
  env = a > env ? env * 0.992 + a * 0.008 : env * 0.9994 + a * 0.0006;
  voEnv[i] = env;
}

// ---------- MEDIEVAL INSTRUMENTS & ATMOSPHERES ----------
function lutePluck(t0, freq, dur = 0.55, amp = 0.14, pan = 0) {
  const i0 = Math.floor(t0 * SR);
  const len = Math.floor(dur * SR);
  let ph = 0;
  for (let k = 0; k < len; k++) {
    const u = k / SR;
    ph += 2 * Math.PI * freq / SR;
    const e = Math.min(1, u / 0.005) * Math.exp(-u * (5.2 / Math.max(0.25, dur)));
    const s = (Math.sin(ph) * 0.58 + Math.sin(ph * 2) * 0.26 + Math.sin(ph * 3) * 0.12 + Math.sin(ph * 4) * 0.04) * e * amp;
    addPan(i0 + k, s, pan);
  }
}

function frameDrum(t0, pitch = 115, amp = 0.16, pan = -0.1) {
  const i0 = Math.floor(t0 * SR);
  const len = Math.floor(0.22 * SR);
  let ph = 0;
  for (let k = 0; k < len; k++) {
    const u = k / SR;
    const f = pitch * (1 + 0.35 * Math.exp(-u * 26));
    ph += 2 * Math.PI * f / SR;
    const skin = Math.sin(ph) * Math.exp(-u * 14);
    const slap = nRand() * Math.exp(-u * 65) * 0.28;
    addPan(i0 + k, (skin + slap) * amp, pan);
  }
}

function tambourine(t0, amp = 0.055, pan = 0.3) {
  const i0 = Math.floor(t0 * SR);
  const len = Math.floor(0.11 * SR);
  let prev = 0;
  for (let k = 0; k < len; k++) {
    const u = k / SR;
    const n = nRand();
    const hp = n - prev * 0.88; prev = n;
    const jingle = Math.sin(2 * Math.PI * 6400 * u) * 0.15 + Math.sin(2 * Math.PI * 8200 * u) * 0.12;
    addPan(i0 + k, (hp * 0.45 + jingle) * Math.exp(-u * 28) * amp, pan);
  }
}

function footstep(t0, amp = 0.08, pan = 0) {
  const i0 = Math.floor(t0 * SR);
  const len = Math.floor(0.065 * SR);
  let lp = 0;
  for (let k = 0; k < len; k++) {
    const u = k / SR;
    const n = nRand();
    lp = lp * 0.65 + n * 0.35;
    const tap = (lp * 0.8 + Math.sin(2 * Math.PI * 240 * u) * 0.35) * Math.exp(-u * 55);
    addPan(i0 + k, tap * amp, pan);
  }
}

function clockTick(t0, hi = true, amp = 0.14) {
  const i0 = Math.floor(t0 * SR);
  const len = Math.floor(0.035 * SR);
  const f = hi ? 2400 : 1850;
  for (let k = 0; k < len; k++) {
    const u = k / SR;
    const s = (Math.sin(2 * Math.PI * f * u) * 0.65 + nRand() * 0.35) * Math.exp(-u * 130);
    addPan(i0 + k, s * amp, hi ? -0.18 : 0.18);
  }
}

function shutterCreak(t0, dur = 0.42, amp = 0.13, pan = 0.2) {
  const i0 = Math.floor(t0 * SR);
  const len = Math.floor(dur * SR);
  let ph = 0;
  for (let k = 0; k < len; k++) {
    const u = k / SR;
    const p = u / dur;
    const f = 380 + 290 * Math.sin(p * Math.PI * 1.3) + 42 * Math.sin(u * 55);
    ph += 2 * Math.PI * f / SR;
    const s = Math.tanh(Math.sin(ph) * 2.4) * 0.45 * Math.sin(p * Math.PI);
    addPan(i0 + k, s * amp, pan);
  }
}

function heartbeat(t0, amp = 0.28) {
  for (const [off, f0, g] of [[0, 62, 1.0], [0.22, 54, 0.72]]) {
    const i0 = Math.floor((t0 + off) * SR);
    const len = Math.floor(0.24 * SR);
    let ph = 0;
    for (let k = 0; k < len; k++) {
      const u = k / SR;
      ph += 2 * Math.PI * (f0 * Math.exp(-u * 6) + 28) / SR;
      const e = Math.min(1, u / 0.015) * Math.exp(-u * 13);
      const s = Math.sin(ph) * e * amp * g;
      addStereo(i0 + k, s, s);
    }
  }
}

function heavyBreath(t0, dur = 1.4, amp = 0.08) {
  const i0 = Math.floor(t0 * SR);
  const len = Math.floor(dur * SR);
  let b1 = 0, b2 = 0;
  for (let k = 0; k < len; k++) {
    const u = k / SR;
    const p = u / dur;
    const n = nRand();
    b1 = b1 * 0.86 + n * 0.14;
    b2 = b2 * 0.94 + b1 * 0.06;
    const s = (b1 - b2) * Math.sin(p * Math.PI) * amp * 2.6;
    addStereo(i0 + k, s, s);
  }
}

function cathedralBell(t0, baseFreq = 220, dur = 3.2, amp = 0.15, pan = 0) {
  const i0 = Math.floor(t0 * SR);
  const len = Math.floor(dur * SR);
  const partials = [[1.0, 0.55, 1.2], [2.0, 0.30, 1.8], [2.4, 0.22, 2.5], [3.0, 0.15, 3.2], [4.2, 0.08, 4.4]];
  for (let k = 0; k < len; k++) {
    const u = k / SR;
    let s = 0;
    for (const [m, g, dec] of partials) {
      s += Math.sin(2 * Math.PI * baseFreq * m * u) * g * Math.exp(-u * dec);
    }
    addPan(i0 + k, s * Math.min(1, u / 0.008) * amp, pan);
  }
}

function choirPad(t0, freqs, dur, amp = 0.065) {
  const i0 = Math.floor(t0 * SR);
  const len = Math.floor(dur * SR);
  for (let fIdx = 0; fIdx < freqs.length; fIdx++) {
    const f = freqs[fIdx];
    const pan = (fIdx / Math.max(1, freqs.length - 1)) * 0.8 - 0.4;
    let ph = 0;
    for (let k = 0; k < len; k++) {
      const u = k / SR;
      const p = u / dur;
      const vib = 1 + 0.004 * Math.sin(2 * Math.PI * 4.5 * u + fIdx);
      ph += 2 * Math.PI * f * vib / SR;
      const e = Math.min(1, p / 0.2) * Math.min(1, (1 - p) / 0.25);
      const v = (Math.sin(ph) * 0.65 + Math.sin(ph * 2) * 0.22 + Math.sin(ph * 3) * 0.08) * e * amp / Math.sqrt(freqs.length);
      addPan(i0 + k, v, pan);
    }
  }
}

function dryWind(t0, dur, amp = 0.07) {
  const i0 = Math.floor(t0 * SR);
  const len = Math.floor(dur * SR);
  let lpL = 0, lpR = 0, hpL = 0, hpR = 0;
  for (let k = 0; k < len; k++) {
    const u = k / SR;
    const p = u / dur;
    const gust = 0.55 + 0.45 * Math.sin(u * 1.4) * Math.sin(u * 0.65);
    const e = Math.min(1, p / 0.15) * Math.min(1, (1 - p) / 0.2);
    const nL = nRand(), nR = nRand();
    lpL = lpL * 0.92 + nL * 0.08; hpL = hpL * 0.97 + lpL * 0.03;
    lpR = lpR * 0.92 + nR * 0.08; hpR = hpR * 0.97 + lpR * 0.03;
    addStereo(i0 + k, (lpL - hpL) * gust * e * amp * 2.5, (lpR - hpR) * gust * e * amp * 2.5);
  }
}

function thunderRumble(t0, dur = 2.6, amp = 0.20) {
  const i0 = Math.floor(t0 * SR);
  const len = Math.floor(dur * SR);
  let lp = 0;
  for (let k = 0; k < len; k++) {
    const u = k / SR;
    const p = u / dur;
    lp = lp * 0.975 + nRand() * 0.025;
    const swell = Math.min(1, p / 0.12) * Math.exp(-p * 2.2) * (0.7 + 0.3 * Math.sin(u * 9));
    addStereo(i0 + k, lp * swell * amp * 4.5, lp * swell * amp * 4.2);
  }
}

function microWhoosh(t0, dur = 0.95, amp = 0.18) {
  const i0 = Math.floor(t0 * SR);
  const len = Math.floor(dur * SR);
  let ph = 0, lp = 0;
  for (let k = 0; k < len; k++) {
    const u = k / SR;
    const p = u / dur;
    const f = 180 + 1350 * Math.pow(p, 1.6);
    ph += 2 * Math.PI * f / SR;
    lp = lp * 0.8 + nRand() * 0.2;
    const e = Math.sin(p * Math.PI);
    addPan(i0 + k, (Math.sin(ph) * 0.35 + lp * 0.8) * e * amp, -0.4 + p * 0.8);
  }
}

function recordScratch(t0, dur = 0.36, amp = 0.24) {
  const i0 = Math.floor(t0 * SR);
  const len = Math.floor(dur * SR);
  let ph = 0;
  for (let k = 0; k < len; k++) {
    const u = k / SR;
    const p = u / dur;
    const f = 420 + 1850 * Math.sin(p * Math.PI * 1.35) * (1 - p * 0.35);
    ph += 2 * Math.PI * f / SR;
    const gr = Math.tanh(Math.sin(ph) * 2.2) * 0.55 + nRand() * 0.14;
    addPan(i0 + k, gr * Math.sin(p * Math.PI) * amp, Math.sin(p * Math.PI * 2) * 0.3);
  }
}

function logoSparkle(t0, amp = 0.14) {
  [587.33, 739.99, 880.0, 1174.66, 1479.98].forEach((f, idx) => {
    const i0 = Math.floor((t0 + idx * 0.075) * SR);
    const len = Math.floor(0.95 * SR);
    for (let k = 0; k < len; k++) {
      const u = k / SR;
      const s = (Math.sin(2 * Math.PI * f * u) + 0.3 * Math.sin(2 * Math.PI * f * 2 * u)) * Math.min(1, u / 0.008) * Math.exp(-u * 4.2);
      addPan(i0 + k, s * amp * 0.55, -0.3 + idx * 0.15);
    }
  });
}

// =========================================================================
// 1. VARIABLE MEDIEVAL-TO-MYSTERY-TO-COMEDY SCORE
// =========================================================================
// D Dorian medieval dance scale: D4, E4, F4, G4, A4, B4, C5, D5
const DORIAN = [293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25, 587.33];

// Scene 1 (0.28 - 13.64s): Lively medieval lute jig + tambourine + footsteps + clock ticking!
const jigPat = [0, 4, 2, 4, 5, 4, 3, 2, 0, 2, 4, 7, 6, 4, 3, 1];
let step = 0;
for (let t = 0.28; t < 13.5; t += 0.22) {
  const f = DORIAN[jigPat[step % jigPat.length]];
  lutePluck(t, f, 0.38, 0.10, (step % 2 ? 0.2 : -0.2));
  if (step % 2 === 0) {
    lutePluck(t, (step % 8 < 4 ? 146.83 : 130.81), 0.55, 0.11, -0.1);
    frameDrum(t, step % 4 === 0 ? 110 : 145, 0.12, -0.15);
    footstep(t + 0.02, 0.075, (step % 4 === 0 ? -0.25 : 0.25));
  }
  if (step % 4 === 2) tambourine(t, 0.05, 0.28);
  step++;
}
// Dramatic clock ticking as 3 days & nights race by (2.1 - 4.5s)
for (let k = 0; k < 10; k++) clockTick(2.05 + k * 0.24, k % 2 === 0, 0.15);

// Scene 2 (13.84 - 17.14s): Eerie solo footsteps + creaky shutters opening/closing!
for (let k = 0; k < 9; k++) footstep(13.95 + k * 0.34, 0.10, -0.2 + (k % 2) * 0.4);
shutterCreak(14.85, 0.40, 0.13, 0.35);
shutterCreak(15.75, 0.32, 0.12, -0.35);
shutterCreak(16.45, 0.40, 0.13, 0.35);
lutePluck(14.1, 293.66, 1.2, 0.09, 0);
lutePluck(15.4, 349.23, 1.2, 0.09, 0.15);
lutePluck(16.5, 329.63, 1.1, 0.09, -0.15);

// Scene 3 (17.32 - 25.32s): Multiplying footsteps + ACCELERATING medieval drums & frantic lute!
let ct = 17.35;
let cIdx = 0;
while (ct < 25.25) {
  const prog = (ct - 17.35) / 7.9;
  const interval = 0.26 - prog * 0.10; // Accelerates dramatically!
  frameDrum(ct, cIdx % 2 === 0 ? 105 : 138, 0.11 + prog * 0.09, -0.15);
  lutePluck(ct, DORIAN[jigPat[cIdx % jigPat.length]], 0.32, 0.08 + prog * 0.04, (cIdx % 2 ? 0.25 : -0.25));
  footstep(ct + 0.01, 0.06 + prog * 0.06, (rand() - 0.5) * 0.8);
  if (prog > 0.35) footstep(ct + interval * 0.45, 0.05 + prog * 0.05, (rand() - 0.5) * 0.8);
  if (cIdx % 2 === 1) tambourine(ct, 0.04 + prog * 0.035, 0.3);
  ct += interval;
  cIdx++;
}

// Scene 4 (25.54 - 37.78s): Slows down dramatically -> Heartbeat + Heavy Breathing + Somber Low Drone!
choirPad(25.60, [146.83, 220.0, 261.63], 12.0, 0.055);
for (let ht = 26.8; ht < 36.8; ht += 1.15) heartbeat(ht, 0.24);
heavyBreath(28.2, 1.5, 0.08);
heavyBreath(31.4, 1.5, 0.075);
lutePluck(25.7, 293.66, 1.8, 0.08, 0);
lutePluck(27.5, 261.63, 1.8, 0.07, 0);
lutePluck(29.8, 220.0, 2.0, 0.07, 0);

// Scene 5 (38.01 - 47.25s): Cathedral Church Bells + Haunting Medieval Choir + Thunder!
cathedralBell(38.15, 220.0, 3.4, 0.14, -0.2);
cathedralBell(41.40, 196.0, 3.4, 0.14, 0.2);
cathedralBell(44.60, 220.0, 3.0, 0.13, 0);
choirPad(38.10, [146.83, 220.0, 293.66, 349.23], 9.0, 0.08);
thunderRumble(42.20, 2.8, 0.18);

// Scene 6 (47.47 - 59.20s): Scorching Dry Wind + Distant Thunder + Rising Suspense Ostinato!
dryWind(47.50, 11.5, 0.085);
thunderRumble(53.40, 3.0, 0.16);
let st = 47.60; let si = 0;
while (st < 59.0) {
  const prog = (st - 47.6) / 11.4;
  lutePluck(st, [146.83, 174.61, 164.81, 196.0][si % 4], 0.35, 0.065 + prog * 0.045, -0.2 + (si % 2) * 0.4);
  if (si % 2 === 0) frameDrum(st, 92, 0.07 + prog * 0.08, 0);
  st += 0.28; si++;
}

// Scene 7 (59.40 - 71.25s): Microscopic Whoosh + Mystery Pulses + Unsolved Riddle Chord!
microWhoosh(59.45, 0.95, 0.17);
choirPad(60.0, [164.81, 233.08, 311.13], 11.0, 0.05); // Mysterious diminished/tritone suspense!
for (let k = 0; k < 22; k++) {
  const t = 60.4 + k * 0.48;
  lutePluck(t, [329.63, 349.23, 311.13, 293.66][k % 4], 0.42, 0.085, (k % 2 ? 0.28 : -0.28));
}
cathedralBell(68.60, 311.13, 2.6, 0.11, 0); // Mysterious unresolved chime on "no one can prove..."

// Scene 8 (71.47 - 77.59s): Peaceful Hilltop Shrine Bells + Soft Wind + Calm Resolving Harp/Lute!
cathedralBell(71.55, 293.66, 3.5, 0.13, -0.25);
cathedralBell(74.45, 369.99, 3.5, 0.12, 0.25);
dryWind(71.60, 5.8, 0.045);
choirPad(71.60, [146.83, 220.0, 293.66, 369.99], 5.8, 0.07); // Warm D Major resolution!
[72.2, 72.8, 73.4, 74.0, 75.0, 75.6, 76.2].forEach((t, idx) => {
  lutePluck(t, [293.66, 369.99, 440.0, 587.33, 440.0, 369.99, 293.66][idx], 1.1, 0.085, -0.2 + idx * 0.06);
});

// Scene 9 (77.83 - 94.22s): Curious mystery plucks -> RECORD SCRATCH -> Cheeky Viral Dance Sting -> AnimationJsx!
[78.0, 78.6, 79.2, 79.8, 80.5, 81.2, 82.0].forEach((t, idx) => {
  lutePluck(t, [293.66, 329.63, 349.23, 392.0, 349.23, 329.63, 293.66][idx], 0.45, 0.09, -0.15 + (idx % 2) * 0.3);
});
// Brief dramatic beat then RECORD SCRATCH right on "But one thing is certain: this was one dance trend..."!
recordScratch(83.60, 0.36, 0.24);
// Cheeky upbeat medieval comedy jig returns for the viral trend punchline & AnimationJsx outro!
let ot = 84.10; let oi = 0;
while (ot < 92.80) {
  lutePluck(ot, DORIAN[jigPat[oi % jigPat.length]], 0.38, 0.10, (oi % 2 ? 0.22 : -0.22));
  if (oi % 2 === 0) {
    lutePluck(ot, 146.83, 0.55, 0.11, -0.1);
    frameDrum(ot, oi % 4 === 0 ? 112 : 148, 0.12, -0.1);
  }
  if (oi % 4 === 2) tambourine(ot, 0.055, 0.3);
  ot += 0.22; oi++;
}
// Big classy medieval finale chord + AnimationJsx sparkle!
lutePluck(92.85, 146.83, 1.3, 0.15, -0.2);
lutePluck(92.88, 293.66, 1.3, 0.14, 0);
lutePluck(92.91, 369.99, 1.3, 0.14, 0.15);
lutePluck(92.94, 587.33, 1.3, 0.15, 0.25);
logoSparkle(89.95, 0.15);

// =========================================================================
// 2. SPEECH-DRIVEN DUCKING & MASTER TO -16 LUFS STEREO AAC
// =========================================================================
const out = new Int16Array(N * 2);
for (let i = 0; i < N; i++) {
  const vo = voSamples[i] / 32768;
  const duck = 1.0 - Math.min(0.46, voEnv[i] * 3.1);
  const t = i / SR;
  const fadeIn = Math.min(1, t / 0.15);
  const fadeOut = Math.min(1, (DUR - t) / 0.55);
  const bedGain = duck * fadeIn * fadeOut * 0.92;

  const mixL = Math.tanh((vo * 1.08 + L[i] * bedGain) * 0.92);
  const mixR = Math.tanh((vo * 1.08 + R[i] * bedGain) * 0.92);
  out[i * 2] = Math.max(-32767, Math.min(32767, Math.round(mixL * 32767)));
  out[i * 2 + 1] = Math.max(-32767, Math.min(32767, Math.round(mixR * 32767)));
}

const wavPath = path.join(ROOT, "audio/mixed-raw.wav");
const hdr = Buffer.alloc(44);
hdr.write("RIFF", 0);
hdr.writeUInt32LE(36 + out.byteLength, 4);
hdr.write("WAVE", 8);
hdr.write("fmt ", 12);
hdr.writeUInt32LE(16, 16);
hdr.writeUInt16LE(1, 20);
hdr.writeUInt16LE(2, 22);
hdr.writeUInt32LE(SR, 24);
hdr.writeUInt32LE(SR * 4, 28);
hdr.writeUInt16LE(4, 32);
hdr.writeUInt16LE(16, 34);
hdr.write("data", 36);
hdr.writeUInt32LE(out.byteLength, 40);
fs.writeFileSync(wavPath, Buffer.concat([hdr, Buffer.from(out.buffer)]));

const m4aPath = path.join(ROOT, "render/master-audio.m4a");
execFileSync(FF, [
  "-y", "-hide_banner", "-loglevel", "error",
  "-i", wavPath,
  "-af", "loudnorm=I=-16:TP=-3:LRA=11",
  "-c:a", "aac", "-b:a", "192k", "-ar", "44100",
  m4aPath,
]);
const sz = (fs.statSync(m4aPath).size / 1024 / 1024).toFixed(2);
console.log(`Built Dancing Plague 1518 mastered soundtrack: ${m4aPath} (${sz} MB, ${DUR.toFixed(2)}s)`);
