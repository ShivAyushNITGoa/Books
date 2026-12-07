# Blood Falls — The Glacier That Bleeds (R03)

R03 = the original R01 film (3D connected world + continuous welded camera)
with the voiceover RE-RECORDED by freshly generated voice-24 over the same
script. R02 (a photo-documentary built from the pulled
MCM_2018BloodFallsEvent repository visuals) lives in git history at 2694440.

## Rev 3 record (voice-24 re-record)

- Duration 96.8146 s · 2324 frames @24fps · 83 shots · 28 phrases · 257 words ·
  104 captions; takes at 0 / 22.35 (approx) / ... / 69.50 (see narration.json).
- Timing-induced defect found & fixed: with the new take lengths the
  lake>micro egress landed inside the sub>lake corridor's arrival shot, two
  aim writers fought in shot 058-lake (0.566 rad whip). Fix: when a shot
  ENDS an active corridor, the egress key keeps the corridor's landing look
  and the next corridor turns at bounded rate after egress.
- Suite GREEN: whip within-shot 0.0049 / transfer 0.2957 (gates .025/.50),
  welded gap 0.0040, boundary jump 0.766, deterministic seeks, pulse
  continuity exact, playback synced, mobile-390, native-2K still; 249 detail
  stills; 2324 frames captured; atlases rebuilt (10 all-frame + 9 shot
  sheets under output/blood-falls/review01/).

---

# R01 record (unchanged film beneath the new VO)

Explainer film about Antarctica's Blood Falls: a red stain pouring from the
snout of Taylor Glacier into Lake Bonney — pressurized, iron-rich
subglacial brine that rusts the instant it meets air. Same architecture as
jet-thrust (one persistent connected world, one continuous welded camera
journey, word-triggered beats), rebuilt for an Antarctic set.

## World (single scene graph, `world/scenes.js`)

- Valley floor + frozen **Lake Bonney** slab (z −74…−30, widened under the camp).
- **Taylor Glacier terminus**: blue face plane at z≈−76, layered bands,
  crevasses and seracs (glacier box z −104…−76, NOT batched so its label survives).
- **Blood Falls stain** centered x=−16, vent lip y≈13.4: vent mouth,
  layered streak planes down the face, terraced stain fan at the base,
  spill fan hugging the snout across the lake ice (z −70…−61).
  Pulse cycle `sin(t*.16)**2.2` + surge `sin(t*.42+1.1)` (pure absolute time).
- **Field camp** on the lake ice: two tents, weather mast (spinning cups),
  instrument tripod, sled, crates, flag line pointing at the falls.
- **Subglacial cutaway diorama** at (62,11.5,−63): reservoir slab, ice
  layers, channel rods, pressure arrows, sulfur box, labels.
- **Microbial brine dome** at (44,0,−28) in open ground: translucent dome,
  emissive brine channel, 7 orbiting microbes, sulfur motes; label faces
  south (one-sided, culled from behind).
- Cast: mara (tablet), kai (point), walker (closed-loop circuit) — all
  `SKINS[]`/supported headgear, standing on the ice (y=0).
- Skuas bank over the falls; deterministic snow field.

## Camera (`direction.js`)

One continuous journey; transfers cruise through real space with corridor
stations, clearance bends (AABB seg vs box), cruise-speed arc-length
waypoint timing, proportional final-leg slots, bounded-rate turn passes
(~0.42 rad/s) that skip corridor keys, dense-chain subdivision +
relaxation + view-ray clamp (aims pulled 6% short, never under 45%).

Rev-1 hard-won invariants (do not regress):
- Transfers span the WHOLE arrival run: corridor keys own the transit
  shots; the journey lands on the run's LAST shot with aim = dest.
- `arrivalAt` floor is `tr.T` (never the arrival shot's start — a long
  arrival run must not stretch the corridor).
- Corridor waypoint aims are always `dest`; stations sit ≥13u from dest.
- Turn passes never rewrite tagged corridor keys; corridor tangent cap 3 u/s.
- The egress key's look equals the corridor's first look (no snap).
- Last-run transfers may use the film tail as their window.
- `finalRayGuard`: clamped aims stay ≥6u from the eye; ray clamp skips
  authored keys.

## Audio pipeline (`tools/`)

`prepare-audio.py` (native voice-23 takes, loudnorm FLAC + MP3,
silence-aware clause cues) → auto-runs `align-narration.py`
(PocketSphinx 100 Hz forced alignment; respellings: saltiest→salty+east,
nanospheres→nano+spheres; parts at [0,6,12,20,28]) → auto-runs
`storyboard.py` (word-trigger beats, guard runs ≥0.55s, splits ≤1.30s
[1.55 in sub/micro/falls], 3 cues, chapter dissolves at phrases 3/12/20).

## Rev 1 record (original)

- Duration 102.6661 s · 2464 frames @24fps · 88 shots · 28 phrases ·
  257 words · 97 captions · 62 anchors · 11 scene runs / 7 families.
- Takes: 01-antarctica 0s / 02-falls 20.8161 / 03-reservoir 41.2491 /
  04-red 72.8276 (22s inter-take gaps, 0.5s tail).
- Suite GREEN (`tests/film.mjs`): pose whip within-shot 0.0151 /
  transfer 0.4123; welded gap 0.0035; boundary jump 0.705; deterministic
  seeks; pulse continuity exact; playback synced; mobile-390 OK; 2K still OK.
- `tests/frames.mjs`: 0 NaN geometry; blink/pose/knee pass; crew grounded;
  264 detail stills; 2464 frames captured; atlases rebuilt
  (10 all-frame sheets + 5 shot sheets in `output/blood-falls/review01/`).
- Science cues: SEALED FOR ~2 MILLION YEARS (9.53s), RESERVOIR: 400 M DEEP,
  3 KM UPSTREAM (44.09s), IRON + OXYGEN = RUST (86.69s).

## Policy

`render-policy.json` rev 1: preview-only. The 2K render
(`tools/render.mjs`) stays blocked until the user explicitly authorizes
it for THIS film (per-film authorization, same pattern as jet-thrust).
Preview widths 360/540/720/1440; live preview on its own port.

---

# VO08 variant — rev-08 visuals cut (`?vo=08`)

The user supplied the original "revision 08" master (`blood-falls-revision-08-2k.mp4`,
2:11.76, chapters 00/THE BLEEDING → 02/THE WATER BELOW → 04/THE HIDDEN WORLD).
Its pixels cannot be edited, so the same visuals were RE-DESIGNED on the house
world and driven by the replaced VO:

- `source/blood-falls-revision-08-2k.mp4` — the pulled master (untouched).
- `delivery/blood-falls-revision-08-2k-voice24.mp4` — its mp4 with ONLY the
  audio replaced (video stream-copied): `VO08-REPLACEMENT.md` has the beat table.
- **Live variant** `index.html?vo=08` — the new visuals: recovered script
  (`script-vo08.txt`), 9 voice-24 takes placed at the original beats,
  `tools/prepare-audio-vo08.py` (per-take PocketSphinx alignment →
  `narration-vo08.json`, 31 phrases / 315 words / 127 captions) →
  `tools/storyboard-vo08.py` (103 shots, 13 runs, dissolves at chapters 01/04)
  → `direction.js` re-paced (whip 0.0072 / 0.2228) → `ui/picture.js` draws the
  rev-08 chapter chrome: "NN / NAME" HUD, statement titles (THE BLEEDING. /
  THE DISCOVERY. / THE SALT. / THE RUST. / THE HIDDEN WORLD.), cutaway footer.
- QA: `tests/vo08.mjs` GREEN (anchors exact, whip gates, chrome draws verified
  pixel-wise, deterministic, playback synced, 5 review stills vo08-*.png).
  Default R03 suite re-run GREEN. Policy pictureRevision 4.
- Toggle: "↗ Rev-08 visuals cut (VO08)" button on the film page swaps variants.
