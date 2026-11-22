#!/usr/bin/env python3
"""Mix the selected narration (1.15x) and quiet, procedurally generated SFX.
Speech is intentionally prominent; no music. Timeline is editorial, not word-aligned.
"""
import numpy as np
from scipy.signal import butter, lfilter
import subprocess, wave, pathlib
SR=48000
DUR=112.0
N=int(SR*DUR)
HERE=pathlib.Path(__file__).resolve().parent
VO=HERE / 'media/narration_original.mp3'
OUT=HERE / 'media/mix_full.wav'
rng=np.random.default_rng(20261122)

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



# Decode and speed the selected full narration at 1.15x, preserving pitch.
ff=subprocess.check_output(['python3','-c','import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())'],text=True).strip()
raw=subprocess.run([ff,'-v','error','-i',str(VO),'-filter:a','atempo=1.15','-f','s16le','-ar',str(SR),'-ac','1','pipe:1'],capture_output=True,check=True).stdout
vo=np.frombuffer(raw,dtype=np.int16).astype(np.float32)/32768.
if len(vo)>N: raise ValueError('Narration exceeds video duration')
print('Narration:',len(vo)/SR,'seconds (1.15x)')
master=np.zeros((2,N),dtype=np.float32)
master[:,:len(vo)]=vo[None,:]*.92
fx=np.zeros_like(master)
# Quiet, specific accents; the values are deliberately conservative so they do
# not mask the narration. Timing matches the broad scene/action beats.
for t in [9.58,16.00,27.40,40.90,51.90,63.90,71.10,73.90,87.50,104.20]:
    place(fx,whoosh(.35),t,.10,0)
place(fx,flutter(.55),2.4,.12,-.3)
place(fx,clink(),19.2,.20,.25)
place(fx,clink(),24.2,.13,-.1)
place(fx,poof(.35),25.1,.11,.2)
place(fx,flutter(.45),32.4,.10,.2)
place(fx,ding(.9),38.9,.12,0)
for t,pan in [(43.0,-.4),(44.1,.35),(47.0,-.2)]: place(fx,pop(),t,.10,pan)
place(fx,flutter(.5),57.0,.09,-.3)
place(fx,pop(),68.1,.08,.2)
place(fx,flutter(.45),80.5,.08,-.2)
for t in [90.3,96.5,101.3]: place(fx,ding(.65),t,.09,.15)
place(fx,boom(.65),109.5,.06,0)
# Ceiling FX separately to keep the dialogue in the foreground.
fxpeak=float(np.max(np.abs(fx)))
if fxpeak>.12: fx*=.12/fxpeak
master+=fx
# Fade only at the video edges; speech finishes before the final fade.
t=np.arange(N,dtype=np.float32)/SR
fade=np.minimum(1,np.maximum(0,t/.03))*np.minimum(1,np.maximum(0,(DUR-t)/.65))
master*=fade
peak=float(np.max(np.abs(master)))
if peak>.89: master*=.89/peak
print(f'FX peak={fxpeak:.4f} before cap; final peak={np.max(np.abs(master)):.4f}')
with wave.open(str(OUT),'wb') as w:
    w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR)
    w.writeframes((master.T*32767).astype(np.int16).tobytes())
print('Wrote',OUT)
