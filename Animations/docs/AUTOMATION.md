# Animation skill and technical automation

Use [the skill](../skills/animation-automation/SKILL.md) with any capable
repository-editing assistant. It turns an animation request into a consistent
brief → plan → authored scene/audio → preview → review → final workflow.
The [architecture analysis](AUTOMATION_ANALYSIS.md) explains why this builds on
the existing engines rather than replacing them.

**Now automated:** project preflight, all-frame inspection/seek checks, rendering,
full-decode/spec/audio QA and per-run evidence. **Agent/operator work remains:**
script/world/scene authorship, authorized narration generation/import/alignment,
rights, visual/listening review and real human approval. A plan/draft is not a
finished animation. No provider or model is called automatically.

## Quick start

These examples run from **Books root**. Project folders passed to CLI commands
are relative to `Animations/`; input JSON paths are relative to your shell's
current directory. Node 22+ is enough for discovery/planning. For rendering,
provision the existing [runtime dependencies](INSTALL.md) explicitly.

```sh
# Load the skill in your assistant, or give it this path:
# Animations/skills/animation-automation/SKILL.md
node Animations/tools/animations.mjs automate describe
node Animations/tools/animations.mjs plan --questions

# Read-only task plan using the existing example v1 intent
node Animations/tools/animations.mjs automate plan Animations/docs/universal/example-canvas-intent.json

# EXPLICIT write: creates projects/canvas-draft, refuses existing destinations
node Animations/tools/animations.mjs automate draft Animations/docs/universal/example-canvas-intent.json --draft
```

The example is an unapproved scaffold, not an authored film. Give your assistant
an actual brief and have it create a distinct v1 intent with the script, audience,
independent appearance/dimension/pace/content/tone choices and shot acceptance
criteria. `automate plan` returns preserved requirements, resolved capability and
audio declarations, draft support/reasons and suggested task/command arrays.
It does **not** execute commands, install backends or resolve rights.

Before rendering, the assistant must author project source using
[the authoring map](../skills/animation-automation/references/authoring.md). It
must not stop at demonstration motion or claim that the deliberately empty
`script.json` contains the requested story.

Example request to an assistant:

> Use Animations/skills/animation-automation/SKILL.md in this checkout. Make an
> animation explaining [my subject] for [audience], [duration/aspect], with [my
> appearance/dimension/pace/tone]. Here is my actual script: […]. My audio input
> is [supplied VO / full mix / stems / script-only generation / other]. Ask me
> whether this preview should be silent or audible if I have not specified it.
> Author the actual scene and use the automation runner for the technical loop.
> Report blockers and do not create human approvals on my behalf.

## Explicit technical run

```sh
node Animations/tools/animations.mjs automate run projects/my-film --preview --audio silent
node Animations/tools/animations.mjs automate run projects/my-film --preview --audio narration --overwrite
node Animations/tools/animations.mjs automate run projects/my-film --preview --audio mix --overwrite
node Animations/tools/animations.mjs automate run projects/my-film --preview --audio soundtrack --overwrite
```

Choose **one** audio mode for the current request, not all four by default:

- `silent`: requested silent feedback; no voice needed.
- `narration`: actual configured clean VO + corrected measured script words.
- `mix`: same narration plus authored procedural cues/music.
- `soundtrack`: non-speech procedural music/SFX, fails if selected sound is empty.

An omitted audio choice is an error, unlike the older low-level renderer's silent
default. Full mix/stem intake declarations are not an implemented importer.
Script-only generated narration still needs explicitly authorized real TTS output,
decoding/listening and corrected actual alignment before narrated preview/final.
See [AUDIO_INTAKE.md](AUDIO_INTAKE.md). Do not substitute silence for requested
narration, a tone for speech, or estimated timing for measured words.

The runner uses the project's current resolution/duration; **no silent downscale,
retime or shortening**. Explicitly author a suitable test configuration first if
resource usage is high. Scene JS runs in the normal trusted local authoring
browser, not an untrusted-code sandbox. Human/provider approval and dependency
installation are never triggered by a request JSON or scene string.

### What runs, in order

1. **Preflight:** validate project/source paths, source fingerprint, real
   output/report directories and regular output files; enforce explicit
   overwrite. For final, validate all fresh ordered gates through build. For
   narration/mix, validate voice/word/script contract (actual decode follows in
   the renderer).
2. **Inspect:** every frame plus sampled out-of-order seek state/pixel equality;
   reject changed sources before exporting.
3. **Render:** existing strict browser/encoder/mixer path, full operation's
   source identity, requested mode/audio checks.
4. **QA:** full low-resolution frame decode, exact codec/size/rate/count/duration,
   blank/freeze detection, selected audio spec/loudness, fresh sources and actual
   artifact hash. See [CONTRACT.md](CONTRACT.md) for scope/limits.

If a stage fails, later stages do not run; CLI exits **nonzero**. After a run is
allocated, stdout contains a JSON run report even on failure; stderr describes
the failure. Invalid CLI input or failure before journal allocation may produce
only stderr. Do not present a previous MP4 as a successful current attempt.

## Review and final

```sh
node Animations/tools/animations.mjs automate status projects/my-film
node Animations/tools/animations.mjs automate run projects/my-film --final
```

`status` is read-only, reporting source/gate fingerprints and final preflight
blockers, not audio decoding/render readiness or human approval. Evidence is
revalidated at actual use. `--final` always uses full mix and cannot combine with
`--preview` or `--audio`. There is **no approve operation in this skill runner**.
Use real reviewer evidence and the existing [nine gates](WORKFLOW.md). Even a
successful final technical run still needs human watch/listen/facts/rights and
the separate delivery decision. `productionApproved` remains false in the runner
report to avoid equating technical success with human acceptance.

## Journals, reruns and recovery

- Each attempt writes `review/automation/<UUID>.json` inside the project. It records
  request mode/audio, start/finish times, stage results/failure, source and output
  identity. Journals/output/review remain local and ignored; don't publish private
  paths/content from errors without review.
- `review/automation/run.lock` prevents **other runner invocations** on that project.
  Do not run low-level render/QA commands concurrently: they do not honor this
  runner lock. Hostile filesystem races/changes are not sandboxed.
- The runner never executes user-supplied hooks, shell strings or cached steps.
  A rerun repeats every check; it does not trust a previous journal.
- Existing MP4s are refused unless `--overwrite` is explicit. Render/QA failure
  is not a successful delivery; inspect the current run's report.
- Normal errors release the lock. Abrupt process death can leave a `running`
  journal/lock; there is deliberately **no automatic stale-lock stealing**.
  Verify the process is dead and no other render/QA is active, preserve the
  incomplete report as evidence, then remove only that project's empty
  `review/automation/run.lock` directory and rerun deliberately.
- The runner adds real-directory/non-regular-file guards; it does not retrofit
  all historical entrypoints or guarantee safety under malicious local mutation.

## Skill portability / discovery

The canonical directory is `Animations/skills/animation-automation/` with a
`SKILL.md` frontmatter entrypoint, on-demand authoring reference and tiny CLI
wrapper. Keep it in Books; no nested repo or copied codebase is required.

```sh
node Animations/skills/animation-automation/scripts/animations.mjs automate describe
```

Any assistant can read the skill explicitly. Clients with skill registration can
point to that directory if their version supports it; automatic discovery paths
vary and are not universally tested. The skill relies on the accompanying toolkit file tree (an extracted
[source bundle](BUNDLE.md) or Books checkout), not a standalone uploaded markdown file. Do not copy private assets,
credentials or dependencies into a skill package. `agent.json` advertises the
entrypoint without requiring a provider SDK/key or modifying a user's home.

## Tests

```sh
npm --prefix Animations run check
# Actual 2D/3D browser/codec/mixer fixture (requires installed runtime):
npm --prefix Animations run test:automation
# Restricted Linux x64 runtime alternative, from Animations/:
# node tools/restricted-runtime.mjs tests/automation-pipeline.mjs
```

Unit tests include strict flags, no-dependency discovery, exact intent/audio
preservation, source changes, failure propagation, false/mismatched QA, artifact
mutation, exclusive draft creation, locks and unsafe paths. Production doubles
are explicitly labeled simulated. Separate
[real CLI evidence](evidence/automation-pipeline.json) records actual synthetic
Canvas/procedural-sound and dimensional-actor silent execution, codec QA and negative cases, not human or
narration acceptance. Existing broader 3D/audio tests are separate evidence.
