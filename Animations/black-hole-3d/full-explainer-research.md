# Full 3D explainer — editorial and science notes

The full draft reuses the original 581.428-second mix and provisional caption cues. It combines the earlier 3D Schwarzschild exterior, the one-minute teaching scenes, selected older authored 3D vignettes, and new 3D conceptual cutaways. It is an interactive timed draft, not a replacement for the old MP4. On-screen labels are short; captions can be toggled and need human verification.

## Narrative coverage revision

The initial full draft repeated the black-hole exterior and held sparse schematic circles through long stretches. The follow-up adds `narrative-scenes.js` and activates additional existing 3D cutaways at the narrated opening questions, one-way-door metaphor, tidal-force preview, and elevator joke. A cockpit, animated boundary and inward light markers, a suited traveller and animated possible paths, imagined galaxies, a contracting classical model, symbolic theory shapes, a research table and a starfield ending replace many exterior-only or circle-only stretches. The distant observer and light-access diagrams now show recognizable figures rather than anonymous dots; the mass comparison and information examples also have identifiable 3D objects. These remain stylized 3D graphics, not photorealistic scenes. The original audio and provisional captions are unchanged. Some exterior views and deliberate teaching diagrams remain where the narration calls for them.

Automated one-second mode sampling measured 62 seconds of exterior fallback across 581 sampled seconds; the mode labels alone do not prove that shots match the speech or that the visuals communicate successfully. A 59-point seek/caption and real media-clock pass (at 2x), deterministic-seek tests, and visual spot checks cover the revision, not a human listening, scientific or age-suitability review.

## Visual plan (approximate original audio clock)

| Time | Narration | Visual decision |
|---|---|---|
| 0–63 | Approach, one-way boundary and questions | short fixed-attitude ship shots, imagined cockpit, light paths and previews of tides, clocks and galaxies |
| 63–123 | Lensing and gas | same enhanced minute: one source/two routes and gas parcel |
| 129–138 | A relatively quiet hole | editorially dimmed disk, not a model of actual changes in accretion |
| 141–198 | Horizon | animated traveller crossing a marked boundary followed by a 3D figure and illustrative inward future directions; not an interior camera view or a complete light-cone calculation |
| 198–258 | Two observers | imagined remote station, light sent to the friend, stretched waves and symbolic received/local clocks, then onboard clock |
| 258–271, 425–449 | Future light | only signals that arrive can be seen; the paths and positions are illustrative rather than computed geodesics |
| 275–315 | Tides | different pull at feet and head, radial stretch and sideways compression; brief authored astronaut cutaway |
| 315–338 | Mass and tides | conceptual small/large comparison; not to scale |
| 345–399 | Classical limit | contracting mathematical illustration, abstract theory shapes and older limit motif; not an observed singularity or a model of quantum gravity |
| 415–423 | Imagined future | imagined galaxies and civilization, explicitly not a prediction |
| 458–520 | Information | symbolic physical states, Hawking radiation and exaggerated isolated-hole evaporation, with no proposed resolution depicted as established fact |
| 505–524 | Research and uncertainty | an imagined symbolic research table, not a measurement or resolution of the paradox |
| 524–581 | Recap and observation | return to individual concepts, an imagined telescope composite—not a real image—and a starfield ending |

A few exterior bridge/ending shots remain; they are not intended to portray the interior, a physically calculated crossing, or an escape from inside the horizon. All moving figures, paths, scales, timings and colors in conceptual scenes are pedagogical, not measured quantities. The directional boundary diagram is not a coordinate chart, and its inward paths are qualitative examples rather than proofs that every imaginable line was calculated. Clocks illustrate local time versus arriving signals, not a general formula for all observers. The ship is shown only in brief approach/story beats and moves on fixed-attitude straight tracks.

## Research behind the decisions

- [NASA's plunge visualization and explanation](https://science.nasa.gov/universe/black-holes/supermassive-black-holes/new-nasa-black-hole-visualization-takes-viewers-beyond-the-brink/) describes finite infaller time, delayed/reddened/fading signals to a distant observer, and weaker horizon tidal effects for a larger hole. Its example is model-dependent; our images are not NASA's simulation.
- [Astronomy: tidal forces](https://www.astronomy.com/science/ask-astro-why-are-small-black-holes-more-dangerous-than-big-ones/) explains that tidal difference depends on mass and distance; for equal body lengths, the horizon gradient of an ideal nonrotating hole decreases as mass increases. A large hole is not safe everywhere or for all trajectories.
- [APS: the information paradox](https://physics.aps.org/articles/v19/159) and [APS: where the field stands](https://physics.aps.org/articles/v19/162) discuss Hawking radiation and ongoing disagreement about how information is recovered; the graphic does not imply the paradox is conclusively resolved or that an everyday stellar hole evaporates on a human timescale.
- NASA and multimedia-learning references for lensing, gas and explanatory timing are in `one-minute-explainer-research.md`. Learning benefits have not been tested with the intended audience.

## Final render pass

The final pass adds brief deterministic, audio-clock-aligned dips between scene changes without dimming captions, improves the observer/receiver staging, and gives the teaching cutaways a gentle 3D camera offset. In the mass comparison the astronaut's feet point toward each hole and the stronger schematic tidal distortion now stretches along that radial axis. The quiet-hole shot dims the disk much more strongly during the narration's quiet-hole assumption; this is editorial, not a simulated change in accretion. These changes retain the original narration and draft captions. They do not make the authored characters photorealistic or establish a physically accurate interior.

The export uses a 2560×1440 frame at 24 unique frames per second. Three.js geometry and the caption/graphics overlay are rendered at the output resolution; the computationally expensive Schwarzschild exterior still originates in the 960×540 ray target and is upsampled. A 24-frame mixed-scene benchmark took about 17 seconds on software rendering; a full 13,955-frame export therefore takes hours. `check-full-2k.mjs` verifies native drawing/overlay size, 205 caption line bounds, 29 selected modes, deterministic seeks and comparison motion—not listening or scientific review.

## Production limitations

The animation is not precision general-relativistic rendering or a fluid, radiation, biomechanics, or quantum-gravity simulation. The ray-integrated exterior uses a finite-step idealized Schwarzschild model with art-directed emission and camera; the foreground objects are not lensed or physically occluded. Some 3D teaching cutaways deliberately use sparse diagrammatic compositions rather than photorealism, and transitions are editorial cuts. Narration, provisional caption text/timing, audio mix, exact scientific wording and age suitability need a human listening/science review. Browser playback may stutter with software rendering.

`render-full-explainer.mjs` exports a **new** 2560×1440/24 fps MP4 from the interactive frames and unchanged mixed audio; it never overwrites an existing destination. It needs Playwright, Chromium, FFmpeg and the running preview. Render output is excluded from Git. The earlier `black-hole-2k-draft.mp4` remains the prior 2.5D export. Captions remain provisional and the mix needs human listening review.
