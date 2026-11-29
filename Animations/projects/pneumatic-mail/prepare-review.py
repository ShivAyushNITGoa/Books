#!/usr/bin/env python3
"""Bind a local live narration preview to verified source/audio bytes, not word alignment."""
from pathlib import Path
import array,hashlib,json,shutil,sys,wave
P=Path(__file__).resolve().parent;D=P.parents[1]/'deliveries/pneumatic-mail';R=P/'review';R.mkdir(exist_ok=True)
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
names=['camera-staging.js','render-authorization.json','render-review.mjs','render-review-audio.py','camera-direction.test.mjs','city-expansion.js','check-audio-tail.mjs','check-playthrough.mjs','audio-tail.test.mjs','district-layout.js','district-details.js','build-continuous-direction.mjs','build-board.py','continuous-world.js','continuous-direction.js','postal-actions.js','world-details.js','../../engine/dimensional/math.js','../../node_modules/three/package.json','three-direction.json','three-kit.js','postal-rig.js','three-worlds.js','three-preview.js','legacy-canvas-film.js','visual-treatment.json','mesh-art.js','dimensional-scenes.js','film.js','drawing.js','direction-math.js','shot-plan.js','project.json','script.json','audio-settings.json','preview.js','sfx-plan.json','review-sfx.js','camera-continuity.json','story-coverage.json','index.html','timing-provenance.json']
sources={n:sha(P/n) for n in names};binding=hashlib.sha256(json.dumps(sources,sort_keys=True).encode()).hexdigest()
auth=json.loads((P/'render-authorization.json').read_text())
assert auth['authorized'] and auth['revision']==8 and not auth['productionApproved']
report={'kind':'pneumatic-mail-live-preview-inputs','audio':a,'audioURL':'review/'+a.get('preview',{'file':mp3.name})['file'],'comparisonURL':'review/'+a['comparison']['file'] if a.get('comparison') else None,'sourceSHA256':sources,'sourceBinding':binding,'waveformPeaks':peaks,'waveformBucketSeconds':.05,'waveformIsMeasuredAmplitudeOnly':True,'measuredWordAligned':False,'humanListeningAccepted':False,'renderAuthorized':auth['authorized'],'authorizationScope':auth['kind'],'productionApproved':False,'videoEncoded':False}
(R/'inputs.json').write_text(json.dumps(report,separators=(',',':'))+'\n');print(json.dumps({'passed':True,'binding':binding,'seconds':a['durationSeconds'],'waveformBuckets':len(peaks),'renderStarted':False},indent=2))
