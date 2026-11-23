import {readFile,writeFile} from 'node:fs/promises';
import {compileCoverage,cameraPose} from './cinematography.js';
import {compileShots} from './storyboard.js';
import {actingPlan} from './acting3d.js';
import {buildCues,samples} from './effects.js';
const manifest=JSON.parse(await readFile(new URL('./audio-timing.json',import.meta.url),'utf8'));
const shots=compileCoverage(manifest);
const stamp=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}.${String(Math.floor(t*10)%10)}`;
const beatRows=compileShots(manifest).map((s,i)=>`| ${i+1} | ${stamp(s.start)}–${stamp(s.endTime)} | ${s.title} | ${actingPlan[i].join(' | ')} |`).join('\n');
const cues=buildCues(shots);
const cueRows=cues.map(c=>`| ${stamp(c.time)} | ${c.beat+1} | ${c.action} | ${samples[c.type]} |`).join('\n');
const coords=p=>p.map(n=>n.toFixed(2)).join(', ');
const cameraRows=shots.map((s,i)=>{const a=cameraPose(s,s.start),b=cameraPose(s,s.endTime);return `| ${i+1} | (${coords(a.position)}) → (${coords(b.position)}) | (${coords(a.target)}) → (${coords(b.target)}) | ${(a.angle*180/Math.PI).toFixed(0)}° → ${(b.angle*180/Math.PI).toFixed(0)}° |`}).join('\n');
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

The 26 editorial beats in \`storyboard.js\` each receive two moving perspective setups in \`cinematography.js\`, for 52 hard-cut setups. The camera translates in real 3D, including oblique and near-profile views. Three-person meeting masters are closer to front-on to keep all three heads distinct. Reflective beats use a gentler eased arc and push-in than busy conversation; boundaries and corridor thinking keep the moving figure in the target. The preview offers bounded angle, distance and height offsets and a reset for comparing coverage. These are review overrides across all shots, not an authored replacement camera track; the default is the audited path. Characters are articulated 3D meshes, and rooms, furniture and props are modeled geometry rather than flat character planes. The reference-inspired treatment uses white faces, flat colors, ink-like outlines, oversized expressive eyes and small clothed bodies. Heads turn partly toward the camera to keep expressions readable without replacing the three-dimensional meshes with billboards. Only the current set is shown per shot to avoid foreground obstruction; this is an editorial preview, not a continuous free-roaming walkthrough. Captions are drawn inside the 720×1280 frame. Camera blocking is procedural and needs creative review; no final video has been rendered.

## Audio and editorial timing

Voice selection: the user's chosen Hindi voice, voice-07. Nine separately generated source clips are pitch-preservingly sped to 1.15× and joined with 120 ms gaps. The master is ${manifest.duration.toFixed(3)} seconds. Clip boundaries are measured from the actual audio; the shot subdivisions within each clip are editorial estimates and have **not** been word-aligned or manually audited against every word. The user can scrub and request changes before a full render. Cue design deliberately keeps reverse-angle cuts silent and reserves quiet transition sweeps for changes of location, rather than accenting all 26 cuts. The preview schedules ${cues.length} events using ${new Set(cues.map(c=>c.type)).size} different external sounds from a 30-sample library. Fast talk uses plucks; an interruption gets a drop; the meeting's plan uses paper and pizzicato; the home scene has a soft creak; phone replies use a notification and clicks; walking uses varied Foley at the leg-cycle's approximate ground contacts. Footsteps are omitted for the stationary studio thinker. Some paper/book/creak sounds are symbolic textures rather than literal object contact. Per-sample gains feed an adjustable SFX bus independent of narration. Muting, pausing and seeking stop active effects; a missing sample no longer silences the entire effects library. Cues triggered during long frame stalls may be skipped rather than replayed out of context. No music, mastering, loudness analysis or manual word-level sync is claimed.

Visual direction uses three-dimensional speech panels and plan graphics, plus camera-projected, time-based chatter lines, notification rings, thought dots, listening arcs and idea sparks positioned beside the relevant visible character or device. Speech panels are suppressed when cropped or overlapping a face, and phone scenes use a device cue instead of speech balloons. Accents are suppressed when there is insufficient room beside a close-up face; location changes get a brief restrained flash, not every cut. VFX can be toggled in the preview. These effects are stylized and their timing remains approximate. See \`sfx/README.md\` and \`sfx/sources.json\` for provenance and hashes. It ends on the listener, echoing the opening idea; this is not a verified seamless audio or frame loop.

### Effect cue sheet

Times are approximate preview events in seconds, not word-aligned or a final mix. A sample may run across a camera cut within its beat.

| Time | Beat | Action | External sound |
|---|---|---|---|
${cueRows}

## Performance and object-contact plan

Each of the 26 beats has an authored three-character action assignment in \`acting3d.js\`. Keyframes define gestures, gaze, head motion and emotional timing over beat progress; both angles sample the same progress rather than restarting the action. The profiles below are movement intentions, not word-aligned dialogue: explain/rapid use different hand rhythms; listen and surprised use reactions; propose and agree lead the meeting change; reply types on a held phone; pausePhone lowers it before looking up; reflect/decide consider alternatives; boundary lowers the phone, holds a palm out and then walks. A role may be off-screen or hidden in a close-up.

The seat supports each pelvis while thighs run above the chair seat and knees clear its front edge. The phone sits in front of the torso and the hands meet its edges; sofa cushions rest on the seat. Blinks use a short eased closure rather than a prolonged snap. Table legs are inset away from seated feet; the home side table is outside the conversation area. Posing remains procedural and shared across similar beats. \`audit-collisions.mjs\` samples the animated rig and phone against tagged furniture, the monitor and substantial set dressing, plus seat support and floor clearance; it also samples phone-to-torso clearance, but does not prove continuous collision freedom or check every object. \`audit-sightlines.mjs\` samples visible head framing, separation, pendant and clock tangencies, a center ray against the set, and speech panel overlap. It does not detect every possible occlusion or background tangent. \`audit-acting.mjs\` checks that assigned poses change and persist across camera cuts.

| Beat | Approximate time | Story beat | A | B | C |
|---|---|---|---|---|---|
${beatRows}

## Coverage shot list

Direction descriptions below are editorial intentions, not claims of word-by-word synchronization or fully bespoke character animation; some beats share performance profiles. The full cast is retained in meeting masters; closer singles omit secondary figures as an editorial staging cheat to avoid partial faces. This is not uninterrupted physical continuity.

Camera coordinates use world units (X, Y, Z); view angles are horizontal orbit angles. Targets track movement where applicable, and the default perspective uses a 34° vertical field of view. The start/end table is a reproducible blocking reference, not a guarantee that every intermediate frame is artistically ideal.

| # | Approximate time | Shot | Location | Direction and action | On-screen words |
|---|---|---|---|---|---|
${rows}

### Default camera endpoints

| # | Camera position start → end (X, Y, Z) | Look-at target start → end (X, Y, Z) | Orbit |
|---|---|---|---|
${cameraRows}
`;
await writeFile(new URL('./DIRECTION.md',import.meta.url),text);
console.log(`Wrote DIRECTION.md with ${shots.length} shots.`);
