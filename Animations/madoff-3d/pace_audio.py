#!/usr/bin/env python3
"""Create a faster, gap-tightened audio mix and matching scene time map.

Usage: python pace_audio.py <original-wav-dir> <project-dir> <ffmpeg>
First generate the original 135-second WAVs using build_audio.py. This tool
removes only the centers of measured low-level pauses, retaining 0.20 seconds
of breathing room; it preserves the ending visual for 2.4 seconds. FFmpeg's
pitch-preserving atempo filter accelerates both voice and original soundscape.
All times in pace-map.json refer to the old authored scene clock. Re-run from
storyboard-source.json, never from a previously retimed storyboard.
"""
import json, math, pathlib, re, subprocess, sys, tempfile, wave
import numpy as np
if len(sys.argv)!=4: raise SystemExit(__doc__)
base,project,ffmpeg=pathlib.Path(sys.argv[1]),pathlib.Path(sys.argv[2]),sys.argv[3]
SR=48000; SPEED=1.15; FPS=30; END=130.0

def read(path):
 with wave.open(str(path),'rb') as w:
  assert w.getframerate()==SR and w.getnchannels()==1 and w.getsampwidth()==2
  return np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').copy()
def write(path,data):
 with wave.open(str(path),'wb') as w:
  w.setparams((1,2,SR,0,'NONE','not compressed'));w.writeframes(data.astype('<i2').tobytes())
voice=read(base/'narration.wav');mix=read(base/'mix.wav')
result=subprocess.run([ffmpeg,'-hide_banner','-i',str(base/'narration.wav'),'-af','silencedetect=noise=-40dB:d=0.35','-f','null','-'],capture_output=True,text=True,check=True)
starts=[float(x) for x in re.findall(r'silence_start: ([0-9.]+)',result.stderr)]
ends=[float(x) for x in re.findall(r'silence_end: ([0-9.]+)',result.stderr)]
assert len(starts)==len(ends)
# Keep 100 ms on each side of each pause. Only remove low-level audio, never
# detected speech. Leave the deliberately brief closing tail after the VO.
cuts=[(a+.10,b-.10) for a,b in zip(starts,ends) if b<129 and b-a>.35]
segments=[];cursor=0.0
for a,b in cuts:
 if a>cursor: segments.append((cursor,a))
 cursor=b
segments.append((cursor,END))
segments=[(round(a*SR),round(b*SR)) for a,b in segments if b>a]
def assemble(data):
 pieces=[]
 for j,(a,b) in enumerate(segments):
  piece=data[a:b].astype(np.float32)
  # Very short dips at edits prevent clicks without overlapping or losing words.
  n=min(round(.004*SR),len(piece)//2)
  if j>0:piece[:n]*=np.linspace(0,1,n)
  if j<len(segments)-1:piece[-n:]*=np.linspace(1,0,n)
  pieces.append(piece.astype(np.int16))
 return np.concatenate(pieces)
with tempfile.TemporaryDirectory(prefix='madoff-pace-') as tmp:
 tmp=pathlib.Path(tmp)
 # Time-stretch the two channels together so FFmpeg applies identical edits to
 # narration and mix; separate atempo passes can drift on different waveforms.
 channels=np.column_stack([assemble(voice),assemble(mix)]).astype('<i2')
 with wave.open(str(tmp/'edit.wav'),'wb') as w:
  w.setparams((2,2,SR,0,'NONE','not compressed'));w.writeframes(channels.tobytes())
 subprocess.run([ffmpeg,'-v','error','-y','-i',str(tmp/'edit.wav'),'-af',f'atempo={SPEED}','-ar',str(SR),'-ac','2',str(tmp/'paced.wav')],check=True)
 with wave.open(str(tmp/'paced.wav'),'rb') as w:
  assert w.getnchannels()==2 and w.getframerate()==SR
  channels=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').reshape(-1,2)
 paced_voice,paced=channels[:,0],channels[:,1]
 duration=len(paced)/SR;frames=math.ceil(duration*FPS);pad=round(frames/FPS*SR)-len(paced)
 for name,data in [('narration',paced_voice),('mix',paced)]:
  write(base/f'{name}-paced.wav',np.pad(data,(0,pad)))
  (project/'exports').mkdir(exist_ok=True)
  target=project/'exports'/('Madoff-narration.mp3' if name=='narration' else 'Madoff-voice-music-sfx.mp3')
  subprocess.run([ffmpeg,'-v','error','-y','-i',str(base/f'{name}-paced.wav'),'-codec:a','libmp3lame','-b:a','192k',str(target)],check=True)
# Use the measured atempo output length rather than assuming an exact sample ratio.
edited_samples=sum(b-a for a,b in segments);ratio=duration/(edited_samples/SR)
map_segments=[];elapsed=0.0
for a,b in segments:
 length=(b-a)/SR
 map_segments.append({'newStart':round(elapsed*ratio,8),'newEnd':round((elapsed+length)*ratio,8),'sourceStart':a/SR,'sourceEnd':b/SR})
 elapsed+=length

def to_new(t):
 previous=0.0
 for s in map_segments:
  if t<s['sourceStart']:return s['newStart']
  if t<=s['sourceEnd']:return s['newStart']+(t-s['sourceStart'])*ratio
  previous=s['newEnd']
 return previous
source=json.loads((project/'storyboard-source.json').read_text())
project_json=json.loads((project/'project.json').read_text())
# Boundaries are snapped once to integer frames; segment durations cannot be zero.
boundaries=[0]+[round(to_new(s['startFrame']/FPS)*FPS) for s in source[1:]]+[frames]
if any(b<=a for a,b in zip(boundaries,boundaries[1:])):raise ValueError('A shot was eliminated by the gap edit')
newshots=[];story=[]
for i,s in enumerate(source):
 shot={'id':s['id'],'startFrame':boundaries[i],'endFrame':boundaries[i+1],'allowStill':False}
 if s['id']=='amount':shot['allowNoMarks']=True
 newshots.append(shot)
 story.append({'id':s['id'],'startFrame':boundaries[i],'endFrame':boundaries[i+1],'sourceStartFrame':s['startFrame'],'sourceEndFrame':s['endFrame'],'visual':s['visual'],'timing':'silence-edited and sped; word alignment is approximate'})
project_json['durationFrames']=frames;project_json['shots']=newshots
(project/'project.json').write_text(json.dumps(project_json,indent=2)+'\n')
(project/'storyboard.json').write_text(json.dumps(story,indent=2)+'\n')
(project/'pace-map.json').write_text(json.dumps({'speed':SPEED,'sourceEnd':END,'duration':frames/FPS,'map':map_segments,'removedSeconds':round(sum(b-a for a,b in cuts),3)},indent=2)+'\n')
(base/'pace-report.json').write_text(json.dumps({'speed':SPEED,'sourceSeconds':135,'outputSeconds':frames/FPS,'detectedSilences':len(cuts),'removedSeconds':sum(b-a for a,b in cuts),'speechPreservation':'cuts restricted to the centers of detected low-level pauses; listening review required','atempoMeasuredRatio':ratio,'shots':len(source)},indent=2)+'\n')
print((base/'pace-report.json').read_text())
