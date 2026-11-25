# Preview modes: silent, narration, full mix or non-speech soundtrack

Preview audio is selected **for each request**. Silent feedback is valid; audio is not mandatory. Ask when the user has not specified. No preview mode is a final delivery or an approval.

Run these commands from `Animations/` against an authored project:

```sh
# Silent visual/script feedback: no voice assignment required.
npm run animations -- render projects/my-film --audio silent
npm run animations -- qa projects/my-film --preview --audio silent

# Narration and measured captions, without the scene's music/SFX/ambience.
npm run animations -- render projects/my-film --audio narration --overwrite
npm run animations -- qa projects/my-film --preview --audio narration

# Narration plus the scene's procedural music/SFX/ambience settings.
npm run animations -- render projects/my-film --audio mix --overwrite
npm run animations -- qa projects/my-film --preview --audio mix

# Authored music/SFX/ambience without voice or word files.
npm run animations -- render projects/my-film --audio soundtrack --overwrite
npm run animations -- qa projects/my-film --preview --audio soundtrack
```

Omitting `--audio` on a non-final render keeps the existing silent behavior. A workflow/agent should still confirm intent before choosing an unspecified preview mode. The planner's `previewAudio: ask` deliberately leaves that decision open; it does not launch a render.

## Interactive visual-only inspection

The active Canvas and dimensional templates include a paused [frame/shot player](PLAYER.md). Its Play button is **visual-only** and cannot play narration or sound. Use rendered preview modes above for requested audio; interactive inspection does not grant QA or approvals.

## Current audio requirements

The `narration` and `mix` modes use the supported root audio pipeline, not a historical CLI:

1. Assign real, consented `voice` and corrected measured `words` paths in `project.json`. Private recordings stay local; required rights-cleared media may be included only under [MEDIA.md](MEDIA.md).
2. Word text must match the script; estimated words are rejected for these audio modes. Audio duration must match the timeline within 0.25 seconds. These checks run before browser capture.
3. Root captures the scene and captions derived from those words. `narration` explicitly disables authored events, beds and score; `mix` retains them. If the scene has music disabled and no cues, a full mix may contain only voice.
4. The Python mixer rejects silent/nonfinite voice and produces normalized 48 kHz stereo audio; FFmpeg muxes AAC with H.264 video. Audio previews therefore need the same Python audio dependencies as final mixing.
5. Run preview QA and actually watch/listen. Text identity and finite word bounds do not prove the boundaries are accurate or that narration sounds good. A buzz/test tone must never be presented as speech.

Both available authored lanes (Three and native Canvas) use the same mode/export/QA contract.

Music/SFX-only previews **without a narration track** are now supported explicitly with `--audio soundtrack`. The root mixer uses no fake voice or word files and no speech ducking. It applies a documented -20 LUFS reference for relative cue gain staging, then masters the actual combined soundtrack to the existing target/limiter. Authored `cfg.music`, `cfg.sound` and shot `bed` settings determine content; choose `bed: none` and `music: {on:false}` for no default ambience/score. Empty/silent soundtracks and invalid cues fail instead of silently succeeding. No narration is generated or implied.

## Output identity and failure handling

- All preview variants use `output/preview.mp4` and `output/preview.render.json`. Switching modes requires explicit `--overwrite` when output exists. Back up an earlier preview outside the output name if both versions are needed.
- Metadata records `mode: preview` and `audioMode: silent|narration|mix|soundtrack`, original scene `cues` and actual `audioCues` (`null` for silent).
- Source fingerprints include active audio/mixer code as well as project/runtime/tools, npm lock and pinned Python requirements. Changed voice, words or sound code makes existing QA/approvals stale. This extension intentionally invalidates old runtime fingerprints.
- QA checks metadata/stream consistency: a selected audio mode must have AAC/48 kHz/stereo; selected silence must not unexpectedly contain audio. `qa --preview --audio ...` additionally checks the requested selection, not merely the recorded mode. Existing video decode/spec/blank/freeze checks and audio loudness/true-peak checks remain active.
- Pre-extension records without `audioMode` are interpreted as silent preview or full-mix final according to their recorded mode; they still need fresh source identity. Metadata is local evidence, not a signed security boundary.
- Failed mixing/capture does not promote over a previous named output; owned scratch files are cleaned. Forced process termination may still require inspecting a `.render-*` scratch directory.

## Final delivery is unchanged

```sh
npm run animations -- render projects/my-film --final
npm run animations -- qa projects/my-film
```

`--audio` is a preview-only render option and cannot be combined with `--final`. Final rendering always uses the full mix, requires current ordered approvals through `build`, and still requires valid narration/word evidence. An audiovisual preview cannot authorize itself as final. Delivery requires fresh final QA and a named human review. No approval record is generated by preview rendering.

## Actual validation

`npm run check` includes pure option/QA-contract tests, preflight rejection without launching a browser, final-gate rejection and CLI invalid-flag coverage.

Optional real integration test:

```sh
node tools/restricted-runtime.mjs tests/preview-pipeline.mjs
# Or, with provisioned system dependencies and the Python environment active:
node tests/preview-pipeline.mjs
```

The executed test used 30 frames at 160×284 with a synthetic tone. It covers silence without voice, music-only and SFX-only soundtracks without voice/word files, empty/invalid soundtrack rejection, narration-only and full-mix paths, different decoded music content, missing voice/audio, stale sources, wrong expected audio mode, duration mismatch, silent voice, overwrite protection, preservation of prior output and scratch cleanup. Its tone and word label are **plumbing fixtures, not real speech or human audiovisual acceptance**. The fixture, all media and test project files are removed afterward; only [non-media evidence](evidence/preview-audio-pipeline.json) is retained.

## Per-request audio source intake

For both previews and video production, ask whether the user supplies a full mix, VO only, separate VO/SFX/music/ambience stems, or wants recording, generation, rights-cleared internet/library audio, procedural sound or a hybrid. Preserve originals, source timing, transcript, consent and licensing; never double mix a supplied master. The shared CLI/workbench has 21 questions and [explicit audio intake](AUDIO_INTAKE.md) with unresolved choices and actual import limits. It does not automatically call providers/download audio or implement master/external-stem mixing; unsupported requests remain blockers. Preview audio remains per request and final voice/word/approval gates are unchanged.
