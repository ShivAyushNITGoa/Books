#!/usr/bin/env python3
"""Optional: re-recognize original clips to inspect approximate word timing.

Usage: python recognize_voice.py <ffmpeg> <output-json>
Requires pocketsphinx==5.0.4 (the wheel includes its English model). Output is
unverified ASR, not the original script or approved word timings. Review words
against the audio before changing voice-anchors.json. This does not alter audio,
anchors, storyboard or video. Write output to scratch, not the project folder.
"""
import json
from pathlib import Path
import subprocess
import sys
from pocketsphinx import Decoder

ffmpeg,output=sys.argv[1:]
root=Path(__file__).resolve().parent
results=[]
for i in range(1,9):
 pcm=subprocess.run([ffmpeg,'-loglevel','error','-i',str(root/'voice-source'/f'{i:02}.mp3'),'-f','s16le','-ar','16000','-ac','1','-'],capture_output=True,check=True).stdout
 decoder=Decoder(samprate=16000,loglevel='ERROR');decoder.start_utt();decoder.process_raw(pcm,False,True);decoder.end_utt()
 words=[{'word':s.word,'start':round(s.start_frame/100,2),'end':round((s.end_frame+1)/100,2)} for s in decoder.seg() if not s.word.startswith(('<','['))]
 results.append({'clip':i,'hypothesis':decoder.hyp().hypstr if decoder.hyp() else '', 'words':words})
Path(output).write_text(json.dumps(results,indent=2)+'\n')
print(f'Wrote unverified recognition for {len(results)} clips to {output}')
