#!/usr/bin/env python3
"""Selected voice-03, full exact supplied text, original assembly -> atempo=1.20 ONCE.
No spoken stage directions, new model acquisition, fabricated word times or approvals.
"""
from pathlib import Path
import hashlib,json,math,re,subprocess,wave
import imageio_ffmpeg
P=Path(__file__).resolve().parent;D=P.parents[1]/'deliveries/lake-karachay';D.mkdir(parents=True,exist_ok=True)
ff=imageio_ffmpeg.get_ffmpeg_exe()
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
script=json.loads((P/'script.json').read_text());parts=[];raw=[];cursor=0;rate=24000;gap=.42
for i,(a,b) in enumerate([(0,9),(9,16),(16,25)],1):
    p=D/f'voice-original-{i:02d}.wav'
    with wave.open(str(p),'rb') as w:
        assert (w.getframerate(),w.getnchannels(),w.getsampwidth())==(rate,1,2)
        n=w.getnframes();pcm=w.readframes(n)
    if i>1:raw.append(b'\0\0'*round(gap*rate));cursor+=round(gap*rate)
    parts.append({'path':p.name,'sha256':sha(p),'samples':n,'durationSeconds':n/rate,'assemblyStartSample':cursor,'assemblyStartSeconds':cursor/rate,'scriptIndices':list(range(a,b)),'text':'\n\n'.join(script[a:b])})
    raw.append(pcm);cursor+=n
original=D/'karachay-voice-original-assembled.wav';wav=D/'karachay-VO-1.20x-master.wav';mp3=D/'karachay-VO-1.20x.mp3'
assert not original.exists() and not wav.exists() and not mp3.exists(),'Preserve existing narration; refuse unexplained overwrite'
with wave.open(str(original),'wb') as w:w.setframerate(rate);w.setnchannels(1);w.setsampwidth(2);w.writeframes(b''.join(raw))
# One pitch-preserving speed-up from ORIGINAL, not from any Tunguska audio.
subprocess.run([ff,'-v','error','-n','-i',str(original),'-af','atempo=1.20','-ar','48000','-ac','2','-c:a','pcm_s16le',str(wav)],check=True)
subprocess.run([ff,'-v','error','-n','-i',str(wav),'-c:a','libmp3lame','-b:a','192k',str(mp3)],check=True)
for p in [original,wav,mp3]:subprocess.run([ff,'-v','error','-i',str(p),'-f','null','-'],check=True)
metrics=subprocess.run([ff,'-hide_banner','-nostats','-i',str(wav),'-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True,check=True).stderr
loud=json.loads(re.search(r'\{[^{}]*"input_i"[^{}]*\}',metrics).group());assert float(loud['input_tp'])<-.5
with wave.open(str(wav),'rb') as w:n=w.getnframes();sr=w.getframerate()
settings={'schemaVersion':1,'kind':'active-review-audio','voiceId':'voice-03','effectiveRateFactor':1.2,'additionalRateFactor':1.2,'rateMeaning':'1.20x from the new original Lake Karachay recording, not a compound speed-up','wav':wav.name,'mp3':mp3.name,'masterSHA256':sha(wav),'audioSHA256':sha(mp3),'durationSeconds':n/sr,'samples':n,'sampleRate':sr,'channels':2,'durationFrames':math.ceil(n/sr*30),'playerRate':1,'measuredWordAligned':False,'renderAuthorized':False}
report={'kind':'lake-karachay-full-voice-preparation','voiceId':'voice-03','syntheticSpeech':True,'samePreviouslySelectedVoice':True,'scriptSHA256':sha(P/'script.json'),'scriptStageDirectionsSpoken':False,'paragraphs':25,'parts':parts,'joinSilenceSecondsOriginal':gap,'originalAssembly':{'path':original.name,'sha256':sha(original),'samples':cursor,'sampleRate':rate,'durationSeconds':cursor/rate},'retime':{'filter':'atempo=1.20','input':original.name,'appliedFromOriginalOnce':True,'pitchPreserving':True,'durationSeconds':n/sr,'idealDurationSeconds':cursor/rate/1.2},'activeAudio':settings,'actualInputLoudness':loud,'allFilesFullDecodePassed':True,'humanListeningAccepted':False,'measuredWordAligned':False,'newModelDownload':False,'videoEncoded':False}
(D/'voice-preparation.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n');(P/'audio-settings.json').write_text(json.dumps(settings,indent=2)+'\n')
print(json.dumps({'passed':True,'parts':3,'originalSeconds':cursor/rate,'spedSeconds':n/sr,'rate':1.2,'frames':settings['durationFrames'],'loudness':loud},indent=2))
