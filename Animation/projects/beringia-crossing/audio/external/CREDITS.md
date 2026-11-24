# External sound effects — attribution and changes

## Oculus Audio Pack 01

**“Oculus Audio Pack 01” by Oculus VR, LLC**, licensed under
**Creative Commons Attribution 4.0 International (CC BY 4.0)**.

- Original pack: https://developers.meta.com/vr/downloads/package/oculus-audio-pack-1/
- Licensed repository: https://github.com/facebookincubator/Meta-open-sound/tree/main/corpora/oculus-audio-pack
- License: https://creativecommons.org/licenses/by/4.0/
- Full supplied license: `OCULUS-LICENSE.txt`.
- Used: water lapping, rowboat oar rowing, waterfall, light wind/trees/birds.
- Local files: `water-lapping.ogg`, `rowing.ogg`, `waterfall.ogg`, `wind.ogg`.

The repository renamed files to UCS convention and transcoded OGG previews from
original WAVs. This film decodes to mono 48 kHz, crops, loops with crossfades,
fades, changes levels, low-pass filters selected wind to derive low-frequency
outdoor atmosphere, and ducks effects beneath narration. The wind recording is
not claimed to be an Aral Sea field recording. Rowing is harbour-tender texture,
not the engine sound of a large fishing vessel. No endorsement is implied.

## Wyzowl SFX Kit

**Wyzowl SFX Kit**, https://github.com/wyzowl/sfx-kit,
**CC0 1.0 Universal**, https://creativecommons.org/publicdomain/zero/1.0/ .
Full supplied license: `WYZOWL-LICENSE.txt`.

Used external files: wood slide/touch, fabric slide, mechanical ratchet and
slider, splash, digital scan/radio, soft whoosh, page turn (downloaded spare,
not currently scheduled). Effects are cropped, faded, gain-adjusted, mixed and
narration-ducked. Digital scans and whooshes are editorial illustration, not
literal sound in a vacuum.

## Reproducibility

`sources.json` records the exact repository tree revision, Git blob SHA,
source URL, local filename, SHA256, byte count and license for every acquired
file. `delivery/sfx-cues.json` identifies every scheduled source and its use.
All files are external licensed audio, not generated speech or music.
