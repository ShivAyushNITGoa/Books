# Research: repositories, tools and agent skills for code-made animated videos

**Research date: 2026-11-25.** Target: narrated, character-driven explanatory/story videos with custom characters, environments, props, camera moves, captions, music and sound—not simply a slideshow or an AI-generated video clip.

## Executive recommendation

Do **not** replace the existing combined toolkit with one more enormous copied repository. The highest-value path is to keep its scene/export contract, add a richer character/motion adapter, make the user-facing workflow audio-first, and introduce optional backends only where they solve a specific production problem.

My shortlist for this project:

1. **Closest 3D-character donor to investigate next:** `thuann-vn/claude-3d-animated-shorts`—actual skeletal characters, Mixamo clip support, bean bodies, wardrobe, IK and dressed sets. Reuse the character ideas behind our hardened renderer, not its small export server wholesale.
2. **Best expansion into different visual elements:** `artemnovitckii/claude-animation-skills`—3D cartoon explainers, exploded objects, maps, graphs, low-poly and voxel treatments. Useful per-shot modules, not a reason to flatten the whole film into one template.
3. **Best optional HTML/editor/export ecosystem to evaluate:** `heygen-com/hyperframes`—HTML-native composition, seekable animation adapters, rendering, skills and editor paths. It is not a ready-made acting or character engine.
4. **Best route for more demanding custom characters:** Blender scripting plus selected `scenario-labs/skills` rigging/animation guidance; evaluate `yoruuuchan/create-blender-story-video` for production state, resumable rendering and hash-bound delivery.
5. **Best production-orchestration reference:** `qualixar/brief2mp4`—explicit story/script/voice/retime/build/mix/render/check stages. Override its default stand-in buzz; that does not satisfy this user's request for actual narrated previews.
6. **Best genuine alternative medium:** `buildwithhanif/claude-animation-skill` and `JohnHeibel/ClaudeAnimationBase` for painted/hand-drawn character acting, not as replacements for the approved volumetric 3D treatment.
7. **Best specialist additions:** `pixiv/three-vrm` for licensed humanoid avatars; Rhubarb for mouth cues; WhisperX for alignment; Manim + Manim Voiceover for mathematical/technical inserts.

These rankings are **my assessment of architectural fit**, not measured visual-quality rankings or render-speed benchmarks. Sources and specific caveats follow.

## 1. Method and confidence

### What was done

- Screened **30 repositories** using live GitHub metadata, pinned default-branch commits, README documents and complete recursive tree listings. None of the fetched tree listings reported truncation.
- Retrieved **75 additional targeted source, skill and license documents** for static inspection. Concentrated review on character construction, time sampling, render/error handling, voice stages, resume identity checks and license boundaries.
- Compared findings with the existing `Animations/` Three 0.187.0, Playwright/FFmpeg, absolute-time adapter, measured-word contract, approvals and source-hash workflow.
- Used discovery lists to find candidates, then checked original repositories. Did not adopt directory “SAFE” badges as a security audit or stars as a quality score.
- Saved pinned metadata, README hashes and additional inspected-file identities in the adjacent JSON evidence files.

### What was not done

No upstream installer or third-party skill was executed. No new dependencies, ASR models, browser plugins, MCP servers, voices or media were installed/downloaded for this research. No upstream sample was rendered, watched as a complete film, listened to, benchmarked or independently visually certified. This is a **source-informed landscape/architecture study**, not another every-file audit of 30 projects.

`README` capability claims are distinguished from observations of executable source. A present test suite is evidence that tests exist, not evidence that they passed here. New code was not imported into the active engine. Existing production settings were not changed.

### Evidence

- [Repository inventory, commits, dates, license notes and README hashes](2026-11-25-repositories.json)
- [Additional targeted source/skill/license file identities](2026-11-25-inspected-files.json)

Use the pinned commits in those records for reproducibility. Links below point to original projects for usability; selected technical findings link directly to pinned source.

## 2. Understand the different kinds of tool

A convincing demo, an agent skill and a production renderer are different things:

| Kind | What it contributes | What it does not automatically provide |
|---|---|---|
| Rendering/composition framework | A frame/time model, composition, preview and export | Original characters, acting, factual accuracy or a good story |
| Character/animation library | Models, rigs, expressions, poses, clips or scene helpers | A narrated edited film, coherent cameras or delivery QA |
| Agent skill (`SKILL.md` plus optional scripts) | Instructions, rules, templates and sometimes executable tools | A new built-in capability, a connected service or guaranteed autonomy |
| MCP bridge | A way for an agent to control an installed application | The application itself, artistic judgment, narration or safe arbitrary execution |
| Finished-film source | A concrete example of timing, staging and rendering | A general-purpose engine or permission to reuse its assets |
| Directory/“awesome” list | Discovery | Independent validation of linked tools, licenses or safety |

Installing more skills does not automatically improve films. Conflicting clock models, output formats, style rules and draft defaults can make a combined system less reliable.

## 3. Closest matches for your character-driven videos

### 3.1 thuann-vn/claude-3d-animated-shorts — strongest direct 3D match

**Project:** https://github.com/thuann-vn/claude-3d-animated-shorts
**Pinned commit:** `f5b4c4aebfc5…` (full hash in inventory).
**License checked:** MIT code/docs, with explicit separate third-party-asset terms. GitHub metadata says `NOASSERTION`, but the actual LICENSE text contains an MIT grant—metadata alone would miss that distinction.

**What it contains:** `engine/stickrig.js` builds three-dimensional white-headed characters on a loaded Mixamo skeleton. It exposes multiple outfit/head options, noodle limbs, mitten hands, expressions, clip sampling and custom IK helpers. README describes office/home sets and a short skit. `tools/tts.mjs`, timing/caption tools and asset-fetch scripts are present.

**Source observation:** character code constructs a `THREE.AnimationMixer`, maps animation clips and returns both mixer/actions and body/face objects. Its comments and helpers address a genuine absolute-time problem: repeated mixer sampling does not necessarily restore bones after manual IK changes. It snapshots/restores pose state and provides `clipAt` helpers to avoid cumulative deformation.

**Value for Animations:** a more expressive character backend than repeating a bespoke procedural actor for every new role. Investigate `CharacterDefinition → skeleton/wardrobe → pose/clip at t → face state` as an adapter. Keep persistent IDs, world scale and current scene marks.

**Caveats:** requires externally fetched rig/font/model assets; Mixamo and example-asset terms are not erased by the code's MIT license. Some rendering flags are platform-specific. The inspected 25-line renderer pipes JPEG frames and waits for FFmpeg `close`, but does not reject a nonzero encoder exit code in that promise; cleanup is not protected by an enclosing `finally`. Its simple HTTP prefix check is not equivalent to our realpath-contained server. These are static source observations, not a completed exploit or runtime test.

**Decision:** highest-priority isolated character adapter experiment; retain the existing server, approval and export layer. Do not import the whole repository or its assets blindly.

Sources: [README](https://github.com/thuann-vn/claude-3d-animated-shorts), [pinned rig](https://github.com/thuann-vn/claude-3d-animated-shorts/blob/f5b4c4aebfc5eeb7acc51fac1f29bfef10389ff5/engine/stickrig.js), [pinned export helper](https://github.com/thuann-vn/claude-3d-animated-shorts/blob/f5b4c4aebfc5eeb7acc51fac1f29bfef10389ff5/engine/render.cjs).

### 3.2 artemnovitckii/claude-animation-skills — strongest variety of explanatory shots

**Project:** https://github.com/artemnovitckii/claude-animation-skills
**License checked:** MIT source; bundled fonts retain OFL notices and external dependencies/models their own terms.

The repository contains skills and example templates for 3D cartoon explainers, stick figures, map routes, exploded views, graphs, minimalist graphics, low-poly scenes, voxel construction and flat-vector space scenes. The tree confirms separate skill directories, templates/build scripts and shared kit/timing setup rather than only a marketing list.

**Why this fits your scripts:** a story can need a person in a room, a machine cutaway, a route across a map and a graph explaining the result. This collection is useful for those **different visual elements**, not just alternative costumes for one character.

**Source observation:** the cartoon skill has explicit visual/storytelling guidance; shared setup and word tools exist. README describes optional local voice/timing setup requiring a substantial model download. That is a dependency choice, not zero-cost/zero-install magic.

**Important distinction:** `/zach-3d-films` is described as the same cartoon engine exposed under another name as `/zach-d-films`; do not count that as two independent render systems or as independently proven visual quality.

**Additional source caveat:** the inspected cartoon skill explicitly warns against copying a stateful example-shot pattern and instructs `update(t)` to depend only on time. Its low-level instructions also encode a silent intermediate before audio mux. An internal intermediate file is not the user-facing review artifact; deliver the preview mode chosen for that review: silent when requested, correctly muxed audio when requested.

**Decision:** second-priority donor for a shot/effect module library. Re-author modules against one coordinate/time contract, measured narration and root Three dependency. Do not install all styles and let them override a film's visual bible.

Source: [original repository and examples](https://github.com/artemnovitckii/claude-animation-skills).

### 3.3 kodlaciz/yumurta-stili — strong measured-look study, but not volumetric people

**Project:** https://github.com/kodlaciz/yumurta-stili
**License checked:** MIT code; independently check any reference/example-media rights before reuse.

This project explicitly uses **Canvas 2D character cards in a Three.js 3D world**, Puppeteer capture, postprocessing, word-timed stories, audio envelopes and synthesized sound. Its style book, analysis reports and example-story source make it useful for studying measured proportions, lighting, captions and visual comparisons.

**Source observation:** `engine/src/toon.js` implements drawn face/body expressions and card-style character rendering; `tools/zarf.py` provides audio-envelope machinery. Audio amplitude is not the same as phoneme/viseme alignment.

**Value:** borrow the idea of a measurable style bible, reference-vs-output checks and voice-linked scene cues. The code is relevant to explicit 2.5D treatment.

**Limit:** not a drop-in upgrade for the approved dimensional character direction. A flat face/body card does not acquire full head/body volume merely because it sits in a 3D scene. Turkish narration guidance is also not an English/Hindi pacing standard.

**Decision:** visual-analysis reference and optional separate treatment; do not silently replace the dimensional actor.

Source: [original repository](https://github.com/kodlaciz/yumurta-stili).

### 3.4 qualixar/brief2mp4 — broad production orchestrator, with an important audio trap

**Project:** https://github.com/qualixar/brief2mp4
**License checked:** MIT source; assets, voice services and model weights remain separate.

The code includes a staged film pipeline, character kit, Blender/3D routes, examples and a substantial test tree. The inspected `film.py` names executable stages: story, script, storyboard, assets, voice, retime, build, captions, mix, render, check and report. This is more than a folder of writing prompts.

**Strong fit:** measured narration followed by explicit retiming, project-level artifacts, code/visual brief coverage and a build/check/report separation. Those ideas could improve script-to-shot planning and reusable production state in Animations.

**Critical user-specific caveat:** `stage_voice` defaults to `standin`. The source explicitly says that mode creates a **buzz following words, not actual speech**. `film_voice.py` also spreads some word times across measured speech/line spans; measured total duration does not prove every word was force-aligned. Its F5 integration warns about noncommercial pretrained-model terms and voice-cloning rights. Those are explicit properties of this source snapshot, not generic claims about every possible TTS checkpoint.

**Preview choice (clarified):** silent feedback and audio previews are both valid, depending on the current request; ask if unspecified. For requested narration, use recorded or authorized synthesized speech, not silence, buzz or music alone. Keep timing provenance (`recorded`, `forced-aligned`, `manually corrected`, `estimated`) visible; reject estimated intervals where actual word-level sync is claimed.

**Decision:** strong production-procedure reference; evaluate individual modules in isolation. Do not enable default voice behavior unchanged.

Sources: [repository](https://github.com/qualixar/brief2mp4), [voice-stage code](https://github.com/qualixar/brief2mp4/blob/641682e3b808b6e3ee75619770572fdb5a94b5bc/plugin/skills/brief2mp4/scripts/film.py), [voice implementation and caveats](https://github.com/qualixar/brief2mp4/blob/641682e3b808b6e3ee75619770572fdb5a94b5bc/plugin/skills/brief2mp4/scripts/film_voice.py).

### 3.5 yoruuuchan/create-blender-story-video — strongest render recovery reference

**Project:** https://github.com/yoruuuchan/create-blender-story-video
**License checked:** MIT source; Blender, Resolve, external tools and assets have their own requirements/terms.

This is a Blender production skill with executable state/validation/render supervision, a read-only monitor, encoding/media verification, schemas and tests. It does not automatically install Blender, Resolve or their bridges.

**Source observation:** the render supervisor refuses to resume when stored storyboard or `.blend` hashes differ. It tracks retries/recovery and uses schema-backed state. The media verification entrypoint writes a final-media-bound delivery report. This is a concrete reliability improvement over restarting an expensive render from frame zero or resuming stale frames after an edit.

**Fit:** longer or heavier custom-character productions, especially if we add a Blender backend. The state/identity/retry ideas also apply to browser chunk rendering, although the implementation is not directly compatible.

**Caveats:** Blender frame numbering and supported production-state schemas must be mapped to our integer timeline. Resolve integration is an additional dependency, not a requirement for every film. Presence of tests does not establish that all recovery scenarios passed here.

**Decision:** prioritize resume identity checks and per-shot/frame completion manifests; defer desktop monitoring until rendering reliability is solved.

Sources: [repository](https://github.com/yoruuuchan/create-blender-story-video), [pinned supervisor](https://github.com/yoruuuchan/create-blender-story-video/blob/ac5a9d56f147cf449df5028e7da1a51a6e624f2d/skills/create-blender-story-video/scripts/render_supervisor.py).

## 4. Alternative character styles and broad style libraries

### 4.1 buildwithhanif/claude-animation-skill

https://github.com/buildwithhanif/claude-animation-skill — MIT.

Contains actual reusable drawing/motion libraries and rigs: ant, bean-bodied person, chibi, critter and bug, plus pen/textures/nature/effects, frame/strip/sheet/verify machinery, synthesized music and sound scripts. Targeted code inspection covered the film helper and bean rig. Good fit for hand-drawn explainers, animals/insects and expressive cartoon acting where a full 3D scene is unnecessary.

**Use:** alternative 2D backend with a shared narration/shot manifest. Keep its drawing/animation idioms separate from 3D support-surface and camera rules. Do not interpret a model-sheet/pose library as unlimited natural-language action coverage.

### 4.2 JohnHeibel/ClaudeAnimationBase

https://github.com/JohnHeibel/ClaudeAnimationBase — MIT code.

A compact p5.js/p5.brush starter with an animation guide, character/emotion model sheets, scenes, a scrubber and rendering code. README explicitly warns that watercolor fills can be slow without a dedicated GPU. Its value is controlled acting, silhouette, hand-painted continuity and scene construction.

**Use:** a focused stylistic alternate or guide to acting beats. Replace mascot-specific design with an original character appropriate to your film and review separate design/trademark rights.

**Related, not another general-purpose engine:** `JohnHeibel/PDoomVideo` is finished-film source that informed the starter. No top-level license was detected in its inspected tree. Do not infer that its film/audio/assets have the starter's MIT terms or count it as an independently reusable studio.

### 4.3 lemomo-ai/lemo-opuscar

https://github.com/lemomo-ai/lemo-opuscar — **mixed licensing, not globally MIT**.

A large style library with director/technique guides, demo source, browser rendering, reading-time checks, audio and TTS tools. The inspected tree and guides support treating it as a broad design/procedure reference rather than a single character engine.

**Most important finding:** the actual license separates MIT project code from **CC BY-NC 4.0 Markdown/prompt documentation**, CC BY 4.0 project contributions to demo films, and numerous third-party/voice/mascot exclusions. It also contains further commercial terms. A catalog or GitHub badge saying “code available” is not permission to copy all its `STYLE.md` instructions into a commercial production skill.

**Use:** potentially selected MIT code after per-file REUSE/notice review; do not vendor its style-guide corpus or demo media under a blanket MIT claim. Independently describe and develop the desired art direction. A clean adaptation of a general technique is different from copying restricted written guides/assets.

Source: [actual license](https://github.com/lemomo-ai/lemo-opuscar/blob/8ca0dd805e214bcc1d30714cd5b9d21cc02a454b/LICENSE).

## 5. Rendering/composition engines—not ready-made story animators

### 5.1 HyperFrames — closest optional HTML-native framework

https://github.com/heygen-com/hyperframes — Apache-2.0 for the reviewed framework. Hosted/app plans and third-party media can have separate terms.

HTML/CSS/seekable JavaScript authoring, agent skills, rendering, editor paths and media/audio tools. README lists Three.js, GSAP, CSS, Lottie, Anime.js and frame adapters. A real `packages/core/src/runtime/adapters/three.ts` and its test file were inspected.

**Important technical detail:** the adapter dispatches explicit seek time and coordinates a loading-manager readiness promise; it is not a universal proof that arbitrary Three animation becomes deterministic. Our ESM-based scene will need an explicit draw/time bridge and async asset-ready contract. Do not assume every animation mixer, physics step or wall-clock callback is automatically corrected.

**Recommendation:** evaluate a small adapter proof of concept for editable title cards, diagrams, overlays and assembly. Keep character rigs and source/evidence gates independent. Replacing a working renderer merely for popularity would be unnecessary migration risk.

Source: [pinned Three adapter](https://github.com/heygen-com/hyperframes/blob/81869faaa769c3a1f720ac6adcf59d3201a58046/packages/core/src/runtime/adapters/three.ts).

### 5.2 Remotion + official Remotion skills

https://github.com/remotion-dev/remotion
https://github.com/remotion-dev/skills

React/TypeScript composition and rendering ecosystem; official skills cover authoring, rendering, captions, maps, studio interaction and multimedia. Strong candidate if future work is dominated by React UI, branded layouts, data-driven video or reusable caption/template components.

**Fit limitation:** Remotion is not a skeletal character/acting system. Three/R3F content still requires deterministic frame-driven updates and actual character modeling/animation work. Do not run a normal wall-clock animation loop and assume it will export correctly.

**License:** custom Remotion License, not MIT. The inspected license allows free use for individuals, nonprofits, qualifying small organizations (up to three employees in this snapshot) and evaluation, with company licensing outside those conditions. It warns that 5.0 terms will change; review the current applicable version rather than relying on an old threshold or blog price. The official skills tree lacked a detected root blanket license, so do not infer unrestricted copying permission from the main engine license.

**Recommendation:** credible optional compositor, not the first migration for this Three-native project. Use official docs/skills as references; resolve permission and versioning before vendoring them.

### 5.3 Motion Canvas

https://github.com/motion-canvas/motion-canvas — MIT.

TypeScript generator-based animation plus a real-time editor, explicitly aimed at informative vector animation synchronized with voiceovers. Strong for diagrams, mechanisms, flowcharts and educational sequences. It is not a general custom-character 3D story engine.

**Maintenance observation:** repository metadata reports latest push on 2026-07-02 in this snapshot. That is a release/activity risk to evaluate, not proof that the project is unusable or abandoned.

**Recommendation:** useful specialist renderer for authored diagram inserts; avoid rebuilding the entire 3D story workflow around it without a measured need.

### 5.4 Revideo

https://github.com/midrender/revideo — MIT.

The inspected current README describes TypeScript scenes, a headless rendering API and a React preview player. It includes a generator-based scene example. Useful for programmatic media/data compositions and server-style rendering.

**Caution:** older comparisons may describe a different repository state or simply call it a Motion Canvas fork. Evaluate the pinned current source and dependencies; do not import assumptions from a historical comparison. Metadata reports latest push on 2026-07-15 at research time.

**Recommendation:** secondary alternative to benchmark if headless application rendering becomes the primary requirement, not a demonstrated upgrade to the current cast/world code.

### 5.5 Manim + Manim Voiceover

https://github.com/ManimCommunity/manim
https://github.com/ManimCommunity/manim-voiceover — MIT code, with separate service/model terms.

Manim is specialized for precise mathematical/technical animation. Voiceover adds recordings/TTS integration and word/bookmark-linked animation timing. This pair is particularly useful for science/math explanations inside a character-led story.

**Recommendation:** render a tightly scoped technical insert, then assemble it using the shared project timeline and real audio. It is not a substitute for custom character acting, wardrobe or persistent narrative environments.

### 5.6 Theatre.js

https://github.com/theatre-js/theatre — Apache-2.0.

A visual/programmatic motion authoring system that can animate Three objects. Useful conceptually for a human-adjustable camera/keyframe editor. It is not an MP4 production pipeline on its own.

**Maintenance caution:** latest public push in retrieved metadata is 2024-08-14; README says development moved temporarily to a private repository. Do not represent a promised version as a released or supported feature. Pin and test compatibility before adopting it.

**Recommendation:** not a first-choice new core dependency; inspect its authoring model if a visual editor becomes essential.

## 6. Custom characters, acting and audio specialists

### 6.1 Blender itself + Python

https://github.com/blender/blender — GPL software; inspect the exact distribution/version terms. Code licensing does not automatically determine the rights to your independently authored rendered artwork or third-party models.

The logical heavyweight backend for modeling/rigging characters, mechanical objects, deformation, cloth and high-quality lighting/rendering. It requires more setup and render resources than lightweight browser scenes. A new renderer does not eliminate the need to model and direct the film.

**Fit:** use when the script truly needs geometry/deformation/interaction beyond the browser rig. Keep one shot/voice manifest, export well-defined rendered shots or licensed GLB assets, and preserve scene/asset provenance. Blender is Z-up while the current browser world is Y-up: scale, axes, camera and frame mapping need explicit adapters.

### 6.2 scenario-labs/skills — selected Blender expert skills

https://github.com/scenario-labs/skills — MIT skill/source repository; application and service terms remain separate.

The inspected rigging, animation and previs skills cover metarig specification, IK/FK, deformation checks, clothing weights, acting/blocking and shot planning. The rigging skill points to executable helper modules and calls out why automatic weights can report completion yet still produce bad deformation.

**Important distinction:** the repository includes Scenario-service skills and DCC expert skills. Its README says expert application families use the installed application rather than requiring the Scenario generation service. Do not describe every Blender expert skill as necessarily requiring a paid Scenario API; equally, do not assume optional generated assets are free or already connected.

**Use:** carefully selected original-character rigging/acting/previs guidance and helpers, validated against our installed Blender version. Upstream “tested on 5.2.1” claims were not rerun here; those are version-specific claims, not local proof.

### 6.3 MCP for Blender (formerly blender-mcp)

https://github.com/ahujasid/mcp-for-blender — MIT source. The old `ahujasid/blender-mcp` name resolves to this canonical repository in GitHub metadata.

Connects an agent client to Blender for scene control, Python execution and verification workflows. That makes it a **control bridge**, not a complete narrated-video studio. It needs a local Blender/add-on/server setup and trustworthy execution permissions. Do not expose arbitrary-code-capable control endpoints publicly or auto-run downloaded scripts.

**Recommendation:** optional authoring convenience; prefer reproducible saved Python build scripts even when authoring through MCP. It is not connected or installed by this research.

### 6.4 pixiv/three-vrm

https://github.com/pixiv/three-vrm — MIT library; **each avatar/model keeps its own rights**.

Provides VRM humanoid loading and support on top of Three. Good route for distinct repeatable human/avatar identities without procedurally rebuilding every head and body.

**Limit:** does not turn arbitrary prose into a rigged creature, clothing design or animation. It also does not grant avatar likeness rights. Verify compatible Three versions and define expression/pose/viseme mapping before using it with the current renderer.

**Recommendation:** alternate humanoid character adapter, after the skeletal cartoon experiment, if licensed avatar assets fit the desired visual direction.

### 6.5 React Three Fiber

https://github.com/pmndrs/react-three-fiber — MIT.

A React renderer for Three scenes, not a movie exporter or actor model. Useful when choosing a React/Remotion-centered authoring stack; otherwise it is an additional paradigm migration for an existing vanilla Three scene.

**Recommendation:** no migration solely to add a library name. Use only if React-based composition/editor work justifies it.

### 6.6 Rhubarb Lip Sync

https://github.com/DanielSWolf/rhubarb-lip-sync — MIT implementation with dependency notices.

CLI produces mouth-cue data from recorded speech, including JSON, which can drive a custom mouth-shape table or suitable blendshapes. README distinguishes an English recognizer from a language-independent phonetic recognizer, with different expected precision.

**Fit:** real speech-driven mouth shapes rather than merely opening the mouth to audio volume. For Hindi or another language, explicitly evaluate the phonetic mode and listen/check alignment; do not claim English-mode accuracy transfers.

**Limit:** mouth cues are not full facial acting, emotional performance or guaranteed human lip-reading precision. A character still needs appropriate authored mouth shapes.

### 6.7 WhisperX

https://github.com/m-bain/whisperX — BSD-2-Clause for the inspected current source; external models/dependencies and optional diarization keep separate terms/access requirements.

Provides ASR, word alignment and optional speaker diarization. Useful for timing dialogue/captions/actions against a real recording and tracking which character speaks.

**Limit:** alignment-language/model coverage matters; README notes words containing unsupported dictionary characters may lack timestamps. Speaker diarization is not infallible identity recognition and does not prove who a voice belongs to. Do not silently fabricate missing timestamps or auto-assign speaker identity.

**Recommendation:** optional timing adapter producing the root measured-word contract, with language-specific tests and explicit human correction.

## 7. Agent-skill collections worth using selectively

### iart-ai/motion-skills and its actual packs

- Index: https://github.com/iart-ai/motion-skills
- Canvas/score pack: https://github.com/iart-ai/javascript-animation-skills
- WebGL pack: https://github.com/iart-ai/webgl-animation-skills

MIT repository licenses were checked. The top-level motion-skills tree is an index linking separate packs, **not a repository containing all advertised skill implementations**. The two actual packs were separately inspected at pinned commits.

The JavaScript pack includes Canvas films and an offline Web Audio soundtrack approach. Its soundtrack skill uses a film-authored score and synchronization checks; generated music/effects are not narration. The WebGL pack covers Three animation, shaders and particles and is useful for targeted implementation guidance, not a complete story pipeline.

**Recommendation:** use selected particle/shader/sound timing references. Adapt explicit frame time and our actual-narration requirement before execution. Do not blindly install every linked pack.

### Hmzbo/animation-skills

https://github.com/Hmzbo/animation-skills — MIT scaffolding and skill-specific terms.

Contains separate Manim, Motion Canvas, Three, wgpu, Remotion and GSAP-oriented skills/scripts. A useful finding: README/discovery material still mentions future “stubs,” but the pinned inspected Motion Canvas, Three, wgpu, Remotion and GSAP skill files contain substantial workflows rather than a `status: stub` frontmatter marker. **Live source is more informative than old directory summaries.** This is not a claim that every renderer or recipe was tested.

**Caveat:** an MIT wrapper does not relicense Remotion or GSAP. Frame-driven and paused-timeline skills can be useful; standalone wall-clock/scroll interactions do not automatically become deterministic offline video.

### kaomei/stickman-video-director

https://github.com/kaomei/stickman-video-director — MIT repository source; service/model/assets retain separate terms.

Useful for simpler stick-figure story production and script/style/caption/audio planning. The current README distinguishes **model-engine** and **code-engine** routes. Do not assume every route is pure procedural drawing or has no generated assets/API cost.

**Recommendation:** alternative visual style for appropriate scripts, not the dimensional default. Review the actual chosen route and narration requirements before adopting it.

### zhuyansen/awesome-claude-video-skills

https://github.com/zhuyansen/awesome-claude-video-skills

A useful discovery directory with many adjacent projects. It is not a renderer and its security labels are not an independent guarantee. That is how several niche candidates were discovered, not how they were accepted. No bulk install is recommended.

## 8. Full screened inventory: what belongs where?

| # | Repository | Type | Relevance to this project |
|---:|---|---|---|
| 1 | thuann-vn/claude-3d-animated-shorts | 3D story rig + workflow | Highest-priority skeletal cartoon experiment |
| 2 | kodlaciz/yumurta-stili | 2.5D style/engine | Measured look and voice-linked cues; not volumetric replacement |
| 3 | artemnovitckii/claude-animation-skills | Multi-style skills + templates | Different explanatory visual elements |
| 4 | JohnHeibel/ClaudeAnimationBase | Painted-animation starter | Alternative medium/acting guidance |
| 5 | JohnHeibel/PDoomVideo | Finished-film source | Reference only; no blanket license detected |
| 6 | buildwithhanif/claude-animation-skill | Drawn-character rigs/tools | Reusable painted rigs and effects |
| 7 | lemomo-ai/lemo-opuscar | Style library + production tools | Broad ideas; mixed/noncommercial docs licensing |
| 8 | qualixar/brief2mp4 | Multi-backend film orchestrator | Production state and voice-retiming ideas; override buzz default |
| 9 | yoruuuchan/create-blender-story-video | Blender production/recovery skill | Resume/state/media identity |
| 10 | scenario-labs/skills | Generation + DCC skill families | Selected rigging/acting/previs helpers |
| 11 | ahujasid/mcp-for-blender | Application-control bridge | Optional installed Blender authoring |
| 12 | remotion-dev/remotion | React composition/render engine | Optional compositor; custom license |
| 13 | remotion-dev/skills | Official agent instructions | Reference, not automatic permission to vendor |
| 14 | heygen-com/hyperframes | HTML composition/render/editor stack | Best optional HTML-native experiment |
| 15 | motion-canvas/motion-canvas | Vector animation/editor | Specialist explanatory inserts |
| 16 | midrender/revideo | TypeScript render engine | Secondary headless composition option |
| 17 | ManimCommunity/manim | Technical/math animation | Precision explanatory inserts |
| 18 | theatre-js/theatre | Visual/programmatic keyframes | Editor ideas; public maintenance risk |
| 19 | pixiv/three-vrm | Humanoid-avatar library | Licensed distinct avatar identities |
| 20 | pmndrs/react-three-fiber | React Three renderer | Only with justified React adoption |
| 21 | DanielSWolf/rhubarb-lip-sync | Mouth-cue analysis | Speech-driven mouth animation |
| 22 | m-bain/whisperX | ASR/alignment/diarization | Correctable real-voice timing |
| 23 | kaomei/stickman-video-director | Story-video skill collection | Alternate 2D style; inspect code vs model route |
| 24 | iart-ai/motion-skills | Pack index | Discovery, not all implementations |
| 25 | Hmzbo/animation-skills | Multi-engine skills/scripts | Targeted authoring patterns; upstream licenses matter |
| 26 | zhuyansen/awesome-claude-video-skills | Discovery directory | Candidate finding only |
| 27 | iart-ai/javascript-animation-skills | Canvas + soundtrack skills | Code-made 2D/score specialization |
| 28 | iart-ai/webgl-animation-skills | Three/shader/particle skills | Targeted effect implementation |
| 29 | ManimCommunity/manim-voiceover | Narration/timing plugin | Audio-linked technical inserts |
| 30 | blender/blender | Full 3D application | Heavyweight custom-character backend |

## 9. Recommended integration architecture

```text
Script with characters, actions and visual elements
                       |
        capability / rights / complexity breakdown
                       |
        REAL recorded or authorized TTS narration
              + corrected measured word times
                       |
      one shot manifest, cast bible and audio timeline
                       |
        +--------------+---------------+----------------+
        |              |               |                |
   Current Three   Skeletal/VRM     Diagram/map      Optional Blender
   procedural rig  actor adapter   /Manim inserts   complex shots
        |              |               |                |
        +--------------+---------------+----------------+
                       |
       shared captions / dialogue / music / SFX assembly
                       |
      source-bound render/recovery + full video/audio QA
                       |
              human-reviewed delivery
```

The optional HyperFrames/Remotion layer is a composition/editor choice, not another character brain. Start with one optional experiment, not three simultaneously.

### Proposed next steps, in order

**A. Respect the preview choice for this request.** Silent feedback and audio previews are both valid; ask if unspecified. For requested narration, use real narration or authorized TTS and measured timing, not silence or non-speech stand-ins. The silent demo and existing CLI defaults remain code facts; this research did not change them.

**B. Add a script capability manifest.** For every character/visual element, record `reuse`, `procedural-build`, `licensed-model`, `custom-rig`, `external-render` or `unsupported`. Identify face/hand contacts, quadrupeds, crowds, clothing and physics separately. This prevents promising that any script is trivial.

**C. Prototype one richer actor.** Build two visually different original characters with the thuann-style skeletal approach; one real spoken exchange, one walking/action shot, one occluded closeup. Adapt to root Three, `update(t)`, marks and real mouth cues. No wholesale renderer replacement.

**D. Add explanatory shot modules.** An exploded machine view, map route and animated diagram provide more story coverage than another generic orbit. Use original/licensed implementation adapted from the multi-style research, with clear per-file notices.

**E. Make long renders resumable.** Per-shot/frame manifests, input hashes, atomic chunk completion and explicit retries. Refuse to reuse frames from changed source/assets/voice/settings. Borrow the recovery design, not an incompatible Blender state file.

**F. Evaluate the heavier backend only when needed.** Blender for deforming creatures/complex acting; VRM for suitable licensed humanoids; Manim for precise technical inserts. Compose through one audio timeline so each backend cannot independently crop or retime speech.

### Acceptance experiment before adopting a candidate

Use the same 15–20 second script with two characters and one explanatory insert. Require:

- Distinct consistent identities and readable expressions.
- Actual narration in every user-facing preview, corrected word/caption/mouth sync and no truncated speech.
- One physical interaction with visible grounded contacts and no unreviewed penetration.
- A foreground occlusion and a camera move that demonstrate genuine spatial continuity.
- Identical actor state on out-of-order seeks; frame/sample/time contracts documented.
- Correct encoder failure handling and source identity on resume.
- Full decode, audio presence/loudness, caption/readability and human watching/listening.
- Render time/resource measurements on our machine, rather than repeating upstream benchmark claims.
- Code/asset/model/voice license records with notices and any restrictions.

Only then choose which parts to adopt. A benchmark can render internal diagnostic stills, but it must not present a silent clip or buzzing placeholder as the requested narrated preview.

## 10. Bottom line

There are real, relevant alternatives. The closest new source for **3D character stories** is thuann-vn's skeletal cartoon workflow; the strongest next source for **different explanatory visuals** is Artem's multi-style kit; **HyperFrames** is the most natural optional HTML-native composition experiment; **Blender + selected expert/recovery skills** is the route for complex custom acting.

The best improvement is a small set of well-tested adapters with one real-audio timeline—not accumulating many repositories and hoping their demos combine automatically. This research adds documentation/evidence only; it does not claim those integrations, installs or new render validations have already happened.
