#!/usr/bin/env python3
"""Synthesize and mix a procedural, non-diegetic SFX draft (audio only).

Usage: python design_sfx.py /path/to/ffmpeg
The source narration and existing score are never overwritten. Cues are based on
an unverified caption/visual clock; this is a draft requiring human listening.
"""
import hashlib
import json
import math
import pathlib
import subprocess
import sys
import tempfile
import wave

import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent
FFMPEG = sys.argv[1]
RATE = 48000
PLAN = json.loads((ROOT / 'sfx-cues.json').read_text())
TIMELINE = json.loads((ROOT / 'timeline.json').read_text())
VOICE = ROOT / 'exports/narration-full.mp3'
SCORE = ROOT / 'exports/black-hole-voice-score.mp3'
OUT = ROOT / 'exports'


def digest(path):
    h = hashlib.sha256()
    with path.open('rb') as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b''):
            h.update(block)
    return h.hexdigest()


def decode(src, dst, channels):
    subprocess.run([FFMPEG, '-v', 'error', '-y', '-i', str(src), '-ar', str(RATE),
                    '-ac', str(channels), '-c:a', 'pcm_s16le', str(dst)], check=True)


def filtered_noise(rng, n, window):
    # Moving average is a simple, reproducible low-pass, with no sample assets.
    noise = rng.standard_normal(n + window).astype(np.float32)
    sums = np.concatenate(([0.0], np.cumsum(noise, dtype=np.float64)))
    out = (sums[window:window + n] - sums[:n]) / math.sqrt(window)
    return np.clip(out, -3, 3).astype(np.float32) / 3


def effect(event):
    n = round(event['duration'] * RATE)
    t = np.arange(n, dtype=np.float64) / RATE
    q = t / event['duration']
    env = np.sin(np.pi * np.clip(q, 0, 1)) ** 2
    rng = np.random.default_rng(20261125 + int(event['id'].split('-')[1]))
    kind = event['kind']
    if kind in ('air', 'engine', 'sweep', 'stretch', 'tension', 'turn'):
        noise = filtered_noise(rng, n, 90 if kind in ('sweep', 'turn') else 240)
    if kind == 'air':
        raw = .48 * noise + .22 * np.sin(2*np.pi*102*t) + .13*np.sin(2*np.pi*153*t+.7)
    elif kind == 'engine':
        raw = .48*np.sin(2*np.pi*(58*t+4*t*t/event['duration'])) + .18*np.sin(2*np.pi*92*t) + .27*noise
    elif kind == 'tension':
        raw = .48*np.sin(2*np.pi*51*t) + .23*np.sin(2*np.pi*76*t+.3) + .22*noise
    elif kind in ('sweep', 'turn', 'stretch'):
        f0, f1 = {'sweep': (310, 510), 'turn': (280, 145), 'stretch': (220, 95)}[kind]
        chirp = np.sin(2*np.pi*(f0*t + .5*(f1-f0)*t*t/event['duration']))
        raw = .45*chirp + .26*noise + .13*np.sin(2*np.pi*(f0*.51)*t)
    elif kind == 'tone':
        raw = .55*np.sin(2*np.pi*220*t) + .24*np.sin(2*np.pi*330*t+.2)
    elif kind == 'glimmer':
        raw = (.25*np.sin(2*np.pi*440*t) + .22*np.sin(2*np.pi*554.37*t+.3)
               + .15*np.sin(2*np.pi*659.25*t+.7))*(.6+.4*np.sin(2*np.pi*.45*t)**2)
    elif kind in ('ticks', 'signal', 'data'):
        raw = np.zeros(n, dtype=np.float64)
        if kind == 'ticks':
            offsets = np.arange(.12, event['duration']-.05, .62)
        elif kind == 'signal':
            offsets = np.array([.06, .30, .68]) * event['duration']
        else:
            offsets = np.array([.08, .38, .66]) * event['duration']
        for i, start in enumerate(offsets):
            x = t - start
            active = (x >= 0) & (x < .22)
            # Smooth onset and exponential decay avoid synthesized clicks.
            z = x[active]
            attack = np.minimum(z / .012, 1)
            envelope = attack*np.exp(-z*18)*np.minimum((.22-z)/.02, 1).clip(0, 1)
            freq = (530 if kind == 'ticks' else 420 if kind == 'signal' else 610) + i*30
            raw[active] += .65 * envelope * np.sin(2*np.pi*freq*z)
    else:
        raise ValueError(f'Unknown SFX family: {kind}')
    # Window every event: no clicks at its boundaries. Speech ducking is
    # applied later and equally to both mixed versions and the SFX stem.
    return (raw * env * (.026 * event['gain'])).astype(np.float32)


def write_pcm(out, left, right):
    samples = np.stack((left, right), axis=-1)
    out.writeframesraw((np.clip(samples, -1, 1)*32767).astype('<i2').tobytes())


def encode(src, target, bitrate):
    subprocess.run([FFMPEG, '-v', 'error', '-y', '-i', str(src), '-c:a', 'libmp3lame',
                    '-b:a', bitrate, str(target)], check=True)


def main():
    if abs(PLAN['duration'] - TIMELINE['duration']) > .001:
        raise ValueError('SFX plan and narration timeline disagree')
    events = PLAN['events']
    assert len({e['id'] for e in events}) == len(events)
    for e in events:
        assert 0 <= e['start'] < PLAN['duration'] and 0 < e['duration'] <= 10
        assert e['start'] + e['duration'] <= PLAN['duration']
        assert 0 < e['gain'] <= 1 and -1 <= e['pan'] <= 1
    # The horizon is explicitly not a physical wall. No SFX crosses its cue.
    assert not any(e['start'] < 164.73 < e['start']+e['duration'] for e in events)
    expected = round(TIMELINE['duration'] * RATE)
    with tempfile.TemporaryDirectory(prefix='bh-sfx-') as tmp:
        tmp = pathlib.Path(tmp)
        src_voice, src_score = tmp/'voice.wav', tmp/'score.wav'
        decode(VOICE, src_voice, 1)
        decode(SCORE, src_score, 2)
        with wave.open(str(src_voice), 'rb') as v, wave.open(str(src_score), 'rb') as s:
            frames = v.getnframes()
            if abs(frames-expected) > .05*RATE or abs(s.getnframes()-frames) > .05*RATE:
                raise ValueError('Source audio durations differ from timeline')
            # A one-second moving speech estimate gives SFX gentle side-chain
            # attenuation while the narration/score are never gated or retimed.
            hop = int(.08*RATE)
            rms = []
            while True:
                data = v.readframes(hop)
                if not data:
                    break
                a = np.frombuffer(data, dtype='<i2').astype(np.float32)/32768
                rms.append(float(np.sqrt(np.mean(a*a))))
            level = np.clip((np.asarray(rms)-.008)/.06, 0, 1)
            level = np.convolve(level, np.ones(13)/13, mode='same')
            block_times = (np.arange(len(level))+.5)*hop/RATE
            v.rewind();s.rewind()
            names = ['stem', 'voice_sfx', 'score_sfx']
            paths = {name: tmp/f'{name}.wav' for name in names}
            outputs = {name: wave.open(str(paths[name]), 'wb') for name in names}
            for w in outputs.values():
                w.setparams((2, 2, RATE, 0, 'NONE', 'not compressed'))
            max_sfx = max_voice_mix = max_score_mix = sum_fx2 = 0.0
            effect_cache = {}
            chunk = RATE*8
            try:
                for first in range(0, frames, chunk):
                    n = min(chunk, frames-first)
                    voice = np.frombuffer(v.readframes(n), dtype='<i2').astype(np.float32)/32768
                    score = np.frombuffer(s.readframes(n), dtype='<i2').astype(np.float32).reshape(-1,2)/32768
                    if len(voice)!=n or len(score)!=n:
                        raise ValueError('Audio truncated during mixing')
                    fx = np.zeros((n,2), dtype=np.float32)
                    for e in events:
                        begin = round(e['start']*RATE);end = begin+round(e['duration']*RATE)
                        if begin >= first+n or end <= first:
                            continue
                        if e['id'] not in effect_cache:
                            effect_cache[e['id']] = effect(e)
                        a, b = max(first,begin), min(first+n,end)
                        sample = effect_cache[e['id']][a-begin:b-begin]
                        pan = e['pan']*.75
                        fx[a-first:b-first,0] += sample*math.sqrt((1-pan)/2)
                        fx[a-first:b-first,1] += sample*math.sqrt((1+pan)/2)
                        if end <= first+n:
                            del effect_cache[e['id']]
                    times = (np.arange(n)+first)/RATE
                    duck = (1-.55*np.interp(times, block_times, level, left=level[0], right=level[-1])).astype(np.float32)
                    fx *= duck[:,None]
                    dry = voice*.95
                    left_dry, right_dry = dry+fx[:,0], dry+fx[:,1]
                    left_score, right_score = score[:,0]+fx[:,0], score[:,1]+fx[:,1]
                    max_sfx = max(max_sfx, float(np.max(np.abs(fx))))
                    max_voice_mix = max(max_voice_mix, float(np.max(np.abs(left_dry))), float(np.max(np.abs(right_dry))))
                    max_score_mix = max(max_score_mix, float(np.max(np.abs(left_score))), float(np.max(np.abs(right_score))))
                    sum_fx2 += float(np.sum(fx.astype(np.float64)**2))
                    if max(max_voice_mix,max_score_mix) >= .98:
                        raise ValueError('SFX mix would clip; reduce gains before encoding')
                    write_pcm(outputs['stem'], fx[:,0], fx[:,1])
                    write_pcm(outputs['voice_sfx'], left_dry, right_dry)
                    write_pcm(outputs['score_sfx'], left_score, right_score)
                    print(f'SFX mixed {min(first+n,frames)/RATE:.1f}/{frames/RATE:.1f}s', flush=True)
            finally:
                for w in outputs.values():
                    w.close()
        targets = {'stem': OUT/'black-hole-sfx-stem.mp3',
                   'voice_sfx': OUT/'black-hole-voice-sfx.mp3',
                   'score_sfx': OUT/'black-hole-voice-score-sfx.mp3'}
        for name, target in targets.items():
            encode(paths[name],target,'128k' if name == 'stem' else '192k')
    report = dict(duration=frames/RATE, sampleRate=RATE, channels=2,
                  sourceVoiceSha256=digest(VOICE), sourceScoreSha256=digest(SCORE),
                  cuePlanSha256=digest(ROOT/'sfx-cues.json'),
                  files={name:dict(path=str(path.relative_to(ROOT)),sha256=digest(path)) for name,path in targets.items()},
                  cueCount=len(events), families=sorted({e['kind'] for e in events}),
                  chapters=sorted({e['chapter'] for e in events}),
                  sfxPeak=max_sfx, sfxStereoRms=math.sqrt(sum_fx2/(2*frames)),
                  voiceSfxPreEncodePeak=max_voice_mix, scoreSfxPreEncodePeak=max_score_mix,
                  method='original procedural non-diegetic synthesis; 80ms speech RMS with 1s smoothing; SFX-only ducking; no narration retiming',
                  crossing='no event crosses 164.73 seconds', listening='not human listened or approved')
    (ROOT/'sfx-report.json').write_text(json.dumps(report,indent=2)+'\n')
    print(json.dumps(report,indent=2))


if __name__ == '__main__':
    main()
