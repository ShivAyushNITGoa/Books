#!/usr/bin/env python3
"""Bind a local live narration preview to verified source/audio bytes, not word alignment."""
from pathlib import Path
import array,hashlib,json,shutil,sys,wave
P=Path(__file__).resolve().parent;D=P.parents[1]/'deliveries/great-smog-1952';R=P/'review';R.mkdir(exist_ok=True)
a=json.loads((P/'audio-settings.json').read_text())
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
assert sha(D/a['wav'])==a['masterSHA256'] and sha(D/a['mp3'])==a['audioSHA256']
mp3=R/a['mp3']
if mp3.exists():assert sha(mp3)==a['audioSHA256']
else:shutil.copyfile(D/a['mp3'],mp3)
for rendition in [a.get('preview'),a.get('comparison')]:
    if not rendition:continue
    src=D/rendition['file'];assert sha(src)==rendition['sha256']
    dst=R/src.name
    if dst.exists():assert sha(dst)==rendition['sha256']
    else:shutil.copyfile(src,dst)
peaks=[]
with wave.open(str(D/a['wav']),'rb') as w:
    while raw:=w.readframes(2400):
        x=array.array('h',raw)
        if sys.byteorder!='little':x.byteswap()
        peaks.append(round(max(abs(i) for i in x)/32768,5))
names=['story-scenes.js','story-beats.json','film.js','drawing.js','direction-math.js','shot-plan.js','project.json','script.json','audio-settings.json','preview.js','sfx-plan.json','review-sfx.js','camera-continuity.json']
sources={n:sha(P/n) for n in names};binding=hashlib.sha256(json.dumps(sources,sort_keys=True).encode()).hexdigest()
report={'kind':'great-smog-1952-live-preview-inputs','audio':a,'audioURL':'review/'+a.get('preview',{'file':mp3.name})['file'],'comparisonURL':'review/'+a['comparison']['file'] if a.get('comparison') else None,'sourceSHA256':sources,'sourceBinding':binding,'waveformPeaks':peaks,'waveformBucketSeconds':.05,'waveformIsMeasuredAmplitudeOnly':True,'measuredWordAligned':False,'humanListeningAccepted':False,'renderAuthorized':False,'videoEncoded':False}
(R/'inputs.json').write_text(json.dumps(report,separators=(',',':'))+'\n');print(json.dumps({'passed':True,'binding':binding,'seconds':a['durationSeconds'],'waveformBuckets':len(peaks),'renderStarted':False},indent=2))
