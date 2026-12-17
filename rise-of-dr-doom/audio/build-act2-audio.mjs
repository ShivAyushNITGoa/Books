// Act II Master Cinema Audio & 30fps Lip-Sync Envelope Builder (SYMPHONIC CONCERT HALL V1!)
// "ACT II: IRON, ASH, AND THE HAAZARETH" — Subterranean Forge, Masking Ritual & Raising the Haazareth Three!
// Features:
//  - Subtle metallic titanium Iron Mask resonance on Doctor Doom (C15, C16, C17) — zero loss of clarity!
//  - Six timed forged hammer-on-anvil strikes (0.35s -> 5.85s), searing steam mask-press (15.55s),
//    titanium armor plate locks, holographic forensics shimmer, grimoire occult fire, cathedral floor fracture,
//    and 3 elemental risers synced to "Emerald, Amethyst, Heliodor!"
//  - Concert Hall Stereo Diffusion Reverb across dark symphonic strings, gothic pipe organ, choir,
//    orchestral timpani/taiko war drums & Doctor Doom's low brass theme!
//  - Velvety SFX master balance (0.28) + voice-priority sidechain ducking!

import { execFileSync, spawnSync } from "child_process";
import fs from "fs";

const FFMPEG = "/home/user/.local/lib/python3.11/site-packages/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v9.0.2";
const SR = 44100;

function loadMonoTrimmed(path, targetRms = 0.172) {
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

// Subtle Titanium Iron Mask Resonance + Stone Vault Early Reflections (for Doctor Doom C15-C17!)
function applyDoomMaskFX(arr, cathedralMix = 0.14) {
  const tail = Math.floor(0.55 * SR);
  const out = new Float32Array(arr.length + tail);
  const dA = Math.floor(0.0031 * SR); // 3.1ms tight iron mask interior cavity!
  const dB = Math.floor(0.0064 * SR); // 6.4ms cheek-plate metallic sheen
  const dC = Math.floor(0.0112 * SR);
  let lp = 0;
  for (let i = 0; i < arr.length; i++) {
    const x = arr[i];
    const rA = i >= dA ? arr[i - dA] : 0;
    const rB = i >= dB ? arr[i - dB] : 0;
    const rC = i >= dC ? arr[i - dC] : 0;
    // Metallic mask coloration + warm low-chest gravitas
    lp = lp * 0.90 + x * 0.10;
    const masked = x * 0.88 + rA * 0.18 - rB * 0.13 + rC * 0.08 + lp * 0.18;
    out[i] += masked;
  }
  // Stone forge / Gothic cathedral reflections
  const taps = [[0.032, cathedralMix], [0.074, -cathedralMix * 0.72], [0.132, cathedralMix * 0.48], [0.215, -cathedralMix * 0.28]];
  for (const [sec, g] of taps) {
    const d = Math.floor(sec * SR);
    for (let i = 0; i < arr.length; i++) out[i + d] += out[i] * g;
  }
  return out;
}

function warmVaultRoom(arr, mix = 0.11) {
  const tail = Math.floor(0.45 * SR);
  const out = new Float32Array(arr.length + tail);
  out.set(arr, 0);
  const taps = [[0.024, mix], [0.061, -mix * 0.72], [0.118, mix * 0.45], [0.188, -mix * 0.24]];
  for (const [sec, g] of taps) {
    const d = Math.floor(sec * SR);
    for (let i = 0; i < arr.length; i++) out[i + d] += arr[i] * g;
  }
  return out;
}

// Load all 4 Act II VO clips
const c14Raw = loadMonoTrimmed("rise-of-dr-doom/vo/act2/C14-chronicler.mp3", 0.175);
const c15Raw = loadMonoTrimmed("rise-of-dr-doom/vo/act2/C15-doom.mp3", 0.182);
const c16Raw = loadMonoTrimmed("rise-of-dr-doom/vo/act2/C16-doom.mp3", 0.182);
const c17Raw = loadMonoTrimmed("rise-of-dr-doom/vo/act2/C17-doom.mp3", 0.188);

const d14 = c14Raw.length / SR; // ~10.476s
const d15 = c15Raw.length / SR; // ~10.487s
const d16 = c16Raw.length / SR; // ~15.327s
const d17 = c17Raw.length / SR; // ~16.965s

// EXACT CINEMA PACING TIMESTAMPS FOR ACT II (~67.5s tight epic arc!)
const c14Start = 2.40;
const c14End   = +(c14Start + d14).toFixed(3); // ~12.876s

const maskPressTime = 15.55;                   // Iconic white-hot mask press -> steam explosion!
const c15Start = 17.30;                        // Doom speaks immediately through sealed iron mask!
const c15End   = +(c15Start + d15).toFixed(3); // ~27.787s

const a204Start = +(c15End + 0.85).toFixed(3); // ~28.637s -> Enter Necromantic Cathedral Lab
const c16Start  = +(a204Start + 0.40).toFixed(3); // ~29.037s
const c16End    = +(c16Start + d16).toFixed(3);   // ~44.364s

const a205Start = +(c16End + 0.70).toFixed(3);    // ~45.064s -> Carve Towering Rotating Sigil
const c17Start  = +(a205Start + 0.45).toFixed(3); // ~45.514s
const c17End    = +(c17Start + d17).toFixed(3);   // ~62.479s
const totalDur  = +(c17End + 4.40).toFixed(3);    // ~66.879s -> Epic Doom + Haazareth Finale Hold!

// Key visual event timestamps locked to actual audio cues!
const hammerTimes = [0.35, 1.45, 2.55, 3.65, 4.75, 5.85]; // SIX thunderous strikes of the hammer!
const a202Start = 8.10;                                   // White-hot iron mask lifted from forge
const a203Start = 13.60;                                  // Low-angle scarred Victor -> mask press -> armor seal
const a206Start = +(c17Start + 2.50).toFixed(3);          // Floor cracks open right on "Emerald, Amethyst, Heliodor!"
const riseEmerald  = +(c17Start + 2.65).toFixed(3);       // Exact acoustic onset of "Emerald,"
const riseAmethyst = +(c17Start + 3.67).toFixed(3);       // Exact acoustic onset of "Amethyst,"
const riseHeliodor = +(c17Start + 4.49).toFixed(3);       // Exact acoustic onset of "Heliodor!"

const timeline = {
  act: "ACT_2",
  title: "IRON, ASH, AND THE HAAZARETH",
  fps: 30,
  width: 1920,
  height: 1080,
  duration: totalDur,
  totalFrames: Math.ceil(totalDur * 30),
  shots: [
    { id: "A201", name: "Subterranean Forge · Six Strikes", start: 0.0,       end: a202Start },
    { id: "A202", name: "White-Hot Mask & Smiths",          start: a202Start, end: a203Start },
    { id: "A203", name: "The Masking Ritual & Armor Seal",  start: a203Start, end: a204Start },
    { id: "A204", name: "Holographic Forensics & Grimoires",start: a204Start, end: a205Start },
    { id: "A205", name: "Carving the Necromantic Sigil",    start: a205Start, end: a206Start },
    { id: "A206", name: "Rising of the Haazareth Three",    start: a206Start, end: totalDur  }
  ],
  cues: [
    { id: "C14", speaker: "THE CHRONICLER", voice_id: "voice-23", color: "#ffd88a", start: c14Start, end: c14End,
      text: "Six strikes of the hammer. Six vows sworn in silence. Grief did not weaken Victor von Doom. It burned away every trace of hesitation." },
    { id: "C15", speaker: "DOCTOR DOOM", voice_id: "voice-11", color: "#7effbe", start: c15Start, end: c15End,
      text: "The old world left me scars and ash. Let the multiverse look upon perfection, forged in the fire of what they stole from me." },
    { id: "C16", speaker: "DOCTOR DOOM", voice_id: "voice-11", color: "#7effbe", start: c16Start, end: c16End,
      text: "This was no accident. Someone beyond my universe dumped their contraband across our sky and walked away unpunished. Physics alone cannot reach them. So I shall fuse science with my mother's forbidden art." },
    { id: "C17", speaker: "DOCTOR DOOM", voice_id: "voice-11", color: "#7effbe", start: c17Start, end: c17End,
      text: "Rise, Haazareth! Emerald, Amethyst, Heliodor! I summon you from the quiet grave. Science has mapped the crime. Your dark craft will hunt down the architects of this broken multiverse!" }
  ],
  events: {
    hammerTimes,
    maskPressTime,
    riseEmerald,
    riseAmethyst,
    riseHeliodor
  }
};

fs.writeFileSync("rise-of-dr-doom/audio/act2-timeline.json", JSON.stringify(timeline, null, 2));

const N = Math.ceil(totalDur * SR);
const vo = new Float32Array(N);
const scoreL = new Float32Array(N);
const scoreR = new Float32Array(N);
const sfxL = new Float32Array(N);
const sfxR = new Float32Array(N);

function addInto(dst, src, tSec, gain = 1.0) {
  const start = Math.floor(tSec * SR);
  for (let i = 0; i < src.length && start + i < dst.length; i++) {
    if (start + i >= 0) dst[start + i] += src[i] * gain;
  }
}

addInto(vo, warmVaultRoom(c14Raw, 0.10), c14Start, 1.05);
addInto(vo, applyDoomMaskFX(c15Raw, 0.13), c15Start, 1.08);
addInto(vo, applyDoomMaskFX(c16Raw, 0.14), c16Start, 1.08);
addInto(vo, applyDoomMaskFX(c17Raw, 0.18), c17Start, 1.12);

// Extract 30fps per-character lip-sync RMS envelopes
const fps = 30;
const totalFrames = timeline.totalFrames;
const chroniclerTrack = new Float32Array(N);
const doomTrack = new Float32Array(N);
addInto(chroniclerTrack, c14Raw, c14Start, 1.0);
addInto(doomTrack, c15Raw, c15Start, 1.0);
addInto(doomTrack, c16Raw, c16Start, 1.0);
addInto(doomTrack, c17Raw, c17Start, 1.0);

function extractEnvelope(track) {
  const out = [];
  const win = Math.floor(SR / fps);
  for (let f = 0; f < totalFrames; f++) {
    const start = Math.floor((f / fps) * SR);
    let s = 0, cnt = 0;
    for (let i = start; i < start + win && i < track.length; i++) { s += track[i] * track[i]; cnt++; }
    const rms = Math.sqrt(s / Math.max(1, cnt));
    out.push(+Math.min(1, Math.pow(rms * 5.8, 0.78)).toFixed(3));
  }
  return out;
}
fs.writeFileSync("rise-of-dr-doom/audio/act2-envelopes.json", JSON.stringify({
  fps, totalFrames,
  chronicler: extractEnvelope(chroniclerTrack),
  doom: extractEnvelope(doomTrack)
}));

// Deterministic PRNG
let seed = 20260828;
function rnd() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 4294967296) * 2 - 1;
}

// Symphonic Voices: Bowed Strings, Dark Doom Brass, Gothic Pipe Organ & Dark Choir
function bowedString(f, t, vibDepth = 0.004, vibRate = 5.0) {
  const w = 2 * Math.PI * f * (1 + vibDepth * Math.sin(2 * Math.PI * vibRate * t)) * t;
  return Math.sin(w) * 0.56 + Math.sin(w * 2) * 0.25 + Math.sin(w * 3) * 0.12 + Math.sin(w * 4) * 0.05;
}
function darkBrass(f, t, drive = 1.8) {
  const w = 2 * Math.PI * f * t;
  const raw = Math.sin(w) * 0.6 + Math.sin(w * 2) * 0.44 + Math.sin(w * 3) * 0.28 + Math.sin(w * 4) * 0.18 + Math.sin(w * 5) * 0.11;
  return Math.tanh(raw * drive) * 0.72;
}
function pipeOrgan(f, t) {
  const w = 2 * Math.PI * f * t;
  return Math.sin(w * 0.5) * 0.35 + Math.sin(w) * 0.48 + Math.sin(w * 2) * 0.24 + Math.sin(w * 3) * 0.15 + Math.sin(w * 4) * 0.09;
}
function choirPad(f, t) {
  const w = 2 * Math.PI * f * (1 + 0.0048 * Math.sin(2 * Math.PI * 4.6 * t)) * t;
  return Math.sin(w) * 0.56 + Math.sin(w * 2) * 0.28 + Math.sin(w * 3) * 0.11 + Math.sin(w * 4) * 0.05;
}

// Concert Hall Stereo Diffusion Reverb
function applyHallReverb(bufL, bufR, wet = 0.36, fb = 0.44) {
  const len = bufL.length;
  const outL = new Float32Array(len), outR = new Float32Array(len);
  const d1 = Math.floor(0.037 * SR), d2 = Math.floor(0.059 * SR);
  const d3 = Math.floor(0.089 * SR), d4 = Math.floor(0.137 * SR);
  const d5 = Math.floor(0.193 * SR), d6 = Math.floor(0.257 * SR);
  const rL = new Float32Array(len), rR = new Float32Array(len);
  let lpL = 0, lpR = 0;
  for (let i = 0; i < len; i++) {
    const inL = bufL[i], inR = bufR[i];
    const tL = (i >= d1 ? rL[i - d1] * 0.32 : 0) + (i >= d3 ? rR[i - d3] * 0.26 : 0) + (i >= d5 ? rL[i - d5] * 0.20 : 0);
    const tR = (i >= d2 ? rR[i - d2] * 0.32 : 0) + (i >= d4 ? rL[i - d4] * 0.26 : 0) + (i >= d6 ? rR[i - d6] * 0.20 : 0);
    lpL = lpL * 0.62 + (inL * 0.55 + tL * fb) * 0.38;
    lpR = lpR * 0.62 + (inR * 0.55 + tR * fb) * 0.38;
    rL[i] = lpL; rR[i] = lpR;
    outL[i] = inL * (1 - wet * 0.4) + rL[i] * wet;
    outR[i] = inR * (1 - wet * 0.4) + rR[i] * wet;
  }
  bufL.set(outL); bufR.set(outR);
}

function addWhoosh(tCenter, dur, peakGain, freqLow = 90, freqHigh = 580, panShift = 0.25) {
  const s0 = Math.floor((tCenter - dur * 0.5) * SR);
  const len = Math.floor(dur * SR);
  let lpL = 0, lpR = 0;
  for (let k = 0; k < len; k++) {
    const idx = s0 + k;
    if (idx < 0 || idx >= N) continue;
    const u = k / len;
    const env = Math.pow(Math.sin(Math.PI * u), 1.6);
    const a = Math.min(0.45, 2 * Math.PI * ((freqLow + (freqHigh - freqLow) * env) / SR));
    lpL += a * (rnd() - lpL);
    lpR += a * (rnd() - lpR);
    sfxL[idx] += lpL * env * peakGain * (1 - panShift * (u - 0.5));
    sfxR[idx] += lpR * env * peakGain * (1 + panShift * (u - 0.5));
  }
}

function addSubImpact(tSec, dur, fStart, fEnd, gain, crunch = 0.30) {
  const s0 = Math.floor(tSec * SR);
  const len = Math.floor(dur * SR);
  let lp = 0;
  for (let k = 0; k < len; k++) {
    const idx = s0 + k;
    if (idx < 0 || idx >= N) continue;
    const dt = k / SR;
    const f = fEnd + (fStart - fEnd) * Math.exp(-dt * 4.5);
    const sub = Math.sin(2 * Math.PI * f * dt) * Math.exp(-dt * (2.6 / Math.max(0.5, dur)));
    const n = rnd();
    lp = lp * 0.88 + n * 0.12;
    const val = (sub * 0.78 + (n * Math.exp(-dt * 18) * 0.45 + lp * Math.exp(-dt * 3.0)) * crunch) * gain;
    sfxL[idx] += val; sfxR[idx] += val * 0.96;
  }
}

// Forged Heavy Anvil Hammer Strike (resonant iron bell partials + sub anvil thud + orange spark spray!)
function addAnvilStrike(tSec, pitchScale = 1.0, gain = 0.52, pan = 0.5) {
  const s0 = Math.floor(tSec * SR);
  const dur = 1.45;
  const partials = [392, 745, 1184, 1890, 2670, 3420];
  let lp = 0;
  for (let k = 0; k < Math.floor(dur * SR) && s0 + k < N; k++) {
    const dt = k / SR;
    let ring = 0;
    for (let r = 0; r < partials.length; r++) {
      ring += Math.sin(2 * Math.PI * partials[r] * pitchScale * dt) * Math.exp(-dt * (2.8 + r * 2.2)) / (1 + r * 0.55);
    }
    const sub = Math.sin(2 * Math.PI * (96 * Math.exp(-dt * 9) + 38) * dt) * Math.exp(-dt * 6.5) * 0.72;
    lp = lp * 0.82 + rnd() * 0.18;
    const spark = (rnd() * Math.exp(-dt * 35) * 0.45 + lp * Math.exp(-dt * 9) * 0.25);
    const val = (ring * 0.46 + sub * 0.58 + spark * 0.24) * (1 - Math.exp(-dt * 500)) * gain;
    sfxL[s0 + k] += val * (1.2 - pan * 0.4);
    sfxR[s0 + k] += val * (0.8 + pan * 0.4);
  }
}

function addTaiko(tSec, f0, gain, pan = 0.5) {
  const s0 = Math.floor(tSec * SR);
  const dur = 0.95;
  let lp = 0;
  for (let k = 0; k < Math.floor(dur * SR) && s0 + k < N; k++) {
    const dt = k / SR;
    const f = f0 * (0.68 + 0.32 * Math.exp(-dt * 14));
    const skin = Math.sin(2 * Math.PI * f * dt) * Math.exp(-dt * 5.0) + Math.sin(2 * Math.PI * f * 1.52 * dt) * Math.exp(-dt * 11) * 0.32;
    lp = lp * 0.86 + rnd() * 0.14;
    const hit = (skin * 0.86 + lp * Math.exp(-dt * 24) * 0.32) * (1 - Math.exp(-dt * 300)) * gain;
    scoreL[s0 + k] += hit * (1 - pan * 0.35);
    scoreR[s0 + k] += hit * (0.65 + pan * 0.35);
  }
}

function addMysticChime(tSec, baseFreq, gain, pan = 0.5) {
  const s0 = Math.floor(tSec * SR);
  const dur = 2.4;
  const ratios = [1, 1.5, 2.01, 3.03, 4.48];
  for (let k = 0; k < Math.floor(dur * SR) && s0 + k < N; k++) {
    const dt = k / SR;
    let sum = 0;
    for (let r = 0; r < ratios.length; r++) {
      sum += Math.sin(2 * Math.PI * baseFreq * ratios[r] * dt) * Math.exp(-dt * (1.5 + r * 1.4)) / (1 + r * 0.65);
    }
    const v = sum * gain * (1 - Math.exp(-dt * 120));
    scoreL[s0 + k] += v * (1.3 - pan * 0.6);
    scoreR[s0 + k] += v * (0.7 + pan * 0.6);
  }
}

// ============================================================================
// 1. DARK IMPERIAL SYMPHONIC SCORE (Forge -> Doom's Coronation -> Necromantic Cathedral!)
// ============================================================================
// D Phrygian / Harmonic Minor — unmistakably Doctor Doom!
const doomChords = [
  [36.71, 73.42, 146.83, 174.61, 220.00, 293.66], // D minor (deep D1 pedal)
  [38.89, 77.78, 155.56, 196.00, 233.08, 311.13], // Eb maj (Phrygian bII imperial dread!)
  [36.71, 73.42, 146.83, 174.61, 233.08, 293.66], // Bb/D dark tension
  [55.00, 110.00, 164.81, 207.65, 261.63, 329.63] // A7 b9 tragic cadence
];

let lpSL = 0, lpSR = 0;
for (let i = 0; i < N; i++) {
  const t = i / SR;
  let l = 0, r = 0;

  // MOVEMENT 1 (0.00 -> a204Start): Subterranean Forge Drone -> Coronation Brass Swell on Armor Seal!
  if (t < a204Start + 0.6) {
    const fadeIn = Math.min(1, t / 0.5);
    const fadeOut = Math.min(1, Math.max(0, (a204Start + 0.5 - t) / 0.8));
    const coronate = Math.min(1, Math.max(0, (t - maskPressTime) / 2.2)); // Explodes into Doom's Imperial Theme after Mask Press!
    const bar = Math.floor(t / 4.4) % doomChords.length;
    const ch = doomChords[bar];

    // Deep Forge Brass Pedal & Dark Cellos
    const br = darkBrass(ch[0], t, 1.8) * (0.10 + coronate * 0.08) + darkBrass(ch[1], t, 1.5) * (0.06 + coronate * 0.06);
    l += br * 0.56; r += br * 0.56;

    for (let k = 2; k < ch.length; k++) {
      const sL = bowedString(ch[k] * 0.9985, t, 0.004, 4.5);
      const sR = bowedString(ch[k] * 1.0015, t, 0.004, 4.7);
      const w = (0.028 + coronate * 0.020) / (1 + (k - 2) * 0.25);
      l += sL * w * (k % 2 ? 0.64 : 0.38);
      r += sR * w * (k % 2 ? 0.38 : 0.64);
    }

    // Imperial Dark Choir Blooming as Doom's Armor & Emerald Cloak Seal (16.5 -> 28.5s)!
    if (coronate > 0.05) {
      const chP = (choirPad(ch[2], t) * 0.5 + choirPad(ch[4], t) * 0.35 + choirPad(ch[5], t) * 0.22) * coronate * 0.036;
      l += chP * 0.52; r += chP * 0.56;
    }

    l *= fadeIn * fadeOut; r *= fadeIn * fadeOut;
  }

  // MOVEMENT 2 (a204Start-0.4 -> a205Start+0.3): Quantum Forensics Mystery -> Forbidden Grimoire Organ!
  if (t >= a204Start - 0.4 && t < a205Start + 0.4) {
    const fadeIn = Math.min(1, (t - (a204Start - 0.4)) / 0.8);
    const fadeOut = Math.min(1, Math.max(0, (a205Start + 0.35 - t) / 0.6));
    const grimoireU = Math.min(1, Math.max(0, (t - 39.2) / 4.5)); // Pipe organ swells as Cynthia's spellbooks open!
    const lt = t - a204Start;
    const bar = Math.floor(Math.max(0, lt) / 3.8) % doomChords.length;
    const ch = doomChords[bar];

    // Analytical pulsing cello ostinato ("Physics alone cannot reach them...")
    const osti = Math.pow(0.5 + 0.5 * Math.sin(2 * Math.PI * 3.8 * t), 1.8);
    const bass = bowedString(ch[1], t) * 0.075 * (0.55 + 0.45 * osti);
    const hiStr = (bowedString(ch[4] * 0.998, t) * 0.028 + bowedString(ch[5] * 1.002, t) * 0.024);
    const organ = (pipeOrgan(ch[1], t) * 0.065 + pipeOrgan(ch[3], t) * 0.040 + pipeOrgan(ch[4], t) * 0.032) * (0.20 + grimoireU * 0.80);

    l += (bass * 0.55 + hiStr * 0.64 + organ * 0.52) * fadeIn * fadeOut;
    r += (bass * 0.55 + hiStr * 0.40 + organ * 0.56) * fadeIn * fadeOut;
  }

  // MOVEMENT 3 (a205Start-0.2 -> totalDur): NECROMANTIC SUMMONING -> HAAZARETH THREE -> DOOM FINALE!!
  if (t >= a205Start - 0.2 && t < totalDur) {
    const fadeIn = Math.min(1, (t - (a205Start - 0.2)) / 0.6);
    const fadeOut = Math.min(1, Math.max(0, (totalDur - t) / 2.2));
    const finaleU = Math.min(1, Math.max(0, (t - a206Start) / 6.0));
    const lt = Math.max(0, t - a205Start);
    const bar = Math.floor(lt / 4.2) % doomChords.length;
    const ch = doomChords[bar];

    // Towering Gothic Cathedral Pipe Organ + Necromantic Choir + Full Doom Brass!
    const org = (pipeOrgan(ch[0], t) * 0.07 + pipeOrgan(ch[1], t) * 0.06 + pipeOrgan(ch[3], t) * 0.04 + pipeOrgan(ch[5], t) * 0.03) * (0.75 + finaleU * 0.45);
    const chP = (choirPad(ch[2], t) * 0.52 + choirPad(ch[3], t) * 0.36 + choirPad(ch[4], t) * 0.28 + choirPad(ch[5], t) * 0.20) * (0.042 + finaleU * 0.032);
    const brs = (darkBrass(ch[0], t, 2.0) * 0.14 + darkBrass(ch[1], t, 1.8) * 0.09 + darkBrass(ch[2], t, 1.5) * 0.05) * (0.55 + finaleU * 0.65);

    // Driving dark string ostinato building toward the Haazareth kneeling tableau
    const osti = Math.pow(0.5 + 0.5 * Math.sin(2 * Math.PI * (4.4 + finaleU * 1.4) * t), 2.0);
    const strL = bowedString(ch[2] * 0.9985, t) * 0.045 * (0.5 + 0.5 * osti);
    const strR = bowedString(ch[4] * 1.0015, t) * 0.042 * (0.5 + 0.5 * osti);

    l += (org * 0.52 + chP * 0.58 + brs * 0.56 + strL) * fadeIn * fadeOut;
    r += (org * 0.56 + chP * 0.52 + brs * 0.56 + strR) * fadeIn * fadeOut;
  }

  lpSL = lpSL * 0.78 + l * 0.22;
  lpSR = lpSR * 0.78 + r * 0.22;
  scoreL[i] = lpSL;
  scoreR[i] = lpSR;
}

// ============================================================================
// 2. BEAT-LOCKED CINEMA FOLEY, ANVIL STRIKES, STEAM SEAL & NECROMANTIC SFX!
// ============================================================================

// [SHOT A201: 0.00 -> 8.10s] Deep Subterranean Blast Furnace Roar + SIX TIMED HAMMER-ON-ANVIL STRIKES!
{
  const sEnd = Math.floor(a204Start * SR);
  let lpL = 0, lpR = 0;
  for (let i = 0; i < sEnd && i < N; i++) {
    const t = i / SR;
    const env = Math.min(1, t / 0.5) * Math.min(1, Math.max(0, (a204Start - t) / 0.9));
    lpL = lpL * 0.96 + rnd() * 0.04;
    lpR = lpR * 0.96 + rnd() * 0.04;
    const roar = (0.7 + 0.3 * Math.sin(t * 6.5)) * 0.22;
    sfxL[i] += lpL * roar * env;
    sfxR[i] += lpR * roar * env;
  }
}
for (let h = 0; h < hammerTimes.length; h++) {
  addAnvilStrike(hammerTimes[h], 0.96 + h * 0.025, 0.52 + h * 0.02, h % 2 === 0 ? 0.35 : 0.65);
  addTaiko(hammerTimes[h], 52, 0.20, 0.5);
}

// [SHOT A202: 8.10 -> 13.60s] White-Hot Iron Mask lifted from forge tongs (heat shimmer + iron hiss!)
addWhoosh(8.10, 0.85, 0.22, 110, 720, 0.25);

// [SHOT A203: 13.60 -> 28.64s] THE MASKING RITUAL — SEARING STEAM EXPLOSION AT 15.55s + TITANIUM ARMOR LOCKS!
addWhoosh(maskPressTime - 0.35, 0.55, 0.28, 80, 900, -0.2);
addSubImpact(maskPressTime, 2.2, 140, 30, 0.68, 0.38);
addTaiko(maskPressTime, 46, 0.34, 0.5);
// Pressurized searing white steam blast & emerald rune seal hum (15.55 -> 18.6s)
{
  const s0 = Math.floor(maskPressTime * SR), s1 = Math.floor((maskPressTime + 3.0) * SR);
  let hp = 0, prev = 0;
  for (let i = s0; i < s1 && i < N; i++) {
    const dt = (i - s0) / SR;
    const n = rnd();
    hp = 0.82 * (hp + n - prev); prev = n;
    const steamEnv = (1 - Math.exp(-dt * 40)) * Math.exp(-dt * 1.15);
    const runeHum = (Math.sin(2 * Math.PI * 146.83 * dt) * 0.4 + Math.sin(2 * Math.PI * 293.66 * dt) * 0.3) * Math.exp(-dt * 0.7);
    sfxL[i] += (hp * 0.26 * steamEnv + runeHum * 0.14);
    sfxR[i] += (hp * 0.24 * steamEnv + runeHum * 0.14);
  }
}
// Interlocking forged titanium armor plates locking across chest, shoulders & gauntlets!
for (const [at, pan] of [[17.45, 0.30], [18.65, 0.70], [19.95, 0.50]]) {
  addAnvilStrike(at, 0.74, 0.28, pan);
}

// [SHOT A204: 28.64 -> 45.06s] Holographic Forensics Shimmer -> Grimoire Unsealing Flame Whoosh!
addWhoosh(a204Start, 0.9, 0.20, 90, 620, 0.2);
{
  const s0 = Math.floor(a204Start * SR), s1 = Math.floor(39.8 * SR);
  for (let i = s0; i < s1 && i < N; i++) {
    const dt = (i - s0) / SR;
    const env = Math.sin(Math.PI * ((i - s0) / Math.max(1, s1 - s0)));
    const holo = (Math.sin(2 * Math.PI * 440 * dt) * 0.4 + Math.sin(2 * Math.PI * 659.25 * dt) * 0.3) * (0.65 + 0.35 * Math.sin(2 * Math.PI * 4.2 * dt));
    sfxL[i] += holo * 0.042 * env;
    sfxR[i] += holo * 0.042 * env;
  }
}
addWhoosh(39.85, 1.15, 0.24, 100, 820, -0.3); // Cynthia von Doom's spellbooks flying open!
addMysticChime(40.10, 293.66, 0.06, 0.5);

// [SHOT A205: 45.06 -> a206Start] Carving Towering Rotating Emerald/Violet/Gold Necromantic Sigil!
addSubImpact(a205Start + 0.15, 1.6, 115, 34, 0.50, 0.28);
addWhoosh(a205Start + 0.65, 1.4, 0.26, 85, 980, 0.35);

// [SHOT A206: a206Start -> totalDur] FLOOR CRACKS OPEN INTO BLACK FIRE -> EMERALD, AMETHYST, HELIODOR RISE!!
addSubImpact(a206Start, 2.2, 130, 28, 0.66, 0.45); // Cathedral stone splitting open!
addTaiko(riseEmerald, 56, 0.28, 0.25);
addMysticChime(riseEmerald, 329.63, 0.085, 0.25);  // Emerald chime (Left)
addTaiko(riseAmethyst, 52, 0.28, 0.50);
addMysticChime(riseAmethyst, 392.00, 0.085, 0.50); // Amethyst chime (Center)
addTaiko(riseHeliodor, 48, 0.30, 0.75);
addMysticChime(riseHeliodor, 493.88, 0.095, 0.75); // Heliodor solar-gold chime (Right)

// Roaring Black Necro-Fire & Arcane Lightning Crackles through Finale (a206Start -> totalDur)
{
  const s0 = Math.floor(a206Start * SR);
  let lpL = 0, lpR = 0;
  for (let i = s0; i < N; i++) {
    const u = (i - s0) / Math.max(1, N - s0);
    const env = Math.min(1, u * 8) * Math.min(1, (1 - u) * 5);
    const nL = rnd(), nR = rnd();
    lpL = lpL * 0.94 + nL * 0.06;
    lpR = lpR * 0.94 + nR * 0.06;
    const arcL = Math.abs(nL) > 0.992 ? nL * 0.22 : 0;
    const arcR = Math.abs(nR) > 0.992 ? nR * 0.22 : 0;
    sfxL[i] += (lpL * 0.24 + arcL) * env;
    sfxR[i] += (lpR * 0.24 + arcR) * env;
  }
}

// COLOSSAL DOOM BRASS "BRAAAM" + TIMPANI FINALE IMPACT ON "...architects of this broken multiverse!" (61.85s)
const finaleHit = +(c17End - 0.65).toFixed(3);
addTaiko(finaleHit, 42, 0.38, 0.50);
addSubImpact(finaleHit, 3.2, 92, 26, 0.62, 0.25);
{
  const b0 = Math.floor(finaleHit * SR), dur = 4.4;
  for (let k = 0; k < Math.floor(dur * SR) && b0 + k < N; k++) {
    const dt = k / SR;
    const atk = 1 - Math.exp(-dt * 16);
    const dec = Math.exp(-dt * 0.68);
    const braam = (darkBrass(36.71, dt, 2.4) * 0.65 + darkBrass(73.42, dt, 2.1) * 0.45 + darkBrass(110.0, dt, 1.7) * 0.25 + darkBrass(155.56, dt, 1.5) * 0.16) * atk * dec * 0.36;
    scoreL[b0 + k] += braam;
    scoreR[b0 + k] += braam * 0.96;
  }
}

// ============================================================================
// 3. CONCERT HALL REVERB BUS + FINAL THEATRICAL MASTER MIX!
// ============================================================================
applyHallReverb(scoreL, scoreR, 0.36, 0.44);
applyHallReverb(sfxL, sfxR, 0.18, 0.30);

const mixL = new Float32Array(N);
const mixR = new Float32Array(N);
let voEnv = 0;
let smSfxL = 0, smSfxR = 0;
const SFX_MASTER_GAIN = 0.29; // Velvety theatrical SFX balance — deep impact without harshness!
for (let i = 0; i < N; i++) {
  const v = vo[i];
  voEnv = voEnv * 0.996 + Math.abs(v) * 0.004;
  smSfxL = smSfxL * 0.66 + sfxL[i] * 0.34;
  smSfxR = smSfxR * 0.66 + sfxR[i] * 0.34;
  const duckScore = 1 - Math.min(0.46, voEnv * 4.0);
  const duckSfx   = (1 - Math.min(0.58, voEnv * 4.6)) * SFX_MASTER_GAIN;
  const l = v * 1.15 + scoreL[i] * duckScore * 0.96 + smSfxL * duckSfx;
  const r = v * 1.15 + scoreR[i] * duckScore * 0.96 + smSfxR * duckSfx;
  mixL[i] = Math.tanh(l * 0.94);
  mixR[i] = Math.tanh(r * 0.94);
}

const pcm = Buffer.allocUnsafe(N * 4);
for (let i = 0; i < N; i++) {
  pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(mixL[i] * 32767))), i * 4);
  pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(mixR[i] * 32767))), i * 4 + 2);
}

const rawPath = "/tmp/act2_master_pcm.raw";
fs.writeFileSync(rawPath, pcm);

spawnSync(FFMPEG, [
  "-y", "-f", "s16le", "-ar", String(SR), "-ac", "2", "-i", rawPath,
  "-c:a", "libmp3lame", "-b:a", "256k", "rise-of-dr-doom/audio/act2-master.mp3"
], { stdio: "inherit" });

spawnSync(FFMPEG, [
  "-y", "-f", "s16le", "-ar", String(SR), "-ac", "2", "-i", rawPath,
  "-c:a", "aac", "-b:a", "256k", "rise-of-dr-doom/audio/act2-master.m4a"
], { stdio: "inherit" });

fs.unlinkSync(rawPath);
console.log(`\nAct II Symphonic Master Built! Duration=${totalDur.toFixed(3)}s (${totalFrames} frames @ 30fps)`);
console.log(`Events: maskPress=${maskPressTime}s, Emerald=${riseEmerald}s, Amethyst=${riseAmethyst}s, Heliodor=${riseHeliodor}s, finaleHit=${finaleHit}s`);
