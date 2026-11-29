#!/usr/bin/env python3
"""Retain original assets/levels; map 25 cues to semantic beats after visual subdivision."""
from pathlib import Path
import hashlib,json
P=Path(__file__).resolve().parent
plan=json.loads((P/'sfx-plan.json').read_text());shots=json.loads((P/'storyboard.json').read_text())['shots']
bindings=[('morning','different'),('fog','different'),('first-loss','question'),('rewind','rewind'),('cold','coal-home'),('coal-home','coal-home'),('factory-running','emitting-stacks'),('normal-life','trap-warning'),('weather-system','weather-system'),('few-metres','bus-stop'),('abandoned','bus-stop'),('lost-way','lost-way'),('not-outside','home-smog'),('business-continues','business-continues'),('hospital-arrivals','cardiovascular-loss'),('animal-impact','cattle-reported'),('weather-turn','fog-lifts'),('fog-lifts','see-again'),('initial-estimate','four-thousand'),('later-research','later-research'),('total-estimate','total-estimate'),('act-1956','act-1956'),('smoke-controls','not-instant'),('ordinary-sources','many-fires'),('normal-fog-recall','final-disaster')]
assert len(bindings)==len(plan['events'])
for e,(start,end) in zip(plan['events'],bindings):
    e['shot']=next(s['id'] for s in shots if s['mode']==start);e['endShot']=next(s['id'] for s in reversed(shots) if s['mode']==end);e['startMode']=start;e['endMode']=end
for a in plan['assets'].values():assert hashlib.sha256((P/a['url']).read_bytes()).hexdigest()==a['sha256']
plan['visualRevision']=2;plan['semanticBindings']=True;plan['originalAssetBytesUnchanged']=True
(P/'sfx-plan.json').write_text(json.dumps(plan,indent=2)+'\n');print('25 sound events remapped to story modes; all seven assets unchanged.')
