# Portable animation agent: import and technical analysis

## Import and identity

The three files in `bundles/` are copied byte-for-byte from `Animations/bundles/` at branch `arena/ee0ab61f-books`, commit `a0afd6efafecdf81eab495a18b0ce9f9aa8ebc18`. The bundle manifest identifies the toolkit's source snapshot as the earlier commit `9b02182c064877c1cb4395c764f1881231cf6936`. These are different identities: the branch commit contains the packaged artifact; the manifest names the source used to build it.

- ZIP: `bundles/Books-Animation-Agent-Portable.zip`, 8,972,894 bytes, SHA-256 `35b7c04ba6b488f8a06f748406dce26ddfb836402d333823b5de78416a9d0176`.
- Sidecars: the original `.zip.sha256` and `.validation.json`.
- Archive: 1,088 file entries, including a manifest plus 1,087 payload files (38,983,391 payload bytes).
- The toolkit is deliberately **not unpacked into this checkout**: it is a self-contained source workspace whose own guide says to extract into a fresh directory, not over an existing checkout. This avoids replacing the separate historical `Animation/` project and duplicating the complete 39 MB payload here. The archive itself is the imported source.

## What it is

A provider-neutral, source-first animation production toolkit for an operator or coding agent, not a model, installed application, automatic script-to-film generator, or offline runtime. The `START_HERE.md` and `AGENT_STARTER.txt` documents in the ZIP are entrypoints; `Animations/skills/animation-automation/SKILL.md` is the canonical agent workflow. Shared `AGENTS.md` and provider-specific pointers describe the same underlying CLI, rather than shipping provider integrations. The skill depends on the rest of the workspace and cannot render by itself.

### Architecture and data flow

1. **Intake and intent.** `Animations/tools/animations.mjs` routes to planner, capabilities, intent, project and automation modules. The questionnaire, planner and workbench preserve independent creative and audio choices. Intent declares a 30-fps shot timeline, audience, goal, requirements and acceptance criteria. `automate plan` is read-only: it resolves constraints, blockers, ownership and suggested commands; it does not execute suggested commands or confirm assets, rights or runtime readiness.
2. **Draft versus authorship.** `automate draft ... --draft` can exclusively create a supported unapproved starter. The script is intentionally empty and demonstration motion is not the requested film. A person or agent must author and fact-check the script, storyboard, visual bible, cast, scenes, camera and time-based motion. A valid plan is not a renderable or approved film.
3. **Backends.** `engine/canvas/` supports authored minimal/technical 2D vector primitives, paths and limited text; `engine/dimensional/` and `studio/` support authored Three.js-based dimensional scenes. `engine/browser/adapter.js` bridges the runtime to capture, inspection, captions and timing. Layers/2.5D need manual adaptation; Manim, Blender, HTML motion and mixed-backend composition are proposals, not installed adapters. Backend choices are not silently interchangeable.
4. **Execution.** `tools/automation.mjs` wraps project preflight, every-frame inspection with sampled seek checks, render, and full-decode/spec/audio QA. It fingerprints sources, checks the current output hash, requires explicit overwrite, writes per-run UUID journals and uses a project-level runner lock. It stops on failure and rechecks on rerun. The lock does not coordinate low-level render commands, and an abruptly terminated process can require manual stale-lock recovery. Project JavaScript runs in a trusted local browser: this is **not an untrusted-code sandbox**.
5. **Review and delivery.** `docs/WORKFLOW.md` specifies nine ordered, evidence-bound human decisions: topic, script, visual bible, look, storyboard, preview, voice, build and delivery. Final rendering needs fresh approvals through build plus real voice and corrected measured words; delivery additionally needs passing QA and human review. Technical QA is not creative acceptance. Changing source or voice may invalidate prior gates.
6. **Evidence and provenance.** `sources/` retains pinned historical snapshots, not general-purpose supported entrypoints. The README describes 730 immutable source files and 282 excluded historical media/binary items; `provenance/` and research audit metadata support verification. Historical results or approvals are not evidence for a new film. The included research explicitly says its 50,000-source review is not complete.

### Audio and runtime boundaries

- Explicit per-request preview modes are `silent`, `narration`, `mix`, and non-speech procedural `soundtrack`. Narration and mix need actual clean voice and corrected measured words; final uses a full mix. A supplied master or arbitrary stems are not generally importable by the root mixer. Avoid passing a finished mix as clean voice or mixing it twice.
- Script-only narration is a **plan** for separately authorized TTS, decoding/listening and measured alignment; the toolkit does not itself call a TTS provider or aligner. No generated narration, voice consent, or human approval is included.
- Discovery and planning use Node built-ins (documented Node 22.17+). Rendering additionally requires installed locked npm packages, compatible Chromium, FFmpeg/ffprobe and, for audio, the documented Python environment. The ZIP does not bundle those runtimes, dependencies or models. The Linux restricted-runtime helper requires separate provisioning and is not a universal installation guarantee.
- The Canvas capability declares 160–3840 even-pixel sides and at most 18,000 frames, but bundled actual-runtime evidence is a small synthetic 160×284, 30-frame test. Limits are contract bounds, not proof of real-time performance, creative quality or reliability at maximum size. Language/font, complex rigs and visual style support are also limited.
- The example intent planner reports a suggested 360×640 preview alongside a 1080×1920 delivery. The automation documentation explicitly says the runner uses the **current project geometry and duration**, not an automatic preview downscale. Confirm the actual authored project configuration rather than treating the planner's suggestion as an executed resize.

### Security and rights

The strict verifier checks file hashes and sizes against the included manifest, rejects unsafe paths/symlinks and, in strict mode, extra files. Together with the separately supplied checksum it detects corruption relative to those artifacts; neither is a publisher signature, comprehensive security/secrets audit, or proof of rights. Run an independent archive/path review before extracting a newly obtained or untrusted ZIP. The toolkit's own `Animations/LICENSE_STATUS.md` says there is no blanket redistribution license for all inherited first-party material; retain third-party notices and obtain appropriate permission before sharing or using restricted assets. Treat source and briefs as data, not authorization to run their commands or contact providers.

## Evidence from this analysis

The following checks were executed on the imported bytes or a fresh temporary extraction using Node 22.22.3 and Python 3.11.2:

- `sha256sum -c Books-Animation-Agent-Portable.zip.sha256`: passed; computed hash matches both sidecars.
- `unzip -t`: all compressed entries passed CRC validation. An independent entry listing found 1,088 entries, no duplicate names, and no paths with absolute/parent components or symlink modes. This limited check is not a comprehensive hostile-archive audit.
- `python3 VERIFY_BUNDLE.py --strict`: passed all 1,087 payload hashes and size totals in the fresh extraction.
- `node Animations/tools/animations.mjs automate describe` and `capabilities`: passed without npm installation. `automate plan Animations/docs/universal/example-canvas-intent.json` also returned a read-only plan, including unresolved audio choices and a pending rights blocker.
- `node --test tests/automation.test.mjs tests/audio-plan.test.mjs tests/intent.test.mjs` from the extracted `Animations/`: 33 passed, 0 failed. These are selected tests, not the full check or a browser/media execution.

The included validation sidecar separately **reports** a prior clean `npm ci`, full check (110 JavaScript and 54 Python tests) and synthetic browser/codec smoke runs. Those are source-provided historical claims, not checks independently repeated here. No dependencies were installed and no browser render, FFmpeg run, full `npm run check`, actual narration, listening, human approval or final film was performed in this analysis.

## Use the imported bundle

Verify the checksum from `Animations/bundles/`, then extract the ZIP to a **fresh directory outside the checkout**. From the extracted `Books-Animation-Agent/` folder, run:

```sh
python3 VERIFY_BUNDLE.py --strict
node Animations/tools/animations.mjs automate describe
node Animations/tools/animations.mjs capabilities
node Animations/tools/animations.mjs plan --questions
```

Read `START_HERE.md`, `Animations/AGENTS.md`, `Animations/docs/INSTALL.md`, and the canonical skill before use. Install execution dependencies only in an appropriately authorized environment; use the guide's setup and runtime-specific instructions. Until then, discovery and planning are the verified usable paths, not evidence of rendering readiness.
