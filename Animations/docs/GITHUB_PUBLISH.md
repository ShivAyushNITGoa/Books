# Publishing Animations inside Books

## Repository layout

Per the user's revised request, `Animations/` is a **regular folder in the existing `ShivAyushNITGoa/Books` repository**, on branch `arena/ee0ab61f-books`.

- Do not create a separate `Animations` GitHub repository.
- Do not initialize a nested Git repository or add a submodule/gitlink.
- Do not switch branches or change the parent repository's visibility.
- Track the toolkit's source, tests, documentation, notices and provenance only. Dependencies, media, generated output and local approvals remain ignored.
- Existing unrelated review artifacts outside `Animations/` are not part of this publication.

The earlier separate-repository creation attempt was refused by GitHub permissions. That approach is superseded; repository-creation access is not needed for the revised layout.

## Validate and push

Run from the **Books repository root**:

```sh
npm --prefix Animations run check
git branch --show-current
# Expected: arena/ee0ab61f-books
git add -- Animations
# Preserve all pinned source files even where inherited .gitignore patterns match them:
git add -f -- Animations/sources
git diff --cached --stat
# Inspect staged paths: no media, dependencies, output or gitlink should be included.
git commit -m "Add combined animation engine and studio under Animations"
git push origin arena/ee0ab61f-books
git rev-parse HEAD
git ls-remote origin refs/heads/arena/ee0ab61f-books
```

Verify local and remote commit IDs match before claiming the push succeeded. No credentials or tokens belong in chat or versioned files. If push fails with an authentication error, reconnect GitHub in Arena.

Run project commands from `Books/Animations/` as described in its README. The workflow file under `Animations/.github/workflows/` is a retained standalone workflow template; GitHub only auto-discovers workflows under the parent repository's top-level `.github/workflows/`.

Source licensing limitations remain documented in `LICENSE_STATUS.md`; changing the repository layout does not grant missing redistribution permissions.
