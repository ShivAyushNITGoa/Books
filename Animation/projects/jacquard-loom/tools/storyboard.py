"""Cuts anchored to aligned spoken words, not equal sentence subdivisions."""
from pathlib import Path
import json,math,re
P=Path(__file__).resolve().parents[1];n=json.loads((P/'narration.json').read_text());assert n.get('words'),'Run align-narration.py first'
# (word / exact occurrence, scene, shot variant, essential cue).
plan={
0:[(0,'fabric',0,None),('computer','fabric',1,None)],
1:[('machine','loom',0,None)],
2:[(0,'loom',1,None)],
3:[(0,'inventor',0,None),('French','inventor',1,None),('weaving','inventor',2,None),('instructions','inventor',3,None)],
4:[(0,'inventor',4,None),('Jacquard','inventor',5,'THE JACQUARD LOOM')],
5:[(0,'head',0,None)],
6:[(0,'threads',0,None),('every','threads',1,None)],
7:[(0,'head',1,None),('unusual','head',2,None)],
8:[(0,'cards',0,'PUNCH CARDS')],
9:[(0,'cards',1,None),('holes','cards',2,None)],
10:[(0,'cards',3,None),('row','cards',4,'1 CARD = 1 ROW')],
11:[(0,'cards',5,None),('pins','cards',6,None)],
12:[(0,'reader',0,None),('pin','reader',1,None),('thread','reader',2,None)],
13:[(0,'reader',3,None),('thread','reader',4,None)],
14:[(0,'threads',2,None),('raise','threads',3,None)],
15:[(0,'weave',0,None),('different','weave',1,None),('patterns','weave',2,'NEW CARDS, NEW PATTERN')],
16:[(0,'inventor',6,None)],
17:[(0,'journey',0,None)],
18:[(0,'babbage',0,None),('Charles','babbage',1,'CHARLES BABBAGE'),('cards','babbage',2,None)],
19:[(0,'engine',0,None),('Analytical','engine',1,'THE ANALYTICAL ENGINE'),('programmable','engine',2,None)],
20:[(0,'ada',0,None),('Ada','ada',1,'ADA LOVELACE')],
21:[(0,'notes',0,None),('algebraical','notes',1,None),('Jacquard','notes',2,None)],
22:[(0,'engine',3,None)],
23:[(0,'engine',4,None),('programming','engine',5,None),('wasn\'t','portrait',0,None)],
24:[(0,'portrait',1,'WOVEN BY 24,000 CARDS')],
25:[(0,'digital',0,None),('technology','digital',1,None)],
26:[(0,'digital',2,None),('unexpected','digital',3,None)],
27:[(0,'digital',4,None),('AnimationJsx','digital',5,None)]}
shots=[];anchors=[]
def clean(w):return re.sub(r"[^a-z0-9']",'',w.lower())
def guard_runs(compact):
 runs=[];i=0
 while i<len(compact):
  j=i
  while j<len(compact) and compact[j]['scene']==compact[i]['scene']:j+=1
  runs.append([i,j]);i=j
 for k,(a,z) in enumerate(runs):
  start=compact[a]['start'];end=compact[z]['start'] if z<len(compact) else start+.9
  dur=end-start
  if dur>=.55 or len(runs)==1:continue
  if k>0 and (k+1>=len(runs) or (runs[k-1][1]-runs[k-1][0])>=(runs[k+1][1]-runs[k+1][0])):
   for q in range(a,z):compact[q]['scene']=compact[runs[k-1][0]]['scene'];compact[q]['variant']+=1
  elif k+1<len(runs):
   for q in range(a,z):compact[q]['scene']=compact[runs[k+1][0]]['scene'];compact[q]['variant']+=1
 return compact
for pi,p in enumerate(n['phrases']):
 ww=[w for w in n['words'] if w['phrase']==pi];beats=[]
 for trigger,scene,variant,cue in plan[pi]:
  wi=trigger if isinstance(trigger,int) else next(i for i,w in enumerate(ww) if clean(w['text'])==clean(trigger))
  at=ww[wi]['start'];beats.append(dict(start=at,scene=scene,variant=variant,cue=cue,phrase=pi,trigger=ww[wi]['text'],wordIndex=wi))
 # Authored beats follow spoken order: the plan may list triggers out of
 # order, but cuts must be monotonic in time.
 beats.sort(key=lambda b:b['start'])
 # Avoid flash cuts below half a second: consolidate redundant same-subject
 # beats, keeping the precise important noun's onset when it changes subject.
 compact=[]
 for b in beats:
  if compact and b['start']-compact[-1]['start']<.48 and compact[-1]['scene']==b['scene']:
   if b['cue']:compact[-1]['cue']=b['cue']
   continue
  compact.append(b)
 compact=guard_runs(compact)
 # Anchors derive from the guarded beat list so each anchor's scene always
 # matches the shot that contains its spoken word onset.
 for b in compact:anchors.append(dict(time=b['start'],scene=b['scene'],phrase=pi,trigger=b['trigger'],wordIndex=b['wordIndex']))
 for i,b in enumerate(compact):
  # The phrase's first beat always owns the phrase boundary, even when its
  # authored trigger is a later word; no spoken words are left uncovered.
  start=(0 if pi==0 else n['phrases'][pi]['start']) if i==0 else b['start'];end=compact[i+1]['start'] if i+1<len(compact) else (n['phrases'][pi+1]['start'] if pi+1<len(n['phrases']) else n['duration'])
  # Long statements get another authored insert/view at an actual word onset.
  split=[start];limit=1.30 if b['scene'] not in ['reader','weave','engine','digital','loom','journey','inventor','portrait','notes'] else 1.55
  while end-split[-1]>limit+.30:
   target=split[-1]+1.4;candidates=[w['start'] for w in ww if split[-1]+.7<w['start']<end-.65]
   if not candidates:break
   cut=min(candidates,key=lambda x:abs(x-target))
   if cut<=split[-1]:break
   split.append(cut)
  split.append(end)
  for k,(a,z) in enumerate(zip(split,split[1:])):
   s=dict(id=f'{len(shots)+1:03}-{b["scene"]}',start=round(a,4),end=round(z,4),scene=b['scene'],variant=b['variant']+k,phrase=pi,cue=b['cue'] if k==0 else None,trigger=b['trigger'],label=b['scene'].replace('_',' ').title())
   if k==0 and b['cue']:s['cueAt']=b['start']
   shots.append(s)
# A science cue must never appear before its corresponding spoken words.
for shot in shots:
 if shot.get('cue'):assert shot['cueAt']>=n['phrases'][shot['phrase']]['start']-.001
# Continuous runs do not cut or restart action at their internal beat markers.
runId=-1
for i,s in enumerate(shots):
 if i==0 or s['scene']!=shots[i-1]['scene']:runId+=1
 s['run']=runId;s['transition']='continuous' if i and s['scene']==shots[i-1]['scene'] else 'matched-cut'
 if i and s['phrase'] in [17] and shots[i-1]['phrase']!=s['phrase'] and s['scene']!=shots[i-1]['scene']:s['transition']='chapter-dissolve';s['transitionDuration']=.18
(P/'storyboard.json').write_text(json.dumps(dict(title=n['title'],revision=1,duration=n['duration'],frames=math.ceil(n['duration']*24),shots=shots,anchors=anchors,pace='Fast word-triggered visual beats; continuous same-scene runs with tight inserts; motivated match cuts and three short chapter dissolves. No flash cuts below half a second and no constant orbit.',timing='Acoustic aligned words; every primary visual trigger equals its corresponding spoken word onset.',limits='Acoustic alignment is model-based. The airliner, cabin, landscape, window cutaway and myth cards are stylized teaching models, not engineering drawings.'),indent=2)+'\n')
print(len(shots),'shots;',len(anchors),'spoken-word anchors;',len(set(s['scene'] for s in shots)),'scene families; average',n['duration']/len(shots))
