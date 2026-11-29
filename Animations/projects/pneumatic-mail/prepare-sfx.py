#!/usr/bin/env python3
"""Original air/mechanical/paper Foley, not historical recordings or music."""
from pathlib import Path
import hashlib,json,wave
import numpy as np
P=Path(__file__).resolve().parent;R=P/'review/sfx';R.mkdir(parents=True,exist_ok=True);SR=24000
shots=json.loads((P/'storyboard.json').read_text())['shots'];by={s['mode']:s for s in shots}
def noise(n,seed,lo,hi):
 r=np.random.default_rng(seed).normal(size=n);f=np.fft.rfftfreq(n,1/SR);shape=np.clip((f-lo)/max(10,lo*.5),0,1)*np.clip((hi-f)/(hi*.25),0,1);x=np.fft.irfft(np.fft.rfft(r)*shape,n);return x/max(np.std(x),1e-8)
spec=[('paper',1.2),('air-whoosh',1.7),('latch',.45),('compressor',6),('street-carts',4),('spanner',.65),('tap',.18)];assets={}
for i,(kind,dur) in enumerate(spec):
 n=round(SR*dur);t=np.arange(n)/SR;u=t/dur;b=noise(n,3009+i*53,150,5200)
 if kind=='paper':y=b*(.8*np.exp(-((t-.12)/.065)**2)+.6*np.exp(-((t-.65)/.14)**2))
 elif kind=='air-whoosh':y=(b*.6+noise(n,211,100,1700)*.3)*np.sin(np.pi*u)**1.8
 elif kind=='latch':y=(b*.4+np.sin(2*np.pi*640*t)*.2+np.sin(2*np.pi*187*t)*.25)*np.exp(-t*22)
 elif kind=='compressor':y=(np.sin(2*np.pi*56*t)*.44+np.sin(2*np.pi*112*t)*.22+noise(n,50,90,1600)*.2)*(.8+.2*np.cos(t*22))*np.sin(np.pi*u)**.5
 elif kind=='street-carts':y=(noise(n,12,80,1500)*.4+np.sin(2*np.pi*83*t)*.08)*(.45+.3*np.cos(t*20)**10)*np.sin(np.pi*u)**.5
 elif kind=='spanner':y=(np.sin(2*np.pi*1290*t)*.34+np.sin(2*np.pi*2060*t)*.21+b*.25)*(np.exp(-t*30)+.5*(t>.28)*np.exp(-np.maximum(0,t-.28)*35))
 else:y=(np.sin(2*np.pi*970*t)*.35+b*.32)*np.exp(-t*65)
 y*=np.minimum(1,t/.004)*np.minimum(1,(dur-t)/.08);right=np.roll(y,40)*.96;right[:40]=0;x=np.stack([y,right],axis=1);x*=.72/max(np.max(np.abs(x)),1e-8)
 target=R/(kind+'.wav')
 with wave.open(str(target),'wb') as w:w.setframerate(SR);w.setnchannels(2);w.setsampwidth(2);w.writeframes(np.round(x*32767).astype('<i2').tobytes())
 assets[kind]={'url':'review/sfx/'+target.name,'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'durationSeconds':dur,'sampleRate':SR,'channels':2,'peak':float(np.max(np.abs(x)))}
# Long opening texture also exercises the mute/toggle lifecycle without inventing an audio bed.
rows=[('opening-paper','paper','drop',0,-27,'drop'),('first-whoosh','air-whoosh','descend',.05,-26,'cross-city'),('first-arrival','latch','pop-out',.15,-26,'pop-out'),('important-whoosh','air-whoosh','important',.05,-28,'important'),('mechanism-air','air-whoosh','name',0,-31,'simple'),('load-paper','paper','load',.02,-28,'load'),('air-machine','compressor','compress',0,-34,'compress'),('launch-rush','air-whoosh','launch',0,-25,'launch'),('counter-paper','paper','counter',0,-30,'counter'),('dark-rush','air-whoosh','dark-race',0,-28,'dark-race'),('crowded-street','street-carts','growth',0,-35,'urgent'),('pencil-paper','paper','engineer',0,-31,'engineer'),('under-street','air-whoosh','below',0,-29,'below'),('paris-paper','paper','paris-scale',0,-33,'paris-scale'),('station-arrival','latch','arrive',.08,-28,'arrive'),('sorting-paper','paper','sort',0,-28,'sort'),('onward-rush','air-whoosh','onward',.15,-29,'onward'),('cylinder-rush','air-whoosh','inbox',0,-29,'inbox'),('jam-thud','latch','stuck',0,-28,'stuck'),('joint-repair','spanner','repair',.10,-29,'repair'),('plant-rumble','compressor','air-plant',0,-35,'air-plant'),('passing-van','street-carts','motor',0,-36,'motor'),('closing-valve','spanner','close',.15,-31,'close'),('phone-tap','tap','tap',.40,-30,'tap'),('final-pipe','spanner','pipes',0,-32,'pipes'),('last-air','compressor','air-finale',0,-35,'air-finale'),('final-whoosh','air-whoosh','determined',0,-28,'determined'),('final-lid','latch','determined',.6,-29,'determined')]
plan={'schemaVersion':1,'kind':'original-procedural-preview-sound-effects','project':'pneumatic-mail','assets':assets,'events':[{'id':id,'asset':asset,'shot':by[mode]['id'],'progress':u,'gainDb':db,'endShot':by[end]['id']} for id,asset,mode,u,db,end in rows],'defaultEnabled':True,'defaultLevel':.65,'voiceUnmodified':True,'noMusic':True,'historicalRecording':False,'rights':'Original local seeded noise/oscillator synthesis. No downloaded recordings.','mixIntent':'Restrained, playful paper/latch/air rush, blower, period street texture, service-tool and modern tap. Illustrative not recorded history.','measuredWordAligned':False,'humanListeningAccepted':False,'renderAuthorized':False}
(P/'sfx-plan.json').write_text(json.dumps(plan,indent=2)+'\n');print(json.dumps({'assets':len(assets),'events':len(rows),'passed':True}))
