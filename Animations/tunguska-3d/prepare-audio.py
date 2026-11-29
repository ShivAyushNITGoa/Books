#!/usr/bin/env python3
"""Speed six generated narration clips by 1.15x, preserving short chapter gaps.

Usage: python3 prepare-audio.py <clip-directory> <output.wav> [ffmpeg]
The clip directory must contain 01.mp3 through 06.mp3 in script order.
"""
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import wave

if len(sys.argv) not in (3, 4):
    raise SystemExit(__doc__)
source = Path(sys.argv[1]).resolve()
output = Path(sys.argv[2]).resolve()
ffmpeg = sys.argv[3] if len(sys.argv) == 4 else os.environ.get('FFMPEG_PATH', 'ffmpeg')
rate = 48000
with tempfile.TemporaryDirectory(prefix='tunguska-audio-') as scratch:
    with wave.open(str(output), 'wb') as combined:
        combined.setparams((1, 2, rate, 0, 'NONE', 'not compressed'))
        for i in range(1, 7):
            wav = Path(scratch) / f'{i:02}.wav'
            subprocess.run([ffmpeg, '-hide_banner', '-loglevel', 'error', '-y',
                            '-i', str(source / f'{i:02}.mp3'), '-af', 'atempo=1.15',
                            '-ac', '1', '-ar', str(rate), '-c:a', 'pcm_s16le', str(wav)], check=True)
            with wave.open(str(wav), 'rb') as part:
                combined.writeframes(part.readframes(part.getnframes()))
            combined.writeframes(b'\0\0' * int(rate * 0.32))
        combined.writeframes(b'\0\0' * rate)
print(output)
