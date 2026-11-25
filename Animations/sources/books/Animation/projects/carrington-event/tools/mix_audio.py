#!/usr/bin/env python3
"""Quiet original procedural foley beneath the approved voice at the user-requested tempo.

No music, borrowed recordings, destructive per-word edits or omitted narration.
Two-pass loudness measurement; all large intermediates remain ignored.
"""
import hashlib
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
    stages={s['id']:s for s in json.loads((P/'direction/stages.json').read_text())}
    events=[]
    def event(t,kind,duration,gain):
        assert 0<=t<t+duration<=n['duration']+.001
        events.append({'start':round(t,6),'kind':kind,'duration':round(duration,6),'gain':gain})
    def sequence(chapter,lo,hi,kind,step,gain,duration=.075):
        s=stages[chapter];t=s['start']+(s['end']-s['start'])*lo;end=s['start']+(s['end']-s['start'])*hi
        while t+duration<end:
            event(t,kind,duration,gain);t+=step*(1.3 if int(t*10)%3==0 else 1)
    for chapter,lo,hi in [('cold-open',.10,.77),('long-wires',.67,.96),('battery-free',.02,.26),('battery-free',.81,.98)]:
        sequence(chapter,lo,hi,'key',.28,.009)
    for chapter,fraction in [('cold-open',.13),('long-wires',.71),('long-wires',.76)]:
        s=stages[chapter];event(s['start']+(s['end']-s['start'])*fraction,'spark',.12,.006)
    for chapter in ['aurora','conclusion']:
        s=stages[chapter];event(s['start']+.5,'shore',s['end']-s['start']-1,.007)
        sequence(chapter,.12,.89,'rigging',4.1,.004,.60)
    sequence('carrington',.20,.60,'paper',3.4,.0045,.45)
    sequence('services',.10,.78,'traffic',4.0,.004,1.5)
    sequence('transformers',.54,.81,'diesel',1.7,.005,1.4)
    for chapter in ['induction','transformers']:
        s=stages[chapter];event(s['start']+1,'hum',min(5,s['end']-s['start']-2),.003)
    for fraction in [.22,.38,.62]:
        s=stages['warning'];event(s['start']+(s['end']-s['start'])*fraction,'alert',.24,.006)
    s=stages['orbit'];event(s['start']+(s['end']-s['start'])*.83,'tap',.06,.005)
    # Only explicitly non-diegetic design in space; no sound travelling in vacuum.
    for chapter,fraction in [('eruption',.2),('eruption',.70)]:
        s=stages[chapter];event(s['start']+(s['end']-s['start'])*fraction,'rumble',1.8,.006)
    events.sort(key=lambda e:e['start'])
    ledger={'tempoFactor':n['tempo']['factor'],'timing':'Current chapter-relative, already retimed; no second tempo operation',
            'seed':1859,'music':False,'events':events,'speechDucking':{'threshold':.02,'ratio':8,'attackMs':5,'releaseMs':200},
            'note':'Quiet original procedural Foley; space rumble is non-diegetic, not sound propagating through vacuum.'}
    (P/'audio/foley.json').write_text(json.dumps(ledger,indent=2)+'\n')
    raw=array.array('h',[0])*round(n['duration']*RATE)
    rng=random.Random(1859)
    for e in events:
        low=0
        for i in range(round(e['duration']*RATE)):
            t=i/RATE;noise=rng.uniform(-1,1);low=.98*low+.02*noise
            if e['kind']=='key':value=(math.sin(math.tau*720*t)*.5+noise*.25)*math.exp(-t*85)
            elif e['kind']=='relay':value=(noise*.5+math.sin(math.tau*180*t)*.4)*math.exp(-t*40)
            elif e['kind']=='spark':value=noise*math.exp(-t*30)
            elif e['kind']=='shore':value=low*(2+.8*math.sin(t*1.7))*(min(1,t/2,(e['duration']-t)/2))
            elif e['kind']=='rigging':value=(math.sin(math.tau*(310+70*math.sin(t*8))*t)*.12+low)*math.sin(math.pi*t/e['duration'])**2
            elif e['kind']=='paper':value=noise*(.12+.14*math.sin(t*54))*math.sin(math.pi*t/e['duration'])**2
            elif e['kind']=='traffic':value=(low*2+math.sin(math.tau*(85-12*t)*t)*.10)*math.sin(math.pi*t/e['duration'])**2
            elif e['kind']=='diesel':value=(low+math.sin(math.tau*52*t)*.16+math.sin(math.tau*104*t)*.08)*math.sin(math.pi*t/e['duration'])**2
            elif e['kind']=='hum':value=(math.sin(math.tau*100*t)*.14+math.sin(math.tau*200*t)*.04)*math.sin(math.pi*t/e['duration'])**2
            elif e['kind']=='alert':value=(math.sin(math.tau*660*t)*.22+math.sin(math.tau*880*t)*.09)*min(1,t/.02,(e['duration']-t)/.08)
            elif e['kind']=='tap':value=(noise*.20+math.sin(math.tau*1300*t)*.10)*math.exp(-t*100)
            else:value=(low*4+math.sin(math.tau*48*t)*.15)*math.sin(math.pi*t/e['duration'])**2
            j=round(e['start']*RATE)+i
            if j<len(raw):raw[j]=max(-32768,min(32767,raw[j]+round(value*e['gain']*32767)))
    OUT.mkdir(parents=True,exist_ok=True);pcm=OUT/'foley.pcm';pcm.write_bytes(raw.tobytes())
    dry=OUT/'mix-dry.flac'
    run(['-y','-v','error','-i',P/'delivery/voiceover.flac','-f','s16le','-ar',RATE,'-ac',1,'-i',pcm,
         '-filter_complex','[0:a]asplit[voice][key];[1:a][key]sidechaincompress=threshold=0.02:ratio=8:attack=5:release=200[fx];[voice][fx]amix=inputs=2:duration=first:normalize=0[a]','-map','[a]','-ar',RATE,'-c:a','flac',dry])
    measure=run(['-i',dry,'-af','loudnorm=I=-16:TP=-1.5:LRA=7:print_format=json','-f','null','-']).stderr.decode()
    stats=json.loads(re.findall(r'\{[^{}]+\}',measure)[-1])
    filt=('loudnorm=I=-16:TP=-1.5:LRA=7:linear=true:print_format=json:'
          f"measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:measured_LRA={stats['input_lra']}:"
          f"measured_thresh={stats['input_thresh']}:offset={stats['target_offset']}")
    applied=run(['-y','-i',dry,'-af',filt,'-ar',RATE,'-ac',1,'-c:a','flac',OUT/'soundtrack.flac'])
    digest=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
    report={'voiceSha256':digest(P/'delivery/voiceover.flac'),'foleySha256':digest(P/'audio/foley.json'),'soundtrackSha256':digest(OUT/'soundtrack.flac'),'measured':stats,'normalisation':filt,'applied':applied.stderr.decode()[-1500:],'events':len(events)}
    (OUT/'mix-report.json').write_text(json.dumps(report,indent=2)+'\n')
    pcm.unlink();dry.unlink();print(f'Mixed complete narration and {len(events)} quiet procedural effects')

if __name__=='__main__':main()
