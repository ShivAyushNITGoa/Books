# Universal animation toolkit: selector and implementation direction

**Status: working planner + implementation specification, not a finished universal editor.**

The existing Three.js filmmaking toolkit remains supported. This extension adds a runnable question-to-workflow planner, an explicit capability boundary and a file-level research ledger. It does **not** install thirty render engines, automatically generate scenes, certify upstream code, or claim that the exhaustive source audit is finished.

## Use the guided selector

From `Animations/`:

```sh
npm run animations -- plan --questions
npm run animations -- plan --interactive
npm run animations -- plan docs/universal/example-answers.json
```

The interactive command asks twenty-one questions in order. File mode takes the same answers as strict JSON. `previewAudio` accepts `silent`, `with-audio` or `ask`. Older files omitting it default to `ask`, never to an assumed permanent preference. It rejects unknown fields and invalid values. Both return an **advisory JSON plan**, without installing dependencies, rendering media, making network calls, writing approvals or modifying a project. Interactive mode needs an open terminal; use file mode in automation.

Copy [example-answers.json](example-answers.json), edit it, and run the last command. Do not pass the answer file to `render`: it is not a `project.json`. The current engine's `project.style = dimensional|studio` is a legacy starter choice; it does not encode the independent appearance and dimension selections below.

### What you select independently

| Axis | Choices / meaning | Why independent |
|---|---|---|
| Content | Explainer, lesson, story, comedy, podcast, product demo, documentary, music visual, social short | A documentary can contain diagrams and dramatized scenes |
| Dimension | 2D, layered 2.5D, volumetric 3D, hybrid, live action | Camera perspective alone does not make a flat actor volumetric |
| Appearance | Stylized, sketch, technical, minimal, painterly, kinetic typography, photoreal | Sketch can be 2D strokes or a 3D line-render treatment |
| Pace | Slow, medium, fast | Not the same as changing fps or speeding up narration |
| Tone | Serious, friendly, funny, dramatic, reflective | Educational and funny are compatible, not competing modes |
| Presentation | Character, diagram, typography, screen, interview, mixed | One film may change presentation shot by shot |
| Delivery | Length, vertical/landscape/square, language, caption mode | Delivery geometry does not dictate narrative tone |
| Preview audio | Silent, with audio, or ask | Chosen for each review, independently of final narration |
| Audio source intake | Supplied full mix, VO only, separate stems, creation, hybrid or none; independent provided/record/generate/internet/library/procedural origins | Source acquisition is not a preview preference or an implemented importer; [details](../AUDIO_INTAKE.md) |
| Voice/sound | Recording/synthetic/none, voice-only/SFX/music | Music alone is not a substitute when narration was requested |
| Resources | CPU, integrated GPU, dedicated GPU, remote worker; quality; offline requirement | A high-end style choice cannot manufacture hardware or network access |
| Rights | Cleared or pending | A rendering capability is not permission to use an asset or voice |

The CLI planner has one main value per axis. The [planning workbench](../WORKBENCH.md) now supports independent shot-level overrides through intent v1. Multiple tags per axis, scene-level visual editing and a drag-and-drop timeline remain future work.

## From answers to work

1. **Audience and purpose:** What should someone understand or feel? Who is it for? What facts, duration, format and constraints apply? Write a topic brief; approve it.
2. **Script and tone:** Review text and beats using text feedback, a silent animatic or an audio preview according to this request. Decide where humor is appropriate and what cannot be simplified.
3. **Visual bible:** Choose appearance, spatial treatment, actors, palette, type, camera vocabulary and asset sources separately. Record rights and identity constraints.
4. **Look:** Review representative stills for style, legibility and character identity. A style still is not a timed script-feedback film.
5. **Storyboard and voice preparation:** Assign beats to shots, backends, cameras, actions and sound intentions. For audio previews prepare the requested narration and/or sound, correcting measured word boundaries when speech is used. For silent blocking, label estimated timing honestly.
6. **Preview choice:** Confirm **silent or with audio** for this request; ask only if unspecified. Both are valid feedback modes. Render the chosen low-resolution version with selected captions. Watch either mode and listen when audio is requested. Never present silence or a buzz as requested narration.
7. **Final voice:** Approve the final performance and timing. This is the existing ordered `voice` gate; it does not mean narration first appears after preview. If performance/timing changes, retime and reapprove affected earlier gates rather than leaving stale evidence.
8. **Build:** Freeze source and dependency identities, validate seek determinism, inspect heavy frames, contacts and text, and approve full rendering. A plan alone cannot satisfy this gate.
9. **Delivery:** Render/mix, full-decode and audio QA, watch/listen end-to-end, fact/rights/accessibility review, then a named human approves this exact build.

**Current capability boundary:** root `render --audio silent|narration|mix|soundtrack` supports silent feedback, voice-only, narrated full mix or non-speech music/SFX. Narration/mix require measured speech/words; soundtrack does not create or require them. See [preview usage/tests](../PREVIEWS.md). Ask if unresolved; never substitute silence for requested audio. Final voice/QA gates are unchanged.

## Backend selection: recommended is not installed

| Need | Planner route | Actual availability here |
|---|---|---|
| Stylized volumetric actor/explainer | `dimensional-three` | Existing backend, authored scene required; default materials/rig only |
| Layered illustration/sprite depth | `layered-three` | Manual adaptation; studio alternate is not a universal parallax importer |
| Minimal/technical 2D vectors | `canvas-2d` | Implemented native circle/rect/line/Latin-text lane; [contract and real diagnostic](../CANVAS_2D.md) |
| 2D sketches, vector characters, painterly illustration | `canvas-2d` plus future brush/rig work | Unsupported appearance remains blocked; the current vector starter is not a substitute |
| Semantic maths/technical diagrams | `manim` | Proposed specialist integration; voiceover/bookmark ideas researched |
| Typography and layout-heavy motion | `html-motion` | Proposed specialist integration; seek/readiness/audio adapter still needed |
| Complex/premium or photoreal 3D | `blender` | Proposed DCC workflow/worker; no Blender adapter installed |
| Mixed 2D/3D/footage | `shot-compositor` | Proposed orchestration and conformance layer |
| Filming, interviews, recorded podcast | `live-action-editor` | External capture/editing workflow; toolkit is not a nonlinear video editor |

Selection is conservative routing, not a quality score or feature guarantee. Tone and pace never silently override dimension or appearance. `premium` 3D routes to a DCC candidate; changing tone from serious to funny does not switch renderers. Existing 3D support still needs authored materials for sketch/painterly/type treatments. Photoreal 2D needs appropriate cleared imagery; choosing the label does not generate it.

Example combinations:

- **Funny educational sketch:** lesson + 2D + sketch + medium + funny + diagram. Manim/Canvas inserts; illustrate one causal concept per beat and leave joke pauses. Proposed integration.
- **Serious engineering explainer:** explainer + 3D + technical + slow + serious + character. Existing Three lane plus authored labels/diagram inserts. Check contact, scale, occlusion and reading holds.
- **Fast social story:** social short + 2.5D + stylized + fast + dramatic + mixed. Layered-shot adaptation, short but motivated cuts; never obtain pace by making captions unreadable.
- **Reflective podcast:** podcast + live action + minimal + slow + reflective + interview. Consented isolated speaker tracks, transcript edit, multicamera/conversation pacing, measured captions and final listening.
- **Premium mechanism breakdown:** explainer + 3D + photoreal + medium + serious + diagram. Blender/DCC proposed; exploded-view constraints, material references, passes and conformance required.

## Resource and processor planning

The planner reports **arithmetic work**, not invented performance benchmarks:

- Timebase remains **30 fps**. Requested seconds round to integer frames; both requested and conformed durations are reported. Duration up to one hour is planning support, not a tested export limit.
- Delivery presets are 1080×1920, 1920×1080 and 1080×1080. The historical template/manifest must be authored and validated for the selected geometry; planning a shape does not rewrite it. Suggested preview geometry is one third in each axis.
- One 1080×1920 RGBA frame is 8,294,400 bytes (~7.91 MiB); 60 seconds at 30 fps is 1,800 frames, ~13.90 GiB if all raw RGBA frames were retained. **Do not retain them all in RAM.** This is not the encoded MP4 size or total RAM requirement.
- Start with **one worker**. CPU-only/browser software rasterization may be slow; integrated GPUs share system memory. Dedicated GPUs help only tasks using them. Remote workers need pinned environments, protected footage/voice and a transfer/storage budget.
- Scene evaluation, layout, frame serialization, audio DSP, encoding and model inference can use different processors. GPU rendering does not imply GPU encoding or GPU alignment. Check the actual backend configuration.
- Benchmark representative and heaviest shots after warm-up at the chosen quality/resolution/effects. Record setup time, sustained seconds/frame, peak RAM/VRAM and encoding/mixing/full-decode time. First/middle/last frames alone can miss expensive intervals.
- Optional answer field: `"calibration": {"secondsPerFrame": 0.5, "fixedOverheadSeconds": 10}`. This reports `ceil(frames × measuredSecondsPerFrame + fixedOverheadSeconds)` for an **already measured matching configuration**, not a measurement by this tool. Do not divide by arbitrary worker count or extrapolate browser timings to Blender. Include all measured fixed costs; unmeasured authoring, voice, revisions and review are excluded.
- Reduce draft pixel count, expensive shadows, stroke simulation or texture sizes before adding parallel workers. Recheck representative delivery-resolution frames before final approval.

Offline mode is a requirement to satisfy, not a connectivity test. Prefetch permitted pinned dependencies explicitly. Recorded narration is the safest offline fallback; synthetic narration requires a locally available appropriately licensed model and consented voice. Do not silently send scripts, recordings or unreleased media to services.

## Proposed architecture and contracts

Keep the root pipeline as coordinator, not an ever-growing renderer-specific film script:

```text
answers → validated intent → capability resolver → editable shot plan
                                     ↓
             Three | Canvas | Manim | Blender | footage adapter
                                     ↓
                 conformed shots + measured voice/words
                                     ↓
                    compositor / audio / captions
                                     ↓
                    QA evidence → human approval
```

### 1. Intent and shot model (v1 planning contract implemented)

The [v1 production intent contract](../INTENT.md) now validates audience/goal, global answers, contiguous integer-frame shots, independent shot overrides, explicit backend choices, asset declarations/rights and acceptance criteria. `npm run animations -- intent docs/universal/example-intent.json` resolves it without rendering. Detailed camera/action/style-token/voice-asset authorship remains open; scoped explicit draft scaffolding is now available. Keep duration ownership in one timeline; do not introduce independent floating-point clocks per adapter.

Planner answers, production intent and executable `project.json` remain separate contracts. Explicit [draft migration](../MIGRATION.md) now creates an unapproved source-only English dimensional/stylized or Canvas/minimal-technical scaffold, preserving unresolved requirements. Arbitrary intent-to-authored-scene generation is not implemented. Do not loosen validators or treat migration as approval.

### 2. Capability registry (v1 declarations implemented; adapter proofs pending)

[`capabilities/backends.json`](../../capabilities/backends.json) now records eight backend declarations with actual/proposed status, dimensions, timebase, known limits, implemented audio modes, dependencies, evidence paths and limitations. The planner uses this registry and the intent resolver reports incompatibilities without substitution. Detailed per-adapter language/material/color/performance proofs remain pending.

As integrations arrive, each backend must declare supported dimensions, effects/material constraints, typography/shaping/languages, seek behavior, alpha/color convention, audio/caption responsibilities, runtime/dependency pins, hardware requirements, license notices and **tested** limits. Distinguish `proposed`, `implemented`, `tested` and `accepted-for-this-build`. A recommendation is not availability; a unit test is not visual acceptance.

The resolver must explain unsupported combinations, offer explicit alternatives and ask before substitutions. Never silently replace a requested volumetric actor with a sprite, or a recording with synthetic speech.

### 3. Adapter boundary (proposed except current browser adapter)

- Load a versioned shot/asset manifest and report readiness or a structured error.
- Evaluate frame **N** independent of the order of previous calls. Pin randomness, fonts, animation clips and external resources. Avoid wall-clock animation and network-dependent frame readiness.
- Export at canonical frame index with explicit geometry, alpha/color settings and source identity. Adapters may output frame sequences or conformed clips; validate both.
- Return inspection data and explicit missing capabilities. Test `N → 0 → N`, repeats and start/end boundaries. Async loaders must finish before capture; a fixed sleep is not readiness.
- Keep narration/word alignment authoritative in the coordinator. A diagram bookmark or lip cue derives from measured audio, not an independent estimated clock.
- Isolate output directories and owned temporary files; contain paths and untrusted scene inputs. Do not execute upstream setup scripts or skill instructions automatically.

### 4. Scheduling and recovery (proposed)

Fingerprint shot source, assets, dependency lock, adapter version, seed, settings and voice dependencies. Resume a chunk only when every relevant identity matches and its encoded frames decode correctly. Define camera/effect handles and avoid seams at chunk boundaries. Allocate worker memory from measured peaks, apply backpressure, record failures and bound retries. Current root fingerprints and approvals are a useful foundation, **not** an implemented multi-backend resumable render farm.

### 5. QA and acceptance

Retain existing root contract/hash/finite-geometry/full-decode/audio tests. Add backend seek and conformance fixtures, multilingual text tests, caption line/reading holds, audiovisual sync, identity/contact/occlusion review and explicit reference criteria. Numerical checks do not prove humor, pedagogy, acting or aesthetics. Final watching/listening and rights/fact review are separate evidence types. No stored historical approval may authorize a new build.

## Implementation order and exit criteria

1. **Selectable preview audio — implemented:** silent, narration-only, full mix and non-speech soundtrack modes pass real synthetic browser/mixer/codec/QA tests, including empty/invalid sound rejection. Actual speech/listening acceptance remains separate.
2. **Intent/capability contracts and scoped draft migration — implemented:** strict intent/registry, explicit backend preservation and English dimensional/stylized or Canvas/minimal-technical draft generation now pass tests. Broader adapters/styles/languages, semantic content authorship and detailed performance proofs remain open.
3. **2D diagram/type specialist:** integrate one backend at a time with fixed dependencies, readiness, absolute-time behavior, conformance and narrated fixtures. Avoid installing every researched tool at once.
4. **Actor depth:** richer rigs, expressions, turns, hands, mouth cues and stairs/contacts; use reference scenes and human acceptance rather than just finite-number tests.
5. **DCC and chunk workers:** optional Blender adapter with pinned environment, source-bound recovery and representative measured budgets.
6. **Guided UI:** build on the same validated question/resolver model; editable shot overrides and explicit unavailable capabilities. No web wizard currently exists.

## Research and current audit coverage

- [Landscape comparison of 30 repositories](../research/2026-11-25-code-video-landscape.md): targeted comparative research, not an exhaustive file audit.
- [Audit method and exact progress](../../research/audit/README.md): complete pinned path inventory and separately recorded per-file semantic reviews.
- [Motion-skills first bounded audit](../../research/audit/reviews/iart-ai--motion-skills.json): all eight non-media files reviewed statically; two GIFs excluded. The hub links many separate packs—it does not contain all those implementations.

No upstream project was installed or executed for this extension. No third-party source/media/dependency tree was imported into the active engine by that research extension. Subsequent original Canvas and cataloged-media work is documented separately in the [work queue](../ROADMAP.md). Research metadata and this original planner/specification do not change inherited source licensing. See [LICENSE_STATUS](../../LICENSE_STATUS.md).
