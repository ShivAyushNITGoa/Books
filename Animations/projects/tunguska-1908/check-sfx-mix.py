from pathlib import Path
import json,hashlib,wave
import numpy as np
P=Path('Animations/projects/tunguska-1908');D=Path('Animations/deliveries/tunguska-1908');R=P/'review/timing'
a=json.loads((P/'audio-settings.json').read_text());plan=json.loads((P/'sfx-plan.json').read_text());proj=json.loads((P/'project.json').read_text())
source=D/a['wav'];assert hashlib.sha256(source.read_bytes()).hexdigest()==a['masterSHA256']
with wave.open(str(source),'rb') as w:voice=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').astype(np.float32).reshape(-1,2)/32768
sfx=np.zeros_like(voice);rows=[]
for e in plan['events']:
    asset=plan['assets'][e['asset']];p=P/asset['url'];assert hashlib.sha256(p.read_bytes()).hexdigest()==asset['sha256']
    with wave.open(str(p),'rb') as w:x=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').astype(np.float32).reshape(-1,2)/32768
    # Exactly the authored PCM; linear interpolation is diagnostic only, browser uses its audio resampler.
    xx=np.arange(len(x));tt=np.arange(len(x)*2)/2;x=np.stack([np.interp(tt,xx,x[:,c]) for c in [0,1]],axis=1)
    i=next(i for i,s in enumerate(proj['shots']) if s['id']==e['shot']);shot=proj['shots'][i];start=(shot['startFrame']+e['progress']*(shot['endFrame']-shot['startFrame']))/30
    n=round(start*48000);take=min(len(x),len(sfx)-n);gain=10**(e['gainDb']/20)*plan['defaultLevel']*.85
    sfx[n:n+take]+=x[:take]*gain;rows.append({'id':e['id'],'startSeconds':round(start,4),'endSeconds':round((n+take)/48000,4)})
mix=voice*.85+sfx
peak=float(np.max(np.abs(mix)));assert peak<.98
report={'passed':True,'kind':'diagnostic-summed-PCM-preview-mix-check','narrationSHA256':a['masterSHA256'],'defaultVoiceLevel':.85,'defaultSFXLevel':plan['defaultLevel'],'estimatedMixSamplePeak':peak,'sfxOnlySamplePeak':float(np.max(np.abs(sfx))),'estimatedMixRMS':float(np.sqrt(np.mean(mix**2))),'events':rows,'clippedSamples':int(np.sum(np.abs(mix)>=1)),'noAudioMixFileWritten':True,'noVideoEncoding':True,'humanListeningAccepted':False,'limits':'Diagnostic linear-resampled sample-domain sum. Not a true-peak/loudness certification, not measured words or human sound-design review.'}
(R/'sfx-mix-check.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps({k:v for k,v in report.items() if k!='events'},indent=2))
