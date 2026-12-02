# The Cloud Artist — portrait review 02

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

Review 01 was rejected by the user for insufficient scene coverage and world detail. Review 02 is a substantial source rebuild, not a relabelled earlier encode. **30 authored shots cover all 43 measured narration clauses**; `SCENE_AUDIT.md` explains the changes and `storyboard.json` records the phrase/action mapping used by QA.

Dimensional sets now include a grounded sky-watching child at a fenced lookout, a continuous river/farm/alpine valley with a village and instanced forest, layered sculpted cloud banks, a detailed airliner, an instrument-filled pilot cockpit with a moving pencil and progressively drawn cloud, a sectioned seven-stage turbofan with internal fuel/combustion/water flow, a physical thermometer, a smoke-versus-ice exhibit, an ambient-moisture instrument, a magnified molecular/ice field, and the stacked two-aircraft finale. Ground heights and roads/rivers share one terrain function. Aircraft details include flap fairings, antennae, pitot tubes, engine fans and attached pylons. Static parts are batched; rotors remain independently animated.

Navy/ice-blue lighting, ivory typography and orange accents remain. This is still a stylized educational reconstruction, not photorealism or a measured fluid simulation. Layered clouds and terrain add depth, not just a more complex backdrop. Perspective cameras have short authored moves/settles; every shot can be sought independently. No wall-clock randomness.

Retention and explanation beats:

- 0–3s: visible aircraft/white wake above the lookout; **WHY IS IT DOING THIS?!**
- 5.867–8.671s: explicit smoke question specimen, followed by a normally running engine (no malfunction asserted).
- 8.671–11.541s: pilot actually draws a cloud on a mounted notebook, one hand retained at the yoke.
- 13.824–18.196s: reject soot, retain ice; **A CLOUD** with a quick camera push and existing audio sting.
- 24.739–32.345s: high view over the river valley, then a physical falling thermometer, −40°C number and frost accents.
- 32.345–37.890s: exposed compressor/combustion/turbine sections, injected fuel, internal warm tracers, enlarged water molecules leaving the nozzle.
- 37.890–45.965s: opposing warm/cold streams interleave, a liquid droplet forms at a nucleus, a solid ice plate appears and enlarges.
- 45.965–50.144s: hundreds of representative crystals in paired streams; a radial pulse at **BOOM**.
- 50.144–57.799s: growing actual white wake, then **CONTRAILS / condensation trails**.
- 58.839–64.668s: one wake shortens and fades; another persists and broadens while a clock and changing light indicate compressed hours.
- 64.668–69.464s: surrounding moisture, not a different fuel/engine, is the controlling comparison variable.
- 69.464–72.846s: **sublimation**—ice shrinks, water molecules leave directly as gas.
- 72.846–78.052s: **deposition/growth**—surrounding molecules approach a surviving crystal; its lattice and plate enlarge.
- 78.052–81.171s: wind spreads a broad, thin cloud volume.
- 81.171–85.868s: return to the same observer/valley.
- 85.868s through ending: vertically stacked dry/humid comparison stays visible, covering the entire final ten seconds. **Making its own cloud** drives renewed humid-wake growth. A 3D drawing-pilot inset returns at91.27s in the header area, completing the cloud-artist joke without covering either comparison lane.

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
LD_LIBRARY_PATH=/tmp/al2023/lib node Animation/projects/contrails/tools/render.mjs --width 360 --start 32.5 --end 35.5
# ONLY AFTER user picture approval:
LD_LIBRARY_PATH=/tmp/al2023/lib node Animation/projects/contrails/tools/render.mjs --approved
```

Full render defaults to1440×2560/24fps; uses the SHA256-checked **lossless FLAC master**, burned captions, H.264 yuv420p/CRF18 and192k AAC. Output goes to ignored `Animation/output/contrails/`. Complete-file decode runs automatically; metadata honestly marks `encoded-awaiting-visual-QA`. Inspect encoded native-resolution frames, transition sequences, sound and mux duration before delivery; source approval alone is not encoded approval.

## QA completed for review02

Current revision diagnostics: ignored `Animation/output/contrails/review02/qa.json`. These results replace, not inherit, review01 proof.

- All **43 clauses** mapped to **30 shots**, with explicit action checks for combustion, mixing, droplet/ice formation, sublimation, growth and wind spreading.
- **2,312 delivery-frame camera poses**, finite eye/aim coordinates; max within-shot rotation **0.32149°/frame** (cuts excluded).
- **157 direct-canvas pixel probes**; no sampled blank/low-signal frame.
- **20 full-aircraft endpoint framing checks**, all inside portrait bounds above captions. Intentionally close engine/cockpit inserts are not full-aircraft shots.
- **14 backward-seek hash roundtrips**, pixel-identical, including cold/dry/humid states.
- Script words, original selected voice-take SHA256s and 69 ordered caption cues preserved.
- Final comparison region: **68 dry / 18,963 humid white pixels** under the test threshold/regions; both complete planes remain visible.
- Actual unmuted browser playback at native rate1.0, audio10.8547s vs visual10.78s at sampling.
- One **1440×2560 capability still**, not a full video.
- A new **3s engine-section smoke encode**,360×640/24fps/72frames, from32.5–35.5s, fully decoded by FFmpeg. A second3s finale encode (91.5–94.5s) also passed whole-file decode. These are not the obsolete review01 clip and not final delivery.
- Direct rendered frames inspected for opening, cockpit, engine, high-altitude valley, crystal growth, sublimation, thin-cloud spreading and stacked payoff. Fixes included bringing the observer into frame, opening the engine casing toward camera, correcting particle scales and removing conical distant mountain artifacts.
- Shared engine regression suite: **52 tests pass**; reference integrity unchanged (**40 bundled /20 original files**).
- Responsive390px viewport: no horizontal overflow. No page/shader/resource errors in the test session.

Technical checks are not artistic approval or complete native-encode review. The next gate remains **user review of revision02**, then the full2K export and encoded picture/sound/transition QA. No full-duration MP4 has been generated.
