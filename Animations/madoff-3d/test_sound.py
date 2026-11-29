#!/usr/bin/env python3
"""Check the rebuilt PCM sound mix and its cue ledger, without rendering video.

Usage: python test_sound.py <scratch-dir> <project-dir>
Requires numpy. Run design_sound.py first.
"""
import hashlib, json, pathlib, sys, wave
import numpy as np

scratch, project = map(pathlib.Path, sys.argv[1:])
report = json.loads((project / 'sound-cues.json').read_text())
pace = json.loads((project / 'pace-map.json').read_text())
voice_path = scratch / 'narration-paced.wav'
assert hashlib.sha256(voice_path.read_bytes()).hexdigest() == report['voiceSha256']
with wave.open(str(voice_path), 'rb') as f:
    assert (f.getnchannels(), f.getsampwidth(), f.getframerate()) == (1, 2, 48000)
    voice = np.frombuffer(f.readframes(f.getnframes()), '<i2').astype(np.float32) / 32768
with wave.open(str(scratch / 'mix-final.wav'), 'rb') as f:
    assert (f.getnchannels(), f.getsampwidth(), f.getframerate()) == (2, 2, 48000)
    mix = np.frombuffer(f.readframes(f.getnframes()), '<i2').reshape(-1, 2).astype(np.float32) / 32768
assert len(mix) == len(voice) == round(pace['duration'] * 48000)
assert np.max(np.abs(mix)) < .90
assert np.max(np.abs(mix[:, 0] - mix[:, 1])) > .001
start, end = report['revealMutedBedAndFx']
# Ignore edges to avoid rounding/fade ambiguity. No global limiter engaged in this mix.
sl = slice(round((start + .1) * 48000), round((end - .1) * 48000))
assert np.max(np.abs(mix[sl] - voice[sl, None] * .86)) < .0001
kinds = {x['kind'] for x in report['events']}
assert {'stamp', 'cash', 'paper', 'tick', 'alarm', 'door', 'foot', 'break', 'cuff'} <= kinds
assert all(0 <= x['start'] < pace['duration'] and -1 <= x['pan'] <= 1 for x in report['events'])
print(f"PASS: {len(voice)/48000:.1f}s stereo mix, {len(report['events'])} cues, bounded peak, voice-only reveal")
