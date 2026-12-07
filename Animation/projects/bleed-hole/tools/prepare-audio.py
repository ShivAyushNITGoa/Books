"""R03: original film, VO re-recorded with voice-24; measured take durations, silence-aware cue estimates."""
from pathlib import Path
import array, hashlib, json, math, re, subprocess
import imageio_ffmpeg
P=Path(__file__).resolve().parents[1]; FF=imageio_ffmpeg.get_ffmpeg_exe();SR=48000
parts=[('01-mystery.wav',[
('closeup',"Ever noticed that tiny hole at the bottom of an airplane window?"),
('closeup',"It looks like a manufacturing mistake\u2026"),
('closeup',"but it's actually one of the smartest little features on the entire aircraft!"),
('cutaway',"And no, it's not there to let fresh air inside."),
('cutaway',"Here's what's really happening.")]),
('02-layers.wav',[
('cutaway',"An airplane window isn't just one piece of glass."),
('cutaway',"It's actually made of multiple layers."),
('cutaway',"The outer pane is designed to handle the huge pressure difference between the inside of the cabin and the thin air outside."),
('hole',"But here's where that tiny hole comes in!")]),
('03-bleed.wav',[
('hole',"It's called a bleed hole, and it helps regulate pressure between the window layers."),
('sky',"As the plane climbs higher, cabin pressure is maintained at a comfortable level,"),
('sky',"while the air outside becomes much thinner."),
('hole',"The tiny hole allows pressure to equalize between the inner layers,"),
('cutaway',"so most of the pressure difference is handled by the outer pane.")]),
('04-moisture.wav',[
('mist',"But that's not all!"),
('mist',"The hole also helps prevent moisture from getting trapped between the panes, reducing fogging."),
('hole',"So that little hole isn't a mistake, a crack, or a way to cool the cabin."),
('cutaway',"It's a tiny pressure-management system hiding in plain sight!")]),
('05-payoff.wav',[
('closeup',"Next time you look out of an airplane window,"),
('closeup',"you'll know that even the smallest details can have a very important job.")])]
def weight(s):return sum(max(1,len(re.sub(r'[^a-zA-Z0-9]','',w)))**.65 for w in s.split())
voice=array.array('f');phrases=[];takes=[];offset=0
for file,clauses in parts:
 source=P/'assets/voice'/file
 raw=subprocess.check_output([FF,'-v','error','-i',str(source),'-ac','1','-ar',str(SR),'-f','f32le','-']);data=array.array('f');data.frombytes(raw);duration=len(data)/SR
 result=subprocess.run([FF,'-hide_banner','-i',str(source),'-af','silencedetect=noise=-36dB:d=0.18','-f','null','-'],capture_output=True,text=True)
 ends=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',result.stderr)];starts=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',result.stderr)]
 a=ends[0] if starts and starts[0]<.08 and ends else 0;b=starts[-1] if starts and starts[-1]>duration-.8 else duration-.08
 cursor=a;total=sum(weight(s) for _,s in clauses)
 # Snap clause boundaries to nearby measured pauses, preserving order. These
 # are estimated sentence cues, not a claim of ASR/forced word alignment.
 boundaries=[a];target=a
 for _,text in clauses[:-1]:
  target+=(b-a)*weight(text)/total
  candidates=[p for p in starts if p>boundaries[-1]+.5 and abs(p-target)<.65]
  boundaries.append(min(candidates,key=lambda p:abs(p-target)) if candidates else target)
 boundaries.append(b)
 for i,(scene,text) in enumerate(clauses):phrases.append(dict(start=round(offset+boundaries[i],4),end=round(offset+boundaries[i+1],4),scene=scene,text=text))
 takes.append(dict(file='assets/voice/'+file,start=offset,duration=duration,sha256=hashlib.sha256(source.read_bytes()).hexdigest()))
 voice.extend(data);offset+=duration
 if file!=parts[-1][0]:voice.extend([0.0]*int(.22*SR));offset+=.22
voice.extend([0.0]*int(.5*SR));duration=len(voice)/SR
pcm=array.array('h',(round(max(-.99,min(.99,x))*32767) for x in voice));tmp=P/'assets/mix.pcm';tmp.write_bytes(pcm.tobytes())
subprocess.run([FF,'-y','-v','error','-f','s16le','-ar',str(SR),'-ac','1','-i',str(tmp),'-af','loudnorm=I=-16:TP=-1.5:LRA=9','-ar','48000','-c:a','flac',str(P/'assets/narration-master.flac')],check=True);tmp.unlink()
subprocess.run([FF,'-y','-v','error','-i',str(P/'assets/narration-master.flac'),'-c:a','libmp3lame','-b:a','160k',str(P/'assets/narration.mp3')],check=True)
captions=[]
for p in phrases:
 words=p['text'].split();groups=[]
 while words:
  count=3 if len(words)%3!=1 else 2;groups.append(words[:count]);words=words[count:]
 total=sum(weight(' '.join(g)) for g in groups);cursor=p['start']
 for g in groups:
  end=cursor+(p['end']-p['start'])*weight(' '.join(g))/total;captions.append(dict(start=round(cursor,4),end=round(end,4),text=' '.join(g)));cursor=end
n=dict(title='Blood Falls: The Glacier That Bleeds',voiceId='voice-24',voiceNote='Freshly generated voice (voice-24), same script and method. Native speed.',speed=1,width=1440,height=2560,fps=24,duration=duration,audio='assets/narration.mp3',losslessMix='assets/narration-master.flac',losslessMasterSha256=hashlib.sha256((P/'assets/narration-master.flac').read_bytes()).hexdigest(),takes=takes,phrases=phrases,captions=captions,timingMethod='Measured take lengths and nearby silence-boundary sentence estimates; proportional word groups. Not forced word alignment.')
(P/'narration.json').write_text(json.dumps(n,indent=2)+'\n');(P/'script.txt').write_text('\n\n'.join(p['text'] for p in phrases)+'\n')
def stamp(t):
 ms=round(t*1000);return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
(P/'captions.srt').write_text('\n\n'.join(f'{i+1}\n{stamp(c["start"])} --> {stamp(c["end"])}\n{c["text"]}' for i,c in enumerate(captions))+'\n')
print(json.dumps(dict(duration=duration,phrases=len(phrases),captions=len(captions),takes=takes),indent=2))

# Never leave regenerated audio with the old proportional timing.
import sys
subprocess.run([sys.executable,str(P/"tools/align-narration.py")],check=True)
subprocess.run([sys.executable,str(P/"tools/storyboard.py")],check=True)
