#!/usr/bin/env python3
"""Create an original procedural 2:15 mix around eight generated narration clips.

Requires numpy and FFmpeg. Usage: python build_audio.py <clip-dir> <output-dir> <ffmpeg>
Narration is kept at its generated speed, with scheduled pauses; no dialogue is cut.
Sound design and music are synthesized locally, not sampled from external media.
"""
import json, math, pathlib, subprocess, sys, tempfile, wave
import numpy as np

if len(sys.argv)!=4: raise SystemExit(__doc__)
source,out,ffmpeg=pathlib.Path(sys.argv[1]),pathlib.Path(sys.argv[2]),sys.argv[3]
out.mkdir(parents=True,exist_ok=True)
SR=48000; DURATION=135; N=SR*DURATION
starts=[0,15,34,45,68,85,102,120]
voice=np.zeros(N,dtype=np.float32); clips=[]
with tempfile.TemporaryDirectory(prefix='madoff-voice-') as tmp:
 for i,start in enumerate(starts,1):
  wav=pathlib.Path(tmp)/f'{i:02}.wav'
  subprocess.run([ffmpeg,'-v','error','-y','-i',str(source/f'{i:02}.mp3'),'-ac','1','-ar',str(SR),'-c:a','pcm_s16le',str(wav)],check=True)
  with wave.open(str(wav),'rb') as w: data=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').astype(np.float32)/32768
  end=start+len(data)/SR
  if end>(starts[i] if i<len(starts) else DURATION)-.03: raise ValueError(f'Clip {i} exceeds its allocated slot: {end}')
  voice[int(start*SR):int(start*SR)+len(data)]+=data;clips.append({'clip':i,'start':start,'duration':round(len(data)/SR,6),'end':round(end,6)})
# Continuous, quiet synthesized score: warm, ominous, then still. No speech replacement.
t=np.arange(N,dtype=np.float32)/SR
score=np.zeros(N,dtype=np.float32)
chords=[(0,34,[55,69.30,82.41]),(34,68,[49,58.27,73.42]),(68,85,[46.25,55,65.41]),(85,102,[41.20,49,61.74]),(110,120,[36.71,46.25,55]),(120,135,[41.20,51.91,61.74])]
for a,b,notes in chords:
 lo,hi=int(a*SR),int(b*SR); x=t[lo:hi]-a; length=b-a
 env=np.minimum(np.minimum(x/2,(length-x)/2),1).clip(0,1)
 for k,f in enumerate(notes):
  score[lo:hi]+=(.012/(1+k*.3))*np.sin(2*np.pi*f*x+0.7*k)*env*(.7+.3*np.sin(2*np.pi*.08*x))
# A gentle rhythmic bass pulse, increasing urgency during the crisis.
for beat in np.arange(1,101,.75):
 if beat>=85 and int(beat)%2: continue
 n=min(int(.18*SR),N-int(beat*SR)); x=np.arange(n,dtype=np.float32)/SR
 score[int(beat*SR):int(beat*SR)+n]+=.025*np.sin(2*np.pi*55*x)*np.exp(-x*20)
# Short, deterministic synthetic effects.
effects=np.zeros(N,dtype=np.float32); rng=np.random.default_rng(1908)
def add(at,kind,gain=1):
 dur={'stamp':.3,'cash':.55,'paper':.65,'tick':.08,'alarm':.55,'door':.65,'shatter':.8}[kind]
 n=int(dur*SR);x=np.arange(n,dtype=np.float32)/SR; noise=rng.standard_normal(n).astype(np.float32)
 if kind=='stamp': y=(.5*np.sin(2*np.pi*80*x)+.3*noise)*np.exp(-x*20)
 elif kind=='cash': y=noise*np.exp(-x*6)*(.5+.5*np.sin(2*np.pi*18*x))
 elif kind=='paper': y=noise*np.exp(-x*4)*(.35+.35*np.sin(2*np.pi*8*x))
 elif kind=='tick': y=(noise*.35+np.sin(2*np.pi*1800*x)*.3)*np.exp(-x*65)
 elif kind=='alarm': y=np.sin(2*np.pi*(620*x+90*x*x))*np.sin(np.pi*x/dur)**2
 elif kind=='door': y=(noise*.22+np.sin(2*np.pi*115*x)*.4)*np.exp(-x*4)
 else: y=noise*np.exp(-x*5)*(np.sin(2*np.pi*2100*x)+np.sin(2*np.pi*3200*x))*.2
 idx=int(at*SR); n=min(n,N-idx); effects[idx:idx+n]+=.10*gain*y[:n]
for at in [3.3,18.1,20.4,23.4,47.5,51,55,60]:add(at,'cash',.6)
for at in [7.2,8.0]:add(at,'stamp',.8)
for at in [39,56,62,103,106]:add(at,'paper',.6)
for at in np.arange(34,85,2.0):add(at,'tick',.32)
for at in [70,72,74,77,80,83]:add(at,'alarm',.45)
add(86,'door',.6);add(113,'shatter',.6)
# Silence the score/effects during the numerical reveal, never the narration.
lo,hi=int(103.5*SR),int(110.1*SR);score[lo:hi]=0;effects[lo:hi]=0
# Smooth overall ending.
fade=np.linspace(1,0,SR*3,dtype=np.float32);score[-len(fade):]*=fade;effects[-len(fade):]*=fade
mix=voice*.86+score+effects
peak=float(np.max(np.abs(mix)))
if peak>.91: mix*=.91/peak

def save(name,data):
 with wave.open(str(out/name),'wb') as w:
  w.setparams((1,2,SR,0,'NONE','not compressed'));w.writeframes((np.clip(data,-1,1)*32767).astype('<i2').tobytes())
save('narration.wav',voice);save('mix.wav',mix)
(out/'audio-report.json').write_text(json.dumps({'duration':DURATION,'sampleRate':SR,'voiceSpeed':1,'clips':clips,'music':'original procedural synth','soundEffects':'original procedural synthesis','reveal':'score/effects muted 103.5–110.1s; narration retained','mixPeak':float(np.max(np.abs(mix)))},indent=2)+'\n')
print(json.dumps({'clips':clips,'mixPeak':float(np.max(np.abs(mix)))},indent=2))
