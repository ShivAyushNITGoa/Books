# Exhaustive audit ledger — in progress

**Inventory is not source review. This is not a claim that all repositories have been deeply analyzed.**

Observed 2026-11-25. The original landscape study compared 30 repositories using targeted files. This ledger creates the durable baseline for the expanded request to understand every file, without mistaking cached metadata or automated checks for semantic understanding.

## Exact coverage at this checkpoint

| Measure | Count | Meaning |
|---|---:|---|
| Pinned repository trees inventoried | 30 | Every returned tree explicitly reports `truncated: false` |
| Blob files recorded | 67,379 | Paths, Git object IDs, modes and sizes; not all downloaded/read |
| Submodule references recorded | 6 | Pinned references; their child trees are **not** expanded |
| Total ledger entries | 67,385 | Blobs plus submodules |
| Asset paths excluded by extension policy | 13,244 | Not downloaded/viewed as part of exhaustive text review |
| Ordinary content entries requiring review | 54,093 | Includes first-party, third-party, lockfiles, generated text, fixtures and docs |
| Symlink blob targets requiring review | 42 | Need containment/target assessment, not execution/following |
| Fully recorded semantic source-file reviews | 22 | Complete static reading with individual role/contract/risk/reuse/verification notes |
| Remaining source entries | 54,113 | 54,093 + 42 − 22; plus unresolved submodule scope |
| Additional discovery-only repositories | 3 | Not included in the 30 trees or coverage denominator |

The 67,379 blobs have 2,782,567,311 bytes of reported upstream sizes, **including excluded assets**. This is not the amount downloaded. The ledger stores metadata, not a source mirror. Existing targeted landscape evidence covers 75 fetched source/license files, but those are **not automatically promoted** into this stricter per-file semantic-review ledger.

The first bounded repository, [`iart-ai/motion-skills`](reviews/iart-ai--motion-skills.json), has all eight non-media files reviewed statically and two GIFs excluded. This means its pinned text scope is complete; it does **not** mean that the many separately linked skill packs have been audited. No upstream tool was executed or performance/visual/audio behavior certified.

## Files and reproducibility

- [`repositories.json`](repositories.json): thirty pinned commits, inventory hashes, tree completeness and scope counts.
- `inventories/*.jsonl`: one compact JSON row per blob or submodule reference. A row includes path, Git object, size, mode, type and conservative scope. Review absence means **pending**, never implicitly reviewed.
- `reviews/*.json`: manually written substantive per-file records, pinned to both repository commit and file Git object.
- [`progress.json`](progress.json): generated coverage report; regenerate after review additions.
- [`additional-discovery.json`](additional-discovery.json): three new candidates separated from inventoried/audited repositories.
- [`audit.py`](audit.py): stdlib-only inventory builder and integrity/coverage verifier. Does not download or execute upstream files.

From the Books root:

```sh
python3 Animations/research/audit/audit.py verify
# After adding validated per-file notes:
python3 Animations/research/audit/audit.py verify > Animations/research/audit/progress.json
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

Submodule references are open scope. Full-tree completion requires recursively pinning/inventorying permitted child repositories or an explicit user-approved scope decision. Git symlinks require reading their blob target, checking whether it leaves the repository and avoiding automatic traversal. The verifier will not report `allSourceReviewed: true` while pending source or submodule entries remain.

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

## Continuing in bounded batches

1. Small skill/production repositories: record every text file, execution path, license and mismatch before calling that repository's source scope complete.
2. Character/rig, voice/alignment and render orchestrators: trace source → timing → frames → encode → QA; author focused local fixtures only after safety/rights review.
3. Mid-size engines: review package boundaries, registries and tests with per-file notes, preserving vendor/generated distinctions.
4. Large trees (Blender, Remotion, HyperFrames): subsystem batches; no shortcut from a README review to whole-repository completion.
5. Extra candidates: fetch complete pinned trees and licensing before adding them to the denominator. Currently PixiJS, Reanimate and Rive are discovery-only.

Direct sandbox GitHub API transport failed with EOF/TLS during expansion; page fetching still worked. No full new clone or source archive was successfully pulled. The durable ledger allows later continuation without concealing this limitation or restarting the completed inventory work.
