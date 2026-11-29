#!/usr/bin/env python3
"""Explicit ordered story-beat inventory. Every spoken character is covered; this is not ASR."""
from pathlib import Path
import json,re
P=Path(__file__).resolve().parent
script=json.loads((P/'script.json').read_text())
# paragraph, renderer mode, heading, actual depicted action. Distinct story claims get distinct modes.
rows=[
('morning','LONDON · DECEMBER 1952','Establish dawn over the Thames; a dated skyline, river reflections, lamps and a waking window make the time and place explicit.'),
('fog','FOG.','A foreground lamp remains while the distant skyline is swallowed by layered moving fog.'),
('different','BUT THIS TIME WAS DIFFERENT','Match the same lamp position; the distant clock silhouette vanishes as dirty yellow-grey haze gains density.'),
('vanishing-street','THE STREETS DISAPPEARED','View down a perspective street; successive rows of windows and road markings disappear into a moving visibility front.'),
('first-loss','AND PEOPLE STARTED DYING','Cut to an empty bedside chair beside a still ward lamp; no graphic death or invented individual account.'),
('days-loss','OVER THE NEXT FEW DAYS','Five calendar tiles accumulate above empty chairs, establishing loss across days rather than a fabricated live death counter.'),
('question','BUT THE STRANGEST PART?','A searching light crosses empty street haze and finds no hidden attacker.'),
('not-hidden','NOT HIDING IN THE FOG','A circular inspection window reveals particles within the air itself rather than a person or weapon.'),
('poison','THE AIR ITSELF WAS POISONOUS','Macro cut-in: labelled water droplets contain soot and pollutant markers, explicitly schematic.'),
('rewind','BACK TO 5 DECEMBER 1952','A date strip moves backward and locks onto 5 December before showing the cause.'),
('cold','BITTERLY COLD','Show frost tracing the sash-window corners, a bundled anonymous resident and a cold room outside the hearth light.'),
('coal-home','COAL FIRES KEPT HOMES WARM','Show a coal scuttle, iron grate and embers, then a visible draft rising into the chimney flue.'),
('factory-running','FACTORIES WERE RUNNING','A belt turns between two large factory flywheels; window bays and roof vents establish an active industrial floor.'),
('normal-life','THIS WAS NORMAL LIFE','A shop shutter rises, a person passes a warm window, and familiar chimney smoke continues above.'),
('generations','GENERATIONS OF SMOKE','Match three roofline panels labelled earlier decades and 1952, all with soot-darkened masonry and chimney emissions.'),
('unnoticed','BARELY A SECOND THOUGHT','A shopper passes a smoking chimney and shop window without reacting; no fake quote or historical individual.'),
('trap-warning','A DEADLY TRAP','A subtle warm-over-cold annotation enters above the city while emission paths lose their vertical escape.'),
('weather-system','A WEATHER SYSTEM SETTLED','Show a schematic pressure field and London marker; wind arrows shorten to indicate stagnant air.'),
('inversion-name','TEMPERATURE INVERSION','Reveal the full city/air cross-section, naming the warmer upper and colder lower layer.'),
('normal-rise','NORMALLY, WARM AIR RISES','Animated rising parcels carry soot upward, spread out and fade in open upper air.'),
('warm-over-cold','WARM AIR ABOVE · COLD AIR BELOW','Match-cut to a warm upper band sitting above colder stagnant street air, retaining the same city baseline.'),
('lid','AN INVISIBLE LID','Follow an upward smoke path until it bends laterally below the labelled inversion boundary; no literal solid dome.'),
('trapped-smoke','THE SMOKE COULD NOT ESCAPE','Chimney paths reach the inversion and turn sideways; particles remain below the warm layer.'),
('cold-damp','COLD + DAMP + TRAPPED POLLUTION','Water droplets appear inside the lower air layer around soot markers, linking fog formation with trapping.'),
('mixed','SMOKE AND FOG MIXED','Two labelled particle groups merge within enlarged fog droplets along a short animated path.'),
('monster','A CITY-SIZED DANGER','Pull to the city covered by a thick pollution blanket; danger comes from scale, not a literal monster.'),
('thickening','AND IT KEPT THICKENING','Track past the same curb as a foreground haze front removes the far-side doors and windows.'),
('few-metres','DAY TWO · A FEW METRES IN PLACES','A local illustrative sight-line ends inside the fog, with the near pedestrian visible and the far person obscured.'),
('abandoned','DRIVERS ABANDONED CARS','An open car door remains as a driver silhouette moves toward the nearby curb; no invented accident.'),
('bus-stop','BUSES STOPPED RUNNING','A period-style double-decker remains motionless; wheel hubs, a bus-stop post and waiting silhouettes stay visible.'),
('lost-way','FAMILIAR STREETS. NO BEARINGS.','Two pedestrians follow a near railing, pause and turn at a corner as an ordinary street sign disappears in haze.'),
('not-outside','THE DANGER CAME INSIDE','Track from the exterior toward a cutaway wall and the gap beneath a door.'),
('building-entry','POLLUTION SEEPED INTO BUILDINGS','A moving explanatory air path travels under the door and through a sash gap into the room.'),
('cough','PEOPLE BEGAN COUGHING','An anonymous seated figure lifts a hand to the mouth; small exhalation strokes illustrate coughing without a distress recording.'),
('breath-difficulty','SOME STRUGGLED TO BREATHE','Side-profile and chest cutaway: polluted particles follow an inhalation path into the branching airways, not a fake vital-sign monitor.'),
('heart-risk','HEART CONDITIONS','A clearly labelled heart and circulation schematic sits beside a vulnerable-person silhouette, distinct from the lung image.'),
('soot','SMOKE PARTICLES','Push into a cluster of irregular soot flecks, labelled as explanatory enlarged particles.'),
('so2-moisture','SULPHUR DIOXIDE + MOISTURE','A labelled SO2 group approaches a fog droplet along a path; oxidation is explicitly included, not a false one-step equation.'),
('ordinary-vs-toxic','NOT ORDINARY WINTER FOG','Compare ordinary droplets with polluted droplets in two equal framed panels; particle markers distinguish the dangerous mixture.'),
('inhaling-mixture','A DANGEROUS MIXTURE TO BREATHE','Track the polluted droplets into a profile and branching airway schematic.'),
('business-continues','THE CITY CARRIED ON','A shopfront with open counter and passing customers remains active despite encroaching smog; a short question annotation signals incomplete understanding.'),
('hospital-arrivals','HOSPITALS FILLED WITH PATIENTS','A ward sequence shows several occupied blanket silhouettes, a seated waiting patient and a nurse beside an entrance.'),
('respiratory-loss','RESPIRATORY HARM','Airway schematic beside empty bedside chairs communicates respiratory mortality without depicting a specific death.'),
('animal-impact','ANIMALS WERE AFFECTED TOO','Establish an agricultural hall and livestock pens before the cattle close view.'),
('weather-turn','9 DECEMBER · WEATHER CHANGES','The date resolves first; directional wind streaks begin carrying the fog toward the edge of the Thames view.'),
('fog-lifts','THE FOG BEGAN TO LIFT','A travelling clearing front restores contrast to successive roof and riverbank layers.'),
('see-again','LONDON COULD SEE AGAIN','Reveal the building across the road and a returning distant clock tower, matching the earlier obscured view.'),
('lasting-damage','THE DAMAGE WAS ALREADY DONE','Match from the clear street to a still-empty chair and a date ribbon extending beyond December 9.'),
('initial-estimate','THE FIRST ESTIMATE','A clearly modern explanatory research card separates an initial estimate from later totals.'),
('later-research','LATER RESEARCH','A second labelled research sheet enters beside the first with the date ribbon extending forward; no forged archival quotation.'),
('effects-continue','LONG AFTER THE FOG DISAPPEARED','A clear skyline remains above a timeline that continues beyond the five smog days into following months.'),
('total-estimate','AROUND 12,000','Reveal the larger estimated total with permanent wording that includes deaths in subsequent months.'),
('reflect','THINK ABOUT THAT.','Briefly hold the qualified later estimate in a clean composition so the scale remains readable.'),
('five-days','FIVE DAYS OF SMOG','Five day tiles 5–9 December remain grouped while an arrow extends out of the disaster window.'),
('confront','BRITAIN HAD TO CONFRONT IT','Bridge from smoky rooflines to a policy desk and clean-air heading, not an invented demonstration or quote.'),
('act-1956','CLEAN AIR ACT · 1956','A graphic legislative summary resolves 1956, the Act title and a clear smoke-control subtitle.'),
('smoke-controls','SMOKE-CONTROL MEASURES','A schematic neighborhood highlights designated smoke-control areas without implying every coal fire was banned everywhere.'),
('not-instant','NOT AN INSTANT SOLUTION','A multi-year strip moves forward while some residual smoke remains above houses; no overnight clean-city wipe.'),
('not-weapon','NOT A CHEMICAL WEAPON','A crossed-out generic weapon pictogram is contrasted with ordinary hearths and chimneys; no explosion or production detail.'),
('ordinary-sources','ORDINARY SOURCES','Three connected source icons—domestic hearth, factory and power station—feed one common polluted-air band.'),
('many-fires','MILLIONS OF FIRES','Repeat warm hearth windows across a wide city silhouette; rhetorical scale, not a literal measured count.'),
('many-chimneys','THOUSANDS OF CHIMNEYS','Rapid lateral parallax across multiple detailed chimney pots feeding the same air layer.'),
('accustomed','THE DANGER HAD BECOME NORMAL','A passerby continues alongside a soot-darkened wall and chimney plume; the everyday scene echoes the opening.'),
('winter-trap','ONE WINTER, IT WAS ALL TRAPPED','Return to the inversion section; upward smoke turns laterally and remains over the city.'),
('final-disaster','THE GREAT SMOG OF LONDON','Pull back over the city with the date and qualified estimated toll, closing the loop with the opening vista.')]
assert len(rows)==len(script)==65
# Split compound paragraphs into actual separate scenes. Text segments partition the original paragraph exactly.
splits={
3:[('Within hours, the streets disappeared.','vanishing-street','STREETS DISAPPEARED','A travelling visibility front removes far buildings and road markings.'),("Cars couldn't move.",'stalled-cars','CARS COULD NOT MOVE','Stationary period cars and lit headlamps remain at a fog-bound road junction.'),('Trains struggled to operate.','train','TRAINS STRUGGLED TO OPERATE','Period rail coaches wait beside a platform signal in dense haze; no invented collision.'),("People couldn't see buildings just across the road.",'across-road','EVEN ACROSS THE ROAD','A foreground person sight-line reaches a near curb but the opposite shopfront is obscured.')],
12:[('Factories were running.','factory-running','FACTORIES KEPT RUNNING','Turning factory flywheels and a moving drive belt establish industrial activity.'),('Power stations were burning coal.','power-coal','POWER STATIONS BURNED COAL','A coal hopper feeds a schematic furnace at the base of a two-stack power-station silhouette.'),('Chimneys were pouring smoke into the sky.','emitting-stacks','CHIMNEYS FILLED THE SKY','Follow smoke from a stack cap into a widening dirty plume.')],
32:[('The polluted air was so dense that it seeped into buildings,','building-entry','SMOG ENTERED BUILDINGS','A travelling air pathway crosses a wall cutaway through door and window gaps.'),('filling homes,','home-smog','INSIDE HOMES','Fog bands spread past a sash window, chair, side table and hearth.'),('theatres','theatre','INSIDE THEATRES','A real theatre illustration: proscenium, curtains, stage footlights and repeated seats disappear behind interior haze.'),('and hospitals.','hospital-smog','INSIDE HOSPITALS','Fog enters through an open ward window and crosses iron bed frames, blankets and lamps.')],
35:[('And those already suffering from heart','heart-risk','HEART CONDITIONS','Show heart chambers and a circulation loop beside an anonymous vulnerable-person silhouette.'),('or lung problems were especially vulnerable.','lung-risk','LUNG CONDITIONS','Match-cut to branching airways with pollution markers and an explicit vulnerability annotation.')],
36:[('The air contained enormous amounts of smoke particles','soot','SMOKE PARTICLES','Enlarged irregular dark soot clusters drift through a labelled macro field.'),('and sulphur dioxide.','so2','SULPHUR DIOXIDE','Label SO2 with one central sulphur glyph and two oxygen glyphs; clearly schematic, not measured chemistry imagery.')],
37:[('When sulphur dioxide mixed with moisture,','so2-moisture','GASES ENTER FOG DROPLETS','Track a labelled gas marker into an enlarged water droplet; retain an oxidation note.'),('it could form sulphuric acid.','acid-formation','ACIDIC AEROSOL','Complete a schematic labelled aqueous-oxidation pathway to acidic droplets; do not show moisture alone as a balanced reaction.')],
42:[('People died from respiratory','respiratory-loss','RESPIRATORY HARM','Lung airways and an empty bedside chair express respiratory mortality without a clinical death reenactment.'),('and cardiovascular problems.','cardiovascular-loss','CARDIOVASCULAR HARM','Heart/circulation schematic and empty ward chair distinguish cardiovascular mortality from the respiratory insert.')],
43:[('Even animals were affected.','animal-impact','EVEN ANIMALS WERE AFFECTED','Establish pen rails, hall trusses and livestock silhouettes.'),('Reports described cattle being overcome by the smog.','cattle-reported','CATTLE WERE REPORTED AFFECTED','A non-graphic cattle silhouette lowers its head in a hazy hall, with REPORTED clearly visible; no invented livestock toll.')],
48:[('At first, authorities estimated that','initial-estimate','THE INITIAL ESTIMATE','A clearly labelled research-summary card appears; not a forged historical document.'),('around 4,000 people had died during the immediate disaster.','four-thousand','AROUND 4,000','Resolve the initial estimated immediate toll with a persistent initial-estimate qualifier.')],
53:[('A weather event that lasted just five days','five-days','JUST FIVE DAYS','Five calendar tiles 5–9 December are bracketed as the smog window.'),('had contributed to the deaths of thousands more people in the months that followed.','following-months','THE MONTHS THAT FOLLOWED','Travel beyond the five-day block into subsequent months, keeping the later estimated total qualified.')],
56:[('It introduced smoke-control measures','smoke-controls','SMOKE-CONTROL AREAS','Highlight bounded smoke-control neighborhoods on a schematic street grid.'),('and pushed homes','cleaner-homes','CLEANER HEAT FOR HOMES','A domestic hearth transitions to a labelled cleaner-heating icon without implying a single mandatory technology.'),('and industries towards cleaner fuels.','cleaner-industry','CLEANER FUELS FOR INDUSTRY','An industrial boiler and fuel-feed diagram show the policy-driven shift with some residual smoke retained.')],
58:[("The Great Smog of London wasn't caused by some mysterious chemical weapon",'not-weapon','NOT A CHEMICAL WEAPON','Cross out a generic weapon pictogram and connect the explanation to ordinary combustion sources.'),('or an unusual natural disaster.','not-nature-alone','NOT WEATHER ALONE','Show the two necessary contributors together: stagnant inversion conditions plus human combustion emissions.')],
64:[('And the fog that London once considered normal','normal-fog-recall','ONCE CONSIDERED NORMAL','Match the opening lamp and familiar river fog; repeat the ordinary-city motif.'),('became one of the deadliest environmental disasters in its history.','final-disaster','AN ENVIRONMENTAL DISASTER','Widen to the whole city and hold the date plus later-estimate context; no unsupported rank or new numeric claim.')]
}
# Parent plate controls shared camera identity. Modes can add or remove explanatory detail without resetting the track.
plates={
'opening':['morning','fog','different'], 'visibility':['vanishing-street','across-road','thickening','few-metres'],
'road':['stalled-cars','abandoned','bus-stop','lost-way','unnoticed','accustomed','normal-life','business-continues'],
'ward':['first-loss','hospital-arrivals','hospital-smog'], 'loss-days':['days-loss','lasting-damage'],
'air-inspect':['question','not-hidden'], 'macro':['poison','mixed','soot','so2','so2-moisture','acid-formation','ordinary-vs-toxic'],
'date':['rewind'], 'hearth':['cold','coal-home','cleaner-homes'], 'factory':['factory-running','power-coal','emitting-stacks','cleaner-industry'],
'roofs':['generations','many-fires','many-chimneys','ordinary-sources'],
'inversion':['trap-warning','inversion-name','warm-over-cold','lid','trapped-smoke','cold-damp','winter-trap','not-nature-alone'],
'weather':['weather-system'], 'normal-air':['normal-rise'], 'dense-city':['monster'], 'rail':['train'],
'room':['not-outside','building-entry','home-smog'], 'theatre':['theatre'], 'person':['cough'],
'airway':['breath-difficulty','lung-risk','inhaling-mixture','respiratory-loss'], 'heart':['heart-risk','cardiovascular-loss'],
'cattle':['animal-impact','cattle-reported'], 'clearing':['weather-turn','fog-lifts','see-again'],
'ledger':['initial-estimate','four-thousand','later-research','total-estimate','reflect'],
'months':['effects-continue','five-days','following-months'], 'policy':['confront','act-1956'],
'cleaner':['smoke-controls','not-instant'], 'sources':['not-weapon'], 'final':['normal-fog-recall','final-disaster']}
modeplate={m:k for k,ms in plates.items() for m in ms};beats=[]
for i,text in enumerate(script):
    segments=splits.get(i,[(text,*rows[i])]);assert ' '.join(x[0] for x in segments)==text,('Not an exact paragraph partition',i)
    offset=0
    for j,(quote,mode,heading,action) in enumerate(segments):
        charStart=text.index(quote,offset);charEnd=charStart+len(quote);offset=charEnd
        base=next(s for s in json.loads((P/'storyboard.json').read_text())['shots'] if s['paragraphIndex']==i)
        beats.append({'beatId':f'p{i:02d}-b{j+1}','paragraphIndex':i,'charStart':charStart,'charEnd':charEnd,'quote':quote,'kind':modeplate[mode],'mode':mode,'heading':heading,'framing':heading.title()+' / '+mode.replace('-',' '),'visualAction':action,'factualCaution':base['factualCaution']+' All people/places are illustrative; timing is editorial, not ASR.'})
(P/'story-beats.json').write_text(json.dumps({'kind':'line-by-line-story-coverage-revision-02','paragraphs':65,'beats':beats,'scriptTextUnchanged':True,'voiceRateFromOriginal':1.1,'timingIsEditorial':True,'policy':'Every paragraph and compound-list component has a visible beat. Extra shots may subdivide a beat but cannot replace its depicted action with a heading alone.'},indent=2,ensure_ascii=False)+'\n')
print(json.dumps({'paragraphs':65,'explicitStoryBeats':len(beats),'dedicatedModes':len(set(b['mode'] for b in beats))},indent=2))
