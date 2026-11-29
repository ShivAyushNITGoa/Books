# Revision 04 — relevant sound effects in the live review

The latest request changes the next step to sound design and live preview. No video export was started. The existing 113.856-second narration (current +1.10×, effective 1.265× original) is unchanged, as are all 28 visual shots, camera tracks and frame boundaries.

## Sound palette

18 restrained events use eight original, deterministic, locally synthesized stereo WAV assets:

- Low forest air beneath the opening, witness and standing-tree scenes.
- Filtered air rush accompanying the opening/witness fireball and atmospheric entry.
- Low transient airburst and pressure-release sounds on the opening blast, post-flash explosion and explanatory pressure-wave scene.
- Ground rumble, branching dry timber cracks and a short remote-window glass break.
- Subtle notebook/page rustles in investigation/search inserts.
- A textured fracture/air-compression rise in the breakup diagram.

No music, downloaded samples, third-party recordings, speech generation or model downloads. These are **illustrative sound design, not authentic historical recordings or a scientific acoustic-propagation simulation**. There is deliberately no extra explosion over the hypothetical city.

`prepare-sfx.py` constructs the assets in ignored `review/timing/sfx/`. `sfx-plan.json` records their hashes, original-synthesis provenance, restrained gains and shot-local progress anchors. To reproduce: run `Animations/.venv/bin/python Animations/projects/tunguska-1908/prepare-sfx.py`, followed by the existing `prepare-review.py` from the repository root. Narration remains a separate immutable input; no mix or video file is substituted for it.

## Playback controls and synchronization

Sound effects default on at level 0.65. Use **Sound effects** to compare narration only, or adjust **SFX level** independently. The existing VO volume also scales the effects, and muting the narration element mutes the effect output. A user click unlocks the Web Audio context; nothing autoplays.

The HTML narration element remains the authoritative playback clock. A Web Audio scheduler plays verified WAV buffers relative to the current shot-cue plan. Seeking can enter the middle of an effect without replaying its attack. Pausing, restarting, seeking, hiding the page or ending playback cancels sources; resuming reschedules from the current narration time. Draft cue edits move the relevant effect anchors with their visual scene. A periodic clock check resynchronizes if drift exceeds 80 ms. This is not word alignment or a production audio-mix integration.

## Verification

- 22 project tests passed, including six sound-plan/scheduler contract tests.
- Existing desktop/mobile timing-review browser checks passed with the new source binding.
- Real browser sound-effect checks passed: eight assets decoded, nonzero effect output, pause/seek/restart cancellation, narration-only comparison, independent level-zero mute, and glass playback after a shot jump.
- A full real-time 113.856-second playback completed through all 28 shots, reaching frame 3415 without browser errors.
- Diagnostic default-level PCM summation found zero clipped samples; estimated mixed sample peak 0.714 and effects-only sample peak 0.0333. This is not a true-peak or loudness certification or a human listening review.
- Geometry/cameras/timeline remain identical to revision 03, whose exhaustive visual inspection remains applicable. No new all-frame inspection is claimed for this audio-only revision.

Current evidence: `deliveries/tunguska-1908/revision-04-status.json`, `review/timing/sfx-browser-check.json`, `sfx-mix-check.json`, `browser-check.json` and `playthrough-check.json`.

Open the existing server on port 3336 and press **Play VO + visuals**. No fabricated listening acceptance, measured words, human approvals or renderer gates were added. Video export remains a separate step after this live sound-design review.
