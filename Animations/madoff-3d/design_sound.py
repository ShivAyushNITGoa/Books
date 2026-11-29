#!/usr/bin/env python3
"""Build an original, scene-synchronized stereo soundtrack around the paced VO.

Usage: python design_sound.py <scratch-dir> <project-dir> <ffmpeg>
First run build_audio.py and pace_audio.py; this uses narration-paced.wav and the
existing pace map. It does not re-time, regenerate or replace the narration.
Everything is synthesized locally and can be reproduced from the cue ledger.
"""
import hashlib, json, math, pathlib, subprocess, sys, wave
import numpy as np
if len(sys.argv)!=4: raise SystemExit(__doc__)
scratch,project,ffmpeg=pathlib.Path(sys.argv[1]),pathlib.Path(sys.argv[2]),sys.argv[3]
SR=48000; rng=np.random.default_rng(642008)
with wave.open(str(scratch/'narration-paced.wav'),'rb') as w:
 if (w.getnchannels(),w.getsampwidth(),w.getframerate())!=(1,2,SR):raise ValueError('Expected mono 48 kHz 16-bit paced narration')
 voice=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(np.float32)/32768
N=len(voice); duration=N/SR
pace=json.loads((project/'pace-map.json').read_text()); segments=pace['map']
speech=json.loads((project/'sync-cues.json').read_text())['anchors']
def cue(name):return speech[name]['source']
if abs(duration-pace['duration'])>1/SR: raise ValueError('Narration and pace-map duration differ')

def mapped(old):
 for s in segments:
  if s['sourceStart']<=old<=s['sourceEnd']:
   return s['newStart']+(old-s['sourceStart'])*(s['newEnd']-s['newStart'])/(s['sourceEnd']-s['sourceStart'])
  if old<s['sourceStart']:return s['newStart']
 return segments[-1]['newEnd']

def envelope(x,attack=.04,release=.15):
 return np.clip(np.minimum(x/attack,(x[-1]-x)/release),0,1)

# Layered score: gentle warm pulses evolve to a cold, urgent ostinato, then
# sparse low tones. Its clock is the actual edited film timeline.
music=np.zeros((N,2),dtype=np.float32);sfx=np.zeros((N,2),dtype=np.float32)
def bed(a,b,notes,gain):
 start,end=mapped(a),mapped(b);lo=int(start*SR);hi=min(N,int(end*SR)); x=np.arange(hi-lo,dtype=np.float32)/SR
 if len(x)<2:return
 e=envelope(x,min(1.0,max(.04,len(x)/SR/5)),min(1.2,max(.04,len(x)/SR/5)))
 for i,f in enumerate(notes):
  amp=gain/(i+1);phase=(i+1)*.37;left=np.sin(2*np.pi*f*x+phase)+.12*np.sin(2*np.pi*f*2*x)
  right=np.sin(2*np.pi*f*x+phase+.10)+.12*np.sin(2*np.pi*f*2*x+.11)
  music[lo:hi,0]+=amp*e*left;music[lo:hi,1]+=amp*e*right
for args in [(0,25,[55,82.41,110],.018),(25,cue('year_2008')-.6,[49,73.42,98],.019),(cue('year_2008')-.6,85,[46.25,69.30,92.5],.027),(85,cue('statement_total')-.2,[41.20,61.74,82.4],.014),(cue('paper')-.24,120,[36.71,55,73.42],.012),(120,130,[41.2,61.74,82.4],.01)]:bed(*args)

ledger=[]
def add(old,kind,gain=.05,pan=0):
 at=mapped(old);dur={'case':.42,'stamp':.23,'paper':.46,'cash':.33,'tick':.075,'foot':.18,'door':.7,'alarm':.55,'break':.85,'coin':.24,'cuff':.30,'key':.32,'pulse':.35}[kind]
 lo=round(at*SR);n=min(round(dur*SR),N-lo)
 if n<=1:return
 x=np.arange(n,dtype=np.float32)/SR; noise=rng.standard_normal(n).astype(np.float32); e=np.exp(-x*({ 'stamp':23,'tick':75,'foot':23,'coin':16,'cuff':16,'pulse':9,'key':10}.get(kind,5)))
 if kind=='stamp': y=(.5*np.sin(2*np.pi*95*x)+.15*noise)*e
 elif kind=='case': y=(.45*np.sin(2*np.pi*(110*x-20*x*x))+.14*noise)*e
 elif kind=='paper': y=(noise-np.roll(noise,1))*.25*e*(.6+.4*np.sin(2*np.pi*9*x))
 elif kind=='cash': y=(noise-np.roll(noise,3))*.18*e*(.45+.55*np.sin(2*np.pi*20*x)**2)
 elif kind=='tick':y=(.45*np.sin(2*np.pi*1550*x)+.1*noise)*e
 elif kind=='foot':y=(.38*np.sin(2*np.pi*85*x)+.08*noise)*e
 elif kind=='door':y=(.22*np.sin(2*np.pi*(145*x-45*x*x))+.12*noise)*e
 elif kind=='alarm':y=np.sin(2*np.pi*(560*x+60*x*x))*np.sin(np.pi*x/dur)**2*.35
 elif kind=='break':y=(.22*noise+.3*np.sin(2*np.pi*(240*x-80*x*x)))*e
 elif kind=='coin':y=(np.sin(2*np.pi*1900*x)+.6*np.sin(2*np.pi*2700*x))*.25*e
 elif kind=='cuff':y=(np.sin(2*np.pi*2100*x)+.35*noise)*.3*e
 elif kind=='key':y=(np.sin(2*np.pi*220*x)+.35*np.sin(2*np.pi*440*x))*.35*e
 else:y=(np.sin(2*np.pi*60*x)+.18*np.sin(2*np.pi*120*x))*.45*e
 # Equal-power panning; all effects are intentionally low under speech.
 sfx[lo:lo+n,0]+=gain*y*math.sqrt((1-pan)/2);sfx[lo:lo+n,1]+=gain*y*math.sqrt((1+pan)/2)
 ledger.append({'kind':kind,'sourceTime':round(old,3),'start':round(at,4),'duration':dur,'gain':gain,'pan':pan})

# Each sound is timed to an authored action, not an arbitrary chapter loop.
add(5.50,'case',.10,.30)
for t in [7.2,8.0]:add(t,'stamp',.14,-.05)
for t in [15.8,17.1,18.7,20.3,21.9,23.4]:add(t,'foot',.055,.48)
for t in [18.1,20.4,23.4,cue('deposit'),cue('payout')+.3,60,63,69.6]:add(t,'cash',.075,.12)
for t in [cue('profits'),cue('statements'),cue('statements')+1.4,102.8,104.0]:add(t,'paper',.065,-.22)
for t in np.arange(34,84,2):add(float(t),'tick',.020,.18)
for t in np.arange(cue('year_2008')+.15,85,1.9):add(float(t),'alarm',.045,.24)
for t in np.arange(cue('panic')+.2,cue('withdrawals')+3,.65):add(float(t),'foot',.055,.45)
add(cue('nothing_left')-.18,'break',.10,0)
for dt,pan in [(.1,-.4),(.4,.2),(.8,-.2),(1.1,.4)]:add(cue('nothing_left')+dt,'coin',.055,pan)
add(cue('fbi_agents')+.1,'door',.08,-.45)
for t in np.arange(cue('fbi_agents')+.25,92.3,.5):add(float(t),'foot',.055,-.4)
add(cue('arrested')+.2,'cuff',.065,-.18);add(cue('paper')-.11,'break',.045,0)
# A restrained pulse becomes more frequent in the collapse; later music is still.
for t in np.arange(1,cue('year_2008')-.6,1.5):add(float(t),'key',.023,-.1)
for t in np.arange(cue('year_2008')-.6,85,.65):add(float(t),'pulse',.052,0)
# Narrative reveal: silence everything except VO, with short fades at edges.
start,end=mapped(cue('statement_total')-.2),mapped(cue('paper')-.24);mask=np.ones(N,dtype=np.float32)
lo,hi=round(start*SR),round(end*SR);mask[lo:hi]=0
f=min(round(.08*SR),lo,N-hi);mask[lo-f:lo]=np.linspace(1,0,f);mask[hi:hi+f]=np.linspace(0,1,f)
music*=mask[:,None];sfx*=mask[:,None]
# Smooth, speech-sensitive ducking; short attack, longer release, no VO gates.
block=960; count=math.ceil(N/block);v=np.pad(voice,(0,count*block-N)).reshape(count,block)
rms=np.sqrt(np.mean(v*v,axis=1));target=np.where(rms>.012,.58,1.0);smoothed=np.empty(count,dtype=np.float32);last=1.
for i,want in enumerate(target):
 alpha=.68 if want<last else .12;last+=alpha*(want-last);smoothed[i]=last
duck=np.interp(np.arange(N),np.arange(count)*block,smoothed).astype(np.float32)
mix=voice[:,None]*.86+music*duck[:,None]+sfx*(.65+.35*duck[:,None]);peak=float(np.max(np.abs(mix)))
if peak>.90:mix*=.90/peak
out=np.clip(mix,-1,1);pcm=(out*32767).astype('<i2')
scratch.mkdir(parents=True,exist_ok=True)
with wave.open(str(scratch/'mix-final.wav'),'wb') as w:w.setparams((2,2,SR,0,'NONE','not compressed'));w.writeframes(pcm.tobytes())
target=project/'exports/Madoff-voice-music-sfx.mp3'
subprocess.run([ffmpeg,'-v','error','-y','-i',str(scratch/'mix-final.wav'),'-codec:a','libmp3lame','-b:a','224k',str(target)],check=True)
report={'duration':duration,'sampleRate':SR,'channels':2,'tempo':1.15,'originalSynth':True,'ducking':'RMS-guided with fast attack and slower release; narration un-gated','revealMutedBedAndFx':[round(start,4),round(end,4)],'voiceSha256':hashlib.sha256((scratch/'narration-paced.wav').read_bytes()).hexdigest(),'mixPeak':float(np.max(np.abs(out))),'events':ledger}
(project/'sound-cues.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps({k:v for k,v in report.items() if k!='events'}|{'events':len(ledger)},indent=2))
