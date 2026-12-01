#!/usr/bin/env python3
"""Resolve editorial clip-relative beat offsets onto the narration clock."""
import json,pathlib
root=pathlib.Path(__file__).resolve().parent
source=json.loads((root/'beats-source.json').read_text());timeline=json.loads((root/'timeline.json').read_text());clips={c['clip']:c for c in timeline['clips']};out=[]
for b in source['beats']:
 c=clips[b['clip']];offset=b['offset']
 if not 0<=offset<c['duration']:raise ValueError(f'Beat outside clip: {b}')
 t=round(c['start']+offset,4)
 if out and t<=out[-1]['start']:raise ValueError(f'Beats must increase: {b}')
 out.append({**b,'start':t})
for i,b in enumerate(out):b['end']=out[i+1]['start'] if i+1<len(out) else timeline['duration']
(root/'beats.json').write_text(json.dumps({'method':source['method'],'beats':out},indent=2)+'\n')
print(f'{len(out)} beats across {timeline["duration"]:.2f}s; timings approximate')
