#!/usr/bin/env python3
"""Bind the native review to current source/media bytes, without claiming word alignment."""
from pathlib import Path
import json,hashlib
P=Path(__file__).resolve().parent;R=P/'review';R.mkdir(exist_ok=True)
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
names=['story-coverage.json','camera-audit.mjs','scene.test.mjs','check-preview.mjs','check-player.mjs','story-scenes.js','deep-details.js','app.js','world.js','geometry.js','direction.js','soundtrack.js','index.html','project.json','script-source.md','script.json','script-provenance.json','narration-chunks.json','audio-settings.json','timeline.json','research.json','../../engine/dimensional/math.js']
sources={n:sha(P/n)for n in names};audio=json.loads((P/'audio-settings.json').read_text());assert sha(P/audio['audioURL'])==audio['audioSHA256'];assert sha(P.parents[1]/audio['master'])==audio['masterSHA256']
binding=hashlib.sha256(json.dumps(sources,sort_keys=True).encode()).hexdigest()
r={'kind':'nancy-island-narrated-3d-preview-inputs','sourceSHA256':sources,'sourceBinding':binding,'audio':audio,'captionPlacement':'lower-middle centered, white outline; no other picture text','voiceId':'voice-10','effectiveRateFactor':1.1,'playerRate':1,'timingProvenance':'Exact generated-clip boundaries; per-paragraph duration weights snapped to nearby measured quiet windows. Caption-page subdivisions are editorial estimates, not recognized words.','measuredWordAligned':False,'humanListeningAccepted':False,'productionApproved':False,'renderAuthorized':False,'videoEncoded':False}
(R/'inputs.json').write_text(json.dumps(r,indent=2)+'\n');print(json.dumps({'passed':True,'sourceBinding':binding,'voiceId':audio['voiceId'],'seconds':audio['durationSeconds']},indent=2))
