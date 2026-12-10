/**
 * Beat map: turns audio/words.json + audio/script.json into
 *   docs/BEATS.md          readable screenplay with sentence timings
 *   src/film/beats.json    machine copy used by the shot list + chapters
 */
import fs from "fs";

const words = JSON.parse(fs.readFileSync("audio/words.json", "utf8"));
const script = JSON.parse(fs.readFileSync("audio/script.json", "utf8"));

const rows = [];
let i = 0;
for (const line of script) {
  const n = line.split(/\s+/).filter(Boolean).length;
  rows.push({ i: rows.length, s: +words[i].s.toFixed(2), e: +words[i + n - 1].e.toFixed(2), text: line });
  i += n;
}
if (i !== words.length) console.warn(`alignment: ${i} words in script, ${words.length} timed`);

const pauses = [];
for (let k = 1; k < words.length; k++) {
  const g = words[k].s - words[k - 1].e;
  if (g > 0.45) pauses.push({ t: +((words[k - 1].e + words[k].s) / 2).toFixed(2), len: +g.toFixed(2), after: words[k - 1].w, before: words[k].w });
}

const chapters = [
  { n: 1, title: "The strange machine", at: "More than 2,000 years ago" },
  { n: 2, title: "The first computers", at: "Thousands of years ago" },
  { n: 3, title: "When calculations became mechanical", at: "For centuries, calculations" },
  { n: 4, title: "The machine that inspired the computer", at: "In 1801" },
  { n: 5, title: "Computers learn to process information", at: "By the late nineteenth century" },
  { n: 6, title: "The electronic revolution", at: "During the 1930s" },
  { n: 7, title: "From enormous machines to tiny chips", at: "Early electronic computers" },
  { n: 8, title: "The computer enters our homes", at: "In 1975" },
  { n: 9, title: "Connecting the world", at: "For a long time, computers" },
  { n: 10, title: "The age of artificial intelligence", at: "The idea of intelligent machines" },
  { n: 11, title: "From beads to AI", at: "So let's return" },
];

const findRow = (prefix) => rows.find((r) => r.text.startsWith(prefix));
const out = chapters.map((c) => {
  const r = findRow(c.at);
  if (!r) throw new Error("chapter text not found: " + c.at);
  return { ...c, t0: r.s };
});

const md = [];
md.push("# Beat map — narration timing authority\n");
md.push(`Generated from \`audio/words.json\` (${words.length} words) and \`audio/script.json\` (${rows.length} sentences).`);
md.push(`Narration ends at **${words[words.length - 1].e.toFixed(2)} s** (${(words[words.length - 1].e / 60).toFixed(2)} min).\n`);
md.push("## Chapters (snapped to sentence starts)\n");
md.push("| # | chapter | starts | gap before |");
md.push("|---|---|---|---|");
out.forEach((c, k) => {
  const pa = pauses.filter((p) => p.t < c.t0 + 0.6 && p.t > c.t0 - 3).sort((a, b) => Math.abs(a.t - c.t0) - Math.abs(b.t - c.t0))[0];
  md.push(`| ${c.n} | ${c.title} | ${c.t0.toFixed(2)} | ${pa ? pa.len.toFixed(2) + " s" : "—"} |`);
});
md.push("\n## Every sentence\n");
md.push("| start | dur | # | line |");
md.push("|---|---|---|---|");
rows.forEach((r) => md.push(`| ${r.s.toFixed(2)} | ${(r.e - r.s).toFixed(1)} | ${r.i} | ${r.text} |`));
md.push("\n## Natural pauses > 0.45 s (cut points for non-narrated beats)\n");
md.push("| at | length | after | before |");
md.push("|---|---|---|---|");
pauses.forEach((p) => md.push(`| ${p.t.toFixed(2)} | ${p.len.toFixed(2)} | ${p.after} | ${p.before} |`));

fs.mkdirSync("docs", { recursive: true });
fs.writeFileSync("docs/BEATS.md", md.join("\n") + "\n");
fs.writeFileSync("src/film/beats.json", JSON.stringify({ rows, pauses, chapters: out }, null, 0));
console.log(`chapters: ${out.length}, sentences: ${rows.length}, pauses: ${pauses.length}`);
console.log(out.map((c) => `${c.n} ${c.t0.toFixed(2)} ${c.title}`).join("\n"));
