"""VO08 storyboard: word-triggered shots over the replacement narration.

Mirrors the revision-08 film's chapter flow on the house world:
glacier bleeding -> falls stain -> aerial valleys -> Taylor Glacier ->
subglacial reservoir/salt -> rust at the falls -> microbial dome ->
hidden world -> closing pull. Writes storyboard-vo08.json (chrome passed
through from narration-vo08.json).
"""
from pathlib import Path
import json, math, re
P = Path(__file__).resolve().parents[1]
n = json.loads((P / 'narration-vo08.json').read_text())
words = n['words']
# (word / exact occurrence, scene, shot variant, cue) per phrase.
plan = {
0:[(0,'glacier',0,None),('bleeding','glacier',1,None)],
1:[('wall','glacier',0),('spreading','falls',0),('wound','falls',1)],
2:[(0,'falls',0,None),('horror','falls',1,None)],
3:[('strangest','falls',0,None),('volcano','falls',1,None),('beneath','glacier',2,None)],
4:[(0,'aerial',0,None)],
5:[('lies','aerial',0,None),('Taylor','glacier',0,None)],
6:[(0,'falls',0,None)],
7:[('years','falls',0,None),('impossible','falls',1,None)],
8:[(0,'sub',0,None)],
9:[(0,'sub',0,None),('iron','sub',1,'RICH IN IRON')],
10:[('ancient','sub',0,None),('seawater','sub',1,None),('valley','sub',2,None)],
11:[('advanced','sub',0,None),('isolating','sub',1,None)],
12:[('somehow','sub',0,None),('liquid','sub',1,None)],
13:[(0,'sub',0,None),('coldest','sub',1,None)],
14:[(0,'sub',0,None),('salt','sub',1,None)],
15:[('lowers','sub',0,'SALT LOWERS THE FREEZING POINT'),('brine','sub',1,None),('liquid','sub',2,None)],
16:[('escapes','falls',0,None),('incredible','falls',1,None)],
17:[(0,'falls',0,None),('oxygen','falls',1,'IRON + OXYGEN = RUST')],
18:[(0,'falls',0,None),('particles','falls',1,None)],
19:[('chemistry','falls',0,None),('rust','falls',1,None)],
20:[('stains','falls',0,None),('reddish','falls',1,None)],
21:[(0,'falls',0,None)],
22:[('stranger','sub',0,None)],
23:[(0,'micro',0,None),('microorganisms','micro',1,None)],
24:[('survive','micro',0,None),('sunlight','micro',1,'LIFE WITHOUT SUNLIGHT'),('sulfur','micro',2,None)],
25:[(0,'micro',0,None)],
26:[(0,'micro',0,None)],
27:[('looks','micro',0,None),('window','micro',1,None)],
28:[(0,'sub',0,None),('chemistry','sub',1,None)],
29:[(0,'falls',0,None)],
30:[(0,'aerial',0,None),('underneath','aerial',1,None)]}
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
 ww=words[p['wordStart']:p['wordEnd']];beats=[]
 for trigger,scene,variant,cue in [tuple(list(b)+[None]*(4-len(b))) for b in plan[pi]]:
  wi=trigger if isinstance(trigger,int) else next(i for i,w in enumerate(ww) if clean(w['text'])==clean(trigger))
  at=ww[wi]['start'];beats.append(dict(start=at,scene=scene,variant=variant,cue=cue,phrase=pi,trigger=ww[wi]['text'],wordIndex=wi))
 beats.sort(key=lambda b:b['start'])
 compact=[]
 for b in beats:
  if compact and b['start']-compact[-1]['start']<.48 and compact[-1]['scene']==b['scene']:
   if b['cue']:compact[-1]['cue']=b['cue']
   continue
  compact.append(b)
 compact=guard_runs(compact)
 for b in compact:anchors.append(dict(time=b['start'],scene=b['scene'],phrase=pi,trigger=b['trigger'],wordIndex=b['wordIndex']))
 for i,b in enumerate(compact):
  start=(0 if pi==0 else n['phrases'][pi]['start']) if i==0 else b['start']
  end=compact[i+1]['start'] if i+1<len(compact) else (n['phrases'][pi+1]['start'] if pi+1<len(n['phrases']) else n['duration'])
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
for shot in shots:
 if shot.get('cue'):assert shot['cueAt']>=n['phrases'][shot['phrase']]['start']-.001
runId=-1
for i,s in enumerate(shots):
 if i==0 or s['scene']!=shots[i-1]['scene']:runId+=1
 s['run']=runId;s['transition']='continuous' if i and s['scene']==shots[i-1]['scene'] else 'matched-cut'
 if i and s['phrase'] in [4,9,18,23] and shots[i-1]['phrase']!=s['phrase'] and s['scene']!=shots[i-1]['scene']:
  s['transition']='chapter-dissolve';s['transitionDuration']=.18
story=dict(title=n['title'],revision=1,duration=n['duration'],frames=math.ceil(n['duration']*24),
 shots=shots,anchors=anchors,chrome=n['chrome'],
 pace='Word-triggered beats mirroring the revision-08 chapter flow (00 THE BLEEDING, 01 THE DISCOVERY, 02 THE WATER BELOW, 03 THE RUST, 04 THE HIDDEN WORLD) on the connected house world.',
 timing='Acoustic aligned words of the replacement takes; every primary visual trigger equals its spoken word onset.',
 limits='Acoustic alignment is model-based. The house world is a stylized teaching model echoing the original film, not a copy of its pixels.')
(P/'storyboard-vo08.json').write_text(json.dumps(story,indent=2)+'\n')
print(len(shots),'shots;',len(anchors),'anchors;',len(set(s['scene'] for s in shots)),'scene families; avg',round(n['duration']/len(shots),3))
