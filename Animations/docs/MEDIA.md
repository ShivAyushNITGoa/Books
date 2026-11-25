# Required media policy

The repository **may include media when it is needed**. The previous source-only import policy remains factual for immutable `sources/` snapshots, not a permanent ban on active-project assets. Never edit those snapshots or silently import all previously excluded media.

## What may enter Git

Small, intentional images/audio/video/fonts/models needed for a reproducible example or regression can be included when their exact provenance, permission, purpose and size are reviewed. Prefer original procedural diagnostics, openly licensed material with preserved notices, or explicitly authorized project assets. A filename, download URL, generated tag or a `cleared` field alone is not legal permission. Do not infer consent to publish a real person's voice/face from possession of the file.

The initial supported curated location is `assets/fixtures/`, with one record per file in `assets/catalog.json`. `.gitignore` makes an explicit exception for common curated media there, while continuing to ignore project renders/reviews/private recordings and caches. The exceptions do not apply to arbitrary media across the entire repository. New formats/production libraries need deliberate policy/catalog changes, not `git add -f` or removal of safety exclusions.

Catalog fields: slug `id`, safe `fixtures/...` path, `kind`, exact `bytes`, lowercase `sha256`, `purpose`, `source`, and `rights` containing `status: cleared`, `license`, permission `basis` and `allowedUse`. `UNLICENSED` originals are not a blanket redistribution grant. Preserve actual third-party license/attribution text when applicable.

```sh
node tools/animations.mjs assets --verify
# Recreate ONLY the bundled original technical fixtures if intentionally needed:
python3 tools/generate-fixture-assets.py
node tools/animations.mjs assets --verify
git diff -- assets/
git status --short -- assets/
```

The validator refuses missing/modified/uncataloged files, unsafe paths, symlinks, pending rights and size/hash mismatches. Current curated budgets: **8 MiB per file, 64 MiB total**. These are conservative repository budgets, not render-engine limits. Review larger assets and permitted external/Git LFS storage with the user; never enable LFS or install large model/media packs automatically.

## Runtime use and identity

The existing authoring server exposes curated files under **`/_assets/`**. URLs are same-origin, so browser-facing code works through a preview proxy without `localhost`. Project-relative assets still work inside their project mount. The shared asset catalog/files participate in runtime fingerprints; changing one makes previous look/preview/build/delivery records stale. `assets --verify` checks integrity; it does not decode every format or establish rights by itself. An existing trusted-local server is not authenticated private-asset hosting.

The two bundled assets are PNG color blocks and a WAV sync click. They are local technical fixtures—not a human voice, creative reference, final soundtrack or human-approved visual. Their generator uses only the Python standard library and no service/model.

## Keep local or external unless specifically reviewed

- Private/unreleased narration, recordings, likenesses, screen captures and confidential reference footage.
- Unlicensed or unknown-origin media and paid assets whose terms prohibit redistribution.
- API keys, account exports, `.env` files, model weights, browser/codec binaries and dependency caches.
- Routine preview/final exports and all render scratch/stems; retain selected evidence deliberately, not an entire render directory.
- Human approval records: media inclusion never authorizes a final render or delivery.

This policy concerns new work in `Animations/`; it does not claim a complete legal/media audit of the legacy Books repository.
