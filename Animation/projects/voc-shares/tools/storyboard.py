from pathlib import Path
import json,math
P=Path(__file__).resolve().parents[1];n=json.loads((P/'narration.json').read_text());shots=[]
labels={'modern':'A tiny piece. A very long history.','ownership':'Small stakes. Shared enterprise.','harbor':'Amsterdam • early 1600s','yard':'Crews. Cargo. Capital. Risk.','storm':'Returns were never guaranteed','ledger':'Investment recorded in company books','market':'Amsterdam • a market for ownership','spice':'Spices drove the trade','routes':'Long-distance commercial networks','fort':'Commercial power. Human cost.','archive':'A receipt is not a bearer share'}
for i,p in enumerate(n['phrases']):
 start=0 if i==0 else p['start'];end=n['phrases'][i+1]['start'] if i+1<len(n['phrases']) else n['duration'];count=max(1,math.ceil((end-start)/2.15))
 for k in range(count):
  scene=p['scene'];variant=k%3
  # Intercut supporting actions inside long clauses, not arbitrary image changes.
  if i==8:scene=['yard','spice','routes'][k%3]
  if i==12:scene=['ledger','yard','ledger'][k%3]
  if i==18:scene=['ownership','ledger','ownership'][k%3]
  if i==23:scene=['routes','spice','harbor'][k%3]
  if i==25:scene='fort';variant=k%3
  if i==27:scene=['fort','ledger','fort'][k%3]
  if i==30:scene=['archive','market','modern'][k%3]
  if i==32:scene=['harbor','archive','modern'][k%3]
  shots.append(dict(id=f'{len(shots)+1:03}-{scene}',start=round(start+k*(end-start)/count,4),end=round(start+(k+1)*(end-start)/count,4),scene=scene,variant=variant,phrase=i,label=labels[scene]))
(P/'storyboard.json').write_text(json.dumps(dict(title=n['title'],duration=n['duration'],frames=math.ceil(n['duration']*24),shots=shots,pace='Narration-led hard cuts averaging approximately two seconds; restrained push/track per shot. No constant orbit.',limits='Sentence and caption subdivisions are silence-assisted estimates, not forced alignment. Maps, characters, ledgers and ships are original illustrative reconstructions.'),indent=2)+'\n')
print(len(shots),'shots; average',n['duration']/len(shots))
