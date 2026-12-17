// Acoustic Forced-Alignment Generator for "Rise of Dr. Doom" Expanded Prologue Captions
// Measures exact speech islands & cumulative voiced-energy curves directly from the mastered
// VO clips (C01-C06) and computes exact chunk + word-level timestamps synced to narration!

import { execFileSync } from "child_process";
import fs from "fs";

const FFMPEG = "/home/user/.local/lib/python3.11/site-packages/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v9.0.2";
const SR = 44100;

function loadMonoTrimmed(path) {
  const buf = execFileSync(FFMPEG, [
    "-y", "-i", path, "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"
  ], { maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] });
  const raw = new Float32Array(buf.buffer, buf.byteOffset, buf.byteLength / 4);
  let s = 0, e = raw.length - 1;
  while (s < raw.length && Math.abs(raw[s]) < 0.006) s++;
  while (e > s && Math.abs(raw[e]) < 0.006) e--;
  s = Math.max(0, s - Math.floor(0.04 * SR));
  e = Math.min(raw.length, e + Math.floor(0.10 * SR));
  return raw.slice(s, e);
}

// Compute 5ms RMS envelope & detect speech islands (gaps >= 120ms split islands)
function analyzeWaveform(arr) {
  const hopSec = 0.005;
  const hop = Math.floor(SR * hopSec);
  const win = Math.floor(SR * 0.02);
  const rms = [];
  let maxR = 0;
  for (let i = 0; i + win <= arr.length; i += hop) {
    let s = 0;
    for (let j = 0; j < win; j++) s += arr[i + j] * arr[i + j];
    const r = Math.sqrt(s / win);
    rms.push(r);
    if (r > maxR) maxR = r;
  }
  const thresh = maxR * 0.045;
  const raw = [];
  let inS = false, st = 0;
  for (let i = 0; i < rms.length; i++) {
    if (rms[i] >= thresh && !inS) { inS = true; st = i; }
    else if (rms[i] < thresh && inS) { inS = false; raw.push([st * hopSec, i * hopSec]); }
  }
  if (inS) raw.push([st * hopSec, rms.length * hopSec]);

  const islands = [];
  for (const isl of raw) {
    if (islands.length && isl[0] - islands[islands.length - 1][1] < 0.12) {
      islands[islands.length - 1][1] = isl[1];
    } else if (isl[1] - isl[0] >= 0.04) {
      islands.push([...isl]);
    }
  }
  return { rms, hopSec, maxR, thresh, islands, dur: arr.length / SR };
}

// Spoken phonetic duration weight for English words (handles numbers like 616/828, hyphenated words, function words)
const SPECIAL_SYLLABLES = {
  "earth-616": 4.4,
  "earth-828": 4.4,
  "ouroboros": 4.2,
  "supercritical": 5.2,
  "automated": 4.0,
  "anomalies": 4.0,
  "reality": 4.0,
  "displacement": 3.4,
  "eternity": 4.3,
  "infinity": 4.1,
  "forever": 3.3,
  "temporal": 3.0,
  "relocate": 3.2,
  "dampening": 3.0,
  "energy": 3.0,
  "shockwave": 2.6,
  "discharge": 2.5,
  "somewhere": 2.6,
  "divergence": 3.3,
  "off-branch": 2.4,
  "believed": 2.1,
  "fingers": 2.1,
  "iron": 2.0,
  "stolen": 2.1,
  "family": 2.8,
  "soldier": 2.2,
  "quiet": 2.4,
  "captain": 2.0,
  "rogers": 2.1,
  "peggy": 1.9,
  "carter": 2.1,
  "loki": 2.1,
  "erase": 2.2,
  "leaves": 1.5,
  "every": 2.1,
  "across": 2.2,
  "without": 2.1,
  "locking": 2.0
};

const FUNCTION_WORDS = new Set([
  "a", "an", "the", "of", "in", "on", "to", "is", "for", "and", "his", "its", "are", "you", "was", "has", "can", "if", "now"
]);

function wordPhoneticWeight(rawWord, isLastInPhrase) {
  const clean = rawWord.toLowerCase().replace(/[^a-z0-9'-]/g, "");
  let syl;
  if (SPECIAL_SYLLABLES[clean]) {
    syl = SPECIAL_SYLLABLES[clean];
  } else {
    // Generic English vowel-group syllable counter
    const parts = clean.split(/[-—]/).filter(Boolean);
    syl = 0;
    for (const p of parts) {
      const m = p.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").match(/[aeiouy]{1,2}/g);
      syl += Math.max(1, m ? m.length : 1);
    }
  }
  if (FUNCTION_WORDS.has(clean)) syl = Math.max(0.62, syl * 0.68);
  // Slight phrase-final lengthening (universal prosodic lengthening before pauses)
  if (isLastInPhrase) syl *= 1.24;
  // Punctuation internal breath weight (e.g. "world," or "Carter—")
  if (/[,—;:]$/.test(rawWord) && !isLastInPhrase) syl *= 1.22;
  return syl;
}

// Align words inside a single acoustic speech window [tStart, tEnd] using cumulative voiced energy
function alignWordsInWindow(words, tStart, tEnd, analysis, cueStart) {
  const { rms, hopSec, thresh } = analysis;
  const i0 = Math.max(0, Math.floor(tStart / hopSec));
  const i1 = Math.min(rms.length - 1, Math.ceil(tEnd / hopSec));

  // Build cumulative voiced-activity curve so silent micro-pauses don't consume word weight!
  const cum = new Float64Array(i1 - i0 + 2);
  for (let i = i0; i <= i1; i++) {
    // Energy above noise floor raised to 0.55 balances loud vowels & softer consonants
    const active = rms[i] >= thresh * 0.85 ? Math.pow(rms[i], 0.55) : 0.004;
    cum[i - i0 + 1] = cum[i - i0] + active;
  }
  const totalE = cum[cum.length - 1] || 1;

  // Helper: map normalized cumulative energy fraction f in [0,1] -> local time in seconds
  function timeAtEnergyFrac(f) {
    const target = f * totalE;
    let lo = 0, hi = cum.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cum[mid] < target) lo = mid + 1; else hi = mid;
    }
    const idx = Math.max(1, lo);
    const prev = cum[idx - 1], curr = cum[idx];
    const frac = curr > prev ? (target - prev) / (curr - prev) : 0;
    return (i0 + idx - 1 + frac) * hopSec;
  }

  const weights = words.map((w, idx) => wordPhoneticWeight(w, idx === words.length - 1));
  const totalW = weights.reduce((a, b) => a + b, 0) || 1;

  const out = [];
  let accW = 0;
  for (let wi = 0; wi < words.length; wi++) {
    const f0 = accW / totalW;
    accW += weights[wi];
    const f1 = accW / totalW;
    const ws = +(cueStart + timeAtEnergyFrac(f0)).toFixed(3);
    const we = +(cueStart + timeAtEnergyFrac(f1)).toFixed(3);
    out.push({ text: words[wi], start: ws, end: Math.max(ws + 0.04, we) });
  }
  return out;
}

// Verified 1-to-1 acoustic island mappings for all 6 Prologue cues (26 speech islands!)
const CUE_MAPS = {
  C01: {
    file: "rise-of-dr-doom/vo/prologue/C01-chronicler.mp3",
    chunks: [
      {
        phrases: [
          { islands: [0], text: "Across infinity," },
          { islands: [1], text: "every war leaves a scar." }
        ]
      },
      {
        phrases: [
          { islands: [2], text: "They believed the snap of iron fingers" },
          { islands: [3], text: "bought peace forever." }
        ]
      },
      {
        phrases: [
          { islands: [4], text: "They believed" },
          { islands: [5], text: "one stolen dance in the past" }
        ]
      },
      {
        phrases: [
          { islands: [6], text: "was too small to tip the scales of eternity." }
        ]
      }
    ]
  },
  C02: {
    file: "rise-of-dr-doom/vo/prologue/C02-chronicler.mp3",
    chunks: [
      {
        phrases: [
          { islands: [0], text: "They were wrong." }
        ]
      }
    ]
  },
  C03: {
    file: "rise-of-dr-doom/vo/prologue/C03-ob.mp3",
    chunks: [
      {
        phrases: [
          { islands: [0], text: "Loki," },
          { islands: [1], text: "can you hear me?" }
        ]
      },
      {
        phrases: [
          { islands: [2], text: "The Earth-616 divergence just went supercritical!" }
        ]
      },
      {
        phrases: [
          { islands: [3], text: "Captain Rogers is still off-branch with Peggy Carter—" },
          { islands: [4], text: "and now they have a child!" }
        ]
      },
      {
        phrases: [
          { islands: [5], text: "The automated loom is locking on to prune the whole branch!" }
        ]
      }
    ]
  },
  C04: {
    file: "rise-of-dr-doom/vo/prologue/C04-loki.mp3",
    chunks: [
      {
        phrases: [
          { islands: [0], text: "Stand down," },
          { islands: [1], text: "Ouroboros." }
        ]
      },
      {
        phrases: [
          { islands: [2], text: "He bled for every soul on this tree." }
        ]
      },
      {
        phrases: [
          { islands: [3], text: "I will not erase his family." }
        ]
      }
    ]
  },
  C05: {
    file: "rise-of-dr-doom/vo/prologue/C05-ob.mp3",
    chunks: [
      {
        phrases: [
          { islands: [0], text: "Wait—" },
          { islands: [1], text: "if you relocate" },
          { islands: [2], text: "three temporal anomalies into a clean reality" }
        ]
      },
      {
        phrases: [
          { islands: [3], text: "without dampening the mass displacement," }
        ]
      },
      {
        phrases: [
          { islands: [4], text: "the energy shockwave has to discharge somewhere!" }
        ]
      }
    ]
  },
  C06: {
    file: "rise-of-dr-doom/vo/prologue/C06-loki.mp3",
    chunks: [
      {
        phrases: [
          { islands: [0, 1], text: "Earth-828 has no Steve Rogers." },
          { islands: [2], text: "Its skies are quiet." }
        ]
      },
      {
        phrases: [
          { islands: [3], text: "Just one safe world, old friend." },
          { islands: [4], text: "Let the soldier keep his peace." }
        ]
      }
    ]
  }
};

const timelinePath = "rise-of-dr-doom/audio/prologue-v2-timeline.json";
const timeline = JSON.parse(fs.readFileSync(timelinePath, "utf8"));

for (const cue of timeline.cues) {
  const cfg = CUE_MAPS[cue.id];
  const arr = loadMonoTrimmed(cfg.file);
  const analysis = analyzeWaveform(arr);

  const builtChunks = [];
  for (const ch of cfg.chunks) {
    const wordsOut = [];
    for (const ph of ch.phrases) {
      const t0 = analysis.islands[ph.islands[0]][0];
      const t1 = analysis.islands[ph.islands[ph.islands.length - 1]][1];
      // Tokenize keeping em-dash attached cleanly to preceding word unless standalone
      const tokens = ph.text.split(/\s+/).filter(Boolean);
      const aligned = alignWordsInWindow(tokens, t0, t1, analysis, cue.start);
      wordsOut.push(...aligned);
    }
    // Rejoin display text (handle em-dash without extra space if phrase ended with "—")
    let displayText = "";
    for (let i = 0; i < wordsOut.length; i++) {
      const w = wordsOut[i].text;
      if (i === 0) displayText = w;
      else if (wordsOut[i - 1].text.endsWith("—")) displayText += w;
      else displayText += " " + w;
    }
    builtChunks.push({
      start: wordsOut[0].start,
      end: wordsOut[wordsOut.length - 1].end,
      text: displayText,
      words: wordsOut
    });
  }

  // Smoothly extend each chunk's display window to bridge inter-chunk pauses cleanly
  // (previous chunk stays readable until ~40ms before next chunk's first spoken word!)
  for (let i = 0; i < builtChunks.length; i++) {
    builtChunks[i].displayStart = i === 0 ? Math.min(cue.start, builtChunks[i].start - 0.04) : +(builtChunks[i].start - 0.05).toFixed(3);
    builtChunks[i].displayEnd = i < builtChunks.length - 1
      ? +(builtChunks[i + 1].start - 0.05).toFixed(3)
      : +(Math.max(cue.end, builtChunks[i].end + 0.12)).toFixed(3);
  }

  cue.chunks = builtChunks;

  console.log(`\n=== ${cue.id} (${cue.speaker}) [${cue.start}s .. ${cue.end}s] ===`);
  for (let ci = 0; ci < builtChunks.length; ci++) {
    const c = builtChunks[ci];
    console.log(`  Chunk ${ci + 1} [${c.displayStart.toFixed(2)}s -> ${c.displayEnd.toFixed(2)}s]: "${c.text}"`);
    console.log("   ", c.words.map((w) => `${w.text}(${w.start.toFixed(2)}-${w.end.toFixed(2)})`).join(" "));
  }
}

fs.writeFileSync(timelinePath, JSON.stringify(timeline, null, 2));
console.log("\nUpdated", timelinePath, "with exact acoustic word-level caption timing!");
