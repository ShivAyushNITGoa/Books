# Nancy Island R05 — short captions, directed coverage and dry hull interiors

Latest request: 2–3 caption words at a time, better VO matching and camera direction, deeply fix water inside other ships/boats, push all pending work and open the preview.

## Preserved

- Same exact supplied 71 paragraphs / 649 words; all 16 performance cues unspoken.
- Same selected voice-10 master at **1.45× original once**, pitch-preserving, browser playback **1×**. This revision does not process or regenerate the audio.
- Same **176.516083 seconds / 5,296 frames / 30 fps**.
- Same original 28 procedural SFX cues, no music, lower-middle white outlined captions as the only film text.
- Native export target **1440 × 2560** remains configured, but export is paused. No completed Nancy MP4 exists.

## 2–3 words, never a paragraph

`caption-cues.json` replaces the old equal-time long caption pages with 252 individually timed short cues. Every visible cue contains exactly two or three whitespace-delimited words, reconstructing all 649 exact script words in order with no omissions or repeats. The supplied one-word paragraph “Sometimes…” shares a cue with the following exact words; no text is invented to fill it out.

`captions.js` uses a deterministic half-open frame lookup. The player clears the caption surface before each draw; adjacent cues are not crossfaded, stacked or accumulated. There is one lower-middle line, white with a dark outline. All cues last at least nine frames (300 ms), avoiding unreadable one-frame flashes. Gaps may be blank rather than holding words through a long silence.

### Honest timing provenance

The actual immutable selected 48 kHz PCM master is analyzed locally in 10 ms RMS windows. Syllabic-duration weights distribute script words over cumulative speech activity inside the existing paragraph anchors, and cue boundaries snap to nearby low-energy windows. This replaces uniform caption-page subdivision. Punctuation-aware 2/3-word packing avoids singleton captions. Readability adjustments are bounded in the current output; the manifest records their maximum deviation (two frames).

**This is audio-assisted editorial timing, not recognized-word/forced alignment. Exact word-perfect sync is not certified.** The existing paragraph anchors are also editorial estimates. No ASR/model download, audio upload, human listening approval or fabricated word timestamps are claimed. A reviewed timed transcript can refine the explicit cue boundaries without touching the voice. Runtime follows the narration clock; that is distinct from linguistic boundary accuracy.

`prepare-audio.py` now invokes `prepare-captions.py` after any intentional future speed change, so legacy long pages cannot silently return. Running the caption builder alone leaves the narration and scene timeline boundaries unchanged.

## Camera direction changes

- Establish all three enemy ships in a wider, slightly held fleet view before moving upriver. The previous midpoint could already be leaving the fleet behind. The third enemy vessel is staged farther into open bay water rather than intersecting the trade dock; both initialization and per-frame updates use the corrected position.
- Frame Worsley from the starboard quarter instead of looking through the central mast and flames. A related side-on pullback carries the view into the sinking beat, avoiding a fast 180° return around his portrait.
- Correct the rowing shots to follow the actual boat positions on the journey. Previous hard-coded attention points lagged behind the boats; new views keep the group near the center instead of at the frame edge. A source-ray regression also prevents the journey views from crossing the bounding volumes of enemy upper works; the previous camera could pass behind a sail.
- Separate broadside boarding views for Tigress and Scorpion expose the ladders, crew and approaching boats rather than aiming mainly through sails.
- Preserve the supported hull lift, dry island display and conservation/recap flow. No complete restored ship is added beneath the modern island.

All 5,296 geometric camera poses are audited. Current maximum turn is **1.62470°/frame**, largest eye step **1.36515 units/frame**, minimum focus distance **4.32468 units**. R02's earlier maximum turn was 3.00685°/frame. These are geometric limits, not human motion-comfort or full-pixel occlusion certification.

## Water inside vessels — root-cause fix

The transparent river surface previously passed through open hull cavities. Rowboats were scaled schooner lower hulls without a proper inner sole, and the loft also had open end sections.

The correction is structural and render-level:

1. Close the bow and stern cross-sections of the actual lofted hull geometry.
2. Add wooden interior floorboards and supporting members below the rowboat thwarts.
3. Register all **nine** actual hull transforms: Nancy, three enemy schooners, four escape boats and the discovery boat.
4. In the water fragment shader, transform the actual displaced world-space water surface into each active hull's local coordinates. Reject only fragments inside its elliptical, longitudinally tapered cavity.
5. Recompute inverse matrices and effective visibility after actor updates each source frame. Scaling, yaw, roll, bobbing and parent visibility are respected.
6. Above the rim, beyond the keel/end sections, outside the beam or above a fully submerged vessel, the water remains. Hidden boats leave no ghost holes. No entire river plane, ship deck or camera-dependent terrain is hidden to fake the fix.

The same local hull equation is used by the CPU regression and shader. `check-water.mjs` additionally renders nine actual-geometry dry/wet fixtures: each interior pixel changes when exclusion is enabled, while its exterior pixel is identical. That test deliberately exposes schooner lower hulls in an isolated QA fixture; the film does **not** hide their upper decks.

## Validation scope

- **15 project tests**: exact script/voice locks, every camera pose, source-time deterministic actors, recovery, SFX scheduling, every short cue, nine transformed hull masks, closed ends, visible/submerged cases, fleet coverage and actual rowing-position framing.
- Nine-hull raster regression, using the real water shader and hull geometry.
- Seven selected native 1440 × 2560 film samples covering fleet, Worsley, rowing, both boardings and conservation; all 71 paragraph seeks.
- Full narration browser playthrough with runtime caption-word-count probing and SFX source scheduling/drain checks.
- Repository toolkit checks, source binding and final status record the actual completed outcomes; reports/media are local under existing ignore rules.

Source, metadata and documentation are the push scope, including the pending R04 detail/speed/2K workflow work. Generated/private audio, video, native screenshots, caches and dependencies remain excluded from Git. Frozen `Animation/` and earlier production exports are unchanged. Nothing here grants permission to publish private generated voice to Git.

## Review

[Latest R05 live preview](https://3342-ioqi76dt2s4hvxhrk0z1b.e2b.app/?film=nancy-r05-dry-hulls)

The server binds to `0.0.0.0:3342`. Browser assets and audio are same-origin relative URLs. No MP4 export is running.

## Completed R05 technical review

Binding: `16ea5233e28fb0359d9b636ff77060fa9c5ad3eb42fb03ec3bada53a5c137c63`. All 15 project tests passed, as did the 110 JavaScript / 54 Python toolkit checks and all source/asset/research verifications. Nine actual-hull raster fixtures passed: dry interiors differ from the unmasked control, while sampled exterior water remains identical. Seven native 1440 × 2560 film samples and all 71 paragraph seeks passed. Fleet, rowing, portrait and boarding samples were visually reviewed. The full unchanged narration reached paragraph 71/frame 5295; all 28 SFX cues scheduled uniquely and drained at end, with no browser errors or mobile overflow. Runtime probing observed 251 distinct caption cues, a minimum of two and maximum of three words, with zero policy violations. Unit checks cover all 252 cues and every frame. This does not certify word-perfect linguistic synchronization or human listening acceptance. No MP4 export was run.
