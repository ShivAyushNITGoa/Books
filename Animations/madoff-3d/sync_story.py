#!/usr/bin/env python3
"""Regenerate the audio-anchored cue ledger and visual beat frames.

No speech or soundtrack is changed. `voice-anchors.json` records approximate
word onsets automatically recognised in the eight original narration clips.
The pace map projects them onto the existing 1.15x, silence-edited audio clock.
The authored source storyboard remains the editable visual timing source.
"""
import hashlib
import json
from pathlib import Path

root=Path(__file__).resolve().parent
load=lambda name:json.loads((root/name).read_text())
pace=load('pace-map.json'); source=load('storyboard-source.json'); project=load('project.json'); anchors=load('voice-anchors.json')
fps=project['fps']
for clip,digest in anchors['clipSha256'].items():
 if hashlib.sha256((root/'voice-source'/f'{clip}.mp3').read_bytes()).hexdigest()!=digest:
  raise ValueError(f'Narration clip {clip} changed; re-recognise and review the anchors before retiming')
if len({a['id'] for a in anchors['anchors']})!=len(anchors['anchors']):raise ValueError('Duplicate narration anchor')
for a in anchors['anchors']:
 t=a['clipStart']+a['clipOffset']
 if not any(s['sourceStart']<=t<=s['sourceEnd'] for s in pace['map']):raise ValueError(f"Anchor {a['id']} falls in a removed pause")
if source[0]['startFrame']!=0 or any(a['endFrame']!=b['startFrame'] for a,b in zip(source,source[1:])):
 raise ValueError('Source beat ranges must be contiguous and start at zero')

def to_new(t):
 for s in pace['map']:
  if t<s['sourceStart']: return s['newStart']
  if t<=s['sourceEnd']:
   return s['newStart']+(t-s['sourceStart'])*(s['newEnd']-s['newStart'])/(s['sourceEnd']-s['sourceStart'])
 return pace['map'][-1]['newEnd']

resolved={}
for a in anchors['anchors']:
 source_time=a['clipStart']+a['clipOffset']
 resolved[a['id']]={'source':round(source_time,3),'playback':round(to_new(source_time),3),'phrase':a['phrase'],'clip':a['clip']}
(root/'sync-cues.json').write_text(json.dumps({'method':anchors['method'],'accuracy':anchors['accuracy'],'anchors':resolved},indent=2)+'\n')

boundaries=[0]+[round(to_new(s['startFrame']/fps)*fps) for s in source[1:]]+[project['durationFrames']]
if any(b<=a for a,b in zip(boundaries,boundaries[1:])): raise ValueError('A visual beat was eliminated by the pause edit')
shots=[]; story=[]
for i,s in enumerate(source):
 shot={'id':s['id'],'startFrame':boundaries[i],'endFrame':boundaries[i+1],'allowStill':False}
 if s['id']=='amount':shot['allowNoMarks']=True
 shots.append(shot)
 story.append({'id':s['id'],'startFrame':boundaries[i],'endFrame':boundaries[i+1],'sourceStartFrame':s['startFrame'],'sourceEndFrame':s['endFrame'],'visual':s['visual'],'timing':'machine-recognised narration anchors projected through the pause edit; human listening review required'})
project['shots']=shots
(root/'project.json').write_text(json.dumps(project,indent=2)+'\n')
(root/'storyboard.json').write_text(json.dumps(story,indent=2)+'\n')
print(f"Mapped {len(resolved)} approximate speech anchors and {len(shots)} beats, {project['durationFrames']/fps:.1f}s")
