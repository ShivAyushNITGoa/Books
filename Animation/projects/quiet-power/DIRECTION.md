# Direction and storyboard — कम बोलने की ताकत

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

The 26 editorial beats in `storyboard.js` each receive two moving perspective setups in `cinematography.js`, for 52 hard-cut setups. The camera translates in real 3D, including oblique and near-profile views. Three-person meeting masters are closer to front-on to keep all three heads distinct. Reflective beats use a gentler eased arc and push-in than busy conversation; boundaries and corridor thinking keep the moving figure in the target. The preview offers bounded angle, distance and height offsets and a reset for comparing coverage. These are review overrides across all shots, not an authored replacement camera track; the default is the audited path. Characters are articulated 3D meshes, and rooms, furniture and props are modeled geometry rather than flat character planes. The reference-inspired treatment uses white faces, flat colors, ink-like outlines, oversized expressive eyes and small clothed bodies. Heads turn partly toward the camera to keep expressions readable without replacing the three-dimensional meshes with billboards. Only the current set is shown per shot to avoid foreground obstruction; this is an editorial preview, not a continuous free-roaming walkthrough. Captions are drawn inside the 720×1280 frame. Camera blocking is procedural and needs creative review; no final video has been rendered.

## Audio and editorial timing

Voice selection: the user's chosen Hindi voice, voice-07. Nine separately generated source clips are pitch-preservingly sped to 1.15× and joined with 120 ms gaps. The master is 128.079 seconds. Clip boundaries are measured from the actual audio; the shot subdivisions within each clip are editorial estimates and have **not** been word-aligned or manually audited against every word. The user can scrub and request changes before a full render. Cue design deliberately keeps reverse-angle cuts silent and reserves quiet transition sweeps for changes of location, rather than accenting all 26 cuts. The preview schedules 59 events using 24 different external sounds from a 30-sample library. Fast talk uses plucks; an interruption gets a drop; the meeting's plan uses paper and pizzicato; the home scene has a soft creak; phone replies use a notification and clicks; walking uses varied Foley at the leg-cycle's approximate ground contacts. Footsteps are omitted for the stationary studio thinker. Some paper/book/creak sounds are symbolic textures rather than literal object contact. Per-sample gains feed an adjustable SFX bus independent of narration. Muting, pausing and seeking stop active effects; a missing sample no longer silences the entire effects library. Cues triggered during long frame stalls may be skipped rather than replayed out of context. No music, mastering, loudness analysis or manual word-level sync is claimed.

Visual direction uses three-dimensional speech panels and plan graphics, plus camera-projected, time-based chatter lines, notification rings, thought dots, listening arcs and idea sparks positioned beside the relevant visible character or device. Speech panels are suppressed when cropped or overlapping a face, and phone scenes use a device cue instead of speech balloons. Accents are suppressed when there is insufficient room beside a close-up face; location changes get a brief restrained flash, not every cut. VFX can be toggled in the preview. These effects are stylized and their timing remains approximate. See `sfx/README.md` and `sfx/sources.json` for provenance and hashes. It ends on the listener, echoing the opening idea; this is not a verified seamless audio or frame loop.

### Effect cue sheet

Times are approximate preview events in seconds, not word-aligned or a final mix. A sample may run across a camera cut within its beat.

| Time | Beat | Action | External sound |
|---|---|---|---|
| 0:00.3 | 1 | hook | ui-pluck-1 |
| 0:01.1 | 1 | hook | ui-pluck-2 |
| 0:03.7 | 2 | overExplain | ui-pluck-1 |
| 0:05.5 | 2 | overExplain | ui-pluck-2 |
| 0:14.4 | 4 | question | whoosh-phaser-down-1 |
| 0:15.4 | 4 | question | ui-question-1 |
| 0:17.5 | 5 | clarity | whoosh-phaser-down-2 |
| 0:18.6 | 5 | clarity | ui-glass-2 |
| 0:21.8 | 6 | noise | whoosh-phaser-down-1 |
| 0:22.3 | 6 | noise | ui-pluck-1 |
| 0:23.5 | 6 | noise | ui-pluck-2 |
| 0:31.2 | 8 | think | whoosh-phaser-down-1 |
| 0:31.4 | 8 | think | rpg-footstep-1 |
| 0:32.2 | 8 | think | rpg-footstep-2 |
| 0:32.9 | 8 | think | rpg-footstep-0 |
| 0:33.7 | 8 | think | rpg-footstep-1 |
| 0:34.5 | 8 | think | rpg-footstep-2 |
| 0:35.3 | 8 | think | rpg-footstep-0 |
| 0:35.6 | 9 | clearAnswer | whoosh-phaser-down-2 |
| 0:36.7 | 9 | clearAnswer | ui-glass-2 |
| 0:39.9 | 10 | meeting | whoosh-phaser-down-1 |
| 0:41.4 | 10 | meeting | rpg-book-flip-1 |
| 0:44.7 | 11 | interrupt | ui-pluck-1 |
| 0:46.2 | 11 | interrupt | ui-pluck-2 |
| 0:47.4 | 11 | interrupt | ui-drop-2 |
| 0:56.4 | 13 | solution | rpg-book-flip-1 |
| 0:57.5 | 13 | solution | music-jingle-pizzi-1 |
| 1:00.1 | 14 | agree | ui-glass-2 |
| 1:00.9 | 14 | agree | rpg-book-place-1 |
| 1:02.6 | 15 | homeTalk | whoosh-phaser-down-2 |
| 1:04.0 | 15 | homeTalk | rpg-creak-1 |
| 1:07.6 | 16 | reply | ui-confirm-1 |
| 1:09.2 | 16 | reply | ui-click-1 |
| 1:10.1 | 16 | reply | ui-tick-1 |
| 1:11.2 | 16 | reply | ui-click-1 |
| 1:12.4 | 16 | reply | ui-confirm-2 |
| 1:14.6 | 17 | pause | whoosh-phaser-down-2 |
| 1:15.0 | 17 | pause | ui-confirm-2 |
| 1:18.0 | 17 | pause | rpg-cloth-2 |
| 1:20.3 | 18 | balance | whoosh-phaser-down-1 |
| 1:22.0 | 18 | balance | ui-select-3 |
| 1:24.4 | 19 | listen | whoosh-phaser-down-2 |
| 1:28.7 | 20 | think | whoosh-phaser-down-1 |
| 1:32.9 | 21 | boundary | whoosh-phaser-down-2 |
| 1:34.6 | 21 | boundary | rpg-cloth-1 |
| 1:35.8 | 21 | boundary | ui-close-1 |
| 1:36.6 | 21 | boundary | rpg-footstep-0 |
| 1:37.3 | 21 | boundary | rpg-footstep-1 |
| 1:38.3 | 22 | clarity | whoosh-phaser-down-1 |
| 1:39.9 | 22 | clarity | ui-glass-2 |
| 1:44.6 | 23 | question | whoosh-phaser-down-2 |
| 1:46.5 | 23 | question | ui-question-1 |
| 1:50.5 | 24 | choice | whoosh-phaser-down-1 |
| 1:51.9 | 24 | choice | ui-tick-1 |
| 1:52.9 | 24 | choice | ui-scratch-1 |
| 1:54.1 | 24 | choice | ui-glass-1 |
| 1:56.2 | 25 | overExplain | whoosh-phaser-down-2 |
| 1:56.9 | 25 | overExplain | ui-pluck-1 |
| 1:58.7 | 25 | overExplain | ui-pluck-2 |

## Performance and object-contact plan

Each of the 26 beats has an authored three-character action assignment in `acting3d.js`. Keyframes define gestures, gaze, head motion and emotional timing over beat progress; both angles sample the same progress rather than restarting the action. The profiles below are movement intentions, not word-aligned dialogue: explain/rapid use different hand rhythms; listen and surprised use reactions; propose and agree lead the meeting change; reply types on a held phone; pausePhone lowers it before looking up; reflect/decide consider alternatives; boundary lowers the phone, holds a palm out and then walks. A role may be off-screen or hidden in a close-up.

The seat supports each pelvis while thighs run above the chair seat and knees clear its front edge. The phone sits in front of the torso and the hands meet its edges; sofa cushions rest on the seat. Blinks use a short eased closure rather than a prolonged snap. Table legs are inset away from seated feet; the home side table is outside the conversation area. Posing remains procedural and shared across similar beats. `audit-collisions.mjs` samples the animated rig and phone against tagged furniture, the monitor and substantial set dressing, plus seat support and floor clearance; it also samples phone-to-torso clearance, but does not prove continuous collision freedom or check every object. `audit-sightlines.mjs` samples visible head framing, separation, pendant and clock tangencies, a center ray against the set, and speech panel overlap. It does not detect every possible occlusion or background tangent. `audit-acting.mjs` checks that assigned poses change and persist across camera cuts.

| Beat | Approximate time | Story beat | A | B | C |
|---|---|---|---|---|---|
| 1 | 0:00.0–0:02.9 | Opening question | explain | listen | idle |
| 2 | 0:02.9–0:09.6 | Too many explanations | rapid | distracted | idle |
| 3 | 0:09.6–0:14.3 | The attentive listener | finish | listen | idle |
| 4 | 0:14.3–0:17.5 | The question | idle | question | idle |
| 5 | 0:17.5–0:21.8 | Clarity has impact | explain | present | idle |
| 6 | 0:21.8–0:26.4 | Constant chatter | rapid | distracted | idle |
| 7 | 0:26.4–0:31.1 | First, listen | finish | listen | idle |
| 8 | 0:31.1–0:35.5 | Understand before speaking | idle | walkThink | idle |
| 9 | 0:35.5–0:39.8 | One considered thought | idle | present | idle |
| 10 | 0:39.8–0:44.0 | Workplace disagreement | explain | listen | listen |
| 11 | 0:44.0–0:49.9 | Interrupting the room | interrupt | surprised | surprised |
| 12 | 0:49.9–0:55.3 | Listen to the whole room | finish | listen | listen |
| 13 | 0:55.3–0:59.2 | Offer a solution | listen | propose | listen |
| 14 | 0:59.2–1:02.5 | The direction changes | agree | agree | agree |
| 15 | 1:02.5–1:06.8 | A different setting | explain | listen | idle |
| 16 | 1:06.8–1:14.6 | Every message gets a reply | reply | listen | idle |
| 17 | 1:14.6–1:20.2 | Choose not to react immediately | idle | pausePhone | idle |
| 18 | 1:20.2–1:24.4 | Not a call to be silent | explain | reassuring | idle |
| 19 | 1:24.4–1:28.7 | First: listen | finish | listen | listen |
| 20 | 1:28.7–1:32.8 | Second: think | reflect | idle | idle |
| 21 | 1:32.8–1:38.2 | Third: set a boundary | boundary | idle | idle |
| 22 | 1:38.2–1:44.5 | Thought, clarity, conduct | decide | present | idle |
| 23 | 1:44.5–1:50.4 | Ask yourself | idle | question | idle |
| 24 | 1:50.4–1:56.1 | What am I trying to say? | decide | idle | idle |
| 25 | 1:56.1–2:02.8 | Return to the busy conversation | rapid | distracted | idle |
| 26 | 2:02.8–2:08.0 | Return to listening | finish | listen | idle |

## Coverage shot list

Direction descriptions below are editorial intentions, not claims of word-by-word synchronization or fully bespoke character animation; some beats share performance profiles. The full cast is retained in meeting masters; closer singles omit secondary figures as an editorial staging cheat to avoid partial faces. This is not uninterrupted physical continuity.

Camera coordinates use world units (X, Y, Z); view angles are horizontal orbit angles. Targets track movement where applicable, and the default perspective uses a 34° vertical field of view. The start/end table is a reproducible blocking reference, not a guarantee that every intermediate frame is artistically ideal.

| # | Approximate time | Shot | Location | Direction and action | On-screen words |
|---|---|---|---|---|---|
| 1 | 0:00.0–0:01.4 | Opening question · establish / track | office | Wide establishing view of both contrasting characters. | कम बोलने वालों को क्यों सुनते हैं? |
| 2 | 0:01.4–0:02.9 | Opening question · reverse / detail | office | Wide establishing view of both contrasting characters. | कम बोलने वालों को क्यों सुनते हैं? |
| 3 | 0:02.9–0:06.1 | Too many explanations · establish / track | office | Cut to the animated speaker; overlapping speech marks build. | — |
| 4 | 0:06.1–0:09.6 | Too many explanations · reverse / detail | office | Cut to the animated speaker; overlapping speech marks build. | — |
| 5 | 0:09.6–0:11.9 | The attentive listener · establish / track | office | Reverse reaction; a third colleague turns toward the listener. | — |
| 6 | 0:11.9–0:14.3 | The attentive listener · reverse / detail | office | Reverse reaction; a third colleague turns toward the listener. | — |
| 7 | 0:14.3–0:15.8 | The question · establish / track | atrium | A brief question image before the explanation. | आखिर ऐसा क्यों? |
| 8 | 0:15.8–0:17.5 | The question · reverse / detail | atrium | A brief question image before the explanation. | आखिर ऐसा क्यों? |
| 9 | 0:17.5–0:19.5 | Clarity has impact · establish / track | studio | One clear idea replaces a cluster of marks. | स्पष्टता और प्रभाव |
| 10 | 0:19.5–0:21.8 | Clarity has impact · reverse / detail | studio | One clear idea replaces a cluster of marks. | स्पष्टता और प्रभाव |
| 11 | 0:21.8–0:24.0 | Constant chatter · establish / track | office | The other two become distracted by repeated speech. | — |
| 12 | 0:24.0–0:26.4 | Constant chatter · reverse / detail | office | The other two become distracted by repeated speech. | — |
| 13 | 0:26.4–0:28.7 | First, listen · establish / track | office | Held reaction and attentive eye direction. | सुनना |
| 14 | 0:28.7–0:31.1 | First, listen · reverse / detail | office | Held reaction and attentive eye direction. | सुनना |
| 15 | 0:31.1–0:33.2 | Understand before speaking · establish / track | corridor | Follow B out into the connecting corridor; show a pause. | समझना |
| 16 | 0:33.2–0:35.5 | Understand before speaking · reverse / detail | corridor | Follow B out into the connecting corridor; show a pause. | समझना |
| 17 | 0:35.5–0:37.6 | One considered thought · establish / track | studio | B points to a simple plan, not a speech bubble storm. | सोच-समझकर बोलना |
| 18 | 0:37.6–0:39.8 | One considered thought · reverse / detail | studio | B points to a simple plan, not a speech bubble storm. | सोच-समझकर बोलना |
| 19 | 0:39.8–0:41.8 | Workplace disagreement · establish / track | meeting | Establish a table, project board and three coworkers. | — |
| 20 | 0:41.8–0:44.0 | Workplace disagreement · reverse / detail | meeting | Establish a table, project board and three coworkers. | — |
| 21 | 0:44.0–0:46.8 | Interrupting the room · establish / track | meeting | A interrupts; B and C pause on opposite sides of the table. | — |
| 22 | 0:46.8–0:49.9 | Interrupting the room · reverse / detail | meeting | A interrupts; B and C pause on opposite sides of the table. | — |
| 23 | 0:49.9–0:52.5 | Listen to the whole room · establish / track | meeting | B listens without speaking; hold on the reaction. | — |
| 24 | 0:52.5–0:55.3 | Listen to the whole room · reverse / detail | meeting | B listens without speaking; hold on the reaction. | — |
| 25 | 0:55.3–0:57.2 | Offer a solution · establish / track | meeting | B gestures to the project board; the group turns toward it. | समस्या का समाधान देखते हैं |
| 26 | 0:57.2–0:59.2 | Offer a solution · reverse / detail | meeting | B gestures to the project board; the group turns toward it. | समस्या का समाधान देखते हैं |
| 27 | 0:59.2–1:00.8 | The direction changes · establish / track | meeting | Overlapping marks give way to a simple shared plan. | — |
| 28 | 1:00.8–1:02.5 | The direction changes · reverse / detail | meeting | Overlapping marks give way to a simple shared plan. | — |
| 29 | 1:02.5–1:04.5 | A different setting · establish / track | home | In the relationship example, the office group gives way to a home conversation. | — |
| 30 | 1:04.5–1:06.8 | A different setting · reverse / detail | home | In the relationship example, the office group gives way to a home conversation. | — |
| 31 | 1:06.8–1:10.5 | Every message gets a reply · establish / track | home | A repeatedly types and checks the phone. | — |
| 32 | 1:10.5–1:14.6 | Every message gets a reply · reverse / detail | home | A repeatedly types and checks the phone. | — |
| 33 | 1:14.6–1:17.3 | Choose not to react immediately · establish / track | courtyard | B pauses, lowers the phone and looks up in the courtyard. | हर बात का जवाब जरूरी नहीं |
| 34 | 1:17.3–1:20.2 | Choose not to react immediately · reverse / detail | courtyard | B pauses, lowers the phone and looks up in the courtyard. | हर बात का जवाब जरूरी नहीं |
| 35 | 1:20.2–1:22.2 | Not a call to be silent · establish / track | atrium | Contrast silence with a considered response. | चुप रहना जरूरी नहीं |
| 36 | 1:22.2–1:24.4 | Not a call to be silent · reverse / detail | atrium | Contrast silence with a considered response. | चुप रहना जरूरी नहीं |
| 37 | 1:24.4–1:26.4 | First: listen · establish / track | meeting | B attends while A finishes. | पहले सुनिए |
| 38 | 1:26.4–1:28.7 | First: listen · reverse / detail | meeting | B attends while A finishes. | पहले सुनिए |
| 39 | 1:28.7–1:30.7 | Second: think · establish / track | studio | A pauses at a desk; a visible idea is considered. | बोलने से पहले सोचिए |
| 40 | 1:30.7–1:32.8 | Second: think · reverse / detail | studio | A pauses at a desk; a visible idea is considered. | बोलने से पहले सोचिए |
| 41 | 1:32.8–1:35.4 | Third: set a boundary · establish / track | corridor | A lowers the phone and moves toward the exit. | बार-बार सफाई मत दीजिए |
| 42 | 1:35.4–1:38.2 | Third: set a boundary · reverse / detail | corridor | A lowers the phone and moves toward the exit. | बार-बार सफाई मत दीजिए |
| 43 | 1:38.2–1:41.2 | Thought, clarity, conduct · establish / track | courtyard | Three concepts are anchored to the characters’ choices. | सोच • स्पष्टता • व्यवहार |
| 44 | 1:41.2–1:44.5 | Thought, clarity, conduct · reverse / detail | courtyard | Three concepts are anchored to the characters’ choices. | सोच • स्पष्टता • व्यवहार |
| 45 | 1:44.5–1:47.3 | Ask yourself · establish / track | corridor | Tracking move toward the quiet decision point. | एक सवाल पूछिए |
| 46 | 1:47.3–1:50.4 | Ask yourself · reverse / detail | corridor | Tracking move toward the quiet decision point. | एक सवाल पूछिए |
| 47 | 1:50.4–1:53.2 | What am I trying to say? · establish / track | studio | Two alternative symbols resolve into a pause. | जरूरी बात या सिर्फ बोलने की बेचैनी? |
| 48 | 1:53.2–1:56.1 | What am I trying to say? · reverse / detail | studio | Two alternative symbols resolve into a pause. | जरूरी बात या सिर्फ बोलने की बेचैनी? |
| 49 | 1:56.1–1:59.3 | Return to the busy conversation · establish / track | office | Return to the opening situation for the loop. | — |
| 50 | 1:59.3–2:02.8 | Return to the busy conversation · reverse / detail | office | Return to the opening situation for the loop. | — |
| 51 | 2:02.8–2:05.3 | Return to listening · establish / track | office | End with the listener as colleagues turn toward him. | — |
| 52 | 2:05.3–2:08.0 | Return to listening · reverse / detail | office | End with the listener as colleagues turn toward him. | — |

### Default camera endpoints

| # | Camera position start → end (X, Y, Z) | Look-at target start → end (X, Y, Z) | Orbit |
|---|---|---|---|
| 1 | (-22.68, 2.55, 12.81) → (-20.16, 2.55, 12.82) | (-15.00, 1.90, -1.95) → (-15.00, 1.90, -1.95) | -28° → -19° |
| 2 | (-9.30, 3.35, 1.65) → (-10.21, 3.35, 2.25) | (-16.75, 1.90, -1.95) → (-16.75, 1.90, -1.95) | 64° → 57° |
| 3 | (-13.21, 2.80, 4.23) → (-14.63, 2.80, 4.40) | (-16.75, 1.75, -1.95) → (-16.75, 1.75, -1.95) | 30° → 18° |
| 4 | (-22.54, 2.25, 0.85) → (-21.69, 2.25, 1.54) | (-16.75, 1.75, -1.95) → (-16.75, 1.75, -1.95) | -64° → -55° |
| 5 | (-18.07, 3.05, 3.54) → (-17.35, 3.05, 3.79) | (-13.25, 1.75, -1.95) → (-13.25, 1.75, -1.95) | -41° → -36° |
| 6 | (-7.30, 2.25, 0.93) → (-7.76, 2.25, 1.29) | (-13.25, 1.75, -1.95) → (-13.25, 1.75, -1.95) | 64° → 59° |
| 7 | (-7.76, 2.55, 31.08) → (-8.99, 2.55, 31.38) | (-15.00, 1.75, 21.15) → (-15.00, 1.75, 21.15) | 36° → 30° |
| 8 | (-25.00, 2.25, 25.99) → (-24.23, 2.25, 26.60) | (-15.00, 1.75, 21.15) → (-15.00, 1.75, 21.15) | -64° → -59° |
| 9 | (9.45, 2.80, 15.84) → (11.95, 2.80, 15.49) | (15.00, 1.75, 0.15) → (15.00, 1.75, 0.15) | -19° → -11° |
| 10 | (24.20, 3.35, 3.75) → (23.29, 3.35, 4.35) | (16.75, 1.75, 0.15) → (16.75, 1.75, 0.15) | 64° → 57° |
| 11 | (-11.00, 3.05, 4.05) → (-12.54, 3.05, 4.61) | (-16.58, 1.90, -1.95) → (-16.58, 1.90, -1.95) | 43° → 32° |
| 12 | (-23.25, 2.25, 1.28) → (-22.27, 2.25, 2.07) | (-16.58, 1.90, -1.95) → (-16.58, 1.90, -1.95) | -64° → -55° |
| 13 | (-16.72, 2.55, 4.71) → (-15.95, 2.55, 4.78) | (-13.25, 1.75, -1.95) → (-13.25, 1.75, -1.95) | -28° → -22° |
| 14 | (-7.14, 2.25, 1.01) → (-7.61, 2.25, 1.38) | (-13.25, 1.75, -1.95) → (-13.25, 1.75, -1.95) | 64° → 59° |
| 15 | (5.60, 2.80, 20.93) → (4.88, 2.80, 21.07) | (0.00, 1.75, 11.15) → (0.43, 1.75, 11.15) | 30° → 24° |
| 16 | (-8.73, 2.25, 15.59) → (-7.56, 2.25, 16.15) | (0.43, 1.75, 11.15) → (0.90, 1.75, 11.15) | -64° → -59° |
| 17 | (8.63, 3.05, 7.41) → (10.06, 3.05, 7.76) | (15.00, 1.75, 0.15) → (15.00, 1.75, 0.15) | -41° → -33° |
| 18 | (22.86, 3.35, 3.95) → (21.90, 3.35, 4.58) | (15.00, 1.75, 0.15) → (15.00, 1.75, 0.15) | 64° → 57° |
| 19 | (3.64, 2.55, 14.29) → (2.65, 2.55, 13.47) | (0.00, 1.75, -1.95) → (0.00, 1.75, -1.95) | 13° → 10° |
| 20 | (-9.20, 2.25, 1.65) → (-8.29, 2.25, 2.25) | (-1.75, 1.75, -1.95) → (-1.75, 1.75, -1.95) | -64° → -57° |
| 21 | (-4.25, 2.80, 5.13) → (-2.75, 2.80, 5.04) | (-1.75, 1.90, -1.95) → (-1.75, 1.90, -1.95) | -19° → -8° |
| 22 | (4.36, 2.25, 1.01) → (3.46, 2.25, 1.74) | (-1.75, 1.90, -1.95) → (-1.75, 1.90, -1.95) | 64° → 55° |
| 23 | (6.87, 3.05, 3.55) → (6.14, 3.05, 3.82) | (1.75, 1.75, -1.95) → (1.75, 1.75, -1.95) | 43° → 37° |
| 24 | (-4.36, 2.25, 1.01) → (-3.89, 2.25, 1.38) | (1.75, 1.75, -1.95) → (1.75, 1.75, -1.95) | -64° → -59° |
| 25 | (-2.78, 2.55, 14.46) → (-1.84, 2.55, 13.58) | (0.00, 1.75, -1.95) → (0.00, 1.75, -1.95) | -10° → -7° |
| 26 | (9.20, 3.35, 1.65) → (8.29, 3.35, 2.25) | (1.75, 1.75, -1.95) → (1.75, 1.75, -1.95) | 64° → 57° |
| 27 | (3.01, 2.80, 14.42) → (2.05, 2.80, 13.56) | (0.00, 1.75, -1.95) → (0.00, 1.75, -1.95) | 10° → 8° |
| 28 | (-5.70, 2.25, 1.65) → (-4.79, 2.25, 2.25) | (1.75, 1.75, -1.95) → (1.75, 1.75, -1.95) | -64° → -57° |
| 29 | (9.03, 3.05, 34.41) → (11.48, 3.05, 35.02) | (20.00, 1.75, 21.90) → (20.00, 1.75, 21.90) | -41° → -33° |
| 30 | (25.70, 2.25, 25.50) → (24.79, 2.25, 26.10) | (18.25, 1.75, 21.90) → (18.25, 1.75, 21.90) | 64° → 57° |
| 31 | (22.80, 2.55, 28.14) → (21.64, 2.55, 28.32) | (18.25, 1.90, 21.90) → (18.25, 1.90, 21.90) | 36° → 28° |
| 32 | (11.96, 2.25, 24.94) → (12.73, 2.25, 25.45) | (18.25, 1.90, 21.90) → (18.25, 1.90, 21.90) | -64° → -57° |
| 33 | (-3.76, 2.80, 34.77) → (-2.59, 2.80, 34.71) | (0.00, 1.75, 24.15) → (0.00, 1.75, 24.15) | -19° → -14° |
| 34 | (9.17, 3.35, 28.59) → (8.46, 3.35, 29.15) | (0.00, 1.75, 24.15) → (0.00, 1.75, 24.15) | 64° → 59° |
| 35 | (-3.66, 3.05, 33.33) → (-6.09, 3.05, 34.01) | (-15.00, 1.75, 21.15) → (-15.00, 1.75, 21.15) | 43° → 35° |
| 36 | (-20.70, 2.25, 24.75) → (-19.79, 2.25, 25.35) | (-13.25, 1.75, 21.15) → (-13.25, 1.75, 21.15) | -64° → -57° |
| 37 | (-1.92, 2.55, 5.10) → (-1.10, 2.55, 5.17) | (1.75, 1.75, -1.95) → (1.75, 1.75, -1.95) | -28° → -22° |
| 38 | (8.22, 2.25, 1.18) → (7.72, 2.25, 1.58) | (1.75, 1.75, -1.95) → (1.75, 1.75, -1.95) | 64° → 59° |
| 39 | (20.17, 2.80, 9.18) → (19.10, 2.80, 9.31) | (15.00, 1.75, 0.15) → (15.00, 1.75, 0.15) | 30° → 24° |
| 40 | (6.54, 2.25, 4.25) → (7.19, 2.25, 4.76) | (15.00, 1.75, 0.15) → (15.00, 1.75, 0.15) | -64° → -59° |
| 41 | (-7.69, 3.05, 19.91) → (-5.97, 3.05, 20.34) | (0.00, 1.90, 11.15) → (0.00, 1.90, 11.15) | -41° → -33° |
| 42 | (9.48, 3.35, 15.74) → (9.73, 3.35, 16.50) | (0.00, 1.90, 11.15) → (1.40, 1.90, 11.15) | 64° → 57° |
| 43 | (9.80, 2.55, 37.60) → (7.31, 2.55, 37.98) | (0.00, 1.75, 24.15) → (0.00, 1.75, 24.15) | 36° → 28° |
| 44 | (-5.70, 2.25, 27.75) → (-4.79, 2.25, 28.35) | (1.75, 1.75, 24.15) → (1.75, 1.75, 24.15) | -64° → -57° |
| 45 | (-3.82, 2.80, 21.95) → (-2.64, 2.80, 21.89) | (0.00, 1.75, 11.15) → (0.00, 1.75, 11.15) | -19° → -14° |
| 46 | (9.32, 2.25, 15.66) → (8.61, 2.25, 16.23) | (0.00, 1.75, 11.15) → (0.00, 1.75, 11.15) | 64° → 59° |
| 47 | (22.37, 3.05, 8.06) → (20.79, 3.05, 8.51) | (15.00, 1.75, 0.15) → (15.00, 1.75, 0.15) | 43° → 35° |
| 48 | (6.20, 2.25, 4.41) → (7.27, 2.25, 5.12) | (15.00, 1.75, 0.15) → (15.00, 1.75, 0.15) | -64° → -57° |
| 49 | (-20.23, 2.55, 4.90) → (-18.69, 2.55, 5.03) | (-16.67, 1.75, -1.95) → (-16.67, 1.75, -1.95) | -28° → -16° |
| 50 | (-10.38, 3.35, 1.09) → (-11.31, 3.35, 1.84) | (-16.67, 1.75, -1.95) → (-16.67, 1.75, -1.95) | 64° → 55° |
| 51 | (-9.41, 2.80, 4.75) → (-10.20, 2.80, 4.85) | (-13.25, 1.90, -1.95) → (-13.25, 1.90, -1.95) | 30° → 24° |
| 52 | (-19.54, 2.25, 1.09) → (-19.05, 2.25, 1.48) | (-13.25, 1.90, -1.95) → (-13.25, 1.90, -1.95) | -64° → -59° |
