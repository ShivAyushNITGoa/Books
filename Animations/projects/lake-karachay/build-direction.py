#!/usr/bin/env python3
"""Authored visual/camera design; PCM quiet intervals inform editorial estimates, NOT words."""
from pathlib import Path
import array,hashlib,json,math,sys,wave
P=Path(__file__).resolve().parent;D=P.parents[1]/'deliveries/lake-karachay';DOC=P.parents[1]/'docs/productions/lake-karachay';DOC.mkdir(parents=True,exist_ok=True)
script=json.loads((P/'script.json').read_text());a=json.loads((P/'audio-settings.json').read_text());vo=json.loads((D/'voice-preparation.json').read_text())
# id,paragraph,progress,kind,framing,action,camera(start x/y/z -> end), editorial caution
rows=[
('01a',0,0,'lake','Wide, reeds framing an unnaturally calm lake','Dolly between foreground reeds; water remains dark and ordinary. A distant floodlight and shoreline post establish scale.',(.47,.50,1.02,.52,.49,1.10),'Radiation is invisible; no glowing water.'),
('01b',0,.38,'shore','Low shore approach, anonymous boot and warning post','Track toward an empty boot print and a shore stake. Thin illustrative exposure rings appear on the land, not luminous liquid.',(.46,.56,1.08,.52,.58,1.17),'No exposed person portrayed dying; historical extreme not present-day access.'),
('01c',0,.68,'exposure','Instrument insert: clock arc and human silhouette','Push into a clock whose incomplete arc stops before one hour; fine red index marks enter beside an anonymous silhouette.',(.50,.50,1.00,.50,.49,1.04),'Potentially fatal; not a deterministic death countdown.'),
('02a',1,0,'lake-dark','Still lake, suspense by empty negative space','Hold a shore ripple under a slow two-percent creep; the unanswered waterline becomes the visual anchor.',(.51,.50,1.06,.50,.50,1.09),'No fantasy radiation glow.'),
('02b',2,0,'no-bomb','Editorial diagram, bomb silhouette crossed out','The strike-through resolves immediately; cut to a thin line leading toward the industrial source, not an explosion.',(.50,.50,1.00,.50,.50,1.03),'Do not conflate the 1957 Mayak tank accident with a nuclear detonation.'),
('03a',3,0,'locator','Schematic southern-Urals locator and named lake','Move along a topographic line into a pin and organic water outline. Name stays in a fixed safe area.',(.47,.50,1.00,.52,.49,1.12),'Schematic locator, not surveyed borders or satellite evidence.'),
('03b',4,0,'coldwar','Industrial archive-style production drawing','Lateral truck past chimneys, dated file tabs and a reaction-vessel silhouette. No mushroom cloud or weapons-building instructions.',(.45,.50,1.04,.55,.50,1.09),'Illustrative industrial reconstruction, not recovered archive film.'),
('04a',5,0,'plant','Mayak exterior, pipes connect foreground to complex','Push through a fence and follow a rigid pipe toward processing buildings. Separate near fence, mid pipes and far stacks.',(.46,.50,1.02,.54,.48,1.13),'Architectural arrangement is illustrative, not a facility floor plan.'),
('04b',6,0,'waste','Cutaway vessel and waste stream','Liquid level rises behind tank ribs; restrained ochre markers ride the outlet. Camera follows the outlet elbow down.',(.49,.47,1.05,.52,.55,1.14),'Markers represent contamination; not visible radioactive beads.'),
('04c',7,0,'storage','Engineering comparison: storage vessel bypass','Track the solid line past a grey storage option toward the open discharge route. Avoid a theatrical switch or invented historical document.',(.47,.50,1.04,.54,.50,1.10),'Conceptual waste-handling explanation, not exact engineering.'),
('05a',8,0,'discharge','Water-level pipe outlet and shallow lake cross-section','Follow the pipe; a dark jet lands at the surface and an illustrated ochre tracer begins settling, never neon glowing.',(.44,.50,1.04,.55,.54,1.13),'No invented quantity or exact outfall location.'),
('05b',9,0,'water','Cross-section, surface to sediment rack focus by scale','Lower the composition beneath the waterline. Fine particulate marks descend and become denser toward the bed.',(.50,.43,1.04,.50,.55,1.11),'Transport is conceptual, not a physical concentration model.'),
('06a',9,.50,'mud','Macro sediment strata and accumulating tracers','Continue the down move into mud layers; a few settling markers stop in the sediment instead of crossing into bedrock.',(.48,.54,1.18,.52,.61,1.50),'No exact depth, isotope quantities or stratigraphic claim.'),
('06b',10,0,'dose','Dosimeter-style insert with reported measurement','A fixed needle reaches the high sector; 5.6 Sv/h appears large, with REPORTED / HISTORICAL LOCAL READING visible for the entire shot.',(.50,.50,1.00,.50,.50,1.035),'Secondary-source figure, not lake-wide/current level; roentgen-to-sievert conversion is not universal.'),
('07a',11,0,'danger','Return to empty shoreline, red instrument accents','Two empty boots remain outside a barrier. Exposure hatching and a danger annotation replace any injury imagery.',(.50,.52,1.08,.51,.51,1.13),'Risk framing, not a universal clinical lethality threshold.'),
('07b',12,0,'rewind','Time ribbon visibly moves backward to 1967','A date track reverses from the reported 1990s context into 1967. Resolve the year before showing dry sediment.',(.50,.50,1.00,.50,.50,1.02),'Explicit temporal reset prevents chronology confusion.'),
('08a',13,0,'dry','High oblique schematic lake, receding water and cracked bed','The water outline contracts inside a fixed bank while desiccation polygons are exposed. Match the original waterline.',(.46,.48,1.03,.53,.52,1.14),'Not a map of measured 1967 shorelines.'),
('08b',14,0,'dust','Ground-level cracked sediment and particle lift','Skim the bed. Wind streaks pass first; a small cohort of dust rises from fissures and leaves the frame.',(.44,.56,1.08,.58,.55,1.22),'Dust visible as ordinary dust; ochre tracer is an explanatory overlay.'),
('08c',14,.47,'transport','Rise to regional overhead schematic','Truck right with the wind-borne material over fields and roof marks. Particles thin and settle rather than a cinematic blast wall.',(.44,.50,1.00,.57,.50,1.08),'No surveyed plume boundary, exact affected area or invented dose map.'),
('09a',15,0,'beyond','Regional diagram, original lake boundary remains as reference','Pull out: contaminated sediment markers sit outside the dotted lake perimeter. Negative space reveals the scale change.',(.50,.50,1.13,.50,.50,1.00),'Distribution is illustrative; not all local contamination is attributed to this single event.'),
('09b',16,0,'question','Dry basin, cutaway begins under an empty construction horizon','Pause the lateral move, bring the exposed bed into a stable profile and leave headroom for the response.',(.50,.50,1.04,.50,.53,1.08),'No claim that filling immediately removed all exposure pathways.'),
('09c',17,0,'rocks','Close construction section: rock then gravel infill','Near rocks enter in controlled batches and settle into a bed; smaller gravel follows in the gaps. No bottomless dropping loops.',(.47,.50,1.06,.52,.52,1.13),'Schematic placement, not exact works chronology or load specification.'),
('10a',17,.50,'blocks','Hollow concrete blocks, orthographic section','Track across block openings, bevels and joints as the top row locks into a coherent fill layer; material contact stays visible.',(.46,.50,1.12,.54,.52,1.28),'Concrete blocks have actual hollows; not waste drums or a reactor tomb.'),
('10b',18,0,'sealed','Layered cover over the same contaminated basin','Rise from retained mud through fill, block course, rock/soil cover to the calm finished surface. Show annotations outside material bands.',(.50,.56,1.12,.50,.46,1.04),'Layered schematic, not an exact monolithic concrete slab or as-built section.'),
('11a',19,0,'completion','2015 backfilling milestone beside covered basin','A calendar card resolves to 2015 while the last open inset closes. Keep long-term monitoring detail at the edge.',(.50,.50,1.02,.50,.50,1.06),'2015 backfilling complete; final cover/monitoring continued afterward.'),
('11b',20,0,'memory','Match-dissolve from original water outline to covered basin','Ghost the earlier shoreline as a thin outline over the section, then fade its water fill while retaining sediment below.',(.48,.50,1.05,.52,.52,1.10),'A historical comparison, not a view of current open water.'),
('11c',21,0,'buried','Close cutaway, surface exits upward and mud remains','Push below the finished grade to the still-present ochre sediment band. Camera stops before frame edges obscure material boundaries.',(.50,.52,1.12,.50,.61,1.36),'Covered does not mean removed; no glowing underworld.'),
('12a',22,0,'truth','Quiet surface and a monitoring well','Hold almost still on the wellhead and a thin line descending into the cutaway. Suspense comes from persistence, not flashing hazard icons.',(.49,.50,1.04,.50,.50,1.07),'Continued stewardship, not claimed imminent structural failure.'),
('12b',23,0,'can-bury','Compact finished cover inside a persistent regional diagram','Pull out one step: the cover remains a bounded object, but markers already beyond it remain unchanged.',(.50,.53,1.12,.50,.50,1.02),'Show containment benefit; not an assertion containment has no value.'),
('12c',24,0,'cannot-erase','Final regional pullback: covered source, persistent external marks','Continue outward over fields, watercourse and monitoring points. Fade route arrows but never erase existing contamination markers; finish with a quiet held composition.',(.48,.51,1.12,.53,.48,1.00),'SCHEMATIC / PAST SPREAD REMAINS; no prediction of a specific modern plume.')]
# PCM quiet intervals, used only to fit inferred sentence boundaries within each known generated clip.
with wave.open(str(D/a['wav']),'rb') as w:
    es=[]
    while raw:=w.readframes(480):
        x=array.array('h',raw)
        if sys.byteorder!='little':x.byteswap()
        es.append(math.sqrt(sum(v*v for v in x)/len(x))/32768)
quiet=[];start=None
for i,e in enumerate(es+[1]):
    if e<.008 and start is None:start=i
    elif e>=.008 and start is not None:
        if i-start>=12:quiet.append([round(start*.01,2),min(a['durationSeconds'],round(i*.01,2))])
        start=None
para={};associations=[]
for part in vo['parts']:
    ix=part['scriptIndices'];lo=part['assemblyStartSeconds']/a['effectiveRateFactor'];hi=min(a['durationSeconds'],(part['assemblyStartSeconds']+part['durationSeconds'])/a['effectiveRateFactor'])
    weights=[len(script[i])+12 for i in ix];total=sum(weights);cum=0;starts=[lo]
    candidates=[q[1]-.10 for q in quiet if q[1]>lo+.3 and q[1]<hi-.25]
    # Dynamic-programming ordered association, with character-weighted expected times and a minimum gap.
    targets=[]
    for weight in weights[:-1]:cum+=weight;targets.append(lo+(hi-lo)*cum/total)
    layers=[];previous={-1:(0,[])}
    for target in targets:
        nxt={}
        for j,t in enumerate(candidates):
            choices=[(cost+(t-target)**2,path+[t]) for k,(cost,path) in previous.items() if (k<j and (k<0 or t-candidates[k]>.42))]
            if choices:nxt[j]=min(choices,key=lambda v:v[0])
        assert nxt,'Not enough quiet intervals for an honest ordered editorial estimate';previous=nxt
    chosen=min(previous.values(),key=lambda v:v[0])[1];starts+=chosen
    for j,i in enumerate(ix):
        end=starts[j+1] if j+1<len(starts) else hi
        para[i]=[max(0,starts[j]),end]
        associations.append({'scriptIndex':i,'startSeconds':starts[j],'endSeconds':end,'method':'known-clip-boundary + character-weighted, ordered nearby-PCM-pause association; NOT recognized words'})
shots=[]
for idx,(id,i,f,kind,framing,action,c,caution) in enumerate(rows):
    lo,hi=para[i];t=lo+(hi-lo)*f
    if idx==0:t=0
    cx,cy,z,ex,ey,ez=c
    keys=[{'u':0,'cx':cx,'cy':cy,'zoom':z,'rollDeg':0},{'u':.62,'cx':cx+(ex-cx)*.65,'cy':cy+(ey-cy)*.65,'zoom':z+(ez-z)*.65,'rollDeg':0},{'u':1,'cx':ex,'cy':ey,'zoom':ez,'rollDeg':0}]
    shots.append({'id':id,'scriptIndices':[i],'paragraphProgress':f,'kind':kind,'framing':framing,'visualAction':action,'cueIn':script[i] if f==0 else script[i][round(len(script[i])*f):],'cueOut':script[i], 'camera':{'space':'oversized planar 2D plate','keys':keys},'actionBeats':[{'u':0,'action':'Establish the subject and prior-shot continuity.'},{'u':.25,'action':action},{'u':.8,'action':'Resolve the explanatory change; keep the next-cut subject readable.'}],'transitionOut':'Motivated hard cut or matched waterline/cross-section; no decorative zoom transitions.','factualCaution':caution,'startFrame':round(t*30),'timingEvidence':'editorial-pause-fitted-estimate-not-measured-words'})
for i,s in enumerate(shots):s['endFrame']=shots[i+1]['startFrame'] if i+1<len(shots) else a['durationFrames'];assert s['endFrame']-s['startFrame']>=10,(s['id'],s['endFrame']-s['startFrame'])
# Connected views of the same plate share one absolute-frame camera, not
# independent starts/eases. Local keys below are board samples of that track.
policy=json.loads((P/'camera-continuity.json').read_text())
byid={s['id']:s for s in shots}
for spec in policy['sharedTracks']:
    members=[byid[id] for id in spec['shots']]
    assert all(a['endFrame']==b['startFrame'] for a,b in zip(members,members[1:]))
    first,last=members[0]['startFrame'],members[-1]['endFrame'];span=last-1-first
    track={'id':spec['id'],'startFrame':first,'endFrame':last,'keys':[{'u':0,**spec['start']},{'u':1,**spec['end']}],'interpolation':'C1 pan / log-zoom; absolute source frames'}
    def at(u):
        return {k:(math.exp(math.log(spec['start'][k])+(math.log(spec['end'][k])-math.log(spec['start'][k]))*u) if k=='zoom' else spec['start'][k]+(spec['end'][k]-spec['start'][k])*u) for k in ['cx','cy','zoom','rollDeg']}
    for shot in members:
        samples=[]
        for u in [0,.62,1]:
            frame=shot['startFrame']+u*(shot['endFrame']-shot['startFrame']-1)
            samples.append({'u':u,**at((frame-first)/span)})
        shot['camera'].update(keys=samples,sharedTrack=track,interpolation='Continuous shared track; local keys are samples, not stop points')
        shot['transitionOut']='Continue the absolute-frame camera across connected same-plate views; use an editorial cut only when the composition plate changes.'
for shot in shots:
    shot['camera'].setdefault('interpolation','C1 monotone cubic pan/log-zoom; no ease-to-zero at interior keys')
p={'schemaVersion':1,'id':'lake-karachay','style':'canvas-2d','fps':30,'width':540,'height':960,'durationFrames':a['durationFrames'],'voice':None,'words':None,'shots':[{k:s[k] for k in ['id','startFrame','endFrame']} for s in shots]}
(P/'project.json').write_text(json.dumps(p,indent=2)+'\n');(P/'shot-plan.js').write_text('// Original Lake Karachay direction; editorial timing estimates, not measured words.\nexport const shots='+json.dumps(shots,ensure_ascii=False,indent=2)+';\n')
plan={'kind':'lake-karachay-deep-visual-camera-direction','shots':shots,'sequences':12,'treatment':'cinematic layered 2D environmental/engineering diagrams','measuredWordAligned':False,'humanApproved':False,'renderAuthorized':False}
for path in [P/'storyboard.json',DOC/'direction-plan.json']:path.write_text(json.dumps(plan,indent=2,ensure_ascii=False)+'\n')
(P/'timing-provenance.json').write_text(json.dumps({'kind':'inferred-editorial-pause-associations','audioSHA256':a['masterSHA256'],'quietThresholdRMS':.008,'minimumQuietSeconds':.12,'quietIntervals':quiet,'paragraphAssociations':associations,'measuredWordAligned':False,'humanListeningAccepted':False,'limits':'Quiet intervals are measured amplitude; sentence labels and shot subdivisions are inferred. Known generated clip assembly boundaries constrain the estimates.'},indent=2)+'\n')
print(json.dumps({'shots':len(shots),'frames':p['durationFrames'],'quietIntervals':len(quiet),'minimumShotFrames':min(s['endFrame']-s['startFrame'] for s in shots),'measuredWordAligned':False},indent=2))
