# 2K narrated master — split parts

The full 2K delivery file (`molasses-flood-rebuilt-narrated-2k.mp4`,
167,303,610 bytes) exceeds GitHub's 100 MB per-file git limit, so it is
committed here as four ordered parts produced by `split -b 48m -d`.

- **Format:** 1440×2560 (9:16 portrait 2K) · 24 fps · H.264 High + AAC 48 kHz mono
- **Length:** 185.55 s (3:05) · 4453 frames · captions burned in · 1.2× delivery
- **sha256 of the reassembled file:**
  `9d1ee6d7e6616c1b88552a8179a4bda4013501d2fa8530bd1004cf5c2b6dedd7`

## Reassemble

From this directory:

```sh
cat molasses-flood-2k.mp4.part-* > molasses-flood-rebuilt-narrated-2k.mp4
sha256sum molasses-flood-rebuilt-narrated-2k.mp4
```

The digest must match the value above; then move the file next to the 720p
delivery in `delivery/` (that path is git-ignored for the 2K master).
