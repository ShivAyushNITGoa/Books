"""Cuts anchored to aligned spoken words, not equal sentence subdivisions."""
from pathlib import Path
import json,math,re
P=Path(__file__).resolve().parents[1];n=json.loads((P/'narration.json').read_text());assert n.get('words'),'Run align-narration.py first'
# (word / exact occurrence, scene, shot variant, essential cue).
plan={
0:[(0,'airport',0,None)],
1:[(0,'airport',1,None),('hundreds','airport',2,None)],
2:[('runway','airport',3,None),('launch','airport',4,None)],
3:[(0,'airport',1,None)],
4:[(0,'fan',0,None),('simple','fan',1,None)],
5:[('pump','intake',0,None),('fuel','intake',1,None),('fast-moving','intake',2,None)],
6:[(0,'intake',2,None)],
7:[(0,'fan',0,None),('huge','fan',1,None),('air','intake',0,None)],
8:[(0,'compressor',0,None),('core','compressor',1,None),('squeeze','compressor',2,None)],
9:[(0,'combustor',0,None)],
10:[('fuel','combustor',1,None),('ignited','combustor',2,'ignition')],
11:[('gases','combustor',0,None),('rush','turbine',1,None)],
12:[('spin','turbine',0,None),('turbines','turbine',1,None),('power','compressor',0,None)],
13:[(0,'newton',0,None)],
14:[('backward','newton',1,None),('forward','newton',2,None)],
15:[('called','newton',0,"NEWTON'S THIRD LAW OF MOTION"),('Third','newton',1,None)],
16:[(0,'bypass',0,None),('trick','bypass',1,None)],
17:[('fan','bypass',2,'HIGH-BYPASS TURBOFAN'),('around','bypass',0,None),('additional','bypass',1,None)],
18:[('burning','bypass',2,None),('work','bypass',0,None)],
19:[(0,'thrust',0,None),('thrust','thrust',1,None),('enormous','thrust',2,None)],
20:[(0,'fan',0,None),('roar','fan',1,None)],
21:[(0,'sky',0,None),('powerful','sky',1,None),('built','sky',2,None)]}
shots=[];anchors=[]
def clean(w):return re.sub(r"[^a-z0-9']",'',w.lower())
for pi,p in enumerate(n['phrases']):
 ww=[w for w in n['words'] if w['phrase']==pi];beats=[]
 for trigger,scene,variant,cue in plan[pi]:
  wi=trigger if isinstance(trigger,int) else next(i for i,w in enumerate(ww) if clean(w['text'])==clean(trigger))
  at=ww[wi]['start'];beats.append(dict(start=at,scene=scene,variant=variant,cue=cue,phrase=pi,trigger=ww[wi]['text'],wordIndex=wi))
  anchors.append(dict(time=at,scene=scene,phrase=pi,trigger=ww[wi]['text'],wordIndex=wi))
 # Avoid flash cuts below half a second: consolidate redundant same-subject
 # beats, keeping the precise important noun's onset when it changes subject.
 compact=[]
 for b in beats:
  if compact and b['start']-compact[-1]['start']<.48 and compact[-1]['scene']==b['scene']:
   if b['cue']:compact[-1]['cue']=b['cue']
   continue
  compact.append(b)
 for i,b in enumerate(compact):
  # The phrase's first beat always owns the phrase boundary, even when its
  # authored trigger is a later word; no spoken words are left uncovered.
  start=(0 if pi==0 else n['phrases'][pi]['start']) if i==0 else b['start'];end=compact[i+1]['start'] if i+1<len(compact) else (n['phrases'][pi+1]['start'] if pi+1<len(n['phrases']) else n['duration'])
  # Long statements get another authored insert/view at an actual word onset.
  split=[start];limit=1.8 if b['scene'] not in ['sky','newton'] else 2.1
  while end-split[-1]>limit+.30:
   target=split[-1]+1.4;candidates=[w['start'] for w in ww if split[-1]+.7<w['start']<end-.65]
   if not candidates:break
   cut=min(candidates,key=lambda x:abs(x-target))
   if cut<=split[-1]:break
   split.append(cut)
  split.append(end)
  for k,(a,z) in enumerate(zip(split,split[1:])):
   shots.append(dict(id=f'{len(shots)+1:03}-{b["scene"]}',start=round(a,4),end=round(z,4),scene=b['scene'],variant=b['variant']+k,phrase=pi,cue=b['cue'] if k==0 else None,trigger=b['trigger'],label=b['scene'].replace('_',' ').title()))
# The law cue must not appear before the corresponding spoken words.
for shot in shots:
 if shot['cue']=="NEWTON'S THIRD LAW OF MOTION":shot['cueAt']=next(w['start'] for w in n['words'] if w['phrase']==15 and w['text'].strip(',.')=="Newton's")
# Continuous runs do not cut or restart action at their internal beat markers.
runId=-1
for i,s in enumerate(shots):
 if i==0 or s['scene']!=shots[i-1]['scene']:runId+=1
 s['run']=runId;s['transition']='continuous' if i and s['scene']==shots[i-1]['scene'] else 'matched-cut'
 if i and s['phrase'] in [7,13,19] and shots[i-1]['phrase']!=s['phrase'] and s['scene']!=shots[i-1]['scene']:s['transition']='chapter-dissolve';s['transitionDuration']=.18
(P/'storyboard.json').write_text(json.dumps(dict(title=n['title'],revision=1,duration=n['duration'],frames=math.ceil(n['duration']*24),shots=shots,anchors=anchors,pace='Word-triggered visual beats; continuous same-scene runs; motivated match cuts and three short chapter dissolves. No flash cuts or constant orbit.',timing='Acoustic aligned words; every primary visual trigger equals its corresponding spoken word onset.',limits='Acoustic alignment is model-based. Aircraft, engine cutaway and physics demos are stylized teaching illustrations, not engineering drawings.'),indent=2)+'\n')
print(len(shots),'shots;',len(anchors),'spoken-word anchors;',len(set(s['scene'] for s in shots)),'scene families; average',n['duration']/len(shots))
