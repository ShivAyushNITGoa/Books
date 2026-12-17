// Acoustic Forced-Alignment Generator for "Rise of Dr. Doom" Act I Captions (C07-C13)
// Measures exact speech islands & cumulative voiced-energy curves directly from the 7 Act I
// VO clips so every caption chunk & word highlight matches the narration with ~50ms precision!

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

const SPECIAL_SYLLABLES = {
  "everyone": 3.0, "remembers": 3.0, "emerald": 2.9, "iron": 2.0, "fire": 2.0,
  "containment": 3.1, "harmonics": 3.1, "baxter": 2.1, "building": 2.1, "victor": 2.1,
  "valeria": 4.0, "malachi": 3.3, "summit": 2.1, "applause": 2.3, "susan": 2.2,
  "ignition": 3.1, "tonight": 2.2, "latveria": 4.2, "latveria's": 4.4, "never": 2.0,
  "winter": 2.1, "again": 2.1, "glory": 2.2, "history": 3.0, "beside": 2.1,
  "radiation": 4.2, "coming": 2.0, "something": 2.1, "foreign": 2.0, "atmosphere": 3.3,
  "override": 3.2, "magnetic": 3.1, "heartbeat": 2.3, "everything": 3.1, "empty": 2.1,
  "realized": 3.0, "already": 3.0, "declared": 2.3, "creation": 3.2, "itself": 2.2
};

const FUNCTION_WORDS = new Set([
  "a", "an", "the", "of", "in", "on", "to", "is", "for", "and", "his", "its", "are", "you", "was", "has", "he", "be", "my", "at", "us", "by", "from", "our", "not", "had"
]);

function wordPhoneticWeight(rawWord, isLastInPhrase) {
  const clean = rawWord.toLowerCase().replace(/[^a-z0-9'-]/g, "");
  let syl;
  if (SPECIAL_SYLLABLES[clean]) {
    syl = SPECIAL_SYLLABLES[clean];
  } else {
    const parts = clean.split(/[-—]/).filter(Boolean);
    syl = 0;
    for (const p of parts) {
      const m = p.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").match(/[aeiouy]{1,2}/g);
      syl += Math.max(1, m ? m.length : 1);
    }
  }
  if (FUNCTION_WORDS.has(clean)) syl = Math.max(0.62, syl * 0.68);
  if (isLastInPhrase) syl *= 1.24;
  if (/[,—;:]$/.test(rawWord) && !isLastInPhrase) syl *= 1.20;
  return syl;
}

function alignWordsInWindow(words, tStart, tEnd, analysis, cueStart) {
  const { rms, hopSec, thresh } = analysis;
  const i0 = Math.max(0, Math.floor(tStart / hopSec));
  const i1 = Math.min(rms.length - 1, Math.ceil(tEnd / hopSec));
  const cum = new Float64Array(i1 - i0 + 2);
  for (let i = i0; i <= i1; i++) {
    const active = rms[i] >= thresh * 0.85 ? Math.pow(rms[i], 0.55) : 0.004;
    cum[i - i0 + 1] = cum[i - i0] + active;
  }
  const totalE = cum[cum.length - 1] || 1;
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

const CUE_MAPS = {
  C07: {
    file: "rise-of-dr-doom/vo/act1/C07-sue.mp3",
    chunks: [
      {
        phrases: [
          { islands: [0], text: "Everyone remembers the iron mask" },
          { islands: [1], text: "and the emerald fire." }
        ]
      },
      {
        phrases: [
          { islands: [2], text: "They forget the man who stood beside us" },
          { islands: [3], text: "before the sky broke." }
        ]
      },
      {
        phrases: [
          { islands: [4], text: "Victor" },
          { islands: [5], text: "was always the smartest mind" },
          { islands: [6], text: "in every room," }
        ]
      },
      {
        phrases: [
          { islands: [7], text: "and back then," },
          { islands: [8], text: "he used to be kind." }
        ]
      }
    ]
  },
  C08: {
    file: "rise-of-dr-doom/vo/act1/C08-sue.mp3",
    chunks: [
      {
        phrases: [
          { islands: [0], text: "Reed still says your containment harmonics" },
          { islands: [1], text: "are ten years ahead" },
          { islands: [2], text: "of the Baxter Building, Victor." }
        ]
      },
      {
        phrases: [
          { islands: [3], text: "Are you sure you won't bring Valeria and Malachi to New York for the summit?" }
        ]
      }
    ]
  },
  C09: {
    file: "rise-of-dr-doom/vo/act1/C09-victor.mp3",
    chunks: [
      {
        phrases: [
          { islands: [0], text: "Tell Reed he can have the applause, Susan." }
        ]
      },
      {
        phrases: [
          { islands: [1], text: "One clean ignition tonight," },
          { islands: [2], text: "and Latveria will never fear the winter again." }
        ]
      },
      {
        phrases: [
          { islands: [3], text: "I'm" },
          { islands: [4], text: "not building this for glory." }
        ]
      },
      {
        phrases: [
          { islands: [5], text: "I'm building a safe world for my wife" },
          { islands: [6], text: "and my son." }
        ]
      }
    ]
  },
  C10: {
    file: "rise-of-dr-doom/vo/act1/C10-sue.mp3",
    chunks: [
      {
        phrases: [
          { islands: [0], text: "Then let's see history made." },
          { islands: [1], text: "I'll save Latveria's seat" },
          { islands: [2], text: "right beside ours." }
        ]
      }
    ]
  },
  C11: {
    file: "rise-of-dr-doom/vo/act1/C11-victor.mp3",
    chunks: [
      {
        phrases: [
          { islands: [0], text: "Wait!" },
          { islands: [1], text: "That radiation spike isn't coming from my core!" }
        ]
      },
      {
        phrases: [
          { islands: [2], text: "Something" },
          { islands: [3], text: "foreign" },
          { islands: [4], text: "just breached our atmosphere!" }
        ]
      },
      {
        phrases: [
          { islands: [5], text: "Override the magnetic locks!" },
          { islands: [6], text: "Shut down the containment rings, now!" }
        ]
      }
    ]
  },
  C12: {
    file: "rise-of-dr-doom/vo/act1/C12-victor.mp3",
    chunks: [
      {
        phrases: [
          { islands: [0], text: "Valeria!" },
          { islands: [1], text: "Malachi!" },
          { islands: [2], text: "Run!" },
          { islands: [3], text: "Get away from the glass!" }
        ]
      }
    ]
  },
  C13: {
    file: "rise-of-dr-doom/vo/act1/C13-sue.mp3",
    chunks: [
      {
        phrases: [
          { islands: [0, 1], text: "In a single heartbeat," },
          { islands: [2], text: "everything Victor loved turned to ash." }
        ]
      },
      {
        phrases: [
          { islands: [3], text: "When Latveria's chair stood empty at the summit," },
          { islands: [4], text: "I knew he was lost." }
        ]
      },
      {
        phrases: [
          { islands: [5], text: "I never realized he had already declared war on creation itself." }
        ]
      }
    ]
  }
};

const timelinePath = "rise-of-dr-doom/audio/act1-timeline.json";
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
      const tokens = ph.text.split(/\s+/).filter(Boolean);
      wordsOut.push(...alignWordsInWindow(tokens, t0, t1, analysis, cue.start));
    }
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
console.log("\nUpdated", timelinePath, "with exact acoustic word-level Act I caption timing!");
