#!/usr/bin/env python3
"""Build the Lake Nyos foley bed from external CC0/Unlicense one-shots.

Sources live outside Git under Animation/output/bulbous-bow/sfx-src (downloaded
from github.com/code4fukui/sound-cc0 and github.com/mrbid/Sound-Effects, both
released into the public domain under the Unlicense). Two synth cues (water
plops and gas bubbles) complement the recorded material. Output: audio/foley.flac
plus a manifest in audio/foley.json, both on the authored narration clock; the
programme speed (1.15x) is applied later by finish.py.
"""
import array, json, math, os, re, shutil, subprocess
from pathlib import Path

P = Path(__file__).resolve().parents[1]
R = P.parents[2]
FF = os.environ.get('FFMPEG_PATH') or shutil.which('ffmpeg') or str(
    R / 'psychology-of-human-attraction/node_modules/ffmpeg-static/ffmpeg')
SRC = R / 'Animation/output/bulbous-bow/sfx-src'
RATE = 48000
DURATION = json.loads((P / 'narration.json').read_text())['duration']
SPEED = float(re.search(r'SPEED\s*=\s*([0-9.]+)', (P / 'speed.js').read_text()).group(1))

SOURCES = {
    'brown': SRC / 'Sound-Effects-main/brown.wav',
    'swosh': SRC / 'Sound-Effects-main/swosh.wav',
    'cracker1': SRC / 'sound-cc0-main/cracker1.wav',
    'cracker2': SRC / 'sound-cc0-main/cracker2.wav',
    'metal1': SRC / 'sound-cc0-main/metal1.wav',
    'steel1': SRC / 'sound-cc0-main/steel1.wav',
    'machinehum': SRC / 'Sound-Effects-main/machinehum.wav',
    'engine': SRC / 'Sound-Effects-main/engine.wav',
    'bell1': SRC / 'sound-cc0-main/bell1.wav',
}
LICENSES = {
    'github.com/code4fukui/sound-cc0': 'Unlicense (public domain)',
    'github.com/mrbid/Sound-Effects': 'Unlicense (public domain)',
}

# Narration-clock events: start, source, gain, optional loop step (seconds),
# optional loop end (exclusive, narration seconds) so beds never leak into
# scenes where they do not belong.
EVENTS = [
    # Ch1 night village: soft night-air bed, then the lake transit
    (0.8, 'brown', 0.05, 6.0, 16.4),
    (17.3, 'swosh', 0.08, None, None),
    # Ch2 crater lake: water laps
    (22.5, 'plop', 0.06, None, None),
    (25.8, 'plop', 0.05, None, None),
    # Ch3-4 cross-section: leak bubbles and deep pressure bed
    (28.0, 'swosh', 0.07, None, None),
    (30.0, 'bubble', 0.05, 2.8, 35.5),
    (36.8, 'bubble', 0.05, 2.5, 47.0),
    (37.0, 'brown', 0.04, 4.2, 47.0),
    (41.0, 'metal1', 0.05, None, None),
    # Ch5 sealed bottle: fizz, then the cap pops and gas rushes
    (48.5, 'plop', 0.07, None, None),
    (51.0, 'bubble', 0.05, 1.6, 53.0),
    (53.15, 'cracker1', 0.12, None, None),
    (53.3, 'swosh', 0.10, None, None),
    # Ch6 eruption: pop, rumble bed, surge, churning water
    (54.7, 'cracker2', 0.09, None, None),
    (55.0, 'brown', 0.11, 3.6, 68.6),
    (56.3, 'swosh', 0.10, None, None),
    (57.5, 'bubble', 0.055, 2.2, 66.0),
    (60.5, 'swosh', 0.08, None, None),
    # Ch7 valley roll: the cloud moving downhill
    (69.7, 'swosh', 0.11, None, None),
    (70.5, 'brown', 0.10, 4.4, 80.2),
    (74.5, 'swosh', 0.08, None, None),
    # Ch8 morning after: quiet breeze and a memorial bell
    (81.0, 'brown', 0.03, 5.5, 90.0),
    (84.5, 'bell1', 0.06, None, None),
    (90.0, 'plop', 0.04, None, None),
    # Ch9 degassing pipes: machinery hum and metal work
    (96.8, 'swosh', 0.08, None, None),
    (98.5, 'machinehum', 0.05, 5.2, 114.2),
    (103.5, 'engine', 0.04, 4.6, 114.2),
    (106.5, 'metal1', 0.06, None, None),
    (111.5, 'steel1', 0.05, None, None),
    # Ch10 final: swell, low wind, closing bell
    (115.6, 'swosh', 0.08, None, None),
    (118.5, 'brown', 0.04, 4.6, 126.8),
    (121.5, 'bell1', 0.07, None, None),
    (126.0, 'swosh', 0.05, None, None),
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
        'seed': 'lake-nyos-foley-v1',
        'description': 'External public-domain one-shots plus two synth cues (water plops, gas '
                       'bubbles) under the narration: night wind, lake laps, leak bubbles, the '
                       'bottle pop, eruption rumble, valley roll, morning bell and degassing '
                       f'machinery. Mixed on the narration clock, sped with the programme by '
                       f'finish.py at {SPEED}x. No music.',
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
