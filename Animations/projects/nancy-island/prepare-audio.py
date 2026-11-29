#!/usr/bin/env python3
"""Local processing only; no ASR, model downloads or audio uploads."""
from pathlib import Path
import json,hashlib,subprocess,wave,re
import numpy as np
import imageio_ffmpeg
P=Path(__file__).resolve().parent;D=P.parents[1]/'deliveries/nancy-island';R=P/'review';R.mkdir(exist_ok=True);D.mkdir(exist_ok=True)
T=P.parents[1]/'.cache/nancy-audio';T.mkdir(parents=True,exist_ok=True)
ff=imageio_ffmpeg.get_ffmpeg_exe()
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def decode(p):return np.frombuffer(subprocess.run([ff,'-v','error','-i',str(p),'-ar','48000','-ac','2','-f','s16le','-'],capture_output=True,check=True).stdout,dtype='<i2').reshape(-1,2)
def wav(p,x):
 with wave.open(str(p),'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(48000);w.writeframes(x.astype('<i2').tobytes())
parts=[];sources=[]
for i in range(1,4):
 src=D/f'nancy-original-{i:02}.wav';x=decode(src);tmp=T/f'nancy-processed-{i:02}.wav'
 if not tmp.exists():subprocess.run([ff,'-v','error','-n','-i',str(src),'-af','atempo=1.10','-ar','48000','-ac','2','-c:a','pcm_s16le',str(tmp)],check=True)
 y=decode(tmp);parts.append(y);sources.append({'file':src.name,'sha256':sha(src),'originalSamples':len(x),'processedSamples':len(y),'processing':'atempo=1.10 once, separately for exact known chunk-boundary anchors'})
master=D/'nancy-VO-1.10x-master.wav'
if not master.exists():wav(master,np.concatenate(parts))
mp3=R/'nancy-VO-1.10x.mp3'
if not mp3.exists():subprocess.run([ff,'-v','error','-n','-i',str(master),'-c:a','libmp3lame','-b:a','192k',str(mp3)],check=True)
settings={'voiceId':'voice-10','effectiveRateFactor':1.1,'playerRate':1,'durationSeconds':sum(map(len,parts))/48000,'sampleRate':48000,'channels':2,'master':str(master.relative_to(P.parents[1])),'masterSHA256':sha(master),'audioURL':'review/'+mp3.name,'audioSHA256':sha(mp3),'originals':sources,'processing':'Pitch-preserving atempo=1.10 applied once to each original clip; concatenated without further speed processing.','measuredWordAligned':False,'humanListeningAccepted':False}
(P/'audio-settings.json').write_text(json.dumps(settings,indent=2)+'\n')
script=json.loads((P/'script.json').read_text());chunks=json.loads((P/'narration-chunks.json').read_text());shots=[];offset=0;number=0
# Duration-weighted editorial phrase estimates, snapped to nearby measured quiet
# windows. These are NOT recognized words, forced alignment or listening approval.
for audio,chunk in zip(parts,chunks):
 paragraphs=chunk['text'].split('\n\n');seconds=len(audio)/48000
 weights=np.array([len(re.findall(r"\b[\w’']+\b",s))+.8*s.count(',')+1.2 for s in paragraphs]);cum=np.cumsum(weights)/sum(weights)
 energy=np.array([np.sqrt(np.mean((audio[j:j+1200].astype(float)/32768)**2))for j in range(0,len(audio),1200)])
 boundaries=[0]
 for i,ratio in enumerate(cum[:-1]):
  target=ratio*seconds;lo=max(boundaries[-1]+.4,target-.65);hi=min(seconds-.4*(len(paragraphs)-i-1),target+.65)
  candidates=np.arange(max(0,int(lo/.025)),min(len(energy),int(hi/.025)+1))
  t=target if len(candidates)==0 else float(candidates[np.argmin(energy[candidates]+.012*np.abs(candidates*.025-target))]*.025)
  boundaries.append(t)
 boundaries.append(seconds)
 for j,text in enumerate(paragraphs):
  number+=1;shots.append({'id':f'{number:03}','paragraph':number,'text':text,'startFrame':round((offset+boundaries[j])*30),'endFrame':round((offset+boundaries[j+1])*30),'timing':'editorial-duration-weighted/nearby-measured-quiet-window; not word alignment'})
 offset+=seconds
frames=int(np.ceil(offset*30));shots[-1]['endFrame']=frames
for i in range(len(shots)-1):assert shots[i]['endFrame']==shots[i+1]['startFrame']
assert [s['text'] for s in shots]==script
# Caption pages are brief verbatim groups, never big paragraph blocks.
for shot in shots:
 words=shot['text'].split();pages=[];page=[]
 for word in words:
  if len(' '.join(page+[word]))>43 and page:pages.append(' '.join(page));page=[]
  page.append(word)
 if page:pages.append(' '.join(page))
 shot['captionPages']=pages
project={'schemaVersion':1,'id':'nancy-island','style':'canvas-2d','fps':30,'width':540,'height':960,'durationFrames':frames,'voice':None,'words':None,'shots':[{'id':s['id'],'startFrame':s['startFrame'],'endFrame':s['endFrame']}for s in shots]}
(P/'project.json').write_text(json.dumps(project,indent=2)+'\n');(P/'timeline.json').write_text(json.dumps(shots,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'passed':True,'seconds':offset,'frames':frames,'paragraphs':len(shots),'voice':'voice-10','measuredWordAligned':False},indent=2))
