// Narration ↔ picture alignment audit.
//
// For every shot it prints the window of narration that plays over it and
// scores how much of the shot's own vocabulary is actually spoken in that
// window. A low score means the camera is showing something the voice is not
// talking about — the failure mode the brief calls out.
//
// Usage: node tools/align-report.mjs [--json]
import {readFileSync, writeFileSync} from 'node:fs';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const words = JSON.parse(readFileSync(resolve(ROOT, 'data/words.json'), 'utf8'));
const chapters = JSON.parse(readFileSync(resolve(ROOT, 'data/chapters.json'), 'utf8')).chapters;
const shots = JSON.parse(readFileSync(resolve(ROOT, 'data/shots.json'), 'utf8'));

function resolveAnchor(phrase) {
  const toks = phrase.toLowerCase().replace(/[^a-z0-9' ]/g, ' ').split(/\s+/).filter(Boolean);
  const n = t => t.toLowerCase().replace(/[^a-z0-9']/g, '');
  for (let i = 0; i <= words.length - toks.length; i++) {
    let ok = true;
    for (let j = 0; j < toks.length; j++) {
      if (n(words[i + j].w) !== n(toks[j])) { ok = false; break; }
    }
    if (ok) return {start: words[i].s, end: words[i + toks.length - 1].e};
  }
  return null;
}

const STOP = new Set(['the','a','an','of','and','with','its','this','that','into','from','for','on','in','to','is','are','as','by','at','it','we','you','your','but','so','then','than','up','out','over','under','across','around','one','two','three','they','them','their','there','here','when','while','which','not','no','very','more','most','about','inside','outside','each','every','both','all','any','some','how','why','what','it’s','it\'s']);

function norm(s) {
  return s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]/g, '');
}

function keywords(label) {
  return label.toLowerCase().split(/[^a-z0-9’-]+/)
    .filter(t => t.length > 2 && !STOP.has(t.replace(/[’]/g, "'")))
    .map(norm).filter(Boolean);
}

function spoken(start, end) {
  const out = [];
  for (const w of words) {
    if (w.s >= start - 0.05 && w.e <= end + 0.05) out.push(w);
    if (w.s > end) break;
  }
  return out;
}

const rows = [];
for (const ch of chapters) {
  const defs = (shots[ch.id] || []).slice().sort((a, b) => {
    const aa = resolveAnchor(a.anchor), bb = resolveAnchor(b.anchor);
    return (aa?.start ?? ch.t0) - (bb?.start ?? ch.t0);
  });
  const built = [];
  for (let i = 0; i < defs.length; i++) {
    const hit = resolveAnchor(defs[i].anchor);
    const start = hit ? Math.max(ch.t0, Math.min(ch.voEnd, hit.start)) : ch.t0;
    built.push({id: `${ch.id}-${i + 1}`, label: defs[i].label, start, end: i + 1 < defs.length ? (resolveAnchor(defs[i + 1].anchor)?.start ?? ch.voEnd) : ch.voEnd});
  }
  for (const s of built) {
    const w = spoken(s.start, s.end);
    const text = w.map(x => x.w).join(' ');
    const kws = keywords(s.label);
    const hits = kws.filter(k => w.some(x => norm(x.w).includes(k) || k.includes(norm(x.w))));
    const score = kws.length ? hits.length / kws.length : 0;
    rows.push({chapter: ch.id, id: s.id, start: s.start, end: s.end, label: s.label, score, hits: hits.join(','), words: text});
  }
}

const flagged = rows.filter(r => r.score < 0.34);
console.log(`shots=${rows.length} low-overlap=${flagged.length}\n`);
for (const r of rows) {
  const mark = r.score < 0.34 ? '!!' : r.score < 0.55 ? '~ ' : '  ';
  console.log(`${mark} ${r.chapter}/${r.id} ${r.start.toFixed(1)}-${r.end.toFixed(1)} (${(r.end - r.start).toFixed(1)}s) kw=${r.score.toFixed(2)} [${r.hits}]`);
  console.log(`     ${r.label}`);
  console.log(`     “${r.words.length > 150 ? r.words.slice(0, 150) + '…' : r.words}”`);
}
if (process.argv.includes('--json')) {
  writeFileSync(resolve(ROOT, 'output/align-report.json'), JSON.stringify({rows, flagged: flagged.length}, null, 2));
  console.log(`\nwrote output/align-report.json`);
}
