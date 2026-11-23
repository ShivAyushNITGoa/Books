#!/usr/bin/env python3
"""Deterministic soft synthesized piano score and restrained scene-motivated SFX."""
import pathlib, subprocess, wave
import numpy as np
from scipy.signal import butter, lfilter
SR=48000; DUR=129.; N=int(DUR*SR); HERE=pathlib.Path(__file__).resolve().parent
ff=subprocess.check_output(['python3','-c','import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())'],text=True).strip()
raw=subprocess.run([ff,'-v','error','-i',str(HERE/'media/narration_1.15x.mp3'),'-af','atempo=1.04347826087','-f','s16le','-ar',str(SR),'-ac','1','pipe:1'],capture_output=True,check=True).stdout
vo=np.frombuffer(raw,dtype=np.int16).astype(np.float32)/32768
assert len(vo)<=N
print('Narration seconds:',len(vo)/SR,'(retimed from 1.15× to 1.2×)')
rng=np.random.default_rng(20261122)
score=np.zeros((2,N),np.float32);fx=np.zeros_like(score)
def add(dst,sig,start,gain=1,pan=0,wrap=False):
    i=int(start*SR);n=len(sig);angle=(pan+1)*np.pi/4
    for off,length in ((i,min(n,N-i)),(0,max(0,n-(N-i))) if wrap else (0,0)):
        if length<=0:continue
        x=sig[:length] if off else sig[n-length:]
        dst[0,off:off+length]+=x*gain*np.cos(angle);dst[1,off:off+length]+=x*gain*np.sin(angle)
def note(hz,length=3.7):
    t=np.arange(int(SR*length),dtype=np.float32)/SR
    envelope=(1-np.exp(-t/.012))*np.exp(-t/.95)*np.minimum(1,(length-t)/.3)
    return (np.sin(2*np.pi*hz*t)+.28*np.sin(2*np.pi*hz*2*t)*np.exp(-t*1.6)+.08*np.sin(2*np.pi*hz*3*t)*np.exp(-t*3))*envelope
# 64 evenly spaced notes, softly synthesized; wrapping last note makes the score cyclic.
notes=[220,261.626,329.628,392,196,246.942,293.665,369.994,174.614,220,261.626,349.228,196,246.942,293.665,329.628]
for i in range(64):
    n=notes[i%len(notes)]*(.5 if i%8==0 else 1)
    add(score,note(n),i*DUR/64,.025,(-.18 if i%2 else .18),wrap=True)
# Gentle continuous bed, periodic over exact duration. Match level at both endpoints.
t=np.arange(N,dtype=np.float32)/SR
for cycles,gain in [(14742,.0025),(19696,.0015),(26360,.0011)]:
    bed=np.sin(2*np.pi*cycles*t/DUR)*gain
    score[0]+=bed;score[1]+=bed
# Duck music during the final question; restore before the loop seam.
level=np.ones(N,np.float32);level*=1-.28*np.clip((t-117.6*1.15/1.2)/1.2,0,1)*np.clip((128.4-t)/1.2,0,1)
score*=level

def tone(f=950,d=.24):
    x=np.arange(int(SR*d))/SR;return (np.sin(2*np.pi*f*x)+.25*np.sin(2*np.pi*f*1.5*x))*np.exp(-x/.075)*np.minimum(1,x/.006)
def tap(d=.15):
    n=int(SR*d);x=np.arange(n)/SR;z=lfilter(*butter(2,1200/(SR/2)),rng.standard_normal(n));return z*np.exp(-x/.035)*np.minimum(1,x/.004)
def foot():return tap(.16)
for at in [9.6,12.0,49.8,52.0,90.2,97.0,98.4,125.5]:add(fx,tone(),at*1.15/1.2,.017,.1)
for at in [18,18.6,19.2,19.8,20.4,104.0,104.6,105.2,110.4,111.0,128.7,129.3,129.9,130.5]:add(fx,foot(),at*1.15/1.2,.028,-.25)
for at in [45.9,47.7,63.4,85.1,87.3,94.1,100.5]:add(fx,tap(),at*1.15/1.2,.025,.15)
for at in [24.4,55.3,65.9,73.4,117.9]:add(fx,tone(440,.18),at*1.15/1.2,.010,0)
master=score+fx;master[:,:len(vo)]+=vo[None,:]*.92
peak=float(np.max(np.abs(master)))
if peak>.89:master*=.89/peak
with wave.open(str(HERE/'media/mix_full.wav'),'wb') as w:
    w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((master.T*32767).astype(np.int16).tobytes())
print('Score RMS:',float(np.sqrt(np.mean(score**2))),'FX peak:',float(np.max(np.abs(fx))),'mix peak:',float(np.max(np.abs(master))))
print('Score endpoint delta:',float(np.max(np.abs(score[:,0]-score[:,-1]))))
