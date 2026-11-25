#!/usr/bin/env python3
"""Mix licensed external SFX beneath the unchanged final-tempo narration.

All inputs are local, source-pinned and attributed. No additional narration
retiming. Beds are looped with crossfades, explicitly gain-staged and ducked.
"""
import hashlib
import json
from pathlib import Path
import subprocess
import numpy as np
from prepare_audio import ENCODER, RATE
P=Path(__file__).resolve().parents[1]
OUT=P.parents[1]/'output/aral-sea'
OUT.mkdir(parents=True,exist_ok=True)
n=json.loads((P/'narration.json').read_text())
p=n['segments']
N=round(n['duration']*RATE)

def decode(path):
    data=subprocess.check_output([ENCODER,'-v','error','-i',str(path),'-ac','1','-ar',str(RATE),'-f','f32le','-'])
    return np.frombuffer(data,dtype='<f4').copy()

voice=decode(P/'delivery/voiceover.flac')
assert len(voice)==N
sfx=np.zeros(N,dtype=np.float32)
cache={}
cues=[]

def source(name,filtered=False):
    key=(name,filtered)
    if key not in cache:
        a=decode(P/'audio/external'/name)
        if filtered:
            # Derive low-frequency wind from the licensed outdoor recording;
            # attenuate bird calls/vegetation detail for barren-bed atmospheres.
            spectrum=np.fft.rfft(a)
            freq=np.fft.rfftfreq(len(a),1/RATE)
            spectrum*=1/(1+(freq/550)**6)
            a=np.fft.irfft(spectrum,n=len(a)).astype(np.float32)
        rms=np.sqrt(np.mean(a*a))
        a/=max(rms,.00001)
        cache[key]=a
    return cache[key]

def place(name,start,end=None,db=-31,filtered=False,reason=''):
    a=source(name,filtered)
    if end is None:end=start+len(a)/RATE
    start=max(0,float(start));end=min(n['duration'],float(end))
    if end<=start:return
    count=round((end-start)*RATE);left=round(start*RATE)
    # Periodic overlap-add with a 100 ms equal-power crossfade for long beds.
    fade=min(round(.1*RATE),len(a)//8)
    if count>len(a):
        step=len(a)-fade
        data=np.zeros(count+len(a),dtype=np.float32)
        window=np.ones(len(a),dtype=np.float32)
        window[:fade]=np.linspace(0,1,fade);window[-fade:]=np.linspace(1,0,fade)
        for i in range(0,count,step):data[i:i+len(a)]+=a*window
        data=data[:count]
    else:data=a[:count].copy()
    edge=min(round(.18*RATE),len(data)//3)
    if edge:data[:edge]*=np.linspace(0,1,edge);data[-edge:]*=np.linspace(1,0,edge)
    right=min(N,left+len(data));sfx[left:right]+=data[:right-left]*10**(db/20)
    cues.append({'source':name,'start':round(start,6),'end':min(n['duration'],round(end,6)),'rmsTargetDbBeforeDucking':db,'filteredLowPass550Hz':filtered,'reason':reason})

def interval(a,b):return p[a]['start'],p[b]['start'] if b<len(p) else n['duration']

for a,b,db in [(0,10,-38),(11,13,-41),(13,24,-43),(31,39,-39),(40,50,-36),(56,63,-43),(68,76,-40)]:
    place('wind.ogg',*interval(a,b),db=db,filtered=True,reason='low-frequency outdoor wind bed; filtered derivative')
for a,b,db in [(11,13,-31),(20,24,-35),(31,32,-37),(36,37,-33),(56,63,-34)]:
    place('water-lapping.ogg',*interval(a,b),db=db,reason='harbour, channel or retained northern water')
place('waterfall.ogg',*interval(59,62),db=-35,reason='spillway turbulence beneath dam explanation')
place('wind.ogg',*interval(45,50),db=-32,filtered=True,reason='rising exposed-bed dust storm')
for t in np.arange(p[11]['start']+.5,p[13]['start'],3.5):
    place('rowing.ogg',float(t),db=-34,reason='small harbour tender oar/water movement')
for t in [p[12]['start']+.5,p[12]['start']+4,p[35]['start']+.7,p[62]['start']+1.4]:
    place('wood.wav',t,db=-33,reason='dock crates and fishing gear handling')
for t in np.arange(p[21]['start']+.35,p[22]['start'],.8):
    place('ratchet.wav',float(t),db=-32,reason='irrigation headgate handwheel ratchet')
place('gate.wav',p[21]['start']+.2,db=-31,reason='sluice gate lift')
for t in [p[21]['start']+1.5,p[23]['start']+.2,p[62]['start']+.4]:
    place('splash.wav',t,db=-34,reason='entering channel flow or returning fishing activity')
for t in np.arange(p[45]['start'],p[50]['start'],1.8):
    place('fabric.wav',float(t),db=-38,reason='residents clothing moving in dust wind')
for t in [p[9]['start'],p[30]['start'],p[39]['start'],p[52]['start'],p[54]['start']]:
    place('scan.wav',t,db=-38,reason='editorial satellite-style coastline scan, not sound in space')
for t in [p[8]['start'],p[13]['start'],p[50]['start'],p[56]['start']]:
    place('whoosh.wav',t,db=-37,reason='restrained editorial camera scale transition')
place('radio.wav',p[50]['start']+.1,db=-42,reason='editorial observation telemetry motif, not spacecraft ambient')
for t in np.arange(p[59]['start']+.4,p[61]['start'],1.3):
    place('ratchet.wav',float(t),db=-36,reason='spillway control mechanism')
for t in [p[12]['start']+2,p[12]['start']+6,p[35]['start']+1,p[62]['start']+3]:
    place('wood-touch.wav',t,db=-35,reason='small dockside equipment touches')
# Smooth speech-activity ducking from actual approved narration, not captions.
step=960
rms=np.array([np.sqrt(np.mean(voice[i:i+step]**2)) for i in range(0,N,step)])
activity=np.clip((rms-.012)/.05,0,1)
# Hold/soften speech envelope across short syllable gaps.
for i in range(1,len(activity)):activity[i]=max(activity[i],activity[i-1]*.94)
duck=np.interp(np.arange(N),np.arange(len(activity))*step,1-.68*activity).astype(np.float32)
sfx*=duck
# Fade all atmosphere to quiet beneath the last sentence.
last=p[75]['start'];i=round(last*RATE)
sfx[i:]*=np.linspace(1,0,N-i,dtype=np.float32)
for name,data in [('external-sfx-stem',sfx),('narration-with-external-sfx',voice+sfx)]:
    raw=OUT/(name+'.f32');raw.write_bytes(data.astype('<f4').tobytes())
    target=P/'delivery'/(name+'.mp3')
    filters='alimiter=limit=0.84:level=false:latency=true' if name=='narration-with-external-sfx' else 'anull'
    subprocess.run([ENCODER,'-v','error','-y','-f','f32le','-ar',str(RATE),'-ac','1','-i',str(raw),'-af',filters,
                    '-c:a','libmp3lame','-b:a','192k',str(target)],check=True)
report={'duration':n['duration'],'sampleRate':RATE,'samples':N,'externalCueCount':len(cues),'cues':sorted(cues,key=lambda c:c['start']),
        'narrationSha256':hashlib.sha256((P/'delivery/voiceover.flac').read_bytes()).hexdigest(),
        'narrationTempoChangedByMix':False,'music':False,
        'ducking':'Actual VO RMS, smoothed release, up to 9.9 dB attenuation; explicit low-gain SFX first',
        'processing':'External assets decoded mono 48k; RMS normalization per cue; trims, loop crossfades, fades, selected wind low-pass, gain and speech ducking; mix-only peak limiter',
        'attribution':'See audio/external/CREDITS.md and source-pinned sources.json'}
(P/'delivery/sfx-cues.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps({k:v for k,v in report.items() if k!='cues'},indent=2))
