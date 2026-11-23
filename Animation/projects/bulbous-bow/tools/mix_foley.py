#!/usr/bin/env python3
"""Build the project-local foley bed from external CC0/Unlicense one-shots.

Sources live outside Git under Animation/output/bulbous-bow/sfx-src (downloaded
from github.com/code4fukui/sound-cc0 and github.com/mrbid/Sound-Effects, both
released into the public domain under the Unlicense). Two synth cues (pond
plops and underwater bubbles) complement the recorded material. Output:
audio/foley.flac plus a manifest in audio/foley.json, both on the authored
narration clock; the 1.2x programme speed is applied later by finish.py.
"""
import array, json, math, os, re, shutil, subprocess, wave
from pathlib import Path

P = Path(__file__).resolve().parents[1]
R = P.parents[2]
FF = os.environ.get('FFMPEG_PATH') or shutil.which('ffmpeg') or str(
    R / 'psychology-of-human-attraction/node_modules/ffmpeg-static/ffmpeg')
SRC = R / 'Animation/output/bulbous-bow/sfx-src'
RATE = 48000
DURATION = 205.25
SPEED = float(re.search(r'SPEED\s*=\s*([0-9.]+)', (P / 'speed.js').read_text()).group(1))

SOURCES = {
    'steel1': SRC / 'sound-cc0-main/steel1.wav',
    'metal1': SRC / 'sound-cc0-main/metal1.wav',
    'cracker1': SRC / 'sound-cc0-main/cracker1.wav',
    'cracker2': SRC / 'sound-cc0-main/cracker2.wav',
    'bell1': SRC / 'sound-cc0-main/bell1.wav',
    'engine': SRC / 'Sound-Effects-main/engine.wav',
    'machine': SRC / 'Sound-Effects-main/machine.wav',
    'machinehum': SRC / 'Sound-Effects-main/machinehum.wav',
    'swosh': SRC / 'Sound-Effects-main/swosh.wav',
    'brown': SRC / 'Sound-Effects-main/brown.wav',
}
LICENSES = {
    'github.com/code4fukui/sound-cc0': 'Unlicense (public domain)',
    'github.com/mrbid/Sound-Effects': 'Unlicense (public domain)',
}

# Narration-clock events: start, source, gain, optional loop step (seconds),
# optional loop end (exclusive, narration seconds) so beds never leak into
# scenes where they do not belong.
EVENTS = [
    # Dry dock inspection
    (2.0, 'steel1', 0.10, None, None), (8.5, 'cracker1', 0.09, None, None),
    (14.0, 'metal1', 0.10, None, None), (20.5, 'steel1', 0.08, None, None),
    (24.5, 'swosh', 0.10, None, None),
    # Underway: engine and sea bed, stopped at the descent
    (30.0, 'engine', 0.05, 4.2, 63.5), (30.0, 'brown', 0.05, 5.5, 63.5),
    (41.0, 'swosh', 0.09, None, None), (55.0, 'metal1', 0.06, None, None),
    # Below the waterline
    (64.5, 'brown', 0.07, 4.2, 85.0), (66.0, 'swosh', 0.11, None, None),
    (74.0, 'cracker2', 0.05, None, None),
    (70.0, 'bubble', 0.05, 2.7, 85.0), (76.0, 'bubble', 0.045, 3.1, 85.0),
    # Interference explanation
    (88.0, 'swosh', 0.08, None, None), (97.0, 'swosh', 0.07, None, None),
    # Ripple pond (synth plops on each source drop)
    (106.0, 'swosh', 0.07, None, None),
    (107.5, 'plop', 0.09, None, None), (111.0, 'plop', 0.09, None, None),
    (114.5, 'plop', 0.09, None, None), (117.8, 'plop', 0.08, None, None),
    # Outdoor design basin machinery
    (121.0, 'machine', 0.05, 5.8, 156.5), (124.0, 'machinehum', 0.04, 5.0, 156.5),
    (133.0, 'swosh', 0.07, None, None), (146.0, 'metal1', 0.06, None, None),
    # Naval laboratory tow carriage
    (158.0, 'machine', 0.06, 4.0, 175.5),
    (160.5, 'steel1', 0.08, None, None), (168.0, 'metal1', 0.07, None, None),
    (172.5, 'cracker1', 0.06, None, None),
    # Cargo terminal
    (178.0, 'steel1', 0.11, None, None), (179.5, 'engine', 0.05, 3.0, 186.5),
    (181.5, 'metal1', 0.09, None, None), (184.0, 'cracker1', 0.08, None, None),
    # Final voyage
    (187.5, 'swosh', 0.10, None, None), (189.0, 'engine', 0.05, 4.5, 204.0),
    (189.0, 'brown', 0.04, 4.5, 204.0), (196.5, 'bell1', 0.07, None, None),
    (203.0, 'swosh', 0.06, None, None),
]


def load(source):
    """Decode any source to 48 kHz mono PCM via ffmpeg."""
    raw = subprocess.run([FF, '-v', 'error', '-i', str(source), '-f', 's16le',
                          '-ar', str(RATE), '-ac', '1', '-'],
                         capture_output=True, check=True).stdout
    samples = array.array('h')
    samples.frombytes(raw)
    return samples


def synth(kind):
    if kind == 'plop':
        n = int(0.40 * RATE)
        out = array.array('h', bytes(2 * n))
        phase = 0.0
        for i in range(n):
            t = i / RATE
            freq = 520 - 340 * min(1.0, t / 0.25)
            phase += 2 * math.pi * freq / RATE
            v = math.sin(phase) * math.exp(-t * 7.0) * 0.8
            out[i] = int(max(-1, min(1, v)) * 32767)
        return out
    if kind == 'bubble':
        n = int(0.35 * RATE)
        out = array.array('h', bytes(2 * n))
        for k, freq in enumerate((880, 1160, 740)):
            start = int(k * 0.09 * RATE)
            for i in range(min(int(0.22 * RATE), n - start)):
                t = i / RATE
                v = math.sin(2 * math.pi * freq * t) * math.exp(-t * 16) * 0.7
                out[start + i] += int(max(-1, min(1, v)) * 32767)
        return out
    raise ValueError(kind)


def main():
    missing = [str(p) for p in SOURCES.values() if not p.is_file()]
    if missing:
        raise SystemExit('Missing external SFX sources (download the two Unlicense repos first): '
                         + ', '.join(missing))
    clips = {}
    for name, path in SOURCES.items():
        clips[name] = load(path)
    for kind in ('plop', 'bubble'):
        clips[kind] = synth(kind)

    total = int((DURATION + 1.0) * RATE)
    mix = array.array('h', bytes(2 * total))
    placed = []
    for start, name, gain, step, until in EVENTS:
        clip = clips[name]
        cursor = start
        hits = 0
        while cursor < DURATION and cursor < (until if until is not None else DURATION):
            offset = int(cursor * RATE)
            head = max(0, offset)
            tail = min(total, offset + len(clip))
            for i in range(head, tail):
                s = clip[i - offset]
                # 8 ms edge fades keep one-shot joins click-free.
                edge = min(i - head, tail - 1 - i, int(0.008 * RATE))
                if edge < int(0.008 * RATE) and edge >= 0:
                    s = int(s * edge / max(1, int(0.008 * RATE)))
                mix[i] = max(-32768, min(32767, mix[i] + int(s * gain)))
            hits += 1
            if step is None:
                break
            cursor += step
        placed.append({'start': start, 'source': name, 'gain': gain,
                       'loopStepSeconds': step, 'loopEndSeconds': until,
                       'repetitions': hits})

    peak = max(1, max(abs(v) for v in mix))
    target = int(0.12 * 32767)
    if peak > target:
        scale = target / peak
        for i in range(len(mix)):
            mix[i] = int(mix[i] * scale)

    out = P / 'audio'
    out.mkdir(exist_ok=True)
    pcm = out / 'foley.pcm'
    pcm.write_bytes(mix.tobytes())
    flac = out / 'foley.flac'
    subprocess.run([FF, '-y', '-v', 'error', '-f', 's16le', '-ar', str(RATE),
                    '-ac', '1', '-i', str(pcm), str(flac)], check=True)
    pcm.unlink()
    manifest = {
        'seed': 'bulbous-bow-foley-v1',
        'description': 'External public-domain one-shots plus two synth cues under the narration; '
                       'mixed on the narration clock, sped with the programme by finish.py at '
                       f'{SPEED}x. No music.',
        'sources': LICENSES,
        'events': placed,
        'normalizationPeak': 0.12,
        'flacSha256': __import__('hashlib').file_digest(open(flac, 'rb'), 'sha256').hexdigest(),
    }
    (out / 'foley.json').write_text(json.dumps(manifest, indent=2) + '\n')
    print(f'Mixed {len(placed)} foley events into {flac.relative_to(P)} '
          f'({flac.stat().st_size} bytes) at narration clock')


if __name__ == '__main__':
    main()
