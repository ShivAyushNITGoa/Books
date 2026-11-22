#!/usr/bin/env python3
"""Synthesize SFX and mix with the Hindi VO into media/mix_30s.wav (30.0 s, 48 kHz stereo).

Deterministic (seeded). SFX are generated with scipy/numpy — no stock audio.
Timeline matches scene.js / render.mjs beat map.
"""
import numpy as np
from scipy.signal import butter, lfilter
import subprocess, re, struct, wave, pathlib

SR = 48000
DUR = 30.0
N = int(SR * DUR)
HERE = pathlib.Path(__file__).resolve().parent
VO = HERE / "media" / "vo_30s.mp3"
OUT = HERE / "media" / "mix_30s.wav"
rng = np.random.default_rng(20261122)


def env_bell(n, attack=0.01, decay=None):
    t = np.arange(n) / SR
    a = int(attack * SR) or 1
    e = np.exp(-t / (decay if decay else (n / SR) / 3.5))
    e[:a] *= np.linspace(0, 1, a)
    return e


def bp(x, lo, hi):
    b, a = butter(2, [lo / (SR / 2), hi / (SR / 2)], btype="band")
    return lfilter(b, a, x)


def lp(x, f):
    b, a = butter(2, f / (SR / 2), btype="low")
    return lfilter(b, a, x)


def place(master, sig, t0, gain=1.0, pan=0.0):
    i0 = int(t0 * SR)
    i1 = min(N, i0 + len(sig))
    if i0 >= N:
        return
    s = sig[: i1 - i0] * gain
    l = s * np.sqrt((1 - pan) / 2 + 0.5 * (1 - abs(pan)) * 0)
    # simple equal-power-ish pan
    ang = (pan + 1) * np.pi / 4
    master[0, i0:i1] += s * np.cos(ang)
    master[1, i0:i1] += s * np.sin(ang)


def riser(d=0.95):
    n = int(d * SR)
    t = np.arange(n) / SR
    x = d * 380
    tone = np.sin(2 * np.pi * (180 * t + (x * t) / 2)) * 0.5
    noise = lp(rng.standard_normal(n), 1800) * 0.8
    e = (t / d) ** 1.6
    e *= np.hanning(n) ** 0.5
    return (tone + noise) * e * 0.45


def whoosh(d=0.5):
    n = int(d * SR)
    x = bp(rng.standard_normal(n), 350, 3200)
    e = np.sin(np.pi * np.linspace(0, 1, n)) ** 1.5
    return x * e * 0.5


def clink():
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    y = (np.sin(2 * np.pi * 2100 * t) * 0.6
         + np.sin(2 * np.pi * 3180 * t) * 0.35
         + np.sin(2 * np.pi * 4260 * t) * 0.18) * np.exp(-t / 0.045)
    tick = lp(rng.standard_normal(int(0.01 * SR)), 6000) * np.exp(-np.arange(int(0.01 * SR)) / (0.003 * SR))
    y[: len(tick)] += tick * 0.5
    return y * 0.4


def poof(d=0.45):
    n = int(d * SR)
    x = lp(rng.standard_normal(n), 950)
    e = np.ones(n)
    a = int(0.015 * SR)
    e[:a] = np.linspace(0, 1, a)
    e[a:] = np.exp(-np.arange(n - a) / (0.11 * SR))
    return x * e * 0.55


def ding(d=1.35):
    n = int(d * SR)
    t = np.arange(n) / SR
    idx = 2.6 * np.exp(-3.0 * t)
    y = np.sin(2 * np.pi * 880 * t + idx * np.sin(2 * np.pi * 1320 * t)) * np.exp(-t / 0.5)
    y += 0.35 * np.sin(2 * np.pi * 1760 * t) * np.exp(-t / 0.28)
    a = int(0.002 * SR)
    y[:a] *= np.linspace(0, 1, a)
    return y * 0.5


def pop(d=0.16):
    n = int(d * SR)
    t = np.arange(n) / SR
    f = 160 + 420 * np.exp(-t / 0.045)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) * np.exp(-t / 0.05)
    click = lp(rng.standard_normal(int(0.006 * SR)), 5000)
    y[: len(click)] += click * 0.4
    return y * 0.7


def boom(d=0.9):
    n = int(d * SR)
    t = np.arange(n) / SR
    f = 45 + 30 * np.exp(-t / 0.08)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) * np.exp(-t / 0.30)
    y += lp(rng.standard_normal(n), 300) * np.exp(-t / 0.06) * 0.6
    return y * 0.6


def flutter(d=0.6):
    """soft paper/task-card flutter for the hook scene."""
    n = int(d * SR)
    x = bp(rng.standard_normal(n), 1800, 7000)
    fl = 0.5 + 0.5 * np.sin(2 * np.pi * 9 * np.arange(n) / SR)
    e = np.hanning(n) ** 1.2
    return x * fl * e * 0.22


# ---- decode VO (ffmpeg → PCM) ----
ff = subprocess.check_output(
    ["python3", "-c", "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())"],
    text=True,
).strip()
raw = subprocess.run(
    [ff, "-v", "error", "-i", str(VO), "-f", "s16le", "-ar", str(SR), "-ac", "1", "pipe:1"],
    capture_output=True,
    check=True,
).stdout
vo = np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768.0
vo_dur = len(vo) / SR
print(f"VO decoded: {vo_dur:.3f}s")

master = np.zeros((2, N))
# VO at t=0, centered
i0 = 0
i1 = min(N, len(vo))
master[0, i0:i1] += vo[:i1 - i0] * 0.92
master[1, i0:i1] += vo[:i1 - i0] * 0.92

# ---- SFX timeline (beats match scene.js) ----
place(master, riser(), 0.05, 0.55, 0.0)
place(master, flutter(), 2.6, 0.7, -0.4)          # cards pulse in hook
place(master, whoosh(0.5), 7.12, 0.9, 0.0)        # A→B cut
place(master, clink(), 10.8, 0.8, 0.5)            # café establishing
place(master, poof(), 15.82, 1.0, 0.25)           # paid ticket vanishes
place(master, whoosh(0.45), 18.58, 0.85, 0.0)     # B→C cut
place(master, ding(), 22.98, 1.0, 0.1)            # “ज़ेगार्निक इफ़ेक्ट” reveal
place(master, whoosh(0.4), 24.12, 0.8, 0.0)       # C→D cut
place(master, pop(), 24.97, 0.9, -0.35)           # notification pops
place(master, pop(), 25.37, 0.9, 0.35)
place(master, boom(), 28.88, 0.8, 0.0)            # closing

# gentle fade in/out on the whole mix (visual dips are separate)
t = np.arange(N) / SR
fade = np.ones(N)
fi, fo = 0.03, 0.6
fade[t < fi] = t[t < fi] / fi
m = t > DUR - fo
fade[m] = (DUR - t[m]) / fo
master *= fade

peak = np.max(np.abs(master))
master *= 0.89 / peak
print(f"peak {peak:.3f} → normalized 0.89")

pcm = (master.T * 32767).astype(np.int16)
with wave.open(str(OUT), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print(f"wrote {OUT} ({N / SR:.3f}s)")
