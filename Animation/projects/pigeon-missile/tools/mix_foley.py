#!/usr/bin/env python3
"""Build the Project Pigeon foley bed from external CC0/Unlicense one-shots.

Sources live outside Git under Animation/output/bulbous-bow/sfx-src (downloaded
from github.com/code4fukui/sound-cc0 and github.com/mrbid/Sound-Effects, both
released into the public domain under the Unlicense). One synth cue (pigeon
coo) complements the recorded material. Output: audio/foley.flac plus a
manifest in audio/foley.json, both on the authored narration clock; the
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
    'switch': SRC / 'sound-cc0-main/switch1.wav',
    'blip1': SRC / 'Sound-Effects-main/blip1.wav',
}
LICENSES = {
    'github.com/code4fukui/sound-cc0': 'Unlicense (public domain)',
    'github.com/mrbid/Sound-Effects': 'Unlicense (public domain)',
}

# Narration-clock events: start, source, gain, optional loop step (seconds),
# optional loop end (exclusive, narration seconds) so beds never leak into
# scenes where they do not belong.
EVENTS = [
    # Ch1 hook: pigeon missile over the runway
    (1.0, 'brown', 0.05, 4.0, 13.0),
    (2.0, 'swosh', 0.10, None, None),
    (3.5, 'engine', 0.05, 3.0, 13.0),
    (9.5, 'swosh', 0.08, None, None),
    (12.6, 'blip1', 0.06, None, None),
    # Ch2 bombs scatter on the range
    (14.5, 'brown', 0.04, 2.5, 20.5),
    (15.6, 'swosh', 0.09, None, None),
    (17.1, 'cracker2', 0.07, None, None),
    (18.4, 'cracker2', 0.06, None, None),
    (19.9, 'cracker1', 0.05, None, None),
    # Ch2b Skinner's ridiculous idea
    (25.0, 'swosh', 0.07, None, None),
    (26.9, 'blip1', 0.06, None, None),
    # Ch3 training porch pecks
    (29.5, 'brown', 0.03, 4.0, 45.5),
    (30.5, 'switch', 0.07, 0.75, 45.0),
    (44.5, 'swosh', 0.06, None, None),
    # Ch4 nose-cone cutaway, screen and signals
    (47.5, 'swosh', 0.08, None, None),
    (48.5, 'machinehum', 0.03, 3.0, 64.5),
    (49.5, 'switch', 0.06, 1.1, 64.0),
    (57.0, 'blip1', 0.07, None, None),
    (58.0, 'metal1', 0.05, None, None),
    (59.0, 'blip1', 0.06, None, None),
    (61.0, 'blip1', 0.07, None, None),
    (62.0, 'steel1', 0.05, None, None),
    (63.0, 'blip1', 0.06, None, None),
    # Ch5 the three compartments
    (65.5, 'swosh', 0.07, None, None),
    (67.0, 'switch', 0.06, 0.9, 74.0),
    (72.0, 'blip1', 0.06, None, None),
    # Ch6 engineer and desk pigeon
    (76.2, 'swosh', 0.07, None, None),
    (78.5, 'metal1', 0.05, None, None),
    # Ch7 demonstration flight
    (81.6, 'engine', 0.07, 2.6, 94.0),
    (81.5, 'swosh', 0.11, None, None),
    (84.0, 'brown', 0.05, 3.5, 93.5),
    (88.0, 'swosh', 0.07, None, None),
    (92.0, 'swosh', 0.06, None, None),
    # Ch8 cancelled in 1944
    (95.5, 'swosh', 0.07, None, None),
    (97.4, 'cracker1', 0.10, None, None),
    (98.6, 'metal1', 0.06, None, None),
    (99.5, 'blip1', 0.07, None, None),
    (100.2, 'blip1', 0.06, None, None),
    # Ch9 modern parking lot
    (102.5, 'swosh', 0.07, None, None),
    (103.0, 'brown', 0.03, 4.5, 114.0),
    (108.5, 'coo', 0.09, None, None),
    (110.0, 'switch', 0.05, 0.9, 114.0),
    (111.5, 'coo', 0.08, None, None),
    (113.5, 'bell1', 0.05, None, None),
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
    if kind == 'coo':
        # Two soft warbling coos (pigeon vocalisation), ~1.05 s.
        n = int(1.05 * RATE)
        out = array.array('h', bytes(2 * n))
        for i in range(n):
            t = i / RATE
            seg = t % 0.55
            warble = 0.5 + 0.5 * math.sin(2 * math.pi * 6.5 * t)
            f = (380 - 90 * min(seg / 0.35, 1.0)) * (1 + 0.03 * warble)
            env = math.sin(math.pi * min(seg / 0.45, 1.0)) ** 1.4 if seg < 0.45 else 0.0
            out[i] = int(max(-1, min(1, 0.85 * env * math.sin(2 * math.pi * f * t))) * 32767)
        return out
    raise KeyError(kind)


def main():
    clips = {}
    for name, path in SOURCES.items():
        if not path.is_file():
            raise SystemExit(f'missing source: {path}')
        clips[name] = load(path)
    clips['coo'] = synth('coo')

    total = int(DURATION * RATE) + RATE
    mix = array.array('h', bytes(2 * total))
    placed = []
    for start, name, gain, step, end in EVENTS:
        clip = clips[name]
        at = start
        limit = end if end is not None else start + len(clip) / RATE
        while at < limit:
            off = int(at * RATE)
            take = min(len(clip), total - off, int((limit - at) * RATE))
            if take <= 0:
                break
            for i in range(take):
                v = mix[off + i] + int(clip[i] * gain)
                mix[off + i] = max(-32768, min(32767, v))
            placed.append({'source': name, 'start': round(at, 3),
                           'gain': gain, 'samples': take})
            if step is None:
                break
            at += step

    out_dir = P / 'audio'
    out_dir.mkdir(exist_ok=True)
    raw = mix.tobytes()
    wav = out_dir / '.foley.wav'
    import wave
    with wave.open(str(wav), 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(RATE)
        f.writeframes(raw)
    flac = out_dir / 'foley.flac'
    subprocess.run([FF, '-y', '-v', 'error', '-i', str(wav), '-c:a', 'flac',
                    str(flac)], check=True)
    wav.unlink()
    (out_dir / 'foley.json').write_text(json.dumps({
        'description': ('Project Pigeon foley (CC0/unlicense): runway wind and drone, '
                        'bomb whooshes and impacts, lab peck ticks, screen hum, signal '
                        'blips and fin clanks, launch engine, cancellation stamp, '
                        'parking-lot coos and bell (narration clock).'),
        'duration': DURATION, 'speed': SPEED, 'sources': {k: str(v) for k, v in SOURCES.items()},
        'licenses': LICENSES, 'events': placed,
    }, indent=2))
    print(f'wrote {flac} ({len(placed)} events)')


if __name__ == '__main__':
    main()
