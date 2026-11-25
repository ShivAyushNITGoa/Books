# Working on Animations

- For any AI assistant, start with `docs/AI_AGENTS.md` and `agent.json`; use the same local CLI/contracts, not a mandatory provider SDK/API key. Never claim universal product testing from provider-neutral design.
- Read README.md, docs/SYNTHESIS.md, docs/WORKFLOW.md, docs/CONTRACT.md and provenance/ADAPTATIONS.md.
- Current dimensional character direction takes precedence over historical flat-character defaults. Studio cutout heads are an explicit alternate treatment, not a replacement for dimensional actors.
- Never edit sources/: these are pinned source-only historical snapshots. Preserve provenance and third-party notices. Never treat old delivery/QA records as evidence for a new build.
- Keep this toolkit in the parent Books repository under Animations/ on the current session branch. Do not initialize a nested repository, create another GitHub repository, or change parent visibility. There is no blanket license for all inherited first-party source; preserve notices and flag redistribution-rights limitations.
- Required rights-cleared media may be committed under the curated `assets/fixtures/` catalog; follow `docs/MEDIA.md` and run `assets --verify`. Do not commit private narration, uncleared references, credentials, dependencies, large models or disposable renders. Fetch npm dependencies using npm ci.
- Root tools/animations.mjs is the supported entrypoint. Historical CLIs in sources/ and studio/ are not equivalent to the strict root pipeline.
- Keep absolute-time updates seekable. Ground actors to the actual support surface; test gait, contacts and opaque occlusion. Finite geometry is not proof of visual acceptance.
- Final render requires fresh ordered approvals and real voice/word evidence. Delivery additionally requires fresh machine QA plus human review. Never fake approvals or use estimated words as measured timing.
- Run npm run check and optional npm run test:browser. Browser tests, codec QA, reference comparison, listening and human acceptance are separate evidence types; report exactly what ran.

- Preview audio is a per-request choice: silent feedback and previews with audio are both valid. Follow the current request and ask if unspecified; do not infer a permanent preference from a past preview. Do not substitute silence for requested audio. Final-render voice/approval/QA requirements remain unchanged.

- Audio intake is explicit per request: see `docs/AUDIO_INTAKE.md` for supplied full mix/VO/separate stems, recorded/generated/online/library/procedural/hybrid sources, rights and supported import boundaries. Never stuff a full mix into clean voice, double mix, auto-acquire from the internet, invent provider outputs or relax final gates.

- Script-only/no supplied audio is explicit: `audioInput: script-only`, `voiceSource: generate`, `narration: synthetic`. Follow the staged script/voice/generate/decode/align/conform/review handoff in `docs/AUDIO_INTAKE.md`; planning never proves a script exists or executes TTS, and silent preview choice does not remove production narration.

- For an animation request, load `skills/animation-automation/SKILL.md` and `docs/AUTOMATION.md`. Use `automate plan` for read-only orchestration and `automate run ... --preview --audio <confirmed-mode>` for the strict technical loop. Explicitly author the scene; do not call a draft a finished animation. The runner cannot grant human approval or execute TTS/provider acquisition.
