#!/usr/bin/env python3
"""Verify narration presence, timing, stereo and bounded mix; not a listening test."""
import hashlib,json,pathlib,subprocess,sys,tempfile,wave
import numpy as np
root=pathlib.Path(__file__).resolve().parent;ffmpeg=sys.argv[1]
timeline=json.loads((root/'timeline.json').read_text());report=json.loads((root/'sound-report.json').read_text());voice=root/'exports/narration-full.mp3';mix=root/'exports/black-hole-voice-score.mp3'
assert hashlib.sha256(voice.read_bytes()).hexdigest()==report['voiceSha256']
with tempfile.TemporaryDirectory() as tmp:
 results=[]
 for source,channels in [(voice,1),(mix,2)]:
  target=pathlib.Path(tmp)/f'{channels}.wav';subprocess.run([ffmpeg,'-v','error','-y','-i',str(source),'-ar','48000','-ac',str(channels),'-c:a','pcm_s16le',str(target)],check=True)
  with wave.open(str(target),'rb') as w:
   assert w.getnchannels()==channels and w.getframerate()==48000
   arr=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').astype(np.float32).reshape(-1,channels)/32768
   assert abs(len(arr)/48000-timeline['duration'])<.05
   results.append(arr)
 v=results[0][:,0];stereo=results[1];n=min(len(v),len(stereo));v=v[:n];stereo=stereo[:n];m=stereo.mean(axis=1)
 corr=float(np.corrcoef(v,m)[0,1]);peak=float(np.max(np.abs(stereo)));difference=float(np.sqrt(np.mean((stereo[:,0]-stereo[:,1])**2)))
 assert corr>.98,(corr,'narration changed or drifted');assert peak<.99,(peak,'mix clipping');assert difference>.0001,(difference,'stereo side signal missing')
 print(json.dumps({'seconds':n/48000,'narrationCorrelation':corr,'peak':peak,'stereoDifferenceRms':difference,'humanListening':'not performed'},indent=2))
