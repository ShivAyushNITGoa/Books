/**
 * Timeline planner: prints the film's structure in FILM time (narration + the
 * deliberate offsets), and the gap/overlap report for the shot list.
 * This is the file the director is authored against; run it after every edit.
 */
import fs from "fs";

const words = JSON.parse(fs.readFileSync("audio/words.json", "utf8"));
const VO_END = words[words.length - 1].e;

// offsets must mirror src/film/voices.ts
const OFFSETS = JSON.parse(fs.readFileSync("tools/offsets.json", "utf8"));
const RUNTIME = VO_END + OFFSETS.reduce((a, o) => a + o.add, 0);
const ft = (vo) => vo + OFFSETS.filter((o) => vo > o.at + 1e-9).reduce((a, o) => a + o.add, 0);

const chapters = JSON.parse(fs.readFileSync("src/film/beats.json", "utf8")).chapters;
console.log(`VO ends ${VO_END.toFixed(2)}s | added ${(RUNTIME - VO_END).toFixed(1)}s | runtime ${RUNTIME.toFixed(1)}s = ${Math.floor(RUNTIME / 60)}m${(RUNTIME % 60).toFixed(0).padStart(2, "0")}s`);
console.log("\nchapters (film time):");
chapters.forEach((c, i) => {
  const t0 = ft(c.t0);
  const t1 = i + 1 < chapters.length ? ft(chapters[i + 1].t0) : RUNTIME;
  console.log(`  ${String(i + 1).padStart(2)} ${t0.toFixed(1).padStart(7)} → ${t1.toFixed(1).padStart(7)}  ${(t1 - t0).toFixed(0).padStart(4)}s  ${c.title}`);
});
