# Narration/transcript boundaries — first 84 of 5,000 requested

2026-11-25 · `remotion-dev/remotion@0e28fd7c83df8a06e13fbe17048e6187df60f516`

**The renewed request is not complete.** This checkpoint adds **84** actual
semantic source-path reviews, not 5,000. The pinned queue has **4,916 pending
source paths** and the requested additional submodule is still blocked (**0 new
child completions**). Overall ledger at this historical 84-file checkpoint: **826 reviewed / 53,406 pending**, one
previously expanded child and five unexpanded references, `allSourceReviewed: false`.

Subsequent reviews are tracked in the [usefulness register](USEFULNESS.md) and
live campaign. This report preserves its original 84-file evidence/counts; the
live 5,000-file queue can advance beyond 84 without rewriting that evidence.

## Evidence, selection and limits

- [Per-file contracts/risks/reuse](reviews/remotion-voice-imports.json).
- [84-file byte/hash evidence](evidence/voice-import-tranche-84.json): **84 distinct
  blobs / 168,093 bytes**, each nonempty `.ts`/`.tsx`, disjoint from baseline reviews.
- [Requested 5,000-file campaign](campaigns/additional-5000.json),
  [queue](campaigns/additional-5000.jsonl), and
  [baseline identity set](campaigns/additional-5000-baseline.jsonl).
- [Live resumable verifier](review_campaign.py) and
  [recorded campaign status](campaigns/additional-5000-progress.json).
- [Current child blocker](evidence/submodule-recheck-5000.json).

The 5,000-file queue is **inventory, not 5,000 reviews or downloads**. It contains
20,621,287 upstream-reported source bytes, selected by declared production-package
priority and lexical path from the existing complete pinned tree, excluding all
742 baseline reviews. Generated google-font wrappers and promotional/example
families are not selected merely to make the target easy. Selection is not random,
representative, transitive dependency closure or a source-scope reduction. Other
files remain in the overall ledger. Queue identity/hash, exact reproducible
selection and prior identities are checked independently of semantic completion.

First tranche prioritizes narration/transcript implementations and their immediate
runtime helpers; tests and large fixture payloads were **not** read/count-promoted.
The 80 initially selected texts were read in 11 bounded chunks (one chunk split
across two reads); four IndexedDB helper texts were then fetched and fully read.
Every path was independently checked for inventory byte length, UTF-8, Git blob
SHA1 and SHA256; all 84 cached sources were rehashed using the campaign verifier.

| Class | Paths |
| --- | ---: |
| Implementation source boundaries | 69 |
| Re-export source | 7 |
| Type declaration source | 5 |
| Constant/data source | 3 |
| **Total** | **84** |

Package split: ElevenLabs 4; OpenAI Whisper 4; install-whisper-cpp 9;
whisper-web 24; whisper-webgpu 15; captions 6; media-utils 22.
All 24 regular `whisper-web/src/` TypeScript paths in the pinned inventory were
read, **not** the complete package: generated `main.js`/WASM, package/build/license
files, external dependencies, models, execution and deployment remain separate.
A barrel/type is not its target implementation; an implementation delegate is not
full backend coverage. Existing raw inventories and exclusion policy are unchanged.

No upstream imports, installations, builds, model/audio downloads, ASR/TTS calls,
WASM/native-addon/GPU execution, transcription, decode, alignment or listening
occurred. Source observations below are **not reproduced runtime failures or
upstream exploit reports**. No source code/models/media were copied into active
production code, and no license grant is inferred from upstream names/comments.

## Cross-file findings and design decisions

### 1. Caption syntax is not measured word alignment

`packages/elevenlabs/src/elevenlabs-transcript-to-captions.ts` accepts STT words or
segmented JSON. It validates individual nonnegative seconds and end>=start, but
allows zero-length/cross-word overlap, segment-only fallback and words outside
segment bounds. Recognition signatures deliberately allow unknown-valued fields;
recognition must not be confused with validation or verified provider origin.

`packages/openai-whisper/src/openai-whisper-api-to-captions.ts` validates local
word intervals, matches punctuation/apostrophe variants against text and falls
back to timed segments. It does not enforce full remaining-text consumption,
positive nonoverlap, media bounds or segment-text fidelity. Its error embeds
transcript excerpts and invites issue posting: **never automatically upload private
transcripts**. The package is an importer, not an ASR client or speech generator.

`packages/captions/src/ensure-max-characters-per-line.ts` splits on ASCII spaces
and copies the original cue interval into every split word. Those are overlapping
**display tokens**, not measured word timings. Character count is UTF-16 length,
not grapheme count or font width. `create-tiktok-style-captions.ts` uses leading
spaces as grouping boundaries, which is not universal language segmentation.

**Toolkit decision:** retain canonical measured seconds, exact approved script
match, positive ordered nonoverlapping word intervals, decoded voice linkage and
manual correction/listening. Layout/segment cues must be separate data; an import
or recognizer cannot satisfy final voice/word/approval gates by itself.

### 2. Fixed transcription outputs can accept stale results

`packages/install-whisper-cpp/src/transcribe.ts` uses a fixed `cwd/tmp.json` output,
checks only a lowercase `.wav` extension, accumulates logs without a bound and
resolves on output-file existence even when the process fails or is killed. Its
stale-output flag narrows a Metal shutdown workaround but **does not prevent stale
file acceptance in the exit handler**. `spawn` lacks an error handler. JSON is
cast rather than schema-validated, and unlink is not in finally.

`install-whisper-cpp.ts` downloads/expands Windows archives or clones/checks out
Whisper.cpp and runs `make` on Unix. Existing executable presence is not version or
integrity verification. Missing executable behavior incorrectly depends on
`printOutput`. The version parser accepts numeric forms beyond strict semver.

**Toolkit decision:** no automatic installer adoption. Require user-authorized,
rights-cleared immutable binaries/source and models; exclusive per-job temporary
output; checked spawn/error/abort/close; validated fresh owned JSON and full WAV
format/rate/channels/duration. Translate-to-English output is not original-script
alignment. Cleanup and progress=1 are not evidence of a valid fresh transcript.

### 3. Download/cache presence is not verified model integrity

`packages/install-whisper-cpp/src/download.ts` requires/counts Content-Length but
does not check HTTP status and resolves after `end()` without awaiting stream
finish. Existing model reuse is size-only; fresh files are not digest-verified.

`packages/whisper-web/src/download-model.ts` checks header length but not final
received length, buffers/concatenates the full model and lacks abort/byte caps.
`download-whisper-model.ts` trusts truthy cache data and emits full progress before
storage commit. Cached-key presence is called “loaded” although it need not mean
integrity-verified bytes or an active model.

The four `whisper-web/src/db/` helpers resolve IDB requests before transaction
completion. A late abort/quota error can arrive after apparent write/delete success.
DB connections lack owned close/versionchange lifecycle.

The WebGPU downloader is more careful about abort/reader cleanup and filesystem
exclusive temporary writes, but dependency cache predicates remain presence checks,
not cryptographic artifact verification. Custom caches/dependencies were not read.
`with-remotion-model-host.ts` reference-counts shared global host overrides; it is
**not a lock or isolated client**, so unrelated concurrent Transformers consumers
can observe the changed host. No requests were made to the model hosts here.

**Toolkit decision:** explicit authorized model source/license/hash manifest,
bounded downloads, final digest/length, committed storage, owned nonclobber atomic
promotion, and separate cached/verified/loaded/running/accepted states. Never
change a shared provider/model host implicitly or claim cache presence is readiness.

### 4. GPU probes, synthetic progress and repaired clocks have limits

`can-use-whisper-webgpu.ts` checks browser adapter presence or a Node ONNX session
probe. Creating a tiny multiplication session is not Whisper inference or a
memory/performance/accuracy test. Generated artifacts/models/native addons remain
unreviewed. Browser WASM support requires cross-origin isolation and storage;
adding headers without checking embedding/deployment is not an adapter solution.

WebGPU pipeline loading has useful failed-promise eviction/refcounts/idle cleanup,
but concurrent transcriptions share a callable pipeline and abort does not instantly
stop loading/kernels. Explicit disposal removes the registry state before all active
work has ended; concurrency/disposal needs execution tests.

WebGPU transcription validates many options and polls abort at token generation,
but assumes 16kHz waveform input. Missing/invalid end times may be replaced by the
next start or audio end and all times clamped. Such **repaired/inferred ends are
not measured word alignment**; zero/overlap/out-of-order intervals can remain.
Rounding seconds to caption milliseconds may collapse short words to zero duration.
Browser WASM progress simulation/timers and localStorage speed estimates are
advisory, not transcription completion; module/model/resource cleanup is unproven.

### 5. Decode/waveform visualization is not speech acceptance

`packages/media-utils/src/get-audio-data.ts` closes its AudioContext in finally,
but caches full decoded mutable waveforms by URL/rate, excluding auth/request
options and without bounded memory. `use-audio-data.ts` snapshots initial request
options and may retain old metadata across source changes; cancelled UI updates do
not abort the underlying acquisition/decode.

`get-partial-audio-data.ts` breaks on midstream abort and returns partial data as
success. Its caller checks abort before storing, but the exported helper's contract
still needs explicit cancellation rejection. Windowed audio combines available
windows without requiring them to be contiguous, so missing windows can collapse
time. Maintain sample-rate/time origin/gaps explicitly and validate finite window,
frame, rate and channel parameters before allocation.

The recursive FFT has no empty-input base case/power-of-two guard; the iterative
FFT has a different single-sample scale and unchecked radix assumptions. Smoothing
passes reuse their own output buffer after the first pass, changing symmetric
convolution into order-dependent updates. Magnitudes/envelope signs/normalization
are visualization choices, **not** voice quality, loudness, polarity or alignment.
Some visualizer caches are read but never populated; this is not a present cache-hit
bug, though adding writes would need complete keys. `p-limit.ts` clears queued
closures without settling their caller promises; no bounded/abortable queue is
provided.

SRT strict syntax is useful but still not canonical word validation; default SRT
and VTT parsing use permissive integer parsing. Parser `confidence: 1` is generated
metadata, not ASR certainty. VTT tag stripping/entity decoding does not authorize
`innerHTML`; render strings as text. Serialization needs safe finite ordered timing
and cue-text controls independently of successful formatting.

## Continuing without losing or inflating work

From `Animations/`:

```sh
python3 research/audit/review_campaign.py --next 20
python3 research/audit/review_batch.py --manifest evidence/voice-import-tranche-84.json
npm run verify:research
npm run check
```

Optional cache proof from Books root (cache is intentionally ignored):

```sh
python3 Animations/research/audit/review_campaign.py --source-root .cache/campaign5000/source
```

Next pending files include the ElevenLabs converter regression and OpenAI Whisper
punctuation/foreign/partial-word tests; fixtures must be fully read before counting.
Then continue queued model/runtime/caption tests and the production packages.
Add individually authored notes only after full source review; verifier does not
synthesize prose or mark files reviewed because they were fetched. It recomputes
completion from actual ledger membership, classifications and pinned identities,
not a mutable progress counter. Baseline reviews cannot count toward the new 5,000.

The additional child remains [blocked](SUBMODULE_ACCESS_BLOCKER.md). Local
reconciliation confirms the same five exact gitlinks and previous search evidence;
no new host access/mirror/child fetch is claimed in this request. Authorized
exact-pin origin access or verifiable child archive is needed, followed by complete
child inventory and real text review. Expansion alone, parent declarations or
source-review count increases cannot satisfy the submodule requirement.

Existing script-only/no supplied audio, supplied full mix/VO/separate stems,
generated VO/effects and authorized online/library/recorded/procedural/hybrid
**planning** choices are unchanged. Script-only TTS execution, measured alignment
and arbitrary external audio import are not implemented by this research batch.
Per-request preview audio and all final gates remain intact; no creative, licensing,
consent, measured-audio or human approval was generated automatically.
