#!/usr/bin/env python3
"""Full revised script -> explicit illustrated beats. Quiet times are NOT recognized words."""
from pathlib import Path
import array,hashlib,json,math,sys,wave
P=Path(__file__).resolve().parent;D=P.parents[1]/'deliveries/pneumatic-mail';DOC=P.parents[1]/'docs/productions/pneumatic-mail';DOC.mkdir(parents=True,exist_ok=True)
if (P/'visual-treatment.json').exists():
    raise SystemExit('This is the preserved R01 timing builder. R02 uses upgrade-depth-direction.py and must not be reset to flat direction; voice/timing are locked.')
script=json.loads((P/'script.json').read_text());a=json.loads((P/'audio-settings.json').read_text());vo=json.loads((D/'voice-preparation.json').read_text())
# Each paragraph has distinct implemented actions, not label-only scene substitutions.
# split marker is the first literal phrase of the next exact-text beat.
spec=[
 [('drop','dispatch','A LETTER.','A PIPE.','', 'Follow the envelope down from a hand into the receiving mouth; reveal the open carrier underneath.')],
 [('descend','cutaway','GOING','UNDERGROUND.','', 'Track the carrier down a vertical pipe below the street strata.'),('cross-city','cutaway','BENEATH','THE CITY.','travel beneath','Pan through the cutaway route under buildings; street traffic stays above.'),('pop-out','receiver','SPECIAL','DELIVERY.','and pop out','Follow the arriving cylinder into the padded receiving basket at a second station.')],
 [('no-boy','alternatives','NO DELIVERY','BOY.','','Show a messenger silhouette in a separate above-ground comparison panel.'),('no-bike','alternatives','NO BICYCLE.','NO TRAFFIC.','No bicycle.','Add a bicycle and road carriage; cross out these alternatives for the tube leg only.')],
 [('important','tube','VERY IMPORTANT','CORRESPONDENCE.','','Accelerate a sealed, brass-banded carrier along the tube with streamline parallax.')],
 [('not-fiction','evidence','NOT SCIENCE','FICTION.','','Fold a fanciful star card away to reveal a stamped physical letter and a real engineering-era terminal.')],
 [('three-cities','cities','THIS REALLY','HAPPENED.','','Reveal three architectural vignettes: London clock tower, Paris mansard roof, New York early skyline.')],
 [('name','mechanism','PNEUMATIC','MAIL.','','Reveal a cutaway carrier inside a straight pipe; the title is supported by real mechanical geometry.')],
 [('simple','mechanism','A CLEVER','PRESSURE TRICK.','','Show one sealed cylinder separating upstream air from downstream air.')],
 [('london','cities','LONDON.','CITY CONNECTIONS.','','Emphasize the clock tower and a tube joining two London postal buildings.'),('paris-ny','cities','PARIS.','NEW YORK.','Paris','Move emphasis to Paris then New York vignettes, with separate local links, never an intercity pipe.')],
 [('load','dispatch','LETTERS IN.','LID CLOSED.','','A worker guides a stack into an open carrier; the cap slides into its locking ring.')],
 [('compress','compressor','POWERED','BY AIR.','','A flywheel, piston and reservoir feed a valve; arrows show compressed-air flow.'),('launch','tube','READY. SET.','WHOOSH.','they sent','Release the cylinder into the horizontal tube with a restrained air rush.')],
 [('counter','dispatch','ONE MOMENT:','THE COUNTER.','','Show the addressed letter beside a tube terminal, clock and sorting shelf.')],
 [('dark-race','tube','NEXT MOMENT:','UNDER THE STREET.','','Follow the carrier past bolted pipe sections in a dark underground service gallery.')],
 [('why','street','WHY GO','UNDERGROUND?','','Pull from a post-office doorway into a crowded street; a waiting message is foregrounded.')],
 [('growth','street','BIGGER CITIES.','BUSIER STREETS.','','Add more building silhouettes and a dense line of period carts.'),('urgent','street','URGENT MAIL.','ORDINARY TRAFFIC.','and urgent','Hold the sealed urgent letter against a ticking clock while the carts crawl.')],
 [('engineer','blueprint','AN UNUSUAL','SOLUTION.','','A drafting hand draws a route from sorting office A to B on graph paper.')],
 [('below','cutaway','TOO SLOW ABOVE?','GO BELOW.','','Tilt down through the road to reveal an unobstructed tube beneath the carriage wheels.')],
 [('paris-scale','map','PARIS TOOK','IT FURTHER.','','A schematic Seine ribbon and neighborhood blocks resolve around the first linked stations.')],
 [('hundreds','map','HUNDREDS OF','KILOMETRES.','','Branch the drawn network outward across Paris; never imply that the entire route is a single straight tube.'),('stations','map','STATION TO','STATION.','connecting','Light the station nodes one after another; show a carrier moving along one link at a time.')],
 [('arrive','sorting','ARRIVE.','OPEN.','','A metal carrier rolls into a cradle, its lid opens and a worker lifts out the letters.'),('sort','sorting','SORT.','REDIRECT.','sort them,','Letters fan into labeled pigeonholes; a new bundle is selected for the next connection.'),('onward','sorting','LOAD AGAIN.','SEND ONWARD.','and send','The chosen bundle enters another carrier and moves toward a different outgoing pipe.')],
 [('network','map','AN UNDERGROUND','MESSAGE NETWORK.','','Trace a physical path through station nodes, with pauses at each transfer.')],
 [('no-wifi','analogy','NO WI-FI.','NO SCREEN.','','Cross out a small wireless icon and a screen in a clearly marked modern comparison inset.')],
 [('inbox','tube','YOUR INBOX?','A METAL CYLINDER.','','A cutaway window briefly reveals folded letters inside the travelling carrier; not floating digital data.')],
 [('imperfect','jam','ONE SMALL','COMPLICATION…','','The carrier approaches a curved tube joint with a loose maintenance bracket.')],
 [('stuck','jam','SOMETIMES:','STUCK.','','Stop the carrier visibly at the bend; air streamlines continue, but no magical self-routing occurs.'),('repair','repair','PIPES NEED','REPAIRS.','Pipes needed','A worker opens a service hatch and uses a spanner at the bolted flange.'),('air-plant','compressor','IT NEEDS','AIR POWER.','And the whole','Return to the belt-driven blower, pressure dial and valve; motion depends on the machinery.')],
 [('adventure','jam','A LITTLE','UNDERGROUND DETOUR.','','Use a playful route-loop annotation beside the stalled cylinder; a spanner points to the actual maintenance need, not a historical route claim.')],
 [('decades','decades','NOT JUST','A GIMMICK.','','Calendar leaves turn while three postal stations continue exchanging physical carriers.')],
 [('motor','replacement','THE WORLD','MOVED ON.','','A postal motor van drives above the quiet tube.'),('services','replacement','NEW WAYS','TO DELIVER.','improved postal','A sorted mail tray and dispatch timetable replace the narrow carrier capacity.'),('communications','replacement','FASTER','COMMUNICATION.','and modern','A telephone receiver and fax-like page appear as alternatives, not literal data travelling through tubes.')],
 [('close','closure','ONE BY ONE,','THEY CLOSED.','','Extinguish local postal-network nodes and close a valve; qualify that modern building systems still exist.')],
 [('tap','phone','TODAY:','ONE TAP.','','A finger taps an unbranded phone; a message bubble crosses a simplified world diagram.')],
 [('century','comparison','A CENTURY','BEFORE THE TAP.','','Match the phone bubble to a paper envelope at a historical tube terminal.'),('across-city','cutaway','QUICK ACROSS','A CITY.','engineers had','Follow the same envelope inside its sealed carrier between two stations; full delivery was not literally instantaneous.')],
 [('pipes','pipe-build','A FEW KILOMETRES','OF PIPES…','','Bolt together repeated pipe sections into a compact city cutaway.')],
 [('air-finale','compressor','A LOT OF','COMPRESSED AIR…','','Let the pressure dial rise safely as the piston feeds the final dispatch.')],
 [('determined','final','AND A VERY','DETERMINED LETTER.','','The hero carrier arrives in its basket; a worker opens it to reveal the stamped envelope. Finish on the physical message, not a generic end card.')]
]
assert len(spec)==len(script)
# 10ms amplitude windows, ordered pause fit constrained by known clip boundaries.
with wave.open(str(D/a['wav']),'rb') as w:
 energies=[]
 while raw:=w.readframes(480):
  x=array.array('h',raw)
  if sys.byteorder!='little':x.byteswap()
  energies.append(math.sqrt(sum(v*v for v in x)/len(x))/32768)
quiet=[];start=None
for i,e in enumerate(energies+[1]):
 if e<.008 and start is None:start=i
 elif e>=.008 and start is not None:
  if i-start>=10:quiet.append([start*.01,min(a['durationSeconds'],i*.01)])
  start=None
para={};associations=[]
for part in vo['parts']:
 ix=part['scriptIndices'];lo=part['assemblyStartSeconds']/1.1;hi=min(a['durationSeconds'],(part['assemblyStartSeconds']+part['durationSeconds'])/1.1)
 weights=[len(script[i])+12 for i in ix];total=sum(weights);cum=0;targets=[]
 for weight in weights[:-1]:cum+=weight;targets.append(lo+(hi-lo)*cum/total)
 candidates=[q[1]-.055 for q in quiet if lo+.2<q[1]<hi-.12];previous={-1:(0,[])}
 for target in targets:
  nxt={}
  for j,t in enumerate(candidates):
   choices=[(cost+(t-target)**2,path+[t]) for k,(cost,path) in previous.items() if k<j and (k<0 or t-candidates[k]>.38)]
   if choices:nxt[j]=min(choices,key=lambda v:v[0])
  assert nxt,'Insufficient quiet intervals; do not invent recognized speech boundaries';previous=nxt
 starts=[lo]+min(previous.values(),key=lambda v:v[0])[1]
 for j,i in enumerate(ix):
  para[i]=[starts[j],starts[j+1] if j+1<len(starts) else hi]
  associations.append({'scriptIndex':i,'startSeconds':para[i][0],'endSeconds':para[i][1],'method':'known clip + ordered nearby quiet intervals fitted to character-weighted expectations; not recognized words'})
shots=[];coverage=[]
for i,rows in enumerate(spec):
 text=script[i];bounds=[0]+[text.index(r[4]) for r in rows[1:]]+[len(text)];assert bounds==sorted(set(bounds))
 for j,(mode,kind,h1,h2,_,action) in enumerate(rows):
  c0,c1=bounds[j:j+2];lo,hi=para[i]
  # Reading/action floor inside an inferred paragraph only; not recognized-word timing.
  floor=min(.85,(hi-lo)/len(rows)*.7);fraction=(j*floor+max(0,hi-lo-len(rows)*floor)*c0/len(text))/(hi-lo)
  f=round((lo+(hi-lo)*fraction)*30)
  if not shots:f=0
  beat={'beatId':f'p{i:02d}-b{j+1}','paragraphIndex':i,'charStart':c0,'charEnd':c1,'text':text[c0:c1],'mode':mode,'kind':kind}
  coverage.append(beat)
  caution='Illustrative city-local postal network, not an exact route map, common design or measured speed.'
  if kind=='cities':caution='Separate systems and eras; London small message tubes are not electric Mail Rail or large pneumatic railway cars.'
  if kind in ['mechanism','compressor']:caution='Simplified pressure-difference explanation. Historical systems used pressure and/or suction; no claimed universal piston layout.'
  if kind in ['alternatives','phone','comparison','closure']:caution='No street courier only for this station-to-station leg. Last-mile workers remained; pneumatic systems still exist in buildings today.'
  if kind=='map':caution='Paris: hundreds of kilometres supported; routes are schematic, not a surveyed historical map. Human sorting at stations.'
  if kind=='cutaway':caution='Exaggerated depth and speed for legibility. Fast transport between stations, not literal instant door-to-door delivery.'
  shots.append({**beat,'id':str(len(shots)+1).zfill(3),'startFrame':f,'headingLines':[h1,h2],'framing':h1+' '+h2,'cueIn':beat['text'].strip(),'cueOut':beat['text'].strip(),'visualAction':action,'factualCaution':caution,'timingEvidence':'editorial pause-fitted paragraph + character-weighted beat estimate with 0.85s action/reading floor where possible; not word aligned','transitionOut':'Motivated cut at plate change; shared uninterrupted camera within each connected plate.'})
for i,s in enumerate(shots):
 s['endFrame']=shots[i+1]['startFrame'] if i+1<len(shots) else a['durationFrames'];assert s['endFrame']-s['startFrame']>=9,(s['id'],s['endFrame']-s['startFrame'])
tracks=[];idx=0
while idx<len(shots):
 end=idx+1
 while end<len(shots) and shots[end]['kind']==shots[idx]['kind']:end+=1
 members=shots[idx:end];k=len(tracks);first,last=members[0]['startFrame'],members[-1]['endFrame'];push=k%3!=1
 cs={'cx':.486 if k%2 else .514,'cy':.505,'zoom':1.025 if push else 1.105,'rollDeg':0};ce={'cx':.514 if k%2 else .486,'cy':.485,'zoom':1.105 if push else 1.025,'rollDeg':0}
 tr={'id':f'track-{k+1:02d}','startFrame':first,'endFrame':last,'keys':[{'u':0,**cs},{'u':1,**ce}],'interpolation':'single absolute-frame pan/log-zoom; no per-shot stop or restart'};tracks.append(tr)
 for s in members:s['camera']={'space':'540x960 oversized planar plate','sharedTrack':tr,'keys':tr['keys']}
 idx=end
project={'schemaVersion':1,'id':'pneumatic-mail','style':'canvas-2d','fps':30,'width':540,'height':960,'durationFrames':a['durationFrames'],'voice':None,'words':None,'shots':[{k:s[k] for k in ['id','startFrame','endFrame']} for s in shots]}
plan={'kind':'pneumatic-mail-complete-revised-script-direction','revision':1,'shots':shots,'fullScriptParagraphs':len(script),'explicitStoryBeats':len(coverage),'cameraTracks':len(tracks),'continuousSamePlateJoins':len(shots)-len(tracks),'measuredWordAligned':False,'humanApproved':False,'renderAuthorized':False}
for file,data in [(P/'project.json',project),(P/'storyboard.json',plan),(DOC/'direction-plan.json',plan),(P/'story-coverage.json',{'paragraphs':len(script),'beats':coverage,'exactTextPartition':True,'measuredWordAligned':False}),(P/'camera-continuity.json',{'tracks':tracks,'policy':'Continuous absolute-frame camera across connected shots, monotone log-zoom; no reset at shot boundaries.'}),(P/'timing-provenance.json',{'kind':'inferred-editorial-pause-associations','audioSHA256':a['masterSHA256'],'quietThresholdRMS':.008,'minimumQuietSeconds':.10,'quietIntervals':quiet,'paragraphAssociations':associations,'measuredWordAligned':False,'humanListeningAccepted':False,'limits':'Amplitude intervals measured; all text associations and beat boundaries estimated, constrained by known generated clip joins.'})]:file.write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
(P/'shot-plan.js').write_text('// Complete second supplied script. Estimated timing, not recognized words.\nexport const shots='+json.dumps(shots,indent=2,ensure_ascii=False)+';\n')
print(json.dumps({'shots':len(shots),'paragraphs':len(script),'frames':a['durationFrames'],'seconds':a['durationSeconds'],'tracks':len(tracks),'continuousJoins':len(shots)-len(tracks),'shortestShotFrames':min(s['endFrame']-s['startFrame'] for s in shots),'quietIntervals':len(quiet)},indent=2))
