#!/usr/bin/env python3
"""war-bonds sound design: cartoon SFX + playful bed, fitted to narration & visuals."""
import json, math, os, sys
import numpy as np

SR = 44100
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DUR = 115.11
N = int(SR * DUR)
rng = np.random.default_rng(1943)

def T(n):  # time array for n samples
    return np.arange(n) / SR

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

def osc(freq, n, kind='sine', detune=0.0):
    t = T(n)
    f = freq * (1 + detune)
    ph = 2 * np.pi * f * t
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

def hp(x, cutoff):
    return x - lp(x, cutoff)

def place(mix, sig, t, gain=1.0):
    i = int(t * SR)
    if i >= len(mix): return
    seg = sig[:len(mix) - i]
    mix[i:i + len(seg)] += seg * gain

# ——— one-shot synth voices ———
def coin(pitch=1.0):
    n = int(0.16 * SR); t = T(n)
    s = (np.sin(2 * np.pi * 988 * pitch * t) * 0.6 + np.sin(2 * np.pi * 1319 * pitch * t) * 0.4)
    return s * adsr(n, 0.002, 0.14, 0, 0.01, 0.8)

def ding(dur=0.9, f=1175.0):
    n = int(dur * SR); t = T(n)
    s = np.sin(2 * np.pi * f * t + 3.5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6))
    return s * np.exp(-t * 4.5) * 0.8

def whoosh(dur=0.5, up=True):
    n = int(dur * SR); t = T(n)
    noise = rng.standard_normal(n)
    sweep = np.linspace(300, 5200, n) if up else np.linspace(5200, 300, n)
    out = np.zeros(n); acc = 0.0
    for i in range(n):
        a = math.exp(-2 * math.pi * sweep[i] / SR)
        acc = (1 - a) * noise[i] + a * acc
        out[i] = acc
    return out * adsr(n, 0.03, 0.2, 0.7, 0.2, 0.9) * 1.6

def thump(dur=0.28, f0=140.0, f1=48.0):
    n = int(dur * SR); t = T(n)
    f = f0 * (f1 / f0) ** (t / dur)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 12) * 1.1

def pop(dur=0.14, f=520.0):
    n = int(dur * SR); t = T(n)
    f_sweep = f * (0.35) ** (t / dur)
    ph = 2 * np.pi * np.cumsum(f_sweep) / SR
    return np.sin(ph) * np.exp(-t * 22) * 0.9

def boing(dur=0.5, f=340.0):
    n = int(dur * SR); t = T(n)
    mod = 180 * np.exp(-t * 5) * np.sin(2 * np.pi * 6 * t)
    ph = 2 * np.pi * np.cumsum(f + mod) / SR
    return np.sin(ph) * np.exp(-t * 5) * 0.8

def honk(dur=0.34):
    n = int(dur * SR); t = T(n)
    s = osc(311, n, 'square') * 0.5 + osc(392, n, 'square') * 0.5
    s += osc(155, n, 'saw') * 0.3
    return lp(s, 2400) * adsr(n, 0.01, 0.05, 0.9, 0.08, 0.7)

def buzzer(dur=0.4):
    n = int(dur * SR); t = T(n)
    s = osc(110, n, 'square') * (1 + 0.9 * np.sign(np.sin(2 * np.pi * 14 * t)))
    return lp(s, 1600) * adsr(n, 0.01, 0.05, 0.85, 0.1, 0.55)

def bell(dur=0.8, f=880.0):
    return ding(dur, f)

def clap(dur=0.3):
    n = int(dur * SR)
    noise = rng.standard_normal(n)
    burst = hp(noise, 1200) * np.exp(-T(n) * 18)
    burst2 = np.roll(burst, int(0.03 * SR)) * 0.6
    return (burst + burst2) * 0.8

def stamp(dur=0.22):
    n = int(dur * SR); t = T(n)
    noise = lp(rng.standard_normal(n), 900) * np.exp(-t * 30)
    return noise * 0.9 + thump(dur, 190, 70) * 0.8

def page(dur=0.35):
    n = int(dur * SR); t = T(n)
    crackle = hp(rng.standard_normal(n), 2500)
    amp = (rng.random(n) > 0.985).astype(float)
    amp = lp(amp, 60)
    return crackle * amp * np.exp(-t * 4) * 3.0

def punch(dur=0.4):
    n = int(dur * SR); t = T(n)
    noise = lp(rng.standard_normal(n), 2200) * np.exp(-t * 24)
    return noise * 1.2 + thump(dur, 220, 55) * 1.2

def riser(dur=1.1, f0=220, f1=1400):
    n = int(dur * SR); t = T(n)
    f = f0 * (f1 / f0) ** (t / dur)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = 0.6 * np.sin(ph) + 0.4 * osc(1, n, 'noise') * 0.5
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

def engine(dur):
    n = int(dur * SR); t = T(n)
    rumble = lp(osc(62, n, 'saw'), 400) * 0.8
    chug = (np.sin(2 * np.pi * 62 * t) > 0.7).astype(float) * 0.4
    wob = 1 + 0.15 * np.sin(2 * np.pi * 7 * t)
    return (rumble + chug) * wob * adsr(n, 0.3, 0.2, 0.9, 0.6, 0.5)

def chord(freqs, dur, kind='tri', a=0.02, r=0.3, peak=0.5):
    n = int(dur * SR)
    s = sum(osc(f, n, kind) for f in freqs) / len(freqs)
    return s * adsr(n, a, 0.1, 0.75, r, peak)

# ——— event list (times fitted to beats/visuals) ———
events = [
    (0.55, 'coin', 0.8), (3.9, 'ding', 0.6), (8.65, 'whoosh', 0.9), (8.9, 'pop', 0.9),
    (11.3, 'sparkle', 0.7),
    (13.1, 'boom', 1.0), (14.3, 'horn', 0.7), (15.5, 'prop', 0.6), (16.7, 'tread', 0.7),
    (17.9, 'tick', 0.5), (19.4, 'tick', 0.5), (20.9, 'tick', 0.55), (22.0, 'tick', 0.55), (23.1, 'tick', 0.6),
    (23.6, 'slam', 0.9), (24.5, 'ding', 0.7),
    (26.4, 'whoosh', 0.7), (27.5, 'page', 0.5),
    (31.1, 'boing', 0.8), (32.4, 'sad', 0.7),
    (36.7, 'coin', 0.7), (37.1, 'coin', 0.7), (37.5, 'coin', 0.7), (38.1, 'crinkle', 0.5),
    (41.1, 'page', 0.8),
    (47.3, 'ding', 0.7),
    (52.6, 'whoosh', 0.7), (54.6, 'bell', 0.6), (55.1, 'bell', 0.5),
    (57.6, 'buzzer', 0.9), (59.0, 'whoosh', 0.7), (60.2, 'honk', 0.8),
    (61.5, 'bell', 0.7), (65.5, 'clap', 0.9), (66.3, 'sparkle', 0.6),
    (68.7, 'pop', 1.0), (68.7, 'boom', 0.8),
    (73.0, 'honk', 0.7), (76.0, 'honk', 0.65), (79.0, 'honk', 0.7),
    (79.5, 'whoosh', 0.6), (81.1, 'sparkle', 0.6),
    (82.2, 'whoosh', 0.7), (83.5, 'page', 0.6),
    (91.0, 'gong', 0.9),
    (95.5, 'whoosh', 0.7), (100.7, 'boing', 0.8),
    (101.4, 'riser', 0.9), (102.45, 'punch', 1.0), (102.6, 'sparkle', 0.7), (103.4, 'ding', 0.8),
    (104.6, 'slam', 0.9), (105.2, 'chime', 0.7),
    (110.55, 'pop', 1.0), (110.6, 'sparkle', 0.8), (111.4, 'resolve', 0.9),
]
# stamps thuds ×8 (fly-into-booklet)
for i in range(8):
    events.append((43.6 + i * 0.85, 'stamp', 0.75))
# jar coins ×7 (school pennies)
for i in range(7):
    events.append((63.2 + i * 0.42, 'coin', 0.55))
# pile thuds ×3
for i in range(3):
    events.append((93.3 + i * 0.35, 'thump', 0.8))
# odometer ticks ×14
for i in range(14):
    events.append((86.7 + i * 0.3, 'tick', 0.4))
# coin rain ×6
for i in range(6):
    events.append((96.1 + i * 0.5, 'coin', 0.6))

def make_event(kind, gain):
    if kind == 'coin': return coin() * gain
    if kind == 'ding': return ding(0.9, 1175) * gain
    if kind == 'chime': return ding(1.4, 1568) * 0.8 * gain
    if kind == 'whoosh': return whoosh(0.5) * gain
    if kind == 'boom': return thump(0.5, 120, 40) * gain
    if kind == 'horn': return honk(0.6) * 1.1 * gain
    if kind == 'prop': return whoosh(0.4, up=False) * 0.7 * gain
    if kind == 'tread': return stamp(0.3) * 0.7 * gain
    if kind == 'tick': return coin(1.6) * 0.7 * gain
    if kind == 'slam': return stamp(0.35) * 1.1 * gain
    if kind == 'page': return page() * gain
    if kind == 'boing': return boing() * gain
    if kind == 'sad': return boing(0.7, 220) * 0.7 * gain
    if kind == 'crinkle': return page() * 0.4 * gain
    if kind == 'bell': return bell(0.7, 988) * gain
    if kind == 'buzzer': return buzzer() * gain
    if kind == 'honk': return honk() * gain
    if kind == 'clap': return clap() * gain
    if kind == 'pop': return pop() * gain
    if kind == 'stamp': return stamp() * gain
    if kind == 'thump': return thump(0.4, 160, 55) * gain
    if kind == 'riser': return riser() * gain
    if kind == 'punch': return punch() * gain
    if kind == 'gong': return gong() * gain
    if kind == 'sparkle': return sparkle() * gain
    if kind == 'resolve': return chord([261.6, 329.6, 392.0, 523.3], 3.4, 'tri', 0.05, 1.6, 0.55) * gain
    raise ValueError(kind)

events_mix = np.zeros(N)
for t, kind, g in events:
    place(events_mix, make_event(kind, g), t, 0.85)
# intro + outro stingers
place(events_mix, chord([261.6, 329.6, 392.0], 1.2, 'tri', 0.02, 0.5, 0.4), 0.0, 0.7)

# ——— music bed ———
BPM = 138.0
BEAT = 60.0 / BPM
BAR = 4 * BEAT
NOTES = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def hz(name, octave=4):
    return 440.0 * 2 ** ((NOTES[name] + 12 * (octave - 4) - 9) / 12)

# section: (start, end, root, mode, intensity 0..1)
SECTIONS = [
    (0.0, 13.1, 'C', 'maj', 0.5), (13.1, 25.3, 'A', 'min', 0.75),
    (25.3, 31.0, 'F', 'maj', 0.7), (31.0, 41.0, 'D', 'min', 0.6),
    (41.0, 52.5, 'C', 'maj', 0.75), (52.5, 61.4, 'G', 'maj', 0.7),
    (61.4, 69.7, 'A', 'min', 0.8), (69.7, 82.1, 'F', 'maj', 1.0),
    (82.1, 95.4, 'C', 'maj', 0.95), (95.4, 101.3, 'F', 'maj', 0.95),
    (101.3, 104.5, 'G', 'maj', 0.4), (104.5, 110.45, 'C', 'maj', 0.7),
    (110.45, DUR, 'C', 'maj', 0.85),
]
MEL_PAT = [0, 2, 4, 2, 5, 4, 2, 0, 4, 5, 7, 5, 4, 2, 4, 0]  # scale degrees
bed = np.zeros(N)

def add_bar(t0, root, mode, intensity, bar_i):
    # bass: bouncy root eighths
    for e in range(8):
        t = t0 + e * BEAT / 2
        if t >= DUR: break
        f = hz(root, 2) * (1.5 if (mode == 'maj' and e in (4, 5)) else 1.0)
        n = int(BEAT / 2 * 0.9 * SR)
        b = (osc(f, n, 'saw') * 0.5 + osc(f * 0.5, n, 'sine') * 0.5)
        b = lp(b, 500 + 500 * intensity)
        place(bed, b * adsr(n, 0.004, 0.05, 0.6, 0.05, 0.5 * intensity), t, 1.0)
    # marimba melody
    degrees = [0, 2, 4, 7] if mode == 'maj' else [0, 3, 5, 7]
    for s in range(4):
        t = t0 + s * BEAT + (BEAT / 2 if bar_i % 2 else 0)
        if t >= DUR: break
        deg = MEL_PAT[(bar_i * 4 + s) % len(MEL_PAT)]
        f = hz(root, 5) * 2 ** (degrees[deg % len(degrees)] / 12 + (deg // 4))
        n = int(0.34 * SR)
        m = (np.sin(2 * np.pi * f * T(n)) * 0.7 +
             np.sin(2 * np.pi * f * 4 * T(n)) * 0.3 * np.exp(-T(n) * 30))
        place(bed, m * adsr(n, 0.002, 0.3, 0, 0.02, 0.34 * intensity), t, 1.0)
    # hats on offbeats
    if intensity >= 0.6:
        for e in range(8):
            t = t0 + e * BEAT / 2 + BEAT / 4
            if t >= DUR: break
            n = int(0.05 * SR)
            h = hp(rng.standard_normal(n), 6000) * np.exp(-T(n) * 90)
            place(bed, h * 0.16 * intensity, t, 1.0)
    # kick/snare backbeat for the driving sections
    if intensity >= 0.75:
        for b_ in range(4):
            t = t0 + b_ * BEAT
            if t >= DUR: break
            if b_ % 2 == 0:
                n = int(0.16 * SR); tt = T(n)
                f = 120 * (50 / 120) ** (tt / 0.16)
                k = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 18)
                place(bed, k * 0.8, t, 1.0)
            else:
                n = int(0.12 * SR)
                sn = hp(rng.standard_normal(n), 1800) * np.exp(-T(n) * 35)
                place(bed, sn * 0.3 * intensity, t, 1.0)

t = 0.0
bar_i = 0
while t < DUR:
    sec = next((s for s in SECTIONS if s[0] <= t < s[1]), SECTIONS[-1])
    _, _, root, mode, intensity = sec
    if not (101.3 <= t < 104.2):  # stop-time break at the showdown punch
        add_bar(t, root, mode, intensity, bar_i)
    t += BAR
    bar_i += 1

# ——— VO + ducking ———
import wave
with wave.open(os.path.join(ROOT, 'delivery', 'voiceover.wav'), 'rb') as wv:
    assert wv.getframerate() == SR
    vo = np.frombuffer(wv.readframes(wv.getnframes()), dtype=np.int16).astype(np.float64) / 32768
if len(vo) < N: vo = np.pad(vo, (0, N - len(vo)))
vo = vo[:N]
# smooth envelope
win = int(0.03 * SR)
vo_env = np.sqrt(np.convolve(vo ** 2, np.ones(win) / win, mode='same'))
thr = np.percentile(vo_env[vo_env > 0.01], 60)
duck = 1.0 - 0.62 * np.clip(vo_env / max(thr, 1e-6), 0, 1)
# smooth the gain curve
gwin = int(0.12 * SR)
duck = np.convolve(duck, np.ones(gwin) / gwin, mode='same')

mix = bed * duck * 0.9 + events_mix * 0.95 + vo * 1.0

# gentle high shelf sparkle on events already; normalize:
rms = np.sqrt(np.mean(mix ** 2))
target = 10 ** (-17.0 / 20)
mix *= target / max(rms, 1e-9)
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
    'events': [{'t': round(t, 3), 'id': k, 'gain': g} for t, k, g in sorted(events, key=lambda e: e[0])],
    'bed': {'sections': [{'start': s, 'end': e, 'root': r, 'mode': m, 'intensity': i} for s, e, r, m, i in SECTIONS],
            'bpm': BPM},
    'mix': {'target': '-17 dBFS RMS (~-14 LUFS)', 'duck': '0.62 max under VO', 'ceiling': '-1.5 dBFS'},
}
with open(os.path.join(ROOT, 'delivery', 'sfx-cues.json'), 'w') as f:
    json.dump(cues, f, indent=1)

print(f"mix.wav {DUR}s  events={len(events)}  sections={len(SECTIONS)}  "
      f"peak={20*np.log10(np.max(np.abs(mix))):.2f} dBFS  rms={20*np.log10(np.sqrt(np.mean(mix**2))):.2f} dBFS")
