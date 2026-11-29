#!/usr/bin/env python3
"""Revision 02: exact-script exhaustive visual beats, fast editing, unchanged 1.10x VO.
Paragraph times retain revision-01 inferred PCM-pause associations; no ASR claim.
"""
from pathlib import Path
import hashlib,json,math,statistics
P=Path(__file__).resolve().parent;D=P.parents[1]/'deliveries/great-smog-1952';DOC=P.parents[1]/'docs/productions/great-smog-1952';DOC.mkdir(parents=True,exist_ok=True)
load=lambda p:json.loads(p.read_text())
a=load(P/'audio-settings.json');assert a['effectiveRateFactor']==1.1
script=load(P/'script.json');inventory=load(P/'story-beats.json');provenance=load(P/'timing-provenance.json')
assert provenance['audioSHA256']==a['masterSHA256'];para={x['scriptIndex']:x for x in provenance['paragraphAssociations']};beats=inventory['beats'];shots=[];coverage=[]
for i,text in enumerate(script):
    group=[b for b in beats if b['paragraphIndex']==i];assert ' '.join(b['quote'] for b in group)==text
    first=0 if i==0 else round(para[i]['startSeconds']*30)
    last=round(para[i+1]['startSeconds']*30) if i+1<len(script) else a['durationFrames']
    weights=[max(24,len(b['quote'])) for b in group];cum=0
    for j,b in enumerate(group):
        start=round(first+(last-first)*cum/sum(weights));cum+=weights[j];end=round(first+(last-first)*cum/sum(weights));assert end>start
        count=max(1,math.ceil((end-start)/(30*(4.2 if b['mode'] in ['total-estimate','reflect'] else 3.6))))
        ids=[]
        for part in range(count):
            lo=round(start+(end-start)*part/count);hi=round(start+(end-start)*(part+1)/count);id=f'{len(shots)+1:03d}';ids.append(id)
            shots.append({**b,'id':id,'startFrame':lo,'endFrame':hi,'beatStartFrame':start,'beatEndFrame':end,'insertIndex':part,'insertCount':count,'cueIn':b['quote'],'framing':b['framing']+(' / detail follow-through' if part else ''),'visualAction':b['visualAction']+(' Continue the established action; add an isolated detail callout without restarting the camera.' if part else ''),'transitionOut':'Continue absolute-frame camera/atmosphere on the same composition; motivated hard cut on a different plate.','camera':{}})
        coverage.append({**b,'startFrame':start,'endFrame':end,'shotIds':ids,'coverageType':'Authored visible story beat, not measured phrase alignment'})
# Keep every connected composition on one continuous absolute-frame path.
tracks=[]
for s in shots:
    if not tracks or tracks[-1]['plate']!=s['kind']:tracks.append({'plate':s['kind'],'members':[]})
    tracks[-1]['members'].append(s)
for j,tr in enumerate(tracks):
    members=tr['members'];start=members[0]['startFrame'];end=members[-1]['endFrame'];pull=tr['plate'] in ['final','months','loss-days']
    z0,z1=(1.13,1.025) if pull else (1.025,1.13);x0,x1=(.48,.52) if j%2==0 else (.52,.48)
    keys=[{'u':u,'cx':x0+(x1-x0)*u,'cy':.5,'zoom':math.exp(math.log(z0)+(math.log(z1)-math.log(z0))*u),'rollDeg':0} for u in [0,.62,1]]
    track={'id':f'track-{j+1:03d}','startFrame':start,'endFrame':end,'keys':keys}
    for s in members:s['camera']={'sharedTrack':track,'keys':keys,'interpolation':'Absolute-frame C1 pan/log-zoom; no interior stops or connected-shot resets'}
p={'schemaVersion':1,'id':'great-smog-1952','style':'canvas-2d','fps':30,'width':1280,'height':720,'durationFrames':a['durationFrames'],'voice':None,'words':None,'shots':[{k:s[k] for k in ['id','startFrame','endFrame']} for s in shots]}
(P/'project.json').write_text(json.dumps(p,indent=2)+'\n');(P/'shot-plan.js').write_text('// Revision 02. Full script, fast visual cadence, unchanged 1.10x VO. Estimated paragraph timing.\nexport const shots='+json.dumps(shots,indent=2,ensure_ascii=False)+';\n')
joins=sum(len(t['members'])-1 for t in tracks);durations=[(s['endFrame']-s['startFrame'])/30 for s in shots]
plan={'kind':'great-smog-full-story-fast-edit-revision-02','revision':2,'shots':shots,'paragraphs':65,'explicitStoryBeats':len(beats),'format':'1280x720 / 16:9 / 30fps','treatment':'Period reconstruction + fast motivated inserts; complete narration at unchanged 1.10x','measuredWordAligned':False,'humanApproved':False,'renderAuthorized':False}
(P/'storyboard.json').write_text(json.dumps(plan,indent=2,ensure_ascii=False)+'\n');(DOC/'direction-plan.json').write_text(json.dumps(plan,indent=2,ensure_ascii=False)+'\n')
(P/'camera-continuity.json').write_text(json.dumps({'policy':'C1 absolute-frame pan/log-zoom across connected composition; local actions complete promptly, camera never restarts at inserts.','tracks':[{'plate':t['plate'],'shots':[s['id'] for s in t['members']],'camera':t['members'][0]['camera']['sharedTrack']} for t in tracks]},indent=2)+'\n')
provenance.update(revision=2,visualSubdivisionMethod='Every paragraph is partitioned into exact-text story beats, within the existing inferred paragraph interval. Long beats get motivated inserts <=3.6s (qualified estimate holds <=4.2s). This does not measure words.',voiceRateUnchanged=1.1)
(P/'timing-provenance.json').write_text(json.dumps(provenance,indent=2)+'\n')
audit={'kind':'great-smog-full-script-scene-coverage-revision-02','paragraphs':65,'explicitStoryBeats':len(beats),'shots':len(shots),'scriptSHA256':hashlib.sha256((P/'script.json').read_bytes()).hexdigest(),'activeNarrationSHA256':a['audioSHA256'],'audioRateFromOriginal':1.1,'audioUnchanged':True,'allParagraphsRepresented':set(b['paragraphIndex'] for b in beats)==set(range(65)),'exactCharacterPartitionPerParagraph':True,'missingStoryBeats':[],'beatToSceneMap':coverage,'pacing':{'oldShotCount':50,'newShotCount':len(shots),'oldMeanShotSeconds':a['durationSeconds']/50,'newMeanShotSeconds':statistics.mean(durations),'medianShotSeconds':statistics.median(durations),'shortestShotSeconds':min(durations),'longestShotSeconds':max(durations),'continuousCameraJoins':joins,'differentCompositionCuts':len(tracks)-1,'narrationDurationUnchanged':True},'newDedicatedVisuals':['train platform/signal/coaches','opposite-side building visibility','factory drive belt and flywheels','coal-fed power furnace','generational smoke comparison','door/window entry path','furnished home interior','theatre proscenium/curtains/seats','smog-filled hospital ward','coughing gesture','heart/circulation vulnerability','separate respiratory and cardiovascular mortality','reported cattle effects','initial estimate vs later research vs subsequent months','smoke-control areas, home heating, industrial cleaner fuels'],'limits':'Exact textual coverage proves nothing was omitted from the authored scene map. Renderer and browser checks verify scene output, not human interpretation, exact phrase sync or historical authenticity. Paragraph timing remains editorial, not ASR.'}
(P/'story-coverage.json').write_text(json.dumps(audit,indent=2,ensure_ascii=False)+'\n');print(json.dumps({k:v for k,v in audit.items() if k in ['shots','explicitStoryBeats','pacing']},indent=2))
