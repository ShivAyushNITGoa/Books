# Implementation and audit work queue

Updated 2026-11-25. This is a durable continuation queue, not a claim that every task is complete or a background worker is running. Work stays under `Books/Animations/` on the current Arena branch. No new repository or submodule is needed.

## Completed checkpoints

| ID | Work | Evidence / boundary |
|---|---|---|
| P1 | Guided CLI selector with independent style/dimension/pace/content/tone/resources | [Selector/specification](universal/README.md), strict JSON and interactive tests; advisory, not scene generation |
| P2 | Per-request preview audio choice, with silence remaining valid | Planner and root `render --audio silent\|narration\|mix`; [usage](PREVIEWS.md) |
| P3 | Narrated preview capture/mixer/mux/QA without granting final approval | [Real synthetic preview test](evidence/preview-audio-pipeline.json), missing audio/silent voice/source/duration/overwrite/cleanup rejection |
| P4 | Final approval/codec/mixer regression after preview integration | [Real synthetic final test](evidence/synthetic-final-pipeline.json); test-only gates removed, not human acceptance |
| P5 | Versioned intent, shot overrides and explicit capability registry | [Intent contract](INTENT.md); six tests cover schema, assets, unsupported combinations, declaration evidence and CLI; automatic project migration remains pending |
| R1 | Original 30-repository targeted comparison | [Landscape](research/2026-11-25-code-video-landscape.md), not exhaustive semantic review |
| R2 | Complete pinned path inventory for original 30 repositories | [Ledger](../research/audit/README.md): 67,379 blobs plus 6 unexpanded submodule references |
| R3 | First bounded whole-text repository review | motion-skills: 8 source files reviewed, 2 media files excluded; separate linked packs not covered |
| R4 | Additional implementation-path batches | 4 JavaScript utility files plus 10 Hmzbo install/render/preflight/metadata files; remaining files pending |

## Pending implementation, in order

1. **Intent-to-project migration and adapter-specific proofs.** V1 intent validation, shot overrides and declared capability registry are implemented. Next create deliberate migration into authored scenes, preserve unsupported selections as issues, test style/dimension/language constraints and measure per-backend resource limits. Keep `project.json` and all approval gates strict; declarations are not blanket runtime certification.
2. **First 2D diagram/type adapter.** Select one backend after safety/license review. Implement readiness, absolute-time seeking, seeded randomness, geometry/color/alpha/frame conformance, captions/audio ownership and narrated/silent fixtures. No renderer should be installed solely because it appeared in the landscape.
3. **Non-speech audio preview path.** Music/SFX-only feedback without voice is a valid preference, but the current root mixer still requires narration. Implement explicit non-speech routing/mastering rather than fabricated speech; test empty/silent sound and missing requested audio. Do not change final narration gates casually.
4. **Richer characters and motion.** Expressions, hands, turns, stairs/support contact, mouth cues and identity continuity; visual reference fixtures plus human acceptance. Finite matrices are not contact proof.
5. **Optional Blender/DCC adapter and resumable workers.** Environment pins, safe local control, source/asset/dependency hashes, bounded workers/backpressure, exact chunk boundaries and decode-verified recovery. Benchmark representative scenes before estimating production throughput.
6. **Guided UI and shot-level editing.** Reuse validated intent/resolver; display unavailable capabilities and give users independent choices. No drag-and-drop timeline/web wizard currently exists.
7. **Creative/runtime acceptance.** Resolve existing cropped demo sign, review gait/contact/occlusion, test delivery geometry and multilingual shaping/alignment, and watch/listen to an actual authorized narrated film. Synthetic tests are not substitutes.

## Pending exhaustive research

Current exact progress is machine-readable in [progress.json](../research/audit/progress.json): **22 semantically reviewed files; 54,113 source entries pending; 6 unexpanded submodule references.** The three additional candidates (PixiJS, Reanimate, Rive) are discovery-only and not in that denominator.

Next batches should finish bounded production-path reviews before expanding scope: remaining JavaScript skill templates/references, Hmzbo preflights/shader/export internals and small character/production repositories. For each file retain role, contract, risks, reuse and verification notes tied to its pinned commit/object. Review linked dependencies and submodule contents separately. Large trees require subsystem batches; no inventory or automated summary can mark them understood.

No upstream project has been executed as part of this static audit. Preserve media/binary exclusions, source rights and the distinction between actual tests, static review and human acceptance.

## Publication blocker

The planner/audit update was committed locally as `3cbd35f`. Direct GitHub pushes failed with `gnutls_handshake() failed: The TLS connection was non-properly terminated`, including an HTTP/1.1 retry. This is a transport failure, not a reported authentication failure. Later local commits must also be pushed to **only the current branch** when connectivity works. Never report publication as successful until `git push` succeeds; local commits and workspace changes remain saved in Arena.
