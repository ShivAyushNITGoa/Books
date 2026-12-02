# The Cloud Artist — portrait review 03

## Status and approval gate

**Full-duration interactive preview, awaiting user picture review/selection.** Not a delivered 2K MP4. The user corrected the original landscape assumption: this film is **9:16 for YouTube Shorts**, with **1440 × 2560 (2K portrait), 24 fps** delivery only after checking/selecting the preview. Do not start the full render or describe the capability still / three-second encode test as final delivery.

Selected English speaker: **voice-19**, explicitly chosen after the prior auditions were rejected. Preserve the supplied script. Four sentence-bounded takes are assembled at **native speed, no tempo processing or pitch shift**. The 1.1× instruction from the older Lake film is not inherited by this new production.

Duration: **96.31425 seconds**, approximately1:36. Delivery at24fps rounds up to2,312 frames /96.3333 seconds, with short audio padding. 69 short captions. Original source word preservation is tested after punctuation/case normalization.

## Recoverable assets

This project deliberately versions its generated selected-voice WAV takes under `assets/voice/`, the mastered `assets/narration-master.flac`, browser `assets/narration.mp3`, script, timings, scene source and production tools. These media are intentionally part of this user-requested production. Do not depend on ignored sandbox artifacts for recovery. The four take SHA256 values and lossless master SHA256 are recorded in `narration.json`. The raw unmastered assembly WAV is reproducible and ignored.

`tools/prepare-audio.py` mixes the original takes plus three restrained original synthesized airy/crystalline sound effects, masters with FFmpeg loudnorm, and writes FLAC + MP3. No music. Measured FLAC integrated loudness **−16.2 LUFS**, true peak **−1.5 dBFS**, LRA2.2LU. The playback rate is explicitly1.0; the original voice remains unchanged in pitch and speed. The source takes retain their unedited bytes.

Phrase boundaries follow measured acoustic pauses. Caption subdivisions within each phrase use proportional text weighting, **not forced word alignment**. Full words/timing are available for review; a passing source test does not mean manual listening or phoneme-level alignment. The film viewer has captions and transport controls; all picture typography/captions are drawn on the same canvas used for export.

## Visual direction — latest user correction

User explicitly requested **everyday ground-level human views**, not repeated overhead/upper-wing aircraft angles, with a clearly visible white trail. Review03 replaces all11 general outdoor aircraft shots with a dedicated ground-observer scene. Eye height is1.65–1.68 model metres; camera aim points upward toward a plane200m above the model ground. The plane is a small distant underside silhouette, not a banked hero model floating beside a chase camera. Actual distances/aircraft scale remain illustrative.

The volumetric contrail is310 model units long, near-white against a blue sky, with distinct paired streams, a short condensation gap and no competing clouds across its silhouette. Brightness comes from optical density and a white scattering colour, not a flat white stroke pasted over the image. Nearby cumulus is lower and peripheral. Dry-air disappearance and humid broadening still change the actual volume. Final comparison planes are tilted away from the previous upper-wing presentation.

The ground lookout, rounded pointing child, continuous river/farm terrain, village, trees and fence remain in the opening/return. The three-dimensional pilot notebook/pencil, moving cloud drawing, sectioned turbofan with7 rotor stages, internal combustion, enlarged exhaust water, thermometer, smoke-vs-ice exhibit and moisture instrument remain. Molecular inserts separately show mixing, nucleation/droplet/freezing, representative millions, sublimation, deposition and crystal growth. Model scale and time are schematic, not surveyed geography/fluid simulation.

**30 shots cover all43 narration clauses**. `SCENE_AUDIT.md` and `storyboard.json` provide a phrase/action map. One visual action may span adjacent clauses; there are no meaningless extra cuts for connective words.

The last10seconds retain the vertically stacked dry/humid comparison. A small3D drawing-pilot inset in the header resolves the artist line without replacing either lane. Voice19/native timing and the supplied text remain untouched.

## Two distinct preview modes

- `index.html?mode=live`: the **unrendered** deterministic Three.js source. Audio remains disabled until the first picture completes. Bootstrap/runtime errors are surfaced and pause audio rather than silently continuing audio-only.
- `index.html?mode=video`: the **rendered** H.264/AAC review,360×640 at12fps, with the entire96.314s narration at native speed and burned captions. It requires no WebGL and uses the video element's shared picture/audio clock. This is not the final2K export. The mode links let the user choose explicitly.

The user's screenshot exposed an actual client-side blank-picture failure despite local source tests. Do not dismiss that report on the strength of sandbox WebGL tests. The native video player provides a GPU-independent review path; the exact original client graphics failure was not remotely reproduced. Live mode now gates playback on initialization and reports failures.

## Scientific scope

The film keeps the user's exact script rather than quietly replacing their words. It illustrates **exhaust contrails**, not every kind of aerodynamic condensation trail.

- Jet combustion produces water vapour; mixing with sufficiently cold air can form small droplets which freeze / ice crystals. The script compresses the droplet and nucleation stages.
- **−40°C is illustrative**, not a universal on/off threshold. Pressure, temperature, humidity and engine/exhaust properties matter (Schmidt–Appleman formation criterion).
- Persistence requires sufficient ambient humidity **relative to ice**; ice-supersaturated air allows crystals to grow. “Humid” in the supplied narration is shorthand, not ordinary ground-level relative humidity.
- Disappearance in dry air is **sublimation**, not smoke dispersal or liquid evaporation.
- The crystals don't have to collide into a solid line: many separate particles scatter light, creating the visible trail.
- Wide humid contrails can spread into contrail cirrus. Growth/duration are time-compressed, no weather or climate-impact calculation is claimed.

These are general-science production notes, not a claim of new external source verification or a measured atmospheric simulation.

## Run / render

From repository root:

```sh
npm ci --ignore-scripts --prefix Animation
node Animation/projects/contrails/tools/preview.mjs
```

Opens on **0.0.0.0:4999**, root redirects to `/projects/contrails/index.html`. Relative browser URLs only. Shared static server permits the preview host, supports byte-range media, and does not block embedding. No older movie or approved shared engine files are modified.

Browser QA uses Playwright and an installed Chromium. In this sandbox Chromium133 was unpacked from `@sparticuz/chromium@133.0.0` under ignored `Animation/output/contrails/tooling/`; its `al2023.tar.br` libraries were unpacked under `/tmp/al2023`. Test/render environment: `CHROMIUM_PATH=/tmp/chromium LD_LIBRARY_PATH=/tmp/al2023/lib`. These browser binaries/libraries are NOT project assets and must not be committed. On a normal machine set `CHROMIUM_PATH` to its compatible installed browser. Audio preparation / default FFmpeg discovery uses `Animation/.venv` with `imageio-ffmpeg`, or supply `FFMPEG_PATH` directly to the render tool.

```sh
LD_LIBRARY_PATH=/tmp/al2023/lib node Animation/projects/contrails/tests/film.mjs
# Low-resolution rendered review ONLY; not the final2K delivery:
LD_LIBRARY_PATH=/tmp/al2023/lib node Animation/projects/contrails/tools/render.mjs --preview --width 360 --fps 12
# Native-player QA with WebGL deliberately disabled:
LD_LIBRARY_PATH=/tmp/al2023/lib node Animation/projects/contrails/tests/review-player.mjs
# A short low-resolution encode smoke test, not delivery:
LD_LIBRARY_PATH=/tmp/al2023/lib node Animation/projects/contrails/tools/render.mjs --width 360 --start 32.5 --end 35.5
# ONLY AFTER user picture approval:
LD_LIBRARY_PATH=/tmp/al2023/lib node Animation/projects/contrails/tools/render.mjs --approved
```

Full render defaults to1440×2560/24fps; uses the SHA256-checked **lossless FLAC master**, burned captions, H.264 yuv420p/CRF18 and192k AAC. Output goes to ignored `Animation/output/contrails/`. Complete-file decode runs automatically; metadata honestly marks `encoded-awaiting-visual-QA`. Inspect encoded native-resolution frames, transition sequences, sound and mux duration before delivery; source approval alone is not encoded approval.

## QA — review03

Current source diagnostics: ignored `Animation/output/contrails/review03/qa.json`.

- All43 clauses mapped to30 shots; original words, voice-take hashes and69 caption cues preserved.
-2,312 delivery-frame camera poses; max intra-shot rotation0.32149°/frame.
-11 ground-observer shots checked at both ends for human eye height and upward gaze; no general outdoor aircraft shot retains an overhead camera.
-157 canvas signal probes,20 full-aircraft endpoint framing checks,14 pixel-identical seek roundtrips.
- White-trail visibility in the ground-view sky: **3,746 white pixels across297 sampled columns**, with a stricter600pixel/240column minimum. Text/aircraft excluded from that sky region.
- Final comparison sampled regions:68 dry vs10,699 humid white pixels.
- Actual unmuted native-speed playback: audio10.8972 vs picture10.77s at sampling.
- One1440×2560 capability still; this is not a full2K encode.
- No page/shader/resource errors in the final source test.390px viewport no horizontal overflow.
- Direct rendered frames inspected for the new ground sky, naming beat, spreading wake and final comparison. The white wake is clear and long against the blue sky.

Full2K export remains gated on picture approval. Technical checks do not substitute for artistic approval or native-encode review. The rendered review is a separate lower-resolution deliverable; its completed-file decode and native-player checks must be recorded separately.

### Rendered review completed

`assets/review03-preview-360.mp4` is the complete current ground-view review, not either abandoned review02 render. Metadata:96.333333s including final frame padding,360×640,12fps,1,156frames,H.264/AAC,burned captions,voice19/native1.0×. Whole-file FFmpeg decode passed. The small review MP4 and poster are intentionally versioned as user-requested portable review media; large final renders remain ignored.

`tests/review-player.mjs` passed with **WebGL explicitly disabled**: picture ready360×640/duration96.333333s,15 sampled decoded-video frames with nonblank signal,unmuted playback at1.0×,decoded frame counter advancing443 frames after seeks/playback,UI/audio clock within0.13s,390px layout,no console/resource errors. Native player imports no Three.js/live world code and pauses when hidden. Actual encoded stills extracted at3.5,79.5 and95s were inspected for the long white trail and comparison.

Opening `/` defaults to the rendered player. `?mode=live` remains available from the mode link for unrendered source review. No final1440×2560/24fps video has been generated.
