#!/usr/bin/env python3
"""war-bonds sound design v2: cartoon foley + scene-cut whooshes + section-aware playful bed."""
import json, math, os, wave
import numpy as np

SR = 44100
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DUR = 115.11
N = int(SR * DUR)
rng = np.random.default_rng(1943)

def T(n): return np.arange(n) / SR

def adsr(n, a=0.005, d=0.08, s=0.6, r=0.1, peak=1.0):
    a_n, d_n, r_n = int(a * SR), int(d * SR), int(r * SR)
    s_n = max(0, n - a_n - d_n - r_n)
    env = np.concatenate([
        np.linspace(0, peak, max(1, a_n)),
        np.linspace(peak, peak * s, max(1, d_n)),
        np.full(s_n, peak * s),
        np.linspace(peak * s, 0, max(1, r_n)),
    ])
    return env[:n] if len(env) >= n else np.pad(env, (0, n - len(env)))

def osc(freq, n, kind='sine'):
    ph = 2 * np.pi * freq * T(n)
    if kind == 'sine': return np.sin(ph)
    if kind == 'tri': return 2 / np.pi * np.arcsin(np.sin(ph))
    if kind == 'saw': return 2 * (ph / (2 * np.pi) % 1) - 1
    if kind == 'square': return np.sign(np.sin(ph))
    if kind == 'noise': return rng.standard_normal(n)
    raise ValueError(kind)

def lp(x, cutoff):
    a = math.exp(-2 * math.pi * cutoff / SR)
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)):
        acc = (1 - a) * x[i] + a * acc
        y[i] = acc
    return y

def hp(x, cutoff): return x - lp(x, cutoff)

def place(mix, sig, t, gain=1.0):
    i = int(t * SR)
    if i >= len(mix) or i < 0: return
    seg = sig[:len(mix) - i]
    mix[i:i + len(seg)] += seg * gain

# ——— foley voices ———
def coin(pitch=1.0):
    n = int(0.16 * SR); t = T(n)
    s = np.sin(2 * np.pi * 988 * pitch * t) * 0.6 + np.sin(2 * np.pi * 1319 * pitch * t) * 0.4
    return s * adsr(n, 0.002, 0.14, 0, 0.01, 0.8)

def ding(dur=0.9, f=1175.0):
    n = int(dur * SR); t = T(n)
    s = np.sin(2 * np.pi * f * t + 3.5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6))
    return s * np.exp(-t * 4.5) * 0.8

def whoosh(dur=0.5, up=True):
    n = int(dur * SR)
    noise = rng.standard_normal(n)
    sweep = np.linspace(300, 5200, n) if up else np.linspace(5200, 300, n)
    out = np.empty(n); acc = 0.0
    for i in range(n):
        a = math.exp(-2 * math.pi * sweep[i] / SR)
        acc = (1 - a) * noise[i] + a * acc
        out[i] = acc
    return out * adsr(n, 0.03, 0.2, 0.7, 0.2, 0.9) * 1.6

def slide(dur=0.45, f0=900, f1=300):
    n = int(dur * SR); t = T(n)
    f = f0 * (f1 / f0) ** (t / dur)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * adsr(n, 0.02, 0.1, 0.8, 0.15, 0.6)

def thump(dur=0.28, f0=140.0, f1=48.0):
    n = int(dur * SR); t = T(n)
    f = f0 * (f1 / f0) ** (t / dur)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 12) * 1.1

def pop(dur=0.14, f=520.0):
    n = int(dur * SR); t = T(n)
    f_s = f * 0.35 ** (t / dur)
    ph = 2 * np.pi * np.cumsum(f_s) / SR
    return np.sin(ph) * np.exp(-t * 22) * 0.9

def boing(dur=0.5, f=340.0):
    n = int(dur * SR); t = T(n)
    mod = 180 * np.exp(-t * 5) * np.sin(2 * np.pi * 6 * t)
    ph = 2 * np.pi * np.cumsum(f + mod) / SR
    return np.sin(ph) * np.exp(-t * 5) * 0.8

def honk(dur=0.34):
    n = int(dur * SR)
    s = osc(311, n, 'square') * 0.5 + osc(392, n, 'square') * 0.5 + osc(155, n, 'saw') * 0.3
    return lp(s, 2400) * adsr(n, 0.01, 0.05, 0.9, 0.08, 0.7)

def buzzer(dur=0.4):
    n = int(dur * SR); t = T(n)
    s = osc(110, n, 'square') * (1 + 0.9 * np.sign(np.sin(2 * np.pi * 14 * t)))
    return lp(s, 1600) * adsr(n, 0.01, 0.05, 0.85, 0.1, 0.55)

def bell(dur=0.8, f=880.0): return ding(dur, f)

def clap(dur=0.3):
    n = int(dur * SR)
    burst = hp(rng.standard_normal(n), 1200) * np.exp(-T(n) * 18)
    return (burst + np.roll(burst, int(0.03 * SR)) * 0.6) * 0.8

def stamp(dur=0.22):
    n = int(dur * SR); t = T(n)
    noise = lp(rng.standard_normal(n), 900) * np.exp(-t * 30)
    return noise * 0.9 + thump(dur, 190, 70) * 0.8

def page(dur=0.35):
    n = int(dur * SR); t = T(n)
    crackle = hp(rng.standard_normal(n), 2500)
    amp = lp((rng.random(n) > 0.985).astype(float), 60)
    return crackle * amp * np.exp(-t * 4) * 3.0

def punch(dur=0.4):
    n = int(dur * SR); t = T(n)
    noise = lp(rng.standard_normal(n), 2200) * np.exp(-t * 24)
    return noise * 1.2 + thump(dur, 220, 55) * 1.2

def riser(dur=1.1, f0=220, f1=1400):
    n = int(dur * SR); t = T(n)
    f = f0 * (f1 / f0) ** (t / dur)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = 0.6 * np.sin(ph) + 0.2 * rng.standard_normal(n)
    s = s * (t / dur) ** 1.5
    noise = hp(rng.standard_normal(n), 800) * (t / dur) ** 3 * 0.5
    return (s + noise) * 0.9

def sparkle():
    s = np.zeros(int(0.5 * SR))
    for k, f in enumerate([1568, 2093, 2637, 3136]):
        seg = ding(0.4, f) * (0.8 ** k)
        off = int(k * 0.045 * SR)
        s[off:off + len(seg)] += seg[:len(s) - off]
    return s * 0.7

def gong(dur=2.4):
    n = int(dur * SR); t = T(n)
    s = sum(np.sin(2 * np.pi * f * t) * a for f, a in
            [(196, 1), (294, 0.6), (392, 0.45), (588, 0.3), (784, 0.2)])
    return s * np.exp(-t * 1.6) * 0.55

def woodblock():
    n = int(0.09 * SR); t = T(n)
    return (np.sin(2 * np.pi * 1250 * t) + 0.5 * np.sin(2 * np.pi * 2400 * t)) * np.exp(-t * 60) * 0.8

def xylo(f=880, dur=0.28):
    n = int(dur * SR); t = T(n)
    s = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 3.1 * t) * np.exp(-t * 24)
    return s * np.exp(-t * 14) * 0.7

def xylo_run(base=523, steps=6, step_dur=0.07):
    out = np.zeros(int(steps * step_dur * SR + 0.3 * SR))
    for i in range(steps):
        f = base * 2 ** (i * 2 / 12)
        s = xylo(f, 0.26)
        off = int(i * step_dur * SR)
        out[off:off + len(s)] += s[:len(out) - off]
    return out * 0.75

def slide_whistle(dur=0.5, up=True):
    return slide(dur, 500 if up else 1400, 1400 if up else 500)

def tom(dur=0.25, f0=200, f1=90): return thump(dur, f0, f1) * 0.9

def shaker(dur=0.12):
    n = int(dur * SR)
    return hp(rng.standard_normal(n), 5000) * np.exp(-T(n) * 50) * 0.5

def crowd_yay(dur=0.9):
    n = int(dur * SR); t = T(n)
    # band-limited noise swell + vowel-ish formants
    noise = rng.standard_normal(n)
    formant = lp(hp(noise, 500), 2600)
    wob = 1 + 0.25 * np.sin(2 * np.pi * 6 * t)
    env = adsr(n, 0.08, 0.2, 0.7, 0.35, 1)
    return formant * env * wob * 0.9

def engine(dur):
    n = int(dur * SR); t = T(n)
    rumble = lp(osc(62, n, 'saw'), 400) * 0.8
    chug = (np.sin(2 * np.pi * 62 * t) > 0.7).astype(float) * 0.4
    wob = 1 + 0.15 * np.sin(2 * np.pi * 7 * t)
    return (rumble + chug) * wob * adsr(n, 0.3, 0.2, 0.9, 0.6, 0.5)

def typewriter():
    n = int(0.08 * SR); t = T(n)
    click = hp(rng.standard_normal(n), 3000) * np.exp(-t * 80)
    return click * 0.7 + thump(0.06, 400, 200) * 0.3

def register_cha():
    # cash register: bell + drawer thump
    n = int(0.5 * SR)
    s = ding(0.4, 1568) * 0.7
    off = int(0.05 * SR)
    s2 = thump(0.2, 220, 90) * 0.8
    out = np.zeros(n)
    out[:len(s)] += s
    out[off:off + len(s2)] += s2[:n - off]
    return out

def choir(dur=2.0, root=261.6):
    n = int(dur * SR); t = T(n)
    s = sum(np.sin(2 * np.pi * root * m * t + 0.3 * np.sin(2 * np.pi * 4.5 * t))
            for m in [1, 1.5, 2, 3]) / 4
    return s * adsr(n, 0.4, 0.3, 0.8, 0.9, 0.45)

def chord(freqs, dur, kind='tri', a=0.02, r=0.3, peak=0.5):
    n = int(dur * SR)
    s = sum(osc(f, n, kind) for f in freqs) / len(freqs)
    return s * adsr(n, a, 0.1, 0.75, r, peak)

def fanfare(dur=1.6, root=261.6):
    n = int(dur * SR); t = T(n)
    s = np.zeros(n)
    for i, mult in enumerate([1, 1.25, 1.5, 2]):
        off = int(i * 0.12 * SR)
        seg_n = n - off
        if seg_n <= 0: break
        tone = osc(root * mult, seg_n, 'saw') * adsr(seg_n, 0.01, 0.05, 0.8, 0.25, 0.4)
        s[off:] += tone
    return lp(s, 3200) * 0.8

# ——— events fitted to the 29-scene picture ———
SCENE_STARTS = [0, 4.6, 8.6, 11.2, 13.1, 19.4, 23.5, 27.4, 31.0, 36.4,
                41.0, 47.0, 52.5, 57.4, 60.0, 61.4, 66.0, 68.7, 69.7, 76.0,
                79.4, 82.1, 86.5, 90.6, 95.4, 99.8, 101.3, 104.5, 110.45]
POPS_T = [8.7, 11.4, 43.5, 68.7, 71.3, 99.8, 103.1]

events = []
def ev(t, kind, g=0.8): events.append((round(t, 3), kind, g))

# cold open + gags
ev(0.5, 'coin', 0.8); ev(0.15, 'chime', 0.4)
ev(4.7, 'swish', 0.6); ev(5.5, 'pop', 0.7); ev(6.4, 'swish', 0.5); ev(7.2, 'ding', 0.5)
ev(11.35, 'sparkle', 0.7); ev(11.8, 'slide_up', 0.5)
# war bill / fleet
ev(13.1, 'boom', 1.0); ev(14.3, 'horn', 0.7); ev(15.5, 'prop', 0.6)
ev(19.6, 'swish', 0.5); ev(20.4, 'prop', 0.6); ev(21.2, 'tread', 0.75)
for i, tt in enumerate([19.9, 20.6, 21.4, 22.1, 22.8]): ev(tt, 'tick', 0.55)
ev(23.6, 'slam', 0.95); ev(24.0, 'ding', 0.7); ev(24.5, 'sparkle', 0.5)
# iou
ev(27.5, 'page', 0.6); ev(28.0, 'ding', 0.5)
for i in range(3): ev(28.2 + i * 0.4, 'zip', 0.55)
ev(29.6, 'register', 0.7)
# problem / piggy
ev(31.1, 'boing', 0.85); ev(32.0, 'pop', 0.5); ev(33.2, 'slide_dn', 0.45)
for i in range(3): ev(37.2 + i * 0.5, 'coin', 0.7)
ev(38.8, 'crinkle', 0.55); ev(38.2, 'sad', 0.6)
# stamps
ev(41.1, 'page', 0.8); ev(41.6, 'ding', 0.5)
for tt in [42.4, 44.6, 46.4]: ev(tt, 'swish', 0.4)
for i in range(8): ev(47.6 + i * 0.55, 'stamp', 0.7)
for tt in [49.8, 51.0]: ev(tt, 'ding', 0.45)
# challenge / bicycle / war
ev(52.6, 'whoosh', 0.65); ev(54.4, 'zip', 0.55); ev(55.2, 'ding', 0.5)
ev(57.5, 'bell', 0.6); ev(57.6, 'bell', 0.45); ev(58.5, 'buzzer', 0.95)
ev(58.7, 'slide_dn', 0.6); ev(60.1, 'honk', 0.85); ev(60.45, 'boom', 0.6)
# schools / pennies / crazy
ev(61.6, 'bell', 0.75); ev(62.1, 'ding', 0.5)
for i in range(8): ev(66.6 + i * 0.3, 'coin', 0.55)
ev(67.8, 'clap', 0.9); ev(67.9, 'crowd', 0.6)
ev(68.35, 'riser_s', 0.9); ev(68.7, 'pop', 1.0); ev(68.72, 'boom', 0.75)
# jeeps
ev(69.8, 'pop', 0.9); ev(70.4, 'honk', 0.7); ev(71.4, 'zip', 0.5)
ev(73.5, 'engine', 0.75)
for tt in [77.0, 78.0, 78.8]: ev(tt, 'honk', 0.7)
ev(79.5, 'swish', 0.6); ev(80.3, 'swish', 0.5); ev(80.8, 'ding', 0.7)
ev(81.1, 'sparkle', 0.6); ev(81.3, 'crowd', 0.55)
# bigger / report / odometer
ev(82.2, 'whoosh', 0.65); ev(82.6, 'zip', 0.6); ev(84.0, 'ding', 0.6)
ev(86.6, 'swish', 0.5); ev(87.2, 'page', 0.65); ev(87.3, 'ding', 0.45)
for i in range(14): ev(91.0 + i * 0.25, 'tick', 0.45)
for i in range(3): ev(93.4 + i * 0.35, 'thump', 0.8)
ev(94.2, 'gong', 0.95); ev(94.6, 'sparkle', 0.6)
# notwar / huge
ev(95.5, 'whoosh', 0.65); ev(95.7, 'thump', 0.6); ev(96.6, 'pop', 0.6)
ev(97.0, 'slide_dn', 0.5)
ev(99.8, 'pop', 1.0); ev(99.82, 'boom', 0.8)
for i in range(6): ev(100.0 + i * 0.2, 'coin', 0.6)
# showdown
ev(101.4, 'riser', 0.95); ev(102.45, 'punch', 1.0); ev(102.6, 'sparkle', 0.75)
ev(103.4, 'ding', 0.85); ev(103.5, 'crowd', 0.6)
# chapter / outro
ev(104.7, 'slam', 0.9); ev(105.2, 'chime', 0.75); ev(105.6, 'choir', 0.55)
ev(110.55, 'pop', 1.0); ev(110.6, 'sparkle', 0.85); ev(111.0, 'xylo_run', 0.7)
ev(111.4, 'resolve', 0.95); ev(111.5, 'fanfare', 0.6)

# scene-cut whooshes (alternate direction/pitch)
for i, st in enumerate(SCENE_STARTS[1:], start=1):
    ev(st - 0.06, 'cut_%s' % ('up' if i % 2 else 'dn'), 0.42 + 0.1 * (i % 3))

# pop accents (woodblock + xylo doubling on every word pop)
for pt in POPS_T:
    ev(pt, 'wood', 0.8); ev(pt + 0.04, 'xylo_hi', 0.6)

def make_event(kind, gain):
    if kind == 'coin': return coin() * gain
    if kind == 'ding': return ding(0.9, 1175) * gain
    if kind == 'chime': return ding(1.4, 1568) * 0.8 * gain
    if kind == 'whoosh': return whoosh(0.5) * gain
    if kind == 'cut_up': return whoosh(0.38, up=True) * gain
    if kind == 'cut_dn': return whoosh(0.38, up=False) * gain
    if kind == 'boom': return thump(0.5, 120, 40) * gain
    if kind == 'horn': return honk(0.6) * 1.1 * gain
    if kind == 'prop': return whoosh(0.4, up=False) * 0.7 * gain
    if kind == 'tread': return stamp(0.3) * 0.75 * gain
    if kind == 'tick': return coin(1.6) * 0.7 * gain
    if kind == 'slam': return stamp(0.35) * 1.1 * gain
    if kind == 'page': return page() * gain
    if kind == 'boing': return boing() * gain
    if kind == 'sad': return boing(0.7, 220) * 0.7 * gain
    if kind == 'crinkle': return page() * 0.45 * gain
    if kind == 'bell': return bell(0.7, 988) * gain
    if kind == 'buzzer': return buzzer() * gain
    if kind == 'honk': return honk() * gain
    if kind == 'clap': return clap() * gain
    if kind == 'pop': return pop() * gain
    if kind == 'stamp': return stamp() * gain
    if kind == 'thump': return thump(0.4, 160, 55) * gain
    if kind == 'riser': return riser() * gain
    if kind == 'riser_s': return riser(0.55, 300, 1600) * gain
    if kind == 'punch': return punch() * gain
    if kind == 'gong': return gong() * gain
    if kind == 'sparkle': return sparkle() * gain
    if kind == 'swish': return whoosh(0.28, up=True) * 0.65 * gain
    if kind == 'zip': return slide(0.22, 700, 1500) * 0.7 * gain
    if kind == 'slide_up': return slide_whistle(0.5, up=True) * gain
    if kind == 'slide_dn': return slide_whistle(0.5, up=False) * gain
    if kind == 'wood': return woodblock() * gain
    if kind == 'xylo_hi': return xylo(1760, 0.22) * gain
    if kind == 'xylo_run': return xylo_run(784, 7, 0.065) * gain
    if kind == 'crowd': return crowd_yay() * gain
    if kind == 'engine': return engine(8.0) * gain
    if kind == 'register': return register_cha() * gain
    if kind == 'choir': return choir(2.2) * gain
    if kind == 'resolve': return chord([261.6, 329.6, 392.0, 523.3], 3.4, 'tri', 0.05, 1.6, 0.55) * gain
    if kind == 'fanfare': return fanfare(1.6, 261.6) * gain
    raise ValueError(kind)

events_mix = np.zeros(N)
for t, kind, g in events:
    place(events_mix, make_event(kind, g), t, 0.85)
place(events_mix, chord([261.6, 329.6, 392.0], 1.2, 'tri', 0.02, 0.5, 0.4), 0.0, 0.7)

# ——— music bed v2 ———
BPM = 138.0
BEAT = 60.0 / BPM
BAR = 4 * BEAT
NOTES = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def hz(name, octave=4):
    return 440.0 * 2 ** ((NOTES[name] + 12 * (octave - 4) - 9) / 12)

# (start, end, root, mode, intensity, style)
# style: intro|march|quirky|bouncy|drive|fanfare|stop|warm|party
SECTIONS = [
    (0.0,    13.1,  'C', 'maj', 0.45, 'intro'),
    (13.1,   25.3,  'A', 'min', 0.8,  'march'),
    (25.3,   31.0,  'F', 'maj', 0.7,  'quirky'),
    (31.0,   41.0,  'D', 'min', 0.65, 'quirky'),
    (41.0,   52.5,  'C', 'maj', 0.8,  'bouncy'),
    (52.5,   61.4,  'G', 'maj', 0.75, 'bouncy'),
    (61.4,   69.7,  'A', 'min', 0.85, 'party'),
    (69.7,   82.1,  'F', 'maj', 1.0,  'drive'),
    (82.1,   95.4,  'C', 'maj', 0.95, 'fanfare'),
    (95.4,   101.3, 'F', 'maj', 0.95, 'party'),
    (101.3,  104.5, 'G', 'maj', 0.35, 'stop'),
    (104.5,  110.45,'C', 'maj', 0.7,  'warm'),
    (110.45, DUR,   'C', 'maj', 0.85, 'warm'),
]
MEL = [0, 2, 4, 2, 5, 4, 2, 0, 4, 5, 7, 5, 4, 2, 4, 0]
MEL2 = [7, 5, 4, 5, 4, 2, 0, 2, 4, 2, 4, 5, 7, 9, 7, 5]
bed = np.zeros(N)

def bass_note(t, f, dur, intensity, kind='saw'):
    n = int(dur * SR)
    b = osc(f, n, kind) * 0.6 + osc(f * 0.5, n, 'sine') * 0.5
    b = lp(b, 450 + 550 * intensity)
    place(bed, b * adsr(n, 0.004, 0.05, 0.6, 0.05, 0.5 * intensity), t, 1.0)

def marimba_note(t, f, intensity, dur=0.34):
    n = int(dur * SR); tt = T(n)
    m = np.sin(2 * np.pi * f * tt) * 0.7 + np.sin(2 * np.pi * f * 4 * tt) * 0.3 * np.exp(-tt * 30)
    place(bed, m * adsr(n, 0.002, 0.3, 0, 0.02, 0.36 * intensity), t, 1.0)

def hat(t, intensity):
    n = int(0.05 * SR)
    h = hp(rng.standard_normal(n), 6000) * np.exp(-T(n) * 90)
    place(bed, h * 0.16 * intensity, t, 1.0)

def kick(t, intensity):
    n = int(0.16 * SR); tt = T(n)
    f = 120 * (50 / 120) ** (tt / 0.16)
    k = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 18)
    place(bed, k * 0.85 * intensity, t, 1.0)

def snare(t, intensity, roll=False):
    if roll:
        for j in range(4):
            n = int(0.05 * SR)
            sn = hp(rng.standard_normal(n), 1800) * np.exp(-T(n) * 50)
            place(bed, sn * 0.22 * intensity, t + j * 0.05, 1.0)
        return
    n = int(0.12 * SR)
    sn = hp(rng.standard_normal(n), 1800) * np.exp(-T(n) * 35)
    place(bed, sn * 0.32 * intensity, t, 1.0)

def tom_fill(t, intensity):
    for j, (f0, f1) in enumerate([(220, 140), (180, 110), (140, 80), (110, 60)]):
        place(bed, tom(0.18, f0, f1) * 0.5 * intensity, t + j * 0.08, 1.0)

def brass(t, f, dur, intensity):
    n = int(dur * SR)
    s = osc(f, n, 'saw') * 0.5 + osc(f * 1.005, n, 'saw') * 0.5
    s = lp(s, 1800 + 1400 * intensity)
    place(bed, s * adsr(n, 0.03, 0.08, 0.7, 0.15, 0.32 * intensity), t, 1.0)

def comp_chord(t, root, mode, intensity, dur=None):
    dur = dur or BEAT * 0.5
    degrees = [0, 4, 7] if mode == 'maj' else [0, 3, 7]
    freqs = [hz(root, 4) * 2 ** (d / 12) for d in degrees]
    place(bed, chord(freqs, dur, 'tri', 0.008, dur * 0.4, 0.24 * intensity), t, 1.0)

def add_bar(t0, root, mode, intensity, style, bar_i):
    degrees = [0, 2, 4, 7] if mode == 'maj' else [0, 3, 5, 7]
    mel = MEL if (bar_i // 4) % 2 == 0 else MEL2

    # bass patterns per style
    if style == 'intro':
        for e in [0, 4]:
            bass_note(t0 + e * BEAT / 2, hz(root, 3), BEAT * 0.45, intensity * 0.8, 'tri')
    elif style == 'march':
        for e in range(8):
            f = hz(root, 2) * (1.5 if e in (4, 5) else 1.0)
            bass_note(t0 + e * BEAT / 2, f, BEAT / 2 * 0.9, intensity)
    elif style == 'stop':
        if bar_i % 2 == 0:
            bass_note(t0, hz(root, 2), BEAT * 0.8, intensity)
    else:
        for e in range(8):
            f = hz(root, 2) * (1.5 if (mode == 'maj' and e in (4, 5)) else 1.0)
            bass_note(t0 + e * BEAT / 2, f, BEAT / 2 * 0.9, intensity)

    # melody
    if style != 'stop':
        n_notes = 4 if style in ('intro', 'warm', 'fanfare') else 4
        for s in range(n_notes):
            t = t0 + s * BEAT + (BEAT / 2 if (style == 'quirky' and bar_i % 2) else 0)
            if t >= DUR: break
            deg = mel[(bar_i * 4 + s) % len(mel)]
            f = hz(root, 5) * 2 ** (degrees[deg % len(degrees)] / 12 + (deg // 4))
            if style == 'fanfare' and s % 2 == 0:
                brass(t, f / 2, BEAT * 0.9, intensity)
            else:
                marimba_note(t, f, intensity)

    # offbeat comps for bouncy/quirky/party
    if style in ('quirky', 'bouncy', 'party'):
        for e in [1, 3, 5, 7]:
            comp_chord(t0 + e * BEAT / 2, root, mode, intensity * 0.9)

    # hats
    if intensity >= 0.55 and style not in ('stop',):
        for e in range(8):
            t = t0 + e * BEAT / 2 + (0 if style == 'drive' else BEAT / 4)
            hat(t, intensity * (1.0 if e % 2 else 0.7))

    # drums
    if style == 'march':
        for b_ in range(4):
            t = t0 + b_ * BEAT
            if b_ % 2 == 0: kick(t, intensity)
            else: snare(t, intensity * 0.8, roll=(b_ == 3 and bar_i % 4 == 3))
    elif style == 'drive':
        for b_ in range(4):
            kick(t0 + b_ * BEAT, intensity)
            if b_ % 2: snare(t0 + b_ * BEAT, intensity * 0.9)
        # four-on-the-floor + crash feel via extra offbeat snare
        snare(t0 + 3.5 * BEAT, intensity * 0.5)
    elif style in ('party', 'bouncy', 'fanfare'):
        for b_ in range(4):
            t = t0 + b_ * BEAT
            if b_ % 2 == 0: kick(t, intensity)
            else: snare(t, intensity * 0.85)
        if bar_i % 4 == 3 and style != 'fanfare':
            tom_fill(t0 + 3 * BEAT, intensity * 0.8)
    elif style == 'warm':
        for b_ in [0, 2]:
            kick(t0 + b_ * BEAT, intensity * 0.7)

    # section-end fill
    if bar_i % 4 == 3 and style not in ('stop', 'intro'):
        tom_fill(t0 + 3.2 * BEAT, intensity * 0.7)

t = 0.0
bar_i = 0
while t < DUR:
    sec = next((s for s in SECTIONS if s[0] <= t < s[1]), SECTIONS[-1])
    _, _, root, mode, intensity, style = sec
    if style != 'stop' or bar_i % 2 == 0:
        add_bar(t, root, mode, intensity, style, bar_i)
    t += BAR
    bar_i += 1

# ambient engine layer under the parade
place(bed, engine(12.4) * 0.5, 69.7, 1.0)

# ——— VO ducking ———
with wave.open(os.path.join(ROOT, 'delivery', 'voiceover.wav'), 'rb') as wv:
    assert wv.getframerate() == SR
    vo = np.frombuffer(wv.readframes(wv.getnframes()), dtype=np.int16).astype(np.float64) / 32768
if wv.getnchannels() > 1:
    vo = vo.reshape(-1, wv.getnchannels()).mean(axis=1)
if len(vo) < N: vo = np.pad(vo, (0, N - len(vo)))
vo = vo[:N]
win = int(0.03 * SR)
vo_env = np.sqrt(np.convolve(vo ** 2, np.ones(win) / win, mode='same'))
thr = np.percentile(vo_env[vo_env > 0.01], 60)
duck = 1.0 - 0.65 * np.clip(vo_env / max(thr, 1e-6), 0, 1)
duck = np.convolve(duck, np.ones(int(0.12 * SR)) / int(0.12 * SR), mode='same')
# events recede a little under the voice too (VO level untouched)
ev_duck = 1.0 - 0.30 * np.clip(vo_env / max(thr, 1e-6), 0, 1)
ev_duck = np.convolve(ev_duck, np.ones(int(0.08 * SR)) / int(0.08 * SR), mode='same')

mix = bed * duck * 0.40 + events_mix * ev_duck * 0.38 + vo

rms = np.sqrt(np.mean(mix ** 2))
mix *= (10 ** (-17.0 / 20)) / max(rms, 1e-9)
peak = np.max(np.abs(mix))
ceiling = 10 ** (-1.5 / 20)
if peak > ceiling:
    mix = np.tanh(mix / peak * 1.4) / np.tanh(1.4) * ceiling
mix = np.clip(mix, -0.999, 0.999)

out_wav = os.path.join(ROOT, 'delivery', 'mix.wav')
with wave.open(out_wav, 'wb') as wv:
    wv.setnchannels(1); wv.setsampwidth(2); wv.setframerate(SR)
    wv.writeframes((mix * 32767).astype(np.int16).tobytes())

cues = {
    'events': [{'t': t, 'id': k, 'gain': g} for t, k, g in sorted(events, key=lambda e: e[0])],
    'bed': {'sections': [{'start': s, 'end': e, 'root': r, 'mode': m, 'intensity': i, 'style': st}
                         for s, e, r, m, i, st in SECTIONS], 'bpm': BPM},
    'mix': {'target': '-17 dBFS RMS pre-limit', 'duck': 'bed 0.65 + events 0.30 depth; bed x0.40, events x0.38, VO x1.0', 'ceiling': '-1.5 dBFS'},
    'sceneStarts': SCENE_STARTS,
    'pops': POPS_T,
}
with open(os.path.join(ROOT, 'delivery', 'sfx-cues.json'), 'w') as f:
    json.dump(cues, f, indent=1)

print(f"mix.wav {DUR}s  events={len(events)}  sections={len(SECTIONS)}  "
      f"peak={20*np.log10(np.max(np.abs(mix))):.2f} dBFS  rms={20*np.log10(np.sqrt(np.mean(mix**2))):.2f} dBFS")
