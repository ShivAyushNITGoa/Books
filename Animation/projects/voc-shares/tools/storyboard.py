"""Cuts anchored to aligned spoken words, not equal sentence subdivisions."""
from pathlib import Path
import json,math,re
P=Path(__file__).resolve().parents[1];n=json.loads((P/'narration.json').read_text());assert n.get('words'),'Run align-narration.py first'
# (word / exact occurrence, scene, shot variant, essential cue).
plan={
0:[(0,'modern',1,None),('tiny','stake',1,None)],
1:[(0,'ownership',1,None),('without','modern',2,None)],
2:[(0,'modern',0,None)],
3:[(0,'archive',1,None),('1600s','harbor',1,'1600s')],
4:[(0,'harbor',0,None),('entire','routes',0,None)],
5:[(0,'harbor',1,'VOC')],
6:[(0,'ledger',1,'1602'),('incredibly','spice',1,None)],
7:[(0,'yard',0,None),('ridiculously','ledger',1,None)],
8:[(0,'yard',1,None),('crews','crew',1,None),('supplies','cargo',1,None),('weapons','cannon',1,None),('months','voyage',0,None)],
9:[(0,'storm',1,None)],
10:[(0,'returns',0,None)],
11:[(0,'storm',1,None)],
12:[(0,'ledger',1,None),('wealthy','ledger',3,None),('fund','yard',1,None),('clever','subscription',1,None)],
13:[(0,'pool',0,None),('thousands','pool',0,None),('invest','subscription',1,None),('one','pool',1,None)],
14:[(0,'pool',2,None)],
15:[(0,'ledger',1,'VOC'),('raised','pool',2,None),('investors','subscription',1,None),('shares','ownership',2,None)],
16:[(0,'archive',1,None)],
17:[(0,'harbor',1,None),('entire','stake',0,None),('participate','ownership',2,None)],
18:[(0,'stake',1,None),('small','stake',2,None),('potentially','ledger',1,'Not guaranteed'),('profits','ledger',1,None)],
19:[(0,'market',1,None),('sell','transfer',1,None),('do','transfer',1,None)],
20:[(0,'market',0,None),('active','market',1,None),('shares','market',1,None),('Amsterdam','market',0,'Amsterdam')],
21:[(0,'market',2,None),('wealthy','ledger',1,None),('ships','yard',1,None)],
22:[(0,'market',1,None),('buy','transfer',1,None),('ownership','ownership',1,None),('massive','pool',1,None)],
23:[(0,'harbor',0,None),('enormous','routes',0,None),('trading','spice',1,None),('goods','cargo',1,None),('world','routes',1,None)],
24:[(0,'fort',1,None)],
25:[(0,'fort',0,None),('military','cannon',0,None),('controlled','fort',3,None),('exploited','labour',1,None),('protect','fort',2,None)],
26:[(0,'archive',1,None),('business','ledger',1,None)],
27:[(0,'routes',1,None),('trade','spice',1,None),('money','subscription',1,None),('power','fort',1,None),('connected','labour',1,None)],
28:[(0,'archive',1,None)],
29:[(0,'modern',0,None),('400','modern',0,'400+ years later'),('buy','modern',1,None),('market','modern',1,None)],
30:[(0,'modern',2,None),('financial','modern',1,None),('early','archive',1,None),('VOC','harbor',1,'VOC'),('shape','modern',1,None)],
31:[(0,'modern',1,None),('stock','modern',1,None),('remember','archive',1,None)],
32:[(0,'stake',1,None),('tiny','ownership',2,None),('giant','harbor',0,None),('history','archive',1,None),('centuries','modern',1,None)]}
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
  start=0 if pi==0 and i==0 else b['start'];end=compact[i+1]['start'] if i+1<len(compact) else (n['phrases'][pi+1]['start'] if pi+1<len(n['phrases']) else n['duration'])
  # Long statements get another authored insert/view at an actual word onset.
  split=[start];limit=1.8 if b['scene'] not in ['storm','fort','labour'] else 2.1
  while end-split[-1]>limit+.30:
   target=split[-1]+1.4;candidates=[w['start'] for w in ww if split[-1]+.7<w['start']<end-.65]
   if not candidates:break
   cut=min(candidates,key=lambda x:abs(x-target))
   if cut<=split[-1]:break
   split.append(cut)
  split.append(end)
  for k,(a,z) in enumerate(zip(split,split[1:])):
   shots.append(dict(id=f'{len(shots)+1:03}-{b["scene"]}',start=round(a,4),end=round(z,4),scene=b['scene'],variant=b['variant']+k,phrase=pi,cue=b['cue'] if k==0 else None,trigger=b['trigger'],label=b['scene'].replace('_',' ').title()))
# The date cue must not appear before the corresponding spoken date.
for shot in shots:
 if shot['cue']=='1602':shot['cueAt']=next(w['start'] for w in n['words'] if w['phrase']==6 and w['text'].strip(',.')=='1602')
# Continuous runs do not cut or restart action at their internal beat markers.
runId=-1
for i,s in enumerate(shots):
 if i==0 or s['scene']!=shots[i-1]['scene']:runId+=1
 s['run']=runId;s['transition']='continuous' if i and s['scene']==shots[i-1]['scene'] else 'matched-cut'
 if i and s['phrase'] in [3,12,24,29] and shots[i-1]['phrase']!=s['phrase'] and s['scene']!=shots[i-1]['scene']:s['transition']='chapter-dissolve';s['transitionDuration']=.18
(P/'storyboard.json').write_text(json.dumps(dict(title=n['title'],revision=3,duration=n['duration'],frames=math.ceil(n['duration']*24),shots=shots,anchors=anchors,pace='Word-triggered visual beats; continuous same-scene runs; motivated match cuts and four short chapter dissolves. No flash cuts or constant orbit.',timing='Acoustic aligned words; every primary visual trigger equals its corresponding spoken word onset.',limits='Acoustic alignment is model-based. Maps and actors are illustrative reconstructions.'),indent=2)+'\n')
print(len(shots),'shots;',len(anchors),'spoken-word anchors;',len(set(s['scene'] for s in shots)),'scene families; average',n['duration']/len(shots))
