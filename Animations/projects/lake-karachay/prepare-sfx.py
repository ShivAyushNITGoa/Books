#!/usr/bin/env python3
"""Original procedural Lake Karachay sound design; no field recordings or measured radiation audio."""
from pathlib import Path
import hashlib,json,wave
import numpy as np
P=Path(__file__).resolve().parent;R=P/'review/sfx';R.mkdir(parents=True,exist_ok=True);SR=24000

def band(n,lo,hi,seed):
    x=np.random.default_rng(seed).normal(size=n);f=np.fft.rfftfreq(n,1/SR)
    shape=np.clip((f-lo)/max(12,lo*.6),0,1)*np.clip((hi-f)/max(30,hi*.3),0,1)
    y=np.fft.irfft(np.fft.rfft(x)*shape,n);return y/max(np.std(y),1e-9)

def make(kind,duration,seed):
    n=round(duration*SR);t=np.arange(n)/SR;u=t/duration
    if kind=='shore-wind':y=band(n,130,1850,seed)*(.65+.18*np.sin(t*1.7)+.12*np.sin(t*3.2))*np.sin(np.pi*u)**.8
    elif kind=='water-lap':
        y=np.zeros(n)
        for j,at in enumerate([.1,1.2,2.45,3.7]):
            z=np.maximum(0,t-at);env=(t>=at)*(1-np.exp(-z*18))*np.exp(-z*3.9)
            y+=(band(n,250,2700,seed+j)*.55+np.sin(2*np.pi*(410*z+95*z*z))*.08)*env
    elif kind=='industrial-hum':y=(.55*np.sin(2*np.pi*50*t)+.24*np.sin(2*np.pi*100*t)+.12*np.sin(2*np.pi*151*t)+.19*band(n,80,1400,seed))*(.85+.12*np.sin(t*3.1))*np.sin(np.pi*u)**.6
    elif kind=='liquid-flow':y=(band(n,180,3200,seed)*(.65+.15*np.sin(t*19)+.12*np.sin(t*7))+np.sin(2*np.pi*(180*t+2*np.sin(t*2)))*.06)*np.sin(np.pi*u)**.7
    elif kind=='dry-gust':y=(band(n,260,4500,seed)*(.65+.18*np.sin(t*11)**2)+band(n,900,6500,seed+11)*.12)*np.sin(np.pi*u)**1.3
    elif kind=='gravel':
        y=np.zeros(n);rng=np.random.default_rng(seed)
        for j,at in enumerate(sorted(rng.uniform(.015,duration-.2,21))):
            z=np.maximum(0,t-at);env=(t>=at)*np.exp(-z*(20+j%7*4))
            y+=(band(n,160,4300,seed+j)*.42+np.sin(2*np.pi*(140+j*29)*z)*.1)*env
    elif kind=='block-set':y=(np.sin(2*np.pi*(94*t-9*t*t))*np.exp(-t*12)*.7+band(n,130,2500,seed)*np.exp(-t*18)*.55+band(n,450,4000,seed+7)*np.exp(-np.maximum(0,t-.12)*14)*(t>.12)*.12)
    elif kind=='paper':y=band(n,650,5500,seed)*(np.exp(-((t-.16)/.065)**2)+.5*np.exp(-((t-.36)/.09)**2))
    elif kind=='relay':y=band(n,600,6800,seed)*np.exp(-t*72)+np.sin(2*np.pi*960*t)*np.exp(-t*110)*.17
    else:raise ValueError(kind)
    fade=np.minimum(1,t/(.003 if kind in ['relay','block-set'] else .035))*np.minimum(1,(duration-t)/.12);y*=fade
    right=np.roll(y,round(SR*.0025))*.94;right[:round(SR*.0025)]=0
    x=np.stack([y,right],axis=1);return x/max(np.max(np.abs(x)),1e-9)*.82

spec=[('shore-wind',6.8),('water-lap',4.8),('industrial-hum',7.2),('liquid-flow',3.4),('dry-gust',5.3),('gravel',2.8),('block-set',1.25),('paper',.65),('relay',.35)]
assets={}
for i,(kind,duration) in enumerate(spec):
    x=make(kind,duration,1967+i*311);p=R/(kind+'.wav');pcm=np.round(x*32767).astype('<i2')
    with wave.open(str(p),'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes(pcm.tobytes())
    assets[kind]={'url':'review/sfx/'+p.name,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'durationSeconds':duration,'sampleRate':SR,'channels':2,'peak':float(np.max(np.abs(x))),'rms':float(np.sqrt(np.mean(x*x)))}
# id, asset, shot, normalized shot progress, gain dB, final allowed shot (inclusive).
spec=[
 ('opening-shore-air','shore-wind','01a',0,-35,'01b'),('opening-water-laps','water-lap','01a',.10,-33,'01b'),
 ('quiet-lake-air','shore-wind','02a',0,-38,'02a'),('coldwar-file-tab','paper','03b',.02,-34,'03b'),
 ('distant-plant-motor','industrial-hum','03b',.05,-33,'04a'),('pipe-rack-contact','relay','04a',.38,-35,'04a'),
 ('vessel-liquid','liquid-flow','04b',.08,-31,'04b'),('storage-route-contact','relay','04c',.15,-34,'04c'),
 ('outfall-flow','liquid-flow','05a',.05,-28,'05a'),('water-section-lap','water-lap','05b',.02,-36,'05b'),
 ('instrument-contact','relay','06b',.03,-30,'06b'),('danger-shore-air','shore-wind','07a',.02,-38,'07a'),
 ('drying-bed-wind','dry-gust','08a',.04,-35,'08c'),('sediment-dust-gust','dry-gust','08b',.09,-29,'08c'),
 ('regional-air','shore-wind','09a',.04,-39,'09a'),('first-gravel-fill','gravel','09c',.05,-28,'09c'),
 ('fine-gravel-fill','gravel','09c',.52,-33,'09c'),('first-block-contact','block-set','10a',.14,-26,'10a'),
 ('second-block-contact','block-set','10a',.46,-29,'10a'),('last-block-contact','block-set','10a',.82,-30,'10a'),
 ('cover-gravel-settle','gravel','10b',.10,-34,'10b'),('monitoring-contact','relay','12a',.05,-37,'12a'),
 ('final-open-air','shore-wind','12c',0,-40,'12c')]
plan={'schemaVersion':1,'kind':'original-procedural-preview-sound-effects','project':'lake-karachay','assets':assets,'events':[{'id':id,'asset':asset,'shot':shot,'progress':u,'gainDb':db,'endShot':end} for id,asset,shot,u,db,end in spec],'defaultEnabled':True,'defaultLevel':.65,'voiceUnmodified':True,'noMusic':True,'historicalRecording':False,'radiationMeasurementAudio':False,'rights':'Original locally synthesized noise/oscillator assets. No downloaded samples or historical recordings.','mixIntent':'Restrained environmental/industrial/construction design beneath narration. Radiation remains silent: no Geiger-rate simulation, radioactive glow sound, bomb blast, explosion or trailer stinger. Contact sounds are illustrative, not site recordings. Every event is bounded to its relevant shot or contiguous shot range.','measuredWordAligned':False,'humanListeningAccepted':False,'renderAuthorized':False}
(P/'sfx-plan.json').write_text(json.dumps(plan,indent=2)+'\n');print(json.dumps({'passed':True,'assets':len(assets),'events':len(spec),'narrationUnmodified':True,'videoEncoded':False},indent=2))
