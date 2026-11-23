# The Ocean That Suddenly Started Disappearing

Separate Aral Sea film: **complete 5:10.792 interactive preview build**, **revision 7: 151 shots**,
**23 scene setups**, the revised voice-04 narration and 70 licensed external SFX cues.
**No full video render/export has started.** The updated live preview is the review gate.

**Current revision:** every scene has its own designed camera movement/direction (no shared
pattern across the film), and the map is shown without any camera rotation; no shot exceeds
**2.33 seconds**; animated shader sea; rich detail.
See [REVISION_2.md](REVISION_2.md), [REVISION_4.md](REVISION_4.md),
[REVISION_5.md](REVISION_5.md), [REVISION_6.md](REVISION_6.md),
[REVISION_7.md](REVISION_7.md) and the detailed
[source guide](SOURCE_GUIDE.md). Carrington's frozen runtime and delivery remain untouched.

## Preview

```sh
node Animation/projects/aral-sea/tools/serve.mjs
```

Serves on `0.0.0.0:3455`, accepts the Arena proxy hostname, uses same-origin local
assets, and opens `/projects/aral-sea/index.html`. Play/pause, timeline, scene jump,
acoustic current-word acoustic current-word captions, external-SFX/narration-only switch and fullscreen are available.
Narration plays at browser rate **1.0** because the approved 1.2× tempo is already
baked into its original-take assembly. Default raster is native **1280×720** for
interactive use; `?width=2560` draws a true **2560×1440** framebuffer and overlay.
Performance depends on the user's GPU. Software-GL preflight is slower than real
GPU playback; no claim of universal real-time 2K performance is made.

## Visual build

- 151 frame-quantized shots, 176 camera corridors, max 56 frames (2.33 s) per shot, adjacent setup changes; each scene has its own designed movement (truck, arc, dolly-in/out, crane-rise/descend, follow, interior drift) with smooth eased motion, clean cuts, no repeating orbit/pendulum.
- Nine additional modeled inserts: wreck ribs, factory, river, cotton harvest, dry delta, laboratory, resident home, fishing/net and spillway machinery.
- Five brief identically registered basin comparisons at **1960, 1975, 1989, 2000, 2014**, intercut with moving basin-detail and regional views.
- Real 572-point Natural Earth late-1950s shoreline, 13 river features, contemporary boundary context, geographic labels and a 3072×2048 regional atlas. Dated retreat states remain illustrative reconstructions.
- Detailed joined-hull fishing boats, cabins, rails, rigging, nets, propeller/rudder,
  rust details, port crane, moorings, crates, shed and supported dimensional cast.
- Connected canals, branches and cotton rows; lifting sluice, handwheels, operator
  platform/stairs, rounded pipe routing and flowing-water particles.
- Salt crust, exposed-bed settlement, walking residents, airborne dust and haze.
- Detailed satellite/solar panels over an 8K Natural Earth cartographic globe.
- Northern dam with embankment, instanced riprap, retaining water, three sloped
  spillways, service road and operator; partial fishing recovery, not total refill.
- Opening/closing isolate the stranded ship in the desert, without harbour buildings
  or swimming fish appearing on dry ground.

`DIRECTION.md` records story, camera, art, sound, accuracy and acceptance decisions.
`production.json` records the project contract and blocked full-export status.
The historic reference now comes from the actual Natural Earth late-1950s
shoreline. Intermediate dated water states are **illustrative reconstructions**,
not exact dated survey data or satellite photos. 1960 predates Landsat. No exact area
percentages are derived from these polygons. 2014 eastern drying does not imply
the whole sea disappeared permanently; the picture explicitly notes later wet-year
returns and partial North Aral recovery. Sites and dam are compressed educational
reconstructions, not exact engineering replicas or a geographically to-scale tour.
The historical and recovered fishing-port scenes reuse the illustrative harbour
set; this does not imply every southern port was restored.

## Sound and revised narration

- `script-tagged.txt`: supplied title, full transcript and delivery directions.
- `script.txt`: identical spoken words without tags; title is not narrated.
- `audio/directed-original-01.mp3` … `07.mp3`: new selected original voice-04 takes.
- `audio/takes.json`: source wording and actual punctuation-guided synthesis text.
- `audio/direction.json`: paragraph directions and explicit editorial pauses.
- `delivery/aral-sea-directed-voice04-1.2x.mp3`: approved-tempo narration-only copy.
- `delivery/voiceover.flac`: unchanged lossless narration master for the film.
- `delivery/narration-with-external-sfx.mp3`: preview's mixed soundtrack.
- `delivery/external-sfx-stem.mp3`: effects only, without narration or music.
- `delivery/sfx-cues.json`: all 70 scheduled external cues, gain and processing.
- `audio/external/CREDITS.md`, licenses, `sources.json`: required attribution and
  exact source tree revisions, Git blob SHA, local SHA256 and byte counts.
- `narration.json`, `delivery/captions.srt`, `audio/amplitude.json`: final timing.

External material: Oculus Audio Pack 01 by Oculus VR, LLC (**CC BY 4.0**), acquired
from Meta-open-sound; Wyzowl SFX Kit (**CC0**). Includes real lapping/rowing/flow,
filtered wind, mechanical gate/ratchet, wood/fabric handling and quiet editorial
scan/whoosh cues. Sources are not claimed to be Aral Sea field recordings.
Loop crossfades, crops, filtering, fades, gain and actual-speech-RMS ducking keep
SFX subordinate to the words. No additional narration tempo change in the mix.
Mixed audio fully decodes to **14,918,000 samples** at 48 kHz, measures **−16.5 LUFS**
and **−0.9 dBTP**. Credits remain linked in the preview footer.

Emotion tags are **not supported natively** by this speech interface. They are
saved as direction, never spoken. Delivery is approximated with punctuation and
ten edited pauses, including 1.6 seconds before “Until one day…”. Original takes
are assembled first and processed with one pitch-preserving `atempo=1.2` pass.
No per-emotion pitch/speed filter was applied. Captions now use PocketSphinx
forced alignment to the exact final narration transcript; the currently spoken word is
highlighted in gold, and no word remains highlighted during pauses. Compound and
number display tokens span their spoken expansions. Earlier untagged original takes
are preserved but not selected. Technical QA is not a claim of full-length human
listening, exact emotional performance, or frame-perfect human word timing.

## Rebuild / validation

Node >=20, `cd Animation && npm ci`; Python 3, NumPy for SFX mixing, and FFmpeg
(or the repository's installed ffmpeg-static). Audio sources and textures are
local and licensed; no external web request is needed by the live film.

```sh
python3 Animation/projects/aral-sea/tools/assemble_directed_audio.py
python3 Animation/projects/aral-sea/tools/mix_external_sfx.py
node --test Animation/tests/aral-*.test.mjs
cd Animation && npm test
```

`tools/retime_audio.py` delegates to the current tagged-pause assembly so an old
entry point cannot bypass pause edits. Never retime the delivered master again.
Browser preflight (with Playwright's browser or `CHROMIUM_PATH` configured):

```sh
node Animation/projects/aral-sea/tools/browser-check.mjs
```

This runs a private ephemeral QA server, not the user-facing live preview. It
checks every shot start/midpoint/end plus regular samples (543 states in revision 7), ten pixel-identical return seeks, 36 short temporal frames,
audio-driven playback, both soundtrack sources, acoustic word-highlight caption checks, caption control, all map dates,
nonfinite transforms, sampled camera containment, and a real native 2K frame.
See `delivery/revision-2/preview-qa.json` for current results, scope and limits;
root-level `delivery/preview-qa.json` is preserved historical revision-1 evidence.
Full native capture files/logs remain in ignored `Animation/output/aral-sea/`;
small review sheets and the browser report are retained in delivery.

Runtime inputs are snapshotted with the reusable SHA256 kit:

```sh
node Animation/tools/production/provenance.mjs verify \
 Animation/projects/aral-sea/preview-inputs-v2.json \
 Animation/projects/aral-sea/delivery/revision-2/preview-source.json
```

The snapshot was recorded after the successful browser pass, not claimed as a
start/end in-run guard. Any later runtime edit requires a new named snapshot
and corresponding checks. No full-video exporter has been run. Review the live
preview and follow the user's next direction before starting an expensive export.


## Current source / geography build

[Source guide](SOURCE_GUIDE.md) maps every camera, map, scene, mechanism and QA
file. `delivery/revision-2/shot-plan.json` lists all 151 shots and exact frame
boundaries. `tools/build_geography.py` reproducibly builds the small local dataset
and atlas from pinned public-domain Git blobs. Raw global inputs stay ignored.
Install `tools/requirements-geography.txt` before rebuilding; the live preview
needs no Python, Shapely, GitHub API or external map service.
