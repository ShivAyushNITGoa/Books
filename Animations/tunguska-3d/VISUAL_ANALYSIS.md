# Tunguska video: visual analysis and revision

## Scope

The previous low-resolution procedural preview used six broad shots of one forest, a meteor, and an abstract city. I examined the authored scene and representative actual browser-rendered frames against the supplied narration. This is a visual/story analysis, not a claim of comprehensive frame-by-frame or listening review. The new film remains a **stylized low-poly 3D reconstruction**, not archive footage, a scientific simulation, or photoreal imagery.

## Findings and changes

| Story requirement | Earlier limitation | Revision |
| --- | --- | --- |
| Shocked opening and missing crater | One repetitive landscape did not distinguish the explosion from the mystery. | Separate moving fireball/airburst hook and aftermath shots; the latter labels the missing giant crater. |
| 1908 witnesses | A generic distant forest did not establish a settlement or witness perspective. | Added a modeled period-inspired cottage group, a flash and a distinct camera move. It is illustrative, not a reconstruction of a documented particular village. |
| Blast and forest damage | Uniform, sparse conical trees and simple repeated motion reduced scale and did not explain the radial pattern. | Increased forest density with layered instanced conifer geometry; an expanding shock ring triggers outward treefall and foliage loss with a delay based on distance. Added volumetric fire fragments and dust. |
| Scientific investigation | No investigators or survey context. | Added two stylized 3D surveyors and an instrument, with closer investigation and aerial search shots. Their appearance is invented, not a depiction of specific historical individuals. |
| Bare trees at the centre | Standing, stripped trunks were visually easy to miss in the wide view. | A dedicated closer shot preserves upright central trunks amid outward-fallen trees. |
| Airburst explanation | The old view repeated the forest and did not show atmospheric entry or distinguish a mid-air burst from a ground impact. | Added a procedural globe, atmosphere, starfield and an entering rock, then a distinct elevated breakup and radial surface wave. No impact crater is drawn. The trajectories, scales and map shapes are illustrative, not physically scaled. |
| Magnitude and ending | No separate visual beat for estimated object size; city felt unrelated. | Added a labeled estimated-size insert and a separate city scene, explicitly marked hypothetical. |
| Presentation | 360×640, six long shots and duplicated 15 fps frames. No persistent VO file from the prior sandbox remained. | Increased to 540×960 and 18 distinct shot intervals. Re-created six narration clips using the previously selected voice and applied `atempo=1.15` before assembly. The export still uses 15 unique 3D samples per second encoded at 30 fps, not native 30 fps. |

`storyboard.json` gives all shot boundaries and intended visual beats. They are placed relative to the actual duration of each narration chunk but **not** based on manually corrected word-level alignment; title cards are editorial labels, not subtitles. In particular, pause lengths, exact word/shot synchronization, voice pronunciation, and audiovisual pacing still need human watch/listen review. The video has narration only, without music or sound effects.

## Fidelity and uncertainty

- The user-supplied narration says the object was probably an asteroid, gives an approximate 50–100 m size, and cites roughly 2,000 km² of fallen trees. These are presented as interpretation or estimates, not as a recovered object or exact measured simulation. The wider literature contains different size estimates.
- The city visual is a clearly identified hypothetical comparison; it does not depict a city actually hit during the Tunguska event.
- There are no image plates, imported models or generated photo backgrounds. All environmental, human and space objects are procedural geometry and shaders; title text is a 2D overlay.
- Dense foliage, rays, shadows and motion are stylized. There is no real physical blast solver, authentic map, factual location survey or verified historical likeness. The illustrations should not be mistaken for historical photographs.

## Checks

The project manifest validates at 30 fps and 3,121 frames. The actual Three.js browser runtime was sampled at 17 times spanning the story (2, 8, 23, 29, 34, 39, 45, 51, 57, 61, 66, 72, 78, 83, 89, 94 and 101 seconds). Each sampled inspection had no failures; the generic subject mark had occlusion warnings at 23 and 57 seconds. Representative frames were visually inspected, including the village, investigation, stripped trees, entry, blast and city. Capture bytes at five sampled times matched after seeking away and back. The completed MP4 contains 3,121 H.264 frames at 540×960 and an AAC audio stream; a full decode passed. These samples do not establish all-frame geometry correctness, complete listening or human creative acceptance. The full strict toolkit automation was not completed for the new narrated output; the lightweight export uses a separate renderer and does not invent measured narration words or approvals.
