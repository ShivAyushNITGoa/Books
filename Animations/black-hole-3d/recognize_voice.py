#!/usr/bin/env python3
"""Optional unverified PocketSphinx timing draft. Requires pocketsphinx 5.0.4.
Usage: python recognize_voice.py <ffmpeg> <scratch.json>
Timestamps are rough, and hypotheses frequently contain errors. Listen before use.
"""
import json,pathlib,subprocess,sys
from pocketsphinx import Decoder
root=pathlib.Path(__file__).resolve().parent;ffmpeg,out=sys.argv[1:];results=[]
for f in sorted((root/'voice-source').glob('[0-9][0-9].mp3')):
 pcm=subprocess.run([ffmpeg,'-v','error','-i',str(f),'-f','s16le','-ar','16000','-ac','1','-'],capture_output=True,check=True).stdout
 d=Decoder(samprate=16000,loglevel='ERROR');d.start_utt();d.process_raw(pcm,False,True);d.end_utt()
 words=[{'word':s.word,'start':round(s.start_frame/100,2),'end':round((s.end_frame+1)/100,2)} for s in d.seg() if not s.word.startswith(('<','['))]
 results.append({'clip':f.stem,'hypothesis':d.hyp().hypstr if d.hyp() else '', 'words':words});print(f'Recognized clip {f.stem}',flush=True)
pathlib.Path(out).write_text(json.dumps(results,indent=2)+'\n')
