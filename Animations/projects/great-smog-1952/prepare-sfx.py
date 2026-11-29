#!/usr/bin/env python3
"""Original procedural Great Smog sound design; no historical recordings, fake medical monitor or invented victim distress."""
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
    elif kind=='footsteps':
        y=np.zeros(n)
        for j,at in enumerate(np.arange(.1,duration-.1,.58)):
            z=np.maximum(0,t-at);y+=(band(n,90,1800,seed+j)*.7+np.sin(2*np.pi*110*z)*.3)*np.exp(-z*32)*(t>=at)
    elif kind=='coal-fire':y=band(n,180,4300,seed)*(.15+.22*np.sin(t*17)**8)+band(n,1100,7000,seed+2)*np.maximum(0,np.sin(t*71))**42*.3
    elif kind=='bus-idle':y=(np.sin(2*np.pi*42*t)*.4+np.sin(2*np.pi*84*t)*.2+band(n,70,1100,seed)*.35)*(.8+.2*np.sin(t*11))
    elif kind=='relay':y=band(n,600,6800,seed)*np.exp(-t*72)+np.sin(2*np.pi*960*t)*np.exp(-t*110)*.17
    else:raise ValueError(kind)
    fade=np.minimum(1,t/(.003 if kind in ['relay','block-set'] else .035))*np.minimum(1,(duration-t)/.12);y*=fade
    right=np.roll(y,round(SR*.0025))*.94;right[:round(SR*.0025)]=0
    x=np.stack([y,right],axis=1);return x/max(np.max(np.abs(x)),1e-9)*.82

spec=[('shore-wind',8.0),('industrial-hum',7.2),('dry-gust',6.5),('paper',.65),('footsteps',4.5),('coal-fire',6.0),('bus-idle',5.8)]
assets={}
for i,(kind,duration) in enumerate(spec):
    x=make(kind,duration,1952+i*311);p=R/(kind+'.wav');pcm=np.round(x*32767).astype('<i2')
    with wave.open(str(p),'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes(pcm.tobytes())
    assets[kind]={'url':'review/sfx/'+p.name,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'durationSeconds':duration,'sampleRate':SR,'channels':2,'peak':float(np.max(np.abs(x))),'rms':float(np.sqrt(np.mean(x*x)))}
# Start/end shots explicitly bound the environmental design. No music or simulated suffering.
spec=[('river-air','shore-wind','01',0,-36,'03'),('ordinary-fog-air','shore-wind','02',.15,-40,'03'),('empty-street-steps','footsteps','04',.05,-33,'05'),('date-paper','paper','07',.03,-31,'07'),('home-fire','coal-fire','08',.1,-33,'09'),('hearth-crackle','coal-fire','09',.1,-35,'09'),('distant-power','industrial-hum','10',.08,-35,'10'),('rooftop-wind','shore-wind','11',.1,-38,'12'),('weather-wind','dry-gust','13',.06,-39,'13'),('road-idle','bus-idle','21',.05,-35,'23'),('road-footsteps','footsteps','22',.1,-35,'23'),('lost-footsteps','footsteps','24',.05,-33,'24'),('doorway-wind','shore-wind','25',.1,-40,'26'),('business-steps','footsteps','32',.05,-38,'32'),('ward-steps','footsteps','33',.05,-40,'34'),('hall-air','shore-wind','35',.05,-41,'35'),('weather-turn','dry-gust','36',.05,-34,'37'),('clearing-wind','shore-wind','37',.05,-37,'37'),('first-ledger','paper','39',.05,-33,'39'),('later-research','paper','40',.05,-35,'40'),('estimate-page','paper','41',.05,-33,'41'),('act-page','paper','43',.05,-30,'43'),('cleaner-air','shore-wind','44',.1,-41,'45'),('ordinary-fire','coal-fire','46',.05,-39,'47'),('final-river','shore-wind','48',.05,-40,'50')]
plan={'schemaVersion':1,'kind':'original-procedural-preview-sound-effects','project':'great-smog-1952','assets':assets,'events':[{'id':id,'asset':asset,'shot':shot,'progress':u,'gainDb':db,'endShot':end} for id,asset,shot,u,db,end in spec],'defaultEnabled':True,'defaultLevel':.65,'voiceUnmodified':True,'noMusic':True,'historicalRecording':False,'rights':'Original local noise/oscillator synthesis; no downloaded recordings.','mixIntent':'Restrained river wind, domestic coal fire, period traffic texture, footsteps and paper. No coughing, screams, cattle distress, medical monitor, explosions or trailer stingers. Effects are illustrative, not historical evidence.','measuredWordAligned':False,'humanListeningAccepted':False,'renderAuthorized':False}
(P/'sfx-plan.json').write_text(json.dumps(plan,indent=2)+'\n');print(json.dumps({'passed':True,'assets':len(assets),'events':len(spec)},indent=2))
# Current visual revisions use semantic mode anchors, not historical numeric IDs.
if json.loads((P/'storyboard.json').read_text()).get('revision',1)>=2:
    import runpy
    runpy.run_path(str(P/'remap-sfx.py'),run_name='__main__')
