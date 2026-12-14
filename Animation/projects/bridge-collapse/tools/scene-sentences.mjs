// Prints the narration sentences each scene is scheduled against, so a scene's
// drawing can be checked for logical agreement with what is being said.
// Usage: node tools/scene-sentences.mjs [sceneKey...]
import {BEATS} from '../engine/build.js';
import {loadNarration} from '../engine/narration.js';

const nar = loadNarration('.');
const want = process.argv.slice(2);
const byScene = {};
for (const [si, key] of BEATS) {
  (byScene[key] ??= []).push(si);
}
for (const [key, idxs] of Object.entries(byScene)) {
  if (want.length && !want.includes(key)) continue;
  console.log(`\n=== ${key}  (${idxs.length} beats: ${idxs.join(',')})`);
  for (const si of idxs) {
    const s = nar.sentences[Math.min(si, nar.sentences.length - 1)];
    console.log(`  [${si}] ${s.text}`);
  }
}
