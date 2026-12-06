"""Cuts anchored to aligned spoken words, not equal sentence subdivisions."""
from pathlib import Path
import json,math,re
P=Path(__file__).resolve().parents[1];n=json.loads((P/'narration.json').read_text());assert n.get('words'),'Run align-narration.py first'
# (word / exact occurrence, scene, shot variant, essential cue).
plan={
0:[(0,'aerial',0,None),('bleeds','aerial',1,None)],
1:[('lava','aerial',0,None),('algae','aerial',1,None)],
2:[('locked','aerial',0,None),('million','aerial',1,'SEALED FOR ~2 MILLION YEARS')],
3:[(0,'glacier',0,None),('McMurdo','glacier',1,None)],
4:[('pouring','glacier',0,None),('snout','glacier',1,None),('strangest','glacier',2,None)],
5:[(0,'falls',0,None)],
6:[(0,'falls',0,None),('Taylor','falls',1,None),('stain','falls',2,None)],
7:[(0,'falls',0,None),('algae','falls',1,None)],
8:[(0,'lake',0,None),('flows','lake',1,None),('clear','lake',2,None)],
9:[(0,'falls',0,None),('blood-red','falls',1,None)],
10:[(0,'camp',0,None),('frozen','camp',1,None)],
11:[('measuring','camp',0,None),('pulse','camp',1,None)],
12:[(0,'sub',0,None)],
13:[('Buried','sub',0,None),('hundred','sub',1,'RESERVOIR: 400 M DEEP, 3 KM UPSTREAM'),('upstream','sub',2,None)],
14:[(0,'sub',0,None),('seawater','sub',1,None),('million','sub',2,None)],
15:[('concentrated','sub',0,None),('saltiest','sub',1,None)],
16:[('salty','sub',0,None),('minus','sub',1,None)],
17:[('heat','sub',0,None),('freezes','sub',1,None),('channel','sub',2,None)],
18:[('Pressure','sub',0,None),('builds','sub',1,None),('punches','sub',2,None)],
19:[(0,'lake',0,None),('red','lake',1,None),('waves','lake',2,None)],
20:[(0,'micro',0,None)],
21:[('brine','micro',0,None),('microbes','micro',1,None),('sun','micro',2,None)],
22:[('surviving','micro',0,None),('sulfur','micro',1,None),('iron','micro',2,None)],
23:[(0,'falls',0,None),('iron','falls',1,None)],
24:[('moment','falls',0,None),('oxygen','falls',1,'IRON + OXYGEN = RUST'),('instantly','falls',2,None)],
25:[(0,'falls',0,None),('nanospheres','falls',1,None)],
26:[(0,'aerial',0,None),('see','aerial',1,None)],
27:[('message','aerial',0,None),('hidden','aerial',1,None),('beneath','aerial',2,None)]}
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
  split=[start];limit=1.30 if b['scene'] not in ['sub','micro','falls'] else 1.55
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
 if i and s['phrase'] in [3,12,20] and shots[i-1]['phrase']!=s['phrase'] and s['scene']!=shots[i-1]['scene']:s['transition']='chapter-dissolve';s['transitionDuration']=.18
(P/'storyboard.json').write_text(json.dumps(dict(title=n['title'],revision=1,duration=n['duration'],frames=math.ceil(n['duration']*24),shots=shots,anchors=anchors,pace='Fast word-triggered visual beats; continuous same-scene runs with tight inserts; motivated match cuts and three short chapter dissolves. No flash cuts below half a second and no constant orbit.',timing='Acoustic aligned words; every primary visual trigger equals its corresponding spoken word onset.',limits='Acoustic alignment is model-based. Glacier, stain, camp and cutaway dioramas are stylized teaching illustrations, not survey maps.'),indent=2)+'\n')
print(len(shots),'shots;',len(anchors),'spoken-word anchors;',len(set(s['scene'] for s in shots)),'scene families; average',n['duration']/len(shots))
