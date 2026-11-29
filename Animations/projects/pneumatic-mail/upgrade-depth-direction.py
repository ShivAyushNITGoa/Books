#!/usr/bin/env python3
"""R02 depth-treatment metadata, preserving the R01 narration and exact shot timeline."""
from pathlib import Path
import hashlib,json
P=Path(__file__).resolve().parent;DOC=P.parents[1]/'docs/productions/pneumatic-mail';R=P/'review/revision-01';load=lambda p:json.loads(p.read_text())
if load(P/'visual-treatment.json').get('revision',0)>2:raise SystemExit('R03 is active. This archived R02 builder must not overwrite the 3D direction.')
base=load(R/'storyboard.json.txt');a=load(P/'audio-settings.json');assert a==load(R/'audio-settings.json.txt')
notes={
'dispatch':'Cutaway postal room: back plaster and recessed mullioned windows, floor tiles, dimensional clerk with cap and uniform, four-legged counter, brass-rimmed terminal and shaded cylinder; foreground counter edge occludes the appropriate lower parts.',
'sorting':'Recessed eight-cell pigeonholes, letter bundles, human clerk, roller cradle, loaded/open solid carrier, separate incoming/outgoing pipe. Explicit XYZ surfaces support every prop.',
'receiver':'Receiving room with open terminal, flanged pipe, roller cradle and clerk. Carrier depth and cap thickness remain legible against the counter.',
'final':'Return to the same dimensional receiving-room plate; carrier arrives, cap moves aside, physical envelope lifts out. Keep the hero letter readable, not hidden behind the header.',
'cutaway':'Raised city block with solid facades, pavement, road markings and period carriage; exploded road/soil strata, exposed service gallery, inner-wall pipe and small moving carrier below.',
'alternatives':'Dimensional messenger, assembled cycle rims/frame and horse cart above a separate carrier pipe. Comparison marks refer to the tube leg only.',
'cities':'Three isolated raised architectural vignettes: clock-tower London, mansard/cornice Paris and stepped early New York skyline; separate local pipe sections, never an intercity route.',
'mechanism':'Bench-mounted open-wall pipe, real thickness at cut edges, carrier cross-section, folded letter solids, bands and end cap. Air markers sit inside the exposed channel.',
'compressor':'Depth-lit flywheel/rim/spokes, moving crank and piston, bolted housing, vertical air reservoir, distinct control valves and single-needle pressure dial; actual base and support feet.',
'tube':'Oblique cutaway cylinder in a brick/service gallery; visible inner pipe wall, brass joint rings, suspended fixtures, support saddles and background/foreground parallax. Solid carrier catches directional light.',
'jam':'Carrier visibly stops at a bent, obstructed pipe joint. Gallery columns, open-wall pipe, flanges and service parts stay dimensional; no claim that pressure magically clears the obstruction.',
'repair':'Service room with worker, exposed flanged joint, open hatch/removed cover, hand tool and spare fasteners on a supported work surface.',
'street':'Raised road and pavement, dense building blocks with windows/cornices, articulated carriage silhouettes, foreground clerk and urgent physical letter; scale is illustrative.',
'map':'Raised Paris tabletop network with street strips, river ribbon, extruded station nodes, multiple human-transfer links and physical carrier. All links remain schematic, not a surveyed map.',
'closure':'The same raised local network model is progressively deactivated; neighboring structures remain, and captions distinguish modern building systems from closed postal networks.',
'blueprint':'An oblique drafting table with paper thickness, graph lines, two raised endpoint models, a drawn route, ruler and pencil; not a fabricated archival document.',
'phone':'Solid unbranded phone body/screen, dimensional tapping hand and low-poly globe on a supported modern display; modern metaphor is distinct from historical physical transport.',
'comparison':'Solid phone and paper envelope share a comparison display; foreground carrier section makes the difference between digital messaging and physical transit explicit.',
'replacement':'Period postal van, mail-sorting table with bundles, or thick telephone/fax-like equipment above the quiet carrier pipe; options change per narration beat.',
'pipe-build':'Separated hollow pipe sections with visible wall thickness, gaskets/bolt rings, support saddles and spare fasteners assemble into one coherent bench-level run.',
'evidence':'A thick framed letter on a dimensional display bench with carrier, materials and contact shadows; original illustration, not invented photographic archive evidence.',
'analogy':'Raised modern screen and wireless comparison objects on a display board; physical cutaway carrier sits in front, and comparison marks remain unambiguous.',
'decades':'Three solid postal buildings linked by a foreground tube beneath a thick calendar display; physical carrier motion and support surfaces remain visible.'}
for s in base['shots']:
 s['visualAction']+=' DEPTH REVISION: '+notes[s['kind']]
 s['depthDirection']=notes[s['kind']]
 s['camera']['treatment']='Existing uninterrupted absolute-frame pan/log-zoom retained; distant wall, hero solids and near framing use separate parallax weights.'
base.update(revision=2,kind='pneumatic-mail-layered-2.5d-visual-camera-direction',treatment='XYZ orthographic solids, directional diffuse face lighting, depth sorting and three-plane parallax; Canvas path output',audioUnchangedInRevision=True,shotTimingUnchangedInRevision=True)
for p in [P/'storyboard.json',DOC/'direction-plan.json']:p.write_text(json.dumps(base,indent=2,ensure_ascii=False)+'\n')
(P/'shot-plan.js').write_text('// Revision02: 2.5D XYZ mesh scenes; exact R01 narration/timeline preserved.\nexport const shots='+json.dumps(base['shots'],indent=2,ensure_ascii=False)+';\n')
treatment={'revision':2,'requestedTreatment':'More detailed 2.5D or 3D scenes, via code','implementedTreatment':'Layered 2.5D with actual XYZ solid geometry, orthographic projection, face normals/diffuse lighting, painter visibility and plane-weighted camera motion','adapter':'Native canvas-2d bounded path runtime; project.style remains canvas-2d intentionally','modules':['mesh-art.js','dimensional-scenes.js','film.js','drawing.js','direction-math.js'],'meshFeatures':['boxes with independently lit front/side/top faces','twelve-sided metal cylinders and annular flanges','hollow pipe sections with back/interior wall and exposed cut edges','removable carrier end caps and folded letter solids','low-poly sculpted heads/hands and assembled limbs','contact-shadow polygons','back-face culling and face-depth sorting'],'layers':{'backWall':.24,'subject':.7,'foreground':[1.12,1.22]},'plateKinds':len(notes),'depthNotes':notes,'performanceBudget':{'maximumNativeShapes':500,'pathPointsPerFrame':16384},'notClaimed':['photorealism','ray tracing','PBR','full WebGL real-time 3D renderer','physics simulation','surveyed historical architecture/routes'],'audioSettingsSHA256':hashlib.sha256((P/'audio-settings.json').read_bytes()).hexdigest(),'voiceUnchanged':True,'shotTimingUnchanged':True,'scriptUnchanged':True,'renderAuthorized':False,'humanApproved':False}
(P/'visual-treatment.json').write_text(json.dumps(treatment,indent=2,ensure_ascii=False)+'\n')
print(json.dumps({'shots':len(base['shots']),'plateKinds':len(notes),'voiceUnchanged':True,'timingUnchanged':True,'revision':2},indent=2))
