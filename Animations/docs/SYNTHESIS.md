# Deep synthesis: building a better film from both codebases

## Repo-specific source selection

[Practical bundle selection](../research/audit/BUNDLE_SELECTION.md) maps 12 existing source-backed findings to active audio/contracts/render/assets/QA modules. Prioritize narration timing validation, font/media readiness, owned exporter lifecycle and audio-preserving assembly. Keep optional codec/viseme/rig engines behind adapters and whole editors/vendor/cloud/style galleries out of the default payload. Reproducible path triage reduces 54,232 required inventory entries to 1,850 inspect-first paths (306 reviewed / 1,544 unread candidates), 6,431 support, 40,629 defer and 5,322 holds; it does not change review credit or certify utility of unread paths.

## New usefulness register: 26 more source files; 50,000 target still open

The [usefulness register](../research/audit/USEFULNESS.md) exposes exact reuse/risk/verification prose for all 852 actual reviews and explicit useful/unsuitable/required-change decisions for the 26 new caption/preload/font/licensing boundaries. Useful patterns: font load/render-readiness accounting, stable idempotency across retries, finite deadline/body-cleanup concepts and subtitle text/unit roundtrips. Unsuitable direct reuse: implicit provider uploads outside CI, unawaited async rejection assertions, production telemetry/account tests with credential-like literals, brittle network-message matching and suffixes/capability probes mistaken for actual readiness or rights. No upstream tests/services/fonts/models were executed/acquired and no key-like values were used/copied into notes. The 53,380 pending source/text entries remain unknown, not automatically scored; current pinned code-candidate scope is below 50,000 under the explicit heuristic. Independent creative choices, script-only planning, per-request audio and final voice/approval gates remain unchanged.

## Previous static evidence: voice/transcript imports (first 84 of 5,000)

The [84-file review](../research/audit/VOICE_IMPORT_REVIEW.md) distinguishes permissive provider-format recognition, timed caption cues, repaired ASR endpoints and display-split tokens from **measured script-matched words**. Require fresh owned process outputs (not shared `tmp.json`), exact model hashes/rights, committed cache transactions, explicit input sample clocks/channels and actual abort/resource cleanup. Shared model-host overrides are not isolated providers. No Whisper/TTS/model execution or audio-import adapter is delivered; script-only remains staged planning with real generation/decode/alignment/listening still pending. At that checkpoint: **84/5,000 new reviews and 0/1 additional child completions**, not exhaustive completion; use the live campaign for later additions. The resumable verifier preserves this distinction instead of counting queue entries as work done.

## Previous static evidence: Remotion boundaries

The [500-file boundary review](../research/audit/REMOTION_BOUNDARIES_REVIEW.md) adds pinned per-file contracts/risks without installing another engine. Preserve exclusive temporary/output ownership, real cancellation, parsed URL origins, finite media bounds, distinct presentation/decode clocks and browser-state restoration. Types, wrappers, fixture names, codec-support probes and nonempty output files are not runtime or audiovisual acceptance. Existing provider-neutral script-only audio preparation remains advisory: generation, decode, measured alignment and listening still need execution and approval. No upstream license, model, voice consent or media rights are inferred from a test key. At that earlier checkpoint, 53,490 source entries and five gitlinks remained pending; use the current campaign and ledger for live coverage. The additional child is still blocked.

## 1. What is actually different?

Books is a collection of authored productions plus several evolving engines. 3D Video Studio is closer to a reusable shot-building kit with an explicit creative approval process. The important difference is not simply “one has better animation.” They optimize different levels of filmmaking.

### A. The Books process

1. Interpret a particular script and its physical world.
2. Build project-specific geography, mechanisms, props and volumetric cast.
3. Author absolute-time motion, camera targets, work actions and visual explanations.
4. Assemble measured narration, chapter timing and layered overlays.
5. Render with guarded production tools, often backed by project-specific contact, coverage and delivery tests.

**Result:** spatially coherent, bespoke explanatory films. An ocean basin, historical mechanism or electrical system can remain connected while the camera changes scale. The dimensional actors have actual pale rounded heads, bean-like torsos, attached facial features and tubular limbs; two-bone IK and distance-driven foot motion are concrete strengths.

**Cost:** several generations of character/style contracts coexist. Some earlier approaches were rejected; they must not silently become the default. Repeated project-specific rigs and camera code are expensive to migrate. An impressive old project with frozen approvals does not prove a new scene is correct. Several source-only projects need omitted media or exact legacy dependencies.

### B. The studio process

1. Choose a topic through story-shape and hook worksheets.
2. Approve script, visual bible, cast, color roles and differentiated sets.
3. Approve a representative look and reusable dressed location.
4. Build shots through one stage/shot API, captions and transitions.
5. Replace estimated words with measured voice timing.
6. Add synthesized SFX, ambience and score, duck music to words, master to loudness/peak targets.
7. Run reference/video/look/geometric diagnostics.

**Result:** reusable rooms, vehicles, wardrobe, hairstyles, props and a standardized compositor make new short-form scenes faster to author. Guidance demands visible light sources, readable staging and story-motivated props rather than a generic gray box.

**Cost:** its stylized sprite-faced cast is not equivalent to Books’ volumetric head direction. The film CLI, HTTP routing, FPS assumptions, word extrapolation and some QA exit/threshold behaviors needed hardening. Source worksheets describe a process but cannot enforce artistic decisions. Sophisticated postprocessing can conceal or amplify staging problems and is costly on a software GPU.

## 2. Selection matrix

| Concern | Best contribution | Integration decision |
|---|---|---|
| Physical world continuity | Books’ connected geography/mechanisms | Keep project world builders and historical productions as reference; author connected scenes, not unrelated slide cards |
| Primary cast | Books’ volumetric actor/IK/gait | Extract one rig with explicit dependencies, migrate to a single Three version, put it into studio scenes |
| Alternate stylization | Studio cast variation, hair/wardrobe, face/expression system | Keep as an explicit `studio` treatment, never silently overwrite the dimensional default |
| Set productivity | Studio rooms/highway/cars/props and shared approved set pattern | Reuse the stage and room compositor; default template uses a dressed lobby, not a blank cube |
| Camera | Books’ absolute-time directed paths plus studio track/mark API | Author motivated shot-specific moves; common seekable contract, no generic mandatory orbit |
| Creative process | Studio staged approvals plus Books latest style/frozen-original discipline | Nine ordered attributed gates, evidence/source hashes, historical originals kept immutable |
| Narration | Books measured chapter thinking + studio word/sentence editing | Real voice locked before final; reject invalid or estimated intervals; script and word text must match |
| Sound | Studio synthesized 44-sound library + score/ducking/limiter | Use real voice, validate cue names/ranges, stage sound assembly in render-owned temp directory |
| Timing | Books pure timing/retime helpers | Canonical integer 30 fps, exact frame boundaries, unchanged-original retime rule |
| Export | Books cleanup/backpressure/temp-output patterns | New root encoder lifecycle: awaited backpressure, error/close handling, explicit overwrite, owned temp cleanup, input fingerprint |
| QA | Both: scene marks, reference/look metrics, codec/audio checks | Separate geometry, pixels, specification, sound and human acceptance; machine failure exits nonzero |
| Reproducibility | Books lock and provenance discipline | Root npm lock; pinned source commits; SHA256/byte manifests; required curated media permitted, private media/dependencies/models excluded |

## 3. The actual combined architecture

The original combined default below remains the dimensional lane. A subsequently added [native 2D vector adapter](CANVAS_2D.md) shares the host/export/QA/gates without flattening that actor; it supports a bounded minimal/technical shape vocabulary, not all illustration styles. [Provider-neutral agent instructions](AI_AGENTS.md) apply to both lanes.

```text
                          scripts / review decisions
                                      |
project.json -- integer frames -- nine ordered source-bound gates
       |                              |
       +---- film.js + sets.js + corrected word times + real voice
                     |
          one Three.js 0.187.0 dependency
                     |
         Books dimensional rig + studio dressed world
                OR explicit studio cast treatment
                     |
       studio renderer / stage / depth-aware world passes
                     |
        engine/browser/adapter.js (draw / inspect / capture / cues)
                     |
        root CLI + isolated HTTP mounts + Playwright
                     |
       all-frame scene checks -> backpressured FFmpeg pipe
                     |
         sound cues -> procedural beds/SFX/score/ducking
                     |
            H.264/AAC final + source fingerprint
                     |
       codec/decode/blank/freeze/loudness QA -> human delivery
```

This is **not** a source dump presented as integration. The default project’s `film.js` imports the adapted `Actor` from `engine/dimensional/` and `heroSet` from the studio template. Both share one scene and compositor. Absolute-time actor updates supply locomotion, IK, facial actions and telemetry. The adapter captures that actual output, reads scene transforms, invokes studio geometry checks, obtains sound cues and replaces preview cards with measured captions when word data exists.

The byte-identical source archive is separate: `sources/`. It preserves all source files/procedures, including other Books engines, world builders, renderer patterns, editing scripts, templates, locked source and the alternate React/Next project. Those are **historical references**, not multiple competing supported top-level CLIs.

### Why not combine two Three.js copies?

Books’ vendor runtime is r170; studio’s tested dependency is r187. Different versions can disagree on shader chunks, material behavior, renderer internals and resource identities. The active extracted actor imports the root npm `three` dependency, not Books’ bundled copy. Its geometry uses the same constructors as the studio world. Original vendor sources/notices remain in the snapshot for attribution and historical reconstruction. This migration needs real browser tests; passing finite-vector tests is not sufficient.

### Why two styles but one pipeline?

A sprite-faced stylized head and a volumetric rounded head solve different art-direction goals. They are not interchangeable. The default is dimensional because Books’ latest reference direction requires it. `--style studio` is an explicit alternative for a project that approves that treatment. Both expose the same browser adapter, evidence gate, sound and export contracts. No automatic per-shot style switching is attempted in v0.1.

### Why not reuse either old film CLI wholesale?

Books’ export robustness is valuable, but its CLI binds particular classroom/story schemas and runtime requirements. Studio’s CLI binds a different shot contract and contains reviewed lifecycle/path/QA risks. Copying one into the other would be an undocumented incompatibility. The new root CLI keeps the small common responsibilities and reuses tested patterns, while preserving upstream code unmodified as reference.

## 4. A concrete filmmaking procedure

For a new 45–60 second explanatory short:

1. **Find the visual mechanism.** State what changes in the world and why a camera must see it. Use studio hook/story-shape worksheets, but reject a premise that requires unsupported facts or unlicensed material.
2. **Write a filmable script.** Every clause gets an observable action, geography change, mechanism insert or readable reaction. Do not assume the final voice speed from estimated word counts.
3. **Build one persistent world.** Borrow Books’ spatial continuity: establish location, show causal paths and keep major props in consistent positions. Reuse studio rooms/props only where they serve the story.
4. **Choose the dimensional cast and scale.** Fix silhouette, proportions, wardrobe and roles in a visual bible. Keep attached features, readable hands and true head volume. Validate support surfaces; a finite foot transform does not prove a planted foot.
5. **Approve a representative still.** Render the worst-case closeup, most occluded view and widest geography, not just a flattering isolated character lineup. Check contact, text attachment, foreground occlusion, perspective and material response.
6. **Block with integer shot frames.** Combine Books-style motivated continuous movement with studio shot marks, inserts and transitions. Do not add a dissolve merely to inflate continuity scores. Mark intended stills explicitly.
7. **Approve an animatic.** Watch changes of attention and pacing. Look for actor identity drift, sliding feet, cropped hands, face occlusion, wrong support heights and camera movement with no narrative purpose.
8. **Lock real narration.** Record/import only with rights. Run local ASR if installed, correct its output manually and compare to the script. Reject extrapolated times outside the clip. Reblock the film to the actual take; do not silently crop speech.
9. **Add motivated sound.** Reuse procedural sound where it fits, not for every visible object. Duck score to measured words, keep deliberate silences meaningful and listen on speakers/headphones.
10. **Render reproducibly.** Same exact frame sequence, same source fingerprint, encoder failures propagated, no deletion of caller-owned folders. Use preview mode for silence; final must have real audio and current approvals.
11. **Test independently.** Scene checks, codec/audio probes, decoded-frame checks, reference comparisons and listening each answer a different question.
12. **Accept delivery explicitly.** Record human decision and unresolved warnings. A metric is evidence, not a substitute for visual taste, factual review or rights clearance.

This procedure is included as reusable worksheets and ordered gates, not fabricated as completed approval for the demo.

## 5. Specific reviewed failure modes addressed

| Earlier finding | New handling | Boundary |
|---|---|---|
| Encoded `..` escaped studio mounts; malformed URI could throw | Decode safely, reject dot/backslash/NUL segments, resolve realpaths inside narrow mounts, catch request errors | Local authoring server, not a multi-user authenticated hosting service |
| QA printed failures but exited successfully | Root commands throw/set nonzero; active legacy video QA also exits on failures and includes trailing frozen run | Historical original still contains original behavior |
| Invalid/reversed/NaN ranges could appear to pass | Integer frame API rejects empty/outside/reversed ranges; studio check validates finite bounds/positive step | Low-level historical helpers are not all made strict |
| Global 30 fps on arbitrary reference video | Project contract fixed at 30; active profiler rejects non-30 fps | User explicitly normalizes reference media first |
| ASR extrapolation created negative/reversed end times | Reject poor coverage/boundary extrapolation; validate bounded intervals before writing; final validates text identity | Good timestamps still require listening/manual correction |
| Encoder/setup failures leaked lifecycle; per-segment rounding drift | Root owns temp folder and browser/server lifecycle; one whole-film frame sequence; backpressure and encoder close awaited | No interrupted-render resume or distributed farm |
| Unknown sounds were skipped; silence could flow to master | Active mix rejects invalid names/kinds/ranges, nonfinite/silent voice and mix; final audio loudness QA | Sound relevance and audible defects still human checks |
| Missing dissolve/caption dimensions or permissive detail ratios | Active comparison treats missing reference dissolves/captions as failure, tightens detail ratios | Reference tools remain supplementary, not root final gate inputs |
| Stale reports reused as approval | Per-gate source/evidence hashes, downstream invalidation, final video hash and fresh QA | Named reviewer is an audit record, not cryptographic identity |

See `provenance/ADAPTATIONS.md` for changed files. No claim is made that every inherited helper has been rewritten or visually certified.

## 6. What is intentionally not promised

- No automatic factual research, voice generation, music composition quality guarantee, ASR model download, desktop timeline UI or drag-and-drop asset manager.
- No promise that every old Books/studio project renders from source alone; 282 media/binary assets are excluded deliberately.
- No claim that all original source has an MIT license. Dependency and inherited audio notices do not license unrelated first-party material.
- No automatic reuse of old approval reports, reference measurements or locked manifests as new-film acceptance.
- No cross-machine bit-identical GPU pixels. The source/time sequence is deterministic by contract; GPU/driver/codec changes may alter pixels.
- No complete retargeting of every bespoke Books cast/world/mechanism into a universal editor. A migration map is the honest boundary; preserved source is available for later adapters.
- No completed narrated film without a chosen topic, real narration, timing correction and human approvals. The included scene is a small integration demonstration.

## 7. Migration map

- **New shorts:** `npm run animations -- init <id>`; edit `film.js`, `sets.js`, project manifest and creative documents.
- **Books actors:** use the extracted dimensional rig first. For another bespoke actor, migrate its geometry/math/world constants intentionally to root Three, provide absolute-time `update(t)`, register scene marks and test out-of-order seeks.
- **Books mechanisms/geography:** import compatible geometry into the same stage; avoid authoring a second renderer. Keep support heights, routes and camera targets in one coordinate system.
- **Studio shorts:** copy creative code from `sources/studio`, use active studio imports through `engine/`, add `project.json`, expose adapter via the root HTML, make runtime shot boundaries agree with integer manifest frames.
- **Reference analysis:** normalize to 30 fps, retain source rights, run active `studio/tools` analyses as supplementary diagnostics. Never commit the media or imply the metrics are aesthetic proof.
- **Voice/audio:** validate measured words with the root contract; keep the corrected word file with project source and voice outside versioned media; use final root sound assembly rather than an old shell setup.

The best combined system is therefore **Books’ physical authorship + studio’s reusable visual vocabulary and creative discipline + a strict reproducible delivery layer**. That combination preserves the strongest work without silently inheriting incompatible assumptions.
