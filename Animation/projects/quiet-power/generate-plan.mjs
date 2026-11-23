import {readFile,writeFile} from 'node:fs/promises';
import {compileCoverage} from './cinematography.js';
import {compileShots} from './storyboard.js';
import {actingPlan} from './acting3d.js';
const manifest=JSON.parse(await readFile(new URL('./audio-timing.json',import.meta.url),'utf8'));
const shots=compileCoverage(manifest);
const stamp=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}.${String(Math.floor(t*10)%10)}`;
const beatRows=compileShots(manifest).map((s,i)=>`| ${i+1} | ${stamp(s.start)}–${stamp(s.endTime)} | ${s.title} | ${actingPlan[i].join(' | ')} |`).join('\n');
const rows=shots.map((s,i)=>`| ${i+1} | ${stamp(s.start)}–${stamp(s.endTime)} | ${s.title} | ${s.place} | ${s.note} | ${s.overlay||'—'} |`).join('\n');
const text=`# Direction and storyboard — कम बोलने की ताकत

## Transcript analysis

The hook contrasts unfiltered self-justification with a listener whose contribution lands. The explanation points to listening, understanding, clarity and relevance—not an automatic rule that quiet people are always right or respected. The office disagreement illustrates a concrete conversational pivot; the relationship example shows the exhaustion of responding to every accusation. The three takeaways are active listening, checking relevance before speaking, and boundaries. The script explicitly rejects an instruction to stop expressing opinions. The closing question returns to the noisy-versus-attentive contrast. Treat it as practical reflection, not a guaranteed psychological outcome or a diagnosis.

## Cast and staging

- **A:** coral-shirt stick figure with side-swept hair, embroidered pocket, cuffs, animated brows and large eyes, an expressive quick speaker. He is not a villain; he is learning to pause and set limits.
- **B:** blue-shirt stick figure with short dark hair, tie, a pocket pen and subtle stubble; listens and later contributes the solution.
- **C:** yellow-shirt stick figure with a gold hair tie, earrings, bun and round glasses, a coworker who gives the office a visible reaction and dialogue partner. Characters remain simplified stick figures throughout.
- The Hindi VO is narration. Character mouth movements are procedural acting, not word- or phoneme-synchronized dialogue. Bubble lines do not assert additional spoken text.

## Connected world

The office, meeting room and studio are separate work spaces linked by a corridor; the corridor's glazed exit opens into a courtyard outside the same building. The recurring gold band, the view through windows and the courtyard's glass facade keep them recognizable as one place. The atrium is another shared indoor space. The home scene is a distinct place for the relationship example; it is not falsely presented as an adjoining office room. The office has a pinboard, books and mug; the meeting room has a clock, charts and shared papers; the studio has reference notes and storage; the corridor uses wayfinding; the atrium has plants and a runner; the courtyard has garden beds and a sky backdrop; the home has a rug, cushions and domestic details. Edits imply travel; no uninterrupted physical trip is claimed between locations.

## Camera and depth

The 26 editorial beats in \`storyboard.js\` each receive two moving perspective setups in \`cinematography.js\`, for 52 hard-cut setups. The camera translates in real 3D, including oblique and near-profile views. Characters are articulated 3D meshes, and rooms, furniture and props are modeled geometry rather than flat character planes. The reference-inspired treatment uses white faces, flat colors, ink-like outlines, oversized expressive eyes and small clothed bodies. Heads turn partly toward the camera to keep expressions readable without replacing the three-dimensional meshes with billboards. Only the current set is shown per shot to avoid foreground obstruction; this is an editorial preview, not a continuous free-roaming walkthrough. Captions are drawn inside the 720×1280 frame. Camera blocking is procedural and needs creative review; no final video has been rendered.

## Audio and editorial timing

Voice selection: the user's chosen Hindi voice, voice-07. Nine separately generated source clips are pitch-preservingly sped to 1.15× and joined with 120 ms gaps. The master is ${manifest.duration.toFixed(3)} seconds. Clip boundaries are measured from the actual audio; the shot subdivisions within each clip are editorial estimates and have **not** been word-aligned or manually audited against every word. The user can scrub and request changes before a full render. The preview includes visual speech cards, a plan graphic with animated sparks, cut flashes and hand-drawn-style action accents. Nineteen external CC0 sound effects by Kenney (varied swishes, plucks, questions, interface cues, glass taps, a short pizzicato and soft impacts) follow approximate editorial cues. See \`sfx/README.md\` and \`sfx/sources.json\` for sources, hashes and transcodes. SFX are on by default and may be muted; there is no music or polished sound mix. It ends on the listener, echoing the opening idea; this is not a verified seamless audio or frame loop.

## Performance and object-contact plan

Each of the 26 beats has an authored three-character action assignment in \`acting3d.js\`. Keyframes define gestures, gaze, head motion and emotional timing over beat progress; both angles sample the same progress rather than restarting the action. The profiles below are movement intentions, not word-aligned dialogue: explain/rapid use different hand rhythms; listen and surprised use reactions; propose and agree lead the meeting change; reply types on a held phone; pausePhone lowers it before looking up; reflect/decide consider alternatives; boundary lowers the phone, holds a palm out and then walks. A role may be off-screen or hidden in a close-up.

The seat supports each pelvis while thighs run above the chair seat and knees clear its front edge. Table legs are inset away from seated feet; the home side table is outside the conversation area. Posing remains procedural and shared across similar beats. \`audit-collisions.mjs\` samples the animated rig and phone against tagged furniture, the monitor and substantial set dressing, plus seat support and floor clearance; it does not prove continuous collision freedom or check every object. \`audit-acting.mjs\` checks that assigned poses change and persist across camera cuts.

| Beat | Approximate time | Story beat | A | B | C |
|---|---|---|---|---|---|
${beatRows}

## Coverage shot list

Direction descriptions below are editorial intentions, not claims of word-by-word synchronization or fully bespoke character animation; some beats share performance profiles. The central coworker is shown in the meeting master and hidden in close coverage to avoid distracting intersections.

| # | Approximate time | Shot | Location | Direction and action | On-screen words |
|---|---|---|---|---|---|
${rows}
`;
await writeFile(new URL('./DIRECTION.md',import.meta.url),text);
console.log(`Wrote DIRECTION.md with ${shots.length} shots.`);
