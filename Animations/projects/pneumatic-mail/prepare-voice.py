#!/usr/bin/env python3
"""Assemble the three generated exact-script voice-09 clips; atempo 1.10 from ORIGINAL once.
No ASR, model download, spoken cues, inferred measured words or approval claims.
"""
from pathlib import Path
import hashlib,json,math,re,subprocess,wave
import imageio_ffmpeg
P=Path(__file__).resolve().parent;D=P.parents[1]/'deliveries/pneumatic-mail';ff=imageio_ffmpeg.get_ffmpeg_exe()
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
script=json.loads((P/'script.json').read_text());manifest=json.loads((P/'voice-parts.json').read_text());raw=[];parts=[];cursor=0;rate=44100;gap=.42
for part in manifest:
    src=D/f"voice09-original-{part['index']:02d}.wav"
    assert part['text']=='\n\n'.join(script[part['startParagraph']:part['endParagraph']])
    with wave.open(str(src),'rb') as w:
        assert (w.getframerate(),w.getnchannels(),w.getsampwidth())==(rate,1,2)
        n=w.getnframes();pcm=w.readframes(n)
    if parts:raw.append(b'\0\0'*round(gap*rate));cursor+=round(gap*rate)
    parts.append({'path':src.name,'sha256':sha(src),'samples':n,'durationSeconds':n/rate,'assemblyStartSample':cursor,'assemblyStartSeconds':cursor/rate,'scriptIndices':list(range(part['startParagraph'],part['endParagraph'])),'text':part['text']})
    raw.append(pcm);cursor+=n
original=D/'pneumatic-voice09-original-assembled.wav';wav=D/'pneumatic-VO-1.10x-master.wav';mp3=D/'pneumatic-VO-1.10x.mp3'
assert not any(p.exists() for p in [original,wav,mp3]),'Refuse to overwrite generated narration'
with wave.open(str(original),'wb') as w:w.setframerate(rate);w.setnchannels(1);w.setsampwidth(2);w.writeframes(b''.join(raw))
subprocess.run([ff,'-v','error','-n','-i',str(original),'-af','atempo=1.10','-ar','48000','-ac','2','-c:a','pcm_s16le',str(wav)],check=True)
subprocess.run([ff,'-v','error','-n','-i',str(wav),'-c:a','libmp3lame','-b:a','192k',str(mp3)],check=True)
for f in [original,wav,mp3]:subprocess.run([ff,'-v','error','-xerror','-i',str(f),'-f','null','-'],check=True)
metrics=subprocess.run([ff,'-hide_banner','-nostats','-i',str(wav),'-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True,check=True).stderr
loud=json.loads(re.search(r'\{[^{}]*"input_i"[^{}]*\}',metrics).group());assert float(loud['input_tp'])<-.5
with wave.open(str(wav),'rb') as w:n=w.getnframes();sr=w.getframerate()
a={'schemaVersion':1,'kind':'active-review-audio','voiceId':'voice-09','effectiveRateFactor':1.1,'additionalRateFactor':1.1,'rateMeaning':'Pitch-preserving 1.10x of this project ORIGINAL generated voice, applied once','wav':wav.name,'mp3':mp3.name,'masterSHA256':sha(wav),'audioSHA256':sha(mp3),'durationSeconds':n/sr,'samples':n,'sampleRate':sr,'channels':2,'durationFrames':math.ceil(n/sr*30),'playerRate':1,'measuredWordAligned':False,'renderAuthorized':False}
report={'kind':'great-pneumatic-full-voice-preparation','syntheticSpeech':True,'voiceId':'voice-09','samePreviouslySelectedVoice':True,'scriptSHA256':sha(P/'script.json'),'scriptStageDirectionsSpoken':False,'paragraphs':len(script),'parts':parts,'joinSilenceSecondsOriginal':gap,'originalAssembly':{'path':original.name,'sha256':sha(original),'samples':cursor,'sampleRate':rate,'durationSeconds':cursor/rate},'retime':{'filter':'atempo=1.10','appliedFromOriginalOnce':True,'pitchPreserving':True},'activeAudio':a,'actualInputLoudness':loud,'allFilesFullDecodePassed':True,'newModelDownload':False,'humanListeningAccepted':False,'measuredWordAligned':False,'videoEncoded':False}
(P/'audio-settings.json').write_text(json.dumps(a,indent=2)+'\n');(D/'voice-preparation.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps({'paragraphs':len(script),'seconds':n/sr,'frames':a['durationFrames'],'loudness':loud},indent=2))
