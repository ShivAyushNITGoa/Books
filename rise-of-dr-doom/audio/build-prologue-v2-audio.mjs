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

// Subtle TVA brass-console radio comm presence for O.B. (keeps speech super clear!)
function tvaCommFx(arr) {
  const out = new Float32Array(arr.length);
  let prev = 0, hp = 0;
  for (let i = 0; i < arr.length; i++) {
    // Gentle high-pass (~220Hz) + slight warm saturation + tiny room reflection
    hp = 0.968 * (hp + arr[i] - prev);
    prev = arr[i];
    out[i] = Math.tanh(hp * 1.25) * 0.94;
  }
  const d = Math.floor(0.018 * SR);
  for (let i = d; i < arr.length; i++) out[i] += out[i - d] * 0.11;
  return out;
}

// Ethereal cosmic throne chamber reverb for Loki
function etherealReverb(arr) {
  const tail = Math.floor(0.8 * SR);
  const out = new Float32Array(arr.length + tail);
  out.set(arr, 0);
  const taps = [
    [0.041, 0.17], [0.079, -0.13], [0.134, 0.11],
    [0.219, -0.08], [0.351, 0.06], [0.520, -0.04]
  ];
  for (const [sec, g] of taps) {
    const d = Math.floor(sec * SR);
    for (let i = 0; i < arr.length; i++) out[i + d] += arr[i] * g;
  }
  return out;
}

// Load all 6 Prologue cues (3 characters: Chronicler, O.B., Loki)
const c01 = loadMonoTrimmed("rise-of-dr-doom/vo/prologue/C01-chronicler.mp3", 0.175);
const c02 = loadMonoTrimmed("rise-of-dr-doom/vo/prologue/C02-chronicler.mp3", 0.18);
const c03 = tvaCommFx(loadMonoTrimmed("rise-of-dr-doom/vo/prologue/C03-ob.mp3", 0.165));
const c04Raw = loadMonoTrimmed("rise-of-dr-doom/vo/prologue/C04-loki.mp3", 0.17);
const c04 = etherealReverb(c04Raw);
const c05 = tvaCommFx(loadMonoTrimmed("rise-of-dr-doom/vo/prologue/C05-ob.mp3", 0.165));
const c06Raw = loadMonoTrimmed("rise-of-dr-doom/vo/prologue/C06-loki.mp3", 0.17);
const c06 = etherealReverb(c06Raw);

const d01 = c01.length / SR;
const d02 = c02.length / SR;
const d03 = c03.length / SR;
const d04 = c04Raw.length / SR;
const d05 = c05.length / SR;
const d06 = c06Raw.length / SR;

// Fast-paced 10-shot theatrical edit with true shot/reverse-shot conversation!
const c01Start = 0.85;
const c01End   = +(c01Start + d01).toFixed(3);
const c02Start = +(c01End + 0.42).toFixed(3);
const c02End   = +(c02Start + d02).toFixed(3);

// Shots P01 -> P03 cover Chronicler intro & 1949 dance shatter
const p01Start = 0.0;
const p02Start = +(c01Start + d01 * 0.44).toFixed(3); // Dive into Earth-616 branch
const p03Start = +(c01Start + d01 * 0.66).toFixed(3); // Warm 1949 dance -> cracks on C02!

// Shot P04: Cut to TVA Control Room (O.B. frantic call)
const p04Start = +(c02End + 0.65).toFixed(3);
const c03Start = +(p04Start + 0.42).toFixed(3);
const c03End   = +(c03Start + d03).toFixed(3);

// Shot P05: Cut to Loki on Emerald Throne ("Stand down, Ouroboros...")
const p05Start = +(c03End + 0.25).toFixed(3);
const c04Start = +(p05Start + 0.35).toFixed(3);
const c04End   = +(c04Start + d04).toFixed(3);

// Shot P05b: Fast Reverse-Cut back to O.B. warning about energy shockwave!
const p05bStart = +(c04End + 0.22).toFixed(3);
const c05Start  = +(p05bStart + 0.22).toFixed(3);
const c05End    = +(c05Start + d05).toFixed(3);

// Shot P06: Cut to Loki's glowing hands weaving golden thread around Steve, Peggy & baby James!
const p06Start = +(c05End + 0.24).toFixed(3);
const c06Start = +(p06Start + 0.38).toFixed(3);
const c06End   = +(c06Start + d06).toFixed(3);

// Shot P07: High-speed 3D Hyperspace Corridor Rush (pure cinema momentum!)
const p07Start = +(c06End + 0.45).toFixed(3);
// Shot P08: Golden-Emerald Sky Wound tearing open over Castle Doom, Latveria!
const p08Start = +(p07Start + 1.55).toFixed(3);
// Shot P09: Molten Iron Title Smash — RISE OF DR. DOOM!
const p09Start = +(p08Start + 4.15).toFixed(3);
const totalDur = +(p09Start + 4.45).toFixed(3);

const timeline = {
  act: "PROLOGUE",
  title: "THE MERCY THAT BROKE ETERNITY",
  fps: 30,
  width: 1920,
  height: 1080,
  duration: totalDur,
  totalFrames: Math.ceil(totalDur * 30),
  shots: [
    { id: "P01",  name: "Yggdrasil World Tree",        start: p01Start,  end: p02Start  },
    { id: "P02",  name: "Earth-616 Divergence",        start: p02Start,  end: p03Start  },
    { id: "P03",  name: "1949 Stolen Dance & Crack",   start: p03Start,  end: p04Start  },
    { id: "P04",  name: "TVA Red Alert (O.B.)",        start: p04Start,  end: p05Start  },
    { id: "P05",  name: "Loki · Throne of Stories",    start: p05Start,  end: p05bStart },
    { id: "P05b", name: "O.B.'s Shockwave Warning",    start: p05bStart, end: p06Start  },
    { id: "P06",  name: "Loki's Golden Mercy",         start: p06Start,  end: p07Start  },
    { id: "P07",  name: "3D Hyperspace Rift",          start: p07Start,  end: p08Start  },
    { id: "P08",  name: "Sky Wound Over Latveria",     start: p08Start,  end: p09Start  },
    { id: "P09",  name: "Title Smash · Rise of Doom",  start: p09Start,  end: totalDur  }
  ],
  cues: [
    { id: "C01", speaker: "THE CHRONICLER", voice_id: "voice-23", color: "#94f5c8", start: c01Start, end: c01End,
      text: "Across infinity, every war leaves a scar. They believed the snap of iron fingers bought peace forever. They believed one stolen dance in the past was too small to tip the scales of eternity." },
    { id: "C02", speaker: "THE CHRONICLER", voice_id: "voice-23", color: "#ff7a90", start: c02Start, end: c02End,
      text: "They were wrong." },
    { id: "C03", speaker: "O.B. · TVA CONTROL", voice_id: "voice-21", color: "#ffb266", start: c03Start, end: c03End,
      text: "Loki, can you hear me? The Earth-616 divergence just went supercritical! Captain Rogers is still off-branch with Peggy Carter—and now they have a child! The automated loom is locking on to prune the whole branch!" },
    { id: "C04", speaker: "LOKI · GOD OF STORIES", voice_id: "voice-04", color: "#88ffbe", start: c04Start, end: c04End,
      text: "Stand down, Ouroboros. He bled for every soul on this tree. I will not erase his family." },
    { id: "C05", speaker: "O.B. · TVA CONTROL", voice_id: "voice-21", color: "#ffb266", start: c05Start, end: c05End,
      text: "Wait—if you relocate three temporal anomalies into a clean reality without dampening the mass displacement, the energy shockwave has to discharge somewhere!" },
    { id: "C06", speaker: "LOKI · GOD OF STORIES", voice_id: "voice-04", color: "#ffe17d", start: c06Start, end: c06End,
      text: "Earth-828 has no Steve Rogers. Its skies are quiet. Just one safe world, old friend. Let the soldier keep his peace." }
  ]
};

fs.writeFileSync("rise-of-dr-doom/audio/prologue-v2-timeline.json", JSON.stringify(timeline, null, 2));

// Synthesize rich cinema orchestral bed + character-matched foley + dramatic SFX!
const N = Math.ceil(totalDur * SR);
const vo = new Float32Array(N);
const scoreL = new Float32Array(N);
const scoreR = new Float32Array(N);
const sfxL = new Float32Array(N);
const sfxR = new Float32Array(N);

function addInto(dst, src, tSec, gain = 1.0) {
  const i0 = Math.floor(tSec * SR);
  for (let i = 0; i < src.length && i0 + i < dst.length; i++) {
    if (i0 + i >= 0) dst[i0 + i] += src[i] * gain;
  }
}
addInto(vo, c01, c01Start, 1.06);
addInto(vo, c02, c02Start, 1.10);
addInto(vo, c03, c03Start, 1.05);
addInto(vo, c04, c04Start, 1.06);
addInto(vo, c05, c05Start, 1.05);
addInto(vo, c06, c06Start, 1.06);

let seed = 9876543;
function rand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 0xffffffff) * 2 - 1;
}

// A. Dynamic Multi-Act Film Score
const dMin = [73.42, 110.0, 146.83, 174.61, 220.0, 293.66];
for (let i = 0; i < N; i++) {
  const t = i / SR;
  const fadeIn = Math.min(1, t / 0.8);
  const fadeOut = Math.min(1, (totalDur - t) / 1.2);
  const env = fadeIn * fadeOut;

  const swell = 0.68 + 0.32 * Math.sin(2 * Math.PI * 0.14 * t);
  let L = 0.15 * Math.sin(2 * Math.PI * 36.71 * t) * swell;
  let R = 0.15 * Math.sin(2 * Math.PI * 36.71 * t + 0.15) * swell;
  L += 0.095 * Math.sin(2 * Math.PI * 55.0 * t + 0.4) * swell;
  R += 0.095 * Math.sin(2 * Math.PI * 55.0 * t + 0.9) * swell;

  // Crystalline Yggdrasil shimmer (P01-P02 & P05-P06)
  const treeZone = (t < p03Start) || (t >= p05Start && t < p05bStart) || (t >= p06Start && t < p07Start);
  if (treeZone) {
    L += 0.028 * Math.sin(2 * Math.PI * 587.33 * t + Math.sin(t * 1.4));
    R += 0.028 * Math.sin(2 * Math.PI * 589.2 * t + Math.cos(t * 1.3));
  }

  // Warm 1940s BbMaj7 nostalgic string chord during P03 (drops suddenly on "They were wrong.")
  if (t >= p03Start && t < c02Start) {
    const wEnv = Math.sin(Math.min(1, (t - p03Start) / 0.8) * Math.PI * 0.5);
    const ch = 0.030 * Math.sin(2 * Math.PI * 233.08 * t) + 0.025 * Math.sin(2 * Math.PI * 293.66 * t) + 0.020 * Math.sin(2 * Math.PI * 349.23 * t);
    L += ch * wEnv; R += ch * wEnv * 1.05;
  }

  // Urgent pulsing bass ostinato during TVA Red Alert (P04 & P05b)
  if ((t >= p04Start && t < p05Start) || (t >= p05bStart && t < p06Start)) {
    const pulse = Math.pow(0.5 + 0.5 * Math.sin(2 * Math.PI * 3.2 * t), 2.5);
    const ost = 0.085 * pulse * Math.sin(2 * Math.PI * 73.42 * t);
    L += ost; R += ost * 0.95;
  }

  // Rising epic D-minor strings from P06 -> P09 climax
  const tension = Math.max(0, Math.min(1, (t - p05Start) / (p09Start - p05Start)));
  let stL = 0, stR = 0;
  for (let k = 0; k < dMin.length; k++) {
    const f = dMin[k];
    stL += (0.018 / (1 + k * 0.25)) * Math.sin(2 * Math.PI * f * t + k);
    stR += (0.018 / (1 + k * 0.25)) * Math.sin(2 * Math.PI * (f * 1.003) * t + k * 1.2);
  }
  L += stL * (0.30 + 1.55 * tension);
  R += stR * (0.30 + 1.55 * tension);

  scoreL[i] = L * env;
  scoreR[i] = R * env;
}

// B. Cinema Foley & Impact SFX
// 1. Opening cosmic camera whoosh (0.0 -> 1.8s)
for (let i = 0; i < Math.floor(1.8 * SR); i++) {
  const t = i / SR;
  const env = Math.sin((t / 1.8) * Math.PI) * 0.26;
  sfxL[i] += (rand() * 0.2 + Math.sin(2 * Math.PI * (42 + 88 * (t / 1.8)) * t) * 0.4) * env;
  sfxR[i] += (rand() * 0.2 + Math.sin(2 * Math.PI * (43 + 88 * (t / 1.8)) * t) * 0.4) * env;
}

// 2. Crimson Glass Shatter & Sub-Drop RIGHT ON C02 ("They were wrong.")
{
  const i0 = Math.floor(c02Start * SR);
  const L = Math.min(Math.floor(1.2 * SR), N - i0);
  let lp = 0;
  for (let k = 0; k < L; k++) {
    const dt = k / SR;
    const n = rand();
    lp = lp * 0.80 + n * 0.20;
    const zap = Math.sin(2 * Math.PI * (1600 * Math.exp(-dt * 8) + 110) * dt) * Math.exp(-dt * 7);
    const sub = Math.sin(2 * Math.PI * (58 * Math.exp(-dt * 1.4) + 28) * dt) * Math.exp(-dt * 3.2);
    const env = Math.min(1, dt / 0.004) * Math.exp(-dt * 3.0);
    sfxL[i0 + k] += (zap * 0.28 + sub * 0.52 + lp * 0.38) * env;
    sfxR[i0 + k] += (zap * 0.26 + sub * 0.52 + (n * 0.16 + lp * 0.24)) * env;
  }
}

// 3. TVA Metallic Red Alarm Klaxon Pings across P04 & P05b
const pingTimes = [];
for (let pt = p04Start + 0.12; pt < p05Start - 0.3; pt += 1.05) pingTimes.push(pt);
for (let pt = p05bStart + 0.10; pt < p06Start - 0.2; pt += 0.90) pingTimes.push(pt);
for (const pt of pingTimes) {
  const i0 = Math.floor(pt * SR);
  const L = Math.min(Math.floor(0.28 * SR), N - i0);
  for (let k = 0; k < L; k++) {
    const dt = k / SR;
    const env = Math.min(1, dt / 0.008) * Math.exp(-dt * 11.5);
    const sig = 0.20 * Math.sin(2 * Math.PI * 760 * dt) + 0.11 * Math.sin(2 * Math.PI * 1140 * dt);
    sfxL[i0 + k] += sig * env;
    sfxR[i0 + k] += sig * env * 0.85;
  }
}

// 4. Loki's Golden Magic Surge in P06 -> Hyperspace Rift Roar in P07
{
  const i0 = Math.floor((p06Start + 1.2) * SR);
  const dur = (p08Start - (p06Start + 1.2));
  const L = Math.min(Math.floor(dur * SR), N - i0);
  const freqs = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  let lp = 0;
  for (let k = 0; k < L; k++) {
    const dt = k / SR;
    const u = dt / dur;
    const env = Math.sin(u * Math.PI) * 0.18;
    let g = 0;
    for (let fIdx = 0; fIdx < freqs.length; fIdx++) {
      g += Math.sin(2 * Math.PI * (freqs[fIdx] * (1 + 0.06 * u)) * dt + fIdx) * (0.28 / (1 + fIdx * 0.3));
    }
    // Hyperspace wind rush peaks during P07
    const tAbs = p06Start + 1.2 + dt;
    const warp = tAbs >= p07Start ? Math.sin(((tAbs - p07Start) / (p08Start - p07Start)) * Math.PI) : 0;
    lp = lp * 0.85 + rand() * 0.15;
    sfxL[i0 + k] += g * env + lp * warp * 0.48 + Math.sin(2 * Math.PI * (60 + warp * 140) * dt) * warp * 0.25;
    sfxR[i0 + k] += g * env * 0.96 + (lp * 0.7 + rand() * 0.1) * warp * 0.48 + Math.sin(2 * Math.PI * (61 + warp * 140) * dt) * warp * 0.25;
  }
}

// 5. P08: Dimensional Sky-Tear Thunder Crack + Descending Shockwave Riser -> Observatory Detonation!
{
  const i0 = Math.floor(p08Start * SR);
  const dur = p09Start - p08Start;
  const L = Math.min(Math.floor(dur * SR), N - i0);
  let lpL = 0, lpR = 0;
  for (let k = 0; k < L; k++) {
    const dt = k / SR;
    const u = dt / dur;
    const thunder = dt > 0.35 ? Math.exp(-(dt - 0.35) * 2.1) * Math.sin(2 * Math.PI * (62 * Math.exp(-(dt - 0.35) * 1.3) + 26) * (dt - 0.35)) : 0;
    const riserFreq = 46 + Math.pow(u, 2.3) * 340;
    const riser = Math.sin(2 * Math.PI * riserFreq * dt) * Math.pow(u, 1.8) * 0.38;
    lpL = lpL * 0.88 + rand() * 0.12;
    lpR = lpR * 0.88 + rand() * 0.12;
    const windEnv = (0.16 + 0.68 * Math.pow(u, 1.6)) * Math.min(1, dt / 0.25);
    sfxL[i0 + k] += thunder * 0.45 + riser + lpL * windEnv;
    sfxR[i0 + k] += thunder * 0.45 + riser * 0.96 + lpR * windEnv;
  }
}

// 6. P09: EARTH-SHATTERING IRON ANVIL CLANG + MASSIVE DOOM BRASS BRAAM!
{
  const i0 = Math.floor(p09Start * SR);
  const L = Math.min(Math.floor(4.3 * SR), N - i0);
  for (let k = 0; k < L; k++) {
    const dt = k / SR;
    const anvil =
      0.36 * Math.sin(2 * Math.PI * 587.0 * dt) * Math.exp(-dt * 2.2) +
      0.28 * Math.sin(2 * Math.PI * 932.0 * dt) * Math.exp(-dt * 3.0) +
      0.22 * Math.sin(2 * Math.PI * 1480.0 * dt) * Math.exp(-dt * 4.4) +
      0.16 * Math.sin(2 * Math.PI * 2349.0 * dt) * Math.exp(-dt * 6.5) +
      0.58 * Math.sin(2 * Math.PI * 44.0 * dt) * Math.exp(-dt * 2.0);
    const anvilEnv = Math.min(1, dt / 0.003);

    const bEnv = Math.min(1, dt / 0.06) * Math.exp(-Math.max(0, dt - 1.35) * 1.35);
    const rawB =
      0.44 * Math.sin(2 * Math.PI * 36.71 * dt) +
      0.36 * Math.sin(2 * Math.PI * 73.42 * dt) +
      0.26 * Math.sin(2 * Math.PI * 110.00 * dt) +
      0.20 * Math.sin(2 * Math.PI * 146.83 * dt) +
      0.14 * Math.sin(2 * Math.PI * 174.61 * dt) +
      0.10 * Math.sin(2 * Math.PI * 220.00 * dt);
    const braam = Math.tanh(rawB * 2.3) * 0.58 * bEnv;

    const dt2 = dt - 0.68;
    const anvil2 = dt2 > 0
      ? (0.18 * Math.sin(2 * Math.PI * 587 * dt2) + 0.13 * Math.sin(2 * Math.PI * 932 * dt2)) * Math.exp(-dt2 * 3.8)
      : 0;

    sfxL[i0 + k] += anvil * anvilEnv * 0.56 + braam + anvil2;
    sfxR[i0 + k] += anvil * anvilEnv * 0.54 + braam * 0.98 + anvil2 * 1.08;
  }
}

// Master Bus with voice-priority smooth ducking
let env = 0;
const masterL = new Float32Array(N);
const masterR = new Float32Array(N);
for (let i = 0; i < N; i++) {
  const v = Math.abs(vo[i]);
  env = v > env ? env * 0.982 + v * 0.018 : env * 0.9992 + v * 0.0008;
  const duck = Math.max(0.28, Math.min(1.0, 1.0 - env * 4.0));
  const mL = vo[i] * 1.08 + scoreL[i] * duck * 0.72 + sfxL[i] * (0.52 + 0.48 * duck);
  const mR = vo[i] * 1.08 + scoreR[i] * duck * 0.72 + sfxR[i] * (0.52 + 0.48 * duck);
  masterL[i] = Math.tanh(mL * 1.06) * 0.94;
  masterR[i] = Math.tanh(mR * 1.06) * 0.94;
}

const pcm = Buffer.alloc(N * 4);
for (let i = 0; i < N; i++) {
  pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(masterL[i] * 32767))), i * 4);
  pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(masterR[i] * 32767))), i * 4 + 2);
}

for (const [out, args] of [
  ["rise-of-dr-doom/audio/prologue-v2-master.mp3", ["-c:a", "libmp3lame", "-b:a", "192k"]],
  ["rise-of-dr-doom/audio/prologue-v2-master.m4a", ["-c:a", "aac", "-b:a", "192k"]]
]) {
  const res = spawnSync(FFMPEG, [
    "-y", "-f", "s16le", "-ar", String(SR), "-ac", "2", "-i", "pipe:0",
    ...args, out
  ], { input: pcm, stdio: ["pipe", "ignore", "ignore"] });
  if (res.status !== 0) throw new Error(`ffmpeg failed for ${out}`);
}

console.log("=== EXPANDED PROLOGUE V2 AUDIO MASTERED ===");
console.log(`Duration: ${totalDur}s (${timeline.totalFrames} frames @ 30fps) | 10 shots | 6 multi-character cues`);
for (const s of timeline.shots) {
  console.log(`  Shot ${s.id.padEnd(4)} (${s.name.padEnd(28)}): ${s.start.toFixed(2)}s -> ${s.end.toFixed(2)}s (${(s.end - s.start).toFixed(2)}s)`);
}
for (const c of timeline.cues) {
  console.log(`  Cue  ${c.id}  (${c.speaker.padEnd(21)}): ${c.start.toFixed(2)}s -> ${c.end.toFixed(2)}s (${(c.end - c.start).toFixed(2)}s)`);
}
