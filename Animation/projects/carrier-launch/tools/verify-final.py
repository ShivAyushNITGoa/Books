#!/usr/bin/env python3
"""Actual encoded-file checks; never accepts a source still as delivery proof."""
from pathlib import Path
import hashlib, json, math, re, subprocess, os
import imageio_ffmpeg
from PIL import Image, ImageStat

PROJECT = Path(__file__).resolve().parents[1]
OUT = PROJECT.parents[1] / 'output' / 'carrier-launch'
VIDEO = Path(os.environ['VIDEO_FILE']) if os.environ.get('VIDEO_FILE') else (OUT / 'runway-at-sea-2k.mp4' if (OUT / 'runway-at-sea-2k.mp4').exists() else PROJECT / 'delivery' / 'runway-at-sea-2k.mp4')
QA = OUT / 'qa'
QA.mkdir(parents=True, exist_ok=True)
metadata = json.loads(VIDEO.with_suffix('.json').read_text())
assert metadata['revision'] == 5
assert metadata['width'] == 1440 and metadata['height'] == 2560
assert metadata['fps'] == 24 and metadata['frames'] == 2176
assert metadata['fullFilm'] and metadata['decodePassed']
ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
# Treat damaged packets as fatal, not merely log messages.
subprocess.run([ffmpeg, '-v', 'error', '-xerror', '-err_detect', 'explode', '-i', str(VIDEO), '-map', '0:v:0', '-map', '0:a:0', '-f', 'null', '-'], check=True)
count, seconds = imageio_ffmpeg.count_frames_and_secs(str(VIDEO))
assert count == 2176 and abs(seconds - 2176 / 24) < .02, (count, seconds)
generator = imageio_ffmpeg.read_frames(str(VIDEO))
try:
    encoded = next(generator)
finally:
    generator.close()
assert tuple(encoded['size']) == (1440, 2560) and encoded['fps'] == 24, encoded
assert encoded.get('audio_codec') == 'aac', encoded

cues = [0, 1.5, 5, 10, 14.5, 17.5, 20, 25, 26.5, 29, 30, 33.5, 35.5, 37.4, 38.3, 39.5, 40.5, 42, 43, 44.5, 45.7, 48.5, 52, 56, 58.5, 60.5, 61.4, 62.5, 65, 68, 71, 75, 76.8, 77.5, 80, 83.5, 86.5, 89.5, 90.5]
frames = [round(t * 24) for t in cues]
expression = '+'.join(f'eq(n\\,{n})' for n in frames)
subprocess.run([ffmpeg, '-y', '-v', 'error', '-i', str(VIDEO), '-vf', 'select=' + expression, '-fps_mode', 'vfr', '-compression_level', '3', str(QA / 'encoded-%02d.png')], check=True)
probes = []
for i, (time, frame) in enumerate(zip(cues, frames), 1):
    path = QA / f'encoded-{i:02d}.png'
    image = Image.open(path).convert('RGB')
    assert image.size == (1440, 2560)
    stat = ImageStat.Stat(image.resize((90, 160), Image.Resampling.BOX))
    mean, deviation = sum(stat.mean) / 3, sum(stat.stddev) / 3
    assert mean > 10 and deviation > 3, (time, mean, deviation)
    probes.append({'time': time, 'frame': frame, 'file': path.name, 'mean': mean, 'std': deviation})


result = subprocess.run([ffmpeg, '-hide_banner', '-nostats', '-i', str(VIDEO), '-map', '0:a:0', '-af', 'ebur128=peak=true', '-f', 'null', '-'], check=True, capture_output=True, text=True)
(QA / 'encoded-audio-loudness.txt').write_text(result.stderr)
summary = result.stderr.rsplit('Summary:', 1)[-1]
loudness = float(re.search(r'I:\s*(-?[\d.]+) LUFS', summary).group(1))
peak = float(re.search(r'Peak:\s*(-?[\d.]+) dBFS', summary).group(1))
assert -17 < loudness < -15 and peak < 0, (loudness, peak)

hasher = hashlib.sha256()
with VIDEO.open('rb') as stream:
    for block in iter(lambda: stream.read(1024 * 1024), b''):
        hasher.update(block)
report = {'passed': True, 'file': VIDEO.name, 'width': 1440, 'height': 2560, 'fps': 24, 'decodedFrames': count, 'duration': seconds, 'fileBytes': VIDEO.stat().st_size, 'sha256': hasher.hexdigest(), 'wholeFileDecode': True, 'encodedMetadata': encoded, 'probes': probes, 'audioLUFS': loudness, 'audioTruePeakDBFS': peak, 'sourceSha256': metadata['sourceSha256'], 'nativeResolutionAllPasses': metadata['nativeResolutionAllPasses'], 'limits': 'Encoded signal/stream/audio checks. Native frame inspection and final native-player test are separate gates.'}
(QA / 'encoded-verification.json').write_text(json.dumps(report, indent=2) + '\n')
print(json.dumps(report, indent=2))
