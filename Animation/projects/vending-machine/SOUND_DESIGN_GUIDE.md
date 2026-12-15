# Deep Sound Design Guide — How We Build Synchronized Short-Form Audio & Where to Source Sounds

> **Project**: *The Man Who Forgot His Wallet and Helped Create Credit Cards* (AnimationJsx • 9:16 Vertical Short)  
> **Pipeline**: `vo/build_vo_timeline.py` → `audio/build_sound_design.mjs` → `render/master-audio.m4a` (`−16 LUFS`, Stereo AAC `192 kbps`, `44.1 kHz`)

---

## 1. End-to-End Sound Design Architecture

Great short-form animated sound design is **never** just "drop a song underneath a voiceover." Every laugh, reveal, and transition works because **four distinct audio layers** are locked to the exact millisecond of the narration and animation:

```text
[ Layer 1: Voiceover (Center Mono) ]   ──▶ 1.1x tempo-shifted, energy-island beat extraction (vo/timeline.json)
                                       ──▶ Drives smooth RMS envelope follower (auto-ducking control signal)
                                       ──▶ Drives exact trigger timestamps for every visual animation & SFX

[ Layer 2: Dynamic Music Bed (Stereo) ]──▶ Era-adaptive score (1950s NYC Swing Jazz → Noir Twist → Modern Fintech)
                                       ──▶ Ducked smoothly −6 to −9 dB under speech via envelope follower
                                       ──▶ Hard-muted on comedy freeze beats ("NOTHING!", "plot twist")

[ Layer 3: Scene-Synced SFX (Stereo) ] ──▶ 25+ custom comedic & foley cues triggered from timeline.json beats
                                       ──▶ Panned Left / Center / Right to match on-screen prop positions

[ Layer 4: Broadcast Mastering ]       ──▶ Soft-clip tanh bus glue → FFmpeg EBU R128 loudnorm (-16 LUFS, -1.5 dBTP)
```

---

## 2. Step-by-Step: How Our Sound Design Is Made

### Step A — Voiceover Speedup & Millisecond Beat Mapping (`vo/build_vo_timeline.py`)
1. **Tempo Pacing (`atempo=1.10`)**: Raw TTS narration (`voice-00`) is decoded with FFmpeg's pitch-preserving `atempo=1.10` filter into `44,100 Hz` 16-bit PCM. A `1.08x–1.12x` pace keeps retention high on Shorts/Reels without sounding robotic.
2. **RMS Speech-Island Detection**: A sliding `20 ms` window computes RMS amplitude (`thresh = 450`). Contiguous energy islands separated by `>= 140 ms` of silence automatically locate every single spoken sentence and comedic pause.
3. **Single Source of Truth (`vo/timeline.json` & `vo/words.json`)**:
   - Every comedic beat (e.g. `B.nothing.t0`, `B.wife_rescue.t0`, `B.plot_twist.t0`, `B.evo_phone.t0`) gets exact global timestamps in seconds.
   - Syllable-weighted token distribution generates `vo/words.json` for karaoke captions.
   - Because **both** `src/scenes.js` (visuals) and `audio/build_sound_design.mjs` (sound) read the **exact same `timeline.json`**, a stamp slam, record scratch, or tap beep hits the **exact video frame** every single time.

### Step B — Adaptive Multi-Genre Music Bed & Comedy Silence (`audio/build_sound_design.mjs`)
Instead of one monotonous loop, the background score evolves with the story at **122 BPM** (`beatSec = 0.4918s`):
- **Scenes 1–4 (1950s NYC Dinner & Diners' Club)**: Playful walking upright bass (`C6 → Dm7 → G7 → C`), brushed offbeat hi-hats (high-passed exponentially decaying noise), and warm Rhodes-style offbeat chord stabs panned alternating `L (−0.35)` and `R (+0.35)`.
- **Comedy Dead-Air Cuts (Crucial Secret!)**:
  - The music cuts **completely silent** right before `"NOTHING!"` (`B.nothing.t0 - 0.08s`) through `"Just lint and broken dreams."` — making the dramatic boom, cricket chirp, and tumbleweed wind land 10× funnier!
  - The music cuts again right on `"But here's the plot twist…"` (`B.plot_twist.t0 - 0.05s`) so the vinyl record scratch and red stamp hit in dramatic silence.
- **Scene 5 (Matty Simmons PR Plot Twist)**: Shifts to a mischievous **minor-key noir detective walking bass** (`A minor` chromatic turn) with sparse stabs.
- **Scene 6 (Modern Fintech Evolution & Outro)**: Shifts to a **punchy modern synth bass + crisp 4-on-the-floor soft kick (`125 Hz → 42 Hz` pitch envelope)** + bright major chords culminating in a triumphant AnimationJsx outro sting!

### Step C — Intelligent Envelope-Follower Music Ducking
Rather than manually drawing volume keyframes, we compute a real-time **attack/release envelope follower** directly from the voiceover waveform:
```js
// Fast attack (~25ms) when narrator starts speaking; smooth slow release (~350ms) between sentences
eCur = a > eCur ? eCur * 0.96 + a * 0.04 : eCur * 0.9994 + a * 0.0006;
env[i] = Math.min(1, eCur * 7.5);
const duck = 1.0 - env[i] * 0.62; // Ducks music ~62% under voice, swells naturally in pauses!
```
**Important**: We apply ducking **only to the music bed**, *before* mixing foreground SFX — so punchy sound effects (booms, cash registers, stamps, tap beeps) stay crisp and never get muffled by the voice!

### Step D — Procedural DSP Recipes for Every SFX Type
Every sound effect is synthesized sample-by-sample using classic subtractive, FM, additive, and noise-shaping DSP techniques with constant-power stereo panning (`gL = sqrt(0.5*(1-pan))`, `gR = sqrt(0.5*(1+pan))`):

| SFX Category | Used In | Synthesis / DSP Recipe |
|---|---|---|
| **Sub-Bass Dramatic Boom / Stamp Thud** | Scene 1 (`NOTHING!`), Scene 5 (Red Stamp) | Exponential downward sine pitch sweep (`140 Hz → 34 Hz` over `120 ms`) layered with short burst of white noise (`exp(-dt * 14)`) for transient "slap" punch. |
| **Leather Wallet Flap** | Scene 1 (`reach_wallet`) | Short pitched low-mid thump (`240 Hz → 120 Hz`) + 160 ms decaying noise burst shaped with a half-sine window. |
| **Cricket Chirp** | Scene 1 (`lint_dreams`) | 3 rapid `75 ms` pulses of a `4350 Hz` sine carrier amplitude-modulated at `55 Hz` (gives the authentic insect trill!), panned sweeping left-to-right. |
| **Tumbleweed Desert Wind** | Scene 1 (`lint_dreams`) | 1-pole low-pass filtered noise (`lp = lp*0.92 + rand()*0.08`) layered with a faint sweeping whistle sine (`520 Hz + 180*sin(πu)`). |
| **Rotary Phone Ring** | Scene 2 (`phone_call`) | Dual metallic bell carriers (`1380 Hz + 1820 Hz`) gated by a `22 Hz` clapper modulation (`sin(2π·22t) > 0`), fired in two `340 ms` rings. |
| **Superhero Whoosh + Fanfare** | Scene 2 (`wife_rescue`) | Low-passed noise sweep + rising/falling sine air-rush (`220 → 1000 → 220 Hz`) followed `180 ms` later by a staggered bright major triad (`C5–E5–G5–C6`). |
| **Vintage Cash Register** | Scene 2 (`wife_rescue`) | `120 ms` mechanical drawer noise burst followed `80 ms` later by 3 inharmonic metallic bell partials (`2150 Hz`, `3240 Hz`, `4420 Hz`) with long sparkling decay. |
| **Invention Lightbulb Ding & Sparkle** | Scene 3 (`started_thinking`, `diners_club`) | Pure harmonic bell partials (`1318.5 Hz`, `2637 Hz`, `3955.5 Hz`) + ascending stereo-swept pentatonic arpeggio (`A5 → E7`, `55 ms` apart). |
| **Fountain Pen Scribble** | Scene 4 (`sign_meals`) | 5 short `80 ms` friction-noise bursts blended with a wavering `1600–2300 Hz` resonant scratch tone, panning smoothly left-to-right as the signature writes. |
| **Sad Trombone ("Wah-Wah")** | Scene 4 (`ruin_mood`) | 4 descending chromatic brass tones (`F4 → E4 → Eb4 → D4`, fundamental + 2nd harmonic) with vibrato + pitch droop on the final held note. |
| **Vinyl Record Scratch** | Scene 5 (`plot_twist`) | Rapid downward frequency slide (`1200 Hz * 0.18^u`) modulated by a `26 rad` warble + vinyl crackle noise. |
| **Vintage Typewriter + Carriage Bell** | Scene 5 (`invented_pr`) | 18 crisp `32 ms` mechanical key-click transients (`rand()*0.75 + 2400 Hz ping`, ultra-fast `exp(-dt*95)` decay) with rhythmic jitter, ending in a `3320 Hz` carriage-return bell! |
| **1949 Commuter Train Chug** | Scene 5 (`commuter_train`) | Rhythmic 4-beat accented noise bursts (`160 ms` spacing, beat 0 accented `1.35×` for authentic *chugga-chugga-CHUGGA-chugga* rail-joint feel) + distant major-third horn (`Eb4 + G4`). |
| **Contactless NFC Tap Pay Beep** | Scene 6 (`evo_phone`, `next_tap`) | Iconic clean two-tone harmonic chime (`F6 1396.9 Hz` → `+100 ms` `C7 2093 Hz`) with crisp exponential decay. |

### Step E — Timing Offsets (The Pro Editor's Secret!)
- **Impact SFX** (`dramaticBoom`, `recordScratch`, `stampThud`): Triggered **`20–40 ms` BEFORE** the visual peak (`t0 - 0.04`). Human brains perceive audio slightly slower than visual flashes — pre-rolling impacts by 1 frame makes them feel *ultra-tight*.
- **Reaction SFX** (`cricketChirp`, `sadTrombone`, `cashRegister`): Triggered **`100–200 ms` AFTER** the spoken punchline so the joke lands cleanly and the sound punctuates the laugh.

### Step F — Bus Glue & Loudness Mastering (`−16 LUFS`)
1. **Soft Bus Saturation (`Math.tanh`)**: Gently glues VO (`1.15×` center) + stereo music/SFX (`0.72×`) without harsh digital clipping.
2. **FFmpeg EBU R128 Broadcast Normalization**:
   ```bash
   ffmpeg -i audio/mixed-raw.wav \
     -af "loudnorm=I=-16:TP=-1.5:LRA=9" \
     -c:a aac -b:a 192k -ar 44100 -ac 2 render/master-audio.m4a
   ```
   - `I=-16`: Optimal loudness for **YouTube Shorts, Instagram Reels, and TikTok** (loud, punchy on phone speakers without getting crushed by platform limiters).
   - `TP=-1.5`: Safe true-peak ceiling preventing inter-sample clipping after AAC/MP4 compression.
   - `LRA=9`: Keeps lively dynamic punch while maintaining consistent narration intelligibility.

---

## 3. Where to Get Real, High-Quality Sound Effects & Music (Curated Directory)

Procedural synthesis is awesome for deterministic code-driven pipelines, musical chimes, whooshes, beeps, and retro tones — and for **ultra-realistic organic foley** (real cash registers, real paper crumples, human crowd murmurs, real vintage typewriters, real restaurant clatter), pairing code with sampled audio libraries gives you **Hollywood-grade sound design**!

### A. Best 100% FREE & Royalty-Free SFX Libraries (Safe for Monetized YouTube!)

| Source | URL | License | Best For |
|---|---|---|---|
| **Freesound.org** | https://freesound.org | Filter by **CC0 (Public Domain)** or CC-BY | Massive community foley library — real typewriters, rotary phones, NYC restaurant ambiance, wallet leather foley, cash registers, crickets! *(Always filter by `License: Creative Commons 0` for zero attribution hassle.)* |
| **Pixabay Sound Effects** | https://pixabay.com/sound-effects/ | Pixabay Content License (free commercial use, no attribution required) | Clean, pre-edited YouTube-ready whooshes, booms, comic pops, cash registers, notification dings, record scratches, and upbeat music loops. |
| **Mixkit Sound Effects** | https://mixkit.co/free-sound-effects/ | Mixkit Free License (commercial YouTube safe) | Polished motion-graphics transitions, UI taps, sparkles, cartoon boings, camera shutters, and comedic stings. |
| **YouTube Audio Library** | https://studio.youtube.com (Audio Library tab) | Free for YouTube (zero Content ID risk!) | Huge catalog of 1950s swing jazz, noir detective music, upbeat fintech tracks, plus classic foley SFX (bells, phones, typewriters, trains). |
| **Sonniss GDC Game Audio Bundles** | https://sonniss.com/gameaudiogdc | Royalty-free commercial license (even for video!) | **100+ GB of studio-grade AAA foley** released free every year — incredible impacts, mechanical clicks, real trains, paper/cardboard textures, and cinematic whooshes. |
| **BBC Sound Effects Archive** | https://sound-effects.bbcresearch.co.uk | RemArc (personal/edu; check commercial licensing) | 33,000+ historic real-world recordings including 1950s British/NYC street traffic, vintage typewriters, steam/commuter trains, and restaurant crowds. |
| **OpenGameArt / Kenney Audio** | https://kenney.nl/assets?q=audio | **CC0 (Public Domain)** | Ultra-clean UI clicks, card flips, coins, interface chimes, and crisp arcade/pop transitions. |
| **Zapsplat** | https://www.zapsplat.com | Free tier (with credit) / Pro (no credit) | Over 140,000 professional cartoon, comedy, horror, and foley sounds (awesome for comedic boings, sad trombones, stamps, and swooshes). |

### B. Best Paid / Creator Subscription Libraries (For High-Volume Channels)

| Source | URL | Why Top Creators Use It |
|---|---|---|
| **Epidemic Sound** | https://www.epidemicsound.com | Industry standard for YouTube channels — comes with **stems** (download bass/drums/melody separately to drop drums on punchlines!) + 90,000+ crisp SFX, 100% cleared against YouTube Content ID. |
| **Artlist** | https://artlist.io | Cinema-grade SFX packs (whoosh packs, riser packs, UI/tech packs) and editorial background music with simple universal licensing. |
| **Splice** | https://splice.com | Millions of one-shot drum hits, foley layers, risers, vinyl scratches, and vintage jazz/synth samples searchable by BPM & key. |
| **Envato Elements** | https://elements.envato.com | Unlimited SFX + motion-graphics audio templates + fonts + stock footage in one bundle. |

### C. DIY Micro-Foley (Often Better Than Any Library!)
Many viral animation channels (Kurzgesagt, Johnny Harris, Vox) record 30% of their organic foley in 5 minutes with a phone or USB mic:
- **Cardboard card flip**: Actually flick a thick business card / playing card 6 inches from your mic!
- **Wallet flap**: Open and slap an empty leather wallet shut.
- **Paper scribble**: Draw fast circles with a Sharpie or ballpoint pen on a notepad.
- **Stamp thud**: Slap a heavy book flat onto a wooden desk (layer with a `60 Hz` sub-sine boom!).
- **Whoosh**: Swing a wooden spoon or rolled magazine past the mic — then pitch-shift down 20% and add subtle reverb.

---

## 4. Pro Hybrid Workflow: Mixing Real Sampled `.wav` Files Into Our Code Pipeline

Want the **best of both worlds** (precision timeline-locked code + real studio foley samples)? Here is the exact pattern you can drop right into `audio/build_sound_design.mjs`:

1. Download clean `.wav` or `.mp3` SFX from **Freesound (CC0)** or **Pixabay** into `audio/sfx/` (e.g., `audio/sfx/real-cash-register.wav`, `audio/sfx/real-typewriter.wav`).
2. Decode any file to `44.1 kHz` float PCM via FFmpeg and stamp it onto the exact `timeline.json` beat:
   ```js
   function loadSfxPcm(filePath) {
     const raw = execSync(
       `${FF} -hide_banner -loglevel error -i "${filePath}" -ar 44100 -ac 2 -f s16le -`,
       { maxBuffer: 50 * 1024 * 1024 }
     );
     const n = raw.length / 4;
     const L = new Float32Array(n), R = new Float32Array(n);
     for (let i = 0; i < n; i++) {
       L[i] = raw.readInt16LE(i * 4) / 32768;
       R[i] = raw.readInt16LE(i * 4 + 2) / 32768;
     }
     return { L, R };
   }

   function placeSample(sample, t0, gain = 0.6) {
     const i0 = Math.max(0, Math.floor(t0 * SR));
     for (let k = 0; k < sample.L.length && i0 + k < totalN; k++) {
       outL[i0 + k] += sample.L[k] * gain;
       outR[i0 + k] += sample.R[k] * gain;
     }
   }
   ```
3. **Layer Real + Synthetic Together (The Cinema Secret!)**:
   - Real sampled **rubber stamp click** (high-frequency organic texture) **+** synthesized **`55 Hz` sub-bass boom** (weight & chest punch).
   - Real sampled **paper scribble** **+** subtle high-pass filter (`300 Hz`) so it sits cleanly above the narrator's voice without muddying speech!
   - Real sampled **crowd restaurant murmur** at `-28 dB` under Scene 1 & Scene 2, abruptly hard-cut to total silence right on `"NOTHING!"`.

### Quick Golden Mixing Checklist for Viral Shorts
- [ ] **Voiceover**: Clear, center-panned mono, peaking around `-3 dBFS`, never buried under music.
- [ ] **Music Bed**: `-18` to `-22 dB` under speech, swelling to `-12 dB` in silent visual beats, **hard-cut on major comedic punchlines**.
- [ ] **SFX**: High-pass filter non-bass foley (paper, clicks, bells, typewriters) at `200–300 Hz` so the low end stays tight and punchy.
- [ ] **Final Loudness**: Mastered to **`−16 LUFS` integrated / `−1.5 dBTP` true peak** (`44.1 kHz` or `48 kHz` stereo AAC `192 kbps`).
