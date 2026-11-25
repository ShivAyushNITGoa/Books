# Production procedure: nine approval gates

The source kit supplies story shapes, hooks, visual guidance and reusable geometry. The root CLI supplies ordered, attributed evidence records. **A gate cannot decide whether a film is good:** it records who reviewed what. Do not approve on behalf of a real person, invent consent or treat an automatic test as human acceptance.

Commands use paths relative to the Animations repository. Reviewer notes usually go under `<project>/review/` (ignored), with evidence paths relative to that project. Review metadata is local and ignored to prevent accidental publication of private decisions. Back up review materials separately when handing a project to another editor.

## 1. Topic

**Inputs:** `topic.md`; `studio/story/{ideas,shapes,hooks}.md`; source/factual/rights notes.

Decide: one-line premise, target viewer, causal mechanism, what is visually observable, hook/payout, fact sources and media rights. Reject unsupported claims or a story that needs inappropriate private material.

```sh
npm run animations -- approve projects/my-film topic --reviewer 'Editor' --evidence review/01-topic.md
```

## 2. Script

**Inputs:** `script.json` as an array of sentences; topic.

Check filmability, timing estimate, every claim, causal clarity and payoff. Assign each sentence to a visible action or insert. Estimated words are for blocking only. Evidence includes the exact approved text plus decision notes.

## 3. Visual bible

**Inputs:** `visual-bible.md`, `cast.json`.

Lock dimensional vs alternate studio treatment explicitly, character proportions/colors/roles, persistent world map, support heights, prop motivation, typography, palette, lens language and lighting sources. Keep story objects separate from optional dressing/gag props. No history of a rejected style should override the current approved bible.

## 4. Look

**Inputs:** representative rendered stills and the current runtime.

Review close, wide and difficult occluded views. Confirm true volume/parallax, attached features, hands, ground contact, walls/glass occlusion, set richness, readable text and material response. Reuse the exact approved set builder later; do not build a separate look-dev world that the final film never uses. `studio/look/` contains visual guidance; old “approved” labels refer to upstream examples only.

The runtime/source fingerprint is checked. Screenshots are evidence, not automatically supplied approval. Verify with actual pixels and human inspection, not only geometry.

## 5. Storyboard

**Inputs:** `storyboard.json`, script, bible, `project.json` shot frames.

Record for each shot: start/end frame, speaker/action, camera motive, readable reaction/settle, mechanism detail, active marks, support surface, story object vs gag prop, prop carry reason and transition. The manifest must cover the entire film with ordered contiguous intervals. New runtime content after a look approval may require redoing look and later approvals; the system intentionally prefers conservative invalidation.

## 6. Preview

**Inputs:** the preview format requested for this review: **silent or with audio**, with full temporal/spatial viewing and geometry QA. Ask if unspecified; a previous choice is not a permanent rule. Silent animatics are valid feedback when chosen. When narration is requested, use consented speech and corrected measured words, not a buzz or silence. Label estimated timing in silent blocking.

**Current capabilities:** root `render --audio silent|narration|mix|soundtrack` supports silent feedback, voice-only, narrated full mix or non-speech music/SFX respectively. Follow with `qa --preview --audio` using the same mode. Narration/mix require real voice/corrected words; soundtrack needs no narration/word files but fails if selected authored sound is empty or invalid. All non-silent modes need Python audio dependencies. See [preview instructions](PREVIEWS.md). Final voice/approval/QA gates are unchanged.

Run `npm run animations -- inspect projects/my-film --all` for technical scene inspection separately. For audio previews also listen for intelligibility and sync. For either mode check selected captions, identity consistency, gait/sliding/contact, object permanence, pacing, motivated camera attention, cut/dissolve readability and terminal hold. An intentional static shot must have `allowStill: true`; that flag is not a blanket waiver of blank-frame failures. Record warnings with decisions. Approving a preview does not approve a final voice or mix.

## 7. Voice

**Inputs:** real narration with rights, measured/corrected `words.json`, script, project paths.

1. Record/import narration locally, never commit private media.
2. Optional `studio/kit/words.py` uses local ASR if separately installed. Do not run inherited `setup.sh` automatically; verify model source/checksum and install dependencies deliberately.
3. Correct every word against the recording. Do not label synthetic estimates as measured.
4. Set `voice` and `words` in project.json using safe project-relative paths. Root validates `0 <= s < e <= project duration`, order, no overlap, no `estimated` markers, and exact normalized script/word sequence.
5. Retiming must start from unchanged original audio. `engine/timing.js` offers pure timing plans; it does not authorize compounding previous exports.
6. Update project length/shot boundaries/motion to actual voice and redo any stale gates. The final voice duration must agree with the timeline within .25 seconds. This small tolerance permits encoder padding, not deleting spoken content.
7. Listen for missing words, artifacts and inappropriate voice identity. A transcription identity check is not an audio listen.

**Practical gate order:** lock voice timing and source files early enough that the approved look/preview fingerprints already include them. If importing voice after preview changes inputs, the conservative system will invalidate earlier runtime gates. Reapprove based on the updated cut rather than bypassing the checks. Pre-voice blocking remains useful, but is not a final approval artifact.

## 8. Build

**Inputs:** current full source, cast, world, corrected timing, shot marks, sound cue intent and all earlier gates.

Run all-frame scene inspection, ensure intended SFX names exist, check score/ducking settings, inspect captions derived from corrected words and review the full paced sequence. This gate authorizes production rendering. It is not itself a final codec/audio QA pass.

```sh
npm run animations -- render projects/my-film --final
```

The renderer validates real audio duration, uses one exact frame sequence, performs scene inspection per frame, backpressures capture to FFmpeg, stages procedural mixing in its owned temp folder, muxes AAC and promotes the result only after unchanged-source verification. `--overwrite` is always explicit. Output and render metadata stay under the ignored project `output/` folder.

## 9. Delivery

```sh
npm run animations -- qa projects/my-film
npm run animations -- approve projects/my-film delivery --reviewer 'Editor' --evidence review/09-delivery.md
```

Machine QA decodes frames, checks exact count/FPS/size/pixel format/duration, blank and terminal freeze runs, audio presence, loudness and true peak. It binds the rendered video hash and source fingerprint. Delivery refuses a stale or failed final QA report.

Human review must separately confirm: factual accuracy and rights; intended style; geography and causal clarity; temporal continuity; grounded feet/hands/props; identity consistency; in-world text; every caption; transitions; no pops or speech truncation; balanced and relevant sound; meaningful ending; reference comparison where required. List every remaining warning and why it is accepted. Do not turn a failed criterion into a silent waiver.

## Revision policy

`status` shows fingerprints; every gate use rechecks evidence hashes. Reapproving an earlier gate deletes all later records. Changing source may make approval stale even if no record was explicitly deleted. Generated output/review files are excluded from source fingerprints; each referenced review evidence file has its own recorded hash.

- Topic/script/bible/storyboard/voice have scoped fingerprints.
- Look/preview/build/delivery conservatively bind all project source, active engine, studio runtime, root tools and npm lock.
- Generated MP4/WAV/stems/review screenshots are not source and must not enter Git.
- A source filename that looks historical does not confer approval. New films require new decisions.

## Per-request audio source intake

For both previews and video production, ask whether the user supplies a full mix, VO only, separate VO/SFX/music/ambience stems, or wants recording, generation, rights-cleared internet/library audio, procedural sound or a hybrid. Preserve originals, source timing, transcript, consent and licensing; never double mix a supplied master. The shared CLI/workbench has 21 questions and [explicit audio intake](AUDIO_INTAKE.md) with unresolved choices and actual import limits. It does not automatically call providers/download audio or implement master/external-stem mixing; unsupported requests remain blockers. Preview audio remains per request and final voice/word/approval gates are unchanged.

## Script-only production input

When the user supplies only a script and wants AI-generated narration, select `script-only` / `generate` / `synthetic` in intake. See the [seven-stage preparation](AUDIO_INTAKE.md#script-only-no-audio-supplied). Approve text and selected authorized voice, explicitly run optional TTS with available tools, decode/listen to actual outputs, align and manually correct measured words, then conform shots/captions. A silent blocking preview can precede generation when requested; an audible preview cannot use promised or placeholder voice. Final approvals remain unchanged.
