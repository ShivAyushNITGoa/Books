#!/usr/bin/env python3
"""Mix licensed external SFX beneath the 1.15x narration for the Beringia film.

All inputs are local, source-pinned and attributed. SFX are placed at scene
beats, gain-staged low, looped with crossfades, and ducked beneath speech.
No narration retiming happens here — the narration is already at 1.15x.
"""
import hashlib, json, os, subprocess
from pathlib import Path
import numpy as np

P = Path(__file__).resolve().parents[1]
ENCODER = "/home/user/Books/Animation/output/install-check/node_modules/ffmpeg-static/ffmpeg"
RATE = 48000
n = json.loads((P / "narration.json").read_text())
p = n["segments"]
N = round(n["duration"] * RATE)

def decode(path):
    data = subprocess.check_output([ENCODER, "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(RATE), "-f", "f32le", "-"])
    return np.frombuffer(data, dtype="<f4").copy()

voice = decode(P / "delivery/narration-voice.mp3")
# Trim/pad voice to exact sample count.
if len(voice) > N: voice = voice[:N]
elif len(voice) < N: voice = np.pad(voice, (0, N - len(voice)))
assert len(voice) == N

sfx = np.zeros(N, dtype=np.float32)
cache = {}
cues = []

def source(name, filtered=False):
    key = (name, filtered)
    if key not in cache:
        a = decode(P / "audio/external" / name)
        if filtered:
            spectrum = np.fft.rfft(a)
            freq = np.fft.rfftfreq(len(a), 1 / RATE)
            spectrum *= 1 / (1 + (freq / 550) ** 6)
            a = np.fft.irfft(spectrum, n=len(a)).astype(np.float32)
        rms = np.sqrt(np.mean(a * a))
        a /= max(rms, 1e-5)
        cache[key] = a
    return cache[key]

def place(name, start, end=None, db=-33, filtered=False, reason=""):
    a = source(name, filtered)
    if end is None: end = start + len(a) / RATE
    start = max(0, float(start)); end = min(n["duration"], float(end))
    if end <= start: return
    count = round((end - start) * RATE); left = round(start * RATE)
    fade = min(round(.1 * RATE), len(a) // 8)
    if count > len(a):
        step = len(a) - fade
        data = np.zeros(count + len(a), dtype=np.float32)
        window = np.ones(len(a), dtype=np.float32)
        window[:fade] = np.linspace(0, 1, fade); window[-fade:] = np.linspace(1, 0, fade)
        for i in range(0, count, step): data[i:i+len(a)] += a * window
        data = data[:count]
    else:
        data = a[:count].copy()
    edge = min(round(.18 * RATE), len(data) // 3)
    if edge: data[:edge] *= np.linspace(0, 1, edge); data[-edge:] *= np.linspace(1, 0, edge)
    right = min(N, left + len(data)); sfx[left:right] += data[:right - left] * 10 ** (db / 20)
    cues.append({"source": name, "start": round(start, 6), "end": min(n["duration"], round(end, 6)),
                 "rmsTargetDbBeforeDucking": db, "filteredLowPass550Hz": filtered, "reason": reason})

def interval(a, b): return p[a]["start"], p[b]["start"] if b < len(p) else n["duration"]
def segstart(i): return p[i]["start"]

# --- Scene-mapped SFX beds -------------------------------------------------------
# Frozen earth / ice / strait: low wind beds across cold scenes.
for a, b, db in [(0, 1, -36), (3, 5, -37), (11, 13, -38), (20, 22, -35), (21, 23, -34)]:
    place("wind.ogg", *interval(a, b), db=db, filtered=True, reason="cold ice-age wind over frozen landscapes")

# Beringia land bridge / grasslands: gentler wind + water where rivers cross.
for a, b, db in [(1, 3, -38), (5, 8, -39), (8, 11, -38)]:
    place("wind.ogg", *interval(a, b), db=db, filtered=True, reason="open grassland wind across Beringia")
for a, b, db in [(1, 2, -34), (5, 7, -35), (10, 11, -36)]:
    place("water-lapping.ogg", *interval(a, b), db=db, reason="rivers and shoreline water on the land bridge")

# Ice sheets / ice corridor: creaking ice, wind, meltwater.
for a, b, db in [(8, 10, -35), (11, 12, -36), (20, 21, -35)]:
    place("wind.ogg", *interval(a, b), db=db, filtered=True, reason="glacial wind over the ice sheets")
place("waterfall.ogg", segstart(12) + 1, db=-34, reason="meltwater flow through the ice-free corridor")

# Coastline / kelp / Pacific: water lapping, splashes, rowing boats.
for a, b, db in [(13, 15, -34), (19, 20, -33)]:
    place("water-lapping.ogg", *interval(a, b), db=db, reason="ancient Pacific coastline surf and shore")
for t in np.arange(segstart(13) + .5, segstart(15), 3.0):
    place("rowing.ogg", float(t), db=-35, reason="early watercraft rowing along the coast")
for t in [segstart(13) + 2, segstart(14) + 3, segstart(19) + 1.5, segstart(20) + 2]:
    place("splash.wav", t, db=-34, reason="water entry / coastal activity")

# Mammoth plains / megafauna: wind over open plains, distant rumbles.
for a, b, db in [(4, 5, -37), (14, 16, -36), (15, 17, -37)]:
    place("wind.ogg", *interval(a, b), db=db, filtered=True, reason="open plains wind over grazing herds")

# Camp scenes: wood handling, fire, fabric.
for t in [segstart(4) + 1, segstart(5) + 2, segstart(7) + 1.5, segstart(17) + 1, segstart(19) + 2]:
    place("wood.wav", t, db=-33, reason="camp construction and tool handling")
for t in [segstart(4) + 3, segstart(17) + 2.5, segstart(19) + 3]:
    place("wood-touch.wav", t, db=-35, reason="small camp equipment touches")
for t in np.arange(segstart(4) + .5, segstart(6), 1.6):
    place("fabric.wav", float(t), db=-38, reason="clothing and hides moving in camp wind")

# Editorial transitions: whoosh on scene changes, scan for map reveals.
for t in [segstart(0), segstart(3), segstart(8), segstart(11), segstart(16), segstart(20), segstart(22)]:
    place("whoosh.wav", t, db=-37, reason="restrained editorial camera scale transition")
for t in [segstart(16), segstart(19), segstart(22)]:
    place("scan.wav", t, db=-38, reason="editorial map/spread scan reveal")

# Bering Strait modern: water lapping, distant ship.
for a, b, db in [(21, 23, -33)]:
    place("water-lapping.ogg", *interval(a, b), db=db, reason="cold ocean water in the modern Bering Strait")

# --- Speech ducking (from actual narration RMS) ---------------------------------
step = 960
rms = np.array([np.sqrt(np.mean(voice[i:i+step] ** 2)) for i in range(0, N, step)])
activity = np.clip((rms - .012) / .05, 0, 1)
for i in range(1, len(activity)): activity[i] = max(activity[i], activity[i-1] * .94)
duck = np.interp(np.arange(N), np.arange(len(activity)) * step, 1 - .68 * activity).astype(np.float32)
sfx *= duck

# Fade atmosphere beneath the final line.
last = p[22]["start"]; i = round(last * RATE)
sfx[i:] *= np.linspace(1, 0, N - i, dtype=np.float32)

# --- Encode outputs ------------------------------------------------------------
for name, data in [("external-sfx-stem", sfx), ("narration-with-external-sfx", voice + sfx)]:
    raw = P / "delivery" / (name + ".f32"); raw.write_bytes(data.astype("<f4").tobytes())
    target = P / "delivery" / (name + ".mp3")
    filters = "alimiter=limit=0.84:level=false:latency=true" if name == "narration-with-external-sfx" else "anull"
    subprocess.run([ENCODER, "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", str(raw),
                    "-af", filters, "-c:a", "libmp3lame", "-b:a", "192k", str(target)], check=True)

report = {"duration": n["duration"], "sampleRate": RATE, "samples": N, "externalCueCount": len(cues),
          "cues": sorted(cues, key=lambda c: c["start"]),
          "narrationSha256": hashlib.sha256((P / "delivery/narration-voice.mp3").read_bytes()).hexdigest(),
          "narrationTempoChangedByMix": False, "music": False,
          "ducking": "Actual VO RMS, smoothed release, up to 9.9 dB attenuation; explicit low-gain SFX first",
          "processing": "External assets decoded mono 48k; RMS normalization per cue; trims, loop crossfades, fades, selected wind low-pass, gain and speech ducking; mix-only peak limiter",
          "attribution": "See audio/external/CREDITS.md and source-pinned sources.json"}
(P / "delivery/sfx-cues.json").write_text(json.dumps(report, indent=2) + "\n")
print(json.dumps({k: v for k, v in report.items() if k != "cues"}, indent=2))
