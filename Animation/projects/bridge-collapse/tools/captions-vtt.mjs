// Writes delivery/captions.vtt from render/speech.json + segments text.
// Usage: node tools/captions-vtt.mjs [dir] [outPath]
import {readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {loadNarration} from '../engine/narration.js';

const dir = process.argv[2] || '.';
const out = process.argv[3] || path.join(dir, 'delivery/captions.vtt');
const nar = loadNarration(dir);

const ts = (s) => {
  const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
  const sec = (s - h * 3600 - m * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${sec.toFixed(3).padStart(6, '0')}`;
};

// Same drop rule as engine/build.js: cues shorter than 0.30 s would flash
// (the burn-in fade is 0.26 s) — the spoken word still lives in the audio.
const cues = nar.captions.filter(c => (c.end - c.start) >= 0.30);
let v = 'WEBVTT\n\n';
cues.forEach((c, i) => {
  v += `${i + 1}\n${ts(c.start)} --> ${ts(c.end)}\n${c.text}\n\n`;
});
writeFileSync(out, v);
console.log(`wrote ${out}: ${cues.length} cues (${nar.captions.length} raw), ${nar.sentences.length} sentences, total ${nar.total}s`);
