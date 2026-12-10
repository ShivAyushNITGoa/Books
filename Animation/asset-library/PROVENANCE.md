# Provenance, licensing and reuse rules

## Repository evidence
- `Animation/THIRD_PARTY.md` identifies Three.js r170 under MIT and the Inter/Noto font families under OFL.
- Project-created geometry, shaders, code, generated textures, and other assets do not acquire a blanket open-source license merely because they are in this repository.
- Alexandria includes AI-generated texture references; user-supplied reference materials are not automatically open stock assets.
- Aral Sea earth/map textures include per-asset credits and provenance records; inspect those files before reuse.
- Some branches include externally sourced audio/SFX with separate license files. Audio is not part of this 3D library, but its notices must not be dropped if referenced.

## Rules
1. Every copied asset records original branch, path, commit/ref where known, and original project.
2. Keep original copyright/license notices with any third-party code, texture, font, or model.
3. Do not infer commercial-use rights from availability in a private repository or from AI-generation alone.
4. Mark rights as `unknown` until the underlying asset provenance is checked.
5. Prefer reimplementing a generic procedural method over copying coupled project code when provenance or dependencies are unclear.
6. No real-world insignia, weapon systems, or military performance claims are introduced by the generic aircraft assets; the source fighter itself is documented as generic and unarmed.
7. Never overwrite locked or approved production deliverables during extraction.

## Required catalog fields
`id`, `name`, `category`, `status`, `source.branch`, `source.path`, `source.commit`, `dependencies`, `license_status`, `units`, `origin`, `dimensions`, `api`, `validation`, and `notes`.
