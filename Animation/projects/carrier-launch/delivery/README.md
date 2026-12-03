# Durable 2K delivery

`runway-at-sea-2k.mp4` is the complete native 1440×2560, 24 fps film.
The MP4 and its matching JSON metadata are deliberately Git-backed, not ignored
render caches. Keep them together so a fresh checkout can open the final player
without rerendering. Each file stays below GitHub's 100 MiB per-file limit.

After a new authorized render:

1. Run `tools/verify-final.py` on the completed output.
2. Run `node Animation/projects/carrier-launch/tools/save-delivery.mjs` from
   the repository root. It verifies the decoded-file report, size and SHA256
   before atomically promoting the MP4 into this directory.
3. Enable `deliveryReady` only after the encode is verified. Run the native-player
   test against the final preview server and record results in `DELIVERY.json`.
4. Commit and push this directory, the manifest and relevant source changes.

The preview server automatically chooses the rendered movie when a durable
file exists and the delivery-ready gate is enabled. Explicit `PREVIEW_MODE=live`
opens the source explorer instead. Native movie playback does not need WebGL.
