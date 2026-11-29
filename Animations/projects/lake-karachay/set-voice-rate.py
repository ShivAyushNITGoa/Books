#!/usr/bin/env python3
"""Replace active rate with 1.10x ORIGINAL generated Lake Karachay VO, not current x1.10."""
from pathlib import Path
import hashlib,json,math,re,subprocess,wave
import imageio_ffmpeg
P=Path(__file__).resolve().parent;D=P.parents[1]/'deliveries/lake-karachay';ff=imageio_ffmpeg.get_ffmpeg_exe()
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
base=json.loads((D/'voice-preparation.json').read_text());source=D/base['originalAssembly']['path']
assert sha(source)==base['originalAssembly']['sha256'],'Original assembly changed'
rate=1.1;wav=D/'karachay-VO-1.10x-master.wav';mp3=D/'karachay-VO-1.10x.mp3';report=D/'voice-preparation-1.10x.json'
assert not wav.exists() and not mp3.exists() and not report.exists(),'Refuse unexplained existing outputs'
previous=json.loads((P/'audio-settings.json').read_text());assert sha(D/previous['wav'])==previous['masterSHA256']
subprocess.run([ff,'-v','error','-n','-i',str(source),'-af','atempo=1.10','-ar','48000','-ac','2','-c:a','pcm_s16le',str(wav)],check=True)
subprocess.run([ff,'-v','error','-n','-i',str(wav),'-c:a','libmp3lame','-b:a','192k',str(mp3)],check=True)
for p in [wav,mp3]:subprocess.run([ff,'-v','error','-i',str(p),'-f','null','-'],check=True)
s=subprocess.run([ff,'-hide_banner','-nostats','-i',str(wav),'-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'],check=True,capture_output=True,text=True).stderr
loud=json.loads(re.search(r'\{[^{}]*"input_i"[^{}]*\}',s).group());assert float(loud['input_tp'])<-.5
with wave.open(str(wav),'rb') as w:n=w.getnframes();sr=w.getframerate()
settings={**previous,'effectiveRateFactor':rate,'additionalRateFactor':rate,'rateMeaning':'1.10x from the ORIGINAL generated Lake Karachay recording; replaces 1.20x, not compounded','wav':wav.name,'mp3':mp3.name,'masterSHA256':sha(wav),'audioSHA256':sha(mp3),'durationSeconds':n/sr,'samples':n,'sampleRate':sr,'durationFrames':math.ceil(n/sr*30),'report':report.name}
data={'kind':'lake-karachay-original-VO-at-1.10x','voiceId':'voice-03','source':source.name,'sourceSHA256':sha(source),'originalDurationSeconds':base['originalAssembly']['durationSeconds'],'filter':'atempo=1.10','appliedFromOriginalOnce':True,'pitchPreserving':True,'noAdditionalGain':True,'previousAudioPreserved':previous,'activeAudio':settings,'actualInputLoudness':loud,'fullDecodePassed':True,'measuredWordAligned':False,'humanListeningAccepted':False,'videoEncoded':False}
report.write_text(json.dumps(data,indent=2)+'\n');(P/'audio-settings.json').write_text(json.dumps(settings,indent=2)+'\n')
print(json.dumps({'passed':True,'rate':rate,'originalSeconds':data['originalDurationSeconds'],'activeSeconds':n/sr,'frames':settings['durationFrames'],'sourceIsOriginal':True},indent=2))
