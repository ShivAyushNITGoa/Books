#!/usr/bin/env python3
"""Build a pitch-preserving 1.15× narration and exact clip-boundary manifest.

Input: media/vo01.wav … vo09.wav, generated from the nine transcript sections.
Requires imageio-ffmpeg. No visual render is performed by this script.
"""
from pathlib import Path
import hashlib, json, subprocess, tempfile, wave
import imageio_ffmpeg

HERE=Path(__file__).resolve().parent
MEDIA=HERE/'media'
FF=imageio_ffmpeg.get_ffmpeg_exe()
RATE=48000
GAP=int(.12*RATE)  # short, fixed pause between separately generated passages
parts=[]
frames=0
with tempfile.TemporaryDirectory() as tmp:
    out=bytearray()
    for index in range(1,10):
        source=MEDIA/f'vo{index:02}.wav'
        assert source.is_file(),f'Missing source narration clip {source}'
        temp=Path(tmp)/f'{index:02}.wav'
        subprocess.run([FF,'-hide_banner','-loglevel','error','-y','-i',str(source),
            '-af','atempo=1.15','-ar',str(RATE),'-ac','1','-c:a','pcm_s16le',str(temp)],check=True)
        with wave.open(str(temp),'rb') as w:
            assert w.getframerate()==RATE and w.getnchannels()==1 and w.getsampwidth()==2
            data=w.readframes(w.getnframes())
        n=len(data)//2
        start=frames/RATE
        out.extend(data);frames+=n
        parts.append({'clip':index,'start':round(start,6),'end':round(frames/RATE,6)})
        if index<9:
            out.extend(b'\0\0'*GAP);frames+=GAP
    with wave.open(str(MEDIA/'narration-1.15x.wav'),'wb') as w:
        w.setnchannels(1);w.setsampwidth(2);w.setframerate(RATE);w.writeframes(out)
subprocess.run([FF,'-hide_banner','-loglevel','error','-y','-i',str(MEDIA/'narration-1.15x.wav'),
    '-c:a','libmp3lame','-b:a','160k',str(MEDIA/'narration-1.15x.mp3')],check=True)
manifest={'sample_rate':RATE,'rate_multiplier':1.15,'gap_seconds':GAP/RATE,
          'duration':round(frames/RATE,6),'clips':parts,
          'mp3_sha256':hashlib.sha256((MEDIA/'narration-1.15x.mp3').read_bytes()).hexdigest()}
(HERE/'audio-timing.json').write_text(json.dumps(manifest,indent=2)+'\n')
print(json.dumps(manifest,indent=2))
