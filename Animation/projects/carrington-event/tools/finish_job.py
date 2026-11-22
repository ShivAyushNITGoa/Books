#!/usr/bin/env python3
"""Optionally wait for the exact exporter PID, then validate the actual movie.

Uses a Linux pidfd (no polling loop). Does not start another render, change
runtime source, commit, push or claim human visual approval. Safe if the agent
turn is interrupted: drift/incomplete-file checks still gate finalization.
"""
import argparse
import json
import os
from pathlib import Path
import select
import shutil
import subprocess
import sys

P=Path(__file__).resolve().parents[1]
A=P.parents[1]
OUT=A/'output/carrington-event'
p=argparse.ArgumentParser();p.add_argument('--wait-pid',type=int);p.add_argument('--reuse-video',type=Path);args=p.parse_args()
if args.wait_pid:
    try:
        cmd=Path(f'/proc/{args.wait_pid}/cmdline').read_bytes()
        assert b'carrington-event/tools/render.mjs' in cmd,'Not the expected renderer PID'
        fd=os.pidfd_open(args.wait_pid)
        print(f'Waiting for exporter PID {args.wait_pid}; no CPU polling',flush=True)
        select.select([fd],[],[]);os.close(fd)
    except FileNotFoundError:
        print('Exporter already exited; finalizer will check actual completed files',flush=True)

def run(script,*extra):
    subprocess.run([sys.executable,str(P/'tools'/script),*map(str,extra)],check=True)

run('finalize.py',*(['--reuse-video',args.reuse_video] if args.reuse_video else []))
spec=json.loads((P/'production.json').read_text());delivery=OUT/'delivery'
final=delivery/spec['deliveryName']
run('audit_landscape.py',final,OUT/'all-frame-audit')
summary=json.loads((OUT/'all-frame-audit/summary.json').read_text())
assert summary['decodedFrames']==json.loads((P/'narration.json').read_text())['frames']
assert not summary['nearBlackFrames'],'Near-black frames require review'
shutil.copyfile(OUT/'all-frame-audit/summary.json',delivery/'FRAME_AUDIT.json')
from PIL import Image,ImageDraw
files=sorted((OUT/'decoded-review').glob('*.png'))
for start in range(0,len(files),9):
    page=Image.new('RGB',(1280,792),'#0c1b2b');d=ImageDraw.Draw(page)
    for k,file in enumerate(files[start:start+9]):
        im=Image.open(file);im.thumbnail((426,240));x=k%3*426;y=k//3*264
        page.paste(im,(x,y+24));d.text((x+6,y+5),file.stem,fill='white')
    page.save(OUT/f'final-review-{start//9+1:02}.jpg',quality=94)
print('DELIVERY DECODED AND AUDITED. Review final-review-*.jpg and overview sheets before calling it visually reviewed.',flush=True)
