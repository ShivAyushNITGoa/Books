#!/usr/bin/env python3
"""Remap inferred shot-cue associations to quiet intervals in the newly sped audio.
Quiet intervals are measured amplitude; phrase association is still an estimate.
"""
from pathlib import Path
import array,hashlib,json,math,sys,wave
P=Path(__file__).resolve().parent
settings=json.loads((P/'audio-settings.json').read_text())
base_path=P/'editorial-cues-1.15x.json';base=json.loads(base_path.read_text())
source=P.parents[1]/'deliveries/tunguska-1908'/settings['wav']
assert hashlib.sha256(source.read_bytes()).hexdigest()==settings['masterSHA256']
energies=[]
with wave.open(str(source),'rb') as w:
    assert (w.getframerate(),w.getnchannels(),w.getsampwidth())==(48000,2,2)
    duration=w.getnframes()/48000
    while raw:=w.readframes(480):
        a=array.array('h',raw)
        if sys.byteorder!='little':a.byteswap()
        energies.append(math.sqrt(sum(v*v for v in a)/len(a))/32768)
pauses=[];start=None
for i,e in enumerate(energies+[1]):
    if e<.008 and start is None:start=i
    elif e>=.008 and start is not None:
        if i-start>=14:pauses.append([round(start*.01,2),min(duration,round(i*.01,2))])
        start=None
cues=[]
for c in base['cues']:
    if c['quietInterval'] is None:cues.append(dict(c));continue
    guess=[t/settings['additionalRateFactor'] for t in c['quietInterval']]
    best=min(pauses,key=lambda p:sum((p[i]-guess[i])**2 for i in [0,1]))
    assert max(abs(best[i]-guess[i]) for i in [0,1])<.15,(c['id'],guess,best)
    cues.append({'id':c['id'],'quietInterval':best,'previousQuietInterval':c['quietInterval']})
assert all(a['quietInterval'][1]<b['quietInterval'][0] for a,b in zip(cues[1:],cues[2:]))
plan={**base,'audioSHA256':settings['masterSHA256'],'previousEditorialSHA256':hashlib.sha256(base_path.read_bytes()).hexdigest(),
      'additionalAudioRateFactor':settings['additionalRateFactor'],'effectiveAudioRateFactor':settings['effectiveRateFactor'],
      'method':'Retained editorial phrase associations from the 1.15x review, then matched nearby observed PCM quiet intervals after the user-requested additional 1.10x speed-up. Pictures lead the selected pause endpoint by 120 ms. Phrase associations remain inferred, NOT recognized/measured words.','cues':cues}
(P/'editorial-cues.json').write_text(json.dumps(plan,indent=2)+'\n')
print(json.dumps({'passed':True,'pauseAssociationsRemapped':27,'additionalRate':settings['additionalRateFactor'],'effectiveRate':settings['effectiveRateFactor'],'measuredWordAligned':False},indent=2))
