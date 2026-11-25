# Historical source reviews and evidence

These six reports and their `analysis/` evidence describe the **original pinned repositories**, not fresh acceptance tests of every file in the combined active runtime.

- Books: 947 original tracked paths reviewed, 666 non-media text/source files retained here, 281 media/binary assets excluded.
- Studio: 65 original blobs reviewed, 64 non-media files retained, one JPEG excluded.
- Historical recorded test counts, findings and hashes apply to those pinned snapshots and the described diagnostic conditions (including stubs where explicitly noted).
- Markdown source/evidence links were rebased to this repository. Links to deliberately excluded assets were replaced with an explicit omission label. Recorded JSON ledgers remain historical, not rewritten to pretend omitted media is present.
- Analysis harnesses may assume the original Books workspace directory layout and separate review dependencies. They are retained as audit/procedure source, not added to the supported root test command.
- Use `npm run check`, `npm run test:browser` and the root CLI for the combined system. See `../VALIDATION.md` for its own measured results and limitations.
- A finding in an immutable original remains visible even when the active adaptation fixes it. See `../../provenance/ADAPTATIONS.md` for that mapping.
