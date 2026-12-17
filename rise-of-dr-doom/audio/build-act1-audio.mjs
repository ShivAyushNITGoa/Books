// Act I Master Cinema Audio & 30fps Lip-Sync Envelope Builder (THEATRICAL SOUND DESIGN V2!)
// "ACT I: THE MAN BEFORE THE IRON" — 91.01s Dolby-style multi-layered cinema soundtrack!
// Features:
//  - Beat-locked theatrical Foley & SFX for EVERY beat (Forge Fire, Golden Whoosh, Sky-Break Shatter,
//    Hologram Shimmer, Winter Blizzard->Shield Bloom, Reactor Spin-up, Geiger Clicks, Steam Vents,
//    Skylight Sonic Boom, Breaker Slams, Slow-Mo Bass Drop & Crystal Shatter, Concussive Tinnitus,
//    Visceral Chest Heartbeat, Cooling Embers, UN Hall Air & Chilling Doom's Theme Brass "BRAAAM"!)
//  - Lush detuned stereo bowed-string ensemble, expressive solo cello, felt-piano arpeggios & dark brass!
//  - Crisp VO priority sidechain ducking & soft theatrical mastering limiter (zero clipping)!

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

// Warm stereo early-reflections room ambience for natural cinematic indoor dialogue
function warmRoom(arr, mix = 0.09) {
  const tail = Math.floor(0.38 * SR);
  const out = new Float32Array(arr.length + tail);
  out.set(arr, 0);
  const taps = [[0.019, mix], [0.047, -mix * 0.72], [0.089, mix * 0.46], [0.145, -mix * 0.24]];
  for (const [sec, g] of taps) {
    const d = Math.floor(sec * SR);
    for (let i = 0; i < arr.length; i++) out[i + d] += arr[i] * g;
  }
  return out;
}

// Load all 7 Act I VO clips (Unmasked Victor = natural human voice, NO metallic mask FX yet!)
const c07Raw = loadMonoTrimmed("rise-of-dr-doom/vo/act1/C07-sue.mp3", 0.175);
const c08Raw = loadMonoTrimmed("rise-of-dr-doom/vo/act1/C08-sue.mp3", 0.172);
const c09Raw = loadMonoTrimmed("rise-of-dr-doom/vo/act1/C09-victor.mp3", 0.178);
const c10Raw = loadMonoTrimmed("rise-of-dr-doom/vo/act1/C10-sue.mp3", 0.172);
const c11Raw = loadMonoTrimmed("rise-of-dr-doom/vo/act1/C11-victor.mp3", 0.190);
const c12Raw = loadMonoTrimmed("rise-of-dr-doom/vo/act1/C12-victor.mp3", 0.200);
const c13Raw = loadMonoTrimmed("rise-of-dr-doom/vo/act1/C13-sue.mp3", 0.178);

const d07 = c07Raw.length / SR;
const d08 = c08Raw.length / SR;
const d09 = c09Raw.length / SR;
const d10 = c10Raw.length / SR;
const d11 = c11Raw.length / SR;
const d12 = c12Raw.length / SR;
const d13 = c13Raw.length / SR;

// EXACT LOCKED TIMINGS (identical to V1–V6 so all 19 visual beats & acoustic captions stay locked!)
const c07Start = 0.90;
const c07End   = +(c07Start + d07).toFixed(3);
const c08Start = +(c07End + 0.55).toFixed(3);
const c08End   = +(c08Start + d08).toFixed(3);
const c09Start = +(c08End + 0.40).toFixed(3);
const c09End   = +(c09Start + d09).toFixed(3);
const c10Start = +(c09End + 0.35).toFixed(3);
const c10End   = +(c10Start + d10).toFixed(3);

const a104Start = +(c10End + 0.65).toFixed(3);
const a105Start = +(a104Start + 4.30).toFixed(3);
const c11Start  = +(a105Start + 0.55).toFixed(3);
const c11End    = +(c11Start + d11).toFixed(3);
const a106Start = +(c11Start + 4.10).toFixed(3);

const a107Start = +(c11End + 0.20).toFixed(3);
const c12Start  = +(a107Start + 0.15).toFixed(3);
const c12End    = +(c12Start + d12).toFixed(3);
const blastTime = +(c12End + 0.25).toFixed(3);

const a108Start = +(blastTime + 1.65).toFixed(3);
const c13Start  = +(a108Start + 2.15).toFixed(3);
const c13End    = +(c13Start + d13).toFixed(3);
const a109Start = +(c13Start + 5.15).toFixed(3);
const totalDur  = +(c13End + 2.25).toFixed(3);

const a101Start = 0.0;
const a102Start = +(c07Start + 8.65).toFixed(3);
const a103Start = +(c08Start + 5.95).toFixed(3);

const timeline = {
  act: "ACT_1",
  title: "THE MAN BEFORE THE IRON",
  fps: 30,
  width: 1920,
  height: 1080,
  duration: totalDur,
  totalFrames: Math.ceil(totalDur * 30),
  shots: [
    { id: "A101", name: "Iron Mask, Doomstadt & Broken Sky", start: a101Start, end: a102Start },
    { id: "A102", name: "Victor, Sue & Family (Golden Hr)",  start: a102Start, end: a103Start },
    { id: "A103", name: "Photo, Winter Shield & Promise",    start: a103Start, end: a104Start },
    { id: "A104", name: "Quantum Reactor Ignition (Night)",  start: a104Start, end: a105Start },
    { id: "A105", name: "Radiation Spike & Redline",         start: a105Start, end: a106Start },
    { id: "A106", name: "Sky Breach & Override Breakdown",   start: a106Start, end: a107Start },
    { id: "A107", name: "Slow-Mo Glass Shatter & Plasma",    start: a107Start, end: a108Start },
    { id: "A108", name: "Silence, Heartbeat & White Ash",    start: a108Start, end: a109Start },
    { id: "A109", name: "UN Summit · Empty Latveria Chair",  start: a109Start, end: totalDur  }
  ],
  cues: [
    { id: "C07", speaker: "SUE STORM", voice_id: "voice-13", color: "#8ee8ff", start: c07Start, end: c07End,
      text: "Everyone remembers the iron mask and the emerald fire. They forget the man who stood beside us before the sky broke. Victor was always the smartest mind in every room, and back then, he used to be kind." },
    { id: "C08", speaker: "SUE STORM", voice_id: "voice-13", color: "#8ee8ff", start: c08Start, end: c08End,
      text: "Reed still says your containment harmonics are ten years ahead of the Baxter Building, Victor. Are you sure you won't bring Valeria and Malachi to New York for the summit?" },
    { id: "C09", speaker: "VICTOR VON DOOM", voice_id: "voice-11", color: "#7effbe", start: c09Start, end: c09End,
      text: "Tell Reed he can have the applause, Susan. One clean ignition tonight, and Latveria will never fear the winter again. I'm not building this for glory. I'm building a safe world for my wife and my son." },
    { id: "C10", speaker: "SUE STORM", voice_id: "voice-13", color: "#8ee8ff", start: c10Start, end: c10End,
      text: "Then let's see history made. I'll save Latveria's seat right beside ours." },
    { id: "C11", speaker: "VICTOR VON DOOM", voice_id: "voice-11", color: "#ff8c72", start: c11Start, end: c11End,
      text: "Wait! That radiation spike isn't coming from my core! Something foreign just breached our atmosphere! Override the magnetic locks! Shut down the containment rings, now!" },
    { id: "C12", speaker: "VICTOR VON DOOM", voice_id: "voice-11", color: "#ff5c77", start: c12Start, end: c12End,
      text: "Valeria! Malachi! Run! Get away from the glass!" },
    { id: "C13", speaker: "SUE STORM", voice_id: "voice-13", color: "#8ee8ff", start: c13Start, end: c13End,
      text: "In a single heartbeat, everything Victor loved turned to ash. When Latveria's chair stood empty at the summit, I knew he was lost. I never realized he had already declared war on creation itself." }
  ],
  events: { blastTime }
};

fs.writeFileSync("rise-of-dr-doom/audio/act1-timeline.json", JSON.stringify(timeline, null, 2));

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

// Place VO clips with scene-matched natural acoustics
addInto(vo, warmRoom(c07Raw, 0.08), c07Start, 1.04);
addInto(vo, warmRoom(c08Raw, 0.09), c08Start, 1.02);
addInto(vo, warmRoom(c09Raw, 0.09), c09Start, 1.05);
addInto(vo, warmRoom(c10Raw, 0.09), c10Start, 1.02);
addInto(vo, warmRoom(c11Raw, 0.13), c11Start, 1.10);
addInto(vo, warmRoom(c12Raw, 0.15), c12Start, 1.14);
addInto(vo, warmRoom(c13Raw, 0.10), c13Start, 1.04);

// Extract 30fps per-character lip-sync RMS envelopes
const fps = 30;
const totalFrames = timeline.totalFrames;
const sueTrack = new Float32Array(N);
const victorTrack = new Float32Array(N);
addInto(sueTrack, c07Raw, c07Start, 1.0);
addInto(sueTrack, c08Raw, c08Start, 1.0);
addInto(sueTrack, c10Raw, c10Start, 1.0);
addInto(sueTrack, c13Raw, c13Start, 1.0);
addInto(victorTrack, c09Raw, c09Start, 1.0);
addInto(victorTrack, c11Raw, c11Start, 1.0);
addInto(victorTrack, c12Raw, c12Start, 1.0);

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
fs.writeFileSync("rise-of-dr-doom/audio/act1-envelopes.json", JSON.stringify({
  fps, totalFrames,
  sue: extractEnvelope(sueTrack),
  victor: extractEnvelope(victorTrack)
}));

// Deterministic PRNG for noise, fire crackle, thunder & crystal shimmer
let seed = 8282026;
function rnd() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 4294967296) * 2 - 1;
}

// Helper: Rich saw/bowed-string harmonic voice (warm, orchestral, NOT thin sine!)
function bowedString(f, t, vibDepth = 0.0038, vibRate = 5.1) {
  const w = 2 * Math.PI * f * (1 + vibDepth * Math.sin(2 * Math.PI * vibRate * t)) * t;
  return Math.sin(w) * 0.56 + Math.sin(w * 2) * 0.25 + Math.sin(w * 3) * 0.12 + Math.sin(w * 4) * 0.05;
}

// Helper: Dark cinema brass voice (rich odd+even harmonics with subtle brassy growl)
function darkBrass(f, t, drive = 1.6) {
  const w = 2 * Math.PI * f * t;
  const raw = Math.sin(w) * 0.6 + Math.sin(w * 2) * 0.42 + Math.sin(w * 3) * 0.28 + Math.sin(w * 4) * 0.18 + Math.sin(w * 5) * 0.11;
  return Math.tanh(raw * drive) * 0.72;
}

// Helper: Ethereal film-score wordless choir pad ("Oo/Ah" warm vocal formant harmonics)
function choirPad(f, t) {
  const w = 2 * Math.PI * f * (1 + 0.0045 * Math.sin(2 * Math.PI * 4.8 * t)) * t;
  return Math.sin(w) * 0.58 + Math.sin(w * 2) * 0.26 + Math.sin(w * 3) * 0.11 + Math.sin(w * 4) * 0.05;
}

// Helper: Cinematic Concert Hall Stereo Diffusion Reverb (Multi-tap early reflections + cross-coupled tail!)
function applyHallReverb(bufL, bufR, wet = 0.34, fb = 0.42) {
  const len = bufL.length;
  const outL = new Float32Array(len);
  const outR = new Float32Array(len);
  const d1 = Math.floor(0.037 * SR), d2 = Math.floor(0.059 * SR);
  const d3 = Math.floor(0.089 * SR), d4 = Math.floor(0.137 * SR);
  const d5 = Math.floor(0.193 * SR), d6 = Math.floor(0.257 * SR);
  const rL = new Float32Array(len), rR = new Float32Array(len);
  let lpL = 0, lpR = 0;
  for (let i = 0; i < len; i++) {
    const inL = bufL[i], inR = bufR[i];
    const tL = (i >= d1 ? rL[i - d1] * 0.32 : 0) + (i >= d3 ? rR[i - d3] * 0.26 : 0) + (i >= d5 ? rL[i - d5] * 0.20 : 0);
    const tR = (i >= d2 ? rR[i - d2] * 0.32 : 0) + (i >= d4 ? rL[i - d4] * 0.26 : 0) + (i >= d6 ? rR[i - d6] * 0.20 : 0);
    // Warm concert-hall air absorption low-pass inside reverb tank
    lpL = lpL * 0.62 + (inL * 0.55 + tL * fb) * 0.38;
    lpR = lpR * 0.62 + (inR * 0.55 + tR * fb) * 0.38;
    rL[i] = lpL; rR[i] = lpR;
    outL[i] = inL * (1 - wet * 0.4) + rL[i] * wet;
    outR[i] = inR * (1 - wet * 0.4) + rR[i] * wet;
  }
  bufL.set(outL); bufR.set(outR);
}

// Helper: Orchestral Harp Glissando (shimmering pentatonic/major sweep into emotional transitions!)
function addHarpGliss(tStart, notes, stepSec, gain) {
  for (let n = 0; n < notes.length; n++) {
    const s0 = Math.floor((tStart + n * stepSec) * SR);
    const f = notes[n];
    const dur = 1.6;
    const pan = 0.25 + (n / Math.max(1, notes.length - 1)) * 0.5;
    for (let k = 0; k < Math.floor(dur * SR) && s0 + k < N; k++) {
      const dt = k / SR;
      const env = (1 - Math.exp(-dt * 260)) * Math.exp(-dt * 3.1);
      const val = (Math.sin(2 * Math.PI * f * dt) * 0.72 + Math.sin(4 * Math.PI * f * dt) * 0.22 + Math.sin(6 * Math.PI * f * dt) * 0.06) * env * gain;
      scoreL[s0 + k] += val * (1 - pan) * 1.3;
      scoreR[s0 + k] += val * pan * 1.3;
    }
  }
}

// Helper: Deep Cinematic Taiko / Orchestral Timpani Drum Hit (pure chest weight, zero harshness!)
function addTaiko(tSec, f0, gain, pan = 0.5) {
  const s0 = Math.floor(tSec * SR);
  const dur = 0.95;
  let lp = 0;
  for (let k = 0; k < Math.floor(dur * SR) && s0 + k < N; k++) {
    const dt = k / SR;
    const f = f0 * (0.68 + 0.32 * Math.exp(-dt * 14));
    const skin = Math.sin(2 * Math.PI * f * dt) * Math.exp(-dt * 5.2) + Math.sin(2 * Math.PI * f * 1.52 * dt) * Math.exp(-dt * 11) * 0.32;
    lp = lp * 0.86 + rnd() * 0.14;
    const hit = (skin * 0.85 + lp * Math.exp(-dt * 24) * 0.35) * (1 - Math.exp(-dt * 300)) * gain;
    scoreL[s0 + k] += hit * (1 - pan * 0.35);
    scoreR[s0 + k] += hit * (0.65 + pan * 0.35);
  }
}

// Helper: Cinematic stereo whoosh / air sweep
function addWhoosh(tCenter, dur, peakGain, freqLow = 90, freqHigh = 520, panShift = 0.2) {
  const s0 = Math.floor((tCenter - dur * 0.5) * SR);
  const len = Math.floor(dur * SR);
  let lpL = 0, lpR = 0;
  for (let k = 0; k < len; k++) {
    const idx = s0 + k;
    if (idx < 0 || idx >= N) continue;
    const u = k / len;
    const env = Math.pow(Math.sin(Math.PI * u), 1.6);
    const cutoff = (freqLow + (freqHigh - freqLow) * env) / SR;
    const a = Math.min(0.45, 2 * Math.PI * cutoff);
    lpL += a * (rnd() - lpL);
    lpR += a * (rnd() - lpR);
    const pL = 0.5 - panShift * (u - 0.5);
    const pR = 0.5 + panShift * (u - 0.5);
    sfxL[idx] += lpL * env * peakGain * pL * 2;
    sfxR[idx] += lpR * env * peakGain * pR * 2;
  }
}

// Helper: Sub-bass theatrical impact / drop
function addSubImpact(tSec, dur, fStart, fEnd, gain, crunch = 0.35) {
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
    const crack = (n * Math.exp(-dt * 18) * 0.5 + lp * Math.exp(-dt * 3.0)) * crunch;
    const v = (sub * 0.78 + crack) * gain;
    sfxL[idx] += v;
    sfxR[idx] += v * 0.96;
  }
}

// Helper: Metallic chime / anvil / hologram ping
function addMetalPing(tSec, f0, dur, gain, pan = 0.5) {
  const s0 = Math.floor(tSec * SR);
  const len = Math.floor(dur * SR);
  const ratios = [1, 2.02, 2.98, 4.31, 5.76];
  for (let k = 0; k < len; k++) {
    const idx = s0 + k;
    if (idx < 0 || idx >= N) continue;
    const dt = k / SR;
    let sum = 0;
    for (let r = 0; r < ratios.length; r++) {
      sum += Math.sin(2 * Math.PI * f0 * ratios[r] * dt) * Math.exp(-dt * (2.2 + r * 1.9)) / (1 + r * 0.7);
    }
    const v = sum * gain * (1 - Math.exp(-dt * 240));
    sfxL[idx] += v * (1 - pan) * 1.4;
    sfxR[idx] += v * pan * 1.4;
  }
}

// ============================================================================
// 1. MULTI-MOVEMENT SYMPHONIC CINEMA SCORE (Rich Stereo Strings, Cello, Piano & Dark Brass)
// ============================================================================
const chordsWarm = [
  [73.42, 146.83, 220.00, 293.66, 369.99, 440.00], // D major (with rich bass cello D2)
  [61.74, 123.47, 185.00, 246.94, 293.66, 369.99], // B minor
  [98.00, 196.00, 246.94, 293.66, 392.00, 493.88], // G major
  [55.00, 110.00, 164.81, 220.00, 277.18, 329.63]  // A major
];
const celloMelodyWarm = [293.66, 329.63, 369.99, 329.63, 293.66, 246.94, 220.00, 293.66];
const chordsElegy = [
  [36.71, 73.42, 146.83, 220.00, 261.63, 329.63],  // Deep D minor 9
  [32.70, 65.41, 130.81, 196.00, 246.94, 293.66],  // C major 9
  [58.27, 116.54, 174.61, 220.00, 261.63, 293.66], // Bb maj7
  [55.00, 110.00, 164.81, 207.65, 220.00, 261.63]  // A7 dark tragic cadence
];

let lpSL = 0, lpSR = 0;
for (let i = 0; i < N; i++) {
  const t = i / SR;
  let l = 0, r = 0;

  // MOVEMENT 0 (0.00 -> 5.25s): Dark Forged Iron & Emerald Fire Overture (Sub-Brass D1/Eb1 Doom Motif!)
  if (t < 5.4) {
    const fade = Math.min(1, t / 0.45) * Math.min(1, Math.max(0, (5.3 - t) / 0.65));
    const doomPedal = darkBrass(36.71, t, 1.8) * 0.14 + darkBrass(73.42, t, 1.4) * 0.08 + darkBrass(110.0, t, 1.1) * 0.045;
    const eerie5 = bowedString(233.08, t, 0.005, 4.2) * 0.032; // Minor 6th Bb3 sinister tension
    l += (doomPedal * 0.55 + eerie5 * 0.72) * fade;
    r += (doomPedal * 0.55 + eerie5 * 0.35) * fade;
  }

  // MOVEMENT 1 (5.05 -> a104Start+0.4): Lush Golden-Hour Symphonic Strings, Solo Cello & Felt-Piano
  if (t >= 5.05 && t < a104Start + 0.5) {
    const fadeIn = Math.min(1, (t - 5.05) / 0.9);
    const fadeOut = Math.min(1, Math.max(0, (a104Start + 0.4 - t) / 1.4));
    // Briefly duck & darken during "before the sky broke" (7.95 -> 9.55s) for dramatic contrast!
    const skyDip = (t > 7.9 && t < 9.65) ? (1 - 0.58 * Math.sin(Math.PI * ((t - 7.9) / 1.75))) : 1;
    const env = fadeIn * fadeOut * skyDip;

    const mt = t - 5.05;
    const bar = Math.floor(mt / 4.2) % chordsWarm.length;
    const ch = chordsWarm[bar];
    for (let k = 0; k < ch.length; k++) {
      const f = ch[k];
      // Dual-detuned stereo bowed string ensemble!
      const sL = bowedString(f * 0.9985, t, 0.0035, 4.6 + k * 0.2);
      const sR = bowedString(f * 1.0015, t, 0.0035, 4.8 + k * 0.2);
      const w = 0.038 / (1 + k * 0.20);
      l += sL * w * (k % 2 === 0 ? 0.64 : 0.38);
      r += sR * w * (k % 2 === 0 ? 0.38 : 0.64);
    }

    // Expressive Solo Cello Counter-Melody + Warm Ethereal Wordless Choir on Family & Latveria Peaks!
    const melIdx = Math.floor(mt / 2.1) % celloMelodyWarm.length;
    const melPos = (mt % 2.1) / 2.1;
    const melEnv = Math.sin(Math.PI * Math.pow(melPos, 0.72));
    const cello = bowedString(celloMelodyWarm[melIdx], t, 0.006, 5.4) * melEnv * 0.048;
    l += cello * 0.62; r += cello * 0.42;

    // Ethereal cinema choir pad gently blooming during "used to be kind" (13.4-16.5s) & "safe world for my wife and son" (33-43s)!
    const choirPeak = (t > 13.0 && t < 16.8 ? Math.sin(Math.PI * ((t - 13.0) / 3.8)) : 0)
                    + (t > 32.5 && t < 43.2 ? Math.sin(Math.PI * ((t - 32.5) / 10.7)) : 0);
    if (choirPeak > 0.01) {
      const chPad = (choirPad(ch[3], t) * 0.5 + choirPad(ch[4], t) * 0.35 + choirPad(ch[5], t) * 0.22) * choirPeak * 0.036;
      l += chPad * 0.52; r += chPad * 0.56;
    }

    // Warm Resonant Felt-Piano Arpeggio Notes every 0.7s
    const beatT = mt % 0.7;
    const noteIdx = 1 + (Math.floor(mt / 0.7) % (ch.length - 1));
    const pEnv = Math.exp(-beatT * 4.8) * (1 - Math.exp(-beatT * 180));
    const pf = ch[noteIdx] * 2;
    const piano = (Math.sin(2 * Math.PI * pf * t) * 0.72 + Math.sin(4 * Math.PI * pf * t) * 0.22 + Math.sin(6 * Math.PI * pf * t) * 0.06) * pEnv * 0.035;
    l += piano * 0.44; r += piano * 0.58;

    l *= env; r *= env;
  }

  // MOVEMENT 2 (a104Start-0.4 -> a105Start+0.2): Nocturnal Quantum Reactor Wonder & Low Pulsing Drone
  if (t >= a104Start - 0.4 && t < a105Start + 0.25) {
    const env = Math.min(1, (t - (a104Start - 0.4)) / 0.8) * Math.min(1, Math.max(0, (a105Start + 0.25 - t) / 0.25));
    const u = Math.min(1, Math.max(0, (t - a104Start) / (a105Start - a104Start)));
    const spinFreq = 55 + u * 55; // Massive turbine spin-up from 55Hz -> 110Hz!
    const pulse = 0.72 + 0.28 * Math.sin(2 * Math.PI * (2.0 + u * 3.5) * t);
    const drone = (Math.sin(2 * Math.PI * spinFreq * t) * 0.52 + Math.sin(2 * Math.PI * spinFreq * 1.5 * t) * 0.30 + bowedString(220, t) * 0.22) * pulse;
    l += drone * 0.088 * env;
    r += drone * 0.088 * env;
  }

  // MOVEMENT 3 (a105Start -> blastTime+0.5): Urgent Rhythmic String Ostinato + Catastrophe Tension Riser!
  if (t >= a105Start && t < blastTime + 0.6) {
    const u = Math.min(1, (t - a105Start) / (blastTime - a105Start));
    const fade = Math.min(1, (t - a105Start) / 0.20) * Math.min(1, Math.max(0, (blastTime + 0.5 - t) / 0.25));
    // Driving 16th-note thriller cello ostinato accelerating toward detonation!
    const pulseRate = 5.5 + u * 3.5;
    const osti = Math.pow(0.5 + 0.5 * Math.sin(2 * Math.PI * pulseRate * t), 2.0);
    const sub = darkBrass(46.25 + u * 10, t, 1.8) * 0.14 * (0.45 + 0.55 * osti) * (0.6 + u * 0.7);
    // Dissonant tritone & semitone thriller string cluster rising steadily in pitch!
    const rise = 1 + u * 0.42;
    const dissL = (bowedString(233.08 * rise, t, 0.009, 10) + bowedString(246.94 * rise, t, 0.009, 11)) * 0.048 * (0.5 + u * 0.8);
    const dissR = (bowedString(234.50 * rise, t, 0.009, 10.5) + bowedString(329.63 * rise, t, 0.009, 12)) * 0.045 * (0.5 + u * 0.8);
    l += (sub + dissL) * fade;
    r += (sub + dissR) * fade;
  }

  // MOVEMENT 4 (a108Start+2.1 -> totalDur): Heartbreaking Solo Cello Elegy -> Chilling Doom's Theme Brass Swell!
  if (t >= a108Start + 2.1 && t < totalDur) {
    const lt = t - (a108Start + 2.1);
    const fadeIn = Math.min(1, lt / 2.8);
    const fadeOut = Math.min(1, Math.max(0, (totalDur - t) / 1.9));
    const bar = Math.floor(lt / 4.6) % chordsElegy.length;
    const ch = chordsElegy[bar];
    const doomBuild = Math.min(1, Math.max(0, (t - 81.8) / 5.2)); // Rises massively from 81.8s -> 87.0s!

    for (let k = 0; k < ch.length; k++) {
      const f = ch[k];
      const sL = bowedString(f * 0.9985, t, 0.004, 4.2);
      const sR = bowedString(f * 1.0015, t, 0.004, 4.4);
      const w = (0.042 + doomBuild * 0.025) / (1 + k * 0.22);
      l += sL * w * (k % 2 ? 0.62 : 0.40) * fadeIn * fadeOut;
      r += sR * w * (k % 2 ? 0.40 : 0.62) * fadeIn * fadeOut;
    }

    // Mournful Solo Cello over the ash crater (73.4 -> 82.0s)
    if (t < 83.2) {
      const cFade = Math.min(1, (t - (a108Start + 2.2)) / 1.5) * Math.min(1, Math.max(0, (83.2 - t) / 1.8));
      const cNotes = [293.66, 261.63, 220.00, 174.61, 164.81];
      const cn = cNotes[Math.floor(lt / 1.9) % cNotes.length];
      const solo = bowedString(cn, t, 0.007, 5.2) * 0.055 * cFade;
      l += solo * 0.58; r += solo * 0.46;
    }

    // CHILLING DOOM'S THEME DARK LOW BRASS PEDAL & HAUNTING MULTIVERSAL CHOIR (82.0 -> 91.01s)
    if (doomBuild > 0.01) {
      const doomSub = darkBrass(36.71, t, 2.1) * 0.17 + darkBrass(73.42, t, 1.8) * 0.11 + darkBrass(110.0, t, 1.4) * 0.06;
      const ominous5 = bowedString(293.66, t, 0.005, 5.8) * 0.034 + bowedString(311.13, t, 0.006, 6.2) * 0.028; // D + Eb phrygian Doom dread!
      const darkChoir = (choirPad(146.83, t) * 0.55 + choirPad(220.0, t) * 0.35 + choirPad(233.08, t) * 0.28) * 0.042;
      l += (doomSub * 0.56 + ominous5 * 0.68 + darkChoir * 0.52) * doomBuild * fadeOut;
      r += (doomSub * 0.56 + ominous5 * 0.42 + darkChoir * 0.56) * doomBuild * fadeOut;
    }
  }

  lpSL = lpSL * 0.78 + l * 0.22;
  lpSR = lpSR * 0.78 + r * 0.22;
  scoreL[i] = lpSL;
  scoreR[i] = lpSR;
}

// Add Orchestral Harp Glissandos & Cinematic Taiko/Timpani War-Drum Pulses into the Score Bus!
addHarpGliss(4.92, [293.66, 369.99, 440.00, 587.33, 739.99, 880.00, 1174.66], 0.065, 0.052); // Golden flashback into Doomstadt!
addHarpGliss(33.45, [293.66, 329.63, 440.00, 587.33, 659.25, 880.00], 0.075, 0.042);         // Winter shield dome bloom!
addTaiko(0.10, 54, 0.26, 0.45);  // Opening Iron Mask forge boom
addTaiko(4.45, 58, 0.16, 0.55);  // Pre-flashback swell hit
// Accelerating Cinematic Taiko War Drums driving tension from Radiation Spike -> Glass Shatter (53.4 -> 64.8s)!
let drumT = 53.55;
let drumStep = 0.62;
let drumSide = 0;
while (drumT < 64.85) {
  addTaiko(drumT, drumSide % 2 === 0 ? 58 : 72, 0.19 + ((drumT - 53.55) / 11.3) * 0.14, drumSide % 2 === 0 ? 0.35 : 0.65);
  drumStep = Math.max(0.28, drumStep * 0.965);
  drumT += drumStep;
  drumSide++;
}
addTaiko(65.00, 48, 0.28, 0.50); // Slow-mo time-dilation drop boom!
addTaiko(86.85, 44, 0.34, 0.50); // Final Doom "war on creation itself" chest-shaking orchestral timpani!

// ============================================================================
// 2. BEAT-LOCKED BLOCKBUSTER FOLEY & CINEMA SOUND EFFECTS!
// ============================================================================

// [BEAT 1: 0.00 -> 5.15s] Sub-bass forge drop + roaring crackling emerald fire + iron mask metallic resonance!
addSubImpact(0.06, 2.4, 92, 32, 0.48, 0.28);
addMetalPing(0.35, 293.66, 2.2, 0.09, 0.35);
addMetalPing(2.85, 220.00, 1.8, 0.08, 0.65); // Right on "iron mask"
{
  const fEnd = Math.floor(5.2 * SR);
  let lpL = 0, lpR = 0;
  for (let i = 0; i < fEnd && i < N; i++) {
    const t = i / SR;
    const env = Math.min(1, t / 0.4) * Math.min(1, Math.max(0, (5.18 - t) / 0.55));
    const nL = rnd(), nR = rnd();
    lpL = lpL * 0.94 + nL * 0.06;
    lpR = lpR * 0.94 + nR * 0.06;
    // Roaring fire low rumble + crisp random emerald spark crackles!
    const roarL = lpL * (0.65 + 0.35 * Math.sin(t * 9.5)) * 0.26;
    const roarR = lpR * (0.65 + 0.35 * Math.cos(t * 8.2)) * 0.26;
    const crackleL = Math.abs(nL) > 0.985 ? nL * 0.26 : 0;
    const crackleR = Math.abs(nR) > 0.985 ? nR * 0.26 : 0;
    sfxL[i] += (roarL + crackleL) * env;
    sfxR[i] += (roarR + crackleR) * env;
  }
}
// Golden Flashback Transition Whoosh & Luminous Harp Chime at 5.15s!
addWhoosh(5.12, 0.95, 0.24, 140, 1200, 0.35);
addMetalPing(5.15, 587.33, 1.6, 0.055, 0.5);

// [BEAT 2: 5.15 -> 7.65s] High-altitude peaceful Alpine mountain wind ambience
{
  const s0 = Math.floor(5.15 * SR), s1 = Math.floor(7.90 * SR);
  let lpL = 0, lpR = 0;
  for (let i = s0; i < s1 && i < N; i++) {
    const u = (i - s0) / Math.max(1, s1 - s0);
    const env = Math.sin(Math.PI * u);
    lpL = lpL * 0.97 + rnd() * 0.03;
    lpR = lpR * 0.97 + rnd() * 0.03;
    sfxL[i] += lpL * 0.14 * env;
    sfxR[i] += lpR * 0.14 * env;
  }
}

// [BEAT 2b: 7.65 -> 9.68s] "...BEFORE THE SKY BROKE." — COLOSSAL SKY-SHATTER & MULTIVERSAL RIFT THUNDER!!
addWhoosh(8.05, 0.65, 0.26, 90, 950, -0.2); // Vacuum inhale right before sky breaks!
addSubImpact(8.26, 1.9, 130, 34, 0.66, 0.45); // Thunderous sky-shatter boom right on "sky broke."!
addMetalPing(8.26, 1760, 1.3, 0.095, 0.30);   // High crystalline sky-glass fracture crack!
addMetalPing(8.30, 2637, 1.1, 0.080, 0.72);
addMetalPing(8.42, 3136, 0.9, 0.065, 0.45);
// Shimmering emerald multiversal rift hum + atmospheric lightning arcs (8.26 -> 9.65s)
{
  const s0 = Math.floor(8.25 * SR), s1 = Math.floor(9.68 * SR);
  for (let i = s0; i < s1 && i < N; i++) {
    const dt = (i - s0) / SR;
    const env = Math.min(1, dt / 0.08) * Math.min(1, Math.max(0, (1.43 - dt) / 0.35));
    const rift = (Math.sin(2 * Math.PI * 146.83 * dt) * 0.4 + Math.sin(2 * Math.PI * 220 * dt) * 0.3 + Math.sin(2 * Math.PI * 587.33 * dt) * 0.14) * (0.7 + 0.3 * Math.sin(2 * Math.PI * 18 * dt));
    const zap = Math.abs(rnd()) > 0.992 ? rnd() * 0.28 : 0;
    sfxL[i] += (rift * 0.11 + zap) * env;
    sfxR[i] += (rift * 0.11 - zap * 0.8) * env;
  }
}
addWhoosh(9.66, 0.55, 0.18, 120, 750, 0.25); // Smooth whip-transition into Victor's observatory!

// [BEATS 3 & 5: Holographic Quantum Lattice Tuning (9.7 -> 13.4s) & Harmonics Comparison (16.6 -> 23.0s)]
for (const [hStart, hEnd, gain] of [[9.75, 13.35, 0.045], [16.65, 22.95, 0.036]]) {
  const s0 = Math.floor(hStart * SR), s1 = Math.floor(hEnd * SR);
  for (let i = s0; i < s1 && i < N; i++) {
    const dt = (i - s0) / SR;
    const env = Math.sin(Math.PI * ((i - s0) / Math.max(1, s1 - s0)));
    const shim = (Math.sin(2 * Math.PI * 587.33 * dt) * 0.5 + Math.sin(2 * Math.PI * 880 * dt) * 0.3 + Math.sin(2 * Math.PI * 1174.66 * dt) * 0.2) * (0.6 + 0.4 * Math.sin(2 * Math.PI * 3.2 * dt));
    sfxL[i] += shim * gain * env;
    sfxR[i] += shim * gain * env * 0.92;
  }
}
addMetalPing(10.6, 880, 0.9, 0.035, 0.35);
addMetalPing(12.1, 1174.66, 0.9, 0.035, 0.65);

// [BEAT 8: 31.25 -> 36.90s] "Latveria will never fear the winter again." — Winter Blizzard Wind -> Warm Energy Dome Bloom!
{
  const s0 = Math.floor(31.25 * SR), s1 = Math.floor(36.90 * SR);
  let lpL = 0, lpR = 0;
  for (let i = s0; i < s1 && i < N; i++) {
    const u = (i - s0) / Math.max(1, s1 - s0);
    const dt = (i - s0) / SR;
    // Icy blizzard howling fades out as Victor's dome blooms warm at u ~ 0.42!
    const windEnv = Math.sin(Math.PI * Math.min(1, u * 1.4)) * Math.max(0, 1 - u * 1.15);
    const a = 0.05 + 0.04 * Math.sin(dt * 2.4);
    lpL += a * (rnd() - lpL);
    lpR += a * (rnd() - lpR);
    // Warm golden-cyan energy shield harmonic expansion bloom (u = 0.30 -> 0.95)
    const domeEnv = u > 0.25 ? Math.sin(Math.PI * ((u - 0.25) / 0.75)) : 0;
    const domeHum = (Math.sin(2 * Math.PI * 146.83 * dt) * 0.45 + Math.sin(2 * Math.PI * 293.66 * dt) * 0.32 + Math.sin(2 * Math.PI * 440 * dt) * 0.18);
    sfxL[i] += lpL * 0.24 * windEnv + domeHum * 0.068 * domeEnv;
    sfxR[i] += lpR * 0.24 * windEnv + domeHum * 0.068 * domeEnv;
  }
}
addWhoosh(33.7, 1.35, 0.22, 85, 620, 0.15); // Energy shield expansion whoosh!
addMetalPing(33.9, 587.33, 1.8, 0.050, 0.5);

// [BEAT 11: 49.03 -> 53.85s] Twilight Shift + Heavy Magnetic Lock Engagement Clunks & Reactor Core Ignition!
addWhoosh(48.95, 1.1, 0.25, 70, 480, 0.25);
addSubImpact(49.45, 0.6, 110, 42, 0.32, 0.30); // Magnetic lock 1 clunk
addSubImpact(50.30, 0.6, 125, 48, 0.35, 0.32); // Magnetic lock 2 clunk
addMetalPing(50.35, 440, 1.4, 0.055, 0.5);

// [BEAT 12: 53.33 -> 57.98s] Radiation Spike Impact + Geiger Counter Clicks + Klaxon + Pressurized Steam Hiss!
addSubImpact(a105Start, 2.2, 105, 30, 0.64, 0.42);
// Rapid Geiger-counter radiation crackle bursts (53.8 -> 57.9s)
{
  const s0 = Math.floor(53.8 * SR), s1 = Math.floor(58.0 * SR);
  for (let i = s0; i < s1 && i < N; i++) {
    const t = i / SR;
    const rate = 0.9965 - ((t - 53.8) / 4.2) * 0.0022; // Accelerating Geiger ticks!
    if (Math.abs(rnd()) > rate) {
      const click = (rnd() > 0 ? 1 : -1) * 0.18;
      for (let k = 0; k < 18 && i + k < N; k++) {
        const d = Math.exp(-k * 0.32);
        sfxL[i + k] += click * d * 0.7;
        sfxR[i + k] += click * d * 0.9;
      }
    }
  }
}
// Pressurized emergency steam hiss (55.0 -> 58.0s)
{
  const s0 = Math.floor(55.0 * SR), s1 = Math.floor(58.0 * SR);
  let hp = 0, prev = 0;
  for (let i = s0; i < s1 && i < N; i++) {
    const n = rnd();
    hp = 0.85 * (hp + n - prev); prev = n;
    const env = Math.sin(Math.PI * ((i - s0) / Math.max(1, s1 - s0)));
    sfxL[i] += hp * 0.065 * env;
    sfxR[i] += hp * 0.055 * env;
  }
}

// Urgent Dual-Tone Facility Containment Klaxon Pulses (a105Start+0.35 -> a107Start)
for (let kt = a105Start + 0.35; kt < a107Start - 0.1; kt += 0.92) {
  const startI = Math.floor(kt * SR);
  const dur = 0.34;
  for (let k = 0; k < Math.floor(dur * SR) && startI + k < N; k++) {
    const dt = k / SR;
    const f = 710 - dt * 280;
    const env = Math.sin(Math.PI * (dt / dur));
    const sig = (Math.sin(2 * Math.PI * f * dt) * 0.65 + Math.sin(2 * Math.PI * f * 1.498 * dt) * 0.35) * env * 0.095;
    sfxL[startI + k] += sig;
    sfxR[startI + k] += sig * 0.92;
  }
}

// [BEAT 13: 57.98 -> 60.82s] "Something foreign just breached our atmosphere!" — MASSIVE SKYLIGHT BREACH SONIC BOOM!
addSubImpact(58.02, 2.1, 145, 28, 0.72, 0.50);
addMetalPing(58.20, 2217, 1.1, 0.09, 0.25); // Skylight glass dome cracking!
addMetalPing(58.75, 2960, 0.9, 0.08, 0.75);
addMetalPing(59.40, 3520, 0.8, 0.075, 0.45);

// [BEAT 14: 60.82 -> 64.90s] Victor Slams Emergency Override Breakers + High-Voltage Arcs & Exploding Fuses!
for (const slT of [61.05, 62.35, 63.55]) {
  addSubImpact(slT, 0.35, 160, 46, 0.44, 0.48); // Heavy mechanical steel breaker lever slam!
  const startI = Math.floor((slT + 0.08) * SR);
  for (let k = 0; k < Math.floor(0.50 * SR) && startI + k < N; k++) {
    const dt = k / SR;
    const zap = rnd() * Math.exp(-dt * 8.0) * (0.5 + 0.5 * Math.sin(2 * Math.PI * 210 * dt)) * 0.30;
    sfxL[startI + k] += zap * 0.85;
    sfxR[startI + k] += zap * 1.0;
  }
}

// [BEAT 15: 64.90 -> 71.10s] TIME-DILATION SLOW-MO BASS DIVE + 3D CRYSTAL SHATTER + PLASMA VACUUM SUCK + DETONATION!
addSubImpact(64.95, 1.6, 130, 30, 0.56, 0.15); // Signature theatrical slow-mo bass dive!
// Shimmering 3D slow-motion crystalline glass shards & stereo chimes (65.6 -> blastTime)
for (let sh = 0; sh < 18; sh++) {
  const st = 65.55 + sh * 0.19 + (sh % 3) * 0.03;
  if (st < blastTime - 0.15) {
    addMetalPing(st, 2200 + (sh * 430) % 3600, 0.85, 0.052, (sh % 5) / 4);
  }
}
{
  const gStart = Math.floor(65.7 * SR);
  const gDur = blastTime - 65.7 + 0.3;
  for (let k = 0; k < Math.floor(gDur * SR) && gStart + k < N; k++) {
    const dt = k / SR;
    const shimmer = rnd() * (0.5 + 0.5 * Math.sin(2 * Math.PI * 24 * dt)) * 0.10 * Math.min(1, dt / 0.4);
    sfxL[gStart + k] += shimmer;
    sfxR[gStart + k] -= shimmer * 0.8;
  }
}
// Hair-raising Reverse-Vacuum Plasma Charge Suck-In right before detonation (68.55 -> 69.44s)!
{
  const v0 = Math.floor(68.55 * SR), v1 = Math.floor(blastTime * SR);
  let lp = 0;
  for (let i = v0; i < v1 && i < N; i++) {
    const u = (i - v0) / Math.max(1, v1 - v0);
    const rise = Math.pow(u, 2.4);
    lp = lp * (0.96 - rise * 0.35) + rnd() * (0.04 + rise * 0.35);
    const sweep = Math.sin(2 * Math.PI * (80 + rise * 680) * ((i - v0) / SR)) * 0.16;
    sfxL[i] += (lp * 0.65 + sweep) * rise * 0.55;
    sfxR[i] += (lp * 0.65 - sweep * 0.5) * rise * 0.55;
  }
}

// CATACLYSMIC EMERALD-WHITE PLASMA DETONATION AT blastTime (69.447s) -> Abrupt Vacuum Drop to Dead Silence!
{
  const bStart = Math.floor(blastTime * SR);
  const bDur = 1.65;
  let lp = 0;
  for (let k = 0; k < Math.floor(bDur * SR) && bStart + k < N; k++) {
    const dt = k / SR;
    const n = rnd();
    lp = lp * 0.93 + n * 0.07;
    const sub = Math.sin(2 * Math.PI * (135 * Math.exp(-dt * 2.8) + 26) * dt) * Math.exp(-dt * 1.45);
    const roar = lp * Math.exp(-dt * 1.35) * 1.25;
    const tailCut = dt > 1.32 ? Math.max(0, 1 - (dt - 1.32) / 0.33) : 1;
    const val = (sub * 0.78 + roar * 0.68) * tailCut * 0.85;
    sfxL[bStart + k] += val;
    sfxR[bStart + k] += val * 0.96;
  }
}

// [BEAT 16: 71.10 -> 78.65s] Subtle Post-Blast Concussive Tinnitus -> Visceral Chest Heartbeats -> Cold Ash Wind & Embers!
{
  // Subtle fading concussive ear-ringing right out of the whiteout (71.05 -> 73.1s)
  const t0 = Math.floor(71.05 * SR), t1 = Math.floor(73.15 * SR);
  for (let i = t0; i < t1 && i < N; i++) {
    const u = (i - t0) / Math.max(1, t1 - t0);
    const ring = Math.sin(2 * Math.PI * 3850 * ((i - t0) / SR)) * Math.pow(1 - u, 1.8) * 0.022;
    sfxL[i] += ring;
    sfxR[i] += ring * 0.9;
  }
}
for (let hb = 0; hb < 5; hb++) {
  const tBeat = a108Start + 0.35 + hb * 1.35;
  if (tBeat > a109Start - 0.5) break;
  for (const [off, amp, f0] of [[0.0, 0.62, 60], [0.22, 0.40, 48]]) {
    const startI = Math.floor((tBeat + off) * SR);
    for (let k = 0; k < Math.floor(0.26 * SR) && startI + k < N; k++) {
      const dt = k / SR;
      const thump = Math.sin(2 * Math.PI * (f0 * Math.exp(-dt * 4.2)) * dt) * Math.exp(-dt * 14.5) * amp;
      sfxL[startI + k] += thump;
      sfxR[startI + k] += thump;
    }
  }
}
{
  const wStart = Math.floor(a108Start * SR);
  const wEnd = Math.floor(a109Start * SR);
  let lpL = 0, lpR = 0;
  for (let i = wStart; i < wEnd && i < N; i++) {
    const nL = rnd(), nR = rnd();
    lpL = lpL * 0.985 + nL * 0.015;
    lpR = lpR * 0.985 + nR * 0.015;
    const env = Math.sin(Math.PI * ((i - wStart) / Math.max(1, wEnd - wStart)));
    // Soft cooling slag/ember ticks amidst cold night wind!
    const ember = Math.abs(nL) > 0.9975 ? nL * 0.14 : 0;
    sfxL[i] += (lpL * 0.28 + ember) * env;
    sfxR[i] += (lpR * 0.24 - ember * 0.6) * env;
  }
}

// [BEATS 17 & 18: 78.65 -> 91.01s] UN Hall Transition + Faint Multiverse Hum + THUNDEROUS DOOM BRASS "BRAAAM" AT 86.85s!
addWhoosh(78.65, 0.9, 0.16, 80, 500, -0.2);
// Faint ghostly emerald Yggdrasil arcane sparks rising around the empty chair (85.0 -> 88.8s)
{
  const e0 = Math.floor(85.0 * SR), e1 = Math.floor(89.5 * SR);
  for (let i = e0; i < e1 && i < N; i++) {
    const dt = (i - e0) / SR;
    const env = Math.sin(Math.PI * ((i - e0) / Math.max(1, e1 - e0)));
    const arc = Math.abs(rnd()) > 0.995 ? rnd() * 0.16 : 0;
    const hum = Math.sin(2 * Math.PI * 146.83 * dt) * 0.032 + Math.sin(2 * Math.PI * 293.66 * dt) * 0.018;
    sfxL[i] += (hum + arc) * env;
    sfxR[i] += (hum - arc * 0.7) * env;
  }
}
// THUNDEROUS DARK CINEMA BRASS "BRAAAM" IMPACT RIGHT ON "...war on creation itself." (86.85 -> 90.8s)!
{
  const b0 = Math.floor(86.85 * SR), dur = 3.9;
  for (let k = 0; k < Math.floor(dur * SR) && b0 + k < N; k++) {
    const dt = k / SR;
    const atk = 1 - Math.exp(-dt * 18);
    const dec = Math.exp(-dt * 0.85);
    const braam = (darkBrass(36.71, dt, 2.5) * 0.65 + darkBrass(73.42, dt, 2.2) * 0.45 + darkBrass(110.0, dt, 1.8) * 0.25 + darkBrass(155.56, dt, 1.6) * 0.16) * atk * dec * 0.38;
    sfxL[b0 + k] += braam;
    sfxR[b0 + k] += braam * 0.96;
  }
}
addSubImpact(86.85, 2.4, 88, 28, 0.56, 0.24);

// ============================================================================
// 3. CONCERT HALL REVERB BUS + FINAL THEATRICAL MASTER MIX (LOCKED V13!)
// ============================================================================
applyHallReverb(scoreL, scoreR, 0.36, 0.44); // Lush IMAX concert-hall acoustic space on orchestral score!
applyHallReverb(sfxL, sfxR, 0.16, 0.28);     // Subtle cinematic space on foley & sub-impacts!

const mixL = new Float32Array(N);
const mixR = new Float32Array(N);
let voEnv = 0;
let smSfxL = 0, smSfxR = 0;
const SFX_MASTER_GAIN = 0.28; // Velvety theatrical SFX balance so voices & symphonic score shine effortlessly!
for (let i = 0; i < N; i++) {
  const v = vo[i];
  voEnv = voEnv * 0.996 + Math.abs(v) * 0.004;
  smSfxL = smSfxL * 0.66 + sfxL[i] * 0.34;
  smSfxR = smSfxR * 0.66 + sfxR[i] * 0.34;
  const duckScore = 1 - Math.min(0.46, voEnv * 4.0);
  const duckSfx   = (1 - Math.min(0.60, voEnv * 4.8)) * SFX_MASTER_GAIN;
  const l = v * 1.15 + scoreL[i] * duckScore * 0.98 + smSfxL * duckSfx;
  const r = v * 1.15 + scoreR[i] * duckScore * 0.98 + smSfxR * duckSfx;
  mixL[i] = Math.tanh(l * 0.94);
  mixR[i] = Math.tanh(r * 0.94);
}

// Interleave Int16 stereo & encode high-bitrate MP3 + M4A via ffmpeg
const pcm = Buffer.allocUnsafe(N * 4);
for (let i = 0; i < N; i++) {
  pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(mixL[i] * 32767))), i * 4);
  pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(mixR[i] * 32767))), i * 4 + 2);
}

const rawPath = "/tmp/act1_master_pcm.raw";
fs.writeFileSync(rawPath, pcm);

spawnSync(FFMPEG, [
  "-y", "-f", "s16le", "-ar", String(SR), "-ac", "2", "-i", rawPath,
  "-c:a", "libmp3lame", "-b:a", "256k", "rise-of-dr-doom/audio/act1-master.mp3"
], { stdio: "inherit" });

spawnSync(FFMPEG, [
  "-y", "-f", "s16le", "-ar", String(SR), "-ac", "2", "-i", rawPath,
  "-c:a", "aac", "-b:a", "256k", "rise-of-dr-doom/audio/act1-master.m4a"
], { stdio: "inherit" });

fs.unlinkSync(rawPath);
console.log(`\nAct I Theatrical Sound Design V2 Built! Duration=${totalDur.toFixed(3)}s (${totalFrames} frames @ 30fps), blastTime=${blastTime}s`);
