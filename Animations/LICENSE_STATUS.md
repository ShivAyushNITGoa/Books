# License and redistribution status

This folder is a **research/development integration within Books**, not a newly MIT-licensed fork of everything it contains. It follows the parent repository's visibility; no separate repository or visibility setting is created.

## Source origins

- Books: https://github.com/ShivAyushNITGoa/Books at `653206fdd3e351fd42a7bbf4c3fe1ea4567dd848`.
- 3D Video Studio: https://github.com/codewithsiddique-04/3d-video-studio at `f26f4d7f38cf2629072e5d93bf4a867d3b57fb75`.
- Per-file inclusion/exclusion, hashes and sizes: `provenance/sources.json`.

The reviewed trees did **not** supply a blanket license for all first-party source. Public visibility and the ability to inspect a repository are not blanket redistribution permission. Inclusion in the parent repository does not itself grant missing rights. Obtain permission or replace restricted implementations before distribution outside existing rights.

## Preserved third-party notices

- Books’ bundled Three.js and vendor license are retained under `sources/books/Animation/engine/vendor/`; see that notice for the bundled runtime. The active engine uses npm Three 0.187.0 under its own MIT notice.
- Studio procedural audio explicitly includes an inherited MIT notice in `studio/engine/audio/LICENSE-third-party.txt` (also in the immutable source snapshot). Retain it for derived audio code. It does not automatically cover unrelated studio visual/editor code.
- Historical `THIRD_PARTY.md` and project-specific notices are retained in the Books source snapshot. Some refer to intentionally omitted assets; they are not proof that those assets are present here or usable for a new production.
- Root installed dependencies retain their own notices in their packages: Three, Playwright, Poppins/font packages, optional Chromium runtime, ffprobe binary package and Python packages. FFmpeg/ffprobe codec builds have their own license obligations; consult the specific installed distributions before redistribution.
- No blanket license grant for upstream code is implied by the new glue, README, package metadata or repository creation. Root `package.json` is marked `private: true`, `license: UNLICENSED`.

## Historical exclusions and required new media

The immutable source imports excluded audio/video recordings, still/reference images, font binaries, model weights, archives and opaque production assets. This remains true for those snapshots. New required media may now be curated under [the active media policy](docs/MEDIA.md); two original procedural diagnostics are cataloged with hashes and limited usage, not a blanket redistribution grant. The original source snapshots may contain asset names, historical QA data and references to absent media. Do not fetch/reupload those materials without separate authorization. Do not commit credentials, private narration, model downloads, dependencies or disposable generated renders/review screenshots. Required rights-cleared media is allowed only through deliberate provenance/permission/size review.
