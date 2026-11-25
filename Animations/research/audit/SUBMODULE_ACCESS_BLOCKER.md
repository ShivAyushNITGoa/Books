# Additional submodule: pinned access blocker, not completion

Date: 2026-11-25. The current request asks for **one additional submodule**, beyond the previously expanded/text-reviewed `redotvideo/examples` child. That additional child review is **unfinished**.

The five remaining original gitlinks are in `blender/blender` at parent commit `755ada6b3da7acc305a6c06bc0ace9cd8c8cc60f`:

| Path | Exact gitlink revision |
|---|---|
| `lib/linux_arm64` | `a430aec2e47b565acc15e7c879bb67980e732e93` |
| `lib/linux_x64` | `bd0e2baa6748315282b8b95749d421c4b2ed8b4c` |
| `lib/macos_arm64` | `3cc5e2a51c1f8d839b8fcdcd3ef3552950b37da5` |
| `lib/windows_arm64` | `41506a7eea58329f080a957b252b75b347e6eb23` |
| `lib/windows_x64` | `877c39f494ea17402a1d9ce8cc078bddb754cc74` |

Pinned parent [`.gitmodules`](https://github.com/blender/blender/blob/755ada6b3da7acc305a6c06bc0ace9cd8c8cc60f/.gitmodules) declares `https://projects.blender.org/blender/lib-<platform>.git`, `branch = main`, `update = none` for each. The immutable gitlink above, **not `main`**, is the review target. Parent declaration fetched and Git-blob/byte/SHA256 verified: blob `29ec1f2635c49748b9b6348685edae18b8cbfc9c`, SHA256 `d36ff548f543bf12ecdd0e969ed8c9b42097f2af3f5ed92b0b0fbdec0820eeca`. Declaration text and baseline gitlink rows are retained in [evidence](evidence/blender-submodule-access.json); this parent reference is not counted among the new 100 source reviews.

## Why this cannot be marked done

This session allows outbound access only to GitHub/codeload/API, npm and PyPI hosts. `projects.blender.org` is outside that list. No direct-host request was made to bypass this boundary, and no child tree or source bytes were obtained. GitHub discovery did not establish an exact-pin mirror: `blender/lib-windows_arm64` returned 404; a similarly named `RoCRAFTEROCorp/FlexRenderX-lib-windows_arm64` repository had no commit matching the pinned ARM64 revision (422). Repository-name similarity is not provenance or commit equivalence.

No child inventory, semantic coverage, binary inspection, dependency/ABI/license certification or platform build/run is claimed. The expansion ledger is deliberately unchanged: **one previously expanded child, five unexpanded children**. Blender library repositories may include large binaries; even available source/text would not prove those libraries safe, compatible or correctly licensed.

## Exact resumption requirement

Obtain authorized access to a declared origin, or an archive of one exact pinned revision with independently verifiable tree/blob identities and appropriate distribution rights. Then:

1. Verify parent origin/gitlink, complete child tree, child paths/modes and nested submodules.
2. Inventory content and binary/text scope honestly; do not execute installers/builds during inventory.
3. Read/review actual source/text and licenses, record hashes/contracts/risks/reuse; classify binary/dependency limits separately.
4. Generalize the currently GitHub-only expansion validator only with origin validation and regression tests, if necessary. Do not forge a GitHub URL for this origin.
5. Recompute progress; claim completion only for the verified reviewed scope. Platform/runtime/binary acceptance remains separately evidenced.

This is a blocked part of the user's acceptance criteria, not a completed substitute submodule.

## Rechecked during the additional 500-source-boundary batch

On 2026-11-25, GitHub commit search for each of the five exact pins returned zero indexed matches ([queries/results](evidence/submodule-recheck-500.json)). Search-index absence does not prove origin/mirror absence. No direct blocked-host request, child download/inventory/review or new child completion occurred. Current complete source review count is 742; the source increase does not close any Blender gitlink.

## Renewed 5,000-source-file request

[Local reconciliation](evidence/submodule-recheck-5000.json) confirms the same five gitlinks at the pinned Blender parent. No network-policy change, exact-pin archive or proven mirror was established. Original-host access, child bytes/inventory/review and additional child completions remain zero for this request. Earlier GitHub commit-search results are referenced, not rerun or misrepresented as fresh discovery. The expanded source target does not authorize bypassing host restrictions or marking a different default branch as equivalent.
