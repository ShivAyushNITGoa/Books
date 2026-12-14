#!/usr/bin/env python3
"""Picture-locked sound design under the voice-28 narration (elevator-doors).

Brief: "add sound design according to narration and visuals". Only sounds that
belong to something on screen or to a gag the narration sets up:
  * beds: lobby room tone; a door-operator motor whir driven by every door's
    actual leaf speed (vintage car D: clunkier gear rattle); a faint infrared
    hum while beams are visible; suitcase wheels; shopping-bag rustle;
  * door events from the door tracks: leaf thuds when doors close, bumper
    stops when a closing leaf halts, reopen chimes;
  * gags: title pop, hall ding, hand whoosh, DRAMATIC-PAUSE action sting
    (brass stab + timpani roll), BOOM hit + door spring, eye pops, x-ray
    sweep, hatch creak, megaphone squeal, heart boings, beam power-up zaps,
    beam-break alarm chirps, confetti popper + fanfare, flex sparkle, toy-ball
    roll, airport-scanner beeps + DETECTED stamps, bag-count ticks, ghost
    shimmer, sign pops, sneaky umbrella plucks, glass-cover reveal, umbrella
    pinch squeak, strain groan + STOP warning, controller blips, check ticks,
    pocket pats + key jingle, vintage clang, sad-trombone "nope", dial ticks
    and brass bell, rubber-edge squish, NEVER stamp + cross-out swipes,
    superhero sting, button click + bell, NOT CERTIFIED stamp, recap whooshes,
    magic sparkle vs engineering ratchet, phone taps, logo whoosh + brand chime;
  * footsteps for every walking character, soft air whooshes on the fastest
    camera transfers.
  * detail pass: distant lobby murmur bed, wall-clock ticks in the wide shots,
    whooshes on every big camera transfer (sized by eye travel), UI ticks as
    each engineering callout draws on, speech-bubble pops, eye blinks, jacket
    rustles on hero gestures, background-walker steps, sensor pings in time
    with the beam-break ripple rings, display alarm, hug squeeze, guard slide,
    dummy shrink, suitcase-handle click, cone pop/zip, MAGIC strike +
    ENGINEERING stamp, distant arrival dings from other shafts.
Every time comes from tools/sfx-cues.mjs (the same functions the picture uses).

Volume: each event is levelled to a target re the measured speech RMS (loudest
300 ms) and peak-capped at -6 dB re the speech peak; beds duck ~-6 dB under
speech. Effects sit at least 16 dB under the voice (audio/sfx.json margins).
Outputs (delivered clock = voice at original speed, 48 kHz mono):
  audio/sfx.flac  effect bus · audio/sfx.json manifest · delivery/mix.flac voice + effects
Deterministic (seed 28). From Animation/:
  node projects/elevator-doors/tools/sfx-cues.mjs && .venv/bin/python projects/elevator-doors/tools/add_sfx.py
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

# ---- placement --------------------------------------------------------------------------
fx = np.zeros(N); events = []
def loud300(x):
    w = int(.3 * SR)
    if len(x) <= w: return float(np.sqrt(np.mean(x ** 2)))
    c = np.cumsum(np.concatenate([[0], x ** 2])); return float(np.sqrt(((c[w:] - c[:-w]) / w).max()))
def place(sig, at, target, kind, log=True):
    g = min(speech_rms * db(target) / (loud300(sig) + 1e-12), speech_peak * db(-6) / (np.abs(sig).max() + 1e-12))
    i0 = int(round(at * SR)); j0, j1 = max(0, -i0), min(len(sig), N - i0)
    if j1 <= j0: return None
    fx[i0 + j0:i0 + j1] += g * sig[j0:j1]
    seg = voice[max(0, i0):max(0, i0) + len(sig)]; vo = loud300(seg) if len(seg) else 0; lvl = loud300(g * sig)
    margin = round(20 * np.log10(vo / (lvl + 1e-12)), 1) if vo > speech_rms * db(-20) else None
    if log:
        seg = voice[max(0, i0):max(0, i0) + len(sig)]; vo = loud300(seg) if len(seg) else 0; lvl = loud300(g * sig)
        events.append(dict(kind=kind, time=round(at, 3), duration=round(len(sig) / SR, 3), targetReSpeechDb=target,
                           levelReSpeechDb=round(20 * np.log10(lvl / speech_rms + 1e-12), 1),
                           marginUnderVoiceDb=margin))
    return margin
def group(times, make, target, kind):
    ms = [m for m in (place(make(i), at, target, kind, log=False) for i, at in enumerate(times)) if m is not None]
    if times: events.append(dict(kind=kind, count=len(times), first=round(times[0], 3), last=round(times[-1], 3), targetReSpeechDb=target, marginUnderVoiceDb=min(ms) if ms else None))

beds = []; bed = np.zeros(N)
def add_bed(sig, w, level, label, duck=True):
    global bed
    bed += sig[:N] * w * speech_rms * db(level) * (duck_gain if duck else 1); beds.append(dict(bed=label, levelReSpeechDb=level))


cues = C; R = cues['rate']
def win(a, b, fade=.3): return window(a, b, fade)
# ---- beds
tone = noise(D + 1, 60, 1600, 1.2)[:N] + .25 * band(np.sin(2 * np.pi * 120 * t) + .5 * np.sin(2 * np.pi * 240 * t), 90, 400)
add_bed(tone, np.ones(N), -39, 'lobby room tone (air handling)')
def speed_env(id):
    v = np.abs(np.array(cues['doors'][id]['speed'])); x = np.interp(t, np.arange(len(v)) / R, v); return np.clip(x / .9, 0, 1) ** .7
motor = band(noise(D + 1, 150, 900)[:N] * (1 + .4 * np.sin(2 * np.pi * 37 * t)), 120, 1100) + .7 * np.sin(2 * np.pi * 110 * t + 2 * np.sin(2 * np.pi * 3 * t))
add_bed(motor, speed_env('A') + speed_env('B') + speed_env('C'), -30, 'door operator motor whir (driven by the leaf speed of A, B, C)')
gears = band(noise(D + 1, 300, 4000)[:N] * (np.clip(np.sin(2 * np.pi * 19 * t), 0, 1) ** 6 * 3 + .3), 250, 4500)
add_bed(gears, speed_env('D'), -29, 'vintage car D: gear rattle while its brass leaves run')
hum = band(np.sin(2 * np.pi * 2200 * t) * (1 + .3 * np.sin(2 * np.pi * 5 * t)) + .3 * noise(D + 1, 2000, 4000)[:N], 1500, 5000)
beams_on = np.clip(win(cues['infrared'], 63.6) + win(cues['multiple'], 89.3) + win(94.4, 103.0) + win(167.4, 171.4) + win(176.0, 180.6) + win(181.2, 187.8), 0, 1)
add_bed(hum, beams_on, -41, 'faint infrared beam hum (beams visible)')
wheels = band(noise(D + 1, 200, 2500)[:N] * (1 + .8 * np.clip(np.sin(2 * np.pi * 11 * t), 0, 1)), 150, 2800)
add_bed(wheels, win(74.2, 79.2, .2), -33, 'suitcase wheels rolling')
bags = np.zeros(N); r8 = rustle(8, 4); bags[int(79.0 * SR):int(79.0 * SR) + len(r8)] = r8[:N - int(79.0 * SR)]
add_bed(bags, win(79.0, 86.8, .2), -31, 'twelve shopping bags rustling')

# ---- door events (from the door tracks)
for id, d in cues['doors'].items():
    vint = id == 'D'
    group(d['closes'], lambda i: mix(thump(.45, 70 if vint else 95), .6 * clack() if vint else np.zeros(1)), -26 if vint else -29, f'car {id}: leaves meet (close thud)')
    stops = [s for s in d['stops'] if not (5.0 < s < 5.7)]
    group(stops, lambda i: mix(thump(.25, 140) * .7, .4 * click(.6, 700)), -30, f'car {id}: closing leaves halt (bumper stop)')
group([5.08, 28.1, 55.25, 113.63, 145.14, 158.83, 184.13, 186.97, 193.93], lambda i: ding(1568 if i % 2 else 1319, .9), -31, 'reopen chime')

# ---- footsteps
for who, soft, tgt in (('hero', 1.0, -33), ('traveler', .9, -34), ('shopper', 1.3, -36)):
    group(cues['steps'][who], lambda i: step(soft), tgt, f'{who} footsteps')

# ---- camera transfers (fastest moves, camera-profile.mjs)
place(whoosh(1.4, 250, 3000), 128.7, -33, 'camera flies across the lobby to the vintage car')
place(whoosh(1.1, 300, 3500), 155.6, -34, 'camera slips into the vintage car')
place(whoosh(1.6, 250, 3000), 161.2, -33, 'camera backs out to the whole bank')
place(whoosh(.9, 300, 3500), 63.9, -34, 'camera glides to elevator B')

# ---- HOOK
place(pop(700, .12), .1, -30, 'title pop')
place(ding(1319, 1.2), .45, -30, 'hall-lantern ding at elevator A')
place(whoosh(.35, 800, 6000), C['hand'] - .15, -29, 'hand shoots into the gap')
place(sting(), C['freeze'] - .02, -21, 'DRAMATIC PAUSE: action-music sting (brass stab + timpani roll)')
place(boom(), C['boom'], -20, 'BOOM hit')
place(spring(), C['boom'] + .05, -26, 'doors spring back open')
place(pop(520, .18), C['eyes'] - .1, -27, 'cartoon eyes pop out')
place(shimmer(1.2, 2500, 9000), C['walls'], -31, 'x-ray sweep through the wall')
place(creak(), C['guardPop'] - .3, -30, 'hatch creaks open')
place(pop(880, .12), C['guardPop'], -32, 'tiny guard pops out')
place(squeal(), C['excuse'] - .3, -32, 'megaphone feedback squeal')
place(click(.8, 900), C['well'] + .55, -31, 'hatch snaps shut')
place(shimmer(1.4, 3000, 10000), C['clever'], -32, 'door edges glow on')
group([C['hug'] - .2, C['hug'] + .15], lambda i: boing(.4), -30, 'heart-eyed "hug" boings')

# ---- SENSOR
place(click(1.2, 1800), C['doorSensor'], -31, 'callout tick: DOOR SENSOR')
group([C['infrared'] - .4 + i * 1.6 / 13 for i in range(9)], lambda i: zap(.1, 2600 + 120 * i), -34, 'infrared beams zap on one by one')
place(beep(2600, .07, 3, .06), C['interrupt'] + .1, -27, 'beam break: sensor alarm chirps')
place(pop(520, .18), C['wait'] - .2, -27, 'eyes pop wide')
place(buzzer(.3, 220), C['stopReopen'] - .05, -32, 'controller STOP')
place(pop(300, .2) + noise(.2, 2000, 9000) * np.exp(-K(.2) / .02), C['congrats'] - .05, -24, 'party popper')
place(shimmer(2.5, 4000, 11000) * .6, C['congrats'], -33, 'confetti flutter')
place(chime((1047, 1319, 1568, 2093), 1.4, .09), C['congrats'] + .3, -27, 'victory fanfare')
place(chime((2093, 2637), .6, .04), C['takeThat'] - .1, -30, 'flex sparkle')

# ---- CURTAIN
group([C['multiple'] - .5 + i * 2.5 / 34 for i in range(0, 34, 2)], lambda i: zap(.08, 2400 + 60 * i), -32, 'light-curtain beams zip on')
place(shimmer(1.6, 1500, 6000), C['curtain'], -32, 'light curtain hums into a sheet')
place(scrape(1.4) * .6, C['middle'] - .4, -32, 'toy ball rolls across the floor')
place(beep(1800, .08, 1), cues['ballPass'], -30, 'low beams catch the ball')
group([C['personDet'], C['suitcaseDet']], lambda i: beep(1400, .1, 2, .05), -27, 'scanner beeps')
group([C['personDet'] + .02, C['suitcaseDet'] + .02], lambda i: thump(.35, 120), -24, 'DETECTED stamps')
place(band(noise(2.1, 300, 2500) * (1 + .5 * np.sin(2 * np.pi * 9 * K(2.1))), 300, 2600) * np.sin(np.pi * K(2.1) / 2.1), 82.3, -31, 'airport-scanner sweep')
group(cues['bagTicks'], lambda i: beep(1200 + 70 * i, .05, 1), -33, 'bag counter ticks (12/12)')
place(beep(900, .14, 3, .05), C['bagsDet'] - .05, -27, 'PLEASE... DETECTED alarm')
place(thump(.4, 110), C['bagsDet'], -22, 'big DETECTED stamp')
place(mix(thump(.3, 160) * .6, .5 * rustle(.3, 7)), 85.55, -29, 'shopping bag plops on the sill')
place(rustle(.5, 8), 86.8, -31, 'bag snatched back up')
place(shimmer(1.8, 900, 4000) * (1 + .5 * np.sin(2 * np.pi * 4 * K(1.8))), C['ghostGuard'] - .5, -29, 'beam-ghost guard materialises')
place(pop(600, .16), C['lunch'] - .5, -28, 'NO LUNCH BREAKS sign pops up')

# ---- BACKUP
place(whoosh(.55, 400, 5000), C['butWait'] - .2, -28, '"But wait!" whoosh')
group([C['slip'] + .1, C['slip'] + .45, C['slip'] + .8], lambda i: tock(392 + 98 * i), -31, 'sneaky pizzicato: umbrella slips between the beams')
place(shimmer(1.2, 2000, 8000), C['monitors'] - .2, -31, 'header cover turns to glass')
place(beep(1600, .06, 2, .1), C['closeC'] - .05, -32, 'controller SENSE')
place(mix(squeal(.3) * .6, thump(.3, 130)), cues['doors']['C']['stops'][0] if cues['doors']['C']['stops'] else C['closeC'] + 1.5, -26, 'leaves pinch the umbrella')
place(groan(1.6), C['resistance'] - .2, -30, 'motor strains against the resistance')
place(buzzer(.4, 260), C['resistance'] + .05, -29, 'STOP warning')
group([C['controller'] + i * .13 for i in range(5)], lambda i: beep(1800 + 300 * (i % 3), .05, 1), -31, 'controller computes: REOPEN')
place(pop(500, .18), C['layer'] - .4, -28, 'safety-plans board pops up')
group(cues['checks'], lambda i: click(1.3, 2200), -33, 'plan check ticks')
group(cues['patTimes'], lambda i: noise(.06, 300, 2500) * np.exp(-K(.06) / .01), -33, 'pocket pats')
place(jingle(), C['keysEnd'] - .25, -27, 'keys jingle on his head')

# ---- TWIST
place(mix(click(.7, 600) * .8, .5 * clack()), C['closeD'] + .05, -30, 'vintage gate latch releases')
place(whoosh(.4, 600, 5000), C['waved'] + .1, -33, 'hand wave')
place(pop(400, .2), C['careLess'] - .2, -28, 'bored eyes pop out')
place(trombone(), C['careLess'] + .35, -27, 'sad trombone: NOT TODAY, HUMAN!')
group([136.2 + i * .45 for i in range(7)], lambda i: tock(1800), -35, 'floor dial ticks as the car leaves')
place(bell(1046, 1.3), C['older'] - 1.3, -30, 'brass arrival bell (car D returns)')
place(mix(squish(.35) * .7, .5 * squeal(.25)), cues['doors']['D']['stops'][0], -25, 'rubber safety edge squishes the cone')
place(mix(click(.6, 500), thump(.25, 120)), cues['doors']['D']['stops'][0] + .3, -29, 'mechanical edge trips: doors reverse')
place(thump(.4, 100), C['never'], -22, 'NEVER! stamp')
group([C['hand2'], C['foot'], C['superhero']], lambda i: whoosh(.25, 1500, 8000), -29, 'cross-out swipes')
place(chime((523, 659, 784, 1047), 1.0, .05), 151.3, -28, 'superhero sting (cape out)')
place(whoosh(.5, 300, 3000), 151.25, -31, 'cape flaps out')
place(mix(click(.9, 1100), thump(.15, 200) * .5), C['buttonPress'] - .05, -24, 'door-open button click')
place(bell(1318, 1.0), C['buttonPress'] + .1, -31, 'vintage car answers with a bell')
place(thump(.35, 120), C['certified'] - .05, -22, 'NOT CERTIFIED stamp')

# ---- PAYOFF
place(whoosh(1.0, 250, 3000), C['payoff'] - .1, -30, 'pull back to the whole bank')
place(thump(.3, 110) * .7, C['because'] - .02, -27, 'THE SECRET: SAFETY SENSORS! lands')
place(shimmer(1.0, 2500, 9000), C['because'] + .15, -32, 'headline shine')
group([C['controllerA'] + .3 + i * .15 for i in range(4)], lambda i: beep(1700 + 250 * (i % 2), .05), -32, 'door controller blips')
place(pop(450, .2), 180.72, -29, 'test dummy pops into the doorway')
place(beep(2400, .07, 3, .06), 182.5, -29, 'beams catch the dummy')
place(shimmer(1.4, 4000, 11000), C['magic'] - .1, -30, '"not magic" sparkle')
place(ratchet(7, .05), C['engineering'] - .05, -28, '"engineering!" ratchet clank')
group([C['friends'] + .2, C['friends'] + .55], lambda i: boing(.35), -33, 'heart-eyes boings')
group([C['friends'] + .9 + i * .21 for i in range(8)], lambda i: click(1.5, 2600) * .5, -34, 'friends tapping their phones')
place(whoosh(1.2, 300, 4500), C['stay'] - .5, -28, 'logo glides in')
place(chime((1047, 1319, 1568, 2093), 2.2, .06), C['syn'] - .3, -21, 'Mr. Syn brand chime')
place(shimmer(1.1, 3000, 11000), C['stay'] + .2, -32, '"STAY CURIOUS" sparkles in')


# ---- detail pass: more sound design ----------------------------------------------------
def slide(f0=1600, f1=500, length=.35):
    k = K(length); f = f0 * (f1 / f0) ** (k / length)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * k / length) ** .5 * (1 + .15 * np.sin(2 * np.pi * 7 * k))
def fwip(length=.18):
    k = K(length); return noise(length, 1200, 7000, .4) * np.sin(np.pi * k / length) ** 2 * (1 - .5 * k / length)
def uitick():
    return mix(click(1.4, 2400) * .6, .4 * plip(1800))
def ping(f=2400, length=.07):
    k = K(length); return np.sin(2 * np.pi * f * k) * np.exp(-k / .018) * np.minimum(1, k / .002)
def far(x, lo=300, hi=2500):
    return band(x, lo, hi) * np.sqrt(np.mean(x ** 2))
# beds: distant lobby murmur (several soft "voices" of band noise with syllabic wobble) + lobby clock in wide shots
mur = np.zeros(N); rm = np.random.default_rng(81)
for v in range(5):
    syl = np.clip(np.sin(2 * np.pi * (3.2 + rm.random() * 2.4) * t + rm.random() * 6) + np.sin(2 * np.pi * (.21 + rm.random() * .3) * t + rm.random() * 6), 0, None)
    mur += band(noise(D + 1, 250, 1800)[:N] * syl, 220, 2000) * (.6 + .4 * rm.random())
mur /= np.sqrt(np.mean(mur ** 2)) + 1e-12
add_bed(mur, np.ones(N), -46, 'distant lobby murmur (people far across the lobby)')
ticks = np.zeros(N)
for s0 in np.arange(0, D, 1.0):
    c = tock(1900) * .7; i0 = int(s0 * SR); ticks[i0:i0 + len(c)] += c[:max(0, N - i0)]
add_bed(ticks, np.clip(win(0, 3.3) + win(161.6, 167.0), 0, 1), -44, 'lobby wall clock ticking (wide shots where the clock is in view)')
# camera transfers: soft air whooshes sized by eye travel (skipped where a designed whoosh already sits)
designed = [C['hand'] - .15, 63.9, 128.7, 155.6, 161.2, C['payoff'] - .1, C['butWait'] - .2, C['waved'] + .1, 151.25, C['stay'] - .5]
tr = [x for x in cues['transfers'] if x['dist'] >= 1.7 and min(abs(x['t0'] - d) for d in designed) > .8]
tms = []
for x in tr:
    L = max(.5, x['t1'] - x['t0'] + .25)
    m = place(whoosh(L, 300, 3200 + 400 * min(4, x['dist'])), x['t0'] - .05, -38 + min(4, x['dist'] / 2), 'camera transfer', log=False)
    if m is not None: tms.append(m)
if tr: events.append(dict(kind='camera transfer whooshes (sized by eye travel)', count=len(tr), first=tr[0]['t0'], last=tr[-1]['t0'], targetReSpeechDb=-36, marginUnderVoiceDb=min(tms) if tms else None))
# UI: every engineering callout draws on with a soft tick (DOOR SENSOR already has one)
group([c for c in cues['callouts'] if abs(c - C['doorSensor']) > .05], lambda i: uitick(), -35, 'callout labels draw on (UI ticks)')
group([C['takeThat'] - .1, C['keysEnd'] - .6, 192.3], lambda i: pop(760 + 90 * i, .14), -33, 'speech bubbles pop up')
group(cues['blinks'], lambda i: plip(1300 + 60 * (i % 3)) * .8, -37, 'cartoon elevator eyes blink')
group([p['t'] for p in cues['heroPoses']], lambda i: fwip(), -37, 'jacket rustle on every hero gesture')
group(cues['walkerSteps'], lambda i: far(step(.7), 150, 2000), -45, 'background walker footsteps (far side of the lobby)')
# beam-break "sensor pings" in time with the ripple rings where the beams hit
pings = [x for a, b in [(49.05, 52.3), (76.3, 79.0), (182.45, 185.2)] for x in np.arange(a, b, 1 / 1.4)]
group(pings, lambda i: ping(2300 + 150 * (i % 2)), -38, 'sensor pings while a body breaks the beams (ripple rings)')
place(beep(1100, .06, 2, .08), C['wait'] - .2, -34, 'header display flips to a red "!"')
place(mix(squish(.3) * .8, .3 * squeal(.2)), 27.45, -32, 'doors squeeze the hero ("world\'s worst hug")')
place(slide(1700, 520, .34), 18.78, -34, 'tiny guard slides back into his hatch')
place(mix(slide(500, 1500, .28) * .7, .4 * pop(900, .1)), 187.75, -33, 'test dummy shrinks away')
place(click(.8, 800), 79.3, -35, 'telescopic suitcase handle clicks down')
place(pop(600, .15), C['edges'] - 1.4, -34, 'traffic cone pops into the doorway')
place(slide(900, 1800, .25) * .7, 149.6, -36, 'cone zips away')
place(whoosh(.25, 1500, 8000), C['engineering'] - .45, -32, 'red strike through MAGIC?')
place(thump(.35, 115), C['engineering'] - .03, -26, 'ENGINEERING! stamp')
group([31.5, 66.2, 97.5, 117.2, 166.2], lambda i: far(ding(1175 - 60 * (i % 2), 1.2), 400, 2600), -43, 'distant elevator arrival dings (other shafts)')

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
