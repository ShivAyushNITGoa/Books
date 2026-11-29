# Sound-design revision 03 — relevant effects under the existing VO

This pass adds **23 restrained sound events from nine original procedural assets** to the Lake Karachay live preview. The selected **voice-03**, the full script, **1.10× original VO**, 95.176958-second narration duration, all 30 shot boundaries, the detail-revision-02 artwork and camera tracks remain unchanged.

## Palette and editorial placement

- **Opening shoreline:** quiet wind and occasional water laps through the approach. The exposure-clock insert stays silent; it is not a death countdown.
- **Cold War / Mayak:** a small file-tab rustle, distant motor hum and a restrained pipe-rack contact. No bomb sound, explosion, dramatic alarm or weapon sound is used.
- **Waste / outfall:** soft vessel flow, a route/contact click, liquid discharge and quieter water movement. These are illustrative industrial sounds, not recordings from the plant.
- **Historical instrument:** one brief mechanical contact. There is **no simulated Geiger count rate, measured radiation recording, or claim that radioactivity itself is audible**.
- **Dry bed / dust:** dry wind and a coarser sediment-lift gust, followed by very low regional air. Sounds do not present contamination as an explosion or pressure wall.
- **Containment:** granular rock/gravel settlement, three discrete concrete-placement contacts and restrained cover fill. Effects are bounded to the construction shot ranges.
- **Conclusion:** a minimal monitoring-contact detail and near-silent open air; the last line is not covered by an ominous musical stinger.

`prepare-sfx.py` creates the original filtered-noise/oscillator assets locally in ignored `review/sfx/`. `sfx-plan.json` records file hashes, sample properties, shot-progress anchors, gains and explicit ending shots. There are no downloaded samples, historical recordings, new speech, model downloads or music.

## Playback and balance

**Sound effects** defaults on at level **0.65**. The independent **SFX level** slider and on/off toggle let the user compare narration only. Existing narration volume scales the effects as well; muting the narration element also mutes effects. The narration file itself is never mixed over, rewritten, normalized, retimed again or replaced.

A user gesture unlocks Web Audio. The narration element's real current time remains the authoritative clock; verified effect buffers are scheduled from that time. Effect tails stop at their declared scene/range boundary, with short 8 ms attack and 18 ms terminal ramps. Pause, seek, restart, hidden-page pause and playback end cancel old sources. Seeking can begin partway through an effect; it does not replay every preceding attack. A periodic drift check reschedules if the audio-clock difference exceeds 80 ms.

The assets and scheduler are source-bound with the preview inputs. Failure to load or verify an effect is surfaced as a setup error, not silently passed off as a fully working mix.

## Checks

- 15 project tests: nine scene/detail tests plus six sound-plan/scheduler tests.
- Actual browser sound-output checks: all nine assets decoded; real nonzero output; narration-only comparison; independent SFX level zero; master mute; scene jump to a concrete contact; and source cancellation on pause/seek/restart.
- Existing desktop/mobile review checks rerun, including the 30-shot queue, real MP3 decode, rate guard and direction board.
- Default-level diagnostic PCM summation: zero clipped samples, approximately **0.5982 mixed sample peak** and **0.0213 effects-only sample peak**. No audio-mix file is written by this diagnostic. It is not true-peak/loudness certification or human listening acceptance.
- A full real-time narration/SFX playback checks all 30 scenes, all 23 event windows and a normal ending with no sources left scheduled. The report distinguishes technical event-window coverage from human audibility/quality review.
- Artwork, cameras and edit timing are hash-verified against detail revision 02. That revision's actual-browser all-frame geometry/capture evidence is carried forward because those sources are unchanged; no new all-frame browser capture is claimed for this audio-only pass.

Current local evidence: `review/sfx-browser-check.json`, `sfx-mix-check.json`, `browser-check.json` and `playthrough-check.json`. Delivery summary: `Animations/deliveries/lake-karachay/sound-design-revision-03-status.json`.

## Review boundary

Open the existing live preview on **port 3338** and press **Play VO + visuals**. Use headphones and adjust SFX to taste. No video export or final production approval is created. Phrase associations remain editorial, not measured-word alignment. Source/unit, pronunciation, listening and approval review remain outstanding rather than being fabricated.
