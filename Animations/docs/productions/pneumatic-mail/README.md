# Pneumatic mail — expanded city and glitch fixes / R07

[**Open the latest live preview**](https://3342-ioqi76dt2s4hvxhrk0z1b.e2b.app/?visual=city-r7) · [48-beat direction board](https://3342-ioqi76dt2s4hvxhrk0z1b.e2b.app/direction.html)

**One persistent world · portrait 9:16 · native 540×960 captures · 30-fps timeline · 106.033125-second narration · 3181 frames.**

## A city with depth

The world now spans **224 × 122 scene units**, with 72 additional rear-neighborhood buildings, three rear streets, eight cross streets, extended main roads, a canal promenade, three permanent bridges, riverfront park and local freight yard. The larger oblique city views show these layers instead of a narrow street strip inside mostly empty sky.

The separated R06 locations remain: postal offices 48 units apart, remote air plant, central repair bay and independent planning/history/communications/modern districts. People, task props, carrier and letter keep their original scale. It is still one root and one continuous camera route, not swapped sets or camera-hidden walls.

## Glitches addressed

- **Floor flicker:** soil and service-floor heights are no longer coplanar; new trench floor joins rather than overlaps the old gallery floor.
- **Obstructed terminals:** utility posts are shifted away from postal counters/inspection display, with connected wires and explicit pole collision bounds. Central exhibit views are no longer blocked by a postbox.
- **Carrier lost during travel:** denser camera anchors follow the real tube routes, with full carrier framing checked throughout four exposed tunnel ranges.
- **Rushed final machinery view:** added an air-plant hold before the continuous journey to the last receiving shot.
- **Last-whoosh cutoff:** natural VO completion is separate from manual pause. Only an already-started effect with at most 160 ms remaining may finish its existing fade; future/long sources are cancelled. Manual pause/seek/restart/context loss still stops effects immediately.

[Construction, exact fixes and evidence limits](EXPANDED-CITY-GLITCH-FIXES-R07.md).

## Preserved production

Exact second script/34 paragraphs, unspoken cues, selected playful male **voice09**, original/master/MP3 bytes, once-applied pitch-preserving **1.10×** rate, player **1×**, all 48 beat boundaries, 3181-frame visual timeline and **28-event SFX plan** remain unchanged. The natural-end SFX drain can continue for at most 160 ms beyond VO; narration/visual timing is not extended. No music, ASR, voice regeneration, model/package download or external audio upload.

City coordinates, routes, machinery and canal/freight scenery are illustrative—not surveyed historical geography or exact engineering. London/Paris/New York are separate comparative systems, not intercity pipes. Workers handled the last mile; the phone is an explicitly modern exhibit. [Research/qualifications](research.json).

## Review

**Auto / Native / Lightweight** controls remain. Software Auto plays at 270×480 and returns to 540×960 when paused; native captures are 540×960. The larger world does not imply native 30-fps or hardware-GPU presentation certification.

The project suite has **47 tests**: 13 active persistent-world tests, five audio-tail lifecycle tests and 29 existing/explicitly archived component/production tests. Fresh browser checks cover six fresh-player audio-tail trials, 3181 spatial poses, 240 native rasters, 48 deterministic pixel seeks, desktop/mobile controls, native pause/capture dimensions, SFX output, context loss and full playback. Final results belong to `deliveries/pneumatic-mail/expanded-city-revision-07-status.json`, not earlier revision reports.

R06 source/report snapshot: `projects/pneumatic-mail/review/revision-06/`. [R06 notes](revision-06-notes.md) retain its known intermittent audio-tail observation; those old results are not substituted for fresh R07 evidence.

**Live preview only. No encoded video or export authorization.**

## Completed R07 validation

Binding: `ee7027e762b804ff027153afeaef94e183afb5713957a1158d070cb91a411612`. **47/47 project tests**, **110 toolkit Node tests / complete toolkit check**, **3181 spatial poses with zero warning/failure frames**, **240 native captures** and **48 deterministic pixel seeks** passed. Desktop/mobile player/board, voice decode/rate guard, SFX output/controls, native pause/capture dimensions, quality switching, HUD alignment and context-loss handling passed without browser errors.

The natural-end repair passed **five deterministic lifecycle tests**, **six fresh-player ending trials** and full narration playback with **28/28 scheduled SFX completed**, including the final whoosh/lid. Every ending trial used a fresh completion Set. Browser observation wall waits include painting/automation latency and do not measure audible tail duration; actual drain eligibility is capped at 160 ms of scheduled AudioContext time. This is not universal-device or human listening certification.

Full playback: **107.261 s**, all 48 beats, **572 picture submissions (5.33/s)**, **1057.7 ms** maximum draw gap and 0 scheduler resync(s). Visual ticks sampled **27/28 SFX windows** (the phone-tap window was not sampled); independent audio scheduling completed all 28 effects. This sampling distinction is retained, not counted as a listening or timing approval. The larger world remains software-preview-frame-rate limited; native pause/capture quality does not imply native 30-fps or measured hardware-GPU presentation.

Final status: `deliveries/pneumatic-mail/expanded-city-revision-07-status.json`. **No video encoded or export authorized.**
