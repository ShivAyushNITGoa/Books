import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const BASE = "/home/user/Books/train-wheels-vertical";
const FF = "/home/user/.local/lib/python3.11/site-packages/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v9.0.2";
const timeline = JSON.parse(fs.readFileSync(path.join(BASE, "vo/timeline.json"), "utf8"));
const B = timeline.beats;
const SR = 44100;

// Read mono 16-bit VO master WAV
const wavBuf = fs.readFileSync(path.join(BASE, "vo/vo-master.wav"));
let dataOff = 44;
for (let i = 12; i < Math.min(200, wavBuf.length - 8); i++) {
  if (wavBuf.toString("ascii", i, i + 4) === "data") { dataOff = i + 8; break; }
}
const N = Math.floor((wavBuf.length - dataOff) / 2);
const vo = new Float32Array(N);
for (let i = 0; i < N; i++) vo[i] = wavBuf.readInt16LE(dataOff + i * 2) / 32768;

const L = new Float32Array(N);
const R = new Float32Array(N);

// Fast VO envelope for smooth sidechain ducking
const env = new Float32Array(N);
let e = 0;
for (let i = 0; i < N; i++) {
  const a = Math.abs(vo[i]);
  e = a > e ? e + (a - e) * 0.015 : e + (a - e) * 0.0005;
  env[i] = Math.min(1, e * 5.2);
}

let seed = 918273645;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};
const addPan = (idx, val, pan = 0) => {
  if (idx < 0 || idx >= N) return;
  const lg = Math.cos(((pan + 1) * Math.PI) / 4);
  const rg = Math.sin(((pan + 1) * Math.PI) / 4);
  L[idx] += val * lg;
  R[idx] += val * rg;
};

// =========================================================================
// 1. KINETIC RAILWAY ENGINEERING SCORE (124 BPM chugga-groove + marimba + bass)
// =========================================================================
const bpm = 124;
const beatS = 60 / bpm;
const chords = [
  [261.63, 329.63, 392.00, 493.88], // Cmaj7
  [220.00, 261.63, 329.63, 392.00], // Am7
  [174.61, 220.00, 261.63, 329.63], // Fmaj7
  [196.00, 246.94, 293.66, 392.00], // G6
];
const totalBeats = Math.ceil((N / SR) / beatS);

for (let b = 0; b < totalBeats; b++) {
  const t0 = b * beatS;
  const s0 = Math.floor(t0 * SR);
  if (s0 >= N) break;
  const ch = chords[Math.floor(b / 4) % chords.length];
  const step = b % 4;
  const inOutro = t0 >= B.solved_jsx.t0;
  const musicScale = inOutro ? 0.14 : 0.105;

  // Warm upright/synth bass on beats 0 and 2
  if (step === 0 || step === 2) {
    const bf = ch[0] * (step === 0 ? 0.5 : 0.75);
    const len = Math.floor(beatS * 0.9 * SR);
    for (let k = 0; k < len && s0 + k < N; k++) {
      const u = k / SR;
      const g = Math.exp(-u * 6.5) * Math.min(1, u * 180) * musicScale * 0.9;
      const v = (Math.sin(2 * Math.PI * bf * u) + 0.25 * Math.sin(4 * Math.PI * bf * u)) * g;
      L[s0 + k] += v;
      R[s0 + k] += v;
    }
  }

  // Crisp rhythmic railway brush-groove (16th-note subtle train chugga!)
  for (let sub = 0; sub < 4; sub++) {
    const hs = s0 + Math.floor(sub * (beatS / 4) * SR);
    const accent = sub === 0 ? 1.0 : sub === 2 ? 0.7 : 0.35;
    const hLen = Math.floor(0.032 * SR);
    for (let k = 0; k < hLen && hs + k < N; k++) {
      const u = k / SR;
      const nv = (rand() * 2 - 1) * Math.exp(-u * 95) * musicScale * 0.26 * accent;
      addPan(hs + k, nv, sub % 2 === 0 ? -0.18 : 0.18);
    }
  }

  // Bright playful marimba/pluck melody arpeggio
  const noteIdx = [0, 2, 1, 3, 2, 0, 3, 1][b % 8];
  const mf = ch[noteIdx % ch.length] * (b % 3 === 0 ? 2 : 1);
  const mLen = Math.floor(beatS * 0.65 * SR);
  const mPan = ((b % 4) - 1.5) * 0.22;
  for (let k = 0; k < mLen && s0 + k < N; k++) {
    const u = k / SR;
    const g = Math.exp(-u * 9.5) * Math.min(1, u * 260) * musicScale * 0.55;
    const v = (Math.sin(2 * Math.PI * mf * u) + 0.18 * Math.sin(6 * Math.PI * mf * u)) * g;
    addPan(s0 + k, v, mPan);
  }
}

// Duck score gently under active VO
for (let i = 0; i < N; i++) {
  const duck = 1 - env[i] * 0.68;
  L[i] *= duck;
  R[i] *= duck;
}

// =========================================================================
// 2. BESPOKE RAILWAY & ENGINEERING FOLEY / COMEDY SFX LIBRARY
// =========================================================================
const sfxWhoosh = (t0, dur = 0.36, gain = 0.24, pan = 0) => {
  const s0 = Math.floor(t0 * SR);
  const len = Math.floor(dur * SR);
  let lp = 0;
  for (let k = 0; k < len && s0 + k < N; k++) {
    const u = k / len;
    const envW = Math.sin(Math.PI * u);
    const cutoff = 0.04 + 0.32 * envW;
    lp += ((rand() * 2 - 1) - lp) * cutoff;
    addPan(s0 + k, lp * envW * gain, pan + (u - 0.5) * 0.5);
  }
};

const sfxTrainHorn = (t0, dur = 1.35, gain = 0.20) => {
  const s0 = Math.floor(t0 * SR);
  const len = Math.floor(dur * SR);
  const freqs = [277.18, 349.23, 440.0]; // Classic warm train chord
  for (let k = 0; k < len && s0 + k < N; k++) {
    const u = k / len;
    const t = k / SR;
    const doppler = 1.03 - 0.06 * u;
    const a = Math.min(1, t * 12) * Math.min(1, (dur - t) * 4);
    let v = 0;
    for (const f of freqs) {
      const ff = f * doppler;
      v += Math.sin(2 * Math.PI * ff * t) * 0.5 + Math.sin(4 * Math.PI * ff * t) * 0.25 + Math.sin(6 * Math.PI * ff * t) * 0.12;
    }
    addPan(s0 + k, (v / freqs.length) * a * gain, -0.15 + u * 0.3);
  }
};

const sfxRailClack = (t0, count = 4, spacing = 0.36, gain = 0.18) => {
  for (let c = 0; c < count; c++) {
    for (let dbl = 0; dbl < 2; dbl++) {
      const ts = t0 + c * spacing + dbl * 0.095;
      const s0 = Math.floor(ts * SR);
      const len = Math.floor(0.065 * SR);
      for (let k = 0; k < len && s0 + k < N; k++) {
        const u = k / SR;
        const g = Math.exp(-u * 65);
        const v = (Math.sin(2 * Math.PI * 195 * u) * 0.6 + Math.sin(2 * Math.PI * 520 * u) * 0.3 + (rand() * 2 - 1) * 0.4) * g * gain;
        addPan(s0 + k, v, dbl === 0 ? -0.15 : 0.15);
      }
    }
  }
};

const sfxPop = (t0, f0 = 320, f1 = 760, dur = 0.14, gain = 0.24, pan = 0) => {
  const s0 = Math.floor(t0 * SR);
  const len = Math.floor(dur * SR);
  let ph = 0;
  for (let k = 0; k < len && s0 + k < N; k++) {
    const u = k / len;
    const f = f0 + (f1 - f0) * u;
    ph += (2 * Math.PI * f) / SR;
    const g = Math.sin(Math.PI * u) * Math.exp(-u * 2.5) * gain;
    addPan(s0 + k, Math.sin(ph) * g, pan);
  }
};

const sfxBoing = (t0, gain = 0.26, pan = 0) => {
  const s0 = Math.floor(t0 * SR);
  const len = Math.floor(0.45 * SR);
  let ph = 0;
  for (let k = 0; k < len && s0 + k < N; k++) {
    const u = k / SR;
    const f = 185 + 95 * Math.sin(2 * Math.PI * 11 * u) * Math.exp(-u * 4.5);
    ph += (2 * Math.PI * f) / SR;
    const g = Math.exp(-u * 5.5) * gain;
    addPan(s0 + k, Math.sin(ph) * g, pan);
  }
};

const sfxChime = (t0, notes = [523.25, 659.25, 783.99, 1046.5], step = 0.065, gain = 0.22) => {
  notes.forEach((f, idx) => {
    const s0 = Math.floor((t0 + idx * step) * SR);
    const len = Math.floor(0.55 * SR);
    for (let k = 0; k < len && s0 + k < N; k++) {
      const u = k / SR;
      const g = Math.exp(-u * 6.0) * Math.min(1, u * 300) * gain;
      const v = (Math.sin(2 * Math.PI * f * u) + 0.3 * Math.sin(4 * Math.PI * f * u)) * g;
      addPan(s0 + k, v, (idx - notes.length / 2) * 0.22);
    }
  });
};

const sfxGong = (t0, gain = 0.22) => {
  const s0 = Math.floor(t0 * SR);
  const len = Math.floor(1.4 * SR);
  const freqs = [293.66, 587.33, 880.0, 1174.66];
  for (let k = 0; k < len && s0 + k < N; k++) {
    const u = k / SR;
    const g = Math.exp(-u * 2.4) * Math.min(1, u * 90) * gain;
    let v = 0;
    freqs.forEach((f, idx) => { v += Math.sin(2 * Math.PI * f * u) / (idx + 1); });
    addPan(s0 + k, v * 0.45 * g, 0);
  }
};

const sfxMagnetHum = (t0, dur = 0.7, gain = 0.20) => {
  const s0 = Math.floor(t0 * SR);
  const len = Math.floor(dur * SR);
  let ph = 0;
  for (let k = 0; k < len && s0 + k < N; k++) {
    const u = k / len;
    const f = 140 + 220 * Math.sin(Math.PI * u);
    ph += (2 * Math.PI * f) / SR;
    const g = Math.sin(Math.PI * u) * gain;
    addPan(s0 + k, (Math.sin(ph) * 0.7 + Math.sin(ph * 3) * 0.25) * g, 0);
  }
};

const sfxMetalClang = (t0, gain = 0.26, pan = 0) => {
  const s0 = Math.floor(t0 * SR);
  const len = Math.floor(0.45 * SR);
  const freqs = [410, 745, 1190, 1820, 2610];
  for (let k = 0; k < len && s0 + k < N; k++) {
    const u = k / SR;
    const g = Math.exp(-u * 12) * gain;
    let v = 0;
    freqs.forEach((f, i) => { v += Math.sin(2 * Math.PI * f * u) * Math.exp(-u * i * 3); });
    addPan(s0 + k, (v / freqs.length) * g, pan);
  }
};

const sfxThud = (t0, gain = 0.34) => {
  const s0 = Math.floor(t0 * SR);
  const len = Math.floor(0.24 * SR);
  let ph = 0;
  for (let k = 0; k < len && s0 + k < N; k++) {
    const u = k / SR;
    const f = 135 * Math.exp(-u * 14) + 38;
    ph += (2 * Math.PI * f) / SR;
    const g = Math.exp(-u * 14) * gain;
    const v = Math.sin(ph) * g + (rand() * 2 - 1) * Math.exp(-u * 45) * gain * 0.35;
    L[s0 + k] += v;
    R[s0 + k] += v;
  }
};

// Trigger synchronized railway & engineering SFX cues across all 6 sections!
// Scene 1 – The Impossible Balancing Act
sfxTrainHorn(0.35, 1.45, 0.20);
sfxRailClack(0.25, 6, 0.42, 0.16);
sfxWhoosh(B.skinny_tracks.t0 - 0.15, 0.45, 0.24, 0);
sfxBoing(B.skinny_tracks.t0 + 0.55, 0.22, 0);
sfxPop(B.no_steering.t0, 480, 220, 0.14, 0.24, -0.3);
sfxPop(B.no_driver.t0, 460, 210, 0.14, 0.24, 0);
sfxPop(B.no_training.t0, 440, 190, 0.16, 0.25, 0.3);
sfxWhoosh(B.sliding_off.t0, 0.4, 0.2, 0);
sfxPop(B.superglue.t0 + 0.35, 190, 620, 0.16, 0.26, -0.2); // sticky pop
sfxMagnetHum(B.magnets.t0, 0.72, 0.22);
sfxGong(B.yoga.t0 + 0.35, 0.24);
sfxWhoosh(B.welcome_jsx.t0 - 0.12, 0.38, 0.24, 0);
sfxChime(B.welcome_jsx.t0 + 0.25, [523.25, 659.25, 783.99, 1046.5], 0.06, 0.22);

// Scene 2 – Wheel Anatomy
sfxWhoosh(B.close_look.t0 - 0.15, 0.42, 0.22, 0);
sfxPop(B.surprise.t0, 380, 920, 0.16, 0.26, 0);
sfxPop(B.not_flat.t0 + 0.4, 420, 240, 0.15, 0.22, -0.35);
sfxChime(B.cone_shaped.t0 + 0.2, [587.33, 880.0, 1174.66], 0.07, 0.22);
sfxPop(B.cone_yes.t0, 520, 880, 0.12, 0.22, 0.3);
sfxWhoosh(B.wider_narrower.t0, 0.35, 0.18, 0.15);

// Scene 3 – Self-Centering Mechanism
sfxWhoosh(B.shift_side.t0, 0.4, 0.22, -0.25);
sfxPop(B.larger_diam.t0 + 0.8, 280, 420, 0.18, 0.22, -0.35);
sfxPop(B.smaller_diam.t0 + 0.5, 520, 740, 0.18, 0.22, 0.35);
sfxMetalClang(B.same_axle.t0 + 0.4, 0.18, 0);
sfxChime(B.guide_centre.t0 + 0.4, [440, 554.37, 659.25, 880], 0.07, 0.20);
sfxChime(B.correct_self.t0 + 0.2, [523.25, 783.99, 1046.5], 0.06, 0.22);
sfxThud(B.bump_table.t0 + 1.55, 0.36); // OUCH bumping into table!
sfxBoing(B.bump_table.t0 + 1.72, 0.24, 0.15);

// Scene 4 – Going Around a Curve (Overhead)
sfxPop(B.but_wait.t0, 320, 720, 0.14, 0.24, 0);
sfxWhoosh(B.reaches_curve.t0, 0.52, 0.25, 0);
sfxRailClack(B.reaches_curve.t0 + 0.4, 5, 0.4, 0.15);
sfxPop(B.outer_longer.t0 + 0.25, 360, 560, 0.16, 0.20, -0.35);
sfxPop(B.outer_longer.t0 + 1.15, 540, 760, 0.16, 0.20, 0.35);
sfxChime(B.conical_helps.t0 + 0.2, [523.25, 659.25, 987.77], 0.06, 0.20);
sfxWhoosh(B.curve_shift.t0, 0.36, 0.20, -0.2);
sfxPop(B.curve_same_rot.t0, 440, 580, 0.13, 0.20, -0.2);
sfxPop(B.curve_diff_dist.t0, 580, 780, 0.13, 0.20, 0.2);
sfxChime(B.curve_no_steer.t0 + 0.1, [523.25, 659.25, 783.99, 1046.5], 0.055, 0.22);

// Scene 5 – The Final Safety Trick (Flanges)
sfxWhoosh(B.metal_lips.t0 - 0.1, 0.45, 0.24, 0);
sfxMetalClang(B.called_flanges.t0 + 0.15, 0.26, 0);
sfxChime(B.safety_guards.t0 + 0.25, [587.33, 740.0, 880.0], 0.06, 0.20);
sfxMetalClang(B.prevent_excess.t0 + 0.85, 0.24, -0.25); // flange catches rail safely!
sfxPop(B.no_rub.t0 + 0.7, 520, 760, 0.15, 0.18, 0);

// Scene 6 – Ending Funny Payoff
sfxWhoosh(B.next_time.t0 - 0.1, 0.45, 0.24, 0);
sfxTrainHorn(B.next_time.t0 + 0.35, 1.15, 0.18);
sfxRailClack(B.next_time.t0 + 0.3, 4, 0.42, 0.14);
sfxPop(B.geo_phys_eng.t0 + 0.45, 440, 660, 0.12, 0.20, -0.3);
sfxPop(B.geo_phys_eng.t0 + 1.35, 550, 780, 0.12, 0.20, 0);
sfxPop(B.geo_phys_eng.t0 + 2.35, 660, 990, 0.14, 0.22, 0.3);
sfxThud(B.no_licence.t0 + 1.25, 0.30); // "NO LICENCE!" stamp!
sfxWhoosh(B.solved_jsx.t0 - 0.1, 0.42, 0.25, 0);
sfxChime(B.solved_jsx.t0 + 0.3, [523.25, 659.25, 783.99, 1046.5, 1318.5], 0.07, 0.24);
sfxChime(B.look_inside.t0 + 0.35, [523.25, 659.25, 783.99, 1046.5, 1567.98], 0.08, 0.26);

// =========================================================================
// 3. MIX VO CENTER + SOFT LIMIT + FFMPEG LOUDNORM (-16 LUFS) -> master-audio.m4a
// =========================================================================
const outBuf = Buffer.alloc(44 + N * 4);
outBuf.write("RIFF", 0);
outBuf.writeUInt32LE(36 + N * 4, 4);
outBuf.write("WAVE", 8);
outBuf.write("fmt ", 12);
outBuf.writeUInt32LE(16, 16);
outBuf.writeUInt16LE(1, 20);
outBuf.writeUInt16LE(2, 22);
outBuf.writeUInt32LE(SR, 24);
outBuf.writeUInt32LE(SR * 4, 28);
outBuf.writeUInt16LE(4, 32);
outBuf.writeUInt16LE(16, 34);
outBuf.write("data", 36);
outBuf.writeUInt32LE(N * 4, 40);

const softClip = (x) => Math.tanh(x * 0.92) / 0.92;
for (let i = 0; i < N; i++) {
  const l = Math.max(-1, Math.min(1, softClip(vo[i] * 0.96 + L[i])));
  const r = Math.max(-1, Math.min(1, softClip(vo[i] * 0.96 + R[i])));
  outBuf.writeInt16LE(Math.round(l * 32767), 44 + i * 4);
  outBuf.writeInt16LE(Math.round(r * 32767), 44 + i * 4 + 2);
}

const rawWav = path.join(BASE, "audio/mixed-raw.wav");
const outM4a = path.join(BASE, "render/master-audio.m4a");
fs.writeFileSync(rawWav, outBuf);

const r = spawnSync(FF, [
  "-y", "-hide_banner", "-loglevel", "warning",
  "-i", rawWav,
  "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
  "-c:a", "aac", "-b:a", "192k", "-ar", "44100",
  outM4a,
], { stdio: "inherit" });
if (r.status !== 0) process.exit(r.status || 1);

const sz = (fs.statSync(outM4a).size / 1024 / 1024).toFixed(2);
console.log(`SOUND DESIGN MASTER OK -> ${outM4a} (${sz} MB, ${(N / SR).toFixed(2)}s)`);
