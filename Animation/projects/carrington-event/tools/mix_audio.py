#!/usr/bin/env python3
"""Quiet original procedural foley beneath the approved voice at the user-requested tempo.

No music, borrowed recordings, destructive per-word edits or omitted narration.
Two-pass loudness measurement; all large intermediates remain ignored.
"""
import array
import json
import math
import os
from pathlib import Path
import random
import re
import subprocess

P=Path(__file__).resolve().parents[1]
A=P.parents[1]
OUT=A/'output/carrington-event'
FF=os.environ.get('FFMPEG_PATH',str(A/'node_modules/ffmpeg-static/ffmpeg'))
RATE=48000

def run(args):
    p=subprocess.run([FF,'-hide_banner',*map(str,args)],capture_output=True)
    if p.returncode:raise RuntimeError(p.stderr.decode(errors='replace'))
    return p

def main():
    n=json.loads((P/'narration.json').read_text())
    events=[]
    for a,b in [(9,22),(129,138),(143,167)]:
        t=a
        while t<b:
            events.append({'start':round(t,3),'kind':'key','duration':.075,'gain':.009})
            t+=.27 if int(t*10)%3 else .48
    for t in [10,11.4,132.8,135]:events.append({'start':t,'kind':'spark','duration':.16,'gain':.008})
    for t in [1,71,311]:events.append({'start':t,'kind':'rumble','duration':2,'gain':.012})
    for t in [225.9,227.1,228.4]:events.append({'start':t,'kind':'relay','duration':.14,'gain':.012})
    for e in events:e['start']=round(e['start']/n['tempo']['factor'],6)
    ledger={'tempoFactor':n['tempo']['factor'],'seed':1859,'music':False,'events':events,'note':'Non-diegetic solar rumble is dramatic sound design, not sound propagating through vacuum.'}
    (P/'audio/foley.json').write_text(json.dumps(ledger,indent=2)+'\n')
    raw=array.array('h',[0])*round(n['duration']*RATE)
    rng=random.Random(1859)
    for e in events:
        low=0
        for i in range(round(e['duration']*RATE)):
            t=i/RATE;noise=rng.uniform(-1,1);low=.98*low+.02*noise
            if e['kind']=='key':value=(math.sin(math.tau*720*t)*.5+noise*.25)*math.exp(-t*85)
            elif e['kind']=='relay':value=(noise*.5+math.sin(math.tau*180*t)*.4)*math.exp(-t*40)
            elif e['kind']=='spark':value=noise*math.exp(-t*24)
            else:value=(low*4+math.sin(math.tau*48*t)*.15)*math.sin(math.pi*t/e['duration'])**2
            j=round(e['start']*RATE)+i
            if j<len(raw):raw[j]=max(-32768,min(32767,raw[j]+round(value*e['gain']*32767)))
    OUT.mkdir(parents=True,exist_ok=True);pcm=OUT/'foley.pcm';pcm.write_bytes(raw.tobytes())
    dry=OUT/'mix-dry.flac'
    run(['-y','-v','error','-i',P/'delivery/voiceover.flac','-f','s16le','-ar',RATE,'-ac',1,'-i',pcm,
         '-filter_complex','[0:a][1:a]amix=inputs=2:duration=first:normalize=0[a]','-map','[a]','-ar',RATE,'-c:a','flac',dry])
    measure=run(['-i',dry,'-af','loudnorm=I=-16:TP=-1.5:LRA=7:print_format=json','-f','null','-']).stderr.decode()
    stats=json.loads(re.findall(r'\{[^{}]+\}',measure)[-1])
    filt=('loudnorm=I=-16:TP=-1.5:LRA=7:linear=true:print_format=json:'
          f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:measured_LRA={stats['input_lra']}:"
          f"measured_thresh={stats['input_thresh']}:offset={stats['target_offset']}")
    applied=run(['-y','-i',dry,'-af',filt,'-ar',RATE,'-ac',1,'-c:a','flac',OUT/'soundtrack.flac'])
    report={'measured':stats,'normalisation':filt,'applied':applied.stderr.decode()[-1500:],'events':len(events)}
    (OUT/'mix-report.json').write_text(json.dumps(report,indent=2)+'\n')
    pcm.unlink();dry.unlink();print(f'Mixed complete narration and {len(events)} quiet procedural effects')

if __name__=='__main__':main()
