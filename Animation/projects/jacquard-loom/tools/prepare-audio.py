"""Punch Cards & the Jacquard loom: VO by voice-24 (same voice as bleed-hole), six takes; measured take durations, silence-aware phrase estimates (then aligned)."""
from pathlib import Path
import array, hashlib, json, math, re, subprocess
import imageio_ffmpeg
P=Path(__file__).resolve().parents[1]; FF=imageio_ffmpeg.get_ffmpeg_exe();SR=48000
parts=[('01-hook.wav',[
('fabric',"What if I told you that one of the ideas behind computer programming came from\u2026"),
('loom',"a machine that made clothes?"),
('loom',"Sounds strange, right?"),
('inventor',"But back in the 1800s, a French inventor created a weaving machine that could follow instructions all by itself!"),
('loom',"It was called the Jacquard loom.")]),
('02-cards.wav',[
('head',"And here's where things get crazy."),
('threads',"Instead of having someone manually control every single thread,"),
('head',"this machine used something unusual\u2026"),
('cards',"Punch cards!"),
('cards',"These were simple cards with tiny holes punched into them."),
('cards',"Each card contained instructions for one row of the fabric's pattern.")]),
('03-pins.wav',[
('reader',"When a card passed through the machine, tiny pins detected the holes."),
('reader',"Where there was a hole, a pin could pass through, allowing a thread to be lifted."),
('reader',"Where there was no hole, the thread stayed down."),
('reader',"And just like that, the machine knew exactly which threads to raise and which to leave alone!")]),
('04-patterns.wav',[
('weave',"By feeding it a different set of cards, weavers could create completely different patterns without rebuilding the machine."),
('inventor',"Pretty clever, right?")]),
('05-engine.wav',[
('journey',"But this invention inspired something much bigger."),
('babbage',"Years later, mathematician Charles Babbage saw how punched cards could control a machine."),
('engine',"He borrowed this idea for his proposed Analytical Engine \u2014 an early design for a programmable mechanical computer."),
('ada',"And mathematician Ada Lovelace even described the connection beautifully:"),
('notes',"The Analytical Engine could weave algebraical patterns, just as the Jacquard loom weaves flowers and leaves.")]),
('06-payoff.wav',[
('engine',"Now here's the mind-blowing part\u2026"),
('engine',"The machine that helped inspire an important idea in computer programming wasn't originally designed to calculate numbers."),
('portrait',"It was designed to weave fabric!"),
('digital',"From threads and punched cards\u2026 to the technology behind modern computing."),
('digital',"Sometimes, the biggest inventions come from the most unexpected places!"),
('digital',"Follow AnimationJsx for more incredible stories behind everyday technology.")])]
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
n=dict(title='Punch Cards: How a Weaving Loom Inspired Computer Programming',voiceId='voice-24',voiceNote='Same voice as the bleed-hole film (voice-24), user script verbatim. TTS input spells the channel as "Animation J S X" so it is pronounced; captions show "AnimationJsx". Native speed.',speed=1,width=1440,height=2560,fps=24,duration=duration,audio='assets/narration.mp3',losslessMix='assets/narration-master.flac',losslessMasterSha256=hashlib.sha256((P/'assets/narration-master.flac').read_bytes()).hexdigest(),takes=takes,phrases=phrases,captions=captions,timingMethod='Measured take lengths and nearby silence-boundary sentence estimates; proportional word groups. Not forced word alignment.')
(P/'narration.json').write_text(json.dumps(n,indent=2)+'\n');(P/'script.txt').write_text('\n\n'.join(p['text'] for p in phrases)+'\n')
def stamp(t):
 ms=round(t*1000);return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
(P/'captions.srt').write_text('\n\n'.join(f'{i+1}\n{stamp(c["start"])} --> {stamp(c["end"])}\n{c["text"]}' for i,c in enumerate(captions))+'\n')
print(json.dumps(dict(duration=duration,phrases=len(phrases),captions=len(captions),takes=takes),indent=2))

# Never leave regenerated audio with the old proportional timing.
import sys
subprocess.run([sys.executable,str(P/"tools/align-narration.py")],check=True)
subprocess.run([sys.executable,str(P/"tools/storyboard.py")],check=True)
