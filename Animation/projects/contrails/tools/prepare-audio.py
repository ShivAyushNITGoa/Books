"""Selected voice19, native speed. Assemble phrase timing from measured pauses.
Run with Animation/.venv/bin/python; imageio-ffmpeg supplies FFmpeg if needed.
No TTS regeneration, time stretching, or transcription claims.
"""
import array, hashlib, json, math, pathlib, random, subprocess, wave
import imageio_ffmpeg
P=pathlib.Path(__file__).resolve().parents[1]
FF=imageio_ffmpeg.get_ffmpeg_exe(); rate=48000
parts=[
('01-hook.wav',[
(0,1.99,'Have you ever looked up at the sky and wondered…'),
(2.307,5.481,'Why is that airplane drawing a giant white line behind it?'),
(5.867,6.846,'Is it leaking smoke?'),(7.215,8.313,'Is its engine broken?'),
(8.671,11.178,'Or is the pilot just bored and doodling in the sky?'),
(11.541,11.929,'Well…'),(12.372,13.514,"here’s the crazy part."),
(13.824,15.417,"That white line isn’t smoke."),(15.781,17.034,"It’s actually a CLOUD!"),
(17.432,17.861,'Yes!'),(18.196,21.482,'An airplane can literally create a cloud just by flying!'),
(21.866,22.398,'But how?'),(22.785,24.439,"Here’s where things get interesting.")]),
('02-crystals.wav',[
(0,1.243,'High above the ground,'),(1.521,3.580,'the air is unbelievably cold.'),
(3.971,7.047,'Sometimes colder than minus 40 degrees Celsius!'),
(7.606,8.010,'Now,'),(8.247,9.953,'when a jet engine burns fuel,'),
(10.303,12.896,'it releases hot exhaust containing water vapour.'),
(13.151,17.650,'And when that warm, moist exhaust mixes with the freezing air outside,'),
(17.957,20.861,'the water vapour quickly forms tiny ice crystals.'),
(21.226,23.627,'Millions of these tiny crystals come together…'),
(24.030,25.064,'And BOOM!'),(25.405,27.851,'A long white trail appears behind the airplane.'),
(28.256,30.058,'Scientists call these contrails,'),(30.452,32.369,'short for condensation trails.')]),
('03-moisture.wav',[
(.182,.677,'But wait…'),(1.222,4.265,'Have you noticed that some trails disappear almost immediately,'),
(4.637,6.716,'while others stay in the sky for hours?'),(7.051,7.947,"Here’s the secret."),
(8.338,11.540,'It all depends on how much moisture is in the surrounding air.'),
(11.847,12.941,'If the air is dry,'),(13.277,14.949,'the ice crystals disappear quickly.'),
(15.229,16.918,'But if the air is humid enough,'),(17.309,19.285,'those ice crystals can stick around,'),
(19.639,20.058,'grow,'),(20.435,22.879,'and spread out into enormous thin clouds.')]),
('04-cloud-artist.wav',[
(.185,4.032,'So the next time you see an airplane drawing a white line across the sky…'),
(4.882,5.434,'Remember,'),(5.614,7.723,"that plane isn’t leaving a trail of smoke."),
(8.084,9.928,"It’s basically making its own cloud!"),
(10.284,11.568,'And somewhere up there,'),(11.886,14.447,'the pilot is accidentally becoming a cloud artist!')])]
voice=array.array('f');phrases=[];takes=[];offset=0
for k,(filename,clauses) in enumerate(parts):
 source=P/'assets'/'voice'/filename
 raw=subprocess.check_output([FF,'-v','error','-i',str(source),'-ar',str(rate),'-ac','1','-f','f32le','-'])
 samples=array.array('f');samples.frombytes(raw)
 takes.append({'file':'assets/voice/'+filename,'start':offset,'duration':len(samples)/rate,'sha256':hashlib.sha256(source.read_bytes()).hexdigest()})
 for a,b,text in clauses:phrases.append({'start':round(offset+a,4),'end':round(offset+b,4),'text':text})
 voice.extend(samples);offset+=len(samples)/rate
 if k<3:voice.extend([0.0]*int(.3*rate));offset+=.3
voice.extend([0.0]*int(.7*rate))
duration=len(voice)/rate
# Restrained original foley: no music; short airy lift and crystalline chimes.
events=[(15.76,'reveal',.075),(offset if False else takes[1]['start']+24.03,'ice',.075),(takes[3]['start']+8.08,'reveal',.06)]
random.seed(73)
for when,kind,gain in events:
 length=1.1 if kind=='reveal' else .7
 for j in range(int(length*rate)):
  t=j/rate;i=int(when*rate)+j
  if i>=len(voice):break
  env=math.exp(-t*5)*(1-math.exp(-t*55))
  chime=sum(math.sin(2*math.pi*f*t)*math.exp(-t*(2+n)) for n,f in enumerate([660,990,1320]))/3
  air=(random.random()*2-1)*math.exp(-((t-.10)/.10)**2)
  voice[i]+=gain*(chime*env+air*.3)
# Gentle level normalization / bounded soft safety; selected voice unchanged in pitch/rate.
peak=max(abs(x) for x in voice);gain=min(1.9,.82/max(peak,1e-6));pcm=array.array('h',(round(max(-.98,min(.98,x*gain))*32767) for x in voice))
assets=P/'assets';assets.mkdir(exist_ok=True)
with wave.open(str(assets/'narration-mix.wav'),'wb') as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(rate);f.writeframes(pcm.tobytes())
subprocess.run([FF,'-y','-v','error','-i',str(assets/'narration-mix.wav'),'-af','loudnorm=I=-16:TP=-1.5:LRA=9','-ar','48000','-c:a','flac',str(assets/'narration-master.flac')],check=True)
subprocess.run([FF,'-y','-v','error','-i',str(assets/'narration-master.flac'),'-c:a','libmp3lame','-b:a','160k',str(assets/'narration.mp3')],check=True)
# Phrase-bounded captions, short lines. Word subdivisions are approximate within
# measured phrase/silence boundaries and are explicitly reviewable.
captions=[]
for phrase in phrases:
 words=phrase['text'].split();groups=[words[i:i+5]for i in range(0,len(words),5)];weights=[sum(len(w)+1 for w in g)for g in groups];total=sum(weights);cursor=phrase['start']
 for group,weight in zip(groups,weights):
  end=cursor+(phrase['end']-phrase['start'])*weight/total
  captions.append({'start':round(cursor,4),'end':round(end,4),'text':' '.join(group)});cursor=end
manifest={'title':'The Cloud Artist','voiceId':'voice-19','speed':1,'pitchPreserved':True,'width':1440,'height':2560,'fps':24,'duration':round(duration,6),'audio':'assets/narration.mp3','losslessMix':'assets/narration-master.flac','losslessMasterSha256':hashlib.sha256((assets/'narration-master.flac').read_bytes()).hexdigest(),'takes':takes,'phrases':phrases,'captions':captions,'foley':[{'time':a,'kind':b,'gain':c}for a,b,c in events],'timingMethod':'Measured clause pauses; proportional short-caption subdivision. Not forced word alignment. Review required.'}
(P/'narration.json').write_text(json.dumps(manifest,indent=2)+'\n')
def stamp(t):
 ms=round(t*1000);return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
(P/'captions.srt').write_text('\n\n'.join(f'{i+1}\n{stamp(c["start"])} --> {stamp(c["end"])}\n{c["text"]}'for i,c in enumerate(captions))+'\n')
print(json.dumps({'duration':duration,'takes':takes,'captions':len(captions)},indent=2))
