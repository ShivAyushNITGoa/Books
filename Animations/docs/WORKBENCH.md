# Guided planning workbench

Run from `Animations/` with **Node 22+** (no browser automation package, AI key or build step required to serve this UI):

```sh
node tools/animations.mjs workbench --port 3334
# equivalent after npm ci:
npm run animations -- workbench --port 3334
```

Open the exposed port. The CLI binds `0.0.0.0`, serves only explicit UI routes and uses same-origin API URLs so proxied previews do not call a user's localhost. Stop with Ctrl-C. This is a local authoring utility, not authenticated multi-user hosting; anyone with access to the preview can use its read-only planning endpoints. Do not expose confidential briefs casually.

## What it does

- Shows all **21 canonical questions** from the same planner used by the CLI, grouped into independent appearance/dimension/content/pace/tone/presentation, sound and resource choices.
- Starts with `previewAudio: ask` and rights pending. Do not infer a permanent audio preference. No sound/media service is invoked.
- Edits an intent brief and a bounded **100-shot UI board**. The core intent/CLI contract supports up to 1000; larger intents need the CLI rather than this editor.
- Splits the last shot, explicitly distributes shots evenly, removes a shot while extending a neighbor, and edits linked integer frame boundaries. Shot IDs, acceptance criteria, asset references and six independent shot overrides remain editable. Backend status remains visible; a proposed engine is never installed or silently substituted.
- Preserves shot timing when duration changes, returning a validation error until the user deliberately fixes the timeline. Even distribution is a user action, not a hidden retiming policy.
- Resolves through the existing strict server-side planner/intent functions. Results show blockers/warnings, delivery geometry/timebase, routing, processor stages, memory arithmetic, optional imported calibration and all nine production steps.
- Imports either strict planner answers or intent v1 JSON. Asset declarations are text, **not media uploads**; permission/filesystem presence is not established by declarations.
- Downloads normalized intent, answers, resolution or a provider-neutral AI handoff. Contract-valid but blocked plans may be exported to preserve unsupported requirements. Invalid or currently unvalidated edits disable exports, and late responses from older revisions cannot replace current results.

Exports are planning artifacts, not executable projects, approved scripts or rights grants. Author or explicitly migrate the supported request using the CLI. No workflow step runs because it is shown in the page.

## Data, boundaries and HTTP safety

The application uses browser/server memory and explicit downloads; **no automatic browser storage or server project writes**. Closing/reloading discards unsaved changes. Importing JSON sends its contents to this same-origin planning server for validation, not to an AI provider. Briefs, asset names, facts and free text can still be confidential; inspect downloads/handoffs before sharing. A handoff explicitly requires privacy review and never grants human approval.

Only `/`, `/app.js`, `/model.js`, `/style.css`, `/api/schema`, `/api/plan` and `/api/intent` exist. The server does not mount projects, source archives, credentials or the rest of the repository. There are no render, approve, generate or command-execution APIs.

- JSON POST only, matching Origin/Host plus a custom same-origin header; no permissive CORS/preflight.
- **256 KiB** request/import bound, including chunked request bodies; Node request/header timeouts.
- Safe path parsing, explicit route allowlist, no-store/nosniff/referrer headers and a self-only script/style/connect CSP. No iframe-embedding block, so the preview can be embedded by a coding environment.
- User text is rendered as text, never injected as HTML. These controls are not a hostile-code sandbox or a comprehensive web security certification.

Required rights-cleared media is still allowed through the [catalog policy](MEDIA.md); this UI does not import or publish it. Preview/final gates are unchanged.

## Actual verification

Four unit/HTTP regressions cover exact interval helpers, retained overrides/assets, no invented approvals/privacy clearance, endpoint equality with the CLI resolver, route isolation, malformed/unknown requests, same-origin checks, media-type restrictions and both sized/chunked oversized bodies.

The [real-browser smoke](evidence/workbench-smoke.json) edits two shots with mixed 3D/2D choices, preserves a proposed backend before choosing Canvas, changes audio, downloads/validates intent and handoff, imports them again, rejects invalid JSON, verifies no automatic retiming, tests inert HTML-like brief text, and checks a 390-pixel viewport for horizontal overflow. No external HTTP requests or localStorage persistence occurred in that fixture. This is browser/planning evidence—not a film render, cross-browser/accessibility audit, AI-client certification or creative approval.

```sh
node tools/restricted-runtime.mjs tests/workbench-smoke.mjs
# Or with normal Chromium dependencies provisioned:
node tests/workbench-smoke.mjs
```

The editor is form/shot based, not a drag-and-drop nonlinear timeline, asset browser or media player. Those remain separate future work.

Audio intake now includes full mix, VO only, separate stems, creation/hybrid/none plus independent voice/effects/music origins. [Audio intake limits](AUDIO_INTAKE.md) explain why source selection does not install a downloader/generator or make arbitrary imported stems renderable. Choices, unresolved asks and blockers survive exported intent/answers/handoff. Older answer imports receive explicit `ask` defaults.
