#!/usr/bin/env python3
"""Assemble authorized generated speech, then retime ONCE from that unchanged assembly.
No ASR/model install, uploads, word-time estimates or approval records.
"""
import hashlib,json,pathlib,subprocess,wave
import imageio_ffmpeg
ROOT=pathlib.Path(__file__).resolve().parents[2]
DELIVERY=ROOT/'deliveries/tunguska-1908'
FFMPEG=imageio_ffmpeg.get_ffmpeg_exe()
parts=[DELIVERY/f'voice-original-{i:02d}.wav' for i in range(1,5)]
assembled=DELIVERY/'tunguska-voice-original-assembled.wav'
output=DELIVERY/'tunguska-voice-1.15x.wav'
mp3=DELIVERY/'tunguska-voice-1.15x.mp3'
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
meta=[];data=[];cursor=0;rate=24000;gap_samples=round(.28*rate)
for i,p in enumerate(parts):
 with wave.open(str(p),'rb') as w:
  assert (w.getnchannels(),w.getsampwidth(),w.getframerate(),w.getcomptype())==(1,2,rate,'NONE')
  raw=w.readframes(w.getnframes());samples=w.getnframes()
 if i:data.append(b'\0\0'*gap_samples);cursor+=gap_samples
 meta.append({'path':p.name,'sha256':sha(p),'sourceSamples':samples,'sourceDuration':samples/rate,'assemblyStartSample':cursor,'assemblyStartSeconds':cursor/rate})
 data.append(raw);cursor+=samples
if not assembled.exists():
 with wave.open(str(assembled),'wb') as w:
  w.setnchannels(1);w.setsampwidth(2);w.setframerate(rate);w.writeframes(b''.join(data))
else:
 with wave.open(str(assembled),'rb') as w:assert w.readframes(w.getnframes())==b''.join(data),'Original assembly changed; never chain retimes.'
# Pitch-preserving atempo, applied once to the original-tempo assembly. No loudness limiter/time stretching chains.
subprocess.run([FFMPEG,'-v','error','-n','-i',str(assembled),'-af','atempo=1.15','-ar','48000','-ac','2','-c:a','pcm_s16le',str(output)],check=True)
subprocess.run([FFMPEG,'-v','error','-n','-i',str(output),'-c:a','libmp3lame','-b:a','192k',str(mp3)],check=True)
with wave.open(str(output),'rb') as w:duration=w.getnframes()/w.getframerate();out_samples=w.getnframes()
# Full decode validates actual bytes; metrics do not claim listening/intelligibility review.
for p in [*parts,assembled,output,mp3]:subprocess.run([FFMPEG,'-v','error','-i',str(p),'-f','null','-'],check=True)
metrics=subprocess.run([FFMPEG,'-hide_banner','-nostats','-i',str(output),'-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'],check=True,capture_output=True,text=True).stderr
import re
m=re.search(r'\{[^{}]*"input_i"[^{}]*\}',metrics);assert m
loud=json.loads(m.group());assert float(loud['input_tp'])<0
report={'schemaVersion':1,'kind':'tunguska-voice-preparation','voiceId':'voice-03','selection':'User selected masculine voice in audition 03','syntheticSpeech':True,'scriptStageDirectionsSpoken':False,'titleSpoken':False,'parts':meta,'joinSilenceSeconds':.28,'originalAssembly':{'path':assembled.name,'sha256':sha(assembled),'samples':cursor,'rate':rate,'durationSeconds':cursor/rate},'retime':{'input':assembled.name,'output':output.name,'sha256':sha(output),'filter':'atempo=1.15','pitchPreserving':True,'appliedFromOriginalOnce':True,'samples':out_samples,'rate':48000,'channels':2,'durationSeconds':duration,'idealDurationSeconds':cursor/rate/1.15,'sampleAlgorithmDifferenceSeconds':duration-cursor/rate/1.15},'mp3':{'path':mp3.name,'sha256':sha(mp3)},'actualInputLoudness':loud,'allFilesFullDecodePassed':True,'humanListeningAccepted':False,'measuredWordsAvailable':False,'alignmentDownloadPermission':False,'videoDeliveryApproved':False,'limits':'Generated speech is real; no word timings, ASR/aligner installation or human approvals were invented. Numerical audio QA is not listening or caption alignment.'}
(DELIVERY/'voice-preparation.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))
