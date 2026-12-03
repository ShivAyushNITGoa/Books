"""Rebuild same selected voice19 at native rate; measured silence boundaries, not ASR."""
from pathlib import Path
import array, hashlib, json, math, random, subprocess, wave
import imageio_ffmpeg
from recaption import short_captions
P=Path(__file__).resolve().parents[1]; FF=imageio_ffmpeg.get_ffmpeg_exe(); SR=48000
parts=[('01-runway.wav',[
(0,2.715,"A fighter jet needs a long runway to take off…"),
(3.375,7.452,"But an aircraft carrier has a runway that's barely a few hundred metres long!"),
(7.886,9.204,"So how does a massive,"),(9.493,11.083,"super-fast fighter jet take off"),(11.299,13.429,"from a ship in the middle of the ocean?"),
(13.818,16.404,"Does the pilot just press the accelerator and pray?"),
(16.999,18.666,"Well… not quite!"),(19.192,22.060,"The secret is a powerful machine called a CATAPULT!")]),
('02-catapult.wav',[
(0,1.861,"On many modern aircraft carriers,"),(2.107,5.001,"the jet doesn't need to build up all its speed by itself."),
(5.446,6.008,"Instead,"),(6.304,9.659,"it's attached to a special launching system built into the flight deck."),
(10.074,11.601,"The pilot starts the engines,"),(11.929,13.901,"the catapult locks onto the aircraft…"),
(14.364,14.933,"And then…"),(15.262,15.900,"WHOOSH!"),
(16.268,21.027,"The catapult launches the fighter jet forward at incredible speed in just a few seconds!"),
(21.401,24.1,"It's almost like a giant slingshot for aircraft!")]),
('03-ramp.wav',[
(0,.603,"But wait…"),(1.102,3.107,"What about carriers that don't have catapults?"),
(3.492,6.189,"Some use a clever design called a ski-jump ramp."),
(6.599,7.992,"Instead of a flat runway,"),(8.277,10.034,"the front of the ship curves upwards."),
(10.352,12.421,"As the fighter jet speeds towards the edge,"),(12.773,14.403,"this ramp helps direct it upward,"),(14.778,16.92,"giving it the extra lift it needs to get airborne.")]),
('04-wind.wav',[
(0,1.324,"And there's one more trick…"),(1.751,4.616,"Aircraft carriers often turn into the wind while launching."),
(5.092,7.756,"This creates more airflow over the jet's wings,"),(7.993,9.181,"helping it generate lift."),
(9.606,10.101,"So,"),(10.359,11.896,"between powerful engines,"),(12.208,14.292,"catapults or ski-jump ramps,"),(14.706,16.281,"and a little help from the wind…"),
(16.825,20.861,"These floating airports can launch fighter jets right from the middle of the ocean!"),
(21.290,25.243,"Who needs a giant runway when you've got an entire warship doing the job?")])]
voice=array.array('f');phrases=[];takes=[];offset=0
for k,(file,clauses) in enumerate(parts):
 source=P/'assets/voice'/file; raw=subprocess.check_output([FF,'-v','error','-i',str(source),'-ac','1','-ar',str(SR),'-f','f32le','-']);data=array.array('f');data.frombytes(raw)
 takes.append(dict(file='assets/voice/'+file,start=offset,duration=len(data)/SR,sha256=hashlib.sha256(source.read_bytes()).hexdigest()))
 for a,b,text in clauses:phrases.append(dict(start=round(offset+a,4),end=round(offset+b,4),text=text))
 voice.extend(data);offset+=len(data)/SR
 if k<3:voice.extend([0.0]*int(.32*SR));offset+=.32
voice.extend([0.0]*int(.65*SR));duration=len(voice)/SR
# Original low-level jet spool and launch whoosh. No music or downloaded effects.
random.seed(12);events=[(takes[1]['start']+10.07,2.7,.035,'spool'),(takes[1]['start']+15.26,1.45,.065,'launch'),(takes[2]['start']+12.77,1.15,.045,'ramp')]
for at,length,gain,kind in events:
 last=0
 for j in range(int(length*SR)):
  t=j/SR;i=int(at*SR)+j
  if i>=len(voice):break
  last=.88*last+.12*(random.random()*2-1)
  env=math.sin(math.pi*t/length)**2
  signal=(last*2+.16*math.sin(2*math.pi*(95*t+30*t*t))) if kind=='spool' else last*3
  voice[i]+=gain*env*signal
pcm=array.array('h',(round(max(-.98,min(.98,x))*32767) for x in voice));assets=P/'assets'
with wave.open(str(assets/'narration-mix.wav'),'wb')as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes(pcm.tobytes())
subprocess.run([FF,'-y','-v','error','-i',str(assets/'narration-mix.wav'),'-af','loudnorm=I=-16:TP=-1.5:LRA=9','-ar','48000','-c:a','flac',str(assets/'narration-master.flac')],check=True)
subprocess.run([FF,'-y','-v','error','-i',str(assets/'narration-master.flac'),'-c:a','libmp3lame','-b:a','160k',str(assets/'narration.mp3')],check=True)
(assets/'narration-mix.wav').unlink()
captions=[]
for p in phrases:
 words=p['text'].split();groups=[words[i:i+5] for i in range(0,len(words),5)];weights=[sum(len(w)+1 for w in g) for g in groups];start=p['start']
 for group,weight in zip(groups,weights):
  end=start+(p['end']-p['start'])*weight/sum(weights);captions.append(dict(start=round(start,4),end=round(end,4),text=' '.join(group)));start=end
captions=short_captions(phrases)
n=dict(title='Runway at Sea',voiceId='voice-19',speed=1,width=1440,height=2560,fps=24,duration=round(duration,6),audio='assets/narration.mp3',losslessMix='assets/narration-master.flac',losslessMasterSha256=hashlib.sha256((assets/'narration-master.flac').read_bytes()).hexdigest(),takes=takes,phrases=phrases,captions=captions,foley=events,timingMethod='Measured waveform silence boundaries; proportional short caption subdivisions, not forced word alignment.')
(P/'narration.json').write_text(json.dumps(n,indent=2)+'\n')
def stamp(t):
 ms=round(t*1000);return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
(P/'captions.srt').write_text('\n\n'.join(f'{i+1}\n{stamp(c["start"])} --> {stamp(c["end"])}\n{c["text"]}' for i,c in enumerate(captions))+'\n')
(P/'script.txt').write_text('\n\n'.join(' '.join(p[2] for p in clauses) for _,clauses in parts)+'\n')
print(json.dumps(dict(duration=duration,takes=takes,phrases=len(phrases),captions=len(captions)),indent=2))
