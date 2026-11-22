# Zeigarnik — 2.5D stickfigure short (30-second demo)

**Hindi VO + sound effects + code-generated visuals.** Portrait 1080×1920 / 30 fps / exactly 30.000 s (900 frames), H.264 High yuv420p + AAC LC 48 kHz stereo. Built for review as the first demo of the Hindi psychology-short series (topic: the Zeigarnik effect).

## What it shows

1. **0–7.3 s — hook (night desk):** stickfigure at a glowing monitor while unfinished-task cards float and pulse overhead; caption: *अधूरा काम सिर से नहीं उतरता…*
2. **7.3–18.75 s — the café:** a waiter walks in carrying three order tickets — one **gold = unpaid** (remembered). The customer pays; the gold ticket vanishes with a particle poof and the waiter shrugs: *बिल चुकता — ऑर्डर याद नहीं!* (caption + poof SFX).
3. **18.75–24.3 s — the lab/board:** the narrator walks to the green board and points while **ज़ेगार्निक इफ़ेक्ट** writes on in chalk (ding SFX); a background scientist keeps writing.
4. **24.3–30 s — modern beat:** notifications pop around a phone (pop SFX), the callback task cards pulse, closing caption + fade-out with a soft boom.

Cut dips + whooshes at 7.15 / 18.6 / 24.15 s; captions and dips are composited **into the canvas** (WebGL → 2D composite) so every exported frame carries them.

## Style

Revised after studying `Why Perfect Railroads Don't Work.mp4` in the repository. See [reference analysis](REFERENCE_ANALYSIS.md) for observed character design, changes, and remaining differences.


Cutout **2.5D stickfigures** — procedural oversized outlined faces, expressive features, role-specific costumes and articulated thin limbs at layered depths (foreground plant/table, cast, benches, wall, windows) moved by a perspective camera for real parallax — on the pulled engine's vendored `engine/vendor/three.module.js` (r170) with `engine/fonts/NotoSansDevanagari-Bold` captions. Warm dimensional room per `STYLE_GUIDE.md` (green board, timber, windows), no stock art, no music.

## Camera and character pass

The camera makes multiple eased moves in each scene, changing horizontal angle, distance and elevation rather than holding a single front view. Keyframe times in `CAM` control move duration; quintic interpolation eases each move in and out. The three scene changes retain the short dark dips. Estimated maximum camera translation within each scene (not including those cuts) is 1.17, 0.69, 0.79 and 1.19 world units/second respectively. These are scene-space speeds, not standardized physical units.

The cast has eye highlights, softer brows, hair highlights, costume stitching, a distinct bespectacled scientist, and a clearer phone-holding pose. Stills are sampled at fourteen points across the timeline to check framing and staging. The interpretation remains a simplified, code-generated version of the reference, not an exact match for its detailed environments or character acting.

## Files

- `index.html`, `scene.js` — time-driven scene using `window.setT(t)` (no `Math.random`) and `window.renderSafe` for export; camera keys per scene, quintic easing. The exporter renders in chronological order.
- `sfx_mix.py` — synthesizes all SFX (riser, whooshes, clink, poof, ding, pops, boom — scipy/numpy, seeded) and mixes them with the VO into `media/mix_30s.wav` (30.000 s).
- `media/` — `vo_30s.mp3` (27.56 s Hindi narration, voice-05), `mix_30s.wav`. Both files are ignored by git; the narration must be supplied separately before regenerating the mix.
- `render.mjs` — offline renderer: Animation `tools/server.mjs` + the Chromium already installed for `editing/three-demo`, PNG frames piped to ffmpeg with the mixed audio.
- `output/` — `zeigarnik-stick-demo-30s.mp4`, `frame-audit.json`, `review-*.png` (ignored by git).

## Reproduce

Supply the selected demo narration as `media/vo_30s.mp3`. Install Node dependencies with `npm ci` in `editing/three-demo`, and install the Python packages `numpy`, `scipy`, and `imageio-ffmpeg`. The ignored narration and output files are not included in a Git checkout.

```sh
python3 Animation/projects/zeigarnik-stick-demo/sfx_mix.py
node Animation/projects/zeigarnik-stick-demo/render.mjs --stills   # QA stills
node Animation/projects/zeigarnik-stick-demo/render.mjs            # full render → output/
```

## Actual checks

- Full render: 900/900 frames, a repeated out-of-order seek at 17.8 seconds asserted equal, zero browser errors. This spot check does not establish that arbitrary seeks are state-independent.
- MP4: 30.00 s / 900 frames / 1080×1920 / 30 fps, full decode exit 0; audio mean −19.6 dB, max −1.1 dB.
- Spot checks: transition dip is dark (YAVG 24 @7.30 s); the end fades down (YAVG 68.2 @29.6 s). Scene stills were reviewed separately.

This is a technical + visual demo, not reference-parity approval; camera/staging lessons from `story/PRODUCTION_LESSONS.md` remain required for full productions.
