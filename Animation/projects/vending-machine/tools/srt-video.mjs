// delivery/captions.srt is on the narration (voice) clock. The film is delivered at SPEED (1.1x), so this
// writes delivery/captions-video.srt on the VIDEO clock — the one to upload next to the rendered MP4.
// node projects/vending-machine/tools/srt-video.mjs
import {readFileSync, writeFileSync} from 'node:fs';
import {SPEED} from '../speed.js';
const P = new URL('..', import.meta.url), n = JSON.parse(readFileSync(new URL('narration.json', P), 'utf8'));
const ts = s => { const ms = Math.round(s * 1000), h = Math.floor(ms / 3.6e6), m = Math.floor(ms / 6e4) % 60, x = Math.floor(ms / 1000) % 60; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`; };
const out = n.captions.map((c, i) => `${i + 1}\n${ts(c.start / SPEED)} --> ${ts(c.end / SPEED)}\n${c.text}`).join('\n\n') + '\n';
writeFileSync(new URL('delivery/captions-video.srt', P), out);
console.log(`captions-video.srt: ${n.captions.length} cues, last ends ${(n.captions.at(-1).end / SPEED).toFixed(2)} s (video clock, ${SPEED}x)`);
