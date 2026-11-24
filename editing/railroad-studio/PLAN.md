# Railroad reconstruction — clean-start production plan

**State: original-source analysis and preproduction. No new remake has been built or rendered.**

The rejected railroad implementations, revision folders, previews and partial encodes have been removed. Only the original MP4, verified extracted audio and samples of the original picture are retained. The separate decoy film is outside this reset.

## 1. Objective and non-negotiables

Reconstruct **the picture that actually appears in _Why Perfect Railroads Don't Work_**, not another illustration of its narration. Match the original sequence, character design, screen composition, camera direction, physical actions, prop handling, lighting and ending as closely as the available reference allows.

- Use the **complete original mixed soundtrack** without remixing, normalization, speed change, replacement voice, replacement music or added SFX. It already includes narration, music and effects.
- Build a geographically coherent, detailed canyon railway, its competing lines, construction, station, carriages and recurring worksite. Macro shots use the same joint, not another enlarged stage.
- Retain **64 editable camera/action segments** in the eventual remake. These are subdivisions of source moves, **not 64 invented hard cuts**. The present plan has 64 review windows; it does not claim those camera segments are implemented.
- Characters attend to work, other people and hazards. A front-facing reference pose is allowed where it is actually seen; camera-facing geometry must not override narrative direction.
- Match deliberate source crops and perspective. “Show the whole character in every frame” is not a fidelity rule; matching the reference crop is.
- Do not substitute signs for actions, a generic room for a real carriage, sparse gravel for a dense rail bed, or orange spheres for the original fireball.
- Do not call tests, a shot count or a preview link evidence of visual fidelity. Visual matching is a separate gate.

**Honest limit:** exact original meshes, animation curves, fonts, lighting rigs and camera metadata are not available. They cannot be recovered perfectly from a compressed video. The target is a closely observed reconstruction, not an unsupported promise of asset-for-asset or pixel-perfect identity.

## 2. Verified source baseline

| Item | Verified result |
|---|---|
| Original | `Why Perfect Railroads Don't Work.mp4` |
| File SHA-256 | `0720647c6e632b51f155c91c2c90f2baf68ab0f04f53e944427d6d8d14768866` |
| Format | 720 × 1280, portrait 9:16, 30 fps |
| Container duration | 65.258186 s |
| Decoded pictures | **1,955**, every picture re-decoded and checked against its preserved RGB hash |
| First / last picture PTS | 0.033333 / 65.166667 s |
| Requested inspection | **60 Hz: 3,916 samples**, with **1,961 held/repeated samples** explicitly marked |
| Unique pictures in inspection | All **1,955** originals |
| Chronological evidence | 17 regenerated sheets; labels use real PTS, not index ÷ 30 |
| Detailed beat evidence | **128 original samples**, four per each of 32 visual beats |
| Editable coverage plan | 64 continuous review windows covering the complete source interval |
| AAC packet payload | **2,809 packets**, identical between original and extraction |
| AAC payload SHA-256 | `b325605afa140a790dbc9dcc745b0e402f60fcd9d38186ea801df9dc44f72877` |

The video is 30 fps. Sampling at 60 times per second cannot reveal 60 different pictures each second. No invented interpolation is included in the source evidence. Initial and ending holds are explicit.

`source-audit.json` contains the fresh measurements. `scene-plan.json` contains source observations, four exact original-frame links per beat, approximate boundaries, camera descriptions, cast/actions, props, narration context and production status. The 32 beats are **semantic/action subdivisions**, not an assertion that the source has 32 hard cuts. Boundary times remain provisional until each transition is checked frame by frame.

## 3. What the reference really looks like

### Characters: graphic 2.5D, not sculpted dolls

The original combines a dimensional environment with intentionally simple characters:

- Large near-circular, **matte white face**, dark ink outline, flat hair shapes.
- Small flat black eyes, curved happy eyelids, line brows, graphic mouths and occasional drawn teeth/sweat. There are no prominent eyeballs, sculpted noses, ears or pink 3D tongues dominating the face.
- Rounded, relatively short jacket/waistcoat shapes; thin dark line-like arms and legs; simple hands/feet.
- Highly identifying **costume details**: cap stripes, red dotted neckerchief, suspenders/belt, bow tie, watch chain, coat buttons and cane. Increasing polygon counts without these details makes the result less faithful, not better.
- Faces can change shape/angle with pose. The solution must be a fresh shallow head/face-plate or vector-decal rig with a genuine front/profile/back orientation. Do not reuse the discarded volumetric head, automatically aim every face at the camera, or attach its body in a separate overlay pass.

**Character proof requirement:** front, three-quarter, profile, back, sawing crouch, inspection bend and dangling seated pose. Then a short animated attention change. Check silhouette and expression before building the full cast.

### Environment: detailed, stylized and spatial

- Saturated **red/orange stratified canyon rims**, distant mesas, blue/purple depth and a much stronger atmosphere than a shallow box canyon.
- Fine rail-bed detail: pale weathered sleepers, dense rounded multi-colour gravel, I-section steel, fasteners, fishplates and bolts. Keep gravel scale small relative to the foot and rail.
- Huge construction structures, cranes and suspended timber against a deep void. The early fronts are genuinely incomplete.
- Late bridges have recognizable **arch/truss structure**, deck, railings and period lamps. They are not generic suspension bridges.
- Station: red brick, large arched glazing/iron roof, clock, roof-cast shadow pattern, platforms, checker/concourse surfaces, benches, luggage, signage and multiple people.
- Carriage interiors are part of actual trains: real openings, wall thickness, chairs, wood panelling, curtains, lamps and cup/table props.
- Warm, bright sunlight changes into sunset near the climax. The opening is darker, with a strong locomotive headlamp and smoke column.

Do not add detail that the reference does not support while missing a major source feature. Textures must not turn the canyon into oversized timber grain or repeat obvious decorative scratches.


### Important corrections from the fresh sequential review

These are concrete image observations, not additions inferred from the narration:

- **Contract display, source picture #348 / 11.633 s:** the magnate is **standing in front of a gold-bar pyramid and dollar-marked sacks**, with a small foreground money-bag table and an open chest. A generic clerk behind an award desk would be wrong.
- **Inspection, pictures #425–499 / 14.20–16.667 s:** the boss leans down to look, then rises as the camera moves. The four sampled images do **not** establish a literal finger being inserted. Keep that distinction between the spoken analogy and visible action.
- **Flush completion, pictures #724–782 / 24.167–26.10 s:** steel ends, camera glide and proud owner/crew are visible. A specific hammer/weld spark event is **unconfirmed** here and must not be invented from the narration.
- **Parasol owner, #1629 / 54.333 s:** he is no longer merely relaxed; eyes and mouth open in shock, arms lift and the hat is in motion before the dissolve to the engineer.
- **Safe-line ending, #1765 / 58.867 s:** the engineer is **sitting cross-legged with happy closed eyes**, not standing neutrally beside the track.
- **Train climax, #1929 / 64.333 s:** the fireball has already begun before the final reaction beat. The 64.40-second beat boundary is an editorial annotation, not the ignition time.
- Several entry/exit samples visibly contain **dissolves**. A beat beginning is not automatically a hard cut; exact transition spans still require adjacent-frame annotation.

Reviewed in this pass: the four phase overviews, eight chronological four-beat strips covering the 128 detailed samples, plus selected full-resolution character/prop/action frames. All 1,955 original RGB hashes were mechanically reverified. This does not mean every original picture was individually inspected at full resolution by eye.

## 4. Reference asset bible

| Asset | Source-specific requirements | Strong evidence |
|---|---|---|
| Engineer | Striped blue/white cap with brim; brown side hair; white ink-outlined face; turquoise jacket; dotted red neckerchief; dark suspenders/belt; white buttons; thin limbs | Opening, crew, taunt, hottest-day portrait |
| Boss | Bowler rather than top hat; yellow/gold waistcoat, dark coat, white collar/bow tie, buttons/watch chain; cane with gold knob | Inspection, rage, taunt, ending |
| Three older workers | Different hats, clothing, ages and expressions; one substantial grey/white beard; lap/hand props checked per frame | Crew beam |
| Rival owner | Tall black top hat, gold accents/chain, dark double-breasted coat; relaxed poses | Construction, parasol |
| Rich passenger | Purple/dark suit and top hat; seated crossed legs; happy closed eyes; white cup/saucer held by hands | Luxury interior |
| Rattling passenger | Bowler, distinct hair/moustache/goatee, yellow/brown clothing, dizzy round eyes, blue enamel mug and splashes | Wooden coach window |
| Reader / station crowd | Bowler reader, individual clothing and silhouettes; no cloned identical heads in a row | Newspaper and concourse |
| Worksite joint | Same bolt/fishplate arrangement and steel profile in all scales; controlled gap; real contact without overlap | Inspection, May/July, closure |
| Contract/treasure display | Standing magnate, gold-bar pyramid, dollar-marked money sacks, small table, open chest, red carpet and banner; not a generic desk | Source #348 / 11.633 s |
| Workbox cluster | Green open hinged box/bench, calendar, thermometer, blue flag; exact visible text from legible crops, not invented dates | 36–44 s source samples |
| Measurement tools | Etched caliper/ruler, actual moving jaws, coin on edge, thin paper and black gripper | May / July |
| Locomotive and coaches | Boiler/cab/headlamp/smoke/pilot/wheels with source silhouette, period livery, real windows, buffers/couplers | Opening, carriage entrances, climax |
| Luxury interior | Tall red chair, curtains, brass lamps, wood walls/ceiling, blue carpet, side table/red object | 26.17–28.53 s |
| Local coach | Arched window/sill, brown boards, interior bench/rack, blue mug | 28.53–31.17 s |
| Newspaper | _The Red Mesa Herald_; **THE CLICKETY CLACK LINE!**; locomotive drawing and column hierarchy | 31.17–33.53 s |
| Parasol set | Alternating orange/navy panels, ribs/tip ornaments, yellow/black chair, orange side table, two vessels | 51.47–54.40 s |
| Ending | Nose-down locomotive, linked coach chain, luminous fireball, dark rising cloud, sparks, flying bowler, shocked foreground pair | 63 s onward |

Costume/character identity is observed, not inferred from narration. Similar hats do not establish that two figures are the same person. Use separate performance tracks unless the picture establishes identity.

## 5. Entire scene/action sequence

The complete source-observation table follows at the end of this document and in the workbench. For every beat there are **entry, action A, action B and exit samples with real source frame indices and PTS**. These samples are the basis of the build, not illustrative pictures selected after the animation is done.

Before layout begins, inspect the original video and adjacent frames around every proposed boundary. Mark each junction as **hard cut, dissolve, continuous travel, foreground wipe or unresolved**. Do not treat narration punctuation as an edit decision.

For long continuous moves, add samples where direction, framing, focus, prop contact or facial state changes. Four samples per beat are a starting evidence set, not a claim that everything between them has been understood individually.

## 6. Spatial and camera reconstruction method

### Shared location graph — solve before assigning coordinates

Use a single canonical world with reusable location anchors:

1. Cliff rail corridor: sawing rail, recurring inspection joint, workbox/calendar and telegraph line.
2. Canyon rim and construction approaches: scaffold, beam tip, crew beam, cranes and incomplete bridge fronts.
3. Paired canyon routes and late arch bridges.
4. Station and train platforms/concourse.
5. Luxury and local carriage interiors parented to their actual train transforms.
6. Rival bridge chair/parasol position.
7. Final reaction platform with a readable view toward the incident.

**Do not reuse the discarded map or its arbitrary coordinates.** Exact dimensions are unknown. Start with rail gauge/character-height ratios, fit the major camera views, then solve shared relative scale and topology. Early construction-front geography is checked from the moving source, not guessed from one still. If source continuity is ambiguous, document it rather than silently teleporting an actor or a train to satisfy a shot.

### Camera solve per move

- Mark horizon, track vanishing point, visible rail axis, main character box, head box, foreground prop and background landmark in source pixels at entry/action/exit.
- Fit aspect ratio and framing **before** lens distortion, detail, lighting or expression polish.
- Estimate a plausible camera/lens from multiple frames; record these as estimates, not recovered metadata.
- Solve camera position **and** target/rotation. Smooth position alone does not stop a target snap.
- Match deliberate camera tilt, push speed, dolly/orbit direction and screen-space subject travel. Make sure an orbit does not cross a cliff or a coach wall.
- Use continuous velocity through paired segment boundaries. Use a cut/dissolve where the reference does, not smoothing across every narrative change.
- Check entire paths for foreground occlusion: poles, railings, window mullions, chair backs, cups, oversized caps and the moving train.
- Macro cameras change scale by lens/distance, not by replacing or enlarging the joint.
- Frame-accurate source alignment is more important than forcing a universal easing curve.

Unknown exact lens, source motion-blur shutter and camera transforms remain explicit **unsolved parameters** until the layout passes comparison.

## 7. Animation plan — interaction first

Use deterministic time-keyed tracks per actor, prop, camera and effect. Rendering or seeking to a time must not depend on previously visited frames.

### Human actions

- Saw: both hands contact the correct frame-saw handles; blade crosses the steel where sparks appear. The blade, body stroke and head movement have a coherent phase.
- Inspection: smooth knee/hip/spine bend and source-matched cane/hand pose. The sampled original does not establish a finger insertion: do not animate one merely because the narrator says “finger-wide.” Hand/forearm lengths remain bounded. The cane has a believable grip and does not pass through the face.
- Conversation: separate attention and facial keys for boss and engineer; angry steam, purple face and speaking mouth follow source frames, not generic expression presets.
- Beam crew: hips touch timber; legs hang into the void; each character's pose/age differs; engineer stays on the source screen side.
- Rich passenger: cup and saucer remain in the hands; seat contact and crossed legs stay stable while the carriage moves smoothly.
- Local passenger: carriage/torso/head/cup rattle are layered, bounded and phase-related; mug splashes do not become a generic camera shake.
- Newspaper: hands support paper; fold/pose change and lowering reveal the intended facial reaction.
- Crowd: service-directed walking, distinct silhouettes, planted feet and luggage attachment.

### Mechanical and effect actions

- Work fronts progress through incomplete/hoisted/placed/flush states on the real structures. Clip or animate **all connected rail/deck components consistently**, not just visible rail heads.
- May coin and July paper have different thickness and gap states. Caliper jaws align with the actual ends and leave room for the prop.
- Heat colours and sparks are timed graphic emphasis. Preserve normal steel appearance where the source does.
- Rival S-buckle deforms rail, sleepers and fasteners coherently. Local spacing cannot collapse simply to make a dramatic curve.
- Train fall is **nose down about the transverse axis**, with coupler pivots and separate coach motion. A single rigid train rolling around its longitudinal axis is unacceptable.
- Explosion: emissive core, orange/yellow fire, expanding translucent layered smoke, dark upper cloud, falling sparks and source-like exposure/bloom. A few opaque spheres cannot pass this gate.
- Boss hat detaches at the correct moment, follows an arc and reveals the bare head; the engineer remains visible beside him.

Audio is the master timeline. Do not stretch it to fit unfinished actions, and do not add new effects over the preserved mix.

## 8. Production stages and stop/go gates

| Stage | Work / deliverable | Gate before moving on |
|---|---|---|
| **0 — Clean baseline** | Delete rejected versions; verify source, extracted AAC, every decoded picture; regenerate evidence and plan | Source hashes/PTS and AAC payload match; old remakes absent. **Completed in this pass.** |
| **1 — Finish annotations** | Inspect all beat transitions, create pixel composition guides and per-action contact timing; resolve uncertain text/prop details | Every beat has source-linked camera/action/acting notes; ambiguities logged rather than guessed |
| **2 — Character style proof** | Fresh graphic/shallow head and body rig, source costumes, pose/turn sheet and 1-second attention test | Reference silhouette, flat facial treatment, outline weight, correct profile/back and clean limbs; no discarded model code |
| **3 — Opening vertical slice** | Only 0–1.83 s: rail bed, cliff, engineer, working saw, locomotive/headlamp/smoke, exact framing | Source-vs-remake entry/mid/exit matches composition and contact; motion plays without unintended pose pops. Do not build the whole film before this passes |
| **4 — Layout and animatic** | Coherent world graph and rough major geometry; all 64 continuous camera/action segments over the original audio | Entire sequence and camera direction match. No missing carriage, award, crew, newspaper, measurement, parasol, fall or explosion beat. Render a lightweight animatic, not a CPU-heavy finished export |
| **5 — Asset production** | Source-specific station, rails, cliffs, bridge construction, trains/interiors, tools and final cast | Every asset appears in its source-scale reference view; identity and prop inventory correct |
| **6 — Performance and mechanics** | All character/prop interactions, expression keys, crowd, construction, gap, buckle and coupled fall | Hands/feet/contact, attention, object parenting and source timing pass; no camera/model intersections |
| **7 — Lighting and effects** | Per-sequence grade, shadows, sky/depth, heat/sparks, smoke/headlamp, explosion and sunset | Source value hierarchy and silhouette remain readable; lighting does not conceal mismatched models |
| **8 — Review exports** | Low-cost encoded clips, time-locked side-by-side reviews at source PTS, then complete preview movie | Review actual moving clips with original audio, not only isolated images or a software-rendered live canvas |
| **9 — Final finish** | Full 720×1280/30 fps picture, original AAC stream-copy mux, full decode and audio packet audit | Every frame decodes; correct duration/PTS, complete ending, unchanged AAC; no unreviewed revisions since visual approval |

No full-resolution final render starts automatically after a few mathematical tests. Failed visual/performance gates stop the pipeline. Do not keep exporting a rejected version.

## 9. Technical implementation and validation

### Fresh code boundary

The new `railroad-studio` currently contains source-analysis/planning tools and a **reference-only workbench**. It contains no replacement `video.js`, old character rig, old world builder, old storyboard camera coordinates or old render pipeline.

For production, use a clean, attributed copy of the specified **3D Video Studio** upstream as infrastructure, not the discarded adaptation. The upstream checkout remains available under `.cache/3d-video-studio`. Keep the separate decoy engine untouched. Wrap the production renderer behind a small adapter, keep all new volumetric/world geometry in a coherent depth pass, and verify character/world occlusion explicitly before reusing any stylized overlay functionality.

### Planned module boundaries

- `assets/`: newly made source-specific character artwork, materials and geometry.
- `world/`: shared geographic anchors, rails, construction, station, train/interior transforms.
- `rig/`: graphic face, body, limbs, attention and prop/contact constraints.
- `animation/`: named, deterministic action/expression/mechanical tracks.
- `editorial/`: 64 time-bounded camera/action segments with explicit continuity/transition metadata.
- `render/`: separate lightweight review and final image-sequence/encode pipelines.
- `qa/`: evidence-linked visual comparisons, geometry/contact checks, seek checks and actual final-file/audio verification.

These modules are **planned**, not already implemented.

### Performance and playback

- Profile one real character/rail slice first; record median and worst frame times and shader compilation stalls.
- Precompile shaders, instance repeated sleepers/ballast/lamps, batch static structure, reuse geometry buffers, and bound updates to moving regions.
- Avoid rebuilding every limb tube and rail normal for every actor across the whole world every frame.
- Use explicit review detail levels; never reduce final quality invisibly to claim smoothness.
- For visual review, prioritize an **encoded animatic/clip** with normal video playback. A heavy live WebGL scene is not equivalent to a finished video player.
- Preview and final render must match at known times within a documented quality mode. Render mode cannot silently use another model or scene.
- A slow live renderer must show an honest warning or pause/buffer, never let audio silently advance seconds beyond the picture.

### Quality gates

1. **Source/style gate:** character and environment actually resemble the source.
2. **Composition gate:** overlay/wipe comparisons of key frames show the same subject sizes, horizon, rail axis and intentional crops.
3. **Action gate:** camera motion, poses, prop contacts and attention match the reference in moving clips.
4. **Continuity gate:** the same worksite/joint/route/coach is reused; no unexplained state reset or teleport within a source move.
5. **Technical gate:** finite transforms, stable local rail spacing, attached limbs/props, coherent depth, seek determinism, no runtime/network errors.
6. **Playback gate:** real play/pause/scrub/audio tests across scene boundaries; clock drift measured, not inferred from still captures.
7. **Delivery gate:** completed-file decode, PTS/duration/frame coverage, AAC packet equality, first/last content, no partial file advertised as final.

**Initial review targets (proposed acceptance tolerances, not measured results):** after exact source boundary annotation, aim for edit/key-contact timing within one source frame; main head/subject centres within roughly 3% of the frame dimensions; and principal subject size within roughly 5% of the corresponding source box. Use source-aligned overlays to judge these. Any intentional departure is recorded, and passing the numbers cannot excuse a visibly wrong pose, silhouette or action. Refine thresholds on the opening slice before applying them to every segment.

The first three gates are not replaced by unit-test counts. Image similarity metrics can support comparisons, but differing texture detail and cartoon faces require human review.

## 10. Audio and delivery specification

Keep `output/railroad-remake/audio/railroad-original.m4a` as the locked mixed soundtrack. The retained WAV is for editing/analysis only. The word-timing JSON is ASR-derived context and must not override original spelling, speech or frame timing without listening.

Planned final delivery is **720×1280, 30 fps, H.264, original stereo AAC**. Approximately 1,958 output frames cover the 65.258186-second container/audio duration; the exact final time-base/padding is validated during mux. The source has fewer decoded pictures than nominal container coverage, so end holds must be documented rather than inventing content or truncating speech.

Use a completed picture plus `-c:a copy`; compare all encoded AAC packet payloads before publishing the final filename. Keep intermediate images/caches/movies under ignored output storage. Preserve editable source, asset provenance, scene annotations, captions where verified, and QA reports in the project.

## 11. Current deliverables and next executable step

**Completed now:** reset, source/audio re-verification, chronological frame evidence, 32 detailed observation records, 128 sampled source pictures, 64 review windows, production plan, and a new workbench showing **only the original reference and the plan**.

**Not completed:** new character proof, new world, new animation, animatic or finished recreation. The workbench must never be mistaken for a remake.

**Next step:** finish boundary/composition annotations and produce the engineer style/pose proof and opening 1.83-second vertical slice. Only proceed to the entire-film layout after those visibly match the original. This avoids repeating the failed pattern of writing a full procedural world first and checking resemblance afterward.

---

## Appendix — source-linked scene register

The register below is generated from `scene-plan.json`; precise sample links and four-frame contact sheets are available in the reference workbench.

| # / interval | Source beat | Camera and framing to match |
|---|---|---|
| 01 · 0.00–1.83s | **Sawing the gap** — Engineer leans over the running rail and strokes a frame saw; sparks at steel contact. A locomotive waits directly behind. | Low rail-axis perspective; engineer large left of centre; rail converges into locomotive headlamp. |
| 02 · 1.83–3.77s | **Thirty-nine-foot rail** — Engineer straightens while the camera reveals the length of the rail and the train passes close to the route. | Pull/orbit along the same track; preserve the source rail direction and foreground train wipe. |
| 03 · 3.77–7.37s | **Two unfinished bridge fronts** — Camera reveals competing work fronts and large suspended construction structures over a deep blue void. | Large-scale moving reveal, then approach the near crane/work front; unfinished tips and depth both readable. |
| 04 · 7.37–8.47s | **Worker above the abyss** — A worker occupies the end of a narrow projecting beam; camera reveals the fall beneath him. | Travel toward beam tip, then pitch down into the canyon. Timber/bolts occupy foreground. |
| 05 · 8.47–11.70s | **Winner takes the contract** — Fly across the plateau into the station/hall; reveal a top-hatted magnate in front of a pyramid of gold bars and money bags beneath FIRST LINE IN GETS IT ALL!. | Exterior approach resolves into a treasure-display portrait: magnate right of centre, money bag on a small foreground table, gold pyramid behind; banner overhead. |
| 06 · 11.70–13.50s | **Young engineer and older crew** — Engineer and three older men sit on a timber over a safety net. They are distinct people, not repeated passengers. | Oblique group portrait: engineer on screen right, older workers to the left; cliff recedes behind, void beneath. |
| 07 · 13.50–15.67s | **Boss notices the opening** — Boss stands over the joint and leans his head/body down to inspect it; engineer remains behind. A literal finger being inserted is not established by the sampled images. | Move from a readable standing boss to rail-height inspection while keeping the same physical joint. |
| 08 · 15.67–17.20s | **A finger-width objection** — Boss rises from inspection and objects to the joint; finger-width is the narrated comparison, not proof of an on-screen finger insertion. | Continue the inspection move, then lift framing; no reset to a second enlarged rail model. |
| 09 · 17.20–19.40s | **Purple-faced anger** — Boss turns purple, gestures angrily and emits cartoon steam beside the head. | Medium portrait with recognizable cliff/poles; source is a flat-faced cartoon, not a bulging-eyed sculpt. |
| 10 · 19.40–21.67s | **Engineer refuses** — Engineer answers the boss beside the same track opening. | Conversation two-shot/reverse attention; preserve source left/right relationships. |
| 11 · 21.67–24.13s | **Competing line construction** — Worker bends to lower/place a rail; crane rigging and top-hatted owner appear on the structure. | Camera follows work-front rail action, keeping suspended rail and worker hands legible. |
| 12 · 24.13–26.17s | **Perfect end-to-end rail** — Rail-level camera passes the flush steel ends, then widens to the proud top-hatted owner and construction crew. Any hammer/weld spark event remains unconfirmed in these four samples. | Very low glide along aligned steel ends, then reveal worker/owner. |
| 13 · 26.17–28.53s | **Smooth luxury carriage** — Push from rich carriage/window into the interior; relaxed passenger sits holding a white cup. | Window-to-interior push; medium/full seated figure rather than an extreme head crop. |
| 14 · 28.53–31.17s | **Rattling wooden coach** — Through an arched coach window, a bowler passenger jolts with a blue enamel mug; drops/splashes move with the rattle. | Exterior medium window portrait; keep arch, sill and coach wall in frame. |
| 15 · 31.17–33.53s | **Clickety Clack headline** — Reader holds a designed newspaper, then lowers it to reveal reaction. | Frontal push under the glass-and-iron station roof; keep headline and train drawing readable. |
| 16 · 33.53–36.07s | **Passengers change services** — People migrate across the concourse under station signage toward the successful quiet service. | Lateral pan/travel through station circulation; match source crowd direction and roof/masonry scale. |
| 17 · 36.07–38.30s | **Return to the worksite** — Reveal the green open toolbox/workbench, calendar, thermometer and blue flag, then contextualize the engineer. | Establish the prop cluster before moving toward the joint. |
| 18 · 38.30–40.77s | **Summer clearance shrinks** — Heat is emphasized with purple/yellow along steel as the actual opening shrinks. | Camera pushes into the same joint; maintain fishplate, bolt and rail-section scale. |
| 19 · 40.77–42.63s | **May coin measurement** — Calipers and a coin demonstrate the remaining May opening. | Tight side/oblique macro: measurement jaws and opening are the focal plane; calendar/flag behind. |
| 20 · 42.63–44.07s | **July paper measurement** — Calipers lift; pliers/gripper introduce a thin sheet into the smaller July clearance. | Continue close-up geography; no framing reset at a manufactured sub-shot boundary. |
| 21 · 44.07–45.63s | **Boss is pleased** — Camera returns to engineer and boss at the heated joint; boss appears pleased. | Close two-person composition with boss behind/right and engineer foreground/left, as source. |
| 22 · 45.63–47.97s | **Even your gaps** — Boss leans in to taunt the engineer while pointing/using the cane near the track. | Continue two-shot and lean, keeping faces and cane inside frame. |
| 23 · 47.97–49.93s | **Compressed rival track** — Travel along the rival line as heating/compression becomes apparent. | Low rail-axis perspective, long deck and ornamented railing/lamps converge in depth. |
| 24 · 49.93–51.47s | **Track begins to protest** — Groan/stress builds at rail level as purple/yellow heat emphasis travels along otherwise still-aligned steel. | Skim the rail and keep an unobstructed track axis. |
| 25 · 51.47–54.40s | **Owner relaxes under parasol** — Approach the top-hatted owner reclining under a striped umbrella beside drinks; at the end he startles, throws up his arms and the hat lifts before the next dissolve. | Track approach resolves into a readable chair/owner/umbrella composition. |
| 26 · 54.40–56.00s | **Engineer knows why** — Return to satisfied engineer before the last clearance closes. | Close portrait at recognizable cliff worksite; preserve face scale from the source. |
| 27 · 56.00–57.83s | **Last opening closes** — Camera descends toward the final clearance; heat/steam accents accompany closure. | From engineer toward ground-level joint; no huge face filling the frame during the descent. |
| 28 · 57.83–59.40s | **Rails touch safely** — Touching rail ends resolve, then widen to the engineer sitting cross-legged in a relaxed pose beside/on the sleeper area along the cliff and telegraph route. | Lift/pull back along the original route with recognizable landmarks. |
| 29 · 59.40–61.57s | **Sunset bridge approach** — Two arch/truss bridges span the canyon in warm late light; a steam train approaches. | Wide establishing angle then move toward the rival track and oncoming locomotive. |
| 30 · 61.57–63.00s | **Locomotive meets S-buckle** — Rails kick sideways into a strong S ahead of the head-on locomotive; sparks and fasteners fly. | Low/head-on approach with S-shape readable before the locomotive covers it. |
| 31 · 63.00–64.40s | **Train tips over the bridge** — Side/wide view: locomotive nose falls vertically; coupled coaches hang in a chain. Bright fire erupts before this beat ends (already visible by 64.333 s). | Side view clears the trestle enough to read the nose-down silhouette and coach chain. |
| 32 · 64.40–65.26s | **Explosion and final reaction** — Continue the already-started fireball into the final foreground reaction; boss’s hat flies off. The explosion does not begin only at this beat boundary. | Foreground two-person reaction on wooden platform with explosion centered behind and source-like warm lighting. |
