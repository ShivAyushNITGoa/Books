#!/usr/bin/env python3
"""Pause-constrained paragraph alignment; deterministic, not speech recognition.

Minimise joint duration/position error over every paragraph boundary of each
approved take. Boundaries are measured low-energy gaps, never hand-entered
lengths stretched to fit pre-existing camera moves. Captions remain estimates.
"""
import array
import json
import math
from pathlib import Path
import re
import subprocess
import sys
sys.path.insert(0, str(Path(__file__).parent))
from prepare_audio import ENCODER, RATE, caption_groups, timestamp

P = Path(__file__).resolve().parents[1]
narration = json.loads((P / 'narration.json').read_text())
paragraphs = (P / 'script.txt').read_text().strip().split('\n\n')[1:]
segments, captions = [], []
cursor = 0

def weight(text):
    return len(re.sub('[^a-zA-Z0-9]', '', text)) + 2 * len(text.split())

for chapter in narration['chapters']:
    text = ''
    phrases = []
    while ' '.join(text.split()) != ' '.join(chapter['text'].split()):
        phrase = paragraphs[cursor]
        phrases.append(phrase)
        text += (' ' if text else '') + phrase
        cursor += 1
        assert ' '.join(chapter['text'].split()).startswith(' '.join(text.split())), text
    raw = subprocess.check_output([ENCODER, '-v', 'error', '-i', str(P / chapter['source']),
                                   '-ac', '1', '-ar', str(RATE), '-f', 's16le', '-'])
    pcm = array.array('h', raw)
    step = RATE // 50
    rms = [math.sqrt(sum(x*x for x in pcm[i:i+step]) / max(1,len(pcm[i:i+step]))) / 32768
           for i in range(0,len(pcm),step)]
    threshold = max(.008, max(rms)*.025)
    active = [i for i,x in enumerate(rms) if x>threshold]
    a, b = max(0, active[0]/50-.04), min(len(pcm)/RATE,(active[-1]+1)/50+.04)
    # Prefer real phrase gaps. Adjacent candidates are distinct time boundaries.
    gaps = []
    start = None
    for i,v in enumerate(rms+[1]):
        if v<threshold and start is None: start=i
        if v>=threshold and start is not None:
            if (i-start)/50 >= .12:
                mid=(start+i)/100
                if a+.1<mid<b-.1:gaps.append((mid,(i-start)/50))
            start=None
    candidates = [(a,0)] + gaps + [(b,0)]
    weights = [weight(p) for p in phrases]
    total = sum(weights)
    cumulative = [0]
    for w in weights:cumulative.append(cumulative[-1]+w)
    n,m=len(phrases),len(candidates)
    assert m>=n+1, 'Insufficient measured paragraph gaps'
    dp={(0,0):(0,None)}
    for k in range(1,n+1):
        allowed=[m-1] if k==n else range(1,m-1)
        expected=(b-a)*weights[k-1]/total
        desired=a+(b-a)*cumulative[k]/total
        for j in allowed:
            best=None
            for h in range(j):
                prev=dp.get((k-1,h))
                if prev is None:continue
                duration=candidates[j][0]-candidates[h][0]
                if duration<.25:continue
                score=prev[0]+8*math.log(duration/max(.1,expected))**2
                score+=.035*(candidates[j][0]-desired)**2
                score-=min(.8,candidates[j][1])*.5
                if best is None or score<best[0]:best=(score,h)
            if best:dp[(k,j)]=best
    assert (n,m-1) in dp
    edges=[m-1];j=m-1
    for k in range(n,0,-1):j=dp[(k,j)][1];edges.append(j)
    edges.reverse()
    for k,phrase in enumerate(phrases):
        start=chapter['start']+candidates[edges[k]][0]
        end=chapter['start']+candidates[edges[k+1]][0]
        seg={'index':len(segments),'start':round(start,6),'end':round(end,6),'text':phrase,
             'take':chapter['index']}
        segments.append(seg)
        groups=caption_groups(phrase)
        ws=[weight(g) for g in groups];consumed=0
        for g,w in zip(groups,ws):
            ca=start+(end-start)*consumed/sum(ws);consumed+=w
            cb=start+(end-start)*consumed/sum(ws)
            captions.append({'start':round(ca,6),'end':round(cb-.025,6),'text':g})
narration['segments']=segments
narration['captions']=captions
narration['captionTiming']='Dynamic-programmed measured pause boundaries per paragraph, then word weights; not forced phonetic alignment'
(P/'narration.json').write_text(json.dumps(narration,indent=2)+'\n')
(P/'delivery/captions.srt').write_text('\n\n'.join(f"{i}\n{timestamp(c['start'])} --> {timestamp(c['end'])}\n{c['text']}" for i,c in enumerate(captions,1))+'\n')
for s in segments:print(f"{s['index']:02} {s['start']:7.2f}–{s['end']:7.2f} {s['text'][:110]}")
