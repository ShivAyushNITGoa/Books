import { execFileSync, spawnSync } from "child_process";
import fs from "fs";

const FFMPEG = "/home/user/.local/lib/python3.11/site-packages/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v9.0.2";
const SR = 44100;

function loadMonoTrimmed(path, targetRms = 0.165) {
  const buf = execFileSync(FFMPEG, [
    "-y", "-i", path, "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"
  ], { maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] });
  const raw = new Float32Array(buf.buffer, buf.byteOffset, buf.byteLength / 4);
  let s = 0, e = raw.length - 1;
  while (s < raw.length && Math.abs(raw[s]) < 0.006) s++;
  while (e > s && Math.abs(raw[e]) < 0.006) e--;
  s = Math.max(0, s - Math.floor(0.04 * SR));
  e = Math.min(raw.length, e + Math.floor(0.10 * SR));
  const arr = raw.slice(s, e);
  let sumSq = 0;
  for (let i = 0; i < arr.length; i++) sumSq += arr[i] * arr[i];
  const rms = Math.sqrt(sumSq / Math.max(1, arr.length)) + 1e-8;
  const g = targetRms / rms;
  const norm = Math.tanh(1.12);
  for (let i = 0; i < arr.length; i++) arr[i] = Math.tanh(arr[i] * g * 1.12) / norm;
  return arr;
}

function addEtherealReverb(arr) {
  const tail = Math.floor(0.75 * SR);
  const out = new Float32Array(arr.length + tail);
  out.set(arr, 0);
  const taps = [
    [0.043, 0.18], [0.079, -0.14], [0.131, 0.12],
    [0.217, -0.09], [0.347, 0.07], [0.512, -0.045]
  ];
  for (const [sec, g] of taps) {
    const d = Math.floor(sec * SR);
    for (let i = 0; i < arr.length; i++) out[i + d] += arr[i] * g;
  }
  return out;
}

// 1. Load C01 & C02
const c01 = loadMonoTrimmed("rise-of-dr-doom/vo/cues/C01-chronicler.mp3", 0.17);
const c02Raw = loadMonoTrimmed("rise-of-dr-doom/vo/cues/C02-loki.mp3", 0.165);
const c02 = addEtherealReverb(c02Raw);

const c01Dur = c01.length / SR;
const c02Dur = c02Raw.length / SR;

// 2. Build tight, fast-paced cinematic timeline
// P1: Cosmic Yggdrasil Dive (0.00 -> p2Start)
// P2: Earth-616 Stolen Dance & Crack (p2Start -> p3Start)
// P3: TVA Red Alarm + Loki Emerald Throne weaves golden thread (p3Start -> p4Start)
// P4: 3D Hyperspace -> Golden Rift tears over Earth-828 Latveria (p4Start -> p5Start)
// P5: Molten Iron Title Card: RISE OF DR. DOOM (p5Start -> totalDur)

const c01Start = 0.85;
const c01End = c01Start + c01Dur;
const p1Start = 0.0;
const p2Start = +(c01Start + c01Dur * 0.44).toFixed(3);
const p3Start = +(c01End + 0.55).toFixed(3);
const c02Start = +(p3Start + 0.85).toFixed(3);
const c02End = +(c02Start + c02Dur).toFixed(3);
const p4Start = +(c02End + 0.45).toFixed(3);
const p5Start = +(p4Start + 3.55).toFixed(3);
const totalDur = +(p5Start + 3.85).toFixed(3);

const timeline = {
  act: "PROLOGUE",
  title: "THE FRACTURED TREE",
  fps: 30,
  width: 1920,
  height: 1080,
  duration: totalDur,
  totalFrames: Math.ceil(totalDur * 30),
  shots: [
    { id: "P1", name: "Yggdrasil Cosmic Dive", start: p1Start, end: p2Start },
    { id: "P2", name: "Earth-616 Stolen Dance", start: p2Start, end: p3Start },
    { id: "P3", name: "Loki's Golden Mercy", start: p3Start, end: p4Start },
    { id: "P4", name: "Rift Over Earth-828", start: p4Start, end: p5Start },
    { id: "P5", name: "Title Smash: Rise of Dr. Doom", start: p5Start, end: totalDur }
  ],
  cues: [
    {
      id: "C01",
      speaker: "THE CHRONICLER",
      voice_id: "voice-23",
      color: "#94f5c8",
      start: c01Start,
      end: c01End,
      text: "They believed one stolen dance in the past could never break eternity. They were wrong."
    },
    {
      id: "C02",
      speaker: "LOKI · GOD OF STORIES",
      voice_id: "voice-04",
      color: "#ffd972",
      start: c02Start,
      end: c02End,
      text: "Just one quiet world. Let the soldier keep his peace."
    }
  ]
};

fs.writeFileSync("rise-of-dr-doom/audio/prologue-timeline.json", JSON.stringify(timeline, null, 2));

// 3. Synthesize rich stereo cinema score + foley + VO mix
const N = Math.ceil(totalDur * SR);
const vo = new Float32Array(N);
const sfxL = new Float32Array(N);
const sfxR = new Float32Array(N);
const scoreL = new Float32Array(N);
const scoreR = new Float32Array(N);

// Place VO
function addInto(dst, src, tSec, gain = 1.0) {
  const i0 = Math.floor(tSec * SR);
  for (let i = 0; i < src.length && i0 + i < dst.length; i++) {
    if (i0 + i >= 0) dst[i0 + i] += src[i] * gain;
  }
}
addInto(vo, c01, c01Start, 1.05);
addInto(vo, c02, c02Start, 1.05);

// Deterministic PRNG for noise bursts/thunder/whooshes
let seed = 133742;
function rand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 0xffffffff) * 2 - 1;
}

// A. Score Layer: Deep Cosmic Emerald Drone + Crystalline Shimmer + Nostalgic P2 Chord + Building Doom Tension
const dMin = [73.42, 110.0, 146.83, 174.61, 220.0, 293.66]; // D2, A2, D3, F3, A3, D4
for (let i = 0; i < N; i++) {
  const t = i / SR;
  const fadeIn = Math.min(1, t / 0.8);
  const fadeOut = Math.min(1, (totalDur - t) / 1.1);
  const env = fadeIn * fadeOut;

  // Deep Yggdrasil cosmic sub + fifth
  const swell = 0.68 + 0.32 * Math.sin(2 * Math.PI * 0.17 * t);
  let L = 0.16 * Math.sin(2 * Math.PI * 36.71 * t) * swell;
  let R = 0.16 * Math.sin(2 * Math.PI * 36.71 * t + 0.12) * swell;
  L += 0.10 * Math.sin(2 * Math.PI * 55.0 * t + 0.4) * swell;
  R += 0.10 * Math.sin(2 * Math.PI * 55.0 * t + 0.9) * swell;

  // Crystalline emerald Yggdrasil shimmer (P1 & P3)
  const treeWeight = t < p4Start ? 1.0 : Math.max(0, 1 - (t - p4Start) * 1.4);
  const shL =
    0.032 * Math.sin(2 * Math.PI * 587.33 * t + Math.sin(t * 1.4)) +
    0.022 * Math.sin(2 * Math.PI * 880.0 * t + 0.8) * (0.5 + 0.5 * Math.sin(t * 2.1));
  const shR =
    0.032 * Math.sin(2 * Math.PI * 589.1 * t + Math.cos(t * 1.3)) +
    0.022 * Math.sin(2 * Math.PI * 882.2 * t + 1.4) * (0.5 + 0.5 * Math.cos(t * 1.9));
  L += shL * treeWeight;
  R += shR * treeWeight;

  // Warm 1940s nostalgic Major-7th chord during P2 (fades sharply on "They were wrong.")
  if (t >= p2Start && t <= p3Start) {
    const u = (t - p2Start) / (p3Start - p2Start);
    const wEnv = Math.sin(Math.min(1, u * 3.0) * Math.PI * 0.5) * Math.max(0, 1 - Math.max(0, (u - 0.62) / 0.25));
    // BbMaj7 nostalgic warmth (233.08, 293.66, 349.23, 440.0)
    const chord =
      0.032 * Math.sin(2 * Math.PI * 233.08 * t) +
      0.026 * Math.sin(2 * Math.PI * 293.66 * t) +
      0.022 * Math.sin(2 * Math.PI * 349.23 * t) +
      0.018 * Math.sin(2 * Math.PI * 440.0 * t);
    L += chord * wEnv * 0.9;
    R += chord * wEnv * 1.1;
  }

  // Rising tension strings through P3 -> P4 -> P5
  const tension = Math.max(0, Math.min(1, (t - p3Start) / (p5Start - p3Start)));
  let stL = 0, stR = 0;
  for (let k = 0; k < dMin.length; k++) {
    const f = dMin[k];
    stL += (0.020 / (1 + k * 0.25)) * Math.sin(2 * Math.PI * f * t + k);
    stR += (0.020 / (1 + k * 0.25)) * Math.sin(2 * Math.PI * (f * 1.003) * t + k * 1.3);
  }
  L += stL * (0.35 + 1.45 * tension);
  R += stR * (0.35 + 1.45 * tension);

  scoreL[i] = L * env;
  scoreR[i] = R * env;
}

// B. Foley & Cinema SFX Cues
// 1. Opening cosmic camera whoosh (0.0s -> 1.6s)
for (let i = 0; i < Math.floor(1.6 * SR); i++) {
  const t = i / SR;
  const env = Math.sin((t / 1.6) * Math.PI) * 0.28;
  const n = rand();
  const sweep = Math.sin(2 * Math.PI * (45 + 95 * (t / 1.6)) * t);
  sfxL[i] += (n * 0.25 + sweep * 0.45) * env;
  sfxR[i] += (rand() * 0.25 + sweep * 0.45) * env;
}

// 2. Branch fracture glass/electric crack right on "They were wrong." (~c01End - 0.85s)
const crackT = Math.max(p2Start + 0.5, c01End - 0.85);
{
  const i0 = Math.floor(crackT * SR);
  const L = Math.min(Math.floor(0.95 * SR), N - i0);
  let lp = 0;
  for (let k = 0; k < L; k++) {
    const dt = k / SR;
    const n = rand();
    lp = lp * 0.82 + n * 0.18;
    const zap = Math.sin(2 * Math.PI * (1400 * Math.exp(-dt * 7) + 120) * dt) * Math.exp(-dt * 8);
    const sub = Math.sin(2 * Math.PI * 52 * dt) * Math.exp(-dt * 5.5);
    const env = Math.min(1, dt / 0.005) * Math.exp(-dt * 4.2);
    sfxL[i0 + k] += (zap * 0.30 + sub * 0.48 + lp * 0.35) * env;
    sfxR[i0 + k] += (zap * 0.28 + sub * 0.48 + (n * 0.15 + lp * 0.25)) * env;
  }
}

// 3. TVA Red Pruning Alarm Pulses at start of P3 (3 urgent metallic sonar pings)
for (let p = 0; p < 3; p++) {
  const pingT = p3Start + 0.12 + p * 0.46;
  const i0 = Math.floor(pingT * SR);
  const L = Math.min(Math.floor(0.32 * SR), N - i0);
  for (let k = 0; k < L; k++) {
    const dt = k / SR;
    const env = Math.min(1, dt / 0.008) * Math.exp(-dt * 10.5);
    const sig = 0.24 * Math.sin(2 * Math.PI * 740 * dt) + 0.14 * Math.sin(2 * Math.PI * 1110 * dt);
    sfxL[i0 + k] += sig * env * (p % 2 === 0 ? 1.0 : 0.75);
    sfxR[i0 + k] += sig * env * (p % 2 === 0 ? 0.75 : 1.0);
  }
}

// 4. Loki's Golden Magic Weave Shimmer Swell (c02Start + 0.9s -> p4Start)
{
  const i0 = Math.floor((c02Start + 0.9) * SR);
  const dur = Math.max(1.0, p4Start - (c02Start + 0.9) + 0.35);
  const L = Math.min(Math.floor(dur * SR), N - i0);
  const freqs = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  for (let k = 0; k < L; k++) {
    const dt = k / SR;
    const env = Math.sin((dt / dur) * Math.PI) * 0.16;
    let g = 0;
    for (let fIdx = 0; fIdx < freqs.length; fIdx++) {
      g += Math.sin(2 * Math.PI * (freqs[fIdx] * (1 + 0.04 * dt / dur)) * dt + fIdx) * (0.28 / (1 + fIdx * 0.3));
    }
    sfxL[i0 + k] += g * env;
    sfxR[i0 + k] += g * env * 0.95;
  }
}

// 5. P4: Dimensional Sky-Tear Crack + Descending Shockwave Roar (p4Start -> p5Start)
{
  const i0 = Math.floor(p4Start * SR);
  const dur = p5Start - p4Start;
  const L = Math.min(Math.floor(dur * SR), N - i0);
  let lpL = 0, lpR = 0;
  for (let k = 0; k < L; k++) {
    const dt = k / SR;
    const u = dt / dur;
    // Sky-tear thunder boom at u=0.12
    const boom = dt > 0.25 ? Math.exp(-(dt - 0.25) * 2.8) * Math.sin(2 * Math.PI * (65 * Math.exp(-(dt - 0.25) * 1.5) + 28) * (dt - 0.25)) : 0;
    // Rising shockwave riser approaching P5
    const riserFreq = 48 + Math.pow(u, 2.2) * 320;
    const riser = Math.sin(2 * Math.PI * riserFreq * dt) * Math.pow(u, 1.8) * 0.35;
    lpL = lpL * 0.88 + rand() * 0.12;
    lpR = lpR * 0.88 + rand() * 0.12;
    const windEnv = (0.18 + 0.65 * Math.pow(u, 1.6)) * Math.min(1, dt / 0.2);
    sfxL[i0 + k] += boom * 0.42 + riser + lpL * windEnv;
    sfxR[i0 + k] += boom * 0.42 + riser * 0.96 + lpR * windEnv;
  }
}

// 6. P5: EARTH-SHATTERING IRON ANVIL CLANG + MASSIVE DOOM BRASS BRAAM (p5Start -> totalDur)
{
  const i0 = Math.floor(p5Start * SR);
  const L = Math.min(Math.floor(3.6 * SR), N - i0);
  for (let k = 0; k < L; k++) {
    const dt = k / SR;
    // Forged Iron Anvil ring (metallic inharmonic partials)
    const anvil =
      0.34 * Math.sin(2 * Math.PI * 587.0 * dt) * Math.exp(-dt * 2.4) +
      0.26 * Math.sin(2 * Math.PI * 932.0 * dt) * Math.exp(-dt * 3.2) +
      0.22 * Math.sin(2 * Math.PI * 1480.0 * dt) * Math.exp(-dt * 4.6) +
      0.16 * Math.sin(2 * Math.PI * 2349.0 * dt) * Math.exp(-dt * 6.8) +
      0.55 * Math.sin(2 * Math.PI * 46.0 * dt) * Math.exp(-dt * 2.2);
    const anvilEnv = Math.min(1, dt / 0.003);

    // Massive dark brass braam (D1 + D2 + A2 + F3 + D3 distorted)
    const bEnv = Math.min(1, dt / 0.06) * Math.exp(-Math.max(0, dt - 1.15) * 1.45);
    const rawB =
      0.42 * Math.sin(2 * Math.PI * 36.71 * dt) +
      0.36 * Math.sin(2 * Math.PI * 73.42 * dt) +
      0.26 * Math.sin(2 * Math.PI * 110.00 * dt) +
      0.20 * Math.sin(2 * Math.PI * 146.83 * dt) +
      0.14 * Math.sin(2 * Math.PI * 174.61 * dt) +
      0.10 * Math.sin(2 * Math.PI * 220.00 * dt);
    const braam = Math.tanh(rawB * 2.2) * 0.56 * bEnv;

    // Second distant anvil echo at +0.62s
    const dt2 = dt - 0.62;
    const anvil2 = dt2 > 0
      ? (0.16 * Math.sin(2 * Math.PI * 587 * dt2) + 0.12 * Math.sin(2 * Math.PI * 932 * dt2)) * Math.exp(-dt2 * 4.0)
      : 0;

    sfxL[i0 + k] += anvil * anvilEnv * 0.55 + braam + anvil2;
    sfxR[i0 + k] += anvil * anvilEnv * 0.52 + braam * 0.98 + anvil2 * 1.08;
  }
}

// 4. Master Stereo Bus with crisp voice-aware ducking & cinema limiter
let env = 0;
const masterL = new Float32Array(N);
const masterR = new Float32Array(N);
for (let i = 0; i < N; i++) {
  const v = Math.abs(vo[i]);
  env = v > env ? env * 0.982 + v * 0.018 : env * 0.9992 + v * 0.0008;
  const duck = Math.max(0.32, Math.min(1.0, 1.0 - env * 3.8));
  const mL = vo[i] * 1.08 + scoreL[i] * duck * 0.72 + sfxL[i] * (0.58 + 0.42 * duck);
  const mR = vo[i] * 1.08 + scoreR[i] * duck * 0.72 + sfxR[i] * (0.58 + 0.42 * duck);
  masterL[i] = Math.tanh(mL * 1.06) * 0.94;
  masterR[i] = Math.tanh(mR * 1.06) * 0.94;
}

const pcm = Buffer.alloc(N * 4);
for (let i = 0; i < N; i++) {
  pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(masterL[i] * 32767))), i * 4);
  pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(masterR[i] * 32767))), i * 4 + 2);
}

for (const [out, args] of [
  ["rise-of-dr-doom/audio/prologue-master.mp3", ["-c:a", "libmp3lame", "-b:a", "192k"]],
  ["rise-of-dr-doom/audio/prologue-master.m4a", ["-c:a", "aac", "-b:a", "192k"]]
]) {
  const res = spawnSync(FFMPEG, [
    "-y", "-f", "s16le", "-ar", String(SR), "-ac", "2", "-i", "pipe:0",
    ...args, out
  ], { input: pcm, stdio: ["pipe", "ignore", "ignore"] });
  if (res.status !== 0) throw new Error(`ffmpeg failed for ${out}`);
}

console.log("=== PROLOGUE AUDIO MASTERED ===");
console.log(`Duration: ${totalDur}s (${timeline.totalFrames} frames @ 30fps)`);
for (const s of timeline.shots) {
  console.log(`  Shot ${s.id} (${s.name}): ${s.start.toFixed(2)}s -> ${s.end.toFixed(2)}s (${(s.end - s.start).toFixed(2)}s)`);
}
for (const c of timeline.cues) {
  console.log(`  Cue  ${c.id} (${c.speaker}): ${c.start.toFixed(2)}s -> ${c.end.toFixed(2)}s (${(c.end - c.start).toFixed(2)}s)`);
}
