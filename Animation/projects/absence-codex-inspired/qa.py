#!/usr/bin/env python3
"""Validate a completed full export. Writes output/qa.json only on success."""
import hashlib
import json
from pathlib import Path
import re
import subprocess
import imageio_ffmpeg

here = Path(__file__).resolve().parent
video = here / 'output/absence-codex-inspired-1080.mp4'
report = here / 'output/qa.json'
report.unlink(missing_ok=True)
assert video.is_file(), 'Render did not complete successfully'
ff = imageio_ffmpeg.get_ffmpeg_exe()
def ffmpeg(*args, check=True):
    result = subprocess.run([ff, '-hide_banner', *args], stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if check and result.returncode:
        raise RuntimeError(result.stderr[-5000:])
    return result.stderr

metadata = ffmpeg('-i', str(video), check=False)
assert re.search(r'Duration: 00:02:14\.00', metadata), metadata
assert re.search(r'Video: h264.*1080x1920.*30 fps', metadata), metadata
assert re.search(r'Audio: aac.*48000 Hz, stereo', metadata), metadata
decode = ffmpeg('-i', str(video), '-map', '0:v:0', '-f', 'null', '-')
frames = re.findall(r'frame=\s*(\d+)', decode)
assert frames and int(frames[-1]) == 4020, decode[-2000:]
audio = ffmpeg('-i', str(video), '-map', '0:a:0', '-af', 'volumedetect', '-f', 'null', '-')
mean = re.search(r'mean_volume: ([\-\d.]+) dB', audio)
peak = re.search(r'max_volume: ([\-\d.]+) dB', audio)
assert mean and peak, audio[-2000:]
assert float(peak.group(1)) < 0, 'Audio peaks at or above full scale'
audit = json.loads((here / 'output/frame-audit.json').read_text())
assert audit['frames'] == 4020 and audit['errors'] == [], audit
h = hashlib.sha256()
with video.open('rb') as f:
    for chunk in iter(lambda: f.read(1024 * 1024), b''):
        h.update(chunk)
result = {'duration_seconds': 134, 'width': 1080, 'height': 1920, 'fps': 30,
          'frames_decoded': 4020, 'audio_mean_db': float(mean.group(1)),
          'audio_peak_db': float(peak.group(1)), 'bytes': video.stat().st_size,
          'sha256': h.hexdigest(), 'browser_errors': audit['errors'],
          'render_seconds': audit['renderSeconds']}
report.write_text(json.dumps(result, indent=2) + '\n')
print(json.dumps(result, indent=2))
