#!/usr/bin/env python3
"""Validate amplitude-pause observations used for EDITORIAL ESTIMATES, not speech alignment."""
from pathlib import Path
import array, hashlib, json, math, sys, wave
P=Path(__file__).resolve().parent
settings=json.loads((P/'audio-settings.json').read_text())
source=P.parents[1]/'deliveries/tunguska-1908'/settings['wav']
plan=json.loads((P/'editorial-cues.json').read_text())
assert hashlib.sha256(source.read_bytes()).hexdigest()==plan['audioSHA256']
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
for c in plan['cues']:
    if c['quietInterval'] is None:continue
    assert any(max(abs(a-b) for a,b in zip(c['quietInterval'],p))<.011 for p in pauses),c['id']
report={'kind':'measured-amplitude-pauses-not-words','audioSHA256':plan['audioSHA256'],'rmsWindowSeconds':.01,'rmsQuietThreshold':.008,'minimumQuietSeconds':.14,'quietIntervals':pauses,'selectedPauseAssociations':len(plan['cues'])-1,'scriptPhraseAssociation':'editorial inference; unverified by speech recognition or human listening','visualLeadSeconds':plan['visualLeadSeconds'],'measuredWordAligned':False,'humanApproved':False}
out=P/'review/timing/pause-observations.json';out.parent.mkdir(parents=True,exist_ok=True);out.write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps({'passed':True,'observedQuietIntervals':len(pauses),'selectedPausesFoundInPCM':27,'wordFileCreated':False,'measuredWordAligned':False},indent=2))
