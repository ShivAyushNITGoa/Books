# Books animation agent bundle — start here

This ZIP is a **portable source/toolkit workspace**, not an AI model, a preinstalled
app or a universal “upload once and render” plugin. It contains the skill plus
all committed toolkit files needed by the supported execution and verification
paths. Use it for your own authorized work; it grants **no new redistribution
license**. Read `Animations/LICENSE_STATUS.md` before sharing it with others or
uploading it to a third-party service. Private scripts/assets also need permission
to leave your machine.

## 1. What is inside / what is not

The extracted archive has one folder, `Books-Animation-Agent/`:

```text
Books-Animation-Agent/
  START_HERE.md              this guide (also Animations/docs/BUNDLE.md)
  AGENT_STARTER.txt           copy/paste task starter
  VERIFY_BUNDLE.py           offline SHA256 integrity checker
  BUNDLE_MANIFEST.json        source commit, paths, sizes, SHA256s, scope/rights
  AGENTS.md                  shared repository policy
  CLAUDE.md / GEMINI.md       pointers, not provider SDKs
  .github/copilot-instructions.md
  Animations/
    skills/animation-automation/   SKILL.md + reference + CLI wrapper
    tools/ engine/ studio/        active CLI, 2D/3D engines, mixer and QA
    templates/ examples/ ui/      source starters, demos, planner/player UI
    package.json / package-lock.json / requirements.txt
    capabilities/ agent.json docs/ tests/
    assets/                       two cataloged local diagnostic fixtures
    provenance/ sources/          preserved notices and immutable source evidence
    research/                     inventory/review evidence and offline verifiers
```

Historical sources and research metadata are retained because the full standard
check verifies them. They are **not** 50,000 bundled upstream implementations,
new source reviews, installed alternative backends or permission to run every
historical script. Use the supported root CLI only. The source archive is data
and reference, not your new project.

Excluded: `.git`, credentials, `.env` files, local/untracked work, private projects,
review decisions/approvals, renders, private recordings, model weights,
`node_modules`, Python environments, browser/codec binaries and unrelated Books
productions/media. This is the complete **animation toolkit**, not a dump of the
entire Books repository. Only the two explicitly cataloged diagnostic media
fixtures are included; neither is narration. Required user media comes separately
with rights/consent.

## 2. Extract and verify first

Unzip into a fresh directory. Open a terminal **inside `Books-Animation-Agent/`**.
Do not extract over an existing checkout or overwrite newer user files. No new
Git repository is initialized or needed to run the toolkit.

```sh
python3 VERIFY_BUNDLE.py --strict
node Animations/tools/animations.mjs automate describe
node Animations/tools/animations.mjs capabilities
node Animations/tools/animations.mjs plan --questions
```

The archive has no `.git`; rebuilding the ZIP needs the original committed Books
checkout, but normal planning/rendering/testing does not. `--strict` is for a
fresh extraction: it rejects extra files too. After installing dependencies or
creating projects, use `python3 VERIFY_BUNDLE.py` to check original payloads only;
intentional source edits will correctly report a hash mismatch. Keep the original
ZIP/checksum as your unchanged baseline. The manifest is **not a digital
signature**, security audit or rights certificate. A separately supplied ZIP
SHA256 detects accidental replacement/corruption when its source is trusted.

All paths below assume the extracted top folder (or Books root). When running
inside `Animations/`, omit `Animations/` from command/file paths.

## 3. How to use it in each AI environment

**The deciding factor is tool access, not model brand.** Merely attaching a ZIP
does not install Node/Chromium/FFmpeg, give an assistant a terminal or register a
skill. Product UI, upload support, registration conventions and cloud runtime
limits vary by version, plan and organization. The instructions below use shared
files/CLI rather than undocumented product-specific import formats. No
product-by-product integration test or guaranteed auto-discovery is claimed.

| Environment | How to provide the bundle | What it can do / limits |
| --- | --- | --- |
| **Claude with a coding/workspace agent, e.g. Claude Code** | Extract locally; open/start the agent in the extracted folder (or existing Books checkout). Tell it to read `Animations/skills/animation-automation/SKILL.md`; paste `AGENT_STARTER.txt` plus your task. | With file and terminal permissions it can author scenes, run commands, diagnose errors and return actual artifacts. The CLI needs provisioned dependencies; the skill does not supply Anthropic access or authorize provider calls. |
| **Claude chat/Projects or a custom-skill interface** | If the interface supports the file, attach the ZIP for inspection; otherwise provide `SKILL.md`, this guide, starter and relevant source files. For any dedicated skill installer follow that client's current format; this workspace ZIP is **not guaranteed** to be its installable skill package. | Chat can explain/plan/propose files. Execution-enabled sessions may extract and run only what their sandbox supports. Do not assume terminal/render capability, skill registration or persistent workspace from an upload. |
| **Gemini with a coding agent / Gemini CLI** | Extract; start the file-editing/terminal client in that folder. Explicitly load the shared skill; the `GEMINI.md` pointer is included for clients that recognize it. Paste starter plus brief. | Same local authoring and automation when tools/dependencies/permissions exist. No Gemini SDK/key is required by this toolkit; the AI product's own access is separate. |
| **Gemini web/chat** | Attach supported files if allowed; ask it to inspect `START_HERE.md`/`SKILL.md`. If ZIP cannot be opened, paste the starter and focused files rather than all research. | Planning/source proposals unless the session actually provides workspace execution. It cannot honestly return a rendered film merely from discussing code. |
| **Arena Agent** | In this existing Books session the files already exist: use `Animations/skills/animation-automation/SKILL.md` directly. Else upload/extract the ZIP in an available workspace if supported and ask the agent to inspect it; do not create another repository. | With workspace tools it can edit/execute, provision allowed dependencies with permission, expose the workbench/preview and present actual outputs. Network/compute/timeout limits still apply. Keep all work on the session's assigned branch. |
| **ChatGPT with a coding agent / Codex-style workspace** | Extract into/open the working directory or use the existing repo; explicitly point it at `AGENTS.md` and the skill. Paste starter plus brief. | File/terminal-enabled execution follows the same contracts. Account/tool access is supplied by the product, not this ZIP. Do not assume that a normal chat has the same tools. |
| **ChatGPT web / custom GPT / uploaded knowledge** | Upload supported files/ZIP if your interface accepts it; first ask whether it can extract files and run Node plus external browser/codec processes. Otherwise use focused docs/source and take proposed edits to your local agent. | Knowledge/reference uploads are not application installation. A Python/file-analysis sandbox may inspect the archive yet lack Node/browser/codecs/network/persistence needed to render. Do not assume Custom GPT knowledge executes JS or registers the skill. |
| **Other agents / IDE assistants** | Open the extracted folder, explicitly load the skill and use the local CLI. Copilot/shared pointers are included. | Same capability-based boundary; actual file/terminal access and authorized resources determine automation. |

**Recommended practical setup:** use a file-editing agent with terminal access in
an authorized local/hosted workspace. Explicit manual loading of the canonical
skill works even when client-specific automatic skill discovery does not. Do not
copy only `SKILL.md` and expect the engines to travel with it; this skill depends
on the accompanying toolkit. Do not upload the entire archive as “knowledge” if
you only need a planning answer.

## 4. Install execution dependencies deliberately

Discovery/planning above need **Node 22.17+** and no npm packages. Rendering also
needs installed dependencies; the ZIP is not an offline runtime image.

From the extracted top folder:

```sh
cd Animations
npm ci
# Explicit browser installation; may require OS packages/admin/network permission:
npx playwright install --with-deps chromium
# Install FFmpeg + ffprobe with your OS package manager; confirm both are on PATH.
python3 -m venv .venv
# POSIX/macOS/Linux; on Windows use the environment's corresponding Scripts paths:
.venv/bin/python -m pip install -r requirements.txt
# Select this environment for sound mixing (or activate it in your terminal):
export PYTHON="$PWD/.venv/bin/python"
npm run check
node tools/animations.mjs doctor
```

For a configured Windows terminal, use Python's `Scripts/python.exe`/activation
and that shell's environment-variable syntax instead of the POSIX commands.
FFmpeg, ffprobe and a compatible browser must actually be executable in the
workspace. `CHROMIUM_PATH`, `FFMPEG_PATH`, `FFPROBE_PATH` and `PYTHON` overrides
are documented in `Animations/docs/INSTALL.md`. Restricted Linux x64 workspaces
can explicitly use the existing `tools/restricted-runtime.mjs` helper **after**
provisioning its documented npm/Python packages. No model or provider is installed
by the skill, and historical setup scripts should not be run blindly.

If networking/installations/browser execution are unavailable, ask the assistant
to stop at validated planning/source changes and return a local-execution handoff.
It must not fabricate a video, dependency installation or successful checks.

## 5. Give the agent an actual task

Copy **AGENT_STARTER.txt** into your assistant and fill in the brief. At minimum:
subject/script, audience, duration/aspect, dimension, appearance, pace/tone,
language, authorized assets/audio source and **this preview's audio choice**.
Leave uncertain items blank and have the agent ask. Do not paste credentials.

Example prompt:

> Read `START_HERE.md` and
> `Animations/skills/animation-automation/SKILL.md`. I want a 20-second vertical
> technical animation explaining how a piston works for beginners. Use dimensional
> stylized 3D, calm pacing and a friendly tone. Start with a silent visual preview;
> final narration will be generated from the script after I approve text and a
> permitted voice. Author the actual scene, not just a template. Tell me any
> unsupported requirements, obtain permission for installations/provider usage,
> run the applicable checks and return the actual preview plus its run report.
> Do not create human approvals for me.

### What the agent is expected to do

1. Inspect the toolkit/capabilities and ask unresolved creative/audio questions.
2. Produce a versioned intent with independent choices, shot timing, assets and
   acceptance criteria. Use `automate plan` to expose blockers; do not silently
   switch unsupported styles/engines.
3. Create an exclusive draft if supported, then **write the real script,
   storyboard, world, cast, camera and absolute-time motion**. Templates are
   deliberately unapproved placeholders, not a story-generation model.
4. Prepare authorized audio with available tools. With **script only / no audio**,
   retain `script-only` + `generate` + `synthetic`; approve text/voice, explicitly
   generate with chosen optional tools, decode/listen, align actual audio and
   correct measured words. The local bundle itself does not perform TTS/ASR.
5. Run the technical loop, stop on failure and return actual files/report paths:

   ```sh
   node Animations/tools/animations.mjs automate run projects/my-film --preview --audio silent
   # Or confirmed narration / mix / non-speech soundtrack, using actual prepared inputs.
   ```

6. Iterate from your feedback, record real human review decisions and obtain fresh
   ordered gates before final rendering. Final full mix is explicit:

   ```sh
   node Animations/tools/animations.mjs automate status projects/my-film
   node Animations/tools/animations.mjs automate run projects/my-film --final
   ```

7. Supply actual preview/final output, local `review/automation/<UUID>.json`, exact
   checks, warnings/blockers and next action. Successful encoding/QA is **not**
   human delivery approval.

Previews use current project geometry/duration, not an automatic low-res resize.
Narration/mix require actual clean VO and corrected measured script words.
`soundtrack` is procedural non-speech audio. Supplied full mixes/external stems
are explicit intake choices but a general import/remix adapter is still missing;
never stuff a master into the clean-voice path or double mix. No universal
photoreal/VRM/lip-sync/Blender/Manim/mixed-renderer adapter is implied. See
`Animations/docs/AUDIO_INTAKE.md` and `Animations/docs/AUTOMATION.md`.

## 6. Updating / rebuilding

In the original Books checkout, after committing intentional source changes:

```sh
python3 Animations/tools/package-agent-bundle.py --output Animations/bundles/Books-Animation-Agent.zip
```

The builder packages the **current committed snapshot only**, preserves hashes,
refuses an existing output and never reads private working-tree projects/caches.
Choose a new filename for a new build; do not overwrite a trusted older baseline.
The source commit is inside the manifest. ZIP creation is deterministic for the
same committed payload/toolchain. The archive is a local delivery artifact, not
a new repo, release upload, visibility change or an additional license grant.
