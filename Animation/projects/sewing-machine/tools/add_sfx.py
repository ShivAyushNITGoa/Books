#!/usr/bin/env python3
"""Picture-locked sound design + music bed for the sewing-machine Short (voice-28, AnimationJsx).

Built to projects/sewing-machine/SOUND_DESIGN_GUIDE.md, four layers on the narration clock:
  1 · voiceover, centre mono (delivery/voiceover.flac). Delivery speeds the whole mix up with
      atempo=1.10 (pitch preserved) in the player and in tools/finish.py — "VO at 1.1x".
  2 · procedural music bed (108 BPM narration clock): playful marimba / pizzicato, walking bass,
      soft kick, offbeat hats, Rhodes; a tension pedal under the hero hook catch; ducked under speech
      (25/350 ms envelope follower) and HARD-CUT on the gags (freeze, GOTCHA!, YANK!).
  3 · scene-synced SFX from tools/sfx-cues.mjs: a needle tap on EVERY needle pierce of the picture's
      stitch clock, hook swishes on every catch, take-up snaps, feed-dog clicks, motor start, thread
      zips, tension-disc squeeze, pedal click, stamps, pops, logo whoosh + chime. Beds: motor whirr whose
      pitch/level is the real stitch rate, full-speed rattle (2 knocks per stitch), x-ray hum, room tone.
  4 · master: tanh bus glue (VO 1.15x, music/SFX 0.72x) -> EBU R128 loudnorm I=-16 : TP=-1.5 : LRA=9.
Every effect is levelled re the measured speech RMS and must sit >= 16 dB under the voice while it
overlaps speech (manifest: audio/sfx.json). Deterministic (seed 28). From Animation/:
  node projects/sewing-machine/tools/sfx-cues.mjs && .venv/bin/python projects/sewing-machine/tools/add_sfx.py
Outputs: audio/sfx.flac (effects), audio/music.flac (ducked bed), delivery/mix.flac (48 kHz stereo master)
"""
from pathlib import Path
import hashlib, json, subprocess, re
import numpy as np
import imageio_ffmpeg

P = Path(__file__).resolve().parents[1]
FF = imageio_ffmpeg.get_ffmpeg_exe()
SR = 48000
rng = np.random.default_rng(28)
C = json.loads((P / 'audio/sfx-cues.json').read_text())
VO = P / 'delivery/voiceover.flac'
voice = np.frombuffer(subprocess.check_output([FF, '-v', 'error', '-i', str(VO), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']), dtype=np.float32).astype(np.float64)
N = len(voice); t = np.arange(N) / SR; D = N / SR

def db(x): return 10 ** (x / 20)


def movavg(x, n):
    c = np.cumsum(np.concatenate([[0.0], x])); y = (c[n:] - c[:-n]) / n; pad = n // 2
    return np.concatenate([np.full(pad, y[0]), y, np.full(len(x) - len(y) - pad, y[-1])])


def band(x, lo, hi):
    spec = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    y = np.fft.irfft(spec / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4), len(x))
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-12)


def noise(sec, lo=20, hi=16000, slope=0.0):
    n = max(64, int(sec * SR)); spec = np.fft.rfft(rng.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR); f[0] = f[1]
    return band(np.fft.irfft(spec / f ** (slope / 2), n), lo, hi)


def K(sec): return np.arange(int(sec * SR)) / SR
def smoothstep(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)
def window(a, b, fade=.4): return smoothstep((t - a) / fade + 1) * (1 - smoothstep((t - b) / fade))


rms_env = np.sqrt(movavg(voice ** 2, int(.03 * SR)))
speech = rms_env > db(-40) * rms_env.max()
speech_rms = float(np.sqrt(np.mean(voice[speech] ** 2))); speech_peak = float(np.abs(voice).max())
duck_gain = 1 - .5 * np.clip(movavg(movavg(np.clip(rms_env / (speech_rms + 1e-9), 0, 1), int(.05 * SR)), int(.3 * SR)), 0, 1)

# ---- synthesis ---------------------------------------------------------------------
def pop(f0=520, length=.16):
    k = K(length); f = f0 * (1 + 1.6 * np.exp(-k / .012))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-k / .045) + .25 * noise(length, 2000, 8000) * np.exp(-k / .004)
def click(bright=1.0, body=1400):
    k = K(.07)
    return noise(.07, 2500 * bright, 9000) * np.exp(-k / .004) + .8 * np.sin(2 * np.pi * body * k) * np.exp(-k / .012)
def tock(f=620):
    k = K(.12); return np.sin(2 * np.pi * f * k) * np.exp(-k / .03) + .3 * noise(.12, 800, 3000) * np.exp(-k / .006)
def clack():
    k = K(.1); return noise(.1, 600, 4500) * np.exp(-k / .012) + .5 * np.sin(2 * np.pi * 340 * k) * np.exp(-k / .02)
def boing(length=.55):
    k = K(length); f = 300 * (1 + .5 * np.sin(2 * np.pi * 9 * k) * np.exp(-k / .2)) * (1 - .45 * k / length)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-k / .22)
def chime(fs=(1568, 2093, 2637), length=1.2, spread=.07):
    k = K(length); out = np.zeros(len(k))
    for i, f in enumerate(fs):
        d = int(i * spread * SR); kk = k[:len(k) - d]
        out[d:] += (np.sin(2 * np.pi * f * kk) + .25 * np.sin(2 * np.pi * 2.76 * f * kk)) * np.exp(-kk / .35)
    return out
def shimmer(length=1.0, lo=3000, hi=11000):
    k = K(length); return noise(length, lo, hi) * np.sin(np.pi * np.clip(k / length, 0, 1)) ** 2 * (1 + .5 * np.sin(2 * np.pi * 23 * k))
def whoosh(length=.6, lo=300, hi=3500):
    k = K(length); u = k / length
    return noise(length, lo, hi, .6) * np.sin(np.pi * u) ** 3 * (1 + .4 * u)
def scrape(length=.5):
    k = K(length); return noise(length, 900, 5000) * (.6 + .4 * np.sin(2 * np.pi * 31 * k)) * np.sin(np.pi * k / length)
def thump(length=.4, f=95):
    k = K(length); return np.sin(2 * np.pi * f * k * (1 - .3 * k)) * np.exp(-k / .09) + .5 * noise(length, 200, 2500) * np.exp(-k / .02)
def buzzer(length=.45, f=150):
    k = K(length); s = np.sign(np.sin(2 * np.pi * f * k)) * .5 + .5 * np.sin(2 * np.pi * f * 2 * k)
    return band(s, 120, 3000) * np.minimum(1, k / .01) * np.exp(-np.maximum(0, k - length * .7) / .03)
def gloop(f0=180, length=.35):
    k = K(length); f = f0 * (1 + 2.2 * (k / length) ** 2)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * k / length) ** 2
def plip(f=900):
    k = K(.09); fq = f * (1 + .8 * k / .09); return np.sin(2 * np.pi * np.cumsum(fq) / SR) * np.exp(-k / .025)
def powerdown(length=.8):
    k = K(length); f = 880 * (1 - .75 * k / length)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) + .3 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * np.exp(-k / .5) * np.minimum(1, k / .02)
def squish(length=.3):
    k = K(length); return band(noise(length, 150, 1200) * (1 + np.sin(2 * np.pi * 14 * k)), 150, 1400) * np.sin(np.pi * k / length) ** 2
def riser(length=1.4):
    k = K(length); u = k / length; f = 220 * 2 ** (2 * u)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) + .5 * np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR)
    return (tone * .6 + noise(length, 1500, 9000) * .6 * u) * u ** 2.2
def snore(length=1.4):
    k = K(length); return band(noise(length, 80, 700) * (np.sin(np.pi * np.clip(k / (length * .6), 0, 1)) ** 2), 80, 800)
def chirp(seed, n=3):
    """Small songbird phrase: n fast downward FM sweeps (2.6-5.2 kHz), soft attack."""
    r = np.random.default_rng(seed); parts = []
    for _ in range(n):
        L = .05 + r.random() * .06; k = K(L); f0 = 3600 + r.random() * 1600; f1 = f0 * (.55 + r.random() * .2)
        ph = 2 * np.pi * np.cumsum(f0 + (f1 - f0) * (k / L) ** .7) / SR
        parts.append(np.sin(ph) * np.sin(np.pi * k / L) ** 1.5); parts.append(np.zeros(int((.04 + r.random() * .07) * SR)))
    return np.concatenate(parts)
def buzz_tone(sec, f0=230, voices=5, seed=1):
    k = np.arange(int(sec * SR)) / SR; out = np.zeros(len(k)); r = np.random.default_rng(seed)
    for i in range(voices):
        f = f0 * (1 + .06 * (r.random() - .5)) * (1 + .015 * np.sin(2 * np.pi * (5 + r.random() * 3) * k + r.random() * 6))
        ph = 2 * np.pi * np.cumsum(f) / SR
        saw = sum(np.sin(h * ph) / h for h in range(1, 9))
        out += saw * (.6 + .4 * np.sin(2 * np.pi * (.3 + r.random() * .5) * k + r.random() * 6))
    return band(out, 160, 4000)

def mix(*xs):
    out = np.zeros(max(len(x) for x in xs))
    for x in xs: out[:len(x)] += x
    return out
def ding(f=1319, length=1.4):
    return chime((f, f * 1.26), length, .18)
def bell(f=1046, length=1.6):
    k = K(length); return sum(np.sin(2 * np.pi * f * m * k) * np.exp(-k / (.6 / m ** .5)) * a for m, a in ((1, 1), (2.4, .5), (3.9, .25), (5.4, .12)))
def sting(length=.85):
    """Dramatic action sting: minor brass stab (detuned saws, low-passed) over a timpani roll."""
    k = K(length); out = np.zeros(len(k))
    for f in (98, 116.5, 146.8, 196, 233):
        ph = 2 * np.pi * np.cumsum(f * (1 + .004 * np.sin(2 * np.pi * 5.5 * k))) / SR
        out += sum(np.sin(h * ph) / h for h in range(1, 10))
    stab = band(out, 80, 2400) * np.minimum(1, k / .015) * (.55 + .45 * np.exp(-k / .12)) * np.exp(-np.maximum(0, k - length * .75) / .05)
    roll = np.zeros(len(k))
    for j in range(int(length / .045)):
        i0 = int(j * .045 * SR); kk = K(.12)[: len(k) - i0]
        roll[i0:i0 + len(kk)] += (np.sin(2 * np.pi * 78 * kk) * np.exp(-kk / .07) + .3 * noise(.12, 100, 900)[: len(kk)] * np.exp(-kk / .02)) * (.35 + .65 * j * .045 / length)
    return stab + .9 * roll / (np.abs(roll).max() + 1e-9) * np.abs(stab).max()
def boom(length=1.2):
    k = K(length); return np.sin(2 * np.pi * 48 * k * (1 - .25 * k)) * np.exp(-k / .35) + .8 * noise(length, 40, 900, 1.0) * np.exp(-k / .12) + .4 * noise(length, 900, 6000) * np.exp(-k / .03)
def spring(length=.5):
    k = K(length); f = 180 * (1 + .6 * np.sin(2 * np.pi * 14 * k) * np.exp(-k / .18))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-k / .16) * .8 + .2 * noise(length, 1500, 5000) * np.exp(-k / .01)
def beep(f=2000, length=.09, n=1, gap=.07):
    k = K(length); b = np.sin(2 * np.pi * f * k) * np.minimum(1, k / .004) * np.minimum(1, (length - k) / .006)
    out = np.zeros(int((length + gap) * n * SR)); [out.__setitem__(slice(int(i * (length + gap) * SR), int(i * (length + gap) * SR) + len(b)), b) for i in range(n)]; return out
def zap(length=.12, f0=3200):
    k = K(length); f = f0 * (1 - .7 * k / length); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-k / .04)
def squeal(length=.35):
    k = K(length); return np.sin(2 * np.pi * np.cumsum(2400 + 300 * np.sin(2 * np.pi * 7 * k)) / SR) * np.sin(np.pi * k / length) ** 2
def creak(length=.35):
    k = K(length); f = 160 + 90 * k / length
    return band(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (1 + np.sin(2 * np.pi * 31 * k)), 300, 3500) * np.sin(np.pi * k / length)
def trombone(length=1.5):
    """Sad 'wah-wah' — four falling muted notes."""
    out = []
    for i, f in enumerate((233, 220, 207.6, 196)):
        L = .3 if i < 3 else .6; k = K(L); ff = f * (1 + (.03 * np.sin(2 * np.pi * 6 * k) if i == 3 else 0))
        ph = 2 * np.pi * np.cumsum(ff) / SR; tone = sum(np.sin(h * ph) / h ** 1.2 for h in range(1, 8))
        out.append(band(tone, 120, 1800) * np.minimum(1, k / .03) * np.minimum(1, (L - k) / .05) * (.6 + .4 * np.sin(np.pi * np.clip(k / L, 0, 1))))
    return np.concatenate(out)
def ratchet(n=6, gap=.05):
    out = np.zeros(int(n * gap * SR + .08 * SR))
    for i in range(n): c = click(.9, 900); out[int(i * gap * SR):int(i * gap * SR) + len(c)] += c
    return out
def step(soft=1.0):
    k = K(.09); return noise(.09, 120, 2500) * np.exp(-k / .012) * soft + .6 * np.sin(2 * np.pi * 90 * k) * np.exp(-k / .02)
def rustle(sec, seed=4):
    r = np.random.default_rng(seed); x = noise(sec, 1500, 9000); env = np.zeros(len(x)); i = 0
    while i < len(x): L = int((.03 + r.random() * .08) * SR); env[i:i + L] = r.random() ** 2 * np.hanning(min(L, len(x) - i)); i += L + int(r.random() * .03 * SR)
    return x * env
def groan(length=1.4):
    k = K(length); f = 70 + 12 * np.sin(2 * np.pi * 1.3 * k)
    return band(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) + .5 * noise(length, 100, 800), 60, 1200) * np.sin(np.pi * k / length) ** .6
def jingle(length=.6):
    out = np.zeros(int(length * SR)); r = np.random.default_rng(9)
    for j in range(9):
        i0 = int(r.random() * (length - .2) * SR); kk = K(.18)
        out[i0:i0 + len(kk)] += sum(np.sin(2 * np.pi * f * kk) for f in (3100 + r.random() * 900, 4700 + r.random() * 1200, 6900)) * np.exp(-kk / .03)
    return out


# ---- extra recipes ---------------------------------------------------------------
def hp(x, f=250):
    spec = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(spec / (1 + (f / np.maximum(fr, 1)) ** 4) ** .5, len(x))
def metal(fs=(3150, 4720, 6900), decay=.12, length=.35):
    k = K(length); return sum(np.sin(2 * np.pi * f * k) * np.exp(-k / (decay / (1 + i * .5))) for i, f in enumerate(fs)) + .4 * noise(length, 3000, 12000) * np.exp(-k / .003)
def clinks(n=3, gap=.07, seed=3):
    r = np.random.default_rng(seed); out = np.zeros(int((n * gap + .4) * SR))
    for i in range(n):
        s = metal((2900 + r.random() * 900, 4400 + r.random() * 900, 6600 + r.random() * 700), .08, .3) * (1 - .15 * i)
        j = int((i * gap + r.random() * .02) * SR); out[j:j + len(s)] += s
    return out
def roll(length, lo=1800, hi=6500, rate=22):
    k = K(length); return noise(length, lo, hi) * (.55 + .45 * np.sin(2 * np.pi * rate * k) ** 2) * np.minimum(1, k / .05) * np.minimum(1, (length - k) / .08)
def stamp_thud():                       # guide: 140 -> 34 Hz exponential sine sweep over 120 ms + white-noise slap exp(-dt*14)
    k = K(.45); f = 34 + (140 - 34) * np.exp(-k / .045)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-k / .16) + .7 * noise(.45, 300, 7000) * np.exp(-k / .007)
def freeze_hit():
    k = K(1.0); f = 34 + (140 - 34) * np.exp(-k / .06)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-k / .35) + .8 * noise(1.0, 400, 9000) * np.exp(-k / .04) + .25 * shimmer(1.0, 4000, 12000) * np.exp(-k / .3)
def nfc():                              # guide: F6 1396.9 Hz then +100 ms C7 2093 Hz, crisp exponential decay
    k = K(.5); a = np.sin(2 * np.pi * 1396.9 * k) * np.exp(-k / .09)
    out = np.zeros(int(.65 * SR)); out[:len(a)] += a; j = int(.1 * SR); b = np.sin(2 * np.pi * 2093 * k) * np.exp(-k / .14); out[j:j + len(b)] += b; return out
def cash_bells():                       # guide: 120 ms drawer noise, then 80 ms later bells 2150/3240/4420 Hz
    drawer = noise(.12, 400, 3000) * np.hanning(int(.12 * SR)); k = K(1.2)
    bells = sum(np.sin(2 * np.pi * f * k) * np.exp(-k / d) for f, d in ((2150, .5), (3240, .38), (4420, .3)))
    out = np.zeros(int(1.45 * SR)); out[:len(drawer)] += drawer; j = int(.2 * SR); out[j:j + len(bells)] += bells; return out
def trombone_f4d4():                    # guide: F4 -> E4 -> Eb4 -> D4, fundamental + 2nd harmonic, vibrato + droop on the last
    out = []
    for i, f in enumerate((349.2, 329.6, 311.1, 293.7)):
        L = .26 if i < 3 else .7; k = K(L); ff = f * (1 + (.025 * np.sin(2 * np.pi * 6 * k) - .03 * (k / L) ** 2 if i == 3 else 0))
        ph = 2 * np.pi * np.cumsum(ff) / SR; tone = np.sin(ph) + .5 * np.sin(2 * ph) + .2 * np.sin(3 * ph)
        out.append(band(tone, 150, 2200) * np.minimum(1, k / .025) * np.minimum(1, (L - k) / .05))
    return np.concatenate(out)
def sad_horn():
    out = []
    for f, L in ((349.2, .2), (293.7, .42)):
        k = K(L); ph = 2 * np.pi * np.cumsum(f * (1 - .02 * k / L)) / SR
        out.append(band(np.sin(ph) + .5 * np.sin(2 * ph), 150, 2000) * np.minimum(1, k / .02) * np.minimum(1, (L - k) / .05))
    return np.concatenate(out)
def whistle(length=.6, f0=1900, f1=480):
    k = K(length); f = f0 * (f1 / f0) ** (k / length) * (1 + .012 * np.sin(2 * np.pi * 7 * k))
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) + .08 * noise(length, 2000, 8000)) * np.minimum(1, k / .03) * np.minimum(1, (length - k) / .06)
def puff(length=.28):
    k = K(length); return noise(length, 300, 2600, .5) * np.sin(np.pi * k / length) ** .8 * np.exp(-k / .12)
def zap_power(length=.55):
    k = K(length); f = 300 + 900 * (k / length) ** 1.5
    return (np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .3 + noise(length, 2000, 9000) * (np.random.default_rng(5).random(len(k)) > .97)) * np.sin(np.pi * k / length) ** .5
def beam_on(length=.5):
    k = K(length); f = 400 * 4 ** (k / length); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, k / .02) * np.exp(-k / .3)
def rewind(length=.45):
    k = K(length); f = 900 + 2400 * (k / length); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 34 * k))) * .6 + .5 * noise(length, 2000, 8000)) * np.sin(np.pi * k / length)
def sparkle_arp():                      # guide: ascending pentatonic arpeggio A5 -> E7, 55 ms apart
    notes = [880, 987.8, 1108.7, 1318.5, 1480, 1760, 1975.5, 2217.5, 2637]
    out = np.zeros(int((len(notes) * .055 + .5) * SR))
    for i, f in enumerate(notes): k = K(.45); s = np.sin(2 * np.pi * f * k) * np.exp(-k / .12); j = int(i * .055 * SR); out[j:j + len(s)] += s * .6
    return out
def brand_chime():
    a = chime((1318.5, 2637, 3955.5), 2.2, .0); s = sparkle_arp(); out = np.zeros(max(len(a), len(s) + int(.12 * SR))); out[:len(a)] += a; out[int(.12 * SR):int(.12 * SR) + len(s)] += .5 * s; return out
def steps_seq(length, gap=.31):
    out = np.zeros(int((length + .2) * SR))
    for i in range(int(length / gap)): s = step(.9); j = int(i * gap * SR); out[j:j + len(s)] += s
    return out

def needle_tap(fast=False):            # steel needle bar bottoming out: bright tick + small body knock
    k = K(.06); return noise(.06, 3000, 11000) * np.exp(-k / (.0025 if fast else .004)) + .7 * np.sin(2 * np.pi * (1650 if fast else 1250) * k) * np.exp(-k / .012) + .4 * np.sin(2 * np.pi * 260 * k) * np.exp(-k / .015)
def swish(length=.35, slow=False):     # hook point slicing round the race: band sweep up then down
    L = length * (2.2 if slow else 1); k = K(L); u = k / L; f = 900 + 3800 * np.sin(np.pi * u)
    return noise(L, 1200, 9000) * np.sin(np.pi * u) ** 2 * (.6 + .4 * np.sin(2 * np.pi * np.cumsum(f) / SR / 40)) + .25 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * u) ** 3
def zip_(length=.45):                  # thread zipping through guides: rising granular buzz
    k = K(length); u = k / length; f = 600 + 2600 * u
    return band(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (.5 + .5 * np.sin(2 * np.pi * 70 * k)), 900, 7000) * np.sin(np.pi * u) ** .7
def snap(length=.12):                  # take-up lever flick: string snap + click
    k = K(length); return mix(.8 * click(1.1, 2100), np.sin(2 * np.pi * np.cumsum(520 * (1 + 2 * np.exp(-k / .01))) / SR) * np.exp(-k / .03))
def motor_start(length=1.3):           # little universal motor winding up 60 -> 260 Hz
    k = K(length); u = k / length; f = 60 + 200 * (1 - np.exp(-u * 3)); ph = 2 * np.pi * np.cumsum(f) / SR
    return band(np.sin(ph) + .5 * np.sin(2 * ph) + .3 * np.sin(5.03 * ph), 70, 5000) * smoothstep(u * 5) * (1 - .5 * smoothstep((u - .7) / .3)) + .3 * noise(length, 2000, 7000) * smoothstep(u * 4) * (1 - u)
def speed_riser(length=1.6):
    k = K(length); u = k / length; f = 8 + 30 * u ** 2; out = np.zeros(len(k)); ph = np.cumsum(f) / SR
    hits = np.diff(np.floor(ph), prepend=0) > 0
    for i in np.nonzero(hits)[0]: c = needle_tap(True) * (.4 + .6 * u[i]); out[i:i + len(c)] += c[:len(out) - i]
    return out + .3 * riser(length)

REC = {   # name -> (make(event, index), target dB re speech RMS, high-pass foley?)
    'needleTap': (lambda e, i: needle_tap(bool(e.get('fast'))), -33, True),
    'hookSwish': (lambda e, i: swish(.32, bool(e.get('slow'))), -31, True),
    'takeupSnap': (lambda e, i: snap(), -34, True),
    'feedClick': (lambda e, i: .7 * click(.8, 700), -36, True),
    'titlePop': (lambda e, i: pop(700, .18), -24, True),
    'cardPop': (lambda e, i: pop(620, .14), -27, True), 'tagPop': (lambda e, i: pop(880, .14), -25, True),
    'stampThud': (lambda e, i: stamp_thud(), -19, False),
    'slowDown': (lambda e, i: powerdown(.6) * .6, -29, True),
    'freezeHit': (lambda e, i: freeze_hit(), -18, False), 'unfreeze': (lambda e, i: whoosh(.35, 600, 5000), -28, True),
    'xraySweep': (lambda e, i: riser(.55) * .7 + shimmer(.55), -27, True),
    'explode': (lambda e, i: mix(whoosh(.7, 200, 3000), .5 * clack()), -21, False),
    'screwPop': (lambda e, i: metal((2600 + 300 * i, 3900, 6100), .05, .2), -29, True),
    'powerZap': (lambda e, i: zap_power(), -27, True), 'linkGlow': (lambda e, i: chime((1046.5, 1568), .9, .1), -27, True),
    'reassembleSoft': (lambda e, i: whoosh(.6, 300, 3000)[::-1].copy(), -28, True),
    'spoolSpin': (lambda e, i: roll(.6, 1200, 5000, 30), -30, True),
    'threadZip': (lambda e, i: zip_(e.get('len', .45)), -28, True),
    'discSqueeze': (lambda e, i: mix(squish(.3), .5 * creak(.25)), -27, True),
    'bobbinPlip': (lambda e, i: plip(1100), -27, True),
    'pedalClick': (lambda e, i: mix(thump(.2, 110), clack()), -24, False),
    'motorStart': (lambda e, i: motor_start(), -25, False),
    'batonTap': (lambda e, i: tock(1250 + 120 * i), -27, True),
    'riser': (lambda e, i: riser(.9), -27, True),
    'gotcha': (lambda e, i: mix(metal((2350, 3520, 5280), .1, .4), .6 * swish(.3)), -21, True),
    'carryWhoosh': (lambda e, i: whoosh(e.get('len', 1.2), 400, 4500), -27, True),
    'slipOff': (lambda e, i: boing(.35), -28, True),
    'yankZip': (lambda e, i: zip_(.3)[::-1].copy(), -24, True),
    'lockClick': (lambda e, i: mix(click(1.0, 1100), .4 * pop(900, .1)), -25, True),
    'successDing': (lambda e, i: chime((1318.5, 2637, 3955.5), 1.4, .06), -22, True),
    'woof': (lambda e, i: mix(gloop(240, .18), .5 * boing(.25)), -25, True),
    'tinyStep': (lambda e, i: tock(820 + 90 * (i % 2)) * .8, -33, True),
    'pressDown': (lambda e, i: mix(thump(.22, 130), .5 * squish(.2)), -24, False),
    'stepDing': (lambda e, i: plip(1300 + 180 * (i % 4)), -26, True),
    'speedRiser': (lambda e, i: speed_riser(), -25, True),
    'shellClunk': (lambda e, i: mix(thump(.3, 100), clack()), -23, False),
    'powerDown': (lambda e, i: powerdown(.9), -28, True),
    'logoWhoosh': (lambda e, i: whoosh(.55, 300, 5000), -21, True), 'brandChime': (lambda e, i: brand_chime(), -18, True),
    'calloutTick': (lambda e, i: click(1.3, 2400), -33, True), 'bubblePop': (lambda e, i: pop(560, .15), -28, True),
    'shoutPop': (lambda e, i: mix(pop(420, .2), .4 * boing(.3)), -27, True),
}

# ---- placement (stereo, constant-power pan) -------------------------------------------------
fxL = np.zeros(N); fxR = np.zeros(N); events = []
def loud300(x):
    w = int(.3 * SR)
    if len(x) <= w: return float(np.sqrt(np.mean(x ** 2)))
    c = np.cumsum(np.concatenate([[0], x ** 2])); return float(np.sqrt(((c[w:] - c[:-w]) / w).max()))
def place(sig, at, target, kind, pan=0.0, hpf=True):
    if hpf: sig = hp(sig, 250)
    g = min(speech_rms * db(target) / (loud300(sig) + 1e-12), speech_peak * db(-6) / (np.abs(sig).max() + 1e-12))
    i0 = int(round(at * SR)); j0, j1 = max(0, -i0), min(len(sig), N - i0)
    if j1 <= j0: return None
    seg = voice[max(0, i0):max(0, i0) + len(sig)]; vo = loud300(seg) if len(seg) else 0
    if vo > speech_rms * db(-20):                         # standing rule: effects >= 16 dB under the overlapping voice
        g = min(g, vo * db(-16.5) / (loud300(sig) + 1e-12))
    gl, gr = np.sqrt(.5 * (1 - pan)) * np.sqrt(2), np.sqrt(.5 * (1 + pan)) * np.sqrt(2)     # unity at centre
    fxL[i0 + j0:i0 + j1] += gl * g * sig[j0:j1]; fxR[i0 + j0:i0 + j1] += gr * g * sig[j0:j1]
    seg = voice[max(0, i0):max(0, i0) + len(sig)]; vo = loud300(seg) if len(seg) else 0; lvl = loud300(g * sig)
    return round(20 * np.log10(vo / (lvl + 1e-12)), 1) if vo > speech_rms * db(-20) else None

byname = {}
for e in C['events']:
    i = byname.get(e['name'], 0); byname[e['name']] = i + 1
    make, target, hpf = REC[e['name']]
    m = place(make(e, i), e['t'], target, e['name'], e['pan'], hpf)
    events.append(dict(kind=e['name'], time=e['t'], pan=e['pan'], targetReSpeechDb=target, marginUnderVoiceDb=m))
for tr in C['transfers']:                               # camera transfer whooshes, sized by the move
    L = min(2.2, max(.5, tr['tb'] - tr['ta'])); m = place(whoosh(L, 250, 3200), tr['ta'] + .05, -31 + min(6, 1.5 * tr['size']), 'transfer')
    events.append(dict(kind='camera transfer whoosh', time=tr['ta'], targetReSpeechDb=round(-31 + min(6, 1.5 * tr['size']), 1), marginUnderVoiceDb=m))

# ---- beds driven by the picture's control curves (100 Hz -> audio rate) ----------------------
Rc = C['rate']; tc = np.arange(len(C['curves']['motor'])) / Rc
def cv(name): return np.interp(t, tc, np.array(C['curves'][name], dtype=float))
bedL = np.zeros(N); bedR = np.zeros(N); beds = []
def add_bed(sig, w, level, label, pan=0.0, duck=True):
    global bedL, bedR
    x = sig[:N] * w * speech_rms * db(level) * (duck_gain if duck else 1)
    pan = np.asarray(pan, dtype=float); bedL += x * np.sqrt(1 - pan); bedR += x * np.sqrt(1 + pan); beds.append(dict(bed=label, levelReSpeechDb=level))
mv = cv('motor'); lvl = np.clip(mv / 2.5, 0, 1) ** .6                      # motor speed = stitches per second
fm = 70 + 40 * np.clip(mv, 0, 6); ph = 2 * np.pi * np.cumsum(fm) / SR
whirr = band(np.sin(ph) + .6 * np.sin(2 * ph) + .35 * np.sin(3.02 * ph) + .25 * np.sin(7.1 * ph), 90, 5000) + .3 * noise(D + 1, 1500, 6000)[:N]
add_bed(whirr, lvl, -29, 'motor + belt whirr (pitch/level = the picture stitch rate)', np.interp(t, tc, np.array(C['curves']['motorPan'], dtype=float)))
sph = np.cumsum(np.clip(mv, 0, 12)) / SR; ticks = np.diff(np.floor(sph * 2), prepend=0) > 0  # 2 rattles per stitch
rat = np.zeros(N + SR)
for i0 in np.nonzero(ticks)[0]: c = clack() * (.6 + .4 * rng.random()); rat[i0:i0 + len(c)] += c
add_bed(rat[:N], cv('rattle'), -30, 'machine rattling away at full speed (2 knocks per stitch)')
add_bed(band(np.sin(2 * np.pi * 1000 * t) * (.8 + .2 * np.sin(2 * np.pi * 3 * t)) + .3 * noise(D + 1, 3000, 9000)[:N], 900, 9000), cv('xray'), -38, 'x-ray / ghost-view hum')
add_bed(noise(D + 1, 60, 1400, 1.3)[:N], np.ones(N), -44, 'craft-room air tone')

# ---- music bed (stereo) ------------------------------------------------------------------------
BPM = 108; beat = 60 / BPM; T_ = C['times']
def note(f, length, kind):
    k = K(length)
    if kind == 'marimba': return (np.sin(2 * np.pi * f * k) + .3 * np.sin(2 * np.pi * 3.9 * f * k) * np.exp(-k / .03)) * np.exp(-k / .22) * np.minimum(1, k / .002)
    if kind == 'pizz': return band(sum(np.sin(2 * np.pi * f * h * k) / h for h in range(1, 6)), 150, 4000) * np.exp(-k / .12) * np.minimum(1, k / .004)
    if kind == 'bass': return (np.sin(2 * np.pi * f * k) + .35 * np.sin(4 * np.pi * f * k)) * np.exp(-k / .32) * np.minimum(1, k / .006)
    if kind == 'pluck': return (np.sin(2 * np.pi * f * k) + .5 * np.sin(4 * np.pi * f * k) * np.exp(-k / .02)) * np.exp(-k / .09) * np.minimum(1, k / .002)
    if kind == 'rhodes': return (np.sin(2 * np.pi * f * k) + .2 * np.sin(2 * np.pi * 2 * f * k)) * (1 + .25 * np.sin(2 * np.pi * 5 * k)) * np.exp(-k / .35) * np.minimum(1, k / .008)
def kick():
    k = K(.35); f = 42 + (125 - 42) * np.exp(-k / .03); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-k / .14)
def hat():
    k = K(.07); return noise(.07, 6000, 14000) * np.exp(-k / .015)
mL = np.zeros(N + SR * 3); mR = np.zeros(N + SR * 3)
def put(sig, at, gain, pan=0.0):
    i = int(at * SR)
    if i < 0 or i >= N: return
    mL[i:i + len(sig)] += sig * gain * np.sqrt(1 - pan); mR[i:i + len(sig)] += sig * gain * np.sqrt(1 + pan)
mtof = lambda m: 440 * 2 ** ((m - 69) / 12)
PROG_MAJ = [(60, 'M'), (57, 'm'), (53, 'M'), (55, 'M')]      # C Am F G
PROG_TECH = [(57, 'm'), (53, 'M'), (60, 'M'), (55, 'M')]     # Am F C G
def chord(root, q): return [root, root + (4 if q == 'M' else 3), root + 7]
sections = [   # start, end, progression, layers
    (0.0, T_['threads'] - .1, PROG_MAJ, {'marimba', 'pizz'}),
    (T_['threads'] + .75, T_['first'] - .1, PROG_MAJ, {'marimba', 'bass', 'hat'}),
    (T_['first'] - .1, T_['now'] - .2, PROG_MAJ, {'pizz', 'bass', 'hat', 'rhodes'}),
    (T_['now'] - .2, T_['clever'] - .5, PROG_MAJ, {'marimba', 'bass', 'kick', 'hat', 'pizz'}),
    (T_['clever'] - .5, T_['oneStitch'] + .3, [(55, 'M')], {'pizz'}),           # tension pedal over the hero catch
    (T_['oneStitch'] + .3, T_['cycle'] - .2, PROG_TECH, {'pluck', 'bass', 'kick', 'hat'}),
    (T_['cycle'] - .2, T_['seam'] - .4, PROG_MAJ, {'marimba', 'pizz', 'bass', 'kick', 'hat', 'rhodes'}),
    (T_['seam'] - .4, T_['brand'] - .45, PROG_MAJ, {'marimba', 'bass', 'kick', 'hat', 'rhodes'}),
]
for a, b, prog, layers in sections:
    nb0 = int(np.ceil(a / beat - 1e-6)); nb1 = int(b / beat)
    for nbt in range(nb0, nb1):
        tb = nbt * beat; bar = nbt // 4; pos = nbt % 4; root, q = prog[bar % len(prog)]; ch = chord(root, q)
        if 'kick' in layers and pos in (0, 2): put(kick(), tb, .9)
        if 'hat' in layers: put(hat(), tb + beat / 2, .25, .3)
        if 'bass' in layers: put(note(mtof(root - 24 + (7 if pos == 2 else 0)), beat * .9, 'bass'), tb, .7)
        if 'rhodes' in layers and pos in (1, 3): put(sum(note(mtof(m), beat * .8, 'rhodes') for m in ch) / 2, tb + beat / 2, .28, -.35 if pos == 1 else .35)
        for e8 in range(2):
            m = ch[(pos * 2 + e8) % 3] + 12 * (1 if (pos * 2 + e8) % 4 == 3 else 0)
            if 'marimba' in layers: put(note(mtof(m + 12), beat * .5, 'marimba'), tb + e8 * beat / 2, .42, .2 * np.sin(nbt + e8))
            if 'pizz' in layers: put(note(mtof(m), beat * .5, 'pizz'), tb + e8 * beat / 2, .35, -.25)
        if 'pluck' in layers:
            for s16 in range(4): put(note(mtof(ch[(pos * 4 + s16) % 3] + 24), beat * .25, 'pluck'), tb + s16 * beat / 4, .22, .4 * np.sin(nbt * 1.7 + s16))
# AnimationJsx sting: big C major hit + sparkle on the logo
tb = T_['brand'] - .45 + .3
for m in (48, 60, 64, 67, 72, 76): put(note(mtof(m), 2.6, 'rhodes'), tb, .35)
put(kick(), tb, 1.0); put(note(mtof(36), 2.0, 'bass'), tb, .8)
mL, mR = mL[:N], mR[:N]
music_mask = np.ones(N)
for a, b in C['musicCuts']: music_mask *= 1 - window(a, b, .02)             # hard cuts (20 ms) on the comedy beats
music_mask *= 1 - smoothstep((t - (D - .6)) / .6)
# envelope follower on the voice (guide: ~25 ms attack, ~350 ms release), ducks ONLY the music
a_att, a_rel = 1 - np.exp(-1 / (.025 * SR)), 1 - np.exp(-1 / (.35 * SR))
env_in = np.clip(rms_env / (speech_rms + 1e-9), 0, 1.5)
dec = 48; e_ds = env_in[::dec]; out = np.zeros(len(e_ds)); cur = 0.0
aa, ar = 1 - np.exp(-dec / (.025 * SR)), 1 - np.exp(-dec / (.35 * SR))
for i, x in enumerate(e_ds): cur += (aa if x > cur else ar) * (x - cur); out[i] = cur
env = np.clip(np.interp(t, np.arange(len(out)) * dec / SR, out), 0, 1)
duck = 1 - env * .6                                                            # ~ -8 dB under speech
mus_rms = np.sqrt(np.mean(((mL + mR) / 2)[music_mask > .5] ** 2)) + 1e-12
mg = speech_rms * db(-12) / mus_rms                                            # -12 dB re speech in the gaps, ~-20 under speech
musL, musR = mL * mg * duck * music_mask, mR * mg * duck * music_mask

# ---- master: tanh glue -> loudnorm -16 LUFS ------------------------------------------------------
busL, busR = fxL + bedL, fxR + bedR
pre = np.stack([1.15 * voice + .72 * (busL + musL), 1.15 * voice + .72 * (busR + musR)])
k = 1 / (np.abs(pre).max() * .9); glued = np.tanh(pre * k) / k
glued *= db(-1) / np.abs(glued).max()
def write(path, x, extra=()):
    x = np.atleast_2d(x); ch = x.shape[0]
    subprocess.run([FF, '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', str(ch), '-i', '-', *extra, '-c:a', 'flac', '-sample_fmt', 's16', '-ar', str(SR), str(path)], input=x.T.astype(np.float32).tobytes(), check=True)
tmp = P / 'audio/mix-raw.wav'
subprocess.run([FF, '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', str(tmp)], input=glued.T.astype(np.float32).tobytes(), check=True)
meas = subprocess.run([FF, '-hide_banner', '-i', str(tmp), '-af', 'loudnorm=I=-16:TP=-1.5:LRA=9:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
mj = json.loads(meas[meas.rindex('{'):meas.rindex('}') + 1])
ln = f"loudnorm=I=-16:TP=-1.5:LRA=9:measured_I={mj['input_i']}:measured_TP={mj['input_tp']}:measured_LRA={mj['input_lra']}:measured_thresh={mj['input_thresh']}:offset={mj['target_offset']}:linear=true"
subprocess.run([FF, '-y', '-v', 'error', '-i', str(tmp), '-af', ln + ',aresample=48000', '-c:a', 'flac', '-sample_fmt', 's16', str(P / 'delivery/mix.flac')], check=True)
tmp.unlink()
write(P / 'audio/sfx.flac', np.stack([busL, busR]) * k * .72); write(P / 'audio/music.flac', np.stack([musL, musR]) * k * .72)
fin = subprocess.run([FF, '-hide_banner', '-i', str(P / 'delivery/mix.flac'), '-af', 'loudnorm=I=-16:TP=-1.5:LRA=9:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
fj = json.loads(fin[fin.rindex('{'):fin.rindex('}') + 1])
sp = np.abs(voice) > 0; vs = speech
ratio_fx = 20 * np.log10(np.sqrt(np.mean(((busL + busR) / 2)[vs] ** 2)) / speech_rms + 1e-12)
ratio_mu = 20 * np.log10(np.sqrt(np.mean(((musL + musR) / 2)[vs] ** 2)) / speech_rms + 1e-12)
gap = (~vs) & (music_mask > .5) & (t > 1)
ratio_gap = 20 * np.log10(np.sqrt(np.mean(((musL + musR) / 2)[gap] ** 2)) / speech_rms + 1e-12)
margins = [e['marginUnderVoiceDb'] for e in events if e.get('marginUnderVoiceDb') is not None]
low = [e for e in events if e.get('marginUnderVoiceDb') is not None and e['marginUnderVoiceDb'] < 16]
(P / 'audio/sfx.json').write_text(json.dumps(dict(
    description='Sewing-machine Short sound design per SOUND_DESIGN_GUIDE.md: centre VO, ducked procedural music with comedy hard-cuts, panned picture-locked SFX, tanh glue + loudnorm.',
    method='Procedural numpy (seed 28), cues from tools/sfx-cues.mjs; SFX levels re speech RMS (peak cap -6 dB re speech peak); music envelope-follower ducked (25/350 ms).',
    speechRms=round(speech_rms, 5), effectsUnderSpeechDb=round(float(ratio_fx), 1), musicUnderSpeechDb=round(float(ratio_mu), 1), musicInGapsDb=round(float(ratio_gap), 1),
    musicCuts=C['musicCuts'], minimumMarginUnderVoiceDb=min(margins) if margins else None, belowSixteen=low,
    master=dict(integratedLufs=float(fj['input_i']), truePeakDb=float(fj['input_tp']), lra=float(fj['input_lra']), sampleRate=SR, channels=2),
    voiceoverSha256=hashlib.sha256(VO.read_bytes()).hexdigest(), beds=beds, events=events), indent=1))
print(f"{len(events)} events, {len(beds)} beds | fx {ratio_fx:.1f} dB re speech, music {ratio_mu:.1f} under speech / {ratio_gap:.1f} in gaps | min margin {min(margins) if margins else None} dB, <16: {[(e['kind'], e['time'], e['marginUnderVoiceDb']) for e in low]} | master {fj['input_i']} LUFS TP {fj['input_tp']}")
