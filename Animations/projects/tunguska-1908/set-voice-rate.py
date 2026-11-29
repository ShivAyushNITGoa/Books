#!/usr/bin/env python3
"""User clarification: speed CURRENT 1.15x narration by another 1.10x.
Use its lossless master, preserve pitch and existing gain, retain all older files.
No new speech, model download or video encoding.
"""
from pathlib import Path
import hashlib,json,math,re,subprocess,wave
import imageio_ffmpeg
P=Path(__file__).resolve().parent
D=P.parents[1]/'deliveries/tunguska-1908'
ff=imageio_ffmpeg.get_ffmpeg_exe()
old=json.loads((D/'voice-preparation.json').read_text())
source=D/old['listeningMaster']['wav']
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
assert sha(source)==old['listeningMaster']['sha256Wav']
additional=1.10;effective=round(1.15*additional,6)
wav=D/'tunguska-VO-current-plus-1.10x-master.wav';mp3=D/'tunguska-VO-current-plus-1.10x.mp3'
report=D/'voice-preparation-current-plus-1.10x.json'
if report.exists():
    prior=json.loads(report.read_text());assert sha(wav)==prior['masterSHA256'] and sha(mp3)==prior['audioSHA256'];data=prior
else:
    assert not wav.exists() and not mp3.exists(),'Refuse unexplained existing output'
    subprocess.run([ff,'-v','error','-n','-i',str(source),'-af','atempo=1.10','-ar','48000','-ac','2','-c:a','pcm_s16le',str(wav)],check=True)
    subprocess.run([ff,'-v','error','-n','-i',str(wav),'-c:a','libmp3lame','-b:a','192k',str(mp3)],check=True)
    for f in [wav,mp3]:subprocess.run([ff,'-v','error','-i',str(f),'-f','null','-'],check=True)
    metrics=subprocess.run([ff,'-hide_banner','-nostats','-i',str(wav),'-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True,check=True).stderr
    loud=json.loads(re.search(r'\{[^{}]*"input_i"[^{}]*\}',metrics).group())
    assert -18<=float(loud['input_i'])<=-11 and float(loud['input_tp'])<=-.8
    with wave.open(str(wav),'rb') as w:samples=w.getnframes();sample_rate=w.getframerate();channels=w.getnchannels()
    data={'kind':'current-audio-additional-1.10x-preparation','voiceId':'voice-03','source':source.name,'sourceSHA256':sha(source),
          'sourceDurationSeconds':old['listeningMaster']['durationSeconds'],'previousRateFactor':1.15,'additionalRateFactor':additional,'effectiveRateFactor':effective,
          'filter':'atempo=1.10','pitchPreserving':True,'inputIsCurrentLosslessMaster':True,'compoundRetimeExplicitlyRequested':True,
          'wav':wav.name,'mp3':mp3.name,'masterSHA256':sha(wav),'audioSHA256':sha(mp3),
          'durationSeconds':samples/sample_rate,'samples':samples,'sampleRate':sample_rate,'channels':channels,
          'additionalGainDb':0,'actualInputLoudness':loud,'fullDecodePassed':True,'previous1_15xFilesPreserved':True,
          'measuredWordAligned':False,'humanListeningAccepted':False,'humanApproved':False,'videoRenderingStarted':False}
    report.write_text(json.dumps(data,indent=2)+'\n')
settings={k:data[k] for k in ['voiceId','additionalRateFactor','effectiveRateFactor','wav','mp3','masterSHA256','audioSHA256','durationSeconds','samples','sampleRate','channels']}
settings.update(schemaVersion=1,kind='active-review-audio',report=report.name,durationFrames=math.ceil(data['durationSeconds']*30),playerRate=1,measuredWordAligned=False,renderAuthorized=False)
(P/'audio-settings.json').write_text(json.dumps(settings,indent=2)+'\n')
print(json.dumps(settings,indent=2))
