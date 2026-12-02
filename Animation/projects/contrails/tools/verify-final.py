#!/usr/bin/env python3
"""Actual encoded-file checks; never accepts a source still as delivery proof."""
from pathlib import Path
import hashlib, json, math, re, subprocess
import imageio_ffmpeg
from PIL import Image, ImageStat

PROJECT = Path(__file__).resolve().parents[1]
OUT = PROJECT.parents[1] / 'output' / 'contrails'
VIDEO = OUT / 'cloud-artist-2k-portrait.mp4'
QA = OUT / 'final-qa'
QA.mkdir(parents=True, exist_ok=True)
metadata = json.loads(VIDEO.with_suffix('.json').read_text())
assert metadata['width'] == 1440 and metadata['height'] == 2560
assert metadata['fps'] == 24 and metadata['frames'] == 2312
assert metadata['fullFilm'] and metadata['previewSelected'] and metadata['decodePassed']
ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
# Treat damaged packets as fatal, not merely log messages.
subprocess.run([ffmpeg, '-v', 'error', '-xerror', '-err_detect', 'explode', '-i', str(VIDEO), '-map', '0:v:0', '-map', '0:a:0', '-f', 'null', '-'], check=True)
count, seconds = imageio_ffmpeg.count_frames_and_secs(str(VIDEO))
assert count == 2312 and abs(seconds - 2312 / 24) < .02, (count, seconds)
generator = imageio_ffmpeg.read_frames(str(VIDEO))
try:
    encoded = next(generator)
finally:
    generator.close()
assert tuple(encoded['size']) == (1440, 2560) and encoded['fps'] == 24, encoded
assert encoded.get('audio_codec') == 'aac', encoded

cues = [0, 3.5, 6.3, 9.5, 14.5, 16, 25.5, 30.5, 33.8, 36.5, 40, 43.5, 45.4, 49.5, 51.5, 55.5, 60.5, 64.4, 66, 68.5, 71.8, 75, 77.8, 79.5, 83, 86.5, 90, 95, 96.2]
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
    if time in (66, 68.5):
        image.crop((320, 540, 1120, 1120)).save(QA / f'gauge-detail-{time}.png')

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
report = {'passed': True, 'file': VIDEO.name, 'width': 1440, 'height': 2560, 'fps': 24, 'decodedFrames': count, 'duration': seconds, 'fileBytes': VIDEO.stat().st_size, 'sha256': hasher.hexdigest(), 'wholeFileDecode': True, 'encodedMetadata': encoded, 'probes': probes, 'audioLUFS': loudness, 'audioTruePeakDBFS': peak, 'sourceSha256': metadata['sourceSha256'], 'volumeScale': metadata.get('volumeScale'), 'limits': 'Encoded signal/stream/audio checks. Native frame inspection and final native-player test are separate gates.'}
(QA / 'encoded-verification.json').write_text(json.dumps(report, indent=2) + '\n')
print(json.dumps(report, indent=2))
