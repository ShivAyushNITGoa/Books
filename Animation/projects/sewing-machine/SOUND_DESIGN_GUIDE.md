# Sound Design Guide — "How a sewing machine works" (AnimationJsx · 9:16 Short)

Pipeline (from `Animation/`):

```bash
node projects/sewing-machine/tools/sfx-cues.mjs        # picture-locked cue sheet -> audio/sfx-cues.json
.venv/bin/python projects/sewing-machine/tools/add_sfx.py   # -> delivery/mix.flac, audio/sfx.flac, audio/music.flac, audio/sfx.json
```

Everything is authored on the **narration clock**. The player and `tools/finish.py` speed the whole mix up
with `atempo=1.10` (pitch preserved) — the user's "VO at 1.1×".

## 1. Four layers

| Layer | What | Rule |
|---|---|---|
| 1 · Voiceover | voice-28, six takes, centre mono (`delivery/voiceover.flac`) | Always on top. Drives the ducking envelope and every cue time. |
| 2 · Music bed | Procedural 108 BPM (≈119 BPM delivered): marimba, pizzicato, walking bass, soft kick, offbeat hats, Rhodes | Ducked ≈ −8 dB under speech (25 ms attack / 350 ms release), −12 dB re speech in gaps. A single-chord **tension pedal** under the hero hook catch. **Hard-cut** on the gags: freeze frame ("threads lock together"), GOTCHA!, YANK! |
| 3 · SFX + beds | Picture-locked foley from the same functions the picture uses | Each effect ≥ 16 dB under any voice it overlaps (checked per event, manifest `audio/sfx.json`). Panned from the part's on-screen position (±0.7). Non-bass foley high-passed at 250 Hz. |
| 4 · Master | tanh bus glue (VO 1.15×, beds 0.72×) → EBU R128 loudnorm | −16 LUFS integrated, ≤ −1.5 dBTP, 48 kHz stereo. |

## 2. The machine *is* the rhythm

The stitch clock `S(t)` (`story/stitch.js`) moves every part on screen; the sound reads the same clock:

| Mechanical moment | Phase of `S` | Sound |
|---|---|---|
| Needle pierces the cloth | `PH.pierce` = .205 | **needleTap** — bright steel tick + small body knock (shorter/brighter at full speed). One per pierce, for the whole film. |
| Rotary hook point takes the loop | `PH.catch` = .6 | **hookSwish** — band-passed sweep (2.2× longer in slow motion) |
| Take-up lever snaps the stitch tight | .9 | **takeupSnap** — string snap + click |
| Feed dogs bite and carry | `PH.feed0` = .82 | **feedClick** |
| Motor speed | `rate(t)` stitches/s | **motor whirr bed**: pitch 70 → 310 Hz and level follow the real stitch rate, panned with the motor |
| Full-speed sewing | `rate > 2.4` | **rattle bed**: two knocks per stitch — "a sewing machine rattling away" |

## 3. Story cues (on their words)

| Chapter | Cues |
|---|---|
| Hook | title pop · "NO KNOTS!" stamp thud on *knot* · slow-down as we close in on the needle · **freeze hit + music cut** on *threads lock together* · x-ray shimmer as the fabric turns transparent · casing **explode** whoosh with four screw pops on *open up* · power zap along the shaft · glow chime on the upper/lower link · soft reassemble |
| Upper thread | spool roll · thread **zips** through the guides and down to the needle eye · tension-disc squeeze · take-up snap · bobbin plip + "AND I'M BLUE" bubble pop |
| Power | pedal click on *Now* · **motor start** wind-up · three baton taps for the conductor gag ("A-ONE, A-TWO!") |
| Hero hook catch | riser into *clever part* · **GOTCHA!** metallic catch (music cut) · carry whoosh around the bobbin case · boing as the loop slips off · **YANK!** reversed zip + stamp · lock click · success ding on *one stitch* |
| Feed dogs | "WOOF!" · tiny footsteps (alternating tocks) while the dogs walk the fabric · presser-foot press-down · four step dings on *needle down, loop caught, threads tightened, fabric moved* |
| Payoff | speed riser (taps accelerating) · "STRONG SEAM ✓" stamp · casing clunks · x-ray shimmer for the dance · power-down as the needle parks up · logo whoosh + **AnimationJsx chime** with a big C-major sting |

Labels draw on with a soft tick; speech bubbles pop (shouts pop + boing).

## 4. Checks (tests/production.test.mjs)

* a needle tap for every pierce of the picture clock;
* required cues exist (motor start, needle tap, hook swish, take-up snap, feed click, thread zip, disc squeeze, GOTCHA, YANK, WOOF, stamps, freeze hit, brand chime);
* minimum SFX margin under the voice ≥ 16 dB; music −18…−23 dB under speech;
* music hard-cut over GOTCHA!; master −16 ± 0.5 LUFS, ≤ −1.5 dBTP, stereo;
* the cue sheet was regenerated from the current beats.
