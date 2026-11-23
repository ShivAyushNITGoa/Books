import {readFile,writeFile} from 'node:fs/promises';
import {compileCoverage,cameraPose} from './cinematography.js';
import {compileShots} from './storyboard.js';
import {STORY} from './story-sequence.js';
import {actingPlan} from './acting3d.js';
import {buildCues,samples} from './effects.js';
const manifest=JSON.parse(await readFile(new URL('./audio-timing.json',import.meta.url),'utf8'));
const shots=compileCoverage(manifest),beats=compileShots(manifest),cues=buildCues(shots);
const stamp=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}.${String(Math.floor(t*10)%10)}`;
const beatRows=beats.map((s,i)=>`| ${i+1} | ${stamp(s.start)}–${stamp(s.endTime)} | ${s.title} | ${STORY[i].dramatic} | ${STORY[i].insert} | ${actingPlan[i][1]} |`).join('\n');
const cueRows=cues.map(c=>`| ${stamp(c.time)} | ${c.beat+1} | ${c.action} | ${samples[c.type]} |`).join('\n');
const coords=p=>p.map(n=>n.toFixed(2)).join(', ');
const cameraRows=shots.map((s,i)=>{const a=cameraPose(s,s.start),b=cameraPose(s,s.endTime);return `| ${i+1} | (${coords(a.position)}) → (${coords(b.position)}) | (${coords(a.target)}) → (${coords(b.target)}) | ${(a.angle*180/Math.PI).toFixed(0)}° → ${(b.angle*180/Math.PI).toFixed(0)}° |`}).join('\n');
const rows=shots.map((s,i)=>`| ${i+1} | ${stamp(s.start)}–${stamp(s.endTime)} | ${s.title} | ${s.place} | ${s.note} | ${s.overlay||'—'} |`).join('\n');
const text=`# Narrative direction — कम बोलने की ताकत

## Central idea and interpretation

This is a **narrated visual story**, not a dialogue between two on-screen presenters. B, the blue-shirted character, is the recurring protagonist. We follow B through a busy workplace, a difficult meeting, a moment at home, and a decision to pause before reacting. A and C are coworkers who provide context in selected group views; they are not co-narrators. The chosen Hindi voice remains the sole narration, and characters do not mime that voice or claim lip sync. The quoted solution in the script is conveyed by the narrator, a shared plan and a caption, rather than a staged two-person exchange.

The opening identifies the contrast between excessive explanation and attention. The central office sequence makes the abstract point concrete: the work becomes cluttered, the protagonist listens, and a simple proposed direction emerges. The home/phone sequence shifts the idea from workplace conflict to repeated responses in a relationship; the protagonist chooses a pause. The final listening, thinking and boundary beats consolidate the lesson, then return to the busy desk with a changed perspective. This is an illustrative interpretation, not a claim that being quiet always makes someone respected or that another person's reaction is guaranteed.

## Visual and character language

The characters and seven locations are real 3D geometry with a 2D-looking outlined cartoon treatment. B has the same blue clothes, short hair and expressive eyes throughout; A wears coral and C wears yellow. Actions are short authored procedural motions: observing, reviewing notes, listening, considering, following a plan, checking and lowering a phone, and walking away. The corridor walk and boundary exit now face the direction of travel, use planted alternating feet and share their landing times with the footsteps; the gait is still a simplified procedural cartoon. The phone is held in front of the torso with simplified hands; three deliberate taps have anticipation, screen contact and release, with messages and tap sounds keyed to those actions. Faces are not driven by the narration. Individual fingers and actual writing are not animated, so desk review is a gesture, not a claim that a hand has moved or written on a specific card.

The opening now stays with B at the desk before cutting to the work, rather than introducing a pair of presenters. Group coverage is more oblique and coworkers angle their gaze toward the shared work. B lowers their gaze to the notes or phone. A recurring coral exclamation mark on a desk note is the story token: it appears at the beginning and returns in the final three-part problem–pause–solution diagram. The change is editorial rather than an animated act of physically rearranging the paper. The moving marker and changes in layout are **editorial metaphors** for understanding and choice, not invisible physical manipulation. A 3D phone on the sofa introduces the home sequence; it cuts to B already holding the same phone design rather than showing a pickup. The screen uses small message shapes. Story transitions use reaction, paper, board, clock, phone, footstep, and sky inserts photographed with the 3D camera. Speech balloons and dialogue cards have been removed from staging. Projected visual markers emphasize the changing tabletop motifs; scene-relative accents and short, restrained location-change flashes are optional; VFX can be toggled. The camera alternates between story action and detail rather than between speakers; split points vary by the beat's dramatic role.

## World and continuity

Office, meeting room and studio connect through a corridor to a courtyard; the atrium is another shared indoor space. The home is separate. Repeated architectural colors and B's design carry identity across edits. Travel is implied by cuts, not shown as a continuous journey. The group is shown when the story needs the team; the object cutaways omit actors as an editorial staging choice, and the reaction shots isolate B. Because this is an edited visualization with procedural staging, it is not a continuously occupied simulation of the building.

## Narration and sound

The user-selected Hindi voice (voice-07) is sped to 1.15× and joined from nine sections with 120 ms gaps; the measured master is ${manifest.duration.toFixed(3)} seconds. The cuts **inside** each recorded section are editorial estimates, not word-aligned transcript timing. The ${cues.length} preview SFX events use ${new Set(cues.map(c=>c.type)).size} sounds from 30 CC0 external samples: soft paper, cloth, footsteps, phone notifications, interface accents and transitions. Some sounds such as paper/book and plucks are symbolic, not literal contacts. Reverse-angle whooshes are not automatically added. Walking Foley is keyed to the same calculated landing times as the corridor shoes; its audible alignment still needs playback review. The preview fetches the narration as a complete local file and uses the release as a fallback, with retry and manual file selection if both fail. This reduces dependence on proxy range requests but cannot guarantee that every browser or network will play it. Missing individual samples are skipped instead of disabling the rest; pause and seek stop active samples. This is not a professionally balanced mix and has not been verified by listening to every word and cue. Source links, licenses and hashes are in \`sfx/README.md\` and \`sfx/sources.json\`.

## Beat-by-beat story and acting

B is the principal character throughout; a profile can be assigned while a character is outside an insert frame. Moves continue across the cut within a beat. Notes are authored intentions and should be reviewed against the narration and the animation, not read as a claim of exact lip or word synchronization.

| Beat | Approximate time | Section | Visual story | Detail cut | B performance |
|---|---|---|---|---|---|
${beatRows}

## Coverage and camera

${shots.length} real 3D perspective setups cover ${beats.length} beats, with easing and modest orbit/push-ins. Masters preserve an environment or group; reaction shots favor B; detail shots frame physical objects, feet or the device. Objects are shown in perspective, not as 2D cards masquerading as a 3D world. The preview's angle, height and distance sliders are global **review offsets**, not a per-shot editor; reset for the audited default path. Only the current set is visible to avoid obstruction. The default uses a 34° vertical field of view and the canvas is 720×1280. Coordinates below are in world units (X, Y, Z); the tables describe the default setup, not an artistic guarantee for every frame.

| # | Approximate time | Setup | Location | Story intent | On-screen words |
|---|---|---|---|---|---|
${rows}

### Default camera endpoints

| # | Camera position start → end | Look-at target start → end | Orbit |
|---|---|---|---|
${cameraRows}

## Effect cue sheet

Times are approximate preview cues, not word-level sync. Some are symbolic; samples can cross a camera cut within the same beat.

| Time | Beat | Action | External sound |
|---|---|---|---|
${cueRows}

## Verification and limitations

The browser smoke test visits every setup, decodes the SFX, exercises playback/seek/controls and checks missing-sample fallback. Story, camera and performance audits check assignment, movement continuity, no narration-miming, camera calculations and cue consistency. Framing and sightline checks sample the default masters/reactions; a separate insert audit samples target and object framing. A collision audit samples limbs, phone, furniture, substantial props, new story notes, floor and seat support. Separate locomotion audits check the analytic gait and actual world-space shoe positions at sampled points. A separate pixel-difference visibility audit includes a regression for the exact studio frame that was hidden by foreground geometry; contact sheets show three sampled moments per beat. All are approximate, discrete checks; they cannot rule out all contact, occlusion, timing or storytelling problems between samples. Review camera overrides are not collision/framing certified. No final video has been rendered.
`;
await writeFile(new URL('./DIRECTION.md',import.meta.url),text);
console.log(`Wrote narrative direction with ${beats.length} beats and ${shots.length} setups.`);
