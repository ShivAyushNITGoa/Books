# Revision04 — complete catapult working cycle

**Live preview only. No video encode.** The user again explicitly prohibited rendering until a future request. `render-policy.json` has pictureRevision4 and approvedRevision null. All full/review/range export paths remain blocked.

## What is materially deeper

The electromagnetic example now includes three-dimensional copper winding turns (not just coloured face strips), a fixed segmented stator, a separate moving induction plate, a visible induced-current loop and travelling-field schematic, guide rollers, neck through the slot, top shoe/clevis, launch bar and a distinct aft **holdback**. The holdback restrains the aircraft under tension and disengages at the start of acceleration; it is not the same as the launch bar, which transmits the forward pulling force. The real-deck carrier model also has a matching holdback link.

The narrated film now has an explicit holdback/tension insert, clearer field/current detail, actual deceleration before the illustrated shuttle stops, and an empty-shuttle return insert during the catapult recap. Its original narration, native voice19,90.635333s timeline and96 two/three-word caption cues are untouched.

## New silent companion explorer

Use **Explore catapult working** beneath the film controls. It pauses the narration and preserves its position. This is an independent18-second instructional loop, **not18 seconds appended to the film**:

1. Store energy.
2. Engage launch bar.
3. Hold under tension.
4. Accelerate together.
5. Release and brake.
6. Aircraft flies free.
7. Return shuttle.
8. Ready again.

The cycle has play/pause, a scrubber and direct stage buttons. Four inspectable views are available:

- **Cutaway:** connected below-deck motor → plate → neck → shuttle → aircraft.
- **Deck coupling:** nose gear, forward launch connection and separate aft holdback.
- **Magnetic drive:** close view of sequenced coils, the moving plate and a symbolic induced-current loop. Large force arrows are suppressed in this macro so they cannot mask the useful parts.
- **Exploded · paused:** plate and fixed motor bed are separated vertically with alignment guides. The working cycle is paused; the UI explicitly identifies the gaps as inspection-only. Returning to a working view restores the assembled geometry.

Back to narrated film restores the original film time and re-enables its controls. Chapter buttons also leave inspection correctly. The explorer uses no new audio, does not time-stretch the narration and cannot trigger an encoder.

## Accuracy boundaries

This remains an **illustrative electromagnetic catapult example**. Steam systems differ. It is not a literal EMALS blueprint, circuit/magnetic-field solution or operational procedure. Winding shape/count, sectional structure, coupling hardware, stored-energy disks, motor-gap units, braking arrangement, phase timing, loop speed and electrical/field colours are schematic. No real current, RPM, acceleration, speed, payload or safety timing is claimed.

The symbolic induced-current loop and dashed field curves explain interaction and force; they do not specify real field polarity or a computed current distribution. Return and braking forces point opposite the forward launch force. The aircraft is independent once released; it is never dragged back with the reset shuttle. The silent explorer’s acceleration-to-braking path is position/velocity continuous in illustrative scene units. The much shorter film inserts are explanatory time-compressed details, not a second literal launch.

## Implementation and QA

- `world/catapult-cycle.js`: pure18-second stage/kinematic state, independent of speech.
- `world/catapult.js`: holdback, winding geometry, field/current schematics, braking/return controls and reversible paused-explosion transforms.
- `ui/explorer.js`: keyboard-accessible live stage/view controls, silent playback, narrator-position restoration and mobile fit.
- `tests/explorer.mjs`:1,081 cycle-state samples, continuity checks,32 view/stage pixel probes, reverse-scrub determinism, silent playback, exploded pause, assembled-transform restoration, narration-time restoration and mobile390px layout.
- `tests/film.mjs`: unchanged audio hashes/script,96 short captions,2,176 planned film-frame geometry checks,149 picture/transition probes,15 full-aircraft framing probes, source playback and no page/shader/resource errors.

Use `REVIEW04.json` for a concise current QA record. Diagnostic browser stills are not video exports. Passing tests is not exhaustive artistic approval or full manual narration listening.

## Preview delivery correction

The latest live preview now uses a fresh port (5002), a `/latest.html` entry,
explicit build marker `r04-preview-refresh-1`, and no-store response headers.
It opens paused on the changed motor cutaway at 26.5 s instead of the earlier
reveal. The picture is top-aligned, not vertically centered against the long
sidebar. Prominent controls jump to the narrated catapult section or open the
silent complete-cycle inspector. The bootstrap checks revision/mechanism API
and prevents stale video-mode links from selecting a video while approval is
absent. Shared server and locked engine are unchanged.

Verified with `tests/latest-preview.mjs`: actual root redirect, revision/build,
visible cutaway, top alignment, both entry controls, native-rate narration,
390px layout, no-store headers, video-query live fallback and no MP4 requests;
no browser errors. `tests/explorer.mjs` also passed all 1081 cycle checks and
32 view probes. Inspected the actual desktop screenshot after layout correction.
These checks do not establish what an already-open user iframe previously
cached; the new origin avoids reusing it. No video rendered.
