# Nancy Island — expanded story staging and camera direction R03

Request: add more scenes from the supplied story, improve camera direction, push and reopen the live preview.

## More of the story is performed

`story-scenes.js` adds 15 named physical staging groups covering 13 story actions:

1. Shipwright with moving mallet at the fitting-out slipway.
2. Porter carrying a provision crate across a gangway; Nancy holds at the landing during loading instead of sailing away from the prop.
3. Trading-post store and fur/provision exchange context.
4. Wood-gathering search party that walks into the clearing near the hidden anchorage.
5. Worsley on deck, held in a deliberate decision portrait.
6. Surviving crew retreating through the forest to the boats.
7. A separate illustrative Fort Mackinac landing, moored boats and arrival through a real river-facing gate opening.
8. Tigress boarding ladder, lantern, approaching boats and surrender gesture.
9. A separate Scorpion boarding and surrender beat.
10. Snider probing from a boat in open water beside the island, not embedded inside the sand.
11. A worker brushing exposed frames during archaeological investigation.
12. Period visitors gathered for the 1928 museum opening.
13. A conservator working beside the protected recovered timbers.

These actions fill existing narration time. The exact 71 spoken paragraphs, narration bytes, 6,982-frame timeline and existing 28 SFX cues remain unchanged. `story-coverage.json` maps all paragraphs to the revised visual coverage. Additional performers are illustrative, not claims about exact participant numbers, documented poses or equipment.

## Better camera coverage

- The single global route now supports fractional-paragraph keys for task holds inside a sentence, without resetting at every paragraph.
- Deck/loading views frame people and cargo rather than aiming through the sail plane.
- The fleet is established once; the camera then follows the search party and concealed anchorage instead of repeatedly rushing back to offshore ships.
- Worsley's decision receives a stable human-scale hold.
- Forest retreat, rowing and fort arrival are distinct actions with their own motivated views.
- The two captures have separate approaching/boarding views, with more travel time between them.
- Discovery focuses on the probing boat; excavation focuses on brushed timbers; recovery widens early enough for the supported lift.
- The museum grove was permanently relocated behind the shelter so trees no longer grow through the visitor/conservation workspace. Trees are not hidden in response to camera position.
- Recap glides around the actual surviving timbers before pulling back to the island; the full ship is not restored in the present-day display.

### Measured source-frame camera motion

| Measure | R02 | R03 |
|---|---:|---:|
| Largest aim-direction step, degrees/frame | 3.00685 | 1.31954 |
| Largest eye step, scene units/frame | 1.35458 | 1.08529 |
| Total eye travel, scene units | 1119.78338 | 978.75180 |
| Minimum eye-to-aim distance, scene units | 4.01240 | 5.45701 |

`camera-audit.mjs` checks every frame. These are geometric measurements, not human motion-comfort certification or proof of every sightline. Action-anchor projection tests supplement the native raster review; they are not full pixel occlusion certification.

## Historical and presentation limits

The Great Lakes locations and travel distances are compressed illustrative staging, not a surveyed map or a claim that Mackinac lies next to the Nottawasaga River. The narration preserves the supplied sequence and distances. Existing source qualifications about concealment duration, battle duration and fire/demolition ordering remain in `research.json`.

Snider's probing, shipwright/porter gestures, boarding, archaeology tools and visitor group are visual interpretations, not archival reconstructions. River-edge exposure and the later wider excavation are distinguished from raising the remains. The same lower hull is raised, carried onto island supports and preserved. No complete schooner remains intact underneath the modern island.

Lower-middle white outlined captions remain the only on-picture text. No title plates, scene labels, maps with names, counters or branded overlays were reintroduced. Voice-10 remains pitch-preserving original ×1.10 once, player ×1. Caption/paragraph timing is editorial, not recognized words.

## Validation and delivery

- Ten project tests, including all-frame camera limits, ten framed action anchors, time-driven scene visibility, deterministic actor poses, script/audio locks and SFX scheduling.
- All-frame camera audit (6,982 poses).
- 71 native image/inspection samples and 18 pixel-deterministic seeks.
- Full narration browser playback and all 71 paragraph seeks; the completed report records the exact result.
- Repository toolkit check: 110 JavaScript tests, 54 Python tests and source/asset/research verification.
- R02 source/report rollback retained locally in `review/revision-02/`.
- No MP4 export requested or started. No measured word alignment, human listening acceptance or production approval claimed.

Generated/private audio, captures, caches and renders stay local under existing ignore rules. Source, production metadata and documentation are the push scope. Frozen `Animation/` is unchanged.

## Completed technical review

All checks listed above passed for the current source binding `fbb67cdeaed16d92ff8bbbb5667bd95cadd1ec5bea3b3f28f4783b4ef98adca5`. The full browser playthrough reached paragraph 71/frame 6981, with all 28 SFX cues uniquely scheduled, no active sources at end and no browser errors. Source/media bytes were verified unchanged before the reports were bound. Review data and private media stay local; published production status records report hashes and camera metrics.
