#!/usr/bin/env python3
"""Recreate approved original takes, then pitch-preserving 1.2x tempo.

Always rebuild the baseline first: never stack tempo filters on a prior retime.
The complete script and all pause-constrained boundaries are retained.
"""
import hashlib, json, math, subprocess, sys
from pathlib import Path
from prepare_audio import ENCODER, timestamp
P=Path(__file__).resolve().parents[1]
OUT=P.parents[1]/'output/carrington-event'
SPEED=1.2
for tool in ['prepare_audio.py','build_timeline.py']:
    subprocess.run([sys.executable,str(P/'tools'/tool)],check=True)
n=json.loads((P/'narration.json').read_text())
original=n['duration']
source=OUT/'voice-original-tempo.flac'
source.write_bytes((P/'delivery/voiceover.flac').read_bytes())
(OUT/'narration-original-tempo.json').write_text(json.dumps(n,indent=2)+'\n')
for collection in ['chapters','segments','captions']:
    for item in n[collection]:
        for key in ['start','end','speechStart','speechEnd','duration']:
            if key in item:item[key]=round(item[key]/SPEED,6)
n['frames']=math.ceil(original/SPEED*24)
n['duration']=n['frames']/24
n['tempo']={'factor':SPEED,'filter':f'atempo={SPEED}','pitchPreserved':True,'originalDuration':original,
            'source':'Five unchanged approved voice-04 MP3 takes, assembled and pause-aligned before tempo change',
            'framePaddingSeconds':n['duration']-original/SPEED}
subprocess.run([ENCODER,'-y','-v','error','-i',str(source),'-af',f'atempo={SPEED},apad,atrim=duration={n["duration"]}',
                '-ar','48000','-ac','1','-c:a','flac',str(P/'delivery/voiceover.flac')],check=True)
n['voiceoverSha256']=hashlib.sha256((P/'delivery/voiceover.flac').read_bytes()).hexdigest()
(P/'narration.json').write_text(json.dumps(n,indent=2)+'\n')
a=json.loads((P/'audio/amplitude.json').read_text())
for item in a:item['start']/=SPEED;item['step']/=SPEED
(P/'audio/amplitude.json').write_text(json.dumps(a)+'\n')
(P/'delivery/captions.srt').write_text('\n\n'.join(f"{i}\n{timestamp(c['start'])} --> {timestamp(c['end'])}\n{c['text']}" for i,c in enumerate(n['captions'],1))+'\n')
print(json.dumps({'tempo':n['tempo'],'duration':n['duration'],'frames':n['frames'],'captions':len(n['captions'])},indent=2))
