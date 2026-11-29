#!/usr/bin/env python3
"""Mix the explicitly requested review export; never supply measured words/approvals.
Retains the exact existing narration rate and the preview's default audio levels.
"""
from pathlib import Path
import hashlib,json,subprocess,wave
import numpy as np
import imageio_ffmpeg
P=Path(__file__).resolve().parent;D=P.parents[1]/'deliveries/tunguska-1908';O=P/'output';O.mkdir(exist_ok=True)
a=json.loads((P/'audio-settings.json').read_text());plan=json.loads((P/'sfx-plan.json').read_text());p=json.loads((P/'project.json').read_text());ff=imageio_ffmpeg.get_ffmpeg_exe()
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
source=D/a['wav'];assert sha(source)==a['masterSHA256']
with wave.open(str(source),'rb') as w:
    assert (w.getframerate(),w.getnchannels(),w.getsampwidth())==(48000,2,2)
    voice=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').astype(np.float64).reshape(-1,2)/32768
samples=round(p['durationFrames']/p['fps']*48000);mix=np.zeros((samples,2),dtype=np.float64);mix[:len(voice)]=voice*.85
buffers={};events=[]
for key,asset in plan['assets'].items():
    src=P/asset['url'];assert sha(src)==asset['sha256']
    raw=subprocess.run([ff,'-v','error','-i',str(src),'-ar','48000','-ac','2','-f','f64le','-'],capture_output=True,check=True).stdout
    buffers[key]=np.frombuffer(raw,dtype='<f8').reshape(-1,2)
for e in plan['events']:
    s=next(s for s in p['shots'] if s['id']==e['shot'])
    t=(s['startFrame']+e['progress']*(s['endFrame']-s['startFrame']))/p['fps']
    n=round(t*48000);x=buffers[e['asset']];end=min(samples,n+len(x));gain=10**(e['gainDb']/20)*plan['defaultLevel']*.85
    mix[n:end]+=x[:end-n]*gain;events.append({**e,'startSeconds':t,'startSample':n,'endSample':end})
peak=float(np.max(np.abs(mix)));assert peak<.98,'Do not silently limit a clipped mix'
target=O/'revision-04-review-mix.wav';assert not target.exists(),'Refusing to replace an existing review mix'
# 24-bit stereo output, no normalizer or further narration processing.
subprocess.run([ff,'-v','error','-n','-f','f64le','-ar','48000','-ac','2','-i','pipe:0','-c:a','pcm_s24le',str(target)],input=mix.astype('<f8').tobytes(),check=True)
report={'kind':'requested-review-export-mix','passed':True,'voiceSource':source.name,'voiceSourceSHA256':a['masterSHA256'],'voiceGain':.85,'sfxLevel':plan['defaultLevel'],'events':events,'sampleRate':48000,'channels':2,'samples':samples,'seconds':samples/48000,'peak':peak,'clippedSamples':0,'mix':target.name,'mixSHA256':sha(target),'effectiveNarrationRate':a['effectiveRateFactor'],'measuredWordAligned':False,'humanListeningAccepted':False,'productionApproved':False,'noNewNarration':True}
(O/'revision-04-review-mix.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps({'passed':True,'events':len(events),'seconds':samples/48000,'peak':peak,'mix':str(target)},indent=2))
