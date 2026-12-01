#!/usr/bin/env python3
"""Project selected approximate clip-relative speech onsets onto the full VO clock."""
import json,pathlib
root=pathlib.Path(__file__).resolve().parent
source=json.loads((root/'anchors-source.json').read_text());timeline=json.loads((root/'timeline.json').read_text());clips={c['clip']:c for c in timeline['clips']};out={}
for a in source['anchors']:
 c=clips[a['clip']];offset=a['offset']
 if not 0<=offset<c['duration']:raise ValueError(f"Cue {a['id']} outside clip")
 if a['id'] in out:raise ValueError('Duplicate cue')
 out[a['id']]={'time':round(c['start']+offset,3),'clip':a['clip'],'offset':offset,'phrase':a['phrase']}
(root/'cues.json').write_text(json.dumps({'method':source['method'],'anchors':out},indent=2)+'\n')
print(f'Mapped {len(out)} approximate cue onsets')
