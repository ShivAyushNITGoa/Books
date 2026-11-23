# Research and production notes — narrated visual story

Research cutoff: 21 November 2026. The user asked for current Claude-assisted animation workflows and to download the guidance. These are workflow references, not a claim that a particular model or product was used to make this project.

## Downloaded and inspected

- [Story Animator, pinned `6bff528fded9753c30c56a90ac71926e5baf559f`](https://github.com/deenukhan/story-animator/tree/6bff528fded9753c30c56a90ac71926e5baf559f): `SKILL.md` and its story, timing, visual-style, sound and QA references. MIT license. Recommends a setup/problem/choice/payoff, a returning token, a voice-led beat plan, a look frame and contact sheets at multiple beats. It is a 2D SVG/Remotion workflow, so its renderer, voice service, default length, sound-mix instructions and final-render step were **not** substituted for the user's established 3D world, selected Hindi voice or no-render request.
- [Remotion Agent Skills, pinned `6f55706d1069e512430582ad86e4e57dc07afe1b`](https://github.com/remotion-dev/skills/tree/6f55706d1069e512430582ad86e4e57dc07afe1b): official guidance, especially 3D and timing. The transferable idea is deterministic, timeline-driven animation instead of self-running effects that disagree when seeking. Its React Three Fiber and `useCurrentFrame` rules are **Remotion-specific**; this existing app uses Three.js and its own timeline, so adding Remotion is not necessary to apply that principle. Licensing must be checked separately before adopting Remotion itself.
- [LottieFiles Motion Design Skill, pinned `d77a9fc8cb371cab1ba5420df5bfd232cd14c9bb`](https://github.com/LottieFiles/motion-design-skill/tree/d77a9fc8cb371cab1ba5420df5bfd232cd14c9bb): motion personality, anticipation, easing, staged secondary action and visual hierarchy. MIT license. UI timing values are not treated as universal film timing; principles were adapted to gestures rather than applying UI bounce to the whole film.
- [Bloop Animation, principles of animation](https://www.bloopanimation.com/the-12-principles-of-animation/): anticipation, staging and arcs help make a character's intention legible before an action.

The three archives were downloaded from GitHub codeload at the pinned commits into a temporary research directory. They were read, not installed or executed. No external code, artwork, templates, voice recordings or new packages from them were incorporated into the project. The project remains editable and the existing CC0 sound-effect provenance is in `sfx/`.

## Applied to this project

1. **A visual spine without rewriting the narration:** a quiet worker confronts a cluttered work situation, listens and reframes it; at home the same person chooses not to respond immediately. The ending revisits the work situation. This is an illustrated interpretation of an existing explainer rather than a new fictional script.
2. **Recurring visual token:** a coral problem mark on an early work note returns in the final problem–pause–solution diagram. The diagrams and note layouts are editorial metaphors, not a claim that a hand physically shuffled the objects. Continuity is conveyed by the mark, not by an object visibly carried between locations.
3. **Action beats:** three phone taps include an approach, contact and release, with the screen's message changes and SFX tied to the same beat progress. The hand is a stylized sphere; individual fingers and typing are not modeled. The phone-lowering pause follows as a different action.
4. **Cinematography and attention:** environment details have shorter holds so characters' actions get more time. A studio camera path was changed after a contact-sheet review exposed a brief frame where the protagonist was entirely hidden. A pixel-difference audit includes that exact old failure point as well as other sampled master/reaction frames.
5. **Review without a final render:** `review-beats.mjs` generates ignored contact sheets at 15%, 50% and 85% of each of 26 beats and checks that seeking away and back gives identical sampled canvas frames. `audit-visibility.mjs` compares the head region with and without the protagonist at sampled times. These complement, not replace, playback review and the collision/framing/insert audits.

## What is still not verified

- The source guidance recommends word-level timestamps. This project's nine clip boundaries are measured, but cuts and action cues **within** clips remain approximate. No word-level alignment has been produced or manually verified. Do not describe the captions or effects as word-synchronized.
- Existing effects are approximate and individually attenuated, but there is no professionally mastered mix or measured speech-to-effects loudness guarantee. The downloaded story workflow's 12–18 dB recommendation has not been verified here.
- The contact sheets and tests sample moments; they cannot prove visual quality, acting clarity, complete occlusion freedom or collision freedom across the whole timeline. Actual user playback and listening, including the preview proxy, remain necessary.
- The preview remains a procedural 3D cartoon with editorial cuts and simplified poses, not a finished character animation. There is no final video render.
