import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const BASE = "/home/user/Books/credit-card-vertical";
const FF = "/home/user/.local/lib/python3.11/site-packages/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v9.0.2";
const timeline = JSON.parse(fs.readFileSync(path.join(BASE, "vo/timeline.json"), "utf8"));
const B = timeline.beats;

// Read mono 44.1kHz 16-bit VO master
const voBuf = fs.readFileSync(path.join(BASE, "vo/vo-master.wav"));
const dataOff = voBuf.indexOf(Buffer.from("data")) + 8;
const voN = Math.floor((voBuf.length - dataOff) / 2);
const SR = 44100;
const vo = new Float32Array(voN);
for (let i = 0; i < voN; i++) vo[i] = voBuf.readInt16LE(dataOff + i * 2) / 32768;

const totalN = voN;
const outL = new Float32Array(totalN);
const outR = new Float32Array(totalN);

// Smooth VO envelope for intelligent music ducking
const env = new Float32Array(totalN);
let eCur = 0;
for (let i = 0; i < totalN; i++) {
  const a = Math.abs(vo[i]);
  eCur = a > eCur ? eCur * 0.96 + a * 0.04 : eCur * 0.9994 + a * 0.0006;
  env[i] = Math.min(1, eCur * 7.5);
}

let seed = 19500228;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 4294967296) * 2 - 1;
};

function addSample(idx, l, r = l) {
  if (idx >= 0 && idx < totalN) {
    outL[idx] += l;
    outR[idx] += r;
  }
}

function mixTone(t0, dur, fn, gain = 0.2, pan = 0) {
  const i0 = Math.max(0, Math.floor(t0 * SR));
  const i1 = Math.min(totalN, Math.floor((t0 + dur) * SR));
  const gL = gain * Math.sqrt(0.5 * (1 - pan));
  const gR = gain * Math.sqrt(0.5 * (1 + pan));
  for (let i = i0; i < i1; i++) {
    const dt = (i - i0) / SR;
    const u = dt / dur;
    const v = fn(dt, u);
    outL[i] += v * gL;
    outR[i] += v * gR;
  }
}

// =========================================================================
// 1. PLAYFUL 1950s NEW YORK JAZZ -> NOIR TWIST -> MODERN FINTECH MUSIC BED
// =========================================================================
const bpm = 122;
const beatSec = 60 / bpm;
const bassProg = [
  [130.81, 164.81, 196.0, 220.0], // C6 walking bass
  [146.83, 174.61, 220.0, 196.0], // Dm7
  [196.0, 246.94, 293.66, 246.94], // G7
  [130.81, 196.0, 164.81, 146.83], // C turnaround
];
const chordProg = [
  [261.63, 329.63, 392.0, 440.0], // C6
  [293.66, 349.23, 440.0, 523.25], // Dm7
  [246.94, 293.66, 349.23, 392.0], // G7
  [261.63, 329.63, 392.0, 493.88], // Cmaj7
];

const numBeats = Math.ceil((totalN / SR) / beatSec);
for (let b = 0; b < numBeats; b++) {
  const t = b * beatSec;
  // Comedy dead-air freeze on "NOTHING! ... Just lint and broken dreams." & right on "plot twist" record scratch!
  if (t >= B.nothing.t0 - 0.08 && t < B.famous_story.t0 - 0.15) continue;
  if (t >= B.plot_twist.t0 - 0.05 && t < B.matty_simmons.t0 - 0.2) continue;

  const isNoir = t >= B.matty_simmons.t0 - 0.2 && t < B.america_pays.t0 - 0.15;
  const isModern = t >= B.america_pays.t0 - 0.15;
  const bar = Math.floor(b / 4) % 4;
  const step = b % 4;

  // Upright jazz walking bass (or noir minor / modern punchy synth bass!)
  const fBass = isNoir
    ? [110.0, 130.81, 146.83, 138.59][step]
    : bassProg[bar][step] * (isModern ? 1.0 : 0.85);
  mixTone(t, beatSec * 0.82, (dt, u) => {
    const e = Math.exp(-dt * (isModern ? 6.5 : 5.2)) * Math.min(1, dt * 80);
    return (Math.sin(2 * Math.PI * fBass * dt) * 0.75 + Math.sin(2 * Math.PI * fBass * 2 * dt) * 0.25) * e;
  }, isModern ? 0.16 : 0.13, -0.1);

  // Light jazzy brushed hi-hat / modern upbeat crisp hat
  mixTone(t + beatSec * 0.5, 0.06, (dt, u) => rand() * Math.exp(-dt * 55) * (1 - u), isModern ? 0.055 : 0.04, 0.22);

  // Playful offbeat stabs (Rhodes / pizzicato / bright synth chords!)
  if (step === 1 || step === 3 || (isModern && step === 0)) {
    const notes = isNoir ? [220.0, 261.63, 329.63] : chordProg[bar];
    for (const f of notes) {
      mixTone(t, 0.26, (dt, u) => {
        const e = Math.exp(-dt * (isModern ? 7.5 : 10.5)) * Math.min(1, dt * 120);
        return Math.sin(2 * Math.PI * f * dt) * e;
      }, isModern ? 0.042 : 0.032, (step === 1 ? -0.35 : 0.35));
    }
  }

  // Upbeat soft kick on beats 0 & 2 in modern Scene 6
  if (isModern && (step === 0 || step === 2)) {
    mixTone(t, 0.14, (dt, u) => {
      const f = 125 * Math.exp(-dt * 26) + 42;
      return Math.sin(2 * Math.PI * f * dt) * Math.exp(-dt * 18);
    }, 0.16, 0);
  }
}

// Duck music smoothly under VO before adding crisp foreground SFX!
for (let i = 0; i < totalN; i++) {
  const duck = 1.0 - env[i] * 0.62;
  outL[i] *= duck;
  outR[i] *= duck;
}

// =========================================================================
// 2. SCENE-BY-SCENE CUSTOM COMEDY & ENGINEERING SOUND EFFECTS!
// =========================================================================
function dramaticBoom(t0) {
  mixTone(t0, 0.95, (dt, u) => {
    const f = 140 * Math.exp(-dt * 9) + 34;
    return (Math.sin(2 * Math.PI * f * dt) * 0.85 + rand() * 0.25 * Math.exp(-dt * 14)) * Math.exp(-dt * 3.4);
  }, 0.58, 0);
}

function walletFlap(t0) {
  mixTone(t0, 0.16, (dt, u) => {
    const thump = Math.sin(2 * Math.PI * (240 - 120 * u) * dt) * Math.exp(-dt * 25);
    return (thump * 0.6 + rand() * 0.4 * Math.exp(-dt * 35)) * Math.sin(u * Math.PI);
  }, 0.32, 0.15);
}

function cricketChirp(t0) {
  for (let c = 0; c < 3; c++) {
    mixTone(t0 + c * 0.11, 0.075, (dt, u) => {
      const mod = 0.5 + 0.5 * Math.sin(2 * Math.PI * 55 * dt);
      return Math.sin(2 * Math.PI * 4350 * dt) * mod * Math.sin(u * Math.PI);
    }, 0.16, -0.35 + c * 0.3);
  }
}

function tumbleweedWind(t0, dur = 1.2) {
  let lp = 0;
  mixTone(t0, dur, (dt, u) => {
    lp = lp * 0.92 + rand() * 0.08;
    const whist = Math.sin(2 * Math.PI * (520 + 180 * Math.sin(u * Math.PI)) * dt) * 0.18;
    return (lp * 1.4 + whist) * Math.sin(u * Math.PI);
  }, 0.14, 0.25);
}

function popBlip(t0, freq = 520, pan = 0) {
  mixTone(t0, 0.11, (dt, u) => Math.sin(2 * Math.PI * (freq * (1 - 0.35 * u)) * dt) * Math.exp(-dt * 28), 0.26, pan);
}

function phoneRing(t0) {
  for (let r = 0; r < 2; r++) {
    mixTone(t0 + r * 0.42, 0.34, (dt, u) => {
      const mod = Math.sin(2 * Math.PI * 22 * dt) > 0 ? 1 : 0.25;
      return (Math.sin(2 * Math.PI * 1380 * dt) * 0.6 + Math.sin(2 * Math.PI * 1820 * dt) * 0.4) * mod * Math.sin(u * Math.PI);
    }, 0.20, 0.2);
  }
}

function superheroWhoosh(t0) {
  let lp = 0;
  mixTone(t0, 0.52, (dt, u) => {
    lp = lp * 0.85 + rand() * 0.15;
    const f = 220 + 780 * Math.sin(u * Math.PI);
    return (lp * 0.9 + Math.sin(2 * Math.PI * f * dt) * 0.45) * Math.sin(u * Math.PI);
  }, 0.36, -0.2);
  // Heroic bright major triad brass ping!
  [523.25, 659.25, 783.99, 1046.5].forEach((f, k) => {
    mixTone(t0 + 0.18 + k * 0.035, 0.48, (dt) => Math.sin(2 * Math.PI * f * dt) * Math.exp(-dt * 5.2), 0.12, (k - 1.5) * 0.25);
  });
}

function cashRegister(t0) {
  // Mechanical drawer slide + iconic metallic CHA-CHING bell!
  mixTone(t0, 0.12, (dt, u) => rand() * Math.exp(-dt * 22) * (1 - u), 0.22, -0.1);
  [2150, 3240, 4420].forEach((f, idx) => {
    mixTone(t0 + 0.08, 0.72, (dt) => Math.sin(2 * Math.PI * f * dt) * Math.exp(-dt * (4.2 + idx * 1.4)), 0.18 - idx * 0.04, 0.25);
  });
}

function inventionDing(t0) {
  [1318.5, 2637.0, 3955.5].forEach((f, i) => {
    mixTone(t0, 0.85, (dt) => Math.sin(2 * Math.PI * f * dt) * Math.exp(-dt * (3.5 + i * 2.0)), 0.22 / (i + 1), 0);
  });
}

function magicSparkle(t0) {
  const notes = [880, 1046.5, 1318.5, 1567.98, 2093.0, 2637.0];
  notes.forEach((f, i) => {
    mixTone(t0 + i * 0.055, 0.32, (dt) => Math.sin(2 * Math.PI * f * dt) * Math.exp(-dt * 9.0), 0.13, -0.45 + i * 0.18);
  });
}

function paperScribble(t0) {
  for (let s = 0; s < 5; s++) {
    mixTone(t0 + s * 0.11, 0.08, (dt, u) => {
      const f = 1600 + 700 * Math.sin(u * Math.PI * 3);
      return (rand() * 0.65 + Math.sin(2 * Math.PI * f * dt) * 0.25) * Math.sin(u * Math.PI);
    }, 0.18, -0.25 + s * 0.12);
  }
}

function cardSwipe(t0) {
  let lp = 0;
  mixTone(t0, 0.22, (dt, u) => {
    lp = lp * 0.78 + rand() * 0.22;
    const tone = Math.sin(2 * Math.PI * (650 + 1400 * u) * dt) * 0.3;
    return (lp + tone) * Math.sin(u * Math.PI);
  }, 0.28, 0.3);
}

function notifDing(t0) {
  mixTone(t0, 0.22, (dt) => Math.sin(2 * Math.PI * 1046.5 * dt) * Math.exp(-dt * 12), 0.24, 0.1);
  mixTone(t0 + 0.11, 0.45, (dt) => Math.sin(2 * Math.PI * 1567.98 * dt) * Math.exp(-dt * 6.5), 0.24, -0.1);
}

function sadTrombone(t0) {
  const steps = [349.23, 329.63, 311.13, 293.66];
  steps.forEach((f, k) => {
    const dur = k === 3 ? 0.55 : 0.20;
    mixTone(t0 + k * 0.22, dur, (dt, u) => {
      const vibr = k === 3 ? (1 + 0.015 * Math.sin(2 * Math.PI * 7 * dt) - 0.04 * u) : 1;
      const fr = f * vibr;
      return (Math.sin(2 * Math.PI * fr * dt) * 0.65 + Math.sin(2 * Math.PI * fr * 2 * dt) * 0.35) * Math.sin(u * Math.PI);
    }, 0.18, 0);
  });
}

function recordScratch(t0) {
  mixTone(t0, 0.36, (dt, u) => {
    const f = 1200 * Math.pow(0.18, u) + 380 * Math.sin(u * 26);
    return (Math.sin(2 * Math.PI * f * dt) * 0.7 + rand() * 0.35) * (1 - u * 0.6);
  }, 0.44, 0);
}

function stampThud(t0) {
  mixTone(t0, 0.24, (dt, u) => {
    const f = 155 * Math.exp(-dt * 16) + 46;
    return (Math.sin(2 * Math.PI * f * dt) * 0.8 + rand() * 0.35 * Math.exp(-dt * 28)) * Math.exp(-dt * 9.5);
  }, 0.52, 0);
}

function suspenseSting(t0) {
  [233.08, 246.94, 349.23, 466.16].forEach((f, i) => {
    mixTone(t0, 1.15, (dt, u) => Math.sin(2 * Math.PI * f * dt) * Math.exp(-dt * 2.2) * Math.min(1, dt * 18), 0.11, (i - 1.5) * 0.3);
  });
}

function typewriterBurst(t0, count = 16) {
  for (let k = 0; k < count; k++) {
    const tk = t0 + k * 0.115 + (k % 3) * 0.02;
    mixTone(tk, 0.032, (dt, u) => (rand() * 0.75 + Math.sin(2 * Math.PI * 2400 * dt) * 0.25) * Math.exp(-dt * 95), 0.24, -0.3 + (k % 5) * 0.15);
  }
  // Vintage typewriter carriage return bell!
  mixTone(t0 + count * 0.125, 0.55, (dt) => Math.sin(2 * Math.PI * 3320 * dt) * Math.exp(-dt * 6.0), 0.20, 0.35);
}

function trainChug(t0, dur = 2.6) {
  const n = Math.floor(dur / 0.16);
  for (let k = 0; k < n; k++) {
    const tk = t0 + k * 0.16;
    const accent = k % 4 === 0 ? 1.35 : 0.78;
    mixTone(tk, 0.085, (dt, u) => rand() * Math.sin(u * Math.PI) * accent, 0.16, -0.2 + (k % 2) * 0.4);
  }
  // Distant commuter horn chord
  [311.13, 392.0].forEach((f) => {
    mixTone(t0 + 0.35, 0.75, (dt, u) => Math.sin(2 * Math.PI * f * dt) * Math.sin(u * Math.PI), 0.08, -0.3);
  });
}

function whoosh(t0, pan = 0) {
  let lp = 0;
  mixTone(t0, 0.32, (dt, u) => {
    lp = lp * 0.82 + rand() * 0.18;
    return (lp * 0.9 + Math.sin(2 * Math.PI * (300 + 620 * u) * dt) * 0.25) * Math.sin(u * Math.PI);
  }, 0.28, pan);
}

function tapPayBeep(t0) {
  // Iconic clean NFC contactless payment double-chime!
  mixTone(t0, 0.14, (dt) => Math.sin(2 * Math.PI * 1396.91 * dt) * Math.exp(-dt * 15), 0.28, 0);
  mixTone(t0 + 0.10, 0.32, (dt) => Math.sin(2 * Math.PI * 2093.0 * dt) * Math.exp(-dt * 9), 0.30, 0.12);
}

function upbeatSting(t0) {
  const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  chord.forEach((f, i) => {
    mixTone(t0 + i * 0.045, 1.35, (dt) => {
      const e = Math.exp(-dt * 2.4) * Math.min(1, dt * 60);
      return (Math.sin(2 * Math.PI * f * dt) * 0.75 + Math.sin(2 * Math.PI * f * 2 * dt) * 0.25) * e;
    }, 0.13, -0.4 + i * 0.2);
  });
}

// --- Fire EVERY synced SFX right on its narration beat! ---
// Scene 1: Wallet disaster
stampThud(B.waiter_bill.t0 + 0.25);          // Giant bill drops on table!
walletFlap(B.reach_wallet.t0 + 0.45);        // Reaching & opening empty wallet!
dramaticBoom(B.nothing.t0 - 0.02);           // "NOTHING!" dramatic boom!
popBlip(B.no_cash.t0, 520, -0.35);
popBlip(B.no_cards.t0, 440, 0.0);
popBlip(B.no_coupon.t0, 360, 0.35);
cricketChirp(B.lint_dreams.t0 + 0.10);       // Cricket chirp!
tumbleweedWind(B.lint_dreams.t0 + 0.20, 1.25);

// Scene 2: Embarrassing moment
popBlip(B.forgot_clients.t0 + 0.55, 680, -0.2); // Sweat drop!
superheroWhoosh(B.wife_rescue.t0 + 0.15);    // Wife superhero entrance!
cashRegister(B.wife_rescue.t1 - 0.65);       // Cash register paying the bill!
phoneRing(B.phone_call.t0 + 0.25);           // Phone ringing!

// Scene 3: Big idea
inventionDing(B.started_thinking.t0 + 0.45); // Lightbulb ding!
magicSparkle(B.diners_club.t0 - 0.08);       // Diners Club reveal sparkle!
popBlip(B.was_cardboard.t0 + 0.15, 620, 0);  // Cardboard pop!
notifDing(B.trust_me_bro.t0 + 0.10);         // "Trust me, bro." wink chime!

// Scene 4: How it worked
popBlip(B.participating_rest.t0 + 0.3, 660, -0.4);
popBlip(B.participating_rest.t0 + 0.9, 784, 0.0);
popBlip(B.participating_rest.t0 + 1.5, 880, 0.4);
paperScribble(B.sign_meals.t0 + 0.05);       // Signing paper receipt!
cardSwipe(B.just_one_card.t0 + 0.12);        // Card swipe!
notifDing(B.monthly_bill_pop.t0 + 0.10);     // Monthly bill notification ding!
sadTrombone(B.ruin_mood.t0 + 0.15);          // Comical mood-ruiner!

// Scene 5: Plot twist
recordScratch(B.plot_twist.t0 - 0.04);       // Freeze frame record scratch!
stampThud(B.not_true.t0 + 0.15);             // Giant red stamp slam!
suspenseSting(B.not_true.t0 + 0.22);         // Suspense sting!
typewriterBurst(B.invented_pr.t0 + 0.10, 18);// Vintage typewriter clacking + bell!
trainChug(B.commuter_train.t0 + 0.15, 2.7);  // Commuter train chug & horn!

// Scene 6: Evolution & AnimationJsx Outro
whoosh(B.evo_cardboard.t0, -0.3);            // Cardboard ->
whoosh(B.evo_plastic.t0, 0.0);               // Plastic ->
whoosh(B.evo_phone.t0, 0.3);                 // Contactless / Phone!
tapPayBeep(B.evo_phone.t0 + 0.45);           // Tap payment beep!
tapPayBeep(B.next_tap.t0 + 0.40);            // Tap card echo!
magicSparkle(B.subscribe_jsx.t0 + 0.10);
upbeatSting(B.subscribe_jsx.t1 - 0.15);      // Upbeat AnimationJsx finale sting!

// =========================================================================
// 3. MIX VO CENTER + STEREO MUSIC/SFX & MASTER TO -16 LUFS STEREO AAC!
// =========================================================================
for (let i = 0; i < totalN; i++) {
  const v = vo[i] * 1.15;
  outL[i] = Math.tanh((outL[i] * 0.72 + v) * 0.95);
  outR[i] = Math.tanh((outR[i] * 0.72 + v) * 0.95);
}

const rawPath = path.join(BASE, "audio/mixed-raw.wav");
const hdr = Buffer.alloc(44);
const dataBytes = totalN * 4;
hdr.write("RIFF", 0);
hdr.writeUInt32LE(36 + dataBytes, 4);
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
hdr.writeUInt32LE(dataBytes, 40);

const pcm = Buffer.alloc(dataBytes);
for (let i = 0; i < totalN; i++) {
  pcm.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(outL[i] * 32767))), i * 4);
  pcm.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(outR[i] * 32767))), i * 4 + 2);
}
fs.writeFileSync(rawPath, Buffer.concat([hdr, pcm]));

const outM4a = path.join(BASE, "render/master-audio.m4a");
execSync(
  `${FF} -y -hide_banner -loglevel warning -i "${rawPath}" ` +
  `-af "loudnorm=I=-16:TP=-1.5:LRA=9" -c:a aac -b:a 192k -ar 44100 -ac 2 "${outM4a}"`,
  { stdio: "inherit" }
);
const sz = (fs.statSync(outM4a).size / 1024 / 1024).toFixed(2);
console.log(`Mastered stereo soundtrack -> ${outM4a} (${sz} MB, ${(totalN / SR).toFixed(2)}s)`);
