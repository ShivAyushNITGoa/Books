#!/usr/bin/env python3
"""Original deterministic procedural sound design, not recordings or historical audio.
Writes local preview assets only; leaves narration and production render gates intact.
"""
from pathlib import Path
import hashlib,json,wave
import numpy as np
P=Path(__file__).resolve().parent;R=P/'review/timing/sfx';R.mkdir(parents=True,exist_ok=True)
SR=24000

def noise(n,lo,hi,seed):
    rng=np.random.default_rng(seed);x=rng.normal(size=n);f=np.fft.rfftfreq(n,1/SR)
    spec=np.fft.rfft(x);spec*=np.clip((f-lo)/max(lo*.6,12),0,1)*np.clip((hi-f)/max(hi*.3,30),0,1)
    y=np.fft.irfft(spec,n);return y/max(np.std(y),1e-9)

def make(kind,duration,seed):
    n=round(duration*SR);t=np.arange(n)/SR;u=t/duration
    fade=np.minimum(1,t/.035)*np.minimum(1,(duration-t)/.14)
    if kind=='wind':y=noise(n,120,1800,seed)*(.7+.3*np.sin(t*2.7))*np.sin(np.pi*u)**1.2
    elif kind=='pass':y=(noise(n,110,4200,seed)*.65+np.sin(2*np.pi*(780*t-55*t*t))*.12)*np.sin(np.pi*u)**2
    elif kind=='boom':y=(np.sin(2*np.pi*(51*t+2.6*(1-np.exp(-t*6))))*np.exp(-t*2.3)+noise(n,38,470,seed)*.65*np.exp(-t*2.7)+noise(n,350,1900,seed)*.15*np.exp(-t*13))
    elif kind=='rumble':y=(noise(n,35,290,seed)*.8+np.sin(2*np.pi*43*t)*.1)*np.exp(-t*1.5)
    elif kind=='wood':
        y=np.zeros(n)
        for j,at in enumerate([.04,.19,.38,.63,.91,1.24]):
            z=np.maximum(t-at,0);env=(t>=at)*np.exp(-z*(16+j*2))
            y+=(noise(n,170,3200,seed+j)*.6+np.sin(2*np.pi*(180+j*63)*z)*.3)*env
    elif kind=='glass':
        y=noise(n,1800,10000,seed)*np.exp(-t*25)*.7
        for j in range(13):
            at=(j%4)*.036+j*.018;z=np.maximum(0,t-at)
            y+=np.sin(2*np.pi*(1760+j*431)*z)*(t>=at)*np.exp(-z*(7+j*.7))*.16
        y+=noise(n,2600,9500,seed+32)*np.exp(-np.maximum(0,t-.28)*11)*(t>.28)*.10
    elif kind=='paper':y=noise(n,700,5800,seed)*(np.exp(-((t-.18)/.08)**2)+.65*np.exp(-((t-.4)/.12)**2))
    elif kind=='fracture':y=noise(n,180,5000,seed)*np.sin(np.pi*u)**1.5*(.65+.35*np.sin(t*23)**2)+np.sin(2*np.pi*(120*t+40*t*t))*.08
    else:raise ValueError(kind)
    y*=fade
    # Slight decorrelation, restrained width; each effect is peak-normalized before its event gain.
    stereo=np.stack([y,np.roll(y,round(.003*SR))*.92],axis=1)
    stereo/=max(np.max(np.abs(stereo)),1e-9)
    return stereo*.85

specs=[('wind',4.8),('pass',3.1),('boom',2.7),('rumble',2.3),('wood',1.8),('glass',1.35),('paper',.75),('fracture',2.4)]
assets={}
for i,(kind,dur) in enumerate(specs):
    x=make(kind,dur,1908+i*101);path=R/(kind+'.wav');pcm=np.round(x*32767).astype('<i2')
    with wave.open(str(path),'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes(pcm.tobytes())
    assets[kind]={'url':'review/timing/sfx/'+path.name,'sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'durationSeconds':dur,'sampleRate':SR,'channels':2,'peak':float(np.max(np.abs(x))),'rms':float(np.sqrt(np.mean(x*x)))}
# Anchors follow scene progress, including local listening-draft edits. Tails remain in real seconds.
events=[
 ('forest-air-opening','wind','01a',0,-34),('opening-fireball','pass','01a',.16,-24),
 ('opening-airburst','boom','01b',.20,-23),('opening-timber','wood','01b',.40,-27),
 ('witness-air','wind','04a',0,-36),('witness-fireball','pass','04a',.13,-27),
 ('explosion-after-flash','boom','04c',.02,-24),('ground-vibration','rumble','05a',.03,-27),
 ('remote-glass-crack','glass','05b',.07,-26),('forest-pressure-front','pass','05c',.07,-28),
 ('forest-timber-breaks','wood','05c',.32,-26),('investigation-page','paper','06a',.03,-33),
 ('standing-forest-air','wind','07a',0,-37),('search-notebook','paper','08a',.03,-34),
 ('entry-air-rush','pass','09b',.15,-29),('aloft-fracture','fracture','09c',.21,-28),
 ('aloft-pressure-release','boom','09d',.03,-25),('distant-timber-response','wood','09d',.43,-30),
]
manifest={'schemaVersion':1,'kind':'original-procedural-preview-sound-effects','sampleRate':SR,'assets':assets,
 'events':[{'id':id,'asset':asset,'shot':shot,'progress':u,'gainDb':db} for id,asset,shot,u,db in events],
 'defaultLevel':.65,'defaultEnabled':True,'voiceUnmodified':True,'noMusic':True,'historicalRecording':False,
 'rights':'Original locally synthesized noise/oscillator effects; no downloaded samples, models or third-party recordings.',
 'mixIntent':'Restrained narrative sound design, not a scientific propagation model. No second destruction event over the hypothetical city. Effects follow scene-local progress, with real-second tails, and stop on pause/seek.',
 'renderAuthorized':False,'humanListeningAccepted':False}
(P/'sfx-plan.json').write_text(json.dumps(manifest,indent=2)+'\n')
print(json.dumps({'passed':True,'assets':len(assets),'events':len(events),'originalProceduralAudio':True,'narrationModified':False,'videoEncoded':False},indent=2))
