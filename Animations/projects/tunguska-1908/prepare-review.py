#!/usr/bin/env python3
"""Prepare LOCAL timing-review inputs from the active preprocessed VO; no audio processing.
Waveform amplitudes are measured samples, never speech/word timing or approvals.
"""
from pathlib import Path
import array
import hashlib
import json
import shutil
import sys
import wave

P=Path(__file__).resolve().parent
D=P.parents[1]/'deliveries'/'tunguska-1908'
R=P/'review'/'timing';R.mkdir(parents=True,exist_ok=True)
meta=json.loads((P/'audio-settings.json').read_text())
mp3=D/meta['mp3'];wav=D/meta['wav']
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
assert sha(mp3)==meta['audioSHA256'] and sha(wav)==meta['masterSHA256'], 'Do not silently swap narration'
target=R/meta['mp3']
if target.exists():assert sha(target)==sha(mp3),'Local review copy differs; refusing overwrite'
else:shutil.copyfile(mp3,target)
with wave.open(str(wav),'rb') as w:
    assert w.getsampwidth()==2 and w.getframerate()==48000 and w.getnchannels()==2
    rate=w.getframerate();channels=w.getnchannels();frames=w.getnframes();window=2400
    peaks=[]
    while raw:=w.readframes(window):
        samples=array.array('h',raw)
        if sys.byteorder!='little':samples.byteswap()
        peaks.append(round(max(abs(v) for v in samples)/32768,5))
script=json.loads((P/'script.json').read_text())
manifest=json.loads((P/'project.json').read_text())
assert manifest['voice'] is None and manifest['words'] is None
sources=['film.js','direction-math.js','shot-plan.js','project.json','script.json','editorial-cues.json','audio-settings.json','sfx-plan.json','review-sfx.js']
fingerprints={n:sha(P/n) for n in sources}
binding=hashlib.sha256(json.dumps(fingerprints,sort_keys=True,separators=(',',':')).encode()).hexdigest()
data={'schemaVersion':1,'kind':'local-VO-cue-review-inputs','audioURL':'review/timing/'+target.name,
      'audioSHA256':sha(mp3),'masterSHA256':sha(wav),'renderBinding':binding,'sourceSHA256':fingerprints,
      'voiceId':'voice-03','alreadyRetimedBy':meta['effectiveRateFactor'],'additionalRateFactor':meta['additionalRateFactor'],'durationFrames':manifest['durationFrames'],'playbackRate':1,'durationSeconds':frames/rate,
      'waveform':{'source':'active preprocessed listening-master PCM','sampleRate':rate,'channels':channels,
                  'totalSamplesPerChannel':frames,'bucketSamples':window,'bucketSeconds':window/rate,'peaks':peaks},
      'measuredWordsAvailable':False,'alignmentModelDownloaded':False,'humanApproved':False,
      'script':script,'shots':manifest['shots'],'initialCueOrigin':'pause-fitted-estimate',
      'editorialCueMethod':json.loads((P/'editorial-cues.json').read_text())['method'],
      'limits':'Waveform is measured amplitude only. Initial shot cues are estimated blocking. Browser edits are local listening drafts, not corrected measured words, production conformance or approvals.'}
(R/'inputs.json').write_text(json.dumps(data,separators=(',',':'),ensure_ascii=False)+'\n')
print(json.dumps({'passed':True,'localAudioCopy':str(target),'activeAudioCopyIdentical':True,
                  'waveformBuckets':len(peaks),'duration':frames/rate,'renderBinding':binding,
                  'voiceModified':False,'wordFileCreated':False,'renderStarted':False},indent=2))
