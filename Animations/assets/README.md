# Curated required media

Required media is permitted here under the [media policy](../docs/MEDIA.md). Private recordings, dependencies, models and disposable outputs are not curated assets.

`catalog.json` records purpose, source, exact bytes/SHA256 and explicit rights/usage scope per file. `node tools/animations.mjs assets --verify` checks the catalog/files, not legal sufficiency or creative quality. The root server exposes this directory at `/_assets/` and runtime fingerprints include its contents.

Initial originals are deliberately tiny diagnostic fixtures:

- `fixtures/color-target.png`: 96×96 RGB blocks with a center mark, for image decode/layout checks.
- `fixtures/sync-marker.wav`: one second of 48 kHz mono 16-bit PCM with two short triangle clicks. It is **not speech**, music, a commissioned sound design or final mixed audio.

They are generated without third-party input by `python3 tools/generate-fixture-assets.py`. Regeneration is explicit and overwrites only those two fixtures and their catalog; future additions require updating the generator/catalog deliberately. These original diagnostics do not clear inherited source licenses or confer blanket redistribution rights. No narrator, likeness or recorded personal data is present.
