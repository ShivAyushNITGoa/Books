# The Cloud Artist — portrait review 01

## Status and approval gate

**Full-duration interactive preview, awaiting user picture review/selection.** Not a delivered 2K MP4. The user corrected the original landscape assumption: this film is **9:16 for YouTube Shorts**, with **1440 × 2560 (2K portrait), 24 fps** delivery only after checking/selecting the preview. Do not start the full render or describe the capability still / three-second encode test as final delivery.

Selected English speaker: **voice-19**, explicitly chosen after the prior auditions were rejected. Preserve the supplied script. Four sentence-bounded takes are assembled at **native speed, no tempo processing or pitch shift**. The 1.1× instruction from the older Lake film is not inherited by this new production.

Duration: **96.31425 seconds**, approximately1:36. Delivery at24fps rounds up to2,312 frames /96.3333 seconds, with short audio padding. 69 short captions. Original source word preservation is tested after punctuation/case normalization.

## Recoverable assets

This project deliberately versions its generated selected-voice WAV takes under `assets/voice/`, the mastered `assets/narration-master.flac`, browser `assets/narration.mp3`, script, timings, scene source and production tools. These media are intentionally part of this user-requested production. Do not depend on ignored sandbox artifacts for recovery. The four take SHA256 values and lossless master SHA256 are recorded in `narration.json`. The raw unmastered assembly WAV is reproducible and ignored.

`tools/prepare-audio.py` mixes the original takes plus three restrained original synthesized airy/crystalline sound effects, masters with FFmpeg loudnorm, and writes FLAC + MP3. No music. Measured FLAC integrated loudness **−16.2 LUFS**, true peak **−1.5 dBFS**, LRA2.2LU. The playback rate is explicitly1.0; the original voice remains unchanged in pitch and speed. The source takes retain their unedited bytes.

Phrase boundaries follow measured acoustic pauses. Caption subdivisions within each phrase use proportional text weighting, **not forced word alignment**. Full words/timing are available for review; a passing source test does not mean manual listening or phoneme-level alignment. The film viewer has captions and transport controls; all picture typography/captions are drawn on the same canvas used for export.

## Visual direction

A custom ivory/orange twin-engine aircraft, detailed open turbofan nacelles and fans, cockpit windows, doors, swept wings, winglets, tail and badge. The volumetric wake is one bounded ray-marched medium with two engine streams, a condensation gap and deterministic spatial noise, rather than overlapping alpha-sprite clouds. Engine water-vapour markers are explicitly enlarged schematics, not a claim that water vapour is visibly orange. No flames/afterburner or black smoke comes from the engines.

Four dimensional sets: high-altitude flight, rounded cartoon pilot cockpit, a magnified molecular/crystal insert and a stacked two-plane moisture comparison. Navy/ice-blue atmosphere, warm ivory type and orange accents. Microscope insert features water molecules, hexagonal plates and attached crystal details. Ambient/directional lighting, real perspective and short authored camera pushes—not static illustrated slides.

There are **14 intentional editorial shots**. This Shorts production does not claim an uninterrupted physically realistic flight through molecular scales. Scale magnification and cloud growth are schematic/time-compressed. Eye/aim paths are independently authored, with quaternion checks inside each shot; intentional cuts are not mislabeled as camera glitches.

Retention beats:

-0–3s: aircraft and existing white wake; **WHY IS IT DOING THIS?!**
-15.78s: “A CLOUD” reveal, quick .32s camera push, short airy/crystalline sting.
-28.71s: falling temperature number, thermometer rule and frost accents.
-37.89–49.78s: enlarged warm molecules → tiny ice plates → burst at “BOOM”.
-49.78s: white trail and “CONTRAILS / condensation trails”.
-60.8–80.99s: stacked dry/humid comparison, dry wake fades and humid wake broadens.
-85.868s through ending: comparison remains on screen for more than the final10seconds. **“It’s basically making its own cloud!”** is the principal payoff; the humid wake grows into a broad thin cloud.

Safe composition: full-plane inspection shots stay within portrait bounds above captions. Captions stay inside x36–464/yapproximately730–830 at540×960. This reserves the right-side and bottom interface regions more conservatively than edge-to-edge text; actual Shorts UI can vary by device.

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
# A short low-resolution encode smoke test, not delivery:
LD_LIBRARY_PATH=/tmp/al2023/lib node Animation/projects/contrails/tools/render.mjs --width 360 --start 15.5 --end 18.5
# ONLY AFTER user picture approval:
LD_LIBRARY_PATH=/tmp/al2023/lib node Animation/projects/contrails/tools/render.mjs --approved
```

Full render defaults to1440×2560/24fps; uses the SHA256-checked **lossless FLAC master**, burned captions, H.264 yuv420p/CRF18 and192k AAC. Output goes to ignored `Animation/output/contrails/`. Complete-file decode runs automatically; metadata honestly marks `encoded-awaiting-visual-QA`. Inspect encoded native-resolution frames, transition sequences, sound and mux duration before delivery; source approval alone is not encoded approval.

## QA completed for review01

- All **2,312 delivery-frame camera poses** checked for finite values, gaze clearance and intra-shot rotation: max0.16311degrees/frame (intentional scene cuts excluded).
- **125 direct-canvas pixel probes**, no blank/low-signal frame in those samples. This is not full-native perceptual inspection of every frame.
- **14 full-aircraft endpoint framing checks** (detailed engine inserts intentionally crop the airframe).
- **14 backward-seek pixel hash roundtrips**, identical.
- Original script words and original selected-take hashes preserved; 69 ordered caption cues.
- Final comparison direct pixels: dry region0white pixels vs humid24,430 under the recorded threshold/regions.
- Actual unmuted browser playback at1.0×; audio clock10.9045 vs picture10.81s during the test (no separate attachment-only proof).
- One **1440×2560 still** confirms the full-size drawing pipeline. This is NOT a full2K video.
- A **3-second360×640/24fps encode**,72frames, using lossless audio; complete-file FFmpeg decode succeeded. Not a full-film export.
- **52 shared engine tests pass**; locked-reference integrity passes40 bundled files/20 original files. No shared engine change.
- Responsive390px viewport, no horizontal overflow; no page/shader/resource errors in the tested session.

Diagnostics are under ignored `Animation/output/contrails/review/`. Technical QA is not artistic approval or reference-film parity. The next step is the user's preview selection/corrections, then a full2K render and actual-encode QA.
