# Remotion: 500 additional source boundaries

Reviewed 2026-11-25 at `remotion-dev/remotion@0e28fd7c83df8a06e13fbe17048e6187df60f516`.
This is **500 previously unreviewed nonempty `.ts`/`.tsx` paths**, not 500 finished
subsystems or 500 distinct algorithms. All selected text was read, with individual
contract/risk annotations, then checked against pinned inventory byte lengths,
Git blob SHA1 and SHA256. There are **493 distinct blobs / 189,017 source bytes**.
Seven extra paths share blob identities; they retain contextual path notes, not
claims of independent implementations. Source text remains external; no upstream
code, licensed media, binaries or dependencies were imported into this toolkit.

## Evidence and selection bias

- [500 per-path semantic notes](reviews/remotion-dev--remotion.json): pinned URL,
  role, contract, risks, reuse decision, verification limits and source class.
- [Batch identity manifest](evidence/remotion-boundaries-500.json): every byte/hash
  identity, selection rule, package counts and classification totals.
- [Offline batch verifier](review_batch.py): cross-checks complete baseline tree
  inventory, batch identity, substantive note fields and totals. Optional source
  root additionally hashes bytes. This detects accounting drift, **not** correctness
  of review prose/classification, licensing, upstream behavior or creative quality.
- Coverage **at this historical checkpoint**: **742 reviewed / 53,490 source entries pending**;
  **1 expanded / 5 unexpanded** baseline submodules; `allSourceReviewed: false`.
  [Live progress](progress.json) and the [renewed 5,000-file campaign](VOICE_IMPORT_REVIEW.md)
  include subsequent reviews; this batch's 500-file identity/counts remain unchanged.

Selection explicitly prioritizes the smallest eligible files from 18 named package
candidates (`src/`, `.ts/.tsx`, nonempty, previously unreviewed), ordered by size then
path, then reads the selected 500 in path order. Only 17 package families occur:
transitions is represented; sfx has no selected path. This is an intentionally
size-bounded boundary review, **not random sampling**, representative coverage or
whole-renderer/parser closure. Maximum selected file size is 654 bytes.

| Source class | Paths | Meaning |
| --- | ---: | --- |
| Implementation boundary | 265 | Includes small delegates/constructors; not target-body closure |
| Re-export source | 45 | Public API surface only; exact target bodies not automatically reviewed |
| Type declaration | 29 | Compile-time schema only, no runtime validator |
| Constant source | 20 | Labels/defaults/units, not measured runtime capability |
| Test source | 104 | Assertions read, **not executed** |
| Test support | 4 | Test-side scaffolding, not successful rendering |
| Fixture source | 33 | Static regression inputs, not 33 animation engines |
| **Total** | **500** | All categories count as contextual source paths, separately disclosed |

Package counts: animation-utils 3; captions 1; core 69; effects 31;
layout-utils 4; media-parser 90; media-utils 11; noise 1; paths 15; player 17;
preload 5; renderer 70; shapes 15; studio-shared 19; transitions 4;
web-renderer 89; webcodecs 56. These are file counts, not feature completion.

## Findings and reuse decisions

These are source-local observations, not reproduced exploit reports. Imported
helpers/call sites may impose additional constraints; notes disclose that boundary.

### Render processes, output ownership and cancellation

- `packages/renderer/src/tmp-dir.ts` recursively removes a pre-existing randomized
  candidate directory before recreation. A collision or unsafe prefix should not
  authorize deletion. Prefer exclusive owned `mkdtemp`, fixed/validated prefixes
  and cleanup only of a directory created by that job.
- `packages/player/src/utils/cancellable-promise.ts` suppresses resolution on
  cancel rather than aborting underlying work. Require actual process/encoder/
  fetch cancellation and owned cleanup; a flag is not stopped resource use.
- `packages/renderer/src/validate-videobitrate.ts` only validates the trailing unit for
  strings. Enforce anchored finite positive values, units and practical bounds.
- `packages/renderer/src/get-duration-from-frame-range.ts` allocates the whole inclusive
  range before filtering; validate ordered bounded integers/positive integer step
  before allocation and generate requested frames directly.
- `packages/studio-shared/src/empty-composition-component.ts` embeds a supplied component name in TSX
  source. Validate identifier policy or generate through an AST before reuse.
- `packages/renderer/src/overwrite.ts` defaults overwrite true. This toolkit
  keeps explicit overwrite consent, owned output paths and preservation checks.

### Media bounds, URLs, clocks and signal quality

- `packages/media-utils/src/is-remote-asset.ts` uses an origin string prefix;
  that is not an origin authorization check. Parse schemes/origins, authorize the
  complete acquisition/redirect policy and retain asset rights/provenance.
- `packages/media-parser/src/containers/wav/subformats.ts` compares the
  supplied GUID using `every`; empty/short prefixes may pass. Require exact length
  and bytes before classification.
- `packages/media-parser/src/file-types/gif.ts` GIF reads use an underlying-buffer
  DataView without visible-view byteLength; validate minimum visible bytes and
  preserve subarray bounds before reading multi-byte fields.
- `packages/webcodecs/src/convert-encoded-chunk.ts` sets decode time equal to the
  presentation timestamp. Preserve distinct clocks for reordered video; test
  actual decode/seek and audio timing rather than trust metadata equivalence.
- Browser decoder probes/default codec strings do not prove actual content decode,
  codec entitlement, correct muxing, performance or successful audio alignment.
  Deprecated WebCodecs functions direct users toward Mediabunny; this is a
  maintenance signal for adapter planning, not permission to substitute an
  unreviewed dependency or assert it is integrated.
- Tiny resampling integration tests expect averaging/repetition of synthetic s32
  samples; they do not demonstrate speech resampling quality or arbitrary-rate
  antialiasing. Validate signal fidelity with real cleared material independently.

### Browser state, fonts, OPFS and test strength

- `packages/web-renderer/src/can-use-webfs-target.ts` creates a named persistent probe
  and tests method presence rather than full successful writing. Use owned unique
  probes, actual capability checks and finally-based close/remove; preserve any
  pre-existing user file.
- `packages/web-renderer/src/drawing/transform.ts` resets to identity
  rather than restoring prior transform. Nested rendering needs balanced state
  save/restore, including failure paths.
- Native/fallback encoder registration promises may retain rejection. Retry policy
  must be explicit and must identify the actual encoder and decoded result.
- Visual test files exercise PNG/helper paths with fonts, SVG, CSS, 3D transforms
  and alpha. Some permit pixel mismatch fractions (3D overflow allows 3%). Tests
  were not run, comparison baselines/assets/helpers are not implied reviewed, and
  test names do not prove cross-browser, offline, multilingual or human acceptance.
- The expected-rejection test at `packages/media-parser/src/test/h262-unsupported.test.ts`
  lacks a fail/assert-reject path on unexpected success; the track callback-only
  assertion in `packages/media-parser/src/test/webm-codec-no-sps.test.ts` can pass without
  callback invocation. `packages/webcodecs/src/test/avi-to-mp4.test.ts` only checks
  nonzero output size. Require assertion invocation and complete decoded-output QA.

## Integration boundary

Use the findings to preserve independent choices of appearance, dimensions, pace,
content and tone, while keeping media validation and rights independent of aesthetic
choice. No Remotion renderer/provider adapter was installed or executed. Existing
provider-neutral shared files/CLI remain available to Claude, Gemini, ChatGPT and
other assistants without mandatory provider SDKs.

Script-only/no supplied audio remains an explicit supported **planning** path:
script approval → voice/consent selection → generation → decode/probe → alignment →
conform → audible review. No TTS call, generated speech, supplied-media decode,
actual alignment or listening occurred here. Full supplied mix, VO, separate
VO/SFX, generated VO/effects, library/internet/recorded/procedural/hybrid choices
remain available; preview audio is chosen per request, never silently defaulted.
A silent blocking preview cannot satisfy an audible-preview or final-audio gate.
A source `free-license` test value or warning acknowledgment is not license clearance.

## Requested additional submodule: still incomplete

[Fresh exact-pin GitHub commit searches](evidence/submodule-recheck-500.json) found
zero indexed matches for each of the five remaining Blender gitlink commits.
This is discovery only, not proof that no mirror exists. Their declared
`projects.blender.org` origin is outside this session's permitted outbound hosts;
no direct-origin attempt or child retrieval/review took place. See
[access blocker and exact pins](SUBMODULE_ACCESS_BLOCKER.md).
**0 additional submodules completed in this batch.** Do not mark the user's
500-files-plus-1-child request fully complete. Authorized exact-tree/blob access
or an independently established exact-pin mirror is required, followed by real
child inventory/review. Parent reference review is not child completion.

## Reproduce local checks

From `Animations/`:

```sh
python3 research/audit/audit.py verify
python3 research/audit/review_batch.py
python3 -m unittest discover -s tests -p 'test_review_batch.py'
npm run check
```

When the original fetched text cache is available, from the repository root:

```sh
python3 Animations/research/audit/review_batch.py --source-root .cache/batch500/source
```

The cache is deliberately not versioned. Durable hashes/notes survive without it;
metadata-only verification must not claim a fresh source-byte reread. Local toolkit
checks and synthetic pipeline diagnostics remain distinct from upstream Remotion
execution, full dependency review and human creative/listening acceptance.
