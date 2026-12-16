# beer-flood — direction

Pass-1 (2026-11-25). New short vertical video from the user's brief: 7-scene
London Beer Flood 1814 narration, **same voice as the previous videos**
(`voice-16`), sound design built to the narration + visuals, VO sped to
**1.1×**, fast-paced visuals, circular channel logo (`logo-circle.png`,
AnimationJsx ending), 3D, playful/funny/joking — but disaster/death scenes stay
respectful ("not like a comedy cartoon that trivializes the victims").
**Render gate: preview-only until the user says render** (`render-policy.json`).
Open preview instead.

## Delivery

- 1440×2560 @ 30 fps, DURATION **90.26 s** (VO 86.664 s + 3.6 s tail), 2708 frames.
- VO pipeline: 3× `generate_speech(voice-16)` (95.35 s) → concat → `atempo=1.1`
  → `delivery/voiceover.wav` (86.664 s). `tools/align.py` (pocketsphinx) →
  `narration.json`: **98 word-true cues**, 253 words, problems [].
- Audio mix: `tools/build_sfx.py` → `delivery/mix.m4a` (loudnorm I=-14):
  bed ×0.40, events ×0.30, duck ×0.30, VO ×1.0, **53 events**.
- End card at 86.66: navy, "BUILT FROM SCRATCH.", **circular AnimationJsx logo**
  (`assets/logo-circle.png`), "This is AnimationJsx!".

## Structure (`direction/timing.js`)

22 scenes, cut map: street 0 · wave 3.0 · dream 5.9 · nightmare 8.5 ·
brewery 12.75 · vats 16.76 · business 21.13 · struck 24.48 · hoop 26.98 ·
leak 29.68 · burst 31.64 · chain 36.05 · flood 39.5 · door 44.3 · hood 49.13 ·
party 56.05 · serious 59.62 · aftermath 65.37 · headline 70.62 · strange 74.29 ·
callback 78.14 · seconds 84.0 (end 90.26). Every cut is a wipe (WIPES).
CHAPTERS: THE IMPOSSIBLE OPENING / THE GIANT BREWERY / THE FAILURE /
THE BEER WAVE / THE NEIGHBOURHOOD / A DEADLY DISASTER / THE LEGACY / OUTRO.

POPS (`direction/shots.js`): 1814! 8.9 · IMPORTANT BUSINESS! 21.9 · SNAP! 28.7 ·
CHAIN REACTION! 36.4 · TSUNAMI! 47.6 · UNBELIEVABLE! 56.6 ·
NOBODY ORDERED SECONDS! 85.7.

## Tone plan (playful vs respectful)

Comedy lives in: the teacup man + the foam-eyed wave creature, dream
"beer volcano", party-in-the-flood irony, sneaky barrel with a face, cartoon
SNAP/Sting pops. Scenes 16–17 (serious + aftermath) drop the comedy: sombre
music section (59.62–78.14), blue-grey light (hemi 0.45 / sun 0.42), quiet
boom + work sounds only. No jokes over the death toll.

## World (`world/art.js`, `world/world.js`)

`createWorld()` → `{scene, root, update, vis, stats, stateDump}`. All animation
pure f(t) (scrub-safe). Sets at origins 0/100/200/300/400: **street** (Victorian
rows, pub door + teacup man, wave, flood), **dream** (beer volcano, sleeping
owner), **brewery** (arch sign, vat hall with sight glasses, business barrel,
hoop snap → leak → burst → chain reaction), **news** (spinning front page +
gas-lamp key light at 18), **strange** (stacked barrels + suspicious face
barrel + lamp). 503 meshes, 276 textures. Light presets per scene; `dark`
preset for headline/strange, sombre for serious/aftermath.

`direction/choreography.js`: CAM fovY 44 (portrait), 22 camera KEYS, smoothstep
stateAt, 41 PROBES, `auditCamera` — every probe inside |ndc| ≤ 0.96 at all times.

## Sound design (user spec → events)

- Opening: street ambience + distant horse hooves + deep rumble (8.5).
- Brewery: wood creaks (17.2/18.9/21.5/24.9/26.3), bubbling (17.0/22.1),
  metallic tension riser (27.0→28.65).
- Hoop breaks: **sharp metallic snap (28.6) + massive wooden crack (28.64)**,
  debris, small-leak trickle (29.7).
- Flood: vat burst crack (31.64), rushing liquid (31.64 + 39.5), splashes,
  chain-reaction crashes (36.45/37.65), door tsunami hit (47.15).
- Aftermath: quiet sombre boom (60.4), cart creak, bucket thunks; music turns
  quiet + serious (bed section 59.62–78.14).
- Ending: comedic sting on "Nobody ordered seconds!" (85.75: slide whistle +
  ba-dum + sparkle), logo boing (86.85).
- Music bed: 138 BPM marimba sections (curious → tense → driving → sombre →
  playful return → silence under the punchline → endcard resolve).

## Gates (pass-1)

- `node --test projects/beer-flood/tests/production.test.mjs` → **6/6**.
- `node projects/beer-flood/tests/browser.mjs` → **ok:true** (errors 0,
  camera audit fails 0, caption issues 0, scrub mismatch 0, bright min 0.142,
  blown max 0.006, pops/endcard probes pass, 503 meshes / 276 textures).
- `node projects/beer-flood/tools/scan.mjs` → 52 frames, then
  `Animations/.venv/bin/python3 tools/verify_scan.py` → **ok:true, problems []**
  (caption ink, wipe flatness, newspaper pixels, sombre darker than party,
  endcard gold + logo, boundary cuts).
- Preview: `node -e "import('./tools/server.mjs').then(m => m.serve({port:3497, entry:'/projects/beer-flood/index.html'}))"` from `Animation/`.

## Known notes

- `render-policy.json` = preview-only; do NOT render until the user says so.
- The street wave reads as a foam-eyed creature (playful hook) — matches the
  "strange brown wave" line; keep.
- Newspaper scales 0.5→0.82 (full masthead stays in frame); news key light is
  physical-units intensity 18 (three r155+ candela).
