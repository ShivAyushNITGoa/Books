# Revideo scaffold and examples submodule: completed static text batch

Observed 2026-11-25. **100 additional per-file semantic records**, not 100 independently implemented algorithms, not runtime certification, and not completion of the original 30-repository audit.

## Scope, pins and reproducibility

- Parent: `midrender/revideo` at `b5de67a009a55aa2768a1e178b0446b2479a0b4e`. Reviewed `.gitmodules`, `packages/create/index.js`, `packages/create/package.json` (3 files).
- Parent gitlink `packages/create/examples` points to `25dd6b1763a97549b2c3bbe03bdfdf7201d803bb`; `.gitmodules` resolves origin to `https://github.com/redotvideo/examples`.
- Child: complete recursive tree at that pin, API `truncated: false`: **101 blobs = 97 non-media text entries reviewed + 4 excluded media assets** (two logo SVGs and Earth/rocket PNGs). No nested gitlinks or symlinks. Child text scope is complete under the existing audit policy.
- Every one of the 100 fetched text paths was byte-length/Git-blob-SHA1 verified and SHA256 recorded before review. Total source bytes: **669,345**. There are **67 distinct Git blobs**: repeated render wrappers, package/config files and boilerplate docs retain individual path-context notes. Counts are paths, not unique-code volume.
- Batch composition: 39 `.ts`/`.tsx` files, 5 `.js`/`.mjs`, 30 JSON (including four package locks), 11 Markdown, 8 CSS and 7 extensionless/other config/build files. These are the ledger's non-media source/text scope; not all are implementation files.
- 96 non-lock texts were read completely. All four lock JSON documents were parsed in full, and all **1,321 package entries** inspected through distinct-record projections preserving per-lock membership; dependency/version/engine/peer/OS/CPU/install-script fields retained. Registry/integrity fields checked mechanically, not interpreted as executable source safety. This does **not** mark dependency packages themselves reviewed. [Derived lock diagnostics](evidence/revideo-examples-locks.json).
- [Parent notes](reviews/midrender--revideo.json), [97 child notes](reviews/redotvideo--examples.json), [expansion identity](submodules.json), [complete child inventory](submodule-inventories/redotvideo--examples.jsonl). Each review includes pinned GitHub URL, file identity, role, contract, specific risks, reuse and verification.

The source cache is ignored, not a committed upstream mirror. Fetch exact pinned blobs with `gh api repos/<owner>/<repo>/git/blobs/<gitObject>` if reproducing; base64-decode and compare `SHA1("blob " + byteLength + NUL + bytes)` and recorded SHA256. Do not execute source or lifecycle scripts to inspect it. Local `python3 Animations/research/audit/audit.py verify` checks ledger structure/hash/coverage offline, not the truth of prose or upstream runtime behavior.

## Cross-file findings

### Scaffolding and licensing

The parent copier checks that a chosen destination appears empty, then recursively copies using `statSync`, which follows symlinks. It lacks contained/atomic exclusive writes, rollback and explicit telemetry consent; manifest rewrite errors are swallowed. The package imports `kleur` without declaring it directly. Parent `@revideo/create` says MIT, but **no LICENSE file exists in the pinned child tree**. Neither that parent field nor public asset URLs grant blanket child-code/media/font/voice redistribution rights. No copied implementation was adopted.

### Render recipes and environment drift

The examples are pedagogical render wrappers, not strict final-delivery pipelines. Most only call `renderVideo`, log a path, and have no wrapper-level output ownership, approval, full-decode or audio QA. Four checked-in locks still resolve Revideo **0.4.2/0.5.9** while adjacent manifests declare **0.11.0**. Three manifest/types request **0.169.0** while lock records **0.167.1**. Lifecycle flags include browser/binary installers and telemetry. These are static incompatibilities/risks, not results of running `npm ci`.

The Rive example contains malformed size syntax `{x: 1920, 1080}` and relies on undeclared direct CodeMirror/Lezer imports through transitives. Do not advertise it as a tested Rive integration. Remote fonts/media and fixed coordinates across examples require rights/readiness/aspect tests.

### Web editor/privacy/transport

Both Next layouts put `http://localhost:4000/player/project.css` into **browser** markup, which is unsuitable for a proxied remote user. In contrast, route `localhost:4000/render` is server-side, but those routes lack authentication, bounded job schemas, timeouts/cancellation and transparent SSE headers.

Both stream parsers assume one network read equals a two-line event, with no buffering across split UTF-8/events or coalesced events; error paths return an empty link. UI loading/download state is not robust to request/parse failure or edited source. Dragging uses shallow Map copies and lacks pointer capture/cancel; it is not acceptance-tested mobile/keyboard editing.

The SaaS page claims the GitHub token stays on the device, but passes it to a `use server` action. Do **not** reuse that credential claim/input. The server action has ten concurrent requests but unbounded total pages and weak response/empty-data guards. Graph geometry divides by max/span/count without proving nonzero/finite bounded data.

### Parallel workers

The Lambda handler does not validate job IDs, job type, worker counts or source variables, uses interpolated `/tmp` paths and eagerly fans out workers. The upload helper swallows failure then callers return success URLs. No idempotent recovery, private-artifact contract, hash checking or frame/sample seam QA is established.

Deployment docs recommend public-readable S3 and broad IAM/CORS defaults, plus persistent keys. Docker uses mutable image tags, excludes lockfiles and installs unpinned system/browser inputs; ffprobe download lacks a checksum and fail-on-HTTP-error behavior. Do not run these instructions for private narration/footage. Keep worker integration proposed until bounded cost/containment/private storage/continuity/full-decode tests exist.

### Audio/VO and timing

The shorts generator makes paid provider calls at entry/import time, with no consent/budget/atomic-output controls. Voice bytes are saved as `.wav` without requesting/proving WAV encoding; filename is not container evidence. Missing voice name can produce a null voice-ID path. OpenAI/ElevenLabs/Deepgram are example-specific, not a provider-neutral requirement; imported axios is transitive rather than direct.

Sample ASR data is 89 Oktoberfest words, not the moon-landing topic hardcoded by the generator. Confidence and remote URLs do not prove corrected alignment, speech consent, factual accuracy or listening acceptance. Caption code assumes nonempty ordered words and positive batch sizes; relative waits can become negative, image nodes accumulate and the example is landscape despite shorts naming. Fixed 0.1 music gain is not ducking/loudness QA. Clip stitching's fixed 0.3s fades can imply negative holds for short clips; source bounds and embedded audio-transition behavior are unchecked.

These findings motivated [provider-neutral audio intake](../../docs/AUDIO_INTAKE.md): distinguish supplied master, clean VO, separate effects/music stems, deliberate generation/recording, internet/library rights and procedural/hybrid options. Do not double mix a supplied master or hide unsupported imports behind a narration filename. **The intake is planning, not a new media importer.**

## What completion means here

One existing gitlink's **pinned non-media text scope** is fully reviewed; Books did not gain a new Git submodule. Four media assets, linked online media, dependency implementations, provider services, builds, AWS deployment, audiovisual output and human acceptance are **not** certified. No upstream code, install/build script or provider request was executed.

Coverage after this batch: original baseline remains 30 repositories / 67,385 entries; expanded ledger **67,486 entries, 142 semantic path reviews, 54,090 source entries pending, 1 expanded text-complete submodule / 5 unexpanded**. Only three entries were removed from the original pending denominator; the 97 newly discovered child text entries were added and reviewed in the same batch. This is why pending does not drop by 100.
