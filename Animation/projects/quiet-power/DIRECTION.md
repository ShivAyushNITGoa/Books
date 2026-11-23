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

The 26 editorial beats in `storyboard.js` each receive two moving perspective setups in `cinematography.js`, for 52 hard-cut setups. The camera translates in real 3D, including oblique and near-profile views. Characters are articulated 3D meshes, and rooms, furniture and props are modeled geometry rather than flat character planes. The reference-inspired treatment uses white faces, flat colors, ink-like outlines, oversized expressive eyes and small clothed bodies. Heads turn partly toward the camera to keep expressions readable without replacing the three-dimensional meshes with billboards. Only the current set is shown per shot to avoid foreground obstruction; this is an editorial preview, not a continuous free-roaming walkthrough. Captions are drawn inside the 720×1280 frame. Camera blocking is procedural and needs creative review; no final video has been rendered.

## Audio and editorial timing

Voice selection: the user's chosen Hindi voice, voice-07. Nine separately generated source clips are pitch-preservingly sped to 1.15× and joined with 120 ms gaps. The master is 128.079 seconds. Clip boundaries are measured from the actual audio; the shot subdivisions within each clip are editorial estimates and have **not** been word-aligned or manually audited against every word. The user can scrub and request changes before a full render. The preview includes visual speech cards, a plan graphic with animated sparks, cut flashes and hand-drawn-style action accents. Nineteen external CC0 sound effects by Kenney (varied swishes, plucks, questions, interface cues, glass taps, a short pizzicato and soft impacts) follow approximate editorial cues. See `sfx/README.md` and `sfx/sources.json` for sources, hashes and transcodes. SFX are on by default and may be muted; there is no music or polished sound mix. It ends on the listener, echoing the opening idea; this is not a verified seamless audio or frame loop.

## Performance and object-contact plan

Each of the 26 beats has an authored three-character action assignment in `acting3d.js`. Keyframes define gestures, gaze, head motion and emotional timing over beat progress; both angles sample the same progress rather than restarting the action. The profiles below are movement intentions, not word-aligned dialogue: explain/rapid use different hand rhythms; listen and surprised use reactions; propose and agree lead the meeting change; reply types on a held phone; pausePhone lowers it before looking up; reflect/decide consider alternatives; boundary lowers the phone, holds a palm out and then walks. A role may be off-screen or hidden in a close-up.

The seat supports each pelvis while thighs run above the chair seat and knees clear its front edge. Table legs are inset away from seated feet; the home side table is outside the conversation area. Posing remains procedural and shared across similar beats. `audit-collisions.mjs` samples the animated rig and phone against tagged furniture, the monitor and substantial set dressing, plus seat support and floor clearance; it does not prove continuous collision freedom or check every object. `audit-acting.mjs` checks that assigned poses change and persist across camera cuts.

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

Direction descriptions below are editorial intentions, not claims of word-by-word synchronization or fully bespoke character animation; some beats share performance profiles. The central coworker is shown in the meeting master and hidden in close coverage to avoid distracting intersections.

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
