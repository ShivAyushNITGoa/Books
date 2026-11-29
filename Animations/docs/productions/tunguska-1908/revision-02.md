# Revision 02 — earlier visual beats and more detailed scenes

## Scope

User feedback: visuals sometimes lag the VO; develop the scenes in more detail. The selected male VO, its pitch-preserving 1.15× retime, the exact script, portrait format and cinematic 2D treatment are unchanged. **No video export has started.** The existing live review remains the deliverable at this stage.

## Timing diagnosis and revision

The first 28-shot allocation was character-weighted blocking with a fixed per-shot floor. That distributed time poorly around short consequences and longer investigation sentences. An audio-clock-driven player can play that incorrect editorial mapping perfectly: zero clock-mapping error does **not** mean the right picture accompanies each phrase.

The revised allocation uses 27 selected quiet intervals observed in the actual listening-master PCM. The next picture is staged 120 ms before its selected interval ends, then rounded to the 30 fps timeline. There are 51 observed quiet intervals at the configured 10 ms RMS / 0.008 threshold / 140 ms minimum. `analyze-pause-cues.py` verifies that every selected interval exists in those samples; `editorial-cues.json` records the authored associations.

**Important:** associating a quiet interval with a script phrase is still an editorial inference, not speech recognition or measured word alignment. No model was downloaded. No `words.json` or approval was fabricated. Listen to the revised mapping and correct individual cues if needed.

| Picture / phrase anchor | Earlier cut | Revised cut | Change |
|---|---:|---:|---:|
| Ground shook | 36.467 s | 35.300 s | 1.167 s earlier |
| Windows shattered | 38.967 s | 36.767 s | 2.200 s earlier |
| Powerful shockwave | 42.667 s | 39.633 s | 3.033 s earlier |
| Scientists eventually reached the region | 46.500 s | 43.033 s | 3.467 s earlier |
| Trees knocked down / area reveal | 51.633 s | 47.967 s | 3.667 s earlier |

The opening's second shot moves later rather than blindly advancing the whole film. That is why a single global A/V offset was not used. Full timing changes are in `Animations/deliveries/tunguska-1908/timing-revision-02.json`.

## Playback work

- Draw the Canvas scene only when its 30 fps source frame changes. The previous player often painted the same source frame twice on a 60 Hz display.
- Build the waveform and cue ticks once into a cached Canvas; invalidate on resize or cue edits. Playback just copies that cache and adds the cursor.
- Throttle readout/slider/waveform updates to 10 Hz, while shot changes and paused edits update immediately. The animation remains driven by the real audio clock, not that UI timer.
- Retain seek/pause behavior, source-hash verification, speed-1× enforcement and local-only unapproved cue drafts. New scene/timing hashes prevent old drafts from silently overriding this revision; prior browser-storage keys are not deleted.

The detailed art does cost more per individual draw: the local synchronous CPU benchmark changed from mean 1.81 ms / p95 4.70 ms to mean 3.32 ms / p95 5.90 ms. This is not claimed as a faster renderer. Duplicate-paint avoidance and the waveform/UI changes remove redundant live work while retaining the richer geometry. These measurements are environment-specific, not device/FPS certification.

## Detailed visual direction, implemented in the current Canvas scene

### 01 — Living forest / opening blast

Three depth planes retain the ridge and forked foreground trunk. Evergreen crowns now have irregular branch tiers rather than identical triangles; nearby trees have shaded foliage facets and narrow trunk/rim accents. Low cloud ribbons and a pale distant fog band separate the layers. Ferns, stones and needle-like strokes inhabit the foreground floor instead of a blank silhouette.

The fireball has a tapered light core and a restrained wispy trail. Camera travel stays lateral with lead room. The consequence shot uses a single passing front: rooted trees rotate in spatial order, a low dust veil follows, and translucent shafts connect the aloft source to the canopy. No ground impact, repeating blast or burning-forest assumption.

### 02 — Missing evidence

An overcast survey view now includes a connected distant ridge/treeline, textured logs with cut-end/branch detail, ordinary faceted stones, soil contours and a few foreground plants. The actual ground remains unbroken. The expected-crater annotation is temporary; it does not carve a pit into the illustration.

Move from a level survey to a tighter empty evidence bracket, then widen over the disturbed forest. These are deliberately quiet discoveries, not repeated explosion inserts. Ordinary stones are not presented as recovered meteorites.

### 03 — Time and location

The date stays screen-locked and immediately readable. The schematic locator has a north indicator, layered contour-like lines, a faint route-like landscape line and a restrained highlighted crop. One camera enlargement motivates the return to the forest; there is no spinning globe.

This is **explicitly schematic**, not verified Russia/Asia geometry, an exact trajectory or sourced survey coordinates. Final cartography remains a source-review task.

### 04 — Witness reconstruction

The same ridge, atmospheric layers and landmark preserve location continuity. An anonymous, small foreground observer gives human scale without claiming a historical portrait; feet meet a foreground support patch. The observer shields their face as the aloft light blooms.

Cold forest planes contrast with warm shafts and trunk accents. Keep the source local and silhouettes readable rather than filling the screen with white. The observation, flash and distant expansion remain three distinct views of one event, not three separate impacts.

### 05 — Three consequences

The root insert has secondary root lines, soil strata, loose stones, needles and a small plant. Loose material reacts with a bounded damped motion; the trunk stays attached to the ground. The tiny camera roll remains confined to this shot.

The remote-window insert now has boarded-wall seams, subtle grain, frame bevel accents, a shaded perspective sill, a hanging fabric edge and reflected glass lines. A single crack branches, then a few outlined panes fall into the empty interior. Crack onset has been moved earlier within the shot as well as reblocking the cut. No people are placed in the glass path.

The forest pressure shot combines irregular trees, one front, directional fall, airborne dust and low mist. A labeled remote insert does not imply that cabin and forest stand at the same location. The narration's window-distance claim still requires source review.

### 06 — Investigation and area

The survey rise now passes detailed timber and a field notebook with a shaded page, sewn binding, ruled/pencil marks, a faceted investigative sketch and a separate pencil. No named scientist, expedition date or archival document is invented. The notebook recedes so the damaged forest, not the prop, carries the reveal.

The overhead area illustration adds faint topographic contours, a compass indicator and more legible downed-tree symbols. Sparse upright central marks are not a crater. Hold the approximate area label after the footprint has become readable. The footprint remains schematic, not a numerically reconstructed blast boundary.

### 07 — Standing survivors / detail

Close foreground trunks occlude and then reveal the standing stems. Broken branch stubs, subtle trunk accents, textured downed wood and floor plants keep this from reading as a blank grid of sticks.

The macro trunk now has an irregular taper, light/shadow bark strips, fracture-like lines, splintered branch ends and an irregular exposed patch. The restrained highlight isolates one detail; it does not animate bark peeling off every tree. Keep the reconstruction qualifier, and review the narration's bark-stripping generalization before publication.

### 08 — Two negative searches

The notebook has the same physical construction as the earlier investigator insert. The later ground views add planted survey stakes, a line between them and one restrained survey pass, differentiating these shots from the opening's missing-evidence views.

On each negative finding, stop the investigation graphic and let the empty ground read. Preserve the ground-to-sky attention handoff into the explanation. No teleporting rock, big red cross, literal criminal or cartoon magnifying glass.

### 09 — Airburst explanation

Atmospheric bands and a translucent density region distinguish the scientific diagram from the observational forest. The entry body has a faceted core, narrow wake lines and a leading compression arc; the qualitative height bracket remains above the same forest line.

The breakup insert is larger and more detailed: a faceted coherent body, compressed leading region, a short fan of fragments, heated particles and a fading cloud. Labels separate compression from breakup without requiring tiny captions. Nothing coherent hits the surface. The side-view pressure envelope reaches the forest before the explicit overhead-pattern cut. The illustration is causal teaching, not a physical blast simulation.

### 10 — Name the pattern

Retain the nearly locked title resolution, but preserve the damaged-area pattern and faint survey contours beneath it. The name resolves something the viewer just understood; it is not another disconnected title card or a second explosion.

### 11 — Diameter versus damage area

The size reference uses a chipped/faceted rock silhouette with distinct lit and shadow planes and a restrained surface fissure, not a flat circular icon. The dimension bracket and 100 m reference strip remain graphic aids, not scale claims about a random tree/building.

The subsequent composition keeps the object in an inset and the forest footprint in a larger panel. The **different scales** divider is explicit. Never make the 50–100 m diameter and ~2,000 km² area look like one continuous physical camera zoom.

### 12 — Hypothetical city

Add distant muted roofs, a separate middle city layer and foreground faceted buildings with roof equipment, ledges and paired window columns. A quiet road-like perspective strip increases depth below the skyline. Haze separates the layers; the same small warm source remains aloft.

The forest-like silhouette still morphs into generic roofs, with HYPOTHETICAL present from the first city frame. No real landmark, crowds, deaths or new explosion is introduced. End with the skyline/source legible and the unchanged final spoken phrase/tail intact.

## Fresh checks

- All 3,758 revised frames passed native-shape validation and actual-browser inspection with **zero failures / clipping warnings**. Geometry/pixel seek checks passed. Maximum shape count: **339**, below the unchanged 500-shape contract.
- 84 fresh runtime captures and all 28 additional midpoint seek-pixel checks passed. The runtime overview is regenerated from these actual captures, not the earlier SVG board.
- 16 project tests passed. Existing toolkit check passed again: 110 JavaScript / 54 Python tests plus repository verifiers.
- Desktop/mobile cue review passed with real MP3 decode, local draft persistence, invalid-cue/source rejection, normal terminal navigation, no browser errors or horizontal overflow.
- Isolated real-time playthrough: 125.393 wall seconds, all 28 shots, terminal frame 3757, normal audio ending. 3,758 total scene paints; 3,763 duplicate paints avoided. Maximum observed draw gap 51.6 ms; maximum paint CPU time 13.2 ms in that run. Clock mapping matched at sampled draw calls, **not proof of phrase alignment**.
- Original MP3/WAV hashes remain unchanged. No new speech, tempo pass, model acquisition, measured word file, approval or encoded video.

The live preview is ready for another listening/look review. Rendering remains on hold. Final phrase timing, source/rights qualifications, caption-safe layout and ordered human approvals still need real review, not inferred completion.
