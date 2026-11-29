#!/usr/bin/env python3
"""Diagnostic default-level PCM sum; no new narration, mix file or video is written."""
from pathlib import Path
import hashlib,json,subprocess,wave
import numpy as np
import imageio_ffmpeg
P=Path(__file__).resolve().parent;D=P.parents[1]/'deliveries/great-smog-1952';a=json.loads((P/'audio-settings.json').read_text());plan=json.loads((P/'sfx-plan.json').read_text());project=json.loads((P/'project.json').read_text());ff=imageio_ffmpeg.get_ffmpeg_exe()
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
source=D/a['wav'];assert sha(source)==a['masterSHA256']
with wave.open(str(source),'rb') as w:voice=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').astype(np.float64).reshape(-1,2)/32768
fx=np.zeros_like(voice);buffers={};events=[]
for key,asset in plan['assets'].items():
    path=P/asset['url'];assert sha(path)==asset['sha256']
    raw=subprocess.run([ff,'-v','error','-i',str(path),'-ar','48000','-ac','2','-f','f64le','-'],capture_output=True,check=True).stdout
    buffers[key]=np.frombuffer(raw,dtype='<f8').reshape(-1,2)
for e in plan['events']:
    shot=next(s for s in project['shots'] if s['id']==e['shot']);endshot=next(s for s in project['shots'] if s['id']==e['endShot'])
    t=(shot['startFrame']+e['progress']*(shot['endFrame']-shot['startFrame']))/30;n=round(t*48000)
    x=buffers[e['asset']];end=min(len(fx),n+len(x),round(endshot['endFrame']/30*48000));take=end-n;assert take>0
    # Same 8 ms attack / 18 ms terminal envelope as the preview scheduler.
    duration=take/48000;times=np.arange(take)/48000
    env=np.minimum(1,times/min(.008,duration/4))*np.minimum(1,(duration-times)/min(.018,duration/4))
    fx[n:end]+=x[:take]*env[:,None]*(10**(e['gainDb']/20))*plan['defaultLevel']
    events.append({'id':e['id'],'startSeconds':t,'endSeconds':end/48000,'endShot':e['endShot']})
mix=voice+fx;peak=float(np.max(np.abs(mix)));assert peak<.95
report={'passed':True,'kind':'great-smog-1952-diagnostic-preview-PCM-sum','narrationSHA256':a['masterSHA256'],'defaultVoiceVolume':1,'defaultSFXLevel':plan['defaultLevel'],'samplePeak':peak,'effectsOnlySamplePeak':float(np.max(np.abs(fx))),'mixRMS':float(np.sqrt(np.mean(mix*mix))),'clippedSamples':int(np.sum(np.abs(mix)>=1)),'events':events,'noAudioMixFileWritten':True,'noVideoEncoded':True,'humanListeningAccepted':False,'limits':'Default-level sample-domain diagnostic, not a true-peak/loudness certification or human sound-design approval. Assets are resampled locally with FFmpeg; browser resampling can differ slightly.'}
(P/'review/sfx-mix-check.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps({k:v for k,v in report.items() if k!='events'},indent=2))
