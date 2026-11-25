# What is useful, unsuitable, or still unknown

**For the practical repo-specific shortlist, start with [BUNDLE_SELECTION.md](BUNDLE_SELECTION.md):** 12 source-backed selections mapped to active modules, what not to import, and a reproducible priority filter over all 54,232 paths. The 1,850 inspect-first paths are relevance candidates, not 1,850 confirmed useful implementations. This page preserves the detailed review evidence/accounting.

**The 50,000-source-file request is not complete.** This is an evidence-backed
usefulness register and continuation checkpoint, not a claim to have read 50,000
files. No usefulness verdict is assigned to unread files.

## Exact status — 2026-11-25

| Measure | Count | Meaning |
| --- | ---: | --- |
| New source files substantively reviewed in this request | **26** | Full text read, individual contracts/risks/usefulness decisions, hashes checked |
| Remaining against the new 50,000-file target | **49,974** | Not silently replaced with the old 5,000-file target |
| All recorded semantic source/text reviews | **852** | 826 historical reviews plus 26 new; not all implementation files |
| Existing reviewed files with authored reuse/risk prose | **826** | Projected verbatim, not freshly reread or automatically relabeled |
| New files with explicit structured usefulness decisions | **26** | Useful aspect, unsuitable use, disposition and required changes |
| Pending source/text entries with **no judgment** | **53,380** | Unknown, not “useless”; no implicit approval |
| Required source/text ledger entries | **54,232** | Includes docs, manifests, data and symlink targets as well as code |
| Previous 5,000-file queue | **110 reviewed / 4,890 pending** | A subqueue, not 5,000 completed reviews |
| Additional submodules completed by this request | **0** | Earlier additional-child requirement remains blocked; 1 previous expansion / 5 unexpanded |

Source evidence: [26 per-file notes](reviews/remotion-utility-tranche-26.json),
[26-file byte/hash manifest](evidence/utility-tranche-26.json),
[live request status](requests/additional-50000-progress.json),
[request baseline and policy](requests/additional-50000.json),
[overall ledger](progress.json), and [submodule blocker](SUBMODULE_ACCESS_BLOCKER.md).
The new tranche is pinned to
`remotion-dev/remotion@0e28fd7c83df8a06e13fbe17048e6187df60f516`:
**26 distinct blobs / 66,563 bytes**, with **8 implementation boundaries,
2 re-exports and 16 test sources**. Five bounded full-text chunks were read;
length, UTF-8, Git blob SHA1 and SHA256 were checked for every path. Imported
fixtures, provider services, fonts, models and dependency implementations not read
are not counted. Upstream tests were **read, not run**.

## Does the current corpus contain 50,000 verified code files?

Not established. The [explicit extension heuristic](requests/additional-50000.json)
currently finds **40,352 nonempty regular code-extension candidates** across the
pinned expanded inventory, including executable regular files. This includes
**39,592 candidates that were unreviewed when this request began**; 26 have now
been reviewed, leaving 39,566 pending code candidates. That is **10,408 fewer**
than a 50,000-additional-source target under this definition. Unknown formats may
contain additional code. Extensions do not prove content, generated/vendor code
is not excluded, and a source path is not an independent algorithm.

The full 54,232-entry source/text denominator also contains these **path-category
candidates**, not semantic classifications:

| Heuristic category | Total | Pending |
| --- | ---: | ---: |
| Code extensions (including tests/types/generated/vendor) | 40,352 | 39,566 |
| Documentation extensions | 5,244 | 5,221 |
| Manifests/data extensions | 3,196 | 3,164 |
| Other/ambiguous formats | 5,331 | 5,320 |
| Empty/unknown-size regular entries | 67 | 67 |
| Symlink targets | 42 | 42 |

For example, some `.exr`/other binary-like paths remain in the old conservative
content scope; they are **not** newly certified as text/source. This taxonomy does
not rewrite the immutable inventories or remove pending work. Broader format
inspection or additional complete pinned repository/child inventories would be
needed to establish enough actual code for the larger target. Do not pad the
count with assets, docs, repeated downloads, wrappers presented as full subsystems,
or unrelated default branches. The existing 50,000 target stays open.

## A queryable decision for every actually reviewed path

The [read-only register tool](findings.py) traverses all required source/text paths
and joins **actual semantic notes**. For each reviewed path it reproduces the exact
existing `reuse`, `risks` and `verification` prose, pinned identity, evidence URL and
note-file location. It does **not** infer good/bad from filenames or keywords.
The 826 older records remain `authored-prose-only`; their original nuanced reuse
recommendations are available without pretending they received new structured
judgments. The 26 new records additionally contain an individually authored
`utility` object:

- `useful`: the specific reusable design/test/contract idea;
- `notUsefulAs`: what this file does **not** establish or safely supply;
- `decision`: `adapt`, `avoid-direct-reuse`, `reference-only` or `test-idea-only`;
- `requiredChanges`: the explicit work needed before reuse.

None means “copy this safely,” “license cleared,” or “production approved.” A file
can contain a useful design and still be unsuitable as an implementation. There
is no automatically generated binary “useful/useless” score. Unread records have
`status: pending`, `utility: null`, `utilityStatus: no-judgement-unread`, and no
invented reuse/risk prose. Assets excluded by the original policy and gitlink
references are not treated as reviewed source records.

From `Animations/`:

```sh
# Exact status, source-candidate taxonomy and request shortfall:
python3 research/audit/findings.py summary
# Existing authored findings for every reviewed file (JSONL):
python3 research/audit/findings.py records
# One file, preserving its original nuance and evidence:
python3 research/audit/findings.py records --repository remotion-dev/remotion --path packages/fonts/src/load-font.ts
# Include unknown pending records without assigning usefulness:
python3 research/audit/findings.py records --repository remotion-dev/remotion --include-pending
# Resume source reviews; queue entries alone never count:
python3 research/audit/review_campaign.py --next 20
```

For a full **54,232-path** status/usefulness export without committing a redundant
dataset, from Books root:

```sh
mkdir -p .cache
python3 Animations/research/audit/findings.py records --include-pending > .cache/research-findings-all.jsonl
```

The report has findings for 852 reviewed paths and explicit unknown status for
53,380 pending paths, **not 54,232 source reads**. Use the request-status projection
hash to detect drift in reviewed prose, not to claim it is true or freshly read.

## Findings from the 26 new files

Counts: **14 test-idea-only / 5 adapt / 4 reference-only / 3 avoid-direct-reuse**.
These are contextual reuse decisions, not pass/fail judgments of upstream quality.
Every row below is backed by the individual note/hash record.

| Source boundary | Useful | Unsuitable use / required change |
| --- | --- | --- |
| ElevenLabs converter test | Empty/invalid input regression ideas | Imported JSON fixtures unread; not proof segmented/timing behavior passed |
| Whisper foreign-API test | Fractional-unit, punctuation/spacing conservation | English fixture is not multilingual or measured recording evidence |
| Whisper get-and-convert test | Distinguishes mock from optional service integration | **Avoid direct reuse**: outside CI it uploads audio through OpenAI by default; consent/cost/privacy opt-in required |
| Whisper issue5069 test | Hyphen and numeric-comma text conservation | Punctuation assignment is display policy, not vocal subword alignment |
| Whisper partial-word test | Last-token punctuation/offset regression | Does not establish arbitrary incomplete-ASR recovery |
| Whisper regression test | Apostrophe/percent/hyphen edge cases | Duration3 with words ending5 illustrates missing media-bound validation |
| Whisper special-chars test | Currency/regex literal and gap cases | Duration4 with words ending20 must not become accepted canonical input |
| Whisper download tests | Owned temporary dirs, partial rejection, explicit stream-finish await | No digest/non2xx/same-size corruption/concurrency coverage; global fetch mocks need isolation |
| Whisper Windows installer test | Spaces and PowerShell metacharacter paths | Windows-only test and unread script/zip/dist do not prove real installer/binary safety |
| Caption line-wrap tests | Text conservation, no empty groups, forced breaks | Copied cue intervals are overlapping display tokens, not measured words; oversized word exceeds nominal cap |
| SRT tests | Roundtrip, exact milliseconds, CRLF/dot/arrows | Default permissive parser tests do not prove strict invalid-input rejection |
| TikTok caption tests | Explicit dwell/forced/silence/no-space policy cases | Silence break still keeps old page until next start; no-space tokens can span long silence |
| VTT tests | Single-pass entities, whitespace, block/markup edge cases | Ruby annotations/inline times can be lost/flattened; strings are not safe `innerHTML` |
| preload-asset | **Adapt** owned DOM cleanup and browser caveats | Cleanup is not readiness or aborted network; errors swallowed and UA logic needs real browser testing |
| resolve-redirect | **Adapt** fetch deadline/body-cancel concept | No status/origin/redirect authorization or caller abort; cancellation not awaited |
| get-font-format | **Adapt** explicit override/query-aware extension hint | Suffix is not font authenticity; redact signed URL diagnostics and validate cleared bytes |
| fonts index | Reference API surface | Re-export is not font loading, license clearance or glyph coverage |
| load-font | **Adapt** FontFace readiness and render-tracker accounting | Add bounds, redaction, owned disposal/rollback, rights and actual multilingual pixel checks |
| licensing get-usage | Reference response/deprecation boundary | Sends keys/account query; not license/media/voice clearance or safe offline discovery |
| licensing index | Reference optional external integration boundary | Exports are not applicable legal terms or license grant |
| is-network-error | Reveals brittle string-based retry matching | **Avoid direct reuse**: Node/localized/unknown thrown values need typed causes/status normalization |
| deprecated still-render notice | Reference maintenance signal | Suppressing a warning is not a rights grant or permission to bypass terms |
| register-usage-event | **Adapt** stable per-event idempotency across retries | Timeout cleared before body JSON parse; add whole-operation deadline, caller abort, HTTP/schema checks and privacy policy |
| production-domain test | Explicit endpoint-selection regression idea | Constant equality isn't service/entitlement/privacy verification |
| licensing retry tests | MSW unhandled-request rejection, backoff/log cases | Some `.rejects` and dependent count assertions not awaited; restore all spies and test body deadlines |
| licensing register tests | Shows reported `host` differs from actual transport host | **Avoid direct reuse**: comment says local while imported endpoint is production; credential-like literals and live counts must become isolated mocks |

Credential-like literals discovered in upstream test source were **not copied into
notes or active code, validated, executed or used**. No accounts or tracking hosts
were contacted. An upstream source test does not authorize use of its literals.

## Useful lessons retained from the earlier reviews

This is a synthesis of the already published findings, not a new review of those
826 files. Full per-file nuances are available through the register:

- [Voice/import boundaries](VOICE_IMPORT_REVIEW.md): separate recognition, caption
  display, inferred ASR times and canonical measured words; use exclusive fresh job
  outputs, digest-verified models and committed cache transactions. No TTS/ASR
  executor is installed by reviewing its wrapper.
- [Remotion boundaries](REMOTION_BOUNDARIES_REVIEW.md): exclusive temporary/output
  ownership, real cancellation, exact parsed origins, finite bounded media inputs,
  independent decode/presentation clocks, browser-state restoration. Small barrels,
  declarations and fixture names are not full subsystem coverage.
- [Revideo runtime](REVIDEO_RUNTIME_REVIEW.md): keep process/error/cleanup boundaries
  and audio units explicit; do not promote client/typed APIs into working renderer,
  synchronized narration or external-service acceptance.
- [Revideo examples](REVIDEO_EXAMPLES_REVIEW.md): scaffolding/config patterns can be
  informative, but missing licenses, stale locks, unsafe cloud defaults and example
  uploads need independent controls; dependency locks are not dependency-source review.
- [Other recorded batches](README.md): retain deterministic clocks, bounded render
  contracts and human approval separation; unsupported styles/backends remain
  proposals rather than silently substituted production features.

## What this changes in the production toolkit

The update adds evidence, a queryable register, request accounting and regression
checks. It **does not** install another renderer, retrieve models/voices, call TTS,
upload audio, report telemetry or generate human approvals. Script-only/no supplied
audio remains explicit provider-neutral **planning**, with generation → decode →
measured alignment → conform → listening still required. Supplied full mix/VO/stems,
generated/online/library/recorded/procedural/hybrid choices and per-request preview
audio are preserved. The final voice/word/ordered-gate requirements are unchanged.

Local metadata/hash tests cannot prove source understanding, legal clearance,
actual upstream behavior, creative quality or human listening acceptance.
