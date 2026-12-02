#!/usr/bin/env python3
"""Verify draft SFX provenance, activity, timing, stereo and safe mix levels.

Usage: python test_sfx.py /path/to/ffmpeg
These numerical checks do not replace a human listening or synchronization pass.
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

ROOT=pathlib.Path(__file__).resolve().parent
FFMPEG=sys.argv[1]
RATE=48000
plan=json.loads((ROOT/'sfx-cues.json').read_text())
report=json.loads((ROOT/'sfx-report.json').read_text())
timeline=json.loads((ROOT/'timeline.json').read_text())

def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

assert sha(ROOT/'sfx-cues.json')==report['cuePlanSha256']
assert sha(ROOT/'exports/narration-full.mp3')==report['sourceVoiceSha256']
assert sha(ROOT/'exports/black-hole-voice-score.mp3')==report['sourceScoreSha256']
for info in report['files'].values():
    assert sha(ROOT/info['path'])==info['sha256']
events=plan['events']
assert len(events)==report['cueCount']>=60
assert len({e['chapter'] for e in events})==9
assert len({e['kind'] for e in events})>=8
assert all(0<=e['start']<e['start']+e['duration']<=plan['duration'] for e in events)
assert all(a['start']+a['duration']<=b['start'] for a,b in zip(events,events[1:]))
assert not any(e['start'] < 164.73 < e['start']+e['duration'] for e in events)

sources=[ROOT/'exports/narration-full.mp3',ROOT/'exports/black-hole-voice-score.mp3',
         ROOT/report['files']['stem']['path'],ROOT/report['files']['voice_sfx']['path'],
         ROOT/report['files']['score_sfx']['path']]
with tempfile.TemporaryDirectory(prefix='bh-sfx-test-') as td:
    paths=[]
    for i,source in enumerate(sources):
        dst=pathlib.Path(td)/f'{i}.wav'; channels=1 if i==0 else 2
        subprocess.run([FFMPEG,'-v','error','-y','-i',str(source),'-ar',str(RATE),'-ac',str(channels),'-c:a','pcm_s16le',str(dst)],check=True)
        paths.append(dst)
    streams=[wave.open(str(p),'rb') for p in paths]
    try:
        frames=streams[0].getnframes()
        for i,w in enumerate(streams):
            assert w.getframerate()==RATE and w.getnchannels()==(1 if i==0 else 2)
            assert abs(w.getnframes()/RATE-timeline['duration'])<.05
            assert abs(w.getnframes()-frames)<.05*RATE
        # Compare the same source time across the original and new mixes.
        # Accumulate sums in chunks to avoid holding ten minutes of audio in RAM.
        stats=np.zeros(10,dtype=np.float64);peak=0;stereo_diff=0;fx_energy=0;n_total=0
        while n_total<frames:
            n=min(8*RATE,frames-n_total);a=[]
            for i,w in enumerate(streams):
                raw=np.frombuffer(w.readframes(n),dtype='<i2').astype(np.float64)/32768
                a.append(raw.reshape(-1,1 if i==0 else 2))
            assert all(len(v)==n for v in a)
            voice=a[0][:,0];score=a[1].mean(axis=1);dryfx=a[3].mean(axis=1);scorefx=a[4].mean(axis=1)
            for k,(x,y) in enumerate(((voice,dryfx),(score,scorefx))):
                stats[k*5:k*5+5]+=[np.sum(x),np.sum(y),np.dot(x,x),np.dot(y,y),np.dot(x,y)]
            peak=max(peak,float(np.max(np.abs(a[3]))),float(np.max(np.abs(a[4]))))
            stereo_diff+=float(np.sum((a[2][:,0]-a[2][:,1])**2));fx_energy+=float(np.sum(a[2]**2))
            n_total+=n
        correlations=[]
        for k in range(2):
            sx,sy,sxx,syy,sxy=stats[k*5:k*5+5]
            correlations.append(float((sxy-sx*sy/n_total)/math.sqrt((sxx-sx*sx/n_total)*(syy-sy*sy/n_total))))
        assert correlations[0]>.995 and correlations[1]>.995,correlations
        assert peak<.99,peak
        assert math.sqrt(stereo_diff/n_total)>.00005
        assert math.sqrt(fx_energy/(n_total*2))>.0001
        # Every planned cue has non-silent decoded audio near its centre.
        stem=streams[2];rms=[]
        for e in events:
            a=e['start']+e['duration']*.1;b=e['start']+e['duration']*.9
            stem.setpos(round(a*RATE));raw=np.frombuffer(stem.readframes(round((b-a)*RATE)),dtype='<i2').astype(np.float64)/32768
            level=float(np.sqrt(np.mean(raw*raw)));rms.append(level)
            assert level>.00001,(e['id'],e['kind'],level)
        stem.setpos(round(164.35*RATE))
        quiet=np.frombuffer(stem.readframes(round(.75*RATE)),dtype='<i2').astype(np.float64)/32768
        assert float(np.max(np.abs(quiet)))<.0001,'Unexpected SFX at horizon crossing'
        print(json.dumps({'duration':frames/RATE,'cues':len(events),'chapters':9,
                          'minimumCueRms':min(rms),'mixPeak':peak,
                          'narrationMixCorrelation':correlations[0],
                          'scoreMixCorrelation':correlations[1],
                          'horizonCrossing':'quiet window verified',
                          'humanListening':'not performed'},indent=2))
    finally:
        for stream in streams:stream.close()
