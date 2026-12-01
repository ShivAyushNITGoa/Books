#!/usr/bin/env python3
"""Synthesize a quiet original score under unchanged-timing narration.
Usage: python design_sound.py <ffmpeg>
Works in temporary files; timings are approximate, and output requires listening
and balance review. The score is an editorial soundtrack, not sound in space.
"""
import hashlib,json,math,pathlib,subprocess,sys,tempfile,wave
import numpy as np
root=pathlib.Path(__file__).resolve().parent;ffmpeg=sys.argv[1]
timeline=json.loads((root/'timeline.json').read_text());beats=json.loads((root/'beats.json').read_text())['beats'];voicefile=root/'exports/narration-full.mp3';rate=48000
with tempfile.TemporaryDirectory(prefix='black-hole-sound-') as tmp:
 src=pathlib.Path(tmp)/'voice.wav';out=pathlib.Path(tmp)/'mix.wav'
 subprocess.run([ffmpeg,'-v','error','-y','-i',str(voicefile),'-ar',str(rate),'-ac','1','-c:a','pcm_s16le',str(src)],check=True)
 with wave.open(str(src),'rb') as w:
  frames=w.getnframes();voice=np.frombuffer(w.readframes(frames),dtype='<i2').astype(np.float32)/32768
 expected=round(timeline['duration']*rate)
 if abs(frames-expected)>.1*rate:raise ValueError('Narration and timeline disagree')
 # Smoothed 80 ms RMS drives a gentle music-only sidechain. Speech is never gated.
 hop=int(rate*.08); padded=np.pad(voice,(0,(-len(voice))%hop));rms=np.sqrt(np.mean(padded.reshape(-1,hop)**2,axis=1));level=np.clip((rms-.008)/.06,0,1)
 kernel=np.ones(13,dtype=np.float32)/13;level=np.convolve(level,kernel,mode='same');blockt=(np.arange(len(level))+.5)*hop/rate
 peak=float(np.max(np.abs(voice)));voice_gain=min(.95,.89/max(peak,1e-9))
 # Only view changes separated by at least six seconds get a soft transition.
 transitions=[];last=-10;old=None
 for b in beats:
  if b['view']!=old and b['start']-last>=6:transitions.append(b['start']);last=b['start']
  old=b['view']
 chunk=10*rate;mixpeak=0
 with wave.open(str(out),'wb') as w:
  w.setparams((2,2,rate,0,'NONE','not compressed'))
  for first in range(0,frames,chunk):
   n=min(chunk,frames-first);t=(np.arange(n,dtype=np.float64)+first)/rate
   duck=1-.65*np.interp(t,blockt,level,left=level[0],right=level[-1]);fade=np.minimum(np.minimum(t/3,(frames/rate-t)/4),1).clip(0,1)
   # Slow, warm harmonic pad with a restrained 90 bpm pulse. No samples.
   bed=(.007*np.sin(2*np.pi*55*t)+.005*np.sin(2*np.pi*82.407*t+.4)+.0035*np.sin(2*np.pi*110*t+1.2))*(.68+.18*np.sin(2*np.pi*.035*t))
   phase=np.mod(t,2/3);pulse=.004*np.sin(2*np.pi*55*t)*np.exp(-phase*10)
   fx=np.zeros(n,dtype=np.float64)
   for event in transitions:
    if event+.5<first/rate or event>=(first+n)/rate:continue
    q=t-event;mask=(q>=0)&(q<.5);x=q[mask];fx[mask]+=.005*np.sin(2*np.pi*(260*x+600*x*x))*np.sin(np.pi*x/.5)**2
   side=bed+pulse+fx;pan=.20*np.sin(t*.1);v=voice[first:first+n]*voice_gain
   left=v+side*duck*fade*(1-pan);right=v+side*duck*fade*(1+pan)
   mixpeak=max(mixpeak,float(np.max(np.abs(left))),float(np.max(np.abs(right))))
   if mixpeak>=.999:raise ValueError('Mix would clip')
   stereo=np.stack((left,right),axis=-1);w.writeframes((np.clip(stereo,-1,1)*32767).astype('<i2').tobytes())
   print(f'Mixed {min(first+n,frames)/rate:.1f}/{frames/rate:.1f}s',flush=True)
 target=root/'exports/black-hole-voice-score.mp3'
 subprocess.run([ffmpeg,'-v','error','-y','-i',str(out),'-c:a','libmp3lame','-b:a','192k',str(target)],check=True)
 report={'duration':frames/rate,'sampleRate':rate,'channels':2,'voiceSha256':hashlib.sha256(voicefile.read_bytes()).hexdigest(),'voiceGain':voice_gain,'peak':mixpeak,'effects':len(transitions),'method':'original synthesized score; RMS-smoothed music-only duck; no narration retiming','listenReview':'not human listened'}
 (root/'sound-report.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report,indent=2))
