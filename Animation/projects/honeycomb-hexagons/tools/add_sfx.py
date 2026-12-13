#!/usr/bin/env python3
"""Picture-locked sound design under the voice-28 narration (honeycomb-hexagons).

Brief: "quick cartoon pop at the hook, satisfying clicks as shapes fit together,
soft buzzing, and a dramatic reveal sound during the wax transformation" — plus
only sounds that belong to something on screen:
  * beds: soft colony buzz (always under the comb/boardwalk, louder with the
    flying teamwork swarm), light meadow air on the wide shots, the pencil
    scribble at the drawing desk;
  * one-shots: title pop, graduation-cap POP, comb shimmer, disc tocks / misfit
    clacks / wrong-fit boing / hexagon clicks + sparkle, calculator scrape and
    fall, "?" pop, board-cell settles, puzzle-piece clicks, honey gloop, meter
    ticks + success ding, honey gulp, wax-flake ticks, energy power-down, pantry
    plips, "but wait" whoosh, NOPE stamp + buzzer, wax squishes, rising heat
    tone, the dramatic hexagon reveal (riser + shimmer hit), sign pop, pull-back
    whoosh, snore, glow sweep, DEBT FREE stamp, logo whoosh, tile clicks and the
    brand chime, the STAY CURIOUS sparkle;
  * meadow birdsong on the wide outdoor shots and soft air whooshes on the
    three fastest camera transfers.
Every time comes from tools/sfx-cues.mjs (the same functions the picture uses).

Volume: each event is levelled to a target re the measured speech RMS (loudest
300 ms) and peak-capped at -6 dB re the speech peak; beds duck ~-6 dB under
speech. Effects sit well under the voice (see audio/sfx.json margins).
Outputs (delivered clock = voice at original speed, 48 kHz mono):
  audio/sfx.flac  effect bus · audio/sfx.json manifest · delivery/mix.flac voice + effects
Deterministic (seed 28). From Animation/:
  node projects/honeycomb-hexagons/tools/sfx-cues.mjs && .venv/bin/python projects/honeycomb-hexagons/tools/add_sfx.py
"""
from pathlib import Path
import hashlib, json, subprocess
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

# ---- placement --------------------------------------------------------------------------
fx = np.zeros(N); events = []
def loud300(x):
    w = int(.3 * SR)
    if len(x) <= w: return float(np.sqrt(np.mean(x ** 2)))
    c = np.cumsum(np.concatenate([[0], x ** 2])); return float(np.sqrt(((c[w:] - c[:-w]) / w).max()))
def place(sig, at, target, kind, log=True):
    g = min(speech_rms * db(target) / (loud300(sig) + 1e-12), speech_peak * db(-6) / (np.abs(sig).max() + 1e-12))
    i0 = int(round(at * SR)); j0, j1 = max(0, -i0), min(len(sig), N - i0)
    if j1 <= j0: return
    fx[i0 + j0:i0 + j1] += g * sig[j0:j1]
    if log:
        seg = voice[max(0, i0):max(0, i0) + len(sig)]; vo = loud300(seg) if len(seg) else 0; lvl = loud300(g * sig)
        events.append(dict(kind=kind, time=round(at, 3), duration=round(len(sig) / SR, 3), targetReSpeechDb=target,
                           levelReSpeechDb=round(20 * np.log10(lvl / speech_rms + 1e-12), 1),
                           marginUnderVoiceDb=(round(20 * np.log10(vo / (lvl + 1e-12)), 1) if vo > speech_rms * db(-20) else None)))
def group(times, make, target, kind):
    for i, at in enumerate(times): place(make(i), at, target, kind, log=False)
    if times: events.append(dict(kind=kind, count=len(times), first=round(times[0], 3), last=round(times[-1], 3), targetReSpeechDb=target))

beds = []; bed = np.zeros(N)
def add_bed(sig, w, level, label, duck=True):
    global bed
    bed += sig[:N] * w * speech_rms * db(level) * (duck_gain if duck else 1); beds.append(dict(bed=label, levelReSpeechDb=level))

# beds
colony = buzz_tone(D + 1, 228, 6, 3)
add_bed(colony, window(1.3, C['smart'] + .3, .8), -35, 'soft colony buzz (comb and boardwalk)')
swarm = buzz_tone(D + 1, 252, 8, 5)
add_bed(swarm, window(C['teamwork'] - .6, C['loan'] + .2, .5), -29, 'teamwork swarm on the wing')
air = noise(D + 1, 120, 2200, 1.0)
add_bed(air, window(-1, 1.6, .5) + window(C['payoff'], C['payoff'] + 2.4, .5) + window(C['smart'], C['logoLift'] + 1.5, .6), -36, 'meadow air (wide shots)')
scribble = noise(D + 1, 1800, 7000)[:N] * (np.clip(np.sin(2 * np.pi * 3.5 * t), 0, 1) ** 2)
add_bed(scribble, window(C['ruler'] - .2, C['rulerNo'], .2), -33, 'pencil scribbling hexagons')
# meadow birdsong: sparse phrases only while the wide outdoor shots are on screen (opening, payoff pull-back, outro)
birds = [.25, .95, 1.5, C['payoff'] + .35, C['payoff'] + 1.5, C['smart'] + .6, C['smart'] + 1.9, C['logoLift'] + .4]
group(birds, lambda i: chirp(100 + i, 2 + i % 3), -35, 'meadow birdsong (wide outdoor shots)')
# camera transfers: soft air past the lens on the three fastest moves (camera-profile.mjs)
place(whoosh(1.2, 250, 3000), 4.38, -34, 'camera flies in to the comb')
place(whoosh(.9, 300, 3500), 10.4, -35, 'camera swings to the shape trials')
place(whoosh(.8, 300, 3500), 62.08, -35, 'camera arcs round to the architect')
# hook
place(pop(700, .12), .12, -30, 'title pop')
place(shimmer(1.3), C['hookWave'] - .1, -31, 'outline wave over the hexagons')
place(whoosh(.5, 600, 6000), C['capDrop'] + .05, -31, 'graduation cap falls')
place(pop(480, .2), C['capLand'], -19, 'cartoon POP: cap lands on the architect')
place(chime((1319, 1760), .7, .05), C['capLand'] + .08, -30, 'graduation sparkle')
# mystery
group(C['circleDrops'], lambda i: tock(560 + 40 * (i % 4)), -33, 'circle discs drop into the tray')
place(boing(), C['misfits'] - .3, -30, 'circles do not fit (boing)')
group(C['misfitDrops'], lambda i: clack(), -32, 'squares and triangles clatter, misfit')
group(C['hexClicks'], lambda i: click(1.0 + .03 * (i % 5), 1300 + 25 * (i % 7)), -25, 'hexagons click into place')
place(chime((2093, 2637, 3136), 1.0), C['nature1'] + .25, -27, 'perfect-fit sparkle')
place(scrape(.5), C['calcPush'], -31, 'calculator pushed across the table')
place(whoosh(.7, 500, 4000), C['calcFall'] + .05, -32, 'calculator tumbles off the boardwalk')
# reveal
place(pop(620, .14), C['why'] - .05, -27, '"?" sign pops up')
group(C['board'], lambda i: click(.8, 1000), -31, 'board cells settle into hexagons (gaps vanish)')
group(C['puzzleClicks'], lambda i: click(1.1, 1500 + 30 * (i % 5)), -27, 'puzzle pieces snap into the comb')
place(gloop(160, .5), C['storage'] - .2, -31, 'honey pours into the three cups')
group([C['meterTri'], C['meterSq'], C['meterHex']], lambda i: click(.7, 800), -28, 'meter needle ticks')
place(chime((1568, 1976, 2349), .9), C['meterHex'] + .45, -27, 'least-wax success ding')
place(gloop(260, .3), C['eatHoney'] + .7, -30, 'worker gulps honey')
group(C['flakes'], lambda i: click(1.4, 2400), -35, 'wax flakes land in the tray')
place(powerdown(), C['energy'] - .05, -29, 'energy meter drains')
group(C['pantryPlips'], lambda i: plip(820 + 60 * (i % 4)), -34, 'pantry cells fill with honey')
# twist
place(whoosh(.55, 400, 5000), C['wait'] - .2, -28, '"But wait" whoosh')
place(thump(), C['rulerNo'] - .03, -22, 'NOPE sign slams on')
place(buzzer(), C['rulerNo'] + .02, -30, 'wrong-answer buzzer')
place(whoosh(1.0, 250, 3000), C['buildCells'] - 1.2, -30, 'dive down the comb to the growing edge')
group([C['buildCells'] + .4, C['movements'], C['movements'] + .7, C['movements'] + 1.3], lambda i: squish(.3), -32, 'bees shaping soft wax')
place(riser(1.3) * .4, C['warmWax'] - .2, -33, 'heat rises (thermometer)')
place(riser(1.5), C['hexSettle'] - 1.4, -27, 'dramatic reveal: riser')
place(chime((1047, 1568, 2093, 2637), 1.8, .04) + .6 * shimmer(1.8, 2500, 10000), C['hexSettle'] + .1, -22, 'dramatic reveal: cells settle into hexagons')
place(pop(400, .18), C['natureEng'] - .05, -28, 'NATURE AT WORK sign drops in')
# payoff
place(whoosh(1.2, 200, 2800), C['payoff'], -28, 'pull back to reveal the giant comb')
place(snore(), C['rooms'] - .2, -33, 'napping bee snores')
place(shimmer(1.6, 2500, 9000), C['efficient'], -30, 'glow sweep over the structure')
place(thump(.35, 120), C['debt'] - .02, -21, 'DEBT FREE stamp')
place(chime((1319, 1661, 1976), .8), C['debt'] + .45, -33, 'debt-free ding')
# ending
place(whoosh(1.4, 300, 4500), C['logoLift'], -29, 'cells lift off the comb')
group(C['logoTiles'], lambda i: click(.9, 1100 + 40 * (i % 6)), -30, 'logo tiles click together')
place(shimmer(1.1, 2000, 9000), C['logoMorph'], -29, 'cells swirl out into the honeycomb ring')
place(whoosh(.8, 500, 6000), C['logoCoin'], -27, 'channel logo coin-flips in')
place(chime((1047, 1319, 1568, 2093), 2.2, .06), C['brand'] - .45, -21, 'Mr. Syn brand chime')
place(shimmer(.9, 3000, 11000), C['brand'] + .95, -33, '"STAY CURIOUS" sparkles in')

bus = bed + fx; mix = voice + bus
scale = min(1.0, db(-1) / np.abs(mix).max()); mix *= scale; bus *= scale
def write(path, x):
    subprocess.run([FF, '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'flac', '-sample_fmt', 's16', str(path)], input=x.astype(np.float32).tobytes(), check=True)
write(P / 'audio/sfx.flac', bus); write(P / 'delivery/mix.flac', mix)
ratio = 20 * np.log10(np.sqrt(np.mean(bus[speech] ** 2)) / (np.sqrt(np.mean(voice[speech] ** 2)) * scale))
margins = [e['marginUnderVoiceDb'] for e in events if e.get('marginUnderVoiceDb') is not None]
(P / 'audio/sfx.json').write_text(json.dumps(dict(
    description=__doc__.split('\n\n')[0], method='Procedural (numpy, seed 28), picture-locked to tools/sfx-cues.mjs; levels re speech RMS, peak cap -6 dB re speech peak, beds ducked under speech.',
    speechRms=round(speech_rms, 5), mixScale=round(float(scale), 4), effectsUnderSpeechDb=round(float(ratio), 1),
    minimumMarginUnderVoiceDb=min(margins) if margins else None,
    voiceoverSha256=hashlib.sha256(VO.read_bytes()).hexdigest(), beds=beds, events=events), indent=1))
print(f'{len(events)} events, {len(beds)} beds, effects {ratio:.1f} dB re speech during speech, min margin {min(margins) if margins else None} dB, mix scale {scale:.3f}')
