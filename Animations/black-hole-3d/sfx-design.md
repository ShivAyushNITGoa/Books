# Black-hole 2.5D story — SFX direction draft

## Intent and limits

An original procedural, non-diegetic sound-effects pass accompanies the full 9:41 narration and visual study. The effects are editorial cues, not an assertion that space, light rays or a black-hole horizon make audible sounds. The speech, existing score, story clock and visual timings are unchanged. Effects are subdued and ducked under speech; they are not intended to compete with the narration.

The 67 cues in `sfx-cues.json` are based on the existing **unverified caption and visual clock**, not manually verified speech alignment. They, the mix and the narration have **not been human-listened or approved**. Scientific and editorial review remains necessary. In particular, no SFX event overlaps the illustrative horizon-crossing cue at 164.73 s: there is no collision, explosion or impact for a non-surface. The existing score and voice continue through that moment.

## Narrative sound map

| Approximate section | Sound-design purpose | Illustration / limitation |
|---|---|---|
| 0:00–1:03 · Approach | Quiet spatial air, a small systems cue, restrained reveal swell, hypothetical engine effort, and tiny time/tides/insurance motifs. | These are compositional cues, not literal sounds traveling in vacuum. |
| 1:03–2:18 · Light and gas | Soft moving sweeps and glints connect source, curved paths and apparent arcs; a warmer moving texture supports the gas and hazard display. | The sounds do not represent a measured spectrum, actual lensed light or plasma audio. |
| 2:18–3:18 · Horizon | A low restrained approach cue, gentle contrast for “not a surface,” a causal tone and authored rocket/turn motifs. | The actual crossing is deliberately free of an SFX impact; the rocket is a symbolic effort in the schematic. |
| 3:18–4:31 · Observers | A friend/relay motif, uneven signal pings, a falling-frequency sweep, an image fade, and regular local clock ticks. | Authored sound patterns communicate the idea; they do not numerically calculate gravitational redshift, signal propagation or a measured clock rate. |
| 4:31–5:45 · Tides | Low tension and a stretched, downward-moving texture; distinct soft tones mark smaller and larger examples, with a light cue for the elevator metaphor. | No gore, impact, physical stress model or guarantee of safety is implied. |
| 5:45–6:45 · Unknown | A contracting sweep, restrained space and open-question glints accompany the classical limit and quantum-gravity discussion. | Abstract sonification only; not a sound or observation from the interior. |
| 6:45–7:38 · Future | Dreamlike glints and a soft transition distinguish the imagined montage from the conditional light-arrival explanation. | The montage is not a prediction; a later event may or may not send light that arrives in time. |
| 7:38–8:44 · Information | Distinct state/data accents, a small falling-state sweep, sparse shimmering energy and a questioning signal motif. | The sound does not demonstrate a Hawking-pair mechanism, a spectrum, information recovery or the evaporation endpoint. |
| 8:44–9:41 · Recap | Earlier lens, local-clock, tidal and observational motifs return quietly; a soft exterior engine cue supports the choice to turn away. | Repeated sounds are editorial reminders; the ending is not an escape from inside. |

## Files and playback

- `sfx-cues.json`: editable event list with chapter, expected scene, start, duration, family, pan, gain and intent. Regenerate its initial version with `python3 build_sfx_plan.py` (doing so overwrites manual edits).
- `design_sfx.py <ffmpeg>`: deterministic waveform synthesis, gradual envelopes, stereo positioning, speech-RMS sidechain for SFX only, and audio mix creation. It reads the existing narration and score but does not overwrite them. No outside sound library or licensed sample is used.
- `exports/black-hole-sfx-stem.mp3`: stereo SFX-only stem with the same narration-driven ducking as the preview mixes.
- `exports/black-hole-voice-sfx.mp3`: narration plus SFX without music.
- `exports/black-hole-voice-score-sfx.mp3`: narration, existing score and SFX (the preview default).
- `sfx-report.json`: cue count, source/output SHA-256 digests, pre-encode peaks, SFX RMS and production limitations.
- `test_sfx.py <ffmpeg>`: decodes all audio, checks duration, hashes, cue activity, stereo difference, no clipping, a quiet SFX crossing window, and approximate correlation to narration and original score. This cannot assess listening quality, absolute sound balance, perceptual masking or word-level alignment.

The interactive preview has independent **Score** and **SFX** buttons. It selects among four precombined mixes on a single audio master clock, rather than trying to synchronize separate media elements. Toggle states are preserved when seeking or switching while playing. The existing narration-only and narration-plus-score sources remain available.

The latest decoded test found 67 active cues across nine chapters, a 581.428 s duration, sample peak 0.727, narration correlation 0.99997, and original-score-mix correlation 0.99993. An FFmpeg EBU R128 scan of the combined draft measured approximately −17.6 LUFS integrated and −2.9 dBFS true peak. These are technical indicators, not approval of the creative mix or a replacement for listening. No video was rendered.
