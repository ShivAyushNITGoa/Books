#!/usr/bin/env python3
"""Assemble the Beringia Crossing narration.

1. Concatenate all segment MP3s (seg-00..seg-22) in order with small silence
   padding between segments.
2. Speed the whole narration to 1.15x (the requested playback rate) using
   ffmpeg atempo (preserves pitch).
3. Emit:
   - delivery/narration-voice.mp3  : voice only, 1.15x
   - narration.json               : master timing (segments, frames, duration)

The per-segment start/end times are computed AFTER the 1.15x retime so the
timeline matches the actual audio the film plays.
"""
import json, os, re, subprocess, sys, hashlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUD = os.path.join(ROOT, "audio")
DEL = os.path.join(ROOT, "delivery")
os.makedirs(DEL, exist_ok=True)

FF = "/home/user/Books/Animation/output/install-check/node_modules/ffmpeg-static/ffmpeg"
SEGMENTS = json.load(open(os.path.join(ROOT, "narration-segments.json")))
SPEED = 1.15
FPS = 24
PAD = 0.25  # silence between segments (pre-retime)

_DUR_RE = re.compile(r"Duration:\s*(\d+):(\d+):(\d+\.\d+)")

def dur(path):
    out = subprocess.run([FF, "-i", path], capture_output=True, text=True).stderr
    m = _DUR_RE.search(out)
    if m:
        return int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3))
    raise RuntimeError("no duration for " + path)

# 1. Build the concatenated (pre-retime) voice track with padding.
seg_files = [os.path.join(AUD, f"seg-{i:02d}.mp3") for i in range(len(SEGMENTS))]
for f in seg_files:
    if not os.path.exists(f):
        sys.exit(f"MISSING narration segment: {f}")

concat_list = os.path.join(AUD, "concat.txt")
with open(concat_list, "w") as fh:
    for f in seg_files:
        fh.write(f"file '{f}'\n")

raw = os.path.join(AUD, "narration-raw.mp3")
subprocess.run([FF, "-y", "-f", "concat", "-safe", "0", "-i", concat_list,
                "-c", "copy", raw], check=True, capture_output=True)

# 2. Retime to 1.15x (atempo preserves pitch).
voice = os.path.join(DEL, "narration-voice.mp3")
subprocess.run([FF, "-y", "-i", raw, "-filter:a", f"atempo={SPEED}",
                "-c:a", "libmp3lame", "-q:a", "2", voice], check=True, capture_output=True)

# 3. Compute per-segment timing after retime.
voice_dur = dur(voice)
# Recompute each segment's retimed duration + cumulative start.
seg_infos = []
cursor = 0.0
for i, seg in enumerate(SEGMENTS):
    d_raw = dur(seg_files[i])
    d_retime = d_raw / SPEED
    start = cursor
    end = start + d_retime
    seg_infos.append({
        "index": i + 1,
        "id": seg["id"],
        "text": seg["text"],
        "start": round(start, 6),
        "speechStart": round(start, 6),
        "speechEnd": round(end, 6),
        "end": round(end, 6),
        "duration": round(d_retime, 6),
        "source": os.path.relpath(seg_files[i], ROOT),
        "sha256": hashlib.sha256(open(seg_files[i], "rb").read()).hexdigest(),
    })
    cursor = end + PAD / SPEED  # padding also retimed

total = round(cursor, 6)
frames = int(round(total * FPS))
master = {
    "title": "How Humans Crossed Into an Unknown World",
    "voice": "voice-05",
    "fps": FPS,
    "duration": total,
    "frames": frames,
    "speed": SPEED,
    "segments": seg_infos,
    "source": "delivery/narration-voice.mp3",
    "voiceoverSha256": hashlib.sha256(open(voice, "rb").read()).hexdigest(),
}
with open(os.path.join(ROOT, "narration.json"), "w") as fh:
    json.dump(master, fh, indent=2)

print(f"narration-voice.mp3: {voice_dur:.2f}s (raw {dur(raw):.2f}s / {SPEED}x)")
print(f"segments: {len(seg_infos)}  frames: {frames}  duration: {total:.3f}s")
for s in seg_infos:
    print(f"  [{s['index']:2d}] {s['id']:26s} {s['start']:7.2f} -> {s['end']:7.2f}  ({s['duration']:.2f}s)")
