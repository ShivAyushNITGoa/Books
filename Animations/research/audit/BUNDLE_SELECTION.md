# Useful sources for the Books / Animations bundle

## Recommendation

**Do not import 50,000 files into this bundle.** Keep the existing local CLI,
contracts and renderer as the execution core. Adapt the small set of useful
contracts and failure tests below; inspect optional engines behind adapters only
when a concrete feature needs them. Keep whole editors, cloud deployment trees,
vendor libraries and style galleries out of the default payload.

This is a **repo-specific selection**, not another review-count checkpoint.
There are two deliberately separate outputs:

1. **12 source-backed selections** from existing authored reviews, each with
   destination modules, unsuitable uses and acceptance criteria in
   [shortlist.json](bundle/shortlist.json). These are concepts/contracts/test
   ideas, **not 12 ready-to-import implementations**.
2. A deterministic relevance filter over **all 54,232 required source/text
   inventory entries**, with exact pinned identities and reasons. It selects
   **1,850 implementation-like paths to inspect first**: 306 already reviewed
   and 1,544 unread candidates. Relevance does not override a reviewed defect.

No upstream code was imported or executed, no new audio generator/backend was
implemented, and no source-reading credit was added by this filtering work.

## What is actually worth taking from reviewed sources

Each row is backed by the exact reviewed paths in the machine-readable shortlist.
Read their existing per-file risks/reuse notes using the commands below. Priority
1 means current production boundaries; priority 2 means optional follow-up.

| Priority | Selection / reviewed source | Fit in the current bundle | Take / do not take |
| --- | --- | --- | --- |
| 1 | Narration import — Remotion `openai-whisper-api-to-captions.ts`, `elevenlabs-transcript-to-captions.ts` | `tools/audio-plan.mjs`, `contracts.mjs`, `production.mjs` | Adapt a provider-neutral transcript/timing boundary. Require exact approved text and measured, positive, ordered, in-bounds words. Segment fallback is **not** word alignment. These converters do **not** implement script-to-speech. |
| 1 | Font readiness — Remotion `load-font.ts`, `get-font-format.ts` | `engine/browser/`, `tools/assets.mjs`, capture in `production.mjs` | Explicit font readiness before capture. Add abort/cleanup, redacted URLs, pinned cleared fonts and multilingual layout checks. Suffix detection is not license/glyph/authenticity validation. |
| 1 | Export lifecycle — Revideo `FFmpegExporter.ts` | `tools/production.mjs`, `server.mjs`, `contracts.mjs` | Same-origin bridge concept only; use unique job/request IDs, checked HTTP status and full deadline/abort cleanup. Method-only acknowledgments can cross-resolve; `generateAudio` naming proves no TTS. |
| 1 | Owned temporary output — Remotion `renderer/src/tmp-dir.ts` | `tools/production.mjs`, `restricted-runtime.mjs` | **Negative example:** exclusive `fs.mkdtemp` and job-owned cleanup; never recursively delete a colliding pre-existing path or accept arbitrary prefixes. |
| 1 | Audio ranges — Remotion `get-partial-audio-data.ts` | `tools/audio-plan.mjs`, `production.mjs`, `contracts.mjs` | Preserve sample rate/channel/absolute time and cap decode ranges. Reject cancellation, not successful partial narration. Full-mix extraction must not masquerade as clean VO. |
| 1 | Asset audit — javascript-animation-skills `asset-audit.mjs` | `tools/assets.mjs`, `production.mjs`, `restricted-runtime.mjs` | Static manifests plus observed requests are useful diagnostics. Fail incomplete observations; block unapproved requests. Regex scanning and a fail-open browser check are **not** a security/rights certificate. |
| 1 | Probe/contact-sheet diagnostics — motion-skills `probe-mp4.sh`, `contact-sheet.sh` | `tools/production.mjs`, `docs/WORKFLOW.md` | Ordered bounded visual sheets and informative media probes. Keep stricter root full-decode, audio, approval and human gates: the upstream scripts do not provide final QA. |
| 1 | Audio-preserving assembly — animation-skills `manim/scripts/stitch.py` | `tools/production.mjs`, `contracts.mjs` | **Negative example:** its video-only fallback can lose narration. Test every fallback for AV preservation, compatible clocks/specs, escaped concat paths and owned output. Do not use as final assembler. |
| 2 | Music accents — javascript-animation-skills `sync-check.mjs` | Optional production diagnostic | Useful only for deliberately beat-accented shots. No-events must not mean success. Not speech sync, loudness QA or a requirement that every cut follow a beat. |
| 2 | Codec clocks — Remotion `convert-encoded-chunk.ts` | Future optional codec/export adapter | Keep DTS separate from PTS for reordered video and test decoding. Do not add a codec backend merely to reuse this small wrapper. |
| 2 | Retry idempotency — Remotion `register-usage-event.ts` | Future paid generation/export job boundary | Stable event identity across retries, with corrected full-operation deadlines/status/caller abort. **Do not import licensing telemetry or account behavior.** |
| 2 | Preload ownership — Remotion `preload-asset.ts`, `resolve-redirect.ts` | `engine/browser/`, `tools/assets.mjs`, `production.mjs` | Owned cleanup and approved redirect lifecycle concepts. Cleanup is not fetch completion/abort; successful preload is not media decode or permission to acquire internet assets. |

**Best implementation order:** narration contract and measured-word tests →
font/media readiness → safe job/output/abort handling → audio-preserving assembly
and strict artifact checks → optional music/codec/character adapters. Existing
modules already implement parts of these concerns: compare before adding code,
and extend tests instead of introducing parallel weaker pipelines.

### Preserve the capabilities you asked for

- Supplied full mix, clean VO and separate VO/SFX stems remain distinct; do not
  double mix or pass a full soundtrack off as narration-only evidence.
- No audio supplied, only a script: retain the explicit **generate narration →
  decode → align → conform → review** handoff. It is currently advisory, not an
  executed TTS service. A future optional executor can satisfy the same local
  contracts without making OpenAI, ElevenLabs, Gemini or any other vendor a
  dependency of the bundle.
- Generated, internet/library, recorded, procedural and hybrid audio all require
  actual source/rights/provenance checks; a useful code path clears none of them.
- Preview audio remains a **per-request choice**; ask when unspecified. Do not
  turn past silent feedback into a permanent default or remove final gates.
- Appearance, dimension, pacing, content and tone stay independent. Do not let a
  stickman, Manim or VRM example impose one universal visual style.

## Filter result across the entire current inventory

[Policy](bundle/policy.json) · [saved summary](bundle/summary.json) ·
[offline filter](bundle_filter.py)

| Tier | Paths | Meaning / action |
| --- | ---: | --- |
| **Inspect first** | **1,850** | Narrow implementation-like paths in selected audio/render/graphics/QA families; **306 reviewed / 1,544 pending**. Candidate relevance only, not auto-adoption. |
| **Support** | **6,431** | Selected-family tests, types, constants, re-exports, docs/examples/manifests, legal notices and optional workflow/engine references. Consult when needed; not independent production features. |
| **Defer** | **40,629** | Outside current focus, vendor/deployment/editor/gallery/assistant-specific surfaces or unmatched paths. Do not ship by default; not a semantic “useless” verdict. |
| **Hold** | **5,322** | Symlink targets, empty/unknown-size entries and ambiguous/asset-like formats. Inspect format/target explicitly; do not follow or treat as usable source automatically. |
| **Total** | **54,232** | Every required source/text identity routed once; no paths deleted or erased from pending review. |

The inventory contains **52,290 distinct Git blob objects** and **1,942 path
occurrences beyond the first identical blob**. These are byte-identity groups,
not proof of interchangeable licensing/context. The filter preserves every path,
review and pin; it does not convert duplicate paths into new algorithms or new
review credit.

The filter covers source/text entries from all 30 inventoried parent repositories
and the expanded child inventory (31 distinct repository identities). It does
**not** inspect excluded media or the contents of five unexpanded Blender
children. Required cleared media can still be selected separately under the
existing asset policy; this is not a ban on media in the repo.

### Which candidate families deserve attention next?

These exact inventory paths are **unreviewed candidates**, not new confirmed
recommendations. Inspect complete source, dependencies and relevant tests before
implementing an adapter. Pins/Git object IDs are returned by the filter, not the
upstream default branch.

| Need | Candidate source | Why inspect / scope boundary |
| --- | --- | --- |
| Script-only narration orchestration | `ManimCommunity/manim-voiceover`: `src/manim_voiceover/services/base.py`, `tracker.py`, `voiceover_scene.py` | Potential service/tracker/bookmark contracts; do not inherit provider coupling, Python scene runtime or assume word timing is measured. |
| Forced alignment | `m-bain/whisperX`: `whisperx/alignment.py`, `audio.py`, `schema.py` | Potential measured timing/audio schema boundary. GPU/model downloads, weights licenses, privacy, language accuracy and runtime cost need separate consent/review. |
| Seekable timing/export | `motion-canvas/motion-canvas`: `packages/core/src/app/PlaybackManager.ts`, `packages/ffmpeg/server/FFmpegBridge.ts` | Potential absolute-time playback/export references, not a reason to ship its complete editor or duplicate Revideo-derived concepts. |
| Alternative production backend | `heygen-com/hyperframes`: `packages/engine/src/index.ts`, `packages/producer/src/index.ts` | Entry points for tracing production boundaries; barrels are supporting references, not a reviewed engine or guaranteed compatible HTML renderer. |
| Optional lip sync | `DanielSWolf/rhubarb-lip-sync`: `rhubarb/src/animation/mouthAnimation.cpp`, `rhubarb/src/exporters/JsonExporter.cpp` | Potential mouth-cue adapter; visemes are not word alignment, and vendored recognizer trees should not be copied wholesale. |
| Optional humanoid expression/animation | `pixiv/three-vrm`: `packages/three-vrm-core/src/expressions/VRMExpressionManager.ts`, `packages/three-vrm-animation/src/VRMAnimation.ts` | Supporting rig/clip research for a future avatar option; not a replacement for current dimensional actors or permission to use external avatars. |

The inspect-first tier is a first reduction, not a hand-picked set of 1,850 proven
features. It deliberately leaves optional rigs/math/workflow families in support
and retains legal evidence even inside deferred vendor directories.

### What to leave out of the default bundle

- **Blender engine/build internals:** use an installed external authoring tool if
  needed; targeted rig/API references only, not 13,000+ source/text paths copied.
- **Rhubarb `rhubarb/lib/` and other vendor trees:** separate dependencies with
  separate notices and risks, not thousands of new animation capabilities.
- **Remotion/Hyperframes hosted infrastructure, large editors and release trees:**
  unnecessary for the current local CLI; do not add cloud/account requirements.
- **Large style/skill galleries and assistant-specific wrappers:** reference
  recipes only; provider-neutral contracts are authoritative, not every upstream
  instruction or duplicate `.agents`/`.claude` surface.
- **React/editor wrappers and similar timeline engines:** defer unless a concrete
  adapter needs them. Similar API names and shared lineage are not distinct
  backend implementation evidence.
- **Live provider/account tests:** no automatic uploads, credential use, telemetry
  or network tests. Existing reviewed licensing/ASR tests include unsafe live
  behavior and are not acceptable local validation.

## Reproduce / use the filtered results

Run from the Books repository root; standard-library Python only, offline:

```sh
# Compact tier/repository/lane totals and consistency check
python3 Animations/research/audit/bundle_filter.py verify

# The 12 authored source-backed selections with exact sources and targets
python3 Animations/research/audit/bundle_filter.py shortlist

# Paths + pinned commit/Git object + rationale + preserved review evidence
python3 Animations/research/audit/bundle_filter.py records --tier inspect-first
python3 Animations/research/audit/bundle_filter.py records --lane audio-sync
python3 Animations/research/audit/bundle_filter.py records --repository m-bain/whisperX

# Optional full 54,232-row export outside tracked deliverables
mkdir -p Animations/.cache
python3 Animations/research/audit/bundle_filter.py records > Animations/.cache/bundle-fit.jsonl

# Exact existing source-backed prose for any reviewed source above
python3 Animations/research/audit/findings.py records \
  --repository remotion-dev/remotion --path packages/fonts/src/load-font.ts
```

Each row includes `tier`, `lane`, `triageReason`, pinned commit/object,
identical-blob group and existing semantic-review status. Reviewed rows retain
original reuse/risks/verification and structured utility where available.
**Unread rows have null utility**, including those in inspect-first. An authored
supporting-source class can lower priority; it never manufactures usefulness.
Legal notice paths are evidence to preserve, not automatic clearance.

After intentionally changing policy/reviews, regenerate the compact snapshot:

```sh
python3 Animations/research/audit/bundle_filter.py summary > Animations/research/audit/bundle/summary.json
npm --prefix Animations run check
```

## Evidence limits

This selection builds on existing full-text reviews, not fresh rereads of all
previously reviewed code. The semantic ledger remains **852 reviewed / 53,380
pending**. The separate additional-50,000-source request remains **26 credited /
49,974 outstanding**; metadata filtering is not completion. The earlier 5,000-file
queue and additional-child requirement remain open. See
[USEFULNESS.md](USEFULNESS.md) for exact accounting and source-read evidence.
No browser render, provider/TTS/ASR/model execution, new media decoding/listening,
rights approval or human artifact acceptance is implied by the filter checks.
