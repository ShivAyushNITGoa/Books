# Black-hole video: research and visual redesign proposal

## Scope and current evidence

This is a design and research proposal, **not an implemented revision**. The current full 9:41.428 video and its interactive successor use a procedural Canvas 2.5D visual language. I examined its scene schedule, source drawing code, representative 2K stills, caption draft and existing narration-to-visual analysis. I did not perform a complete real-time viewing or human listening review in this pass. Times below are approximate: the first ten narration clips have an unverified reconstructed transcript; later clips use the supplied text with approximate alignment. Caption wording and timing need human correction.

## Diagnosis: why the video feels repetitive and complicated

1. **One universal stage.** `background()` paints the same dark gradient, glows and three drifting star planes for every scene. Chapter tint changes, but composition and setting remain recognizably similar. Even a close-up of an astronaut, an abstract scientific question and an exterior shot appear on the same visual stage.
2. **Most content behaves like a presentation slide.** Many scenes arrange small objects and several captions in the same broad center area. The viewer has to interpret a diagram and follow the spoken sentence rather than experiencing a visual action that embodies it. Removing the corner titles helped but did not change that underlying staging.
3. **Narration changes faster than visual ideas are resolved.** The current 115 editorial intervals cover 80 scene names and 197 planned markers, but more scene names or cuts do not necessarily produce a different experience. Some sections replace one graphic with another rather than developing one physical situation.
4. **A shared look does not create a shared world.** The astronaut and ship recur, but educational scenes frequently put them into independent schematic compositions. It can be unclear whether an object is the actual traveller, a comparison, or a symbol.
5. **Important qualifications compete with the explanation.** Some labels correctly clarify that drawings are schematic, but multiple labels and diagram annotations at once add visual work. The right answer is not to erase scientific context; it is to make the distinction between imagined, schematic and observed material clear in the visual language and retain a short qualification when necessary.
6. **The current palette and continuous decorative stars flatten the emotional arc.** The same navy, copper and cyan treatment runs across danger, a joke, an unknown interior, observational evidence and the ending. Chapter tints alone do not give these ideas distinct visual settings.

This diagnosis is based on the code and sampled frames, not a viewer study or a claim that every shot fails. The video already has useful recurring models and clear teaching intent worth preserving.

## What the research suggests

- Mayer's review of multimedia learning supports removing extraneous material, directing attention to essential elements and synchronizing the spoken explanation with relevant graphics. Its principles are research-based, but effects depend on the learner and situation; they are not a recipe that proves a particular design will work. [3](https://onlinelibrary.wiley.com/doi/abs/10.1111/jcal.12197)
- More animation or 3D is **not automatically more educational**. In one small study of an unrelated physiology lesson, animated and still versions did not differ significantly on the main learning measure. Use motion where motion conveys a relationship, and hold the camera or image still when the audience needs time to interpret it. [1](https://journals.physiology.org/doi/full/10.1152/advan.00053.2015)
- NASA's black-hole flight makes the camera's journey and the accretion disk recurring spatial references, then offers separate explanatory views. Its result is a computational general-relativistic visualization on a supercomputer—not a visual effect that this project can simply claim to reproduce. Learn from its point-of-view continuity, not its rendered imagery or numerical precision. [1](https://svs.gsfc.nasa.gov/14576/)
- In NASA's non-rotating model, the visible shadow is an apparent optical feature, distinct from the horizon; the curved-looking disk is a consequence of distorted light paths. Do not use a glowing ring as the actual event-horizon surface or imply that all holes have luminous disks. [1](https://svs.gsfc.nasa.gov/14619)
- Retain captions despite general advice to avoid duplicating narration on screen: accessibility is a separate need. W3C recommends synchronized captions and warns that automatic captions can change meaning. Reserve a caption-safe area and manually verify the draft. A separate switchable WebVTT track would support accessibility; retain the user's requested visible captions for the preview or a burned-in version if desired. [1](https://www.w3.org/WAI/media/av/captions/)

## Proposed direction: one journey, different visual worlds

**Core idea:** The same traveller takes one continuous journey. When the narration asks a question, the relevant part of that world briefly becomes an explanatory visualization; when the point is understood, the image resolves back into the journey. This is not a full-screen slideshow laid over one permanent star field.

### Four visual modes, chosen for meaning

1. **Cinematic exterior, genuine 3D:** A recognizable procedural ship, a spatial black-hole environment, foreground/background depth and restrained camera movement. Use for orientation, approach and emotional beats. The disk and lensing would remain stylized unless their calculation is upgraded and reviewed.
2. **Subjective viewpoint, 2.5D + 3D:** The cockpit frame, light, reflections and moving stars provide depth; focus is on what the traveller sees. Use for lensing, danger and the transition into the crossing. This is an imagined view, not a simulation of a true observer's sky.
3. **Focused explanation, simple 2.5D:** Fade or dissolve away irrelevant world detail. Use one large subject, one relation and one short label or arrow at a time, on a distinct quiet surface or isolated dark field. Add the next step only when the narration needs it. Bring objects back into the 3D scene by matching position or silhouette. No permanent multi-panel frame.
4. **Abstract / unknown:** A deliberately different, restrained visual space for unobserved interiors, classical limits and unresolved theory. Use loss of detail or fading structure, not an invented physical interior. For evidence, use a distinct observatory setting and clearly identify any symbolic reconstruction as such.

A coherent style does not require identical backgrounds. Vary **setting, scale, lens, negative space and light** according to meaning: deep open space, an intimate cockpit, a warm close-up of gas, a clean schematic field, an abstract uncertainty space and a grounded observatory. Maintain continuity with the same traveller silhouette, a controlled accent palette and motivated transitions. Avoid generic stock plates, AI image plates and full-screen clip-art backdrops; construct graphics and objects procedurally.

### Rules for simplicity

- One dominant idea per beat. One main subject, with at most one secondary relationship visible at the start of an explanation.
- Let motion explain: a pulse travels, a clock ticks, a body gradually deforms, or a light ray changes direction. Decorative stars, orbiting dots and idle camera motion should pause or disappear when they compete.
- Hold meaningful images long enough to read; cut or move only for a reason. Do not force a new shot for every sentence. Timing must be confirmed against the actual voice, not guessed from current captions.
- Use one accent color to guide attention per beat; do not make color the only distinction. Keep labels adjacent to their objects, not in corners or a recurring HUD.
- Keep user-requested captions in a protected lower band. Use minimal explanatory labels beyond them, preserving essential qualifications such as “schematic,” “not to scale,” “imagined,” and the shadow-versus-horizon distinction where needed.
- Split-screen is reserved for comparisons that require simultaneous viewing; use full-frame transitions and matching visual anchors elsewhere.

## Narration-to-visual storyboard

| Approximate time | Current issue | Proposed 2.5D / 3D treatment and transition |
|---|---|---|
| **0:00–1:03 — Encounter** | Repeated star field and short diagram teasers interrupt the journey. | Begin with an intimate 3D view of the floating traveller, reveal the ship, then reveal a dark distortion ahead. A single decision gesture carries the approach; let the insurance joke land on a cockpit prop. Keep exterior shots spacious; reserve teaching diagrams for the actual explanation. |
| **1:03–1:46 — Lensing** | A persistent diagram presents source, paths, viewfinder and labels together. | Start on the cockpit view: a background star visibly doubles or stretches. Freeze that moment, pull back into a sparse, full-frame 2.5D path explanation: show one source, then the hole, then one curved path, then another. Finish by matching the arcs back to the window. Label it as an illustrative diagram, not ray-traced. |
| **1:46–2:18 — Gas and hazards** | A disk icon and small gas indicators feel detached from the traveller. | Transition from the window to a close, oblique 3D disk; follow one glowing parcel for the inward-motion idea. Pull back to the ship as the narration discusses risk, then contrast with a sparse, quieter environment. Avoid implying that quiet means safe or that all holes have disks. |
| **2:18–3:18 — Horizon and one-way future** | Multiple small schematic changes obscure what the boundary means. | Hold one journey shot; introduce a temporary transparent **diagram marker**, explicitly not a visible wall. Match-cut the ship's position to a simple full-frame radial schematic. First show an outgoing pulse outside, then contrast possible future directions inside. Return to the traveller; do not use an impact or glowing solid shell. Keep the engine/turning attempt within the same visual relationship. |
| **3:18–4:31 — Two perspectives** | Several separate plots and labels require viewers to reconstruct the relationship. | Establish traveller and distant friend with a single continuous signal. Cut between their full-frame perspectives, using matching pulses and an immediately understandable clock close-up. Show the received image becoming dimmer/redder as an authored illustration, not a numerical prediction. Only briefly juxtapose views if the comparison needs it. No claim of a local freeze. |
| **4:31–5:45 — Tidal forces** | The astronaut becomes a small diagram with simultaneous explanatory text. | Use a clean, large 3D or layered astronaut close-up. Reveal the near/far difference first with two arrows, then a single gradual lengthwise stretch and sideways squeeze. Transition to small-versus-supermassive examples sequentially with the same astronaut silhouette and an explicit not-to-scale cue. Avoid literal pasta until the verbal joke. |
| **5:45–6:45 — Classical limit and uncertainty** | The same starfield hosts several abstract panels, making unknown physics look like another diagram. | Let the detailed world recede into a quiet, abstract space. Show a model converging toward its limit, then pause and let the representation dissolve rather than showing a fake singularity or observed interior. Bring two visually distinct concepts toward an unresolved gap. Preserve the difference between a classical prediction and unknown quantum gravity. |
| **6:45–7:38 — Can you see the future?** | A cosmic-history triptych reads as another screen layout. | Present a brief vivid imagined montage, then visibly step back to the traveller and a sparse arriving-light demonstration. Show one possible signal arriving and a later one not reaching the traveller in time; keep paths illustrative, with no universal claim that all future light is blocked. |
| **7:38–8:44 — Information and Hawking radiation** | Several symbolic chains, cards and mass bars stack together. | Introduce one distinctive patterned object as a stand-in for information, let it disappear behind a schematic boundary, then transition to a separate isolated-hole thought experiment. Show a few emitted symbolic marks and a gradual shrinking cue; end on a clear unresolved question. Do not present symbolic particles as a measured Hawking spectrum or imply a solved mechanism. |
| **8:44–9:41 — Evidence and ending** | Recap repeats earlier graphic layouts on the same background. | Return briefly to the same few recognizable visual moments—distortion, boundary, clock, tides—using quick matched shots rather than full diagram rebuilds. Shift to a distinct observatory setting for evidence; use a clearly symbolic reconstruction if no observation is shown. End with the original traveller choosing a safe exterior course and a quieter wide shot. |

## A concrete example: the horizon passage

Instead of placing a tiny ship in a labeled horizontal box for an extended stretch:

1. **Orient:** In the 3D exterior, see the traveller approach, with the same ship position used through the transition.
2. **Identify:** Fade in a temporary thin dashed marker with the label “event horizon — schematic”; do not give it physical texture or impact.
3. **Cross:** Track alongside the ship; the marker passes without a collision. A local clock continues to tick.
4. **Explain:** Transition into an isolated 2.5D causal diagram, using the *same* ship silhouette as the anchor. Present one outward path outside, then inward-only future-directed examples inside, sequentially rather than all at once.
5. **Resolve:** Return to the traveller and the rocket attempt. Avoid depicting a realistic interior or suggesting that a spacecraft can escape after crossing.

The imagery above is a proposed teaching illustration, not a computed light cone, a simulation, or a claim about all black-hole environments. Its timing requires narration review.

## Feasible production plan

1. **Listen and lock the script:** human-check all narration and captions, especially clips 1–10; mark phrase-level action cues and scientific review flags. Keep the voice and audio clock intact unless explicitly changed.
2. **Prototype before rebuilding 9:41:** create one 30–45-second preview around the lensing-to-disk transition, and one around the horizon-to-observer transition. Each should include cinematic depth, one clear 2.5D explanation, an actual background change and captions. Compare against the current version at the same timecodes.
3. **Build a small reusable procedural scene kit:** one rigged ship and traveller, a modest 3D exterior and cockpit, a small set of configurable 2.5D explanatory primitives, and distinct chapter environments. Share the core objects and absolute-time states; do not build 80 unrelated assets or return to image plates.
4. **Technology:** Three.js/WebGL can handle spatial objects and camera motion, with Canvas/SVG-style 2D graphics and captions composited over it. Preview and export must use the same deterministic timeline, camera and state. The existing CPU-only environment is limited; prototype performance and frame rendering before committing to a full 2K render. The old ray-traced 3D study has known approximations and performance limitations; do not silently present it as NASA-grade science.
5. **Review before render:** inspect whole-scene transitions, caption-safe zones and minimum-size legibility, compare label/caption timing with actual speech, listen to the mix, and ask a non-specialist to explain lensing, the horizon and the two viewpoints after watching. A domain reviewer should check scientific statements and all schematic qualifications.
6. **Only then decide on a new render.** The current 2K MP4 is the earlier draft; research and preview changes do not update it. Retain the old file until a replacement is approved.

## References

- [3](https://onlinelibrary.wiley.com/doi/abs/10.1111/jcal.12197) Richard E. Mayer, “Using multimedia for e-learning,” review of multimedia learning principles.
- [1](https://journals.physiology.org/doi/full/10.1152/advan.00053.2015) Study comparing animation and stills in one physiology lesson; no significant difference on the main measure.
- [1](https://svs.gsfc.nasa.gov/14576/) NASA Scientific Visualization Studio, simulated black-hole flight, with documented model and computational context.
- [1](https://svs.gsfc.nasa.gov/14619) NASA Scientific Visualization Studio, accretion disk, gravitational lensing and distinction between shadow and horizon.
- [1](https://www.w3.org/WAI/media/av/captions/) W3C, caption accessibility, synchronization and review of automatic captions.
