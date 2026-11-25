# Exhaustive audit ledger — in progress

**Inventory is not source review. This is not a claim that all repositories have been deeply analyzed.**

Observed 2026-11-25. The original landscape study compared 30 repositories using targeted files. This ledger creates the durable baseline for the expanded request to understand every file, without mistaking cached metadata or automated checks for semantic understanding.

## Exact coverage at this checkpoint

| Measure | Count | Meaning |
|---|---:|---|
| Original pinned repository trees inventoried | 30 | Historical baseline unchanged; every tree explicitly reports `truncated: false` |
| Original baseline entries | 67,385 | 67,379 blobs plus 6 gitlinks; original pins/inventories unchanged |
| Expanded submodule trees | 1 | Revideo examples: 101 child blobs; 97 text paths reviewed, 4 media excluded |
| Expanded ledger entries | 67,486 | Original baseline plus the child's 101 blobs |
| Asset paths excluded by extension policy | 13,248 | Original 13,244 plus 4 child assets; not visually reviewed |
| Ordinary source/text entries | 54,190 | Includes implementation, manifests, lockfiles, generated text and docs |
| Symlink blob targets | 42 | Need containment/target assessment, not execution/following |
| Fully recorded semantic path reviews | 852 | Previous 826 plus 26 caption/preload/font/licensing source boundaries; usefulness limits recorded |
| Remaining source entries | 53,380 | Expanded source/text denominator 54,232 minus 852 reviewed |
| Submodule references still unexpanded | 5 | 1 of the original 6 now expanded and text-scope complete |
| Additional discovery-only repositories | 3 | Outside the original trees and coverage denominator |

The original 67,379 blobs have 2,782,567,311 bytes of reported upstream sizes, **including excluded assets**. This is not the amount downloaded. The ledger stores metadata, not a source mirror. Existing targeted landscape evidence covers 75 fetched source/license files, but those are **not automatically promoted** into this stricter per-file semantic-review ledger.

The first bounded repository, [`iart-ai/motion-skills`](reviews/iart-ai--motion-skills.json), has all eight non-media files reviewed statically and two GIFs excluded. This means its pinned text scope is complete; it does **not** mean that the many separately linked skill packs have been audited. No upstream tool was executed or performance/visual/audio behavior certified.

## Repo-specific bundle filter

Start with [BUNDLE_SELECTION.md](BUNDLE_SELECTION.md): **12 source-backed adopt/adapt/test selections**, mapped to existing bundle modules, plus offline relevance triage for all **54,232** required source/text entries. The first-inspection tier is **1,850 paths** (306 reviewed / 1,544 unreviewed candidates), with **6,431 supporting**, **40,629 deferred** and **5,322 format/symlink holds**. These are priority buckets, not usefulness verdicts or new review credit. `bundle_filter.py verify` checks the reproducible summary; `records --tier inspect-first` exports exact paths/pins/reasons and preserved authored findings. Unread utility remains null.

## Latest request: 50,000 source files and per-file usefulness

[Usefulness register and exact findings](USEFULNESS.md) now project every recorded authored reuse/risk/verification note: **852 reviewed source/text paths**, including **26 new files** with explicit useful/unsuitable/required-change decisions. **53,380 unread entries have no judgment**, not an invented useful/useless score. `findings.py records --include-pending` exposes all 54,232 required paths without duplicating inventory in Git. The new target has 49,974 source reviews still outstanding; under the declared nonempty regular code-extension heuristic only 39,592 new candidate paths were available at request baseline. Additional inspection/pinned scope is needed to establish enough code; docs/data/unknown formats are not silently promoted to source. [Live request accounting](requests/additional-50000-progress.json).

The earlier 5,000-file queue continues as a subqueue at **110 / 5,000 reviewed, 4,890 pending**. The 84-file tranche remains immutable evidence, not a cap on the live queue. Additional child completion remains zero; five Blender gitlinks are still blocked.

## Previous request checkpoint: 5,000 additional source files plus one child

[First 84 real reviews and findings](VOICE_IMPORT_REVIEW.md) are published in the [resumable pinned campaign](campaigns/additional-5000.json). At that checkpoint: **84 / 5,000 reviewed; 4,916 pending; 0 / 1 additional submodules complete.** Queue selection/fetch/byte verification are never source review. Source subtotal at that checkpoint was 826 overall, not 5,742; use live progress for subsequent additions. The [campaign verifier](review_campaign.py) reconstructs the selection against the pinned inventory and baseline identities, counts only actual new semantic notes, separates source classes and requires real child text completion. `requestComplete` remains false. No implicit scope narrowing, automatic review generation or upstream execution.

Run `python3 Animations/research/audit/review_campaign.py --next 20` from Books to resume. No source cache is required for metadata status; `--source-root .cache/campaign5000/source` additionally rehashes the actually reviewed cached texts and fails on missing/corrupt/symlink paths. The five remaining Blender pins were reconciled locally ([evidence](evidence/submodule-recheck-5000.json)); declared host access remains blocked. Earlier search results were not repeated or presented as new queries.

## Files and reproducibility

- [`repositories.json`](repositories.json): thirty pinned commits, inventory hashes, tree completeness and scope counts.
- `inventories/*.jsonl`: one compact JSON row per blob or submodule reference. A row includes path, Git object, size, mode, type and conservative scope. Review absence means **pending**, never implicitly reviewed.
- `reviews/*.json`: manually written substantive per-file records, pinned to both repository commit and file Git object.
- [`progress.json`](progress.json): generated coverage report; regenerate after review additions.
- [`submodules.json`](submodules.json) and `submodule-inventories/*.jsonl`: explicit parent-commit/path/gitlink to complete pinned child-tree identities; original baseline is never rebuilt just to close a gitlink.
- [Previous Revideo examples batch](REVIDEO_EXAMPLES_REVIEW.md): 100 records (97 child, 3 parent), exact method/counts and cross-file findings.
- [500 Remotion source boundaries](REMOTION_BOUNDARIES_REVIEW.md): 493 distinct blobs / 189,017 verified bytes; implementation, wrapper, type, constant, test and fixture counts kept distinct. No upstream execution or additional completed child.
- [Revideo runtime batch](REVIDEO_RUNTIME_REVIEW.md): another 100 TypeScript source/test/declaration paths, 137,376 verified bytes and cross-file findings.
- [Additional submodule access blocker](SUBMODULE_ACCESS_BLOCKER.md): all five remaining origins outside the allowed network; no additional child falsely marked complete.
- [`additional-discovery.json`](additional-discovery.json): three new candidates separated from inventoried/audited repositories.
- [`audit.py`](audit.py): stdlib-only inventory builder and integrity/coverage verifier. Does not download or execute upstream files.

From the Books root:

```sh
python3 Animations/research/audit/audit.py verify
# After adding validated per-file notes:
mkdir -p .cache
python3 Animations/research/audit/audit.py verify > .cache/research-progress.json && \
  cp .cache/research-progress.json Animations/research/audit/progress.json
```

Rebuilding needs the original local discovery cache (not required for normal verification):

```sh
python3 Animations/research/audit/audit.py build --cache .cache/video-research
```

Rebuild intentionally changes the inventory manifest when upstream cache inputs change; it must not overwrite pins casually. The builder rejects missing completeness flags, truncated trees and mismatched tree/commit identities. Review identities then fail verification if stale. Do not treat a successful integrity check as proof the review prose is correct or that GitHub content was fetched byte-for-byte. Git object IDs identify upstream source; fetched page extraction can normalize source formatting.

## Scope and exclusions

The user requested all files except media. This stage retains **all paths** but does not import upstream media or dependency trees into Git. Large model/binary/archive/font/design assets are also not imported, consistent with toolkit governance. The extension policy is explicit in `MEDIA` inside `audit.py`: it includes images, SVG assets, font binaries, 3D assets, audio/video, model weights, PDFs, archives and compiled binaries. SVG and similar text-based design assets are excluded as media, **not** claimed to be binary or semantically reviewed. Source assets embedded in a code file remain in source scope.

Path classification is conservative and imperfect: extensionless binary/LFS pointers can remain in content scope and require inspection. Conversely a source-like format with a media suffix may need manual follow-up if its implementation content matters. In all cases the original path remains in the ledger, so exclusions are visible.

**No blanket vendor/generated exclusion currently reduces the denominator.** Vendored source, generated text, snapshots, docs and manifests remain pending until identified and assessed. Do not infer “dependency” solely from a folder name and mark it reviewed. A later source-family deduplication step may link identical Git objects, but must retain each path's context and explicit coverage rationale. Never run untrusted scripts merely to inventory them.

Five submodule references remain open scope. Revideo examples is now pinned/inventoried and its 97-file non-media text scope reviewed. Remaining full-tree completion requires recursively pinning/inventorying permitted child repositories or an explicit user-approved scope decision. Git symlinks require reading their blob target, checking whether it leaves the repository and avoiding automatic traversal. The verifier will not report `allSourceReviewed: true` while pending source or unexpanded submodule entries remain. The historical scope label `submodule-unexpanded` in raw inventories/counts describes original gitlinks; use computed `expandedSubmodules`, `unexpandedSubmodules` and `submoduleProgress` for current closure. Expansion is not automatically semantic review.

## Per-file semantic protocol

For each file record:

1. **Identity:** repository, pinned commit, exact path, upstream Git object and pinned evidence URL.
2. **Role:** what responsibility it has and what other components depend on it.
3. **Contract:** inputs/outputs, state and timing assumptions, dependency/environment needs and failure paths.
4. **Risks:** determinism, sync/audio, safety, data/asset rights, correctness, performance or maintainability limitations specific to that file.
5. **Reuse:** keep/adapt/replace/avoid rationale and required changes. Reuse recommendations are not permission grants.
6. **Verification:** what was actually read or tested; distinguish static reasoning, automated checks, runtime tests, full audiovisual review and human acceptance.

A nonempty generic template is not substantive review. `verify` rejects missing/short placeholder notes, wrong commits/objects, unknown or duplicate reviews and asset/submodule entries falsely counted as semantic source review. It checks structure/hashes, not whether a human/agent actually understood the file. Cross-file behavior and tests must be recorded separately when run.

## First batch findings: motion-skills

The hub provides discovery links and a kinetic-type showcase, not a complete universal production engine. Useful concepts include lightweight contact-sheet inspection and absolute-time screenshot capture. Important mismatches:

- Included showcase lacks the `?t=` harness expected by its screenshot helper. Random staggering and ambient global tweens need explicit deterministic state.
- The exporter waits for GSAP/fonts but has parsing/cleanup/input-validation weaknesses and remote dependencies.
- Probe prints duration, only warns on non-H264, and asserts optional dimensions/nominal fps. Its “spec OK” is not full decode/audio/timing QA.
- Verification docs use different script paths from the hub layout and overstate some probe assertions.
- No narration, measured captions or approval pipeline is present. CSS perspective is not volumetric character animation.

All findings are static, pinned-source observations; no imported utility has been adopted into the active engine. See the eight per-file notes for exact evidence URLs and limits.

## Second batch: JavaScript production utilities (partial repository)

Four complete utility sources were read in [`iart-ai/javascript-animation-skills`](reviews/iart-ai--javascript-animation-skills.json). The rest of this repository remains pending. Key static findings:

- **Renderer:** useful `draw(frame)` and encoder backpressure; optional Web Audio score is not narration. Missing finite/range validation allows invalid sheet intervals to loop; readiness, output ownership, failure cleanup and measured voice are insufficient for direct root adoption. Browser page errors warn rather than fail.
- **Asset audit:** browser/load failures are caught as warnings; absent static hits can then produce `CLEAN`. Regex + a 1.5-second observation cannot prove zero assets or establish a security boundary. Fail closed on incomplete observation.
- **Layout check:** relies on caller-registered boxes, skips absent layouts on some frames, uses a coarse viewport surrogate, and does not validate sample interval. No collisions found is not proof of legibility or complete coverage.
- **Sync check:** no eligible visual events can return success with a 0/0 report. Energy onsets are not measured speech alignment or universal editorial rules. Whole decoded buffers and spread extrema also limit long-video scalability.

These are implementation-path observations, not executed reproductions. They directly motivate explicit incomplete states, bounded sampling, strict numeric validation and distinct narration/sound/visual acceptance in the universal adapter specification.

## Third batch: Hmzbo production/installation paths (partial repository)

Ten more complete files were read and individually recorded in [Hmzbo notes](reviews/Hmzbo--animation-skills.json). No upstream script was executed. Important source-level findings:

- Installer deletes existing destinations recursively and trusts frontmatter names without safe-basename/containment checks. Do not auto-install these skill directories.
- Root license is MIT while npm metadata says ISC; skill-specific third-party engine terms remain separate. Resolve inconsistencies before redistribution.
- Structural checker validates selected fields/file presence, not all links, renderer behavior, safe names or license compatibility.
- Three renderer serves decoded paths without realpath containment, reuses occupied ports without identity checks and removes existing frame output. Timeout can still print a complete message; numeric metadata/readiness/error coverage is insufficient for root adoption.
- Motion Canvas driver treats a responding fixed port as the intended editor and infers completion from output counts. A nonzero partial export at timeout can be reported complete. Failures before its cleanup scope can leave modified settings or child processes.
- Manim stitcher's PyAV fallback encodes only video, dropping narration. Rate/timestamp conformance, safe concat-list escaping and full-decode QA are not established by its success message.
- Preflights do not prove project/browser/exporter availability; the Motion Canvas ffmpeg fallback is assumed rather than verified.

These findings reinforce retaining the contained root server, owned output directories, validated integer frames, explicit completion/identity, real audio mux and separate final QA. Their static nature is explicit in every note; no exploit, upstream render or upstream performance certification is claimed.

## Fourth batch: complete wgpu skill subtree (11 files)

All eleven pinned files under `Hmzbo/animation-skills/skills/oss/wgpu-shaders/` were retrieved as Git blobs, verified against their blob IDs and read fully. Individual notes/SHA256s are appended to [Hmzbo review records](reviews/Hmzbo--animation-skills.json). The rest of that repository remains pending. No Rust toolchain, shader or upstream preflight was executed.

- The Rust host uses explicit GPU submission and aligned readback, but logs end-of-run validation errors without failing the process; mapping callback results are discarded. Numeric/resource bounds, output ownership/stale-frame identity, cancellation and encoded/audio QA remain missing.
- Zero frames, invalid fps or dimensions are not contract-validated. Reused frame directories can retain prior frames. CLI defaults are 1280x720 while skill delivery language generally promises 1080p60.
- The SDF example and API recipe use reversed `smoothstep` edges despite the same subsystem explicitly warning they are undefined/driver-dependent. Upstream “render-verified” wording is not a portability proof.
- The preflight ignores nonzero subprocess return codes and leaves its minimum-version argument unused. It can label a failing executable as ok if it emits text.
- Exact direct Cargo pins are useful, but no transitive lock/toolchain pin is provided here. License note points at upstream terms; no shader/dependency rights or installed build is thereby certified.
- Pure-time shader design is useful, but complete loop seams, cross-driver pixel identity, color-space treatment and hardware speed require actual tests.

## Fifth batch: complete pinned Manim skill subtree (9 additional files)

Nine further pinned Manim files were fetched as Git blobs, byte-identity verified and read in full. Together with the previously reviewed `scripts/stitch.py`, **all ten text/source files in this specific Manim subtree** now have individual [semantic notes](reviews/Hmzbo--animation-skills.json). The rest of Hmzbo and the actual Manim engine/transitive dependencies are not thereby reviewed. No upstream code, installer, uv environment or renderer was executed.

- Preflight may provision unpinned Manim/managed Python over the network; it is not read-only/offline discovery. Optional LaTeX/FFmpeg checks ignore exit codes and do not render MathTex or test required converters. Successful import is not production readiness.
- Default drafts/finals use 15/60 fps while root uses canonical 30 fps; v1 excludes narration. Auto-proceed creative tiers cannot replace root final approvals or per-request preview choice.
- Useful content rules preserve the exact topic, state the problem, show the method and reuse core explanatory geometry. Numerical density/font/beat/pan heuristics need current camera/aspect and actual bounds, not universal enforcement.
- Camera examples cache runtime width/height, while the canvas example hardcodes 7.11 for a margin and only displays a clean-workspace boolean. These are demonstrations, not machine-enforced layout acceptance.
- Catalog version claims are not checked by provisioning; spring graphs have no explicit seed and traced paths have history. Section markers are equated with player chapters without showing save-section flags or probing MP4 metadata.
- Troubleshooting has an always-false PyAV decode branch, inconsistent output paths, unsafe unpinned network installer recipes, and no actual selector to force the stitch fallback. Previously reviewed fallback drops audio.
- The subtree supplies an MIT notice; engine/toolchain/fonts/media licenses still require their own inventory. No copied implementation or new available Manim backend is inferred from this review.

These are static findings and integration constraints, not upstream exploit reproductions or runtime failures observed locally. The source-backed review recommends retaining the tested native Canvas lane for its bounded vocabulary while keeping semantic Manim integration proposed until its own conformance tests exist.

## Sixth batch: 100 additional paths and one submodule text scope

[Detailed synthesis and exact file composition](REVIDEO_EXAMPLES_REVIEW.md). The existing Revideo examples gitlink resolves to `redotvideo/examples` at `25dd6b1763a97549b2c3bbe03bdfdf7201d803bb`: **all 97 child non-media entries** now have pinned byte/blob-verified per-file notes, plus the parent `.gitmodules`, scaffolder and package manifest (**100 new records**). Repeated configs/wrappers count by path with contextual review (67 distinct Git blobs), not 100 independent algorithms. Four package locks were parsed completely and all package records read in a dependency/engine/platform/install-script projection; this is review of lock data, not review of dependency implementations.

One of six submodule references is now expanded/text-complete; five remain unexpanded. Four child media assets stay explicitly excluded. No upstream install/build/cloud/provider/render code was executed. Missing child license, stale locks, malformed Rive syntax, unsafe public cloud defaults, swallowed upload failures, a false token-privacy claim, broken streaming assumptions and unproven VO container/timing all limit reuse. No production adapter is marked available from this static batch.

## Continuing in bounded batches

1. Small skill/production repositories: record every text file, execution path, license and mismatch before calling that repository's source scope complete.
2. Character/rig, voice/alignment and render orchestrators: trace source → timing → frames → encode → QA; author focused local fixtures only after safety/rights review.
3. Mid-size engines: review package boundaries, registries and tests with per-file notes, preserving vendor/generated distinctions.
4. Large trees (Blender, Remotion, HyperFrames): subsystem batches; no shortcut from a README review to whole-repository completion.
5. Extra candidates: fetch complete pinned trees and licensing before adding them to the denominator. Currently PixiJS, Reanimate and Rive are discovery-only.

Direct GitHub transport initially failed with EOF/TLS; connectivity later recovered. Eleven shader-subsystem blobs and nine additional Manim blobs were fetched through `gh api` and their exact Git blob identities checked before source reading. No full new clone/source archive, upstream installation or execution is claimed. The durable ledger preserves the unfinished scope and original pins.
