"""Keep native selected voice; measured take durations, silence-aware cue estimates."""
from pathlib import Path
import array, hashlib, json, math, re, subprocess
import imageio_ffmpeg
P=Path(__file__).resolve().parents[1]; FF=imageio_ffmpeg.get_ffmpeg_exe();SR=48000
parts=[('01-revolution.wav',[
('modern','What if you could buy a tiny piece of a company…'),
('ownership','And become a part-owner without ever working there?'),
('modern','Sounds normal today, right?'),
('harbor','But back in the 1600s, this idea was revolutionary!'),
('routes','And one company helped change the way the entire world does business.'),
('harbor','Meet the Dutch East India Company, also known as the VOC.'),
('spice','Back in 1602, the Netherlands wanted to dominate the incredibly profitable spice trade.'),
('yard','But sending ships across the world was ridiculously expensive!'),
('yard','Ships needed crews, supplies, weapons and months of travel.'),
('storm',"And there was another problem…"),
('harbor','Some ships returned with fortunes.'),
('storm','Others never returned at all!')]),
('02-ownership.wav',[
('ledger','So instead of letting a few wealthy merchants fund everything separately, the Dutch came up with a clever idea.'),
('ownership','What if thousands of people could invest money into one giant company?'),
('ownership',"That's exactly what happened!"),
('ledger','The VOC raised money from investors and gave them shares in return.'),
('archive',"And here's where things get interesting…"),
('harbor',"You didn't need to own an entire ship to participate."),
('ownership','You could buy a small share of the company and potentially benefit from its future profits!'),
('market','And if you wanted to sell your share, you could do that too.')]),
('03-market-power.wav',[
('market','This helped create an active market for company shares in Amsterdam.'),
('ledger',"Suddenly, investing wasn't just about wealthy merchants funding their own ships."),
('market','People could buy and sell ownership in a massive business!'),
('routes','The company grew into an enormous commercial empire, trading spices and other goods across the world.'),
('fort','But there was a darker side.'),
('fort','The VOC also used military force, controlled territories and exploited people to protect its commercial interests.'),
('archive',"So this wasn't simply a story of clever business innovation."),
('fort','It was also a story of how trade, money and power became connected.')]),
('04-legacy.wav',[
('archive',"And here's the fascinating part…"),
('modern','More than 400 years later, when you buy shares in a company through a stock market…'),
('archive',"You're participating in a financial system that early companies like the VOC helped shape."),
('modern','The next time you buy a stock, remember…'),
('harbor','the idea of owning a tiny piece of a giant company has a history stretching back centuries!')])]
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
n=dict(title="The World's First Major Publicly Traded Company",voiceId='voice-21',priorRequestedVoice='voice-19',voiceNote='User requested another audition and selected voice-21. Not an exact reuse of voice-19.',speed=1,width=1440,height=2560,fps=24,duration=duration,audio='assets/narration.mp3',losslessMix='assets/narration-master.flac',losslessMasterSha256=hashlib.sha256((P/'assets/narration-master.flac').read_bytes()).hexdigest(),takes=takes,phrases=phrases,captions=captions,timingMethod='Measured take lengths and nearby silence-boundary sentence estimates; proportional word groups. Not forced word alignment.')
(P/'narration.json').write_text(json.dumps(n,indent=2)+'\n');(P/'script.txt').write_text('\n\n'.join(p['text'] for p in phrases)+'\n')
def stamp(t):
 ms=round(t*1000);return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
(P/'captions.srt').write_text('\n\n'.join(f'{i+1}\n{stamp(c["start"])} --> {stamp(c["end"])}\n{c["text"]}' for i,c in enumerate(captions))+'\n')
print(json.dumps(dict(duration=duration,phrases=len(phrases),captions=len(captions),takes=takes),indent=2))

# Revision02: never leave regenerated audio with the old proportional timing.
import sys
subprocess.run([sys.executable,str(P/"tools/align-narration.py")],check=True)
subprocess.run([sys.executable,str(P/"tools/storyboard.py")],check=True)
