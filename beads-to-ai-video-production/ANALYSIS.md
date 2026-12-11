# Deep analysis — how this version was made (from the two ZIPs on `main`)

Sources pulled from `origin/main`:
- `create-computer-history-documentary.zip` (1.8 MB) — the earlier **90-second demo**: 283 words, ends at 90.7 s
  ("…divers discovered"). Same engine skeleton, only 4 worlds (modern / silicon / workshop / agora+sea+study).
- `beads-to-ai-video-production.zip` (23 MB) — the **full-film version**: 2,605 words, 11 chapters, 19 worlds,
  ~300 phrase-anchored beats + the hand-keyed opening (`director0.ts`, S01–S34, 0–90 s), 7 shipped QA contact
  sheets (`shots/s1–s7.png`), and `MASTER_PROMPT.md`. This is the version implemented here.

## Architecture (beads version)
- **Stack:** React 19 + Vite + Tailwind + Three.js 0.187, `vite-plugin-singlefile` → one `dist/index.html`.
  Master: 2560×1440, 16:9, 30 fps (`src/film/util.ts` `FILM`, `renderArmed:false` — render stays locked).
- **Timeline first (`tools/prep.mjs`):** raw word timings (2605 words, last word ends 885.278 s in the master
  `vo.wav`) → chapter anchors found by phrase → **silent title gaps inserted between sentences only**
  (C2–C10: 14/14/12/14/14/12/14/14/12 = 120 s) + **112 s outro** → film duration
  `ceil(885.278+0.7+120+112)=1118 s = 18:38`. `words.json` is re-timed into film time; `chapters.json`
  stores `{duration, voEnd:1005.278, outro, chapters[{gapStart,t0}]}`.
- **VO at original speed:** `playerAudio.ts` streams ONE `vo-full.mp3` via `<audio playbackRate=1>` and the
  film clock is driven by that element (`time()`), so picture cannot drift. Score/SFX are synthesised offline
  (`score.ts`, `OfflineAudioContext`, 60 s chunks, ducked 0.3 under speech / 1.0 in gaps+outro).
- **Deterministic engine (`engine.ts`):** seekable `draw(t)`, lazy-built worlds warmed ~12 s ahead,
  EffectComposer: bloom + custom grade (filmic shoulder, split-tone, vignette, grain, chroma, edge-DOF, whip blur).
- **Camera rig (`rig.ts`+`pois.ts`):** every world exposes POIs `{c,r,az,hgt,fov}`; `rig(poi, move)` builds
  Catmull-Rom keys for push/pull/orbit/crane/low/top/track/reveal/macro/dolly/whipTo/fall/drift/hold.
- **Shot list as data (`beats.ts`+`director.ts`):** `b("<spoken phrase>", "world:poi", move, {label})`.
  The director looks the phrase up in the word timings (`findIdx` from a moving cursor) → cut lands on the
  words it illustrates. `@Cn` beats fill title gaps, `@outro` fills the credits flight. Shots >7.2 s are
  auto-split into alternate angles. The first 90 s are hand-keyed in `director0.ts` (S01–S34) and the
  phrase beats take over at 90 s (`prev=89.5`).

## Critical defects found in the shipped ZIP (fixed in this repo copy)
1. **`src/assets/vo-full.mp3` is missing** — `playerAudio.ts` imports it, the ZIP only ships `vo-demo.mp3`
   (90 s). The project cannot build/play the full film as shipped.
2. **`tools/prep.mjs` builds the VO from `vo-part-*.mp3`, whose durations sum to 1104.8 s, but the word
   timings / master `vo.wav` are 885.3 s.** Concatenating the parts would drift ~219 s against
   `words.json`. Ground truth is `vo.wav` + `vo.words.json` (verified: wav duration 885.29 s, last word
   ends 885.278 s). Fixed: prep now uses the single master `vo.wav` (see `tools/prep.mjs`).
3. **Frame-by-frame QA of the shipped contact sheets (`shots/s1–s7.png`)** shows recurring failures —
   detailed in `QA.md`: blown-out whites (Ada study 307 s, semiconductor 565/600/608 s, Macintosh
   668/676 s, Turing-test 814 s), cameras inside/against geometry (sea "lump" 92 s = flat green cracks;
   workshop reveal 99 s blocked by a giant figure leg; Turing tape 406 s = black void; recap tunnel
   961–1010 s near-black / blocked by a giant overlay plane), unreadable subjects (Antikythera = two tiny
   gears on an empty table 119 s; globe 708 s tiny in black void), and credit text colliding with the
   attention diagram at 1090 s.

## What "correctly aligned" means here
Film time = VO time + sum of gaps inserted **before** that word. Every beat anchor, caption, lower-third,
chapter card and score ducking point is derived from that single shifted `words.json`, and playback is
clocked by the VO element itself at `playbackRate = 1.0` — never time-stretched.
