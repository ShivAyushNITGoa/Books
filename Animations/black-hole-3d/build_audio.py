#!/usr/bin/env python3
"""Join available narration clips in order without changing their pace.
Usage: python build_audio.py /absolute/path/to/ffmpeg
Writes the mix and a sample-accurate clip timeline. Re-run after each batch.
"""
import hashlib, json, pathlib, subprocess, sys, tempfile, wave
root=pathlib.Path(__file__).resolve().parent
ffmpeg=sys.argv[1]; files=sorted((root/'voice-source').glob('[0-9][0-9].mp3'))
if not files: raise SystemExit('No narration clips')
if [f.stem for f in files]!=[f'{i:02}' for i in range(1,len(files)+1)]:raise SystemExit('Narration clips must be contiguous starting with 01')
(root/'exports').mkdir(exist_ok=True)
with tempfile.TemporaryDirectory() as tmp:
 data=[];timeline=[];n=0;rate=48000
 for f in files:
  wav=pathlib.Path(tmp)/(f.stem+'.wav')
  subprocess.run([ffmpeg,'-v','error','-y','-i',str(f),'-ac','1','-ar',str(rate),'-c:a','pcm_s16le',str(wav)],check=True)
  with wave.open(str(wav),'rb') as w:frames=w.getnframes();data.append(w.readframes(frames))
  timeline.append({'clip':f.stem,'start':round(n/rate,6),'end':round((n+frames)/rate,6),'duration':round(frames/rate,6),'sha256':hashlib.sha256(f.read_bytes()).hexdigest()})
  n+=frames
 out=pathlib.Path(tmp)/'narration.wav'
 with wave.open(str(out),'wb') as w:w.setparams((1,2,rate,0,'NONE','not compressed'));w.writeframes(b''.join(data))
 subprocess.run([ffmpeg,'-v','error','-y','-i',str(out),'-c:a','libmp3lame','-b:a','192k',str(root/'exports/narration-full.mp3')],check=True)
(root/'timeline.json').write_text(json.dumps({'sampleRate':rate,'duration':round(n/rate,6),'clips':timeline,'status':'full script voiced; audio still needs human listening review' if len(files)==15 else 'partial narration'},indent=2)+'\n')
print(json.dumps({'clips':len(files),'duration':round(n/rate,3)},indent=2))
