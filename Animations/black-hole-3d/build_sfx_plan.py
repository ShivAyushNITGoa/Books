#!/usr/bin/env python3
"""Write the editable sound-design cue sheet for the 2.5D story.

Times follow the existing provisional visual/caption clock, not verified word
alignment. Sounds are non-diegetic illustrations, not claims of sound in space.
No impact is placed at the event-horizon crossing.
"""
import json
from pathlib import Path

# start, duration, synthesis family, intensity (0..1), stereo pan (-1..1),
# chapter, expected scene, and the narrative reason for the cue.
CUES = [
 (3.2,2.0,'air',.55,-.35,'approach','stars','quiet spatial opening'),
 (5.4,1.0,'data',.50,-.2,'approach','ship','ship systems'),
 (7.8,3.4,'tension',.80,.35,'approach','reveal','the object is revealed'),
 (13.5,3.0,'engine',.55,-.35,'approach','choice','hypothetical turn away'),
 (24.4,3.0,'air',.45,.4,'approach','shadow','isolated dark shadow'),
 (42.9,1.2,'tone',.45,0,'approach','lightTrap','one-way causal idea'),
 (52.5,1.2,'stretch',.40,0,'approach','tides','tease tidal stretching'),
 (54.7,1.5,'ticks',.45,.25,'approach','clocks','tease time'),
 (58.7,.7,'data',.35,-.3,'approach','policy','insurance joke'),
 (63.2,2.4,'air',.38,.15,'light-gas','window','approach resumes'),
 (66.8,3.7,'sweep',.48,.3,'light-gas','lensingLesson','light paths bend'),
 (71.8,2.2,'glimmer',.42,-.2,'light-gas','lensingLesson','arcs and images'),
 (80.95,2.4,'sweep',.38,.1,'light-gas','curvedSpace','curvature metaphor'),
 (90.95,2.4,'signal',.38,-.1,'light-gas','lensingLesson','multiple illustrative light paths'),
 (108.8,4.2,'air',.60,.3,'light-gas','disk','glowing gas environment'),
 (117.65,3.6,'sweep',.52,.3,'light-gas','gasLesson','gas spirals inward'),
 (123.2,1.4,'data',.48,-.15,'light-gas','hazards','environment warning display'),
 (130.0,2.5,'air',.30,-.2,'light-gas','quietChoice','quieter example'),
 (141.45,3.2,'tension',.43,0,'horizon','horizonMap','approaching the boundary'),
 (154.15,2.1,'air',.30,-.2,'horizon','crossing','no solid surface'),
 # Deliberate space around 164.73: no collision or impact at crossing.
 (172.1,2.8,'tone',.40,.15,'horizon','futurePaths','future paths point inward'),
 (176.4,3.0,'engine',.45,.3,'horizon','engines','engine effort cannot restore exit'),
 (182.3,2.4,'engine',.65,.15,'horizon','rocketFull','rockets fire in diagram'),
 (185.12,1.1,'turn',.45,-.15,'horizon','turnAround','schematic turn'),
 (187.1,.8,'data',.30,.2,'horizon','complaint','comic complaint'),
 (198.2,2.2,'signal',.42,-.5,'observers','observerLesson','introduce distant friend'),
 (210.4,2.6,'ticks',.40,-.25,'observers','slowing','apparent slowing'),
 (214.45,2.2,'signal',.48,-.35,'observers','signals','delayed signals'),
 (217.2,3.0,'sweep',.35,-.2,'observers','redshift','symbolic lower frequency'),
 (222.6,2.5,'air',.30,-.4,'observers','fadeObserver','image fades'),
 (231.95,3.1,'ticks',.46,.3,'observers','clockComparison','clock ticks locally'),
 (237.3,.9,'data',.25,.1,'observers','fastforward','remote-control metaphor'),
 (248.5,2.6,'signal',.38,0,'observers','clockComparison','two observations of one journey'),
 (258.6,2.2,'air',.30,.1,'observers','lightWindow','light access is limited'),
 (265.9,.8,'data',.25,.2,'observers','futureNotStream','streaming metaphor'),
 (274.85,2.8,'tension',.40,.25,'tides','bodyGradient','unequal pull'),
 (284.7,1.4,'tone',.32,0,'tides','namedGradient','name the difference'),
 (288.1,4.0,'stretch',.52,.2,'tides','bodyTides','illustrative lengthwise deformation'),
 (300.2,2.4,'stretch',.45,-.2,'tides','bodyTides','spaghettification'),
 (317.8,1.5,'tone',.35,-.4,'tides','massComparison','smaller-hole example'),
 (323.2,1.5,'tone',.28,.4,'tides','massComparison','larger-hole contrast'),
 (341.55,.8,'data',.30,.3,'tides','elevator','elevator metaphor'),
 (345.6,3.0,'tension',.35,0,'unknown','unknown','transition to the unknown'),
 (350.1,3.4,'sweep',.32,-.2,'unknown','singularity','classical limit'),
 (369.3,3.3,'air',.30,.2,'unknown','quantumGap','unknown interior'),
 (380.35,2.0,'glimmer',.32,0,'unknown','quantumGap','quantum-gravity question'),
 (388.6,2.0,'tone',.28,.3,'unknown','questions','open questions'),
 (405.1,3.2,'air',.30,-.2,'future','future','imagined cosmic future'),
 (416.65,3.8,'glimmer',.38,.15,'future','galaxies','imagined stars and galaxies'),
 (425.0,1.7,'turn',.32,0,'future','lightWindow','qualify the imagined future'),
 (433.4,1.8,'signal',.30,.25,'future','lightWindow','only arriving light can be seen'),
 (458.0,2.2,'tone',.38,0,'information','paradoxChain','information paradox'),
 (466.5,1.8,'data',.33,-.15,'information','stateQuestion','distinguishable states'),
 (475.85,2.0,'sweep',.30,.2,'information','fallingState','state approaches boundary'),
 (484.6,3.5,'glimmer',.35,.2,'information','hawking','symbolic Hawking radiation'),
 (491.45,4.0,'air',.25,-.2,'information','evaporation','very slow symbolic evaporation'),
 (503.0,1.6,'signal',.28,.25,'information','encoded','question about correlations'),
 (519.9,1.5,'tone',.24,-.1,'information','noShortcut','ship cannot report back'),
 (524.25,2.2,'sweep',.30,.1,'recap','lens','recall lensing'),
 (534.15,2.4,'ticks',.32,-.25,'recap','clocks','recall local clock and reception'),
 (538.2,2.7,'stretch',.32,.2,'recap','tides','recall tidal deformation'),
 (544.2,2.0,'air',.25,0,'recap','knowledgeMap','limits of knowledge'),
 (555.1,1.5,'signal',.30,-.2,'recap','evidenceBridge','stellar evidence'),
 (558.85,1.5,'data',.30,.3,'recap','shadowObservation','radio array reconstruction'),
 (565.7,2.5,'air',.25,-.2,'recap','departure','return to the traveller'),
 (571.0,3.2,'engine',.35,-.35,'recap','chooseAway','exterior choice to turn away'),
 (576.0,2.0,'air',.20,-.3,'recap','departure','gentle outro'),
]

def build():
    events=[]
    for i,(start,duration,kind,gain,pan,chapter,scene,intent) in enumerate(CUES):
        events.append(dict(id=f'sfx-{i+1:03d}',start=start,duration=duration,
                           kind=kind,gain=gain,pan=pan,chapter=chapter,
                           scene=scene,intent=intent))
    return dict(status='draft: approximate cue timing; requires listening review',
                duration=581.427854,
                disclaimer='Non-diegetic sound design. No sound in vacuum or physical horizon impact is implied.',
                events=events)

if __name__ == '__main__':
    target=Path(__file__).resolve().parent/'sfx-cues.json'
    target.write_text(json.dumps(build(),indent=2)+'\n')
    print(f'Wrote {len(CUES)} sound cues to {target}')
