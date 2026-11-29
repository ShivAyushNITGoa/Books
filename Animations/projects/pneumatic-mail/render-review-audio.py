#!/usr/bin/env python3
"""User-requested export mix matching preview levels, shot ends and envelopes."""
from pathlib import Path
import hashlib,json,subprocess,wave
import numpy as np
import imageio_ffmpeg
P=Path(__file__).resolve().parent;D=P.parents[1]/'deliveries/pneumatic-mail';a=json.loads((P/'audio-settings.json').read_text());plan=json.loads((P/'sfx-plan.json').read_text());project=json.loads((P/'project.json').read_text());ff=imageio_ffmpeg.get_ffmpeg_exe()
auth=json.loads((P/'render-authorization.json').read_text());assert auth['authorized'] and auth['revision']==8
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
source=D/a['wav'];assert sha(source)==a['masterSHA256']
with wave.open(str(source),'rb') as w:voice=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').astype(np.float64).reshape(-1,2)/32768
samples=round(project['durationFrames']/project['fps']*48000)
voice=np.pad(voice,((0,samples-len(voice)),(0,0)))
fx=np.zeros_like(voice);buffers={};events=[]
for key,asset in plan['assets'].items():
    path=P/asset['url'];assert sha(path)==asset['sha256']
    raw=subprocess.run([ff,'-v','error','-i',str(path),'-ar','48000','-ac','2','-f','f64le','-'],capture_output=True,check=True).stdout
    buffers[key]=np.frombuffer(raw,dtype='<f8').reshape(-1,2)
for e in plan['events']:
    shot=next(s for s in project['shots'] if s['id']==e['shot']);endshot=next(s for s in project['shots'] if s['id']==e['endShot'])
    t=(shot['startFrame']+e['progress']*(shot['endFrame']-shot['startFrame']))/30;n=round(t*48000)
    x=buffers[e['asset']];end=min(len(fx),n+len(x),round(endshot['endFrame']/30*48000),round(a['durationSeconds']*48000));take=end-n;assert take>0
    # Same 8 ms attack / 18 ms terminal envelope as the preview scheduler.
    duration=take/48000;times=np.arange(take)/48000
    env=np.minimum(1,times/min(.008,duration/4))*np.minimum(1,(duration-times)/min(.018,duration/4))
    fx[n:end]+=x[:take]*env[:,None]*(10**(e['gainDb']/20))*plan['defaultLevel']
    events.append({'id':e['id'],'startSeconds':t,'endSeconds':end/48000,'endShot':e['endShot']})
mix=voice+fx;peak=float(np.max(np.abs(mix)));assert peak<.95
target=P/'output/revision-08-review-mix.wav';target.parent.mkdir(exist_ok=True)
assert not target.exists(),'Refusing to overwrite the review mix'
subprocess.run([ff,'-v','error','-n','-f','f64le','-ar','48000','-ac','2','-i','pipe:0','-c:a','pcm_s24le',str(target)],input=mix.astype('<f8').tobytes(),check=True)
report={'passed':True,'kind':'requested-review-export-mix','voiceSource':source.name,'voiceSourceSHA256':a['masterSHA256'],'voiceGain':1,'sfxLevel':plan['defaultLevel'],'events':events,'sampleRate':48000,'channels':2,'samples':samples,'seconds':samples/48000,'peak':peak,'clippedSamples':int(np.sum(np.abs(mix)>=1)),'mix':target.name,'mixSHA256':sha(target),'effectiveNarrationRate':a['effectiveRateFactor'],'measuredWordAligned':False,'humanListeningAccepted':False,'productionApproved':False,'noNewNarration':True,'attackSeconds':.008,'releaseSeconds':.018,'explicitShotEndsPreserved':True}
(P/'output/revision-08-review-mix.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report,indent=2))
