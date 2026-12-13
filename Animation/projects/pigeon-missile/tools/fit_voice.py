#!/usr/bin/env python3
"""Fit a re-voiced narration onto the locked Project Pigeon narration clock.

The picture (chapter boundaries in direction/timing.js, the 50 camera key rows,
world animations such as the 1944 stamp, and the foley bed) is authored in
narration-clock seconds taken from the original voice-04 takes. A new voice is
therefore placed take-by-take into the *same* slots:

* each new take's measured speech span (20 ms RMS bins, the same detector as
  prepare_audio.py) is cropped with a small margin,
* time-stretched with ffmpeg ``atempo`` so it spans exactly the original
  take's speech span (factors are reported and must stay within MAX_STRETCH),
* and written at the original lead-in offset into a take of exactly the
  original sample count.

Chapter starts/ends, speechStart/speechEnd, DURATION and the frame count are
therefore unchanged; prepare_audio.py then re-measures captions from the new
audio. Words are never edited.

Usage (from Animation/):
  python3 projects/pigeon-missile/tools/fit_voice.py \
      --raw output/pigeon-missile/voice-28-raw --reference projects/pigeon-missile/audio/voice-04
"""
import argparse
import array
import json
import math
import os
from pathlib import Path
import shutil
import subprocess

PROJECT = Path(__file__).resolve().parents[1]
REPO = PROJECT.parents[2]
ENCODER = os.environ.get('FFMPEG_PATH') or shutil.which('ffmpeg') or str(
    REPO / 'psychology-of-human-attraction/node_modules/ffmpeg-static/ffmpeg')
RATE = 44100          # matches the original takes
BIN = RATE // 50      # 20 ms, as in prepare_audio.py
MARGIN = 0.06         # seconds kept around the detected speech span
MAX_STRETCH = 0.12    # |factor - 1| above this would be audible; refuse
FADE = 0.008


def ff(*args, data=None):
    result = subprocess.run([ENCODER, '-hide_banner', '-v', 'error', *map(str, args)],
                            input=data, capture_output=True)
    if result.returncode:
        raise RuntimeError(result.stderr.decode(errors='replace'))
    return result.stdout


def load(path):
    return array.array('h', ff('-i', path, '-ac', 1, '-ar', RATE, '-f', 's16le', '-'))


def speech_span(samples):
    rms = []
    for i in range(0, len(samples), BIN):
        part = samples[i:i + BIN]
        rms.append(math.sqrt(sum(v * v for v in part) / max(1, len(part))) / 32768)
    threshold = max(0.008, max(rms) * 0.025)
    active = [i for i, v in enumerate(rms) if v > threshold]
    if not active:
        raise ValueError('silent take')
    return active[0] * BIN, (active[-1] + 1) * BIN


def stretch(samples, factor):
    """atempo factor > 1 shortens. Chains stay inside atempo's 0.5–2 range."""
    return array.array('h', ff('-f', 's16le', '-ar', RATE, '-ac', 1, '-i', '-',
                               '-af', f'atempo={factor:.6f}', '-f', 's16le', '-',
                               data=samples.tobytes()))


def fade(samples):
    n = min(len(samples) // 2, round(FADE * RATE))
    for i in range(n):
        g = i / n
        samples[i] = round(samples[i] * g)
        samples[-1 - i] = round(samples[-1 - i] * g)
    return samples


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--raw', required=True, help='directory with 01.wav … 09.wav from the new voice')
    parser.add_argument('--reference', default=str(PROJECT / 'audio/voice-04'),
                        help='directory with the original 01.flac … 09.flac that define the clock')
    parser.add_argument('--out', default=str(PROJECT / 'audio'))
    args = parser.parse_args()
    raw, reference, out = Path(args.raw), Path(args.reference), Path(args.out)
    takes = json.loads((PROJECT / 'audio/takes.json').read_text())
    margin = round(MARGIN * RATE)
    report = []
    for take in takes:
        name = Path(take['file']).stem
        original = load(reference / take['file'])
        new = load(raw / f'{name}.wav')
        o0, o1 = speech_span(original)
        n0, n1 = speech_span(new)
        # Target window in the original take, and the matching crop of the new one.
        t0, t1 = max(0, o0 - margin), min(len(original), o1 + margin)
        c0, c1 = max(0, n0 - margin), min(len(new), n1 + margin)
        factor = (c1 - c0) / (t1 - t0)
        if abs(factor - 1) > MAX_STRETCH:
            raise ValueError(f'take {name}: stretch {factor:.3f} is outside ±{MAX_STRETCH}')
        speech = stretch(new[c0:c1], factor)
        target = t1 - t0
        speech = speech[:target] + array.array('h', bytes(2 * max(0, target - len(speech))))
        fade(speech)
        fitted = array.array('h', bytes(2 * len(original)))
        fitted[t0:t1] = speech
        destination = out / take['file']
        ff('-y', '-f', 's16le', '-ar', RATE, '-ac', 1, '-i', '-', '-c:a', 'flac', destination,
           data=fitted.tobytes())
        report.append({'take': take['file'], 'atempo': round(factor, 4),
                       'originalSpeech': round((o1 - o0) / RATE, 3),
                       'newSpeechRaw': round((n1 - n0) / RATE, 3),
                       'samples': len(fitted), 'originalSamples': len(original)})
    print(json.dumps(report, indent=1))


if __name__ == '__main__':
    main()
