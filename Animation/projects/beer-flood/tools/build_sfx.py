#!/usr/bin/env python3
"""beer-flood sound design: Victorian street ambience, brewery creaks/bubbles,
hoop snap + wooden crack, flood rush/splashes, sombre aftermath shift, and the
comedic end sting on "Nobody ordered seconds!" — all keyed to narration and
the 22-scene cut map. Levels follow the channel recipe: bed x0.40, events
x0.30, duck 0.30, VO x1.0, loudnorm I=-14. Writes delivery/mix.m4a +
delivery/sfx-cues.json."""
import json, math, os, subprocess, sys, wave
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 44100
FPS = 30
DUR = 90.26
TAIL = DUR + 0.6
N = int(TAIL * SR)

BED_GAIN = 0.40
EV_GAIN = 0.30
DUCK = 0.30
VO_GAIN = 1.0

narr = json.load(open(os.path.join(ROOT, 'narration.json')))
segs = narr['segments']
VO_DUR = narr['duration']

rng = np.random.default_rng(1814)
t_axis = np.arange(N) / SR
events = []   # {t, kind, gain}

def T(n):
    return np.arange(n) / SR

def adsr(n, a=0.01, d=0.08, s=0.6, r=0.12, peak=1.0):
    a_n, d_n, r_n = int(a * SR), int(d * SR), int(r * SR)
    s_n = max(0, n - a_n - d_n - r_n)
    env = np.concatenate([
        np.linspace(0, peak, max(1, a_n)),
        np.linspace(peak, peak * s, max(1, d_n)),
        np.full(s_n, peak * s),
        np.linspace(peak * s, 0, max(1, r_n)),
    ])
    return env[:n] if len(env) >= n else np.pad(env, (0, n - len(env)))

def lp(x, cutoff):
    a = math.exp(-2 * math.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a) * x[i] + a * acc
        y[i] = acc
    return y

def hp(x, cutoff):
    return x - lp(x, cutoff)

def bp(x, lo, hi):
    return hp(lp(x, hi), lo)

def place(mix, sig, t, gain=1.0):
    i = int(t * SR)
    if i >= len(mix) or i < 0:
        return
    seg = sig[:len(mix) - i]
    mix[i:i + len(seg)] += seg * gain

def noise(n):
    return rng.standard_normal(n)

# ---------------- foley voices ----------------
def rumble(dur=2.2, f0=38, f1=24, growl=0.5):
    n = int(dur * SR)
    tt = T(n)
    f = f0 + (f1 - f0) * (tt / dur)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * 0.8 + np.sin(ph * 2 + 1) * 0.3
    s += lp(noise(n), 90) * growl
    return s * adsr(n, 0.25, 0.3, 0.75, dur * 0.45, peak=1.0)

def hooves(count=6, step=0.28):
    n = int(count * step * SR + 0.2 * SR)
    out = np.zeros(n)
    for i in range(count):
        k = int(i * step * SR)
        m = int(0.12 * SR)
        tt = T(m)
        clip = (np.sin(2 * np.pi * 190 * tt) * 0.6 + bp(noise(m), 500, 2400) * 0.7)
        clip *= adsr(m, 0.002, 0.1, 0, 0.02, peak=1.0)
        out[k:k + m] += clip * (0.8 if i % 2 == 0 else 0.55)
    return out * 0.8

def creak(dur=0.7, f0=70, f1=170):
    n = int(dur * SR)
    tt = T(n)
    u = tt / dur
    f = f0 * (f1 / f0) ** u
    s = np.sin(2 * np.pi * np.cumsum(f) / SR)
    s += 0.4 * np.sin(4 * np.pi * np.cumsum(f) / SR + 0.6)
    wob = 1 + 0.25 * np.sin(2 * np.pi * 11 * tt)
    return s * wob * adsr(n, 0.08, 0.2, 0.7, 0.3, peak=0.9) * 0.7

def bubbles(dur=3.0, rate=9):
    n = int(dur * SR)
    out = np.zeros(n)
    count = int(dur * rate)
    for i in range(count):
        k = int((i / rate + rng.random() * 0.12) * SR)
        m = int(0.09 * SR)
        f = 320 + rng.random() * 700
        tt = T(m)
        p = np.sin(2 * np.pi * f * tt * (1 + 1.4 * tt / 0.09))
        p *= adsr(m, 0.004, 0.06, 0, 0.02, peak=1.0)
        if k + m < n:
            out[k:k + m] += p * 0.5
    return out

def metal_tension(dur=1.7):
    n = int(dur * SR)
    tt = T(n)
    u = tt / dur
    f = 420 * (1 + 1.6 * u ** 1.4)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.5
    s += np.sin(2 * np.pi * np.cumsum(f * 1.011) / SR + 1.3) * 0.4
    s += bp(noise(n), 2200, 6500) * 0.35
    shimmer = 1 + 0.3 * np.sin(2 * np.pi * 7 * tt)
    return s * shimmer * (u ** 1.7) * adsr(n, 0.1, 0.1, 1.0, 0.12, peak=1.0) * 0.85

def snap_metal():
    n = int(0.35 * SR)
    tt = T(n)
    click = hp(noise(n), 3000) * np.exp(-tt * 55)
    ring = np.sin(2 * np.pi * 2600 * tt) * np.exp(-tt * 24) * 0.6
    ring += np.sin(2 * np.pi * 3900 * tt + 1) * np.exp(-tt * 30) * 0.4
    body = np.sin(2 * np.pi * 130 * tt) * np.exp(-tt * 18) * 0.7
    return (click * 1.1 + ring + body) * 0.95

def wood_crack(big=1.0):
    n = int(0.9 * SR)
    tt = T(n)
    burst = bp(noise(n), 300, 3600) * np.exp(-tt * 16)
    split = bp(noise(n), 900, 5200) * np.exp(-tt * 7) * 0.6
    thump = np.sin(2 * np.pi * (90 * np.exp(-tt * 5) + 34) * tt) * np.exp(-tt * 9)
    return (burst * 1.1 + split + thump * 1.3) * big

def trickle(dur=1.7):
    n = int(dur * SR)
    tt = T(n)
    s = bp(noise(n), 900, 5200) * 0.35
    # drips
    for _ in range(int(dur * 6)):
        k = int(rng.random() * (n - 600))
        m = 500
        f = 900 + rng.random() * 900
        d = np.sin(2 * np.pi * f * T(m)) * np.exp(-T(m) * 40) * 0.5
        s[k:k + m] += d
    return s * adsr(n, 0.1, 0.2, 0.8, 0.4, peak=0.8)

def rush(dur, level=1.0, brown=0.75):
    n = int(dur * SR)
    x = noise(n)
    y = lp(x, 520)
    y = y * brown + bp(x, 500, 3000) * (1 - brown)
    env = np.ones(n)
    a = int(min(0.6, dur * 0.2) * SR)
    env[:a] = np.linspace(0, 1, a)
    env[-a:] = np.linspace(1, 0, a)
    churn = 1 + 0.35 * np.sin(2 * np.pi * 1.7 * T(n)) + 0.2 * np.sin(2 * np.pi * 0.6 * T(n) + 2)
    return y * env * churn * level

def splash(dur=0.8, big=1.0):
    n = int(dur * SR)
    tt = T(n)
    s = bp(noise(n), 700, 6000) * np.exp(-tt * 9) * big
    for _ in range(int(8 * big)):
        k = int(rng.random() * (n - 400))
        m = 380
        f = 1100 + rng.random() * 1400
        d = np.sin(2 * np.pi * f * T(m)) * np.exp(-T(m) * 55) * 0.4
        s[k:k + m] += d
    low = np.sin(2 * np.pi * 70 * tt) * np.exp(-tt * 12) * 0.5
    return (s + low) * big

def knock(dur=0.25, f=160):
    n = int(dur * SR)
    tt = T(n)
    return (np.sin(2 * np.pi * f * tt) + 0.5 * bp(noise(n), 400, 2600)) * np.exp(-tt * 22)

def wind(dur, level=0.5):
    n = int(dur * SR)
    s = lp(noise(n), 380)
    swell = 1 + 0.5 * np.sin(2 * np.pi * 0.16 * T(n) + 1)
    return s * swell * level

def party_blower(dur=0.35):
    n = int(dur * SR)
    tt = T(n)
    f = 560 + 300 * np.sin(2 * np.pi * 9 * tt)
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.4
    s += bp(noise(n), 1600, 4200) * 0.3
    return s * adsr(n, 0.02, 0.1, 0.7, 0.12, peak=0.8)

def sting_comedy():
    """slide whistle up + ba-dum + sparkle — on 'Nobody ordered seconds!'"""
    n = int(1.5 * SR)
    out = np.zeros(n)
    # slide whistle
    m = int(0.5 * SR)
    tt = T(m)
    f = 500 * (1500 / 500) ** (tt / (m / SR))
    slide = np.sin(2 * np.pi * np.cumsum(f) / SR) * adsr(m, 0.03, 0.1, 0.85, 0.15, peak=0.7)
    out[:m] += slide
    # ba-dum
    for i, (fb, at) in enumerate([(170, 0.45), (120, 0.68)]):
        k = int(at * SR)
        mm = int(0.4 * SR)
        t2 = T(mm)
        tom = (np.sin(2 * np.pi * fb * t2 * (1 + 0.7 * np.exp(-t2 * 18)))
               * np.exp(-t2 * 9)) * 0.9
        out[k:k + mm] += tom
    # sparkle
    k = int(1.0 * SR)
    mm = int(0.5 * SR)
    t3 = T(mm)
    spark = sum(np.sin(2 * np.pi * f * t3) for f in (1975, 2637, 3520)) / 3
    spark *= np.exp(-t3 * 7) * 0.5
    out[k:k + mm] += spark
    return out * 0.9

def boing(dur=0.55):
    n = int(dur * SR)
    tt = T(n)
    f = 240 * (1 + 2.2 * np.abs(np.sin(2 * np.pi * 4.5 * tt)) * np.exp(-tt * 3))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 5)
    return s * 0.8

def paper_whoosh(dur=0.5):
    n = int(dur * SR)
    tt = T(n)
    s = bp(noise(n), 1200, 7000) * np.exp(-tt * 7)
    return s * 0.8

def ding(dur=0.9, f=1175.0):
    n = int(dur * SR)
    tt = T(n)
    s = np.sin(2 * np.pi * f * tt + 3.5 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt * 6))
    return s * np.exp(-tt * 4.5) * 0.8

def sneak_pluck(f=110, dur=0.4):
    n = int(dur * SR)
    tt = T(n)
    s = (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * f * 2 * tt)) * np.exp(-tt * 9)
    return s * 0.8

def sombre_boom(dur=2.4):
    n = int(dur * SR)
    tt = T(n)
    s = np.sin(2 * np.pi * 33 * tt) * np.exp(-tt * 1.4)
    s += lp(noise(n), 140) * np.exp(-tt * 1.1) * 0.4
    return s * 0.8

# ---------------- events (narration + visual anchors) ----------------
EV = np.zeros(N)
def ev(t, sig, gain=1.0, kind='fx'):
    place(EV, sig, t, gain)
    events.append({'t': round(t, 2), 'kind': kind, 'gain': round(gain, 3)})

# — opening: quiet street ambience + distant hooves + nightmare rumble —
ev(0.0, wind(6.2, 0.4), 0.5, 'street-ambience')
ev(0.45, hooves(5, 0.30), 0.5, 'horse-hooves')
ev(2.2, hooves(3, 0.34), 0.3, 'horse-hooves-far')
ev(8.5, rumble(2.6, 40, 26, 0.6), 0.9, 'deep-rumble')
ev(10.6, splash(1.0, 0.5), 0.5, 'wave-crash-far')

# — brewery: creaks, bubbles, metallic tension —
ev(16.9, wind(4.0, 0.25), 0.4, 'brewery-room')
ev(17.2, creak(0.8, 60, 140), 0.7, 'wood-creak')
ev(18.9, creak(0.6, 80, 160), 0.5, 'wood-creak')
ev(17.0, bubbles(3.6, 8), 0.55, 'beer-bubbles')
ev(21.5, creak(0.7, 65, 150), 0.5, 'wood-creak')
ev(22.1, bubbles(2.2, 7), 0.4, 'beer-bubbles')
ev(24.5, rumble(2.0, 44, 30, 0.5), 0.85, 'deep-rumble')
ev(24.9, creak(0.9, 55, 175), 0.8, 'wood-creak')
ev(26.3, creak(1.0, 50, 190), 0.9, 'wood-creak')
ev(27.0, metal_tension(1.95), 0.95, 'metal-tension')

# — the failure: SNAP + massive wooden crack + debris —
ev(28.95, snap_metal(), 1.15, 'hoop-snap')
ev(29.0, wood_crack(1.25), 1.2, 'wood-crack')
ev(29.3, knock(0.3, 210), 0.7, 'debris')
ev(29.6, knock(0.26, 170), 0.55, 'debris')
ev(30.3, trickle(1.6), 0.6, 'small-leak')

# — the burst + chain reaction —
ev(31.64, wood_crack(1.5), 1.35, 'vat-burst')
ev(31.7, splash(1.2, 1.1), 1.0, 'beer-splash')
ev(31.64, rush(4.6, 0.5), 0.8, 'rush')
ev(36.45, wood_crack(1.0), 1.0, 'vat-fall')
ev(36.5, splash(0.9, 0.8), 0.8, 'beer-splash')
ev(37.65, wood_crack(1.05), 1.0, 'vat-fall')
ev(37.7, splash(0.9, 0.8), 0.8, 'beer-splash')
ev(38.5, knock(0.3, 150), 0.6, 'debris')

# — street flood: rushing liquid, splashes, door hit —
ev(39.5, rush(10.5, 0.62), 1.0, 'flood-rush')
ev(40.2, splash(1.0, 0.9), 0.85, 'beer-splash')
ev(43.0, splash(0.8, 0.7), 0.7, 'beer-splash')
ev(44.3, wind(4.6, 0.35), 0.5, 'street-ambience')
ev(45.5, knock(0.24, 190), 0.5, 'debris')
ev(47.15, splash(1.3, 1.3), 1.25, 'door-tsunami')
ev(48.3, splash(0.8, 0.6), 0.6, 'beer-splash')

# — party blips before the turn —
ev(56.4, party_blower(0.34), 0.55, 'party-blower')
ev(57.7, party_blower(0.3), 0.45, 'party-blower')

# — sombre: quiet boom + aftermath work sounds —
ev(60.4, sombre_boom(), 0.7, 'sombre-boom')
ev(64.9, wind(5.4, 0.2), 0.4, 'aftermath-wind')
ev(66.5, creak(1.2, 45, 90), 0.5, 'cart-creak')
ev(67.4, knock(0.3, 130), 0.45, 'bucket-thunk')
ev(68.6, knock(0.28, 140), 0.4, 'bucket-thunk')

# — legacy: newspaper + ding + sneaky barrels —
ev(70.66, paper_whoosh(0.55), 0.8, 'paper-whoosh')
ev(71.6, ding(0.9), 0.5, 'headline-ding')
ev(74.3, wind(3.6, 0.18), 0.35, 'night-street')
ev(74.5, sneak_pluck(98, 0.45), 0.5, 'sneak-pluck')
ev(75.4, sneak_pluck(123, 0.4), 0.45, 'sneak-pluck')
ev(76.6, sneak_pluck(110, 0.5), 0.5, 'sneak-pluck')

# — callback rumble + finale —
ev(79.5, rumble(2.0, 38, 26, 0.5), 0.7, 'deep-rumble')
ev(82.5, rumble(1.6, 38, 28, 0.45), 0.55, 'deep-rumble')
ev(84.0, rush(2.7, 0.5), 0.75, 'flood-rush')
ev(85.75, sting_comedy(), 1.1, 'comedy-sting')
ev(86.85, boing(0.55), 0.7, 'logo-boing')

# — pass-2 insert shots —
ev(10.75, paper_whoosh(0.4), 0.55, 'calendar-flip')          # 1814 page turns
ev(15.4, creak(0.6, 70, 130), 0.45, 'sign-creak')            # MEUX sign swings
ev(19.2, bubbles(2.0, 9), 0.5, 'gauge-bubbles')              # sight-glass insert
ev(23.4, knock(0.18, 320), 0.6, 'stamp-thud')                # ledger stamp
ev(42.2, splash(0.9, 0.8), 0.75, 'rush-splash')              # floodRush spray
ev(54.4, party_blower(0.22), 0.4, 'umbrella-pop')            # resident ducked
ev(68.2, splash(0.5, 0.45), 0.5, 'bucket-splash')            # bucket brigade
ev(70.8, knock(0.3, 140), 0.7, 'press-clank')                # printing press
ev(71.5, knock(0.3, 160), 0.6, 'press-clank')
ev(72.1, paper_whoosh(0.5), 0.6, 'paper-rustle')             # headline lands
ev(72.7, ding(0.9), 0.45, 'headline-ding-2')
ev(76.7, paper_whoosh(0.45), 0.5, 'map-rustle')              # engraved map
ev(80.6, creak(0.7, 60, 120), 0.5, 'pub-sign-creak')         # Drowned Rat swings
ev(82.4, knock(0.2, 260), 0.45, 'plaque-tap')                # memorial plaque

# ---------------- music bed ----------------
BED = np.zeros(N)
BPM = 138
SPB = 60.0 / BPM
ROOT_HZ = 146.83  # D3

def marimba(f, dur=0.24, g=1.0):
    n = int(dur * SR)
    tt = T(n)
    s = (np.sin(2 * np.pi * f * tt) * 0.7
         + np.sin(2 * np.pi * f * 4 * tt) * 0.25 * np.exp(-tt * 22)
         + np.sin(2 * np.pi * f * 9.2 * tt) * 0.1 * np.exp(-tt * 30))
    return s * np.exp(-tt * 7.5) * g

def bass(f, dur=0.42, g=1.0):
    n = int(dur * SR)
    tt = T(n)
    s = np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * f * 2 * tt)
    return s * adsr(n, 0.006, 0.1, 0.5, 0.16, peak=1.0) * g

def hat(g=0.3):
    n = int(0.07 * SR)
    return hp(noise(n), 6500) * np.exp(-T(n) * 60) * g

def kick(g=0.8):
    n = int(0.24 * SR)
    tt = T(n)
    f = 120 * np.exp(-tt * 16) + 45
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 12) * g

def pad(f, dur, g=0.5):
    n = int(dur * SR)
    tt = T(n)
    s = (np.sin(2 * np.pi * f * tt)
         + 0.6 * np.sin(2 * np.pi * f * 1.005 * tt + 1)
         + 0.35 * np.sin(2 * np.pi * f * 2 * tt + 2))
    return s * adsr(n, 0.6, 0.8, 0.75, dur * 0.4, peak=1.0) * g

# scale: D minor-ish playful (D F G A C)
PENTA = [0, 3, 5, 7, 10]

def section_playful(t0, t1, energy=1.0, root=ROOT_HZ):
    """marimba arp + bass + hats"""
    t = t0
    i = 0
    while t < t1 - 0.05:
        step = SPB / 2
        if t + step > t1:
            break
        deg = PENTA[(i * 3 + (i // 8) * 2) % len(PENTA)]
        octv = 2 if (i // 8) % 3 == 2 else 1
        f = root * (2 ** (deg / 12)) * octv
        if i % 2 == 0:
            place(BED, marimba(f, 0.26, 0.5 * energy), t, 1.0)
        if i % 4 == 0:
            place(BED, bass(root / 2 * (2 ** (PENTA[(i // 4) % 5] / 12)), 0.4, 0.65 * energy), t, 1.0)
        if i % 2 == 1:
            place(BED, hat(0.22 * energy), t, 1.0)
        if i % 4 == 0:
            place(BED, kick(0.5 * energy), t, 1.0)
        t += step
        i += 1

def section_tension(t0, t1, root=ROOT_HZ * 0.891):  # C# area, minor feel
    place(BED, pad(root, t1 - t0, 0.34), t0, 1.0)
    place(BED, pad(root * 1.189, t1 - t0, 0.2), t0, 1.0)
    t = t0
    i = 0
    while t < t1 - 0.05:
        if i % 4 == 0:
            place(BED, bass(root / 2, 0.5, 0.5), t, 1.0)
        if i % 2 == 0:
            place(BED, marimba(root * (2 ** (PENTA[(i // 2) % 5] / 12)), 0.2, 0.34), t, 1.0)
        if i % 4 == 2:
            place(BED, hat(0.14), t, 1.0)
        t += SPB / 2
        i += 1

def section_sombre(t0, t1):
    """quiet, serious: slow minor pad + soft low piano-ish notes, no percussion"""
    root = 110.0  # A2
    place(BED, pad(root, t1 - t0, 0.30), t0, 1.0)
    place(BED, pad(root * 1.189, t1 - t0, 0.16), t0, 1.0)
    place(BED, pad(root * 1.498, t1 - t0, 0.10), t0, 1.0)
    # sparse melody (D E F E …)
    mel = [(0.0, 220.0), (2.6, 261.6), (5.2, 233.1), (7.8, 220.0),
           (10.4, 196.0), (13.0, 207.7), (15.4, 220.0)]
    for off, f in mel:
        t = t0 + off
        if t < t1:
            n = int(min(2.4, t1 - t) * SR)
            if n > 1000:
                tt = T(n)
                s = (np.sin(2 * np.pi * f * tt) * 0.55
                     + np.sin(2 * np.pi * f * 2 * tt) * 0.15) * np.exp(-tt * 1.6)
                place(BED, s, t, 0.55)

# section map (scene times from direction/timing.js)
section_playful(0.0, 16.76, energy=0.85)          # curious opening
section_playful(16.76, 24.48, energy=0.95)        # brewery
section_tension(24.48, 31.64)                     # disaster strikes
section_playful(31.64, 49.13, energy=1.1, root=ROOT_HZ * 1.122)  # driving flood
section_playful(49.13, 59.62, energy=1.0)         # neighbourhood
section_sombre(59.62, 78.14)                      # respectful: quieter + serious
section_playful(78.14, 85.7, energy=0.95)         # joke callback
# 85.7 → sting owns the audio; bed stops (silence under the punchline)
place(BED, pad(ROOT_HZ * 1.498, 3.4, 0.42), 86.66, 1.0)   # endcard resolve
place(BED, pad(ROOT_HZ * 1.122, 3.4, 0.3), 86.66, 1.0)

# ---------------- DUCK + MIX ----------------
gate = np.zeros(N)
for a, b in segs:
    i0, i1 = int(a * SR), min(N, int(b * SR))
    gate[i0:i1] = 1.0
k = int(0.12 * SR)
gate = np.convolve(gate, np.ones(k) / k, mode='same')
gate = np.clip(gate, 0, 1)

bed_sig = BED * BED_GAIN * (DUCK + (1 - DUCK) * (1 - gate))
ev_sig = EV * EV_GAIN * (DUCK + (1 - DUCK) * (1 - gate))
mix = bed_sig + ev_sig

with wave.open(os.path.join(ROOT, 'delivery/voiceover.wav'), 'rb') as f:
    vo = np.frombuffer(f.readframes(f.getnframes()), dtype=np.int16).astype(np.float64) / 32768.0
mix[:len(vo)] += vo * VO_GAIN

peak = np.max(np.abs(mix)) + 1e-9
if peak > 0.97:
    mix = np.tanh(mix / peak * 1.4) / np.tanh(1.4) * 0.97
mix = mix / (np.max(np.abs(mix)) + 1e-9) * 0.94

raw_path = os.path.join(ROOT, 'delivery/_mix_raw.wav')
with wave.open(raw_path, 'wb') as f:
    f.setnchannels(1)
    f.setsampwidth(2)
    f.setframerate(SR)
    f.writeframes((mix * 32767).astype(np.int16).tobytes())

mix_path = os.path.join(ROOT, 'delivery/mix.m4a')
FF = os.environ.get('FFMPEG_PATH', os.path.join(
    os.path.dirname(os.path.dirname(os.path.dirname(ROOT))),
    'node_modules/@ffmpeg-installer/linux-x64/ffmpeg'))
cmd = [FF, '-y', '-loglevel', 'error', '-i', raw_path,
       '-af', 'loudnorm=I=-14:TP=-3:LRA=11',
       '-c:a', 'aac', '-b:a', '192k', mix_path]
r = subprocess.run(cmd, capture_output=True, text=True)
if r.returncode != 0:
    print('ffmpeg failed:', r.stderr, file=sys.stderr)
    sys.exit(1)
os.remove(raw_path)

cues = {'bed': {'gain': BED_GAIN, 'duck': DUCK},
        'events': {'gain': EV_GAIN, 'duck': DUCK},
        'vo': {'gain': VO_GAIN},
        'cues': events}
with open(os.path.join(ROOT, 'delivery/sfx-cues.json'), 'w') as f:
    json.dump(cues, f, indent=1)

probe = subprocess.run([FF, '-hide_banner', '-i', mix_path, '-af',
                        'volumedetect', '-f', 'null', '-'],
                       capture_output=True, text=True)
vol = [ln for ln in probe.stderr.splitlines() if 'mean_volume' in ln or 'max_volume' in ln]
print(json.dumps({'mix': mix_path, 'events': len(events),
                  'duration': round(len(mix) / SR, 2), 'vol': vol}, indent=1))
