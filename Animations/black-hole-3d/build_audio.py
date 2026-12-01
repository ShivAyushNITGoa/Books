#!/usr/bin/env python3
"""Join available narration clips in order without changing their pace.
Usage: python build_audio.py /absolute/path/to/ffmpeg
Writes the mix and a sample-accurate clip timeline. Re-run after each batch.
"""
import json, pathlib, subprocess, sys, tempfile, wave
root=pathlib.Path(__file__).resolve().parent
ffmpeg=sys.argv[1]; files=sorted((root/'voice-source').glob('[0-9][0-9].mp3'))
if not files: raise SystemExit('No narration clips')
(root/'exports').mkdir(exist_ok=True)
with tempfile.TemporaryDirectory() as tmp:
 data=[];timeline=[];n=0;rate=48000
 for f in files:
  wav=pathlib.Path(tmp)/(f.stem+'.wav')
  subprocess.run([ffmpeg,'-v','error','-y','-i',str(f),'-ac','1','-ar',str(rate),'-c:a','pcm_s16le',str(wav)],check=True)
  with wave.open(str(wav),'rb') as w:frames=w.getnframes();data.append(w.readframes(frames))
  timeline.append({'clip':f.stem,'start':round(n/rate,6),'end':round((n+frames)/rate,6),'duration':round(frames/rate,6)})
  n+=frames
 out=pathlib.Path(tmp)/'narration.wav'
 with wave.open(str(out),'wb') as w:w.setparams((1,2,rate,0,'NONE','not compressed'));w.writeframes(b''.join(data))
 subprocess.run([ffmpeg,'-v','error','-y','-i',str(out),'-c:a','libmp3lame','-b:a','192k',str(root/'exports/narration-batch-01.mp3')],check=True)
(root/'timeline.json').write_text(json.dumps({'sampleRate':rate,'duration':round(n/rate,6),'clips':timeline,'status':'batch 1; remaining script not yet voiced'},indent=2)+'\n')
print(json.dumps({'clips':len(files),'duration':round(n/rate,3)},indent=2))
