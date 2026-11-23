import {readFile,writeFile} from 'node:fs/promises';
import {compileShots} from './storyboard.js';
const manifest=JSON.parse(await readFile(new URL('./audio-timing.json',import.meta.url),'utf8'));
const shots=compileShots(manifest);
const stamp=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}.${String(Math.floor(t*10)%10)}`;
const rows=shots.map((s,i)=>`| ${i+1} | ${stamp(s.start)}–${stamp(s.endTime)} | ${s.title} | ${s.place} | ${s.note} | ${s.overlay||'—'} |`).join('\n');
const text=`# Direction and storyboard — कम बोलने की ताकत

## Transcript analysis

The hook contrasts unfiltered self-justification with a listener whose contribution lands. The explanation points to listening, understanding, clarity and relevance—not an automatic rule that quiet people are always right or respected. The office disagreement illustrates a concrete conversational pivot; the relationship example shows the exhaustion of responding to every accusation. The three takeaways are active listening, checking relevance before speaking, and boundaries. The script explicitly rejects an instruction to stop expressing opinions. The closing question returns to the noisy-versus-attentive contrast. Treat it as practical reflection, not a guaranteed psychological outcome or a diagnosis.

## Cast and staging

- **A:** charcoal-accent stick figure with short black hair, an expressive quick speaker. He is not a villain; he is learning to pause and set limits.
- **B:** olive-accent stick figure, short dark hair and stubble; listens and later contributes the solution.
- **C:** terracotta-accent stick figure, a coworker who gives the office a visible reaction and dialogue partner. Characters remain simplified stick figures throughout.
- The Hindi VO is narration. Character mouth movements are procedural acting, not word- or phoneme-synchronized dialogue. Bubble lines do not assert additional spoken text.

## Connected world

The office, meeting room and studio are separate work spaces linked by a corridor; the corridor's glazed exit opens into a courtyard outside the same building. The recurring gold band, the view through windows and the courtyard's glass facade keep them recognizable as one place. The atrium is another shared indoor space. The home scene is a distinct place for the relationship example; it is not falsely presented as an adjoining office room. Edits imply travel; no uninterrupted physical trip is claimed between locations.

## Camera and depth

Each row has a deliberate starting and ending camera pose (stored in \`storyboard.js\`), using perspective translation and yaw over independently drawn set and character planes. The camera can push, track and cut to another setup, producing parallax. These are flat illustrated layers, not a full 3D building or a camera that can orbit behind characters. Aim and crop are clamped so the important character remains visible. Captions are drawn inside the frame. The preview uses 720×1280 for responsiveness; no final video has been rendered.

## Audio and editorial timing

Voice selection: the user's chosen Hindi voice, voice-07. Nine separately generated source clips are pitch-preservingly sped to 1.15× and joined with 120 ms gaps. The master is ${manifest.duration.toFixed(3)} seconds. Clip boundaries are measured from the actual audio; the shot subdivisions within each clip are editorial estimates and have **not** been word-aligned or manually audited against every word. The user can scrub and request changes before a full render. The current preview is narration-only, with no music or effects mixed in yet. It ends on the listener, echoing the opening idea; this is not a verified seamless audio or frame loop.

## Complete shot list

| # | Approximate time | Shot | Location | Direction and action | On-screen words |
|---|---|---|---|---|---|
${rows}
`;
await writeFile(new URL('./DIRECTION.md',import.meta.url),text);
console.log(`Wrote DIRECTION.md with ${shots.length} shots.`);
