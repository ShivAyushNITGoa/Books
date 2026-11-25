# Explicit intent-to-project draft migration

`intent` remains read-only planning. The separate `migrate` command now creates an **unapproved, editable draft scaffold** for the implemented dimensional lane. It does not turn arbitrary prose/requirements into a finished scene.

From `Animations/`:

```sh
npm run animations -- intent docs/universal/example-dimensional-intent.json
npm run animations -- migrate docs/universal/example-dimensional-intent.json --draft
npm run animations -- validate projects/dimensional-draft
npm run animations -- inspect projects/dimensional-draft
npm run animations -- serve projects/dimensional-draft --port 3333
```

Before creating a real project, copy/edit the example and choose a unique `id`. An existing destination is never overwritten; there is no `--overwrite` migration option. The existing mixed 3D/Manim example is deliberately **not** migratable through this draft lane.

## Supported scope

- Valid production intent v1, exact global duration/frame rounding and contiguous shot IDs/boundaries.
- Existing `dimensional-three` backend, **3D**, **stylized** appearance and **English** typography placeholders. Unsupported backend, dimension, appearance, language or root duration/geometry is rejected before destination creation—never silently substituted.
- Requested vertical/landscape/square delivery geometry, within existing root bounds and 30 fps.
- Volumetric demonstration actor and shared studio set with a centered, clearly labeled `DRAFT` sign; absolute-time movement and runtime shot intervals match the generated manifest.

These are placeholders. Tone, editorial pace, presentation, acting, diagrams, set/camera, actual script and all shot acceptance criteria still need authorship. They are retained in `production-intent.json`, `storyboard.json`, `visual-bible.md`, `migration.json` and `MIGRATION.md`; the generator does not claim to have implemented or approved them. Even a technically loadable draft may need timing/composition changes before its chosen preview passes QA.

## Files and safety

A new `projects/<intent-id>/` contains:

- strict executable `project.json` and exact normalized `production-intent.json`;
- copied root template `index.html`/`sets.js` plus generated `film.js` with exact shot intervals;
- topic, visual requirements, placeholder cast and storyboard;
- an intentionally **empty** `script.json` (not invented narration);
- migration report and explicit pending-work checklist.

No declared asset is copied or fetched. No voice is assigned, no estimated words are fabricated, no QA or approvals are imported, no network/render/application is launched. Rights declarations stay pending as provided; migration is not clearance. `voice` and `words` remain null, even if the intent declares a recording asset. Assign authorized local files deliberately after writing the actual script.

The destination is created exclusively. Existing directories/files/symlinks cause failure outside cleanup, preserving prior work. A symlinked projects mount is refused. Write failures clean only the newly owned destination. This is trusted local authoring, not a hostile multi-user filesystem sandbox; forced termination can leave a partial draft that must be inspected manually, not overwritten automatically.

## After migration

1. Author the script and storyboard, resolve facts/rights and replace every demonstration action/set/camera as needed.
2. Review style and character identity. The draft label is not permission to substitute an unrequested final treatment.
3. Choose preview mode for this request: `silent`, `narration`, `mix` or non-speech `soundtrack`. See [preview modes](PREVIEWS.md). The migration itself does not choose an unresolved preview preference or start rendering.
4. For speech, assign actual consented narration and corrected measured words; no placeholder word timing is supplied.
5. Inspect, render and QA the selected preview; review actual visuals/audio.
6. Obtain all fresh ordered approvals before final rendering/delivery. Generated content contains **no** approval records.

## Actual verification

Six automated regression tests cover explicit draft consent, retained intent/timeline, unsupported selections, root project loading, no assets/voice/approvals, existing directory/symlink preservation, no creation on unsupported input and actual CLI usage.

The optional [browser smoke evidence](evidence/migration-smoke.json) was generated from a two-shot draft. Migration first produced requested 1080×1920 geometry; the diagnostic then downsampled to 160×284. Six shot boundary/middle frames passed inspection, out-of-order seeks produced equal actual JPEG pixels, and final rendering was rejected for missing topic approval. The test project was removed. This is not full-HD performance, whole-film encoding, semantic authorship, language coverage or human creative acceptance.

```sh
node tools/restricted-runtime.mjs tests/migration-smoke.mjs
```

Broader adapters, detailed styles, language/font proofs and authored-content generation remain in the [work queue](ROADMAP.md).
