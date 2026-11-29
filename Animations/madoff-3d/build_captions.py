#!/usr/bin/env python3
"""Project approximate source-clip phrase captions to the edited audio clock.

The source text is a corrected ASR draft, not a human-approved transcript.
Recheck the text and timings by listening before publication.
"""
import hashlib
import json
from pathlib import Path

root=Path(__file__).resolve().parent
load=lambda name:json.loads((root/name).read_text())
source=load('caption-source.json'); anchors=load('voice-anchors.json'); pace=load('pace-map.json');project=load('project.json')
for clip,digest in anchors['clipSha256'].items():
 if hashlib.sha256((root/'voice-source'/f'{clip}.mp3').read_bytes()).hexdigest()!=digest:raise ValueError(f'Clip {clip} changed; review captions')
def map_time(t):
 for s in pace['map']:
  if t<s['sourceStart']:return s['newStart']
  if t<=s['sourceEnd']:return s['newStart']+(t-s['sourceStart'])*(s['newEnd']-s['newStart'])/(s['sourceEnd']-s['sourceStart'])
 return pace['map'][-1]['newEnd']
result=[]
for clip in source['clips']:
 base=anchors['clipStarts'][clip['clip']-1]
 for start,end,text in clip['cues']:
  a,b=round(map_time(base+start),3),round(map_time(base+end),3)
  if not (a<b<=project['durationFrames']/project['fps']):raise ValueError('Invalid caption timing')
  if result and a<result[-1]['end']:raise ValueError('Caption overlap')
  result.append({'start':a,'end':b,'text':text})
(root/'captions.json').write_text(json.dumps({'method':source['method'],'cues':result},indent=2)+'\n')
def timestamp(t):
 ms=round(t*1000);h,ms=divmod(ms,3600000);m,ms=divmod(ms,60000);s,ms=divmod(ms,1000)
 return f'{h:02}:{m:02}:{s:02},{ms:03}'
(root/'captions.srt').write_text('\n\n'.join(f"{i}\n{timestamp(c['start'])} --> {timestamp(c['end'])}\n{c['text']}" for i,c in enumerate(result,1))+'\n')
print(f'Generated {len(result)} approximate captions and SRT')
