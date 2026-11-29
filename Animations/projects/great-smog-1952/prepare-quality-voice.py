#!/usr/bin/env python3
"""A reversible processing alternative, not a certified perceptual repair.
Same original voice/script, one rubberband tempo=1.10 pass; no denoiser/ASR/model or new speech.
The existing atempo/MP3 rendition remains an explicit A/B reference.
"""
from pathlib import Path
import hashlib,json,re,subprocess,wave
import numpy as np
import imageio_ffmpeg
P=Path(__file__).resolve().parent;D=P.parents[1]/'deliveries/great-smog-1952';R=P/'review';ff=imageio_ffmpeg.get_ffmpeg_exe()
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
a=json.loads((P/'audio-settings.json').read_text());vo=json.loads((D/'voice-preparation.json').read_text());source=D/vo['originalAssembly']['path'];assert sha(source)==vo['originalAssembly']['sha256'];assert a['effectiveRateFactor']==1.1
old=D/'audio-settings-before-quality-r3.json'
if old.exists():assert json.loads(old.read_text())==a,'Refuse overwrite of a different baseline'
else:old.write_text(json.dumps(a,indent=2)+'\n')
wav=D/'smog-VO-1.10x-quality-r3-master.wav';mp3=D/'smog-VO-1.10x-quality-r3.mp3';flac=D/'smog-VO-1.10x-quality-r3.flac';raw=D/'smog-VO-1.10x-quality-r3-untrimmed.wav'
assert not any(p.exists() for p in [wav,mp3,flac]),'Refuse overwrite of a completed alternative'
filter='rubberband=tempo=1.10:pitch=1:transients=mixed:detector=soft:phase=laminar:window=standard:smoothing=on:formant=preserved:pitchq=quality:channels=together'
if not raw.exists():subprocess.run([ff,'-v','error','-n','-i',str(source),'-af',filter,'-ar','48000','-ac','2','-c:a','pcm_s16le',str(raw)],check=True)
with wave.open(str(raw),'rb') as w:
    assert (w.getframerate(),w.getnchannels(),w.getsampwidth())==(48000,2,2);n=w.getnframes();pcm=w.readframes(n)
x=np.frombuffer(pcm,dtype='<i2').reshape(-1,2);target=a['samples'];delta=n-target
assert abs(delta)<12000,'Unexpected duration change; do not silently warp the locked film'
assert np.max(np.abs(x[-1920:].astype(float)))/32768<.001,'Processed output must end in silence before duration matching'
removed=x[target:] if delta>0 else np.zeros((0,2),dtype=np.int16)
removedPeak=float(np.max(np.abs(removed.astype(float)))/32768) if len(removed) else 0
assert removedPeak<.001,'Tail contains non-silence; do not cut spoken material'
if delta>=0:x=x[:target]
else:x=np.pad(x,((0,-delta),(0,0)))
assert np.max(np.abs(x.astype(float)))<32767,'No silent clipping/limiting permitted'
with wave.open(str(wav),'wb') as w:w.setframerate(48000);w.setnchannels(2);w.setsampwidth(2);w.writeframes(x.astype('<i2').tobytes())
subprocess.run([ff,'-v','error','-n','-i',str(wav),'-c:a','flac','-compression_level','8',str(flac)],check=True)
subprocess.run([ff,'-v','error','-n','-i',str(wav),'-c:a','libmp3lame','-b:a','320k',str(mp3)],check=True)
for p in [wav,flac,mp3]:subprocess.run([ff,'-v','error','-xerror','-i',str(p),'-f','null','-'],check=True)
decoded=subprocess.run([ff,'-v','error','-i',str(flac),'-f','s16le','-acodec','pcm_s16le','-'],capture_output=True,check=True).stdout
assert decoded==x.astype('<i2').tobytes(),'FLAC must round-trip exactly to master PCM'
metrics=subprocess.run([ff,'-hide_banner','-nostats','-i',str(wav),'-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True,check=True).stderr
loud=json.loads(re.search(r'\{[^{}]*"input_i"[^{}]*\}',metrics).group());assert float(loud['input_tp'])<-.5
# Cross-correlate broad amplitude envelopes, diagnostic only; never call this word alignment.
with wave.open(str(D/a['wav']),'rb') as w:prior=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').astype(float).reshape(-1,2).mean(axis=1)/32768
now=x.astype(float).mean(axis=1)/32768
hop=480;env=lambda y:np.sqrt(np.mean(y[:len(y)//hop*hop].reshape(-1,hop)**2,axis=1))
e0,e1=env(prior),env(now);windows=[]
for start in range(0,len(e0),1000):
    end=min(len(e0),start+1000)
    if end-start<100:continue
    scores=[]
    for lag in range(-20,21):
        lo=max(start,start-lag,0);hi=min(end,len(e1)-lag)
        aa=e0[lo:hi];bb=e1[lo+lag:hi+lag]
        scores.append((float(np.corrcoef(aa,bb)[0,1]),lag))
    corr,lag=max(scores);windows.append({'startSeconds':start*.01,'endSeconds':end*.01,'bestEnvelopeLagSeconds':lag*.01,'correlation':corr})
assert max(abs(w['bestEnvelopeLagSeconds']) for w in windows)<=.15,'Processing changed local timing too far for this locked review'
new={**a,'wav':wav.name,'mp3':mp3.name,'masterSHA256':sha(wav),'audioSHA256':sha(mp3),'processingRevision':3,'processingFilter':filter,'preview':{'file':flac.name,'sha256':sha(flac),'mime':'audio/flac','label':'Alternative processing · lossless'},'comparison':{'file':a['mp3'],'sha256':a['audioSHA256'],'mime':'audio/mpeg','label':'Previous processing · MP3','durationSeconds':a['durationSeconds']},'rateMeaning':'Same original recording, tempo=1.10 and pitch=1 in one Rubber Band pass; no compound speed-up. Lossless preview. Perceptual quality requires user comparison.'}
report={'kind':'great-smog-voice-processing-comparison-revision-03','technicalChecksPassed':True,'perceptualRepairVerified':False,'sourceOriginal':source.name,'sourceSHA256':sha(source),'activeAudio':new,'priorAudio':a,'sameOriginalVoiceRecording':True,'scriptUnchanged':True,'rateFromOriginal':1.1,'pitchScale':1,'appliedFromOriginalOnce':True,'newSpeechGenerated':False,'newModelDownload':False,'noDenoisingEQCompressionOrLimiter':True,'sampleRate':48000,'channels':2,'samples':target,'untrimmedSamples':n,'terminalSilenceTrimSamples':max(0,delta),'terminalSilencePadSamples':max(0,-delta),'removedTailPeak':removedPeak,'samplePeak':float(np.max(np.abs(now))),'clippedSamples':int(np.sum(np.abs(now)>=1)),'allFilesFullDecodePassed':True,'losslessFLACPCMMatchesMaster':True,'inputLoudness':loud,'envelopeTimingDiagnostic':windows,'maxEnvelopeLagSeconds':max(abs(w['bestEnvelopeLagSeconds']) for w in windows),'durationAndShotBoundariesPreserved':True,'humanListeningAccepted':False,'limits':['Alternative processing may reduce some time-stretch/codec artifacts but cannot repair poor pronunciation or inconsistent timbre already present in generated speech. No quality improvement is certified by signal metrics.','Envelope correlation is a coarse timing diagnostic, not recognized words, phoneme alignment or listening acceptance.','Upsampling to 48kHz does not restore frequencies absent from the original 24kHz generated voice.']}
(D/'voice-quality-comparison-r3.json').write_text(json.dumps(report,indent=2)+'\n');(P/'audio-settings.json').write_text(json.dumps(new,indent=2)+'\n')
print(json.dumps({k:report[k] for k in ['technicalChecksPassed','samples','untrimmedSamples','terminalSilenceTrimSamples','removedTailPeak','inputLoudness','maxEnvelopeLagSeconds','perceptualRepairVerified']},indent=2))
