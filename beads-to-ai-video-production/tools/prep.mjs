/**
 * prep.mjs — builds the timeline assets for the documentary from the raw VO.
 *   node tools/prep.mjs <dir-with vo.wav + vo.words.json>
 *
 *  - SOURCE OF TRUTH is the single master `vo.wav` (885.29 s) + its forced-aligned `vo.words.json`
 *    (2605 words, last word ends 885.278 s). The older `vo-part-*.mp3` chunks sum to 1104.8 s and do
 *    NOT match the word timings — concatenating them drifted ~219 s against the captions. Do not use them.
 *  - VO is NEVER time-stretched (1.0x). Chapter-title sequences are inserted as silent gaps between
 *    sentences, an outro (credits / recap) is appended after the last word.
 *  - writes  src/assets/vo-full.mp3, src/film/words.json ([word,start,end] in FILM time), src/film/chapters.json
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(process.env.PREP_REQ || "/tmp/w/");
const FF = require("ffmpeg-static");
const dir = process.argv[2] || "/tmp/w/vo";
const root = process.cwd();

const raw = JSON.parse(fs.readFileSync(path.join(dir, "vo.words.json"), "utf8"));
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const W = raw.map((x) => ({ w: x.w, n: norm(x.w), s: x.s, e: x.e })).filter((x) => x.n);

/** chapters: anchor = first words of the sentence that opens the chapter; gap = silent title-sequence seconds */
const CHAPTERS = [
  { id: "C0", title: "Prologue", sub: "A computer in your hand", anchor: "imagine holding a computer", gap: 0 },
  { id: "C1", title: "The First Computers", sub: "Beads, boards and a bronze machine", anchor: "thousands of years ago imagine being a merchant", gap: 0 },
  { id: "C2", title: "When Calculations Became Mechanical", sub: "1614 – 1700s", anchor: "for centuries calculations remained mostly", gap: 14 },
  { id: "C3", title: "The Machine That Inspired the Computer", sub: "1801 – 1843", anchor: "in 1801 french inventor", gap: 14 },
  { id: "C4", title: "Computers Learn to Process Information", sub: "1890 – 1936", anchor: "by the late nineteenth century", gap: 12 },
  { id: "C5", title: "The Electronic Revolution", sub: "1941 – 1949", anchor: "during the 1930s and 1940s", gap: 14 },
  { id: "C6", title: "From Enormous Machines to Tiny Chips", sub: "1947 – 1971", anchor: "early electronic computers relied heavily", gap: 14 },
  { id: "C7", title: "The Computer Enters Our Homes", sub: "1975 – 1984", anchor: "in 1975 the altair", gap: 12 },
  { id: "C8", title: "Connecting the World", sub: "1969 – 1993", anchor: "for a long time computers were isolated", gap: 14 },
  { id: "C9", title: "The Age of Artificial Intelligence", sub: "1950 – 2022", anchor: "the idea of intelligent machines is older", gap: 14 },
  { id: "C10", title: "From Beads to AI", sub: "The journey in one breath", anchor: "so let's return to where we began", gap: 12 },
];
const OUTRO = 112; // seconds appended after the final word (recap flight + credits)

function find(phrase, from) {
  const p = phrase.split(/\s+/).map(norm).filter(Boolean);
  for (let i = from; i < W.length - p.length; i++) {
    let ok = true;
    for (let k = 0; k < p.length; k++) if (W[i + k].n !== p[k]) { ok = false; break; }
    if (ok) return i;
  }
  throw new Error("anchor not found: " + phrase);
}

let cur = 0;
for (const c of CHAPTERS) {
  cur = find(c.anchor, cur);
  c.i = cur;
  c.vo = W[cur].s; // VO time at which narration of the chapter starts
}
const voEnd = W[W.length - 1].e;
// offsets
let off = 0;
for (const c of CHAPTERS) {
  c.gapStart = c.vo + off; // film time when the title sequence begins
  off += c.gap;
  c.t0 = c.vo + off; // film time when narration of chapter starts
}
const voTotal = voEnd + 0.7;
const filmDur = Math.ceil(voTotal + off + OUTRO);
const shift = (tv) => {
  let o = 0;
  for (const c of CHAPTERS) if (tv >= c.vo - 1e-6 && c.gap) o += c.gap;
  return o;
};
const out = W.map((x) => [x.w, +(x.s + shift(x.s)).toFixed(3), +(x.e + shift(x.s)).toFixed(3)]);

// ---- build audio: segments of the original VO, silences between
// Single master file only — see header. (vo-part-*.mp3 chunks are a slower, non-aligned render.)
const master = path.join(dir, "vo.wav");
if (!fs.existsSync(master)) { console.error("missing master VO:", master); process.exit(1); }
const args = ["-i", master];
let fc = `[0:a]aresample=44100,aformat=sample_fmts=fltp:channel_layouts=mono[full0]`;
const gaps = CHAPTERS.filter((c) => c.gap);
fc += `;[full0]asplit=${gaps.length + 1}` + Array.from({ length: gaps.length + 1 }, (_, i) => `[full${i}]`).join("");
const cuts = [0, ...gaps.map((c) => Math.max(0, c.vo - 0.12)), 1e6];
const segs = [];
for (let i = 0; i < cuts.length - 1; i++) {
  fc += `;[full${i}]atrim=${cuts[i]}:${cuts[i + 1] > 9e5 ? voEnd + 1.5 : cuts[i + 1]},asetpts=PTS-STARTPTS[s${i}]`;
  segs.push(`[s${i}]`);
  if (i < gaps.length) {
    fc += `;anullsrc=r=44100:cl=mono,atrim=0:${gaps[i].gap},asetpts=PTS-STARTPTS[g${i}]`;
    segs.push(`[g${i}]`);
  }
}
fc += `;anullsrc=r=44100:cl=mono,atrim=0:${OUTRO + 3},asetpts=PTS-STARTPTS[outro]`;
segs.push("[outro]");
fc += `;${segs.join("")}concat=n=${segs.length}:v=0:a=1[o]`;
const dst = path.join(root, "src/assets/vo-full.mp3");
fs.mkdirSync(path.dirname(dst), { recursive: true });
const r = spawnSync(FF, ["-y", ...args, "-filter_complex", fc, "-map", "[o]", "-ac", "1", "-ar", "44100", "-c:a", "libmp3lame", "-b:a", "80k", dst], { stdio: ["ignore", "ignore", "pipe"], maxBuffer: 1 << 28 });
if (r.status !== 0) { console.error(r.stderr.toString().slice(-1500)); process.exit(1); }

// CUTS are decided at the gap-insertion point (0.12s before the chapter's first word) – keep the word shift consistent
fs.writeFileSync(path.join(root, "src/film/words.json"), JSON.stringify(out));
fs.writeFileSync(
  path.join(root, "src/film/chapters.json"),
  JSON.stringify({ duration: filmDur, voEnd: voEnd + off, outro: OUTRO, chapters: CHAPTERS.map(({ id, title, sub, gap, vo, gapStart, t0 }) => ({ id, title, sub, gap, vo, gapStart, t0 })) }, null, 1),
);
console.log("film duration", filmDur, "s =", Math.floor(filmDur / 60) + ":" + String(filmDur % 60).padStart(2, "0"), "| VO end", (voEnd + off).toFixed(1), "| gaps", off);
CHAPTERS.forEach((c) => console.log(c.id, c.title, "gapStart", c.gapStart.toFixed(1), "narr", c.t0.toFixed(1)));
