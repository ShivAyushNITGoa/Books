import{T}from'./world/geometry.js';
// ============================================================================
// Jacquard loom - camera direction (engine from the bleed-hole film R08b calm
// camera; location tables authored for this film).
//
// ONE continuous camera through one persistent world, two kinds of motion:
//  * SAME LOCATION - the camera glides through one framing per shot on a
//    time-based cardinal spline (C1: it never stops between beats and never
//    snaps). Each framing is what that shot's narration names (FOCUS).
//  * NEW LOCATION - a fast corridor flight (0.55-1.8 s) on a centripetal
//    Catmull-Rom path through authored stations, timed with a minimum-jerk
//    profile (eases out of the dwell, peaks, eases into the next dwell). The
//    whole turn is compressed inside the flight, so location changes are
//    quick and crisp while same-location motion stays soft.
// No post-filter: every pose is analytic, deterministic and seekable.
// ============================================================================
const COLLIDERS=[]; // flights are threaded through open fronts and bays by STATIONS
// Framing vocabulary: first framing of a run = variant fitted to its box.
const FRAMINGS={
 fabric:[[[.35,1.8,2.45],[0,1.0,1.05]],[[-.4,1.7,2.4],[0,.98,1.05]],[[.6,1.55,2.3],[0,.95,1.1]]],
 loom:[[[2.4,3.7,8.6],[0,2.75,0]],[[-2.6,3.5,8.4],[0,2.7,0]],[[1.2,3.2,8.0],[0,2.6,.2]]],
 inventor:[[[-2.6,2.3,7.6],[-.9,2.0,.3]],[[-4.8,2.0,6.4],[-1.3,1.8,.4]],[[-1.4,2.6,7.2],[-1.0,2.0,.3]],[[-3.4,1.8,4.6],[-2.2,1.55,1.0]]],
 head:[[[2.9,4.6,3.6],[.45,3.75,-.1]],[[3.3,4.3,2.6],[.8,3.7,-.1]],[[2.4,5.0,3.4],[.6,3.8,-.1]]],
 cards:[[[2.25,4.85,1.15],[1.3,4.05,-.1]],[[2.0,4.6,1.35],[1.3,4.1,-.1]],[[2.4,4.7,.9],[1.32,4.05,-.12]]],
 threads:[[[2.3,2.5,3.6],[0,1.75,-.2]],[[-2.0,2.3,3.5],[0,1.7,-.2]],[[1.6,1.7,3.2],[0,1.3,0]]],
 reader:[[[-23.4,4.7,11.8],[-24,4.15,0]],[[-25.2,4.3,11.2],[-24,4.1,0]],[[-23,5.2,10.6],[-24,4.2,0]]],
 weave:[[[1.5,2.7,6.6],[0,2.25,.4]],[[-1.6,2.4,6.4],[0,2.2,.4]],[[.8,1.9,4.4],[0,1.4,.6]]],
 journey:[[[38,11,34],[80,15,-6]],[[30,14,30],[75,16,-6]]],
 babbage:[[[118.6,2.4,6.4],[121.8,1.65,-1.2]],[[117.2,2.2,5.6],[121.4,1.6,-1.2]],[[120.4,2.6,5.2],[121.6,1.6,-1.2]]],
 engine:[[[125.2,2.7,2.6],[123.1,1.7,-2.0]],[[121.4,2.6,2.2],[123.2,1.7,-2.0]],[[124.2,1.9,1.4],[123.0,1.5,-2.0]]],
 ada:[[[118.6,2.0,2.5],[116.8,1.2,-2.1]],[[115.0,2.1,2.0],[116.7,1.2,-2.2]]],
 notes:[[[116.5,1.95,-1.5],[116.38,.84,-2.5]],[[116.9,1.8,-1.7],[116.38,.84,-2.5]]],
 portrait:[[[119.9,2.65,-1.3],[119.6,2.6,-4.8]],[[118.9,2.5,-1.6],[119.6,2.6,-4.8]]],
 digital:[[[146.4,5.8,14.5],[146,5.3,-.5]],[[145.2,5.4,13.5],[146,5.2,-.5]]]};
export const BOXES_EXPORT=()=>BOXES;
const BOXES={
 fabric:[[-.8,.6,.75],[.8,1.1,1.42]],
 loom:[[-1.7,.3,-1.4],[1.7,5.2,1.4]],
 inventor:[[-2.8,0,-1.3],[1.6,4.4,1.4]],
 head:[[-1.05,2.55,-.65],[1.6,4.5,.45]],
 cards:[[1.12,3.95,-.4],[1.5,4.45,.2]],
 threads:[[-.9,.7,-1.2],[.9,3.3,.65]],
 reader:[[-25.9,1.1,-1],[-22.1,7.4,.7]],
 weave:[[-1.6,.5,-1.3],[1.6,4.4,1.4]],
 journey:[[20,8,-8],[60,22,0]],
 babbage:[[119.8,0,-2.9],[125,3.1,0]],
 engine:[[121.5,.5,-2.9],[125,3.1,-1.3]],
 ada:[[115.5,0,-3.1],[117.9,2.0,-1.2]],
 notes:[[115.86,.8,-2.9],[116.9,.92,-2.12]],
 portrait:[[119.0,1.75,-4.9],[120.2,3.45,-4.7]],
 digital:[[144.3,1.4,-.7],[147.7,9.4,0]]};
const MARGIN={cards:.1,notes:.1,fabric:.15,portrait:.2};
// Corridor stations between locations (eye positions only; the look is
// computed in flight). Interiors are left through their open south fronts or
// the study's east bay.
const STATIONS={
 'cards>reader':[[1.7,4.6,3.2],[-4,4.6,8.6],[-15,4.7,11.4]],
 'reader>threads':[[-12,3.6,10.5],[-3,3.0,7.5],[1.6,2.6,5.4]],
 'inventor>journey':[[-1.5,4.2,12.5],[12,8.5,16],[24,14,12]],
 'journey>babbage':[[66,16,12],[94,10,18],[116.5,3.3,11]],
 'notes>engine':[[117.1,2.7,.4]],
 'engine>portrait':[[121.6,2.95,1.2]],
 'portrait>digital':[[123.6,2.9,0],[127,3.0,0],[131,3.6,2.5],[138,4.6,9]]};
// When in the flight the look swings from the old subject to the new one
// (fraction of the flight). Backing in through the hero window keeps eyes on
// the stack until the window has been passed, then finds the window.
const ROT={'portrait>digital':[.25,.95]}; // keep looking ahead through the bay before turning to the exhibit
// Per-location living motion: creep (log distance per s), orbit (deg/s about
// the subject's vertical), maxOrbit (deg per location), minD (closest, m).
const LIVE={def:{creep:.05,orbit:2,maxOrbit:10},cards:{creep:.05,orbit:1.5,maxOrbit:8,minD:.7},notes:{creep:.05,orbit:0,minD:.8},fabric:{creep:.05,orbit:1.5,maxOrbit:8,minD:.9},journey:{creep:.03,orbit:1,maxOrbit:5}};
// Flight lead (fraction of the flight before the narration boundary).
const LEAD={};
const PACE={sweep:.8,burstMin:.5,burstMax:1.0,burstSweep:.95,anticip:.2,burstLead:.6,cruise:30,minFly:.55,maxFly:1.8,maxStretch:2.6,flightTurn:.26,lead:.35,minDwell:.35,turnPeak:7.2,keyAt:.45};
// R07 camera grammar (after the ATM film's camera-direction.js): inside a
// location every shot is ONE slow eased drift (zoom creep + orbit + a sine arc
// bow), and neighbouring shots are blended over ~0.68 s (2 x half). Location
// changes keep the collision-aware flights. ?cam=r06 restores the R06 bursts.
const CAMQ=(typeof location!=='undefined'&&new URLSearchParams(location.search).get('cam'))||'rich',MODE=CAMQ==='r06'?'r06':'drift',RICH=CAMQ==='rich',CALM=CAMQ==='calm'||RICH;
// R08 calm (default; ?cam=r07 = R07 drifts): slow-paced, the camera is still
// inside a location. A shot re-uses the previous pose outright when its subject
// already sits in a generous safe area at about the right size; otherwise the
// camera reframes with one slow eased crossfade. No creep, orbit or arc. Flights
// between locations stay continuous but slower and gentler.
// R08b (user: "fewer, slower reframes"): hold until a subject would really leave
// the frame (75 % of the half-width, 65 % of the half-height up, never into the
// caption band below -20 %) or change size by more than x1.6; when a reframe is
// needed it turns only as far as the wide dead zone requires, as a 2.2-3.2 s glide.
const CALMP={zx:.75,zy:.65,zyLow:.2,sizeHold:Math.log(1.6),dz:{x:.5,y:.4},half:1.1,turnRate:.3,zoomRate:.4,maxHalf:1.6,stagger:.45};
// R03 rich (default; ?cam=calm = the R08b-style still holds). User: "direction is
// good but lacking". The calm grouping/framing is kept (it is what reads well), but
// a held group is no longer frozen: following the Dario grammar (ANALYSIS s.4) every
// group is ONE motivated move eased over its span -- an orbit for parallax, a crane
// (height change) and a dolly in the location's zoom direction -- while the aim, set
// independently of the eye, leans towards whatever the narration names at that
// moment ("follow the idea"). Reframes between groups are fast transfers that settle
// (front-loaded speed, long ease-out) instead of 2-3 s glides. Every move is checked
// against the group's subjects and scaled down until they all stay readable.
const RICHP={orbit:3,orbitMax:12,crane:1.6,craneMax:6,dolly:.05,dollyMax:.18,follow:.42,angHold:14,
 // extra points a move must keep above the captions (the portrait's brass plaque)
 keep:{portrait:[[119.6,1.74,-4.76]]},craneDir:{portrait:1},
 // per-location amplitude (1 = full); ?camamp=cards:.5,weave:.8 overrides for A/B tests
 amp:{cards:.45},safe:{x:.86,yUp:.84,yLow:-.3}};
if(RICH&&typeof location!=='undefined'){const q=new URLSearchParams(location.search).get('camamp');if(q)for(const kv of q.split(',')){const[k,v]=kv.split(':');RICHP.amp[k]=+v;}}
if(RICH)Object.assign(CALMP,{zx:.52,zy:.5,sizeHold:Math.log(1.32),half:.5,turnRate:.7,zoomRate:1.1,maxHalf:.9,stagger:.32});
if(CALM)Object.assign(PACE,{cruise:18,minFly:1.0,maxFly:2.4,flightTurn:.2,maxStretch:3.0,turnPeak:5.2,minDwell:.5});
// (flights keep the calm pace: the user liked them, and the journey flight is at the speed limit)
const DRIFT={half:.34,arcSide:.05,arcUp:.02,arcAim:.07,arcFull:2.5,turnRate:.84,zoomRate:1.25,lead:.1,stagger:.3,maxHalf:1.1};
if(CALM)Object.assign(DRIFT,{stagger:CALMP.stagger,half:CALMP.half,turnRate:CALMP.turnRate,zoomRate:CALMP.zoomRate,maxHalf:CALMP.maxHalf,arcSide:0,arcUp:0});
function corners([mn,mx]){return[[mn[0],mn[1],mn[2]],[mx[0],mn[1],mn[2]],[mn[0],mx[1],mn[2]],[mx[0],mx[1],mn[2]],[mn[0],mn[1],mx[2]],[mx[0],mn[1],mx[2]],[mn[0],mx[1],mx[2]],[mx[0],mx[1],mx[2]]].map(a=>new T.Vector3(...a));}
function fit(origin,aim,focus,maxScale=2.6,margin=1){const camera=new T.PerspectiveCamera(42,9/16,.3,1600),target=new T.Vector3(...aim),vector=new T.Vector3(...origin).sub(target),points=corners(focus);let scale=1;
 const bmin0=focus.reduce((a,c)=>[Math.min(a[0],c[0]),Math.min(a[1],c[1]),Math.min(a[2],c[2])],[1e9,1e9,1e9]);
 const bmax0=focus.reduce((a,c)=>[Math.max(a[0],c[0]),Math.max(a[1],c[1]),Math.max(a[2],c[2])],[-1e9,-1e9,-1e9]);
 const M0=margin,inside0=q=>q[0]>bmin0[0]-M0&&q[0]<bmax0[0]+M0&&q[1]>bmin0[1]-M0&&q[1]<bmax0[1]+M0&&q[2]>bmin0[2]-M0&&q[2]<bmax0[2]+M0;
 for(let i=0;i<130&&scale<maxScale;i++){camera.position.copy(target).addScaledVector(vector,scale);camera.lookAt(target);camera.updateMatrixWorld();camera.updateProjectionMatrix();if(points.every(p=>{const v=p.clone().project(camera);return v.z<1&&Math.abs(v.x)<1.25&&v.y>-.6&&v.y<.95;})&&!inside0(camera.position.toArray()))return{eye:camera.position.toArray(),aim:[...aim]};scale*=1.035;}
 const bmin=focus.reduce((a,c)=>[Math.min(a[0],c[0]),Math.min(a[1],c[1]),Math.min(a[2],c[2])],[1e9,1e9,1e9]);
 const bmax=focus.reduce((a,c)=>[Math.max(a[0],c[0]),Math.max(a[1],c[1]),Math.max(a[2],c[2])],[-1e9,-1e9,-1e9]);
 const pos=s=>camera.position.copy(target).addScaledVector(vector,s).clone();
 let p=pos(scale);
 const inside=q=>q[0]>bmin[0]-M0&&q[0]<bmax[0]+M0&&q[1]>bmin[1]-M0&&q[1]<bmax[1]+M0&&q[2]>bmin[2]-M0&&q[2]<bmax[2]+M0;
 while(inside(p.toArray())&&scale<maxScale){scale*=1.05;p=pos(scale);}
 return{eye:p.toArray(),aim:[...aim]};}
const ACCENTS={holes:'push',pins:'push',row:'push',raise:'pull',different:'pull',bigger:'pull'};
const accent=w=>ACCENTS[String(w||'').toLowerCase().replace(/[^a-z-]/g,'')];
// Narration focus: what each shot's words name, as the framing it lands on.
const FOCUS={
 '001-fabric':{a:[0, 0.98, 1.0],d:1.45,dir:[0.15, 0.8, 0.62]},
 '002-fabric':{a:[0, 0.98, 1.0],d:1.45,dir:[0.15, 0.8, 0.62]},
 '003-fabric':{a:[0, 0.98, 1.0],d:1.45,dir:[0.15, 0.8, 0.62]},
 '004-fabric':{a:[0, 1.0, 1.0],d:1.75,dir:[0.15, 0.8, 0.62]},
 '005-loom':{a:[0, 2.65, 0.3],d:9.2,dir:[0.22, 0.1, 1]},
 '006-loom':{a:[0, 2.65, 0.3],d:9.2,dir:[0.22, 0.1, 1]},
 '007-loom':{a:[0, 2.65, 0.3],d:9.2,dir:[0.22, 0.1, 1]},
 '008-loom':{a:[0, 2.65, 0.3],d:9.2,dir:[0.22, 0.1, 1]},
 '009-inventor':{a:[-1.2, 1.9, 0.45],d:6.6,dir:[-0.32, 0.14, 1]},
 '010-inventor':{a:[-1.2, 1.9, 0.45],d:6.6,dir:[-0.32, 0.14, 1]},
 '011-inventor':{a:[-1.2, 1.9, 0.45],d:6.6,dir:[-0.32, 0.14, 1]},
 '012-inventor':{a:[-1.2, 1.9, 0.45],d:6.6,dir:[-0.32, 0.14, 1]},
 '013-inventor':{a:[-1.8, 1.75, 0.65],d:5.2,dir:[-0.22, 0.12, 1]},
 '014-inventor':{a:[-1.8, 1.75, 0.65],d:5.2,dir:[-0.22, 0.12, 1]},
 '015-inventor':{a:[-1.8, 1.75, 0.65],d:5.2,dir:[-0.22, 0.12, 1]},
 '016-inventor':{a:[-1.8, 1.75, 0.65],d:5.2,dir:[-0.22, 0.12, 1]},
 '017-head':{a:[0.5, 3.8, -0.1],d:3.7,dir:[0.55, 0.3, 0.75]},
 '018-head':{a:[0.5, 3.8, -0.1],d:3.7,dir:[0.55, 0.3, 0.75]},
 '019-threads':{a:[0, 1.95, -0.15],d:4.4,dir:[0.42, 0.12, 0.9]},
 '020-threads':{a:[0, 1.95, -0.15],d:4.4,dir:[0.42, 0.12, 0.9]},
 '021-threads':{a:[0, 1.95, -0.15],d:4.4,dir:[0.42, 0.12, 0.9]},
 '022-head':{a:[0.95, 3.9, -0.1],d:3.0,dir:[0.62, 0.25, 0.72]},
 '023-head':{a:[0.95, 3.9, -0.1],d:3.0,dir:[0.62, 0.25, 0.72]},
 '024-cards':{a:[1.3, 4.0, -0.1],d:2.1,dir:[0.55, 0.3, 0.75]},
 '025-cards':{a:[1.35, 3.8, -0.1],d:1.45,dir:[0.72, 0.22, 0.62]},
 '026-cards':{a:[1.35, 3.8, -0.1],d:1.45,dir:[0.72, 0.22, 0.62]},
 '027-cards':{a:[1.35, 3.8, -0.1],d:1.45,dir:[0.72, 0.22, 0.62]},
 '028-cards':{a:[1.35, 3.8, -0.1],d:1.45,dir:[0.72, 0.22, 0.62]},
 '029-cards':{a:[1.35, 3.8, -0.1],d:1.45,dir:[0.72, 0.22, 0.62]},
 '030-cards':{a:[1.35, 3.8, -0.1],d:1.45,dir:[0.72, 0.22, 0.62]},
 '031-cards':{a:[1.35, 3.8, -0.1],d:1.45,dir:[0.72, 0.22, 0.62]},
 '032-cards':{a:[1.3, 4.2, -0.1],d:1.15,dir:[0.78, 0.14, 0.6]},
 '033-cards':{a:[1.3, 4.2, -0.1],d:1.15,dir:[0.78, 0.14, 0.6]},
 '034-cards':{a:[1.3, 4.2, -0.1],d:1.15,dir:[0.78, 0.14, 0.6]},
 '035-cards':{a:[1.3, 4.2, -0.1],d:1.15,dir:[0.78, 0.14, 0.6]},
 '036-reader':{a:[-24, 4.05, 0],d:11.2,dir:[0.04, 0.07, 1]},
 '037-reader':{a:[-24, 4.05, 0],d:11.2,dir:[0.04, 0.07, 1]},
 '038-reader':{a:[-24.3, 3.95, 0],d:9.8,dir:[0.04, 0.07, 1]},
 '039-reader':{a:[-24.3, 3.95, 0],d:9.8,dir:[0.04, 0.07, 1]},
 '040-reader':{a:[-23.7, 3.95, 0],d:9.8,dir:[0.04, 0.07, 1]},
 '041-reader':{a:[-23.7, 3.95, 0],d:9.8,dir:[0.04, 0.07, 1]},
 '042-threads':{a:[0, 1.1, 0.15],d:3.0,dir:[0.3, 0.85, 0.65]},
 '043-threads':{a:[0, 1.1, 0.15],d:3.0,dir:[0.3, 0.85, 0.65]},
 '044-threads':{a:[0, 1.1, 0.15],d:3.0,dir:[0.3, 0.85, 0.65]},
 '045-threads':{a:[0, 1.1, 0.15],d:2.6,dir:[0.3, 0.85, 0.65]},
 '046-threads':{a:[0, 1.1, 0.15],d:2.6,dir:[0.3, 0.85, 0.65]},
 '047-weave':{a:[0, 2.6, 0.3],d:7.6,dir:[0.2, 0.12, 1]},
 '048-weave':{a:[0, 2.6, 0.3],d:7.6,dir:[0.2, 0.12, 1]},
 '049-weave':{a:[0, 2.6, 0.3],d:7.6,dir:[0.2, 0.12, 1]},
 '050-weave':{a:[0, 1.35, 0.6],d:4.4,dir:[0.15, 0.42, 1]},
 '051-weave':{a:[0, 1.35, 0.6],d:4.4,dir:[0.15, 0.42, 1]},
 '052-weave':{a:[0, 1.35, 0.6],d:4.4,dir:[0.15, 0.42, 1]},
 '053-inventor':{a:[-1.8, 1.75, 0.65],d:4.6,dir:[-0.12, 0.14, 1]},
 '054-journey':{a:[44,19,-6.5],d:16,dir:[-0.75, -0.12, 0.65]},
 '055-journey':{a:[50,20,-7],d:16,dir:[-0.75, -0.12, 0.65]},
 '056-babbage':{a:[121.3, 1.5, -1.0],d:6.6,dir:[-0.35, 0.2, 1]},
 '057-babbage':{a:[121.3, 1.5, -1.0],d:6.6,dir:[-0.35, 0.2, 1]},
 '058-babbage':{a:[121.0, 1.55, -0.9],d:4.6,dir:[-0.25, 0.14, 1]},
 '059-babbage':{a:[121.0, 1.55, -0.9],d:4.6,dir:[-0.25, 0.14, 1]},
 '060-babbage':{a:[121.0, 1.55, -0.9],d:4.6,dir:[-0.25, 0.14, 1]},
 '061-babbage':{a:[121.0, 1.55, -0.9],d:4.6,dir:[-0.25, 0.14, 1]},
 '062-engine':{a:[123.3, 1.65, -2.0],d:7.4,dir:[0.22, 0.18, 1]},
 '063-engine':{a:[123.3, 1.65, -2.0],d:7.4,dir:[0.22, 0.18, 1]},
 '064-engine':{a:[123.3, 1.65, -2.0],d:7.4,dir:[0.22, 0.18, 1]},
 '065-engine':{a:[122.0, 1.95, -2.0],d:2.75,dir:[0.12, 0.15, 1]},
 '066-engine':{a:[122.0, 1.95, -2.0],d:2.75,dir:[0.12, 0.15, 1]},
 '067-engine':{a:[122.0, 1.95, -2.0],d:2.75,dir:[0.12, 0.15, 1]},
 '068-ada':{a:[116.75, 1.2, -2.1],d:4.8,dir:[0.45, 0.22, 1]},
 '069-ada':{a:[116.75, 1.2, -2.1],d:4.0,dir:[0.45, 0.22, 1]},
 '070-ada':{a:[116.75, 1.2, -2.1],d:4.0,dir:[0.45, 0.22, 1]},
 '071-ada':{a:[116.75, 1.2, -2.1],d:4.0,dir:[0.45, 0.22, 1]},
 '072-notes':{a:[116.38, 0.86, -2.56],d:1.75,dir:[0.0, 0.85, 0.53]},
 '073-notes':{a:[116.38, 0.86, -2.56],d:1.75,dir:[0.0, 0.85, 0.53]},
 '074-notes':{a:[116.38, 0.86, -2.56],d:1.75,dir:[0.0, 0.85, 0.53]},
 '075-notes':{a:[116.38, 0.86, -2.56],d:1.75,dir:[0.0, 0.85, 0.53]},
 '076-notes':{a:[116.38, 0.86, -2.56],d:1.75,dir:[0.0, 0.85, 0.53]},
 '077-engine':{a:[123.2, 1.6, -2.0],d:5.9,dir:[-0.2, 0.2, 1]},
 '078-engine':{a:[123.2, 1.6, -2.0],d:5.9,dir:[-0.2, 0.2, 1]},
 '079-engine':{a:[124.0, 1.6, -1.8],d:3.7,dir:[0.15, 0.15, 1]},
 '080-engine':{a:[124.0, 1.6, -1.8],d:3.7,dir:[0.15, 0.15, 1]},
 '081-engine':{a:[124.0, 1.6, -1.8],d:3.7,dir:[0.15, 0.15, 1]},
 '082-portrait':{a:[119.6, 2.5, -4.8],d:3.0,dir:[0.08, 0, 1]},
 '083-portrait':{a:[119.6, 2.5, -4.8],d:3.0,dir:[0.08, 0, 1]},
 '084-portrait':{a:[119.6, 2.5, -4.8],d:3.0,dir:[0.08, 0, 1]},
 '085-portrait':{a:[119.6, 2.5, -4.8],d:3.0,dir:[0.08, 0, 1]},
 '086-digital':{a:[146, 7.6, -0.5],d:5.4,dir:[0.05, 0.05, 1]},
 '087-digital':{a:[146, 7.6, -0.5],d:5.4,dir:[0.05, 0.05, 1]},
 '088-digital':{a:[146, 7.6, -0.5],d:5.4,dir:[0.05, 0.05, 1]},
 '089-digital':{a:[146, 5.6, -0.5],d:5.6,dir:[0.05, 0.05, 1]},
 '090-digital':{a:[146, 5.6, -0.5],d:5.6,dir:[0.05, 0.05, 1]},
 '091-digital':{a:[146, 6.0, -0.5],d:14.6,dir:[0.05, 0.06, 1]},
 '092-digital':{a:[146, 6.0, -0.5],d:14.6,dir:[0.05, 0.06, 1]},
 '093-digital':{a:[146, 6.0, -0.5],d:14.6,dir:[0.05, 0.06, 1]},
 '094-digital':{a:[146, 6.0, -0.5],d:14.6,dir:[0.05, 0.06, 1]},
 '095-digital':{a:[146, 6.0, -0.5],d:14.6,dir:[0.05, 0.06, 1]},
 '096-digital':{a:[146, 6.0, -0.5],d:14.6,dir:[0.05, 0.06, 1]}};
const ANCHOR={};
// ---------------------------------------------------------------- vectors
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const len=a=>Math.hypot(a[0],a[1],a[2]),norm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l];},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const lerp=(a,b,u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u];
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const minJerk=u=>{u=clamp(u);return u*u*u*(10-15*u+6*u*u);};
function slerpDir(a,b,u){const c=clamp(dot(a,b),-1,1),th=Math.acos(c);if(th<1e-5)return[...a];
 if(Math.PI-th<1e-3){const ax=norm(Math.abs(a[1])<.9?[-a[2],0,a[0]]:[1,0,0]);const s=Math.sin(Math.PI*u),k=Math.cos(Math.PI*u);return norm(add(mul(a,k),mul(ax,s)));}
 const s=Math.sin(th);return norm(add(mul(a,Math.sin((1-u)*th)/s),mul(b,Math.sin(u*th)/s)));}
// ---------------------------------------------------------------- framings
function framePass(runs){
 for(const run of runs){let prev=null;
  run.shots.forEach((shot,si)=>{
   const box=BOXES[run.scene].map(c=>[...c]),mg=MARGIN[run.scene]??1;let f;
   if(si===0){const A=ANCHOR[shot.id],[e,a]=A||FRAMINGS[run.scene][shot.variant%FRAMINGS[run.scene].length];
    f=A?{eye:[...e],aim:[...a]}:fit(e,a,box,1.5,mg);}
   else{const k=clamp(shot.end-shot.start,.55,1.1),mv=accent(shot.trigger)||'push',d=sub(prev.eye,prev.aim),dist=len(d),fwd=norm(d);let e=[...prev.eye];
    if(mv==='push')e=add(e,mul(fwd,-dist*.14*k));
    else if(mv==='pull')e=add(e,mul(fwd,dist*.22*k));
    else if(mv==='punch')e=add(e,mul(fwd,-dist*.3*k));
    else if(mv==='rise')e=[e[0],e[1]+dist*.1*k,e[2]];
    else if(mv==='arc'){const th=(si%2?1:-1)*.2*k,c=Math.cos(th),s=Math.sin(th);e=[prev.aim[0]+d[0]*c-d[2]*s,e[1],prev.aim[2]+d[0]*s+d[2]*c];}
    f=mv==='punch'?{eye:e,aim:[...prev.aim]}:fit(e,prev.aim,box,2.2,mg);}
   const F=FOCUS[shot.id];
   if(F&&F.a&&!(si===0&&ANCHOR[shot.id])){const base=prev||f,dv=F.dir||sub(base.eye,F.a);f={eye:add(F.a,mul(norm(dv),F.d)),aim:[...F.a]};}
   shot.frame=f;shot.camera={start:f,end:f,move:accent(shot.trigger)||'glide'};prev=f;});}}
// One zoom direction per location (R03b): the shot-to-shot subject distance is
// replaced by its best monotone fit (weighted isotonic regression on log
// distance, pool-adjacent-violators), so a location either keeps pushing in
// or keeps easing out, never in-out-in. Framing direction and aim are kept.
function isotonic(y,w){const B=[];for(let i=0;i<y.length;i++){B.push({v:y[i],w:w[i],n:1});
  while(B.length>1&&B.at(-2).v>B.at(-1).v){const b=B.pop(),a=B.pop();B.push({v:(a.v*a.w+b.v*b.w)/(a.w+b.w),w:a.w+b.w,n:a.n+b.n});}}
 return B.flatMap(b=>Array(b.n).fill(b.v));}
function monotoneZoom(runs){
 for(const run of runs){const S=run.shots;if(S.length<2){run.zoomDir=-1;continue;}
  const y=S.map(s=>Math.log(len(sub(s.frame.eye,s.frame.aim)))),w=S.map((s,i)=>Math.max(.2,s.end-s.start)*(i?1:.25)); // the arrival framing yields: the flight lands at the scale the location keeps
  const up=isotonic(y,w),dn=isotonic(y.map(v=>-v),w).map(v=>-v);
  const err=f=>f.reduce((a,v,i)=>a+w[i]*(v-y[i])**2,0),pick=err(up)<err(dn)?up:dn;
  run.zoomDir=pick===up?1:-1;
  S.forEach((s,i)=>{const f=s.frame,d=norm(sub(f.eye,f.aim));s.frame={eye:add(f.aim,mul(d,Math.exp(pick[i]))),aim:[...f.aim]};s.camera={...s.camera,start:s.frame,end:s.frame};});}}
// ---------------------------------------------------------------- corridor path
function catmull(pts){ // centripetal Catmull-Rom, sampled densely with arc length
 const P=[add(pts[0],sub(pts[0],pts[1]||pts[0])),...pts,add(pts.at(-1),sub(pts.at(-1),pts.at(-2)||pts.at(-1)))];
 const S=[],per=24;
 for(let i=1;i<P.length-2;i++){const p0=P[i-1],p1=P[i],p2=P[i+1],p3=P[i+2];
  const t0=0,t1=t0+Math.sqrt(len(sub(p1,p0))||1e-4),t2=t1+Math.sqrt(len(sub(p2,p1))||1e-4),t3=t2+Math.sqrt(len(sub(p3,p2))||1e-4);
  for(let j=(i===1?0:1);j<=per;j++){const t=t1+(t2-t1)*j/per;
   const A1=add(mul(p0,(t1-t)/(t1-t0)),mul(p1,(t-t0)/(t1-t0))),A2=add(mul(p1,(t2-t)/(t2-t1)),mul(p2,(t-t1)/(t2-t1))),A3=add(mul(p2,(t3-t)/(t3-t2)),mul(p3,(t-t2)/(t3-t2)));
   const B1=add(mul(A1,(t2-t)/(t2-t0)),mul(A2,(t-t0)/(t2-t0))),B2=add(mul(A2,(t3-t)/(t3-t1)),mul(A3,(t-t1)/(t3-t1)));
   S.push(add(mul(B1,(t2-t)/(t2-t1)),mul(B2,(t-t1)/(t2-t1))));}}
 const cum=[0];for(let i=1;i<S.length;i++)cum.push(cum[i-1]+len(sub(S[i],S[i-1])));
 return{S,cum,L:cum.at(-1)};}
function along(path,s){const{S,cum}=path;s=clamp(s,0,path.L);let lo=0,hi=cum.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(cum[m]<=s)lo=m;else hi=m;}
 const seg=cum[hi]-cum[lo]||1,u=(s-cum[lo])/seg;return{p:lerp(S[lo],S[hi],u),tan:norm(sub(S[hi],S[lo]))};}
// ---------------------------------------------------------------- compile
let GLOBAL=null;
export function compileDirection(shots){
 const runs=[];
 for(const shot of shots){let run=runs.at(-1);if(!run||run.scene!==shot.scene){run={id:runs.length,scene:shot.scene,start:shot.start,end:shot.end,shots:[]};runs.push(run);}run.end=shot.end;run.shots.push(shot);shot.run=run.id;}
 framePass(runs);monotoneZoom(runs);
 // plan, then measure the real flights; any flight that turns harder than the
 // crisp limit is lengthened and the whole timeline is re-planned (max 4 passes)
 const over={};let plan;
 for(let pass=0;pass<4;pass++){plan=planTimeline(runs,over);let ok=true;
  for(const tr of plan.transfers){const pk=peakTurn(tr);tr.peak=pk;
   if(pk>PACE.flightTurn&&tr.D<PACE.maxStretch-1e-3){over[tr.pair]=Math.min(PACE.maxStretch,tr.D*Math.min(1.6,pk/PACE.flightTurn*1.04));ok=false;}}
  if(ok)break;}
 const{transfers}=plan;
 // exported key list (tagged keys mark flight spans)
 const keys=[];
 runs.forEach((run,ri)=>{for(const k of run.keys)keys.push({t:k.t,eye:k.eye,aim:k.aim});
  const tr=transfers[ri];if(tr){keys[keys.length-1].tag=1;for(const w of tr.wps)keys.push(w);}});
 keys.sort((a,b)=>a.t-b.t);
 GLOBAL={runs,transfers,keys};
 for(const s of shots){const a=rawPose(s.start+1e-4),b=rawPose(s.end-1e-4);s.camera.start={eye:a.eye,aim:a.aim};s.camera.end={eye:b.eye,aim:b.aim};}
 return runs;}
function planTimeline(runs,over){
 // flights: duration from path length and from the size of the turn
 const transfers=[];
 for(let ri=1;ri<runs.length;ri++){const A=runs[ri-1],B=runs[ri],pair=A.scene+'>'+B.scene,st=STATIONS[pair]||[];
  const dep=A.shots.at(-1).frame,arr=B.shots[0].frame;
  const pts=[dep.eye,...st,arr.eye];let L=0;for(let i=1;i<pts.length;i++)L+=len(sub(pts[i],pts[i-1]));
  const d0=norm(sub(dep.aim,dep.eye)),d1=norm(sub(arr.aim,arr.eye)),theta=Math.acos(clamp(dot(d0,d1),-1,1));
  const D=over[pair]??Math.max(clamp(L/PACE.cruise,PACE.minFly,PACE.maxFly),theta*1.875/(.72*PACE.turnPeak));
  transfers.push({pair,T:A.end,D,a:LEAD[pair]??PACE.lead,st,theta,prevRunIdx:ri-1,arrivalRunIdx:ri,rot:ROT[pair]||[.05,.75]});}
 // dwell solver: every location keeps at least PACE.minDwell on screen
 for(let pass=0;pass<4;pass++)for(let ri=1;ri<runs.length-1;ri++){const tin=transfers[ri-1],tout=transfers[ri];
  const gap=(tout.T-tout.a*tout.D)-(tin.T+(1-tin.a)*tin.D);
  if(gap<PACE.minDwell){let need=PACE.minDwell-gap;
   const g1=(.85-tin.a)*tin.D,g2=(tout.a-.12)*tout.D,tot=Math.max(1e-6,g1+g2),take=Math.min(need,tot);
   tin.a+=take*g1/tot/tin.D;tout.a-=take*g2/tot/tout.D;need-=take;
   if(need>1e-6){const k=Math.max(.6,1-need/(tin.D*(1-tin.a)+tout.D*tout.a));tin.D=Math.max(.45,tin.D*k);tout.D=Math.max(.45,tout.D*k);}}}
 for(const tr of transfers){tr.t0=tr.T-tr.a*tr.D;tr.t1=tr.t0+tr.D;tr.departAt=tr.t0;tr.arrivalAt=tr.t1;}
 // dwell keys inside each location
 runs.forEach((run,ri)=>{const tA=ri?transfers[ri-1].t1:run.start,tB=ri<runs.length-1?transfers[ri].t0:run.end;
  if(MODE==='drift'){if(ri)transfers[ri-1].depEye=runs[ri-1].keys.at(-1).eye;buildDrift(run,ri,tA,tB,ri?transfers[ri-1]:null,ri<runs.length-1);return;}
  const K=[{t:tA,eye:[...run.shots[0].frame.eye],aim:[...run.shots[0].frame.aim]}];
  run.shots.forEach((s,si)=>{if(si===0)return;const pk=K.at(-1);
   // big framing changes (zoom ratio, re-aim) get more time: same-location motion stays soft
   const dA=len(sub(pk.eye,pk.aim)),dB=len(sub(s.frame.eye,s.frame.aim)),turn=Math.acos(clamp(dot(norm(sub(pk.aim,pk.eye)),norm(sub(s.frame.aim,s.frame.eye))),-1,1));
   const need=Math.max(.3+.45*Math.abs(Math.log(dB/dA))+.9*turn+.04*len(sub(s.frame.eye,pk.eye))/Math.max(1,Math.min(dA,dB)),turn/(HFOV*PACE.sweep)); // background sweep cap (screen widths per s, avg)
   const kt=Math.min(s.end-.05,Math.max(s.start+clamp(PACE.keyAt*(s.end-s.start),.2,.55),pk.t+need));
   if(kt>pk.t+.25&&kt<tB-.2)K.push({t:kt,eye:[...s.frame.eye],aim:[...s.frame.aim],ss:s.start});});
  const last=run.shots.at(-1).frame;
  K.push({t:Math.max(tB,K.at(-1).t+.05),eye:[...last.eye],aim:[...last.aim]});
  if(K.length>2&&K.at(-2).eye.every((v,j)=>v===last.eye[j])&&K.at(-1).t-K.at(-2).t<.3)K.splice(K.length-2,1);
  if(ri)transfers[ri-1].depEye=runs[ri-1].keys.at(-1).eye;live(run,K,ri?transfers[ri-1]:null);deadZone(K); // live moves are about the true subject; the composer then only relaxes the aim
  settle(K,ri<runs.length-1);
  // subject-relative interpolation: aim, viewing direction and log distance are
  // splined separately, so the distance follows its keys monotonically
  // (Fritsch-Carlson slopes) and the zoom can never wobble between keys
  for(const k of K){const v=sub(k.eye,k.aim);k.n=norm(v);k.ld=Math.log(len(v));}
  for(let k=0;k<K.length;k++){const p=K[k-1],n=K[k+1],c=K[k];
   const near=p&&n?clamp(2*Math.exp(c.ld)/(Math.exp(p.ld)+Math.exp(n.ld)),.25,1):1;
   const a=p||c,b=n||c,w=p&&n?.9*near:.55,dt=b.t-a.t||1;
   c.ta=b===a?[0,0,0]:mul(sub(b.aim,a.aim),w/dt);c.tn=b===a?[0,0,0]:mul(sub(b.n,a.n),w/dt);
   if(p&&n){const s0=(c.ld-p.ld)/(c.t-p.t),s1=(n.ld-c.ld)/(n.t-c.t);c.tl=s0*s1<=0?0:2/(1/s0+1/s1);}
   else c.tl=b===a?0:(b.ld-a.ld)/dt*.55;
   const d=Math.exp(c.ld);c.te=add(add(c.ta,mul(c.tn,d)),mul(c.n,d*c.tl));}
  run.keys=K;run.dwellStart=tA;run.dwellEnd=K.at(-1).t;});
 // flight geometry from the real dwell end and arrival poses, C1 at both ends
 transfers.forEach(tr=>{const A=runs[tr.prevRunIdx],B=runs[tr.arrivalRunIdx],dk=A.keys.at(-1),ak=B.keys[0];
  prepFlight(tr,dk,ak,A.scene,B.scene);tr.ve0=dk.te;tr.va0=dk.ta;tr.ve1=ak.te;tr.va1=ak.ta;
  tr.wps=tr.st.map(p=>{let best=0,bd=1e9;for(let j=0;j<tr.path.S.length;j++){const d=len(sub(tr.path.S[j],p));if(d<bd){bd=d;best=j;}}
   const sFrac=tr.path.cum[best]/(tr.path.L||1);let lo=0,hi=1;for(let it=0;it<30;it++){const m=(lo+hi)/2;if(minJerk(m)<sFrac)lo=m;else hi=m;}
   return{t:tr.t0+tr.D*lo,eye:[...p],aim:[...tr.dest],tag:1};});});
 return{transfers};}
// Dead-zone composer (R04, after Cinemachine's composer): the subject may sit
// anywhere inside a central dead zone without the camera re-aiming; only when
// it would leave the zone does the look turn, and only far enough to bring it
// back to the zone edge. Removes small nervous pans between shots of the same
// location and leaves the subject framed off-centre (thirds-like) at times.
const HFOV=2*Math.atan(Math.tan(21*Math.PI/180)*9/16),DZ={x:.3*Math.tan(HFOV/2),y:.22*Math.tan(21*Math.PI/180)}; // below centre only a quarter of y: captions own the lower frame
function deadZone(K,Z=DZ){let L=norm(sub(K[0].aim,K[0].eye));
 for(let k=1;k<K.length;k++){const e=K[k].eye,sp=K[k].aim,sd=sub(sp,e),dist=len(sd);let l=[...L];
  for(let it=0;it<4;it++){const r=norm(cross(l,[0,1,0])),u=cross(r,l),z=dot(sd,l);if(z<=.1*dist){l=norm(sd);break;}
   const x=dot(sd,r)/z,y=dot(sd,u)/z,cx=clamp(x,-Z.x,Z.x),cy=clamp(y,-Z.y*.25,Z.y);if(x===cx&&y===cy)break;
   l=norm(add(add(l,mul(r,(x-cx)*.95)),mul(u,(y-cy)*.95)));}
  K[k].aim=add(e,mul(l,dist));L=l;}}
// Transfer -> settle (R06, house camera reference: "many camera changes are
// brief bursts followed by comparatively quiet reading periods; speed contrast
// is central"). Each reframe inside a location becomes a short eased burst that
// lands on its key; before it, the camera only drifts a little toward the next
// framing (anticipation). Bursts are sized by re-aim angle, zoom ratio and the
// sweep cap so they stay smooth.
function settle(K,last){const out=[K[0]];
 for(let k=1;k<K.length;k++){const a=K[k-1],b=K[k],dt=b.t-a.t;
  const turn=Math.acos(clamp(dot(norm(sub(a.aim,a.eye)),norm(sub(b.aim,b.eye))),-1,1)),zr=Math.abs(Math.log(len(sub(b.eye,b.aim))/len(sub(a.eye,a.aim)))),mv=len(sub(b.eye,a.eye))/Math.max(1,len(sub(b.eye,b.aim)));
  const m=Math.min(dt-.14,clamp(Math.max(PACE.burstMin,turn/(HFOV*PACE.burstSweep),.3+.45*zr,.3+.25*mv),PACE.burstMin,PACE.burstMax));
  const isEnd=last&&k===K.length-1; // the final key hands over to a flight: keep its momentum, no settle
  // a shot's landing burst begins before the shot does (by PACE.burstLead), so the
  // new subject is entering frame as its words start; it never lands later
  const ts=b.ss!=null?Math.min(b.t-m,b.ss-PACE.burstLead):b.t-m;
  if(!isEnd&&m>=PACE.burstMin&&ts-a.t>.3){const f=PACE.anticip;out.push({t:ts,eye:lerp(a.eye,b.eye,f),aim:lerp(a.aim,b.aim,f)});}
  out.push(b);}
 K.splice(0,K.length,...out);}
// The living camera (R04): inside a location the camera never stands still.
// 1. creep: the subject distance keeps moving in the location's one zoom
//    direction by at least LIVE.creep (log units per second);
// 2. orbit: the eye circles the subject about the vertical, one way only,
//    in the direction the arrival flight was already travelling.
// The arrival pose itself is untouched, so flights land exactly where planned.
function live(run,K,tin){const L=LIVE[run.scene]||LIVE.def,dir=run.zoomDir>0?1:-1;
 for(let k=1;k<K.length;k++){const pd=len(sub(K[k-1].eye,K[k-1].aim)),v=sub(K[k].eye,K[k].aim),d=len(v),dt=K[k].t-K[k-1].t;
  let want=dir<0?Math.min(d,pd*Math.exp(-L.creep*dt)):Math.max(d,pd*Math.exp(L.creep*dt));
  // creep never strays more than `stray` (default 25%) from the framing it serves
  const sy=L.stray??.25;if(dir<0&&want<(1-sy)*d)want=Math.min(pd,(1-sy)*d);if(dir>0&&want>(1+sy)*d)want=Math.max(pd,(1+sy)*d);want=Math.max(want,L.minD||0);
  K[k].eye=add(K[k].aim,mul(norm(v),want));}
 const T=K.at(-1).t-K[0].t;if(!L.orbit||T<.4)return;
 const rate=Math.min(L.orbit,L.maxOrbit/T)*Math.PI/180;
 let sg=1;if(tin){const r=sub(K[0].eye,K[0].aim),tang=[r[2],0,-r[0]],mom=sub(K[0].eye,tin.st.length?tin.st.at(-1):runs0(tin));sg=dot(tang,mom)>=0?1:-1;}
 for(let k=1;k<K.length;k++){const ph=sg*rate*(K[k].t-K[0].t),c=Math.cos(ph),s=Math.sin(ph),r=sub(K[k].eye,K[k].aim);
  K[k].eye=[K[k].aim[0]+r[0]*c+r[2]*s,K[k].eye[1],K[k].aim[2]-r[0]*s+r[2]*c];}}
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
// cubic ease with end slopes s0,s1 (0,0 = the ATM smoothstep; 1 = keep momentum into/out of a flight)
const ease=(x,s0,s1)=>{x=clamp(x);return(s0+s1-2)*x*x*x+(3-2*s0-s1)*x*x+s0*x;};
const rotY=(n,th)=>{const c=Math.cos(th),s=Math.sin(th);return[n[0]*c+n[2]*s,n[1],-n[0]*s+n[2]*c];};
function buildDrift(run,ri,tA,tB,tin,hasOut){const L=LIVE[run.scene]||LIVE.def,dir=run.zoomDir>0?1:-1,sy=L.stray??.25;
 let S=run.shots.map(s=>({s,t0:Math.max(s.start,tA),t1:Math.min(s.end,tB)})).filter(x=>x.t1-x.t0>.2);
 if(!S.length)S=[{s:run.shots[0],t0:tA,t1:tB}];
 S[0].t0=tA;S.at(-1).t1=Math.max(tB,tA+.05);for(let i=0;i+1<S.length;i++)S[i].t1=S[i+1].t0;
 // each shot's framing (dead-zone relaxed so small subject shifts don't re-aim)
 const K=S.map(x=>({t:(x.t0+x.t1)/2,eye:[...x.s.frame.eye],aim:[...x.s.frame.aim]}));deadZone(K,CALM?{x:CALMP.dz.x*Math.tan(HFOV/2),y:CALMP.dz.y*Math.tan(21*Math.PI/180)}:DZ);
 // orbit one way only, the way the arrival flight was travelling
 let sg=1;if(tin){const r=sub(K[0].eye,K[0].aim),tang=[r[2],0,-r[0]],mom=sub(K[0].eye,tin.st.length?tin.st.at(-1):runs0(tin));sg=dot(tang,mom)>=0?1:-1;}
 const rate=L.orbit?Math.min(L.orbit,L.maxOrbit/Math.max(.4,tB-tA))*Math.PI/180:0,minLd=L.minD?Math.log(L.minD):-9;
 let prevE=null;
 S.forEach((x,i)=>{const k=K[i],v=sub(k.eye,k.aim),m=Math.log(len(v)),n=norm(v),T=x.t1-x.t0;
  // zoom: the shot creeps through its framing in the location's one direction;
  // it never steps back (monotone across shots) and never strays far from it
  const z=L.creep*T;let s0=m-dir*z/2;if(prevE!=null&&dir*(s0-prevE)<0)s0=prevE;
  const lim=m+Math.log(1+dir*sy);let e=s0+dir*z;if(dir*(e-lim)>0)e=dir*(lim-s0)>0?lim:s0;
  s0=Math.max(s0,minLd);e=Math.max(e,minLd);prevE=e;
  const th=sg*rate*T,w=Math.min(1,T/DRIFT.arcFull),d=Math.exp(m),l=mul(n,-1),r=norm(cross(l,[0,1,0])),u=cross(r,l),as=(i%2?-1:1)*sg;
  Object.assign(x,{a:[...k.aim],ld0:s0,ld1:e,n0:rotY(n,-th/2),n1:rotY(n,th/2),arc:add(mul(r,DRIFT.arcSide*d*w*as),mul(u,DRIFT.arcUp*d*w*(i%3?1:-1))),
   e0:i===0&&ri>0?1:0,e1:i===S.length-1&&hasOut?1:0,H:0});});
 if(CALM){const tH=Math.tan(HFOV/2),tV=Math.tan(21*Math.PI/180);
  // group consecutive shots under ONE held framing that shows all their subjects
  // (aim at their centre, average view direction, pulled back just enough, every
  // subject within x1.6 of its own framing size); reframe only between groups
  const fd=x=>len(sub(x.s.frame.eye,x.s.frame.aim)),fits=(a,n,d,G)=>{const eye=add(a,mul(n,d)),l=mul(n,-1),r=norm(cross(l,[0,1,0])),u=cross(r,l);
   return G.every(x=>{const sd=sub(x.s.frame.aim,eye),z=dot(sd,l);if(z<=0)return false;const fx=dot(sd,r)/z,fy=dot(sd,u)/z;
    return Math.abs(fx)<CALMP.zx*tH&&fy<CALMP.zy*tV&&fy>-CALMP.zyLow*tV&&Math.abs(Math.log(len(sd)/fd(x)))<CALMP.sizeHold
     // rich: a shot whose own FOCUS angle differs from the held view gets its own beat
     &&(!RICH||dot(norm(sub(x.s.frame.eye,x.s.frame.aim)),n)>Math.cos(RICHP.angHold*Math.PI/180));});};
  // pd: the previous group's distance; the location's one zoom direction bounds d
  const solve=(G,pd)=>{const bd=d=>pd==null?d:dir<0?Math.min(d,pd):Math.max(d,pd);
   if(G.length===1){const x=G[0],a=[...x.s.frame.aim],n=norm(sub(x.s.frame.eye,x.s.frame.aim));return{a,n,d:bd(fd(x))};}
   const c=mul(G.reduce((q,x)=>add(q,x.s.frame.aim),[0,0,0]),1/G.length),n=norm(G.reduce((q,x)=>add(q,norm(sub(x.s.frame.eye,x.s.frame.aim))),[0,0,0]));
   // subjects are centred on the safe zone (which sits above frame centre: captions own the bottom)
   const l=mul(n,-1),up=cross(norm(cross(l,[0,1,0])),l),zc=(CALMP.zy-CALMP.zyLow)/2*tV,aimAt=d=>sub(c,mul(up,d*zc));
   let lo=Math.max(...G.map(fd))/Math.exp(CALMP.sizeHold),hi=Math.min(...G.map(fd))*Math.exp(CALMP.sizeHold);
   if(pd!=null){if(dir<0)hi=Math.min(hi,pd);else lo=Math.max(lo,pd);}
   lo=Math.max(lo,L.minD||0);if(lo>hi)return null;
   // nearest to the shots' own framing size first
   const gm=Math.exp(G.reduce((q,x)=>q+Math.log(fd(x)),0)/G.length);
   for(let k=0;k<80;k++){const d=gm*Math.pow(1.03,(k%2?1:-1)*Math.ceil(k/2));if(d<lo||d>hi)continue;const a=aimAt(d);if(fits(a,n,d,G))return{a,n,d};}return null;};
  const groups=[];let cur=[S[0]],pose=solve(cur,null);
  for(let i=1;i<S.length;i++){const p=solve([...cur,S[i]],null);if(p){cur.push(S[i]);pose=p;}else{groups.push([cur,pose]);cur=[S[i]];pose=solve(cur,null);}}
  groups.push([cur,pose]);
  // one zoom direction per location: walk back and let earlier groups give way
  // (re-solved with the later distance as bound) where they still frame their
  // subjects, then a forward clamp as the fallback
  for(let g=groups.length-2;g>=0;g--){const nd=groups[g+1][1].d,P=groups[g][1];if(dir*(nd-P.d)>=0)continue;
   if(Math.abs(Math.log(nd/P.d))<1e-3){P.d=nd;continue;}
   // nearest distance on the allowed side that still frames the group
   let r=null;for(let k=0,d=nd;k<40;k++,d=dir<0?d*1.03:d/1.03)if(fits(P.a,P.n,d,groups[g][0])){r=d;break;}
   if(r!=null)P.d=r;}
  for(let g=1;g<groups.length;g++){const pd=groups[g-1][1].d,P=groups[g][1];if(dir*(P.d-pd)<0)P.d=pd;}
  for(const[G,P]of groups)G.forEach((x,k)=>{x.a=[...P.a];x.n0=x.n1=[...P.n];x.ld0=x.ld1=Math.log(Math.max(P.d,L.minD||0));x.arc=[0,0,0];if(k)x.held=1;});
  if(RICH)groups.forEach(([G,P],g)=>{const t0=G[0].t0,t1=G.at(-1).t1,Tg=Math.max(.05,t1-t0),d=Math.max(P.d,L.minD||0);
   // dolly in the location's one zoom direction, never past the next group's size or the closest distance
   let dl=Math.min(RICHP.dolly*Tg,RICHP.dollyMax);if(g+1<groups.length)dl=Math.min(dl,Math.max(0,dir*Math.log(groups[g+1][1].d/d)));
   if(dir<0&&L.minD)dl=Math.min(dl,Math.max(0,Math.log(d/L.minD)));
   // orbit one way (the arrival's way); crane rises on a reveal, sinks into a push-in
   const am=RICHP.amp[run.scene]??1;dl*=am;
   const th=am*(L.orbit===0?0:sg*Math.min(RICHP.orbit*Tg,RICHP.orbitMax))*Math.PI/180,ph=am*(RICHP.craneDir[run.scene]??(dir<0?-1:1))*Math.min(RICHP.crane*Tg,RICHP.craneMax)*Math.PI/180;
   // the aim leans towards each shot's own subject at the middle of that shot
   const c=mul(G.reduce((q,x)=>add(q,x.s.frame.aim),[0,0,0]),1/G.length),keys=G.length>1?G.map(x=>({t:(x.t0+x.t1)/2,v:sub(x.s.frame.aim,c)})):[];
   const R={t0,t1,a:[...P.a],n:[...P.n],ld:Math.log(d),dir,keys,e0:g===0&&ri>0?1:0,e1:g===groups.length-1&&hasOut?1:0};
   let k=1;for(let i=0;i<6;i++,k*=.62){Object.assign(R,{th:th*k,ph:ph*k,dl:dl*k,f:RICHP.follow*k});let ok=true;
    for(let j=0;j<=16&&ok;j++){const P2=richPose(R,t0+Tg*j/16);ok=G.every(x=>safe(P2,x.s.frame.aim))&&(RICHP.keep[run.scene]||[]).every(q=>safe(P2,q,-.55,1.2));}
    if(ok)break;if(i===5)Object.assign(R,{th:0,ph:0,dl:0,f:0});}
   G.forEach(x=>x.R=R);});}
 // blend length at each cut: ATM 0.34 s half, stretched only for big re-aims/zooms
 for(let i=1;i<S.length;i++){const A=S[i-1],B=S[i],pa=driftPose(A,A.t1),pb=driftPose(B,B.t0);
  const th=Math.acos(clamp(dot(norm(sub(pa.aim,pa.eye)),norm(sub(pb.aim,pb.eye))),-1,1)),dl=Math.abs(Math.log(len(sub(pa.eye,pa.aim))/len(sub(pb.eye,pb.aim))));
  // chained crossfades may overlap short shots, and may already be under way when a
  // flight lands (the flight lands on the live drift pose, with its velocity)
  B.out=Math.log(len(sub(pb.eye,pb.aim)))>Math.log(len(sub(pa.eye,pa.aim)));
  // window placed so that the re-aim (not the whole blend) is centred on the cut, minus the lead
  B.H=Math.min(Math.max(DRIFT.half,.75*th/DRIFT.turnRate/(1-DRIFT.stagger),.75*dl/DRIFT.zoomRate/(1-DRIFT.stagger)),DRIFT.maxHalf);B.c=B.t0-(DRIFT.lead+(B.out?DRIFT.stagger:-DRIFT.stagger))*B.H;
  if(CALM&&!B.held){const p=driftPose(A,A.t1),q=driftPose(B,B.t0);let xo=0,xi=1;
   for(let x=0;x<=1.0001;x+=.02){if(readable(poseOf(blendAt(p,q,x,B.out)),A.s.frame.aim))xo=x;else break;}
   for(let x=1;x>=-.0001;x-=.02){if(readable(poseOf(blendAt(p,q,x,B.out)),B.s.frame.aim))xi=x;else break;}
   const xs=clamp((xo+xi)/2,.12,.88);B.c=B.t0+B.H-2*B.H*xs;}}
 // calm: glides never overlap (overlapping ones add their speeds); they meet end to end
 if(CALM){const G=S.slice(1).filter(x=>!x.held);for(let i=1;i<G.length;i++){const A=G[i-1],B=G[i],e=A.c+A.H,b=B.c-B.H;
  if(e>b){const m=(e+b)/2,a0=A.c-A.H,b1=B.c+B.H;A.c=(a0+m)/2;A.H=(m-a0)/2;B.c=(m+b1)/2;B.H=(b1-m)/2;}}}
 run.drift=S;run.dwellStart=tA;run.dwellEnd=S.at(-1).t1;
 // sparse keys (export + flight hand-off with real velocities)
 const ks=[tA,...S.slice(1).map(x=>x.t0),run.dwellEnd],ep=1/240;
 run.keys=ks.map((t,j)=>{const P=dwell(run,t),Q=j===ks.length-1?dwell(run,t-ep):dwell(run,t+ep),sgn=j===ks.length-1?-1:1;
  return{t,eye:P.eye,aim:P.aim,te:mul(sub(Q.eye,P.eye),sgn/ep),ta:mul(sub(Q.aim,P.aim),sgn/ep)};});}
function driftPose(x,t){if(x.R)return richPose(x.R,t);const u=ease((t-x.t0)/(x.t1-x.t0),x.e0,x.e1),bow=Math.sin(Math.PI*u),off=mul(x.arc,bow),B=x.a;
 const n=slerpDir(x.n0,x.n1,u),ld=x.ld0+(x.ld1-x.ld0)*u;return{eye:add(add(B,mul(n,Math.exp(ld))),off),aim:add(B,mul(off,-DRIFT.arcAim)),B,n,ld,off,ao:[0,0,0]};}
// R03 rich group move: orbit th + crane ph about the held aim, dolly dl, aim offset ao
function hermite(K,t){if(!K.length)return[0,0,0];if(t<=K[0].t)return[...K[0].v];if(t>=K.at(-1).t)return[...K.at(-1).v];
 let i=0;while(i<K.length-2&&t>=K[i+1].t)i++;const a=K[i],b=K[i+1],dt=b.t-a.t,u=(t-a.t)/dt,u2=u*u,u3=u2*u;
 const tg=j=>j<=0||j>=K.length-1?[0,0,0]:mul(sub(K[j+1].v,K[j-1].v),1/(K[j+1].t-K[j-1].t)),ma=tg(i),mb=tg(i+1);
 return[0,1,2].map(q=>a.v[q]*(2*u3-3*u2+1)+ma[q]*dt*(u3-2*u2+u)+b.v[q]*(3*u2-2*u3)+mb[q]*dt*(u3-u2));}
function richPose(R,t){const u=ease((t-R.t0)/(R.t1-R.t0),R.e0,R.e1),v=u-.5;let n=rotY(R.n,R.th*v);
 const up=sub([0,1,0],mul(n,n[1])),ul=len(up);if(ul>1e-3){const w=mul(up,1/ul),ph=R.ph*v;n=norm(add(mul(n,Math.cos(ph)),mul(w,Math.sin(ph))));}
 const ld=R.ld+R.dir*R.dl*u,ao=mul(hermite(R.keys,t),R.f),B=R.a,off=[0,0,0];
 return{eye:add(B,mul(n,Math.exp(ld))),aim:add(B,ao),B,n,ld,off,ao};}
// stricter than readable(): a subject inside the safe frame during a living move
function safe(P,pt,yLow=RICHP.safe.yLow,xMax=RICHP.safe.x){const l=norm(sub(P.aim,P.eye)),r=norm(cross(l,[0,1,0])),u=cross(r,l),sd=sub(pt,P.eye),z=dot(sd,l);if(z<=0)return false;
 const fx=dot(sd,r)/z/Math.tan(HFOV/2),fy=dot(sd,u)/z/Math.tan(21*Math.PI/180),S=RICHP.safe;return Math.abs(fx)<xMax&&fy<S.yUp&&fy>yLow;}
// fast transfer, then settle: zero start/end speed, peak speed early, long ease-out
const settleCurve=x=>smooth(1-(1-clamp(x))**2);
function blendAt(p,q,x,out){const g=DRIFT.stagger,E=RICH?settleCurve:smooth,wa=E(out?(x-g)/(1-g):x/(1-g)),wl=E(out?x/(1-g):(x-g)/(1-g)),w=E(x);
 return{B:lerp(p.B,q.B,wa),n:slerpDir(p.n,q.n,wa),ld:p.ld+(q.ld-p.ld)*wl,off:lerp(p.off,q.off,w),ao:lerp(p.ao||[0,0,0],q.ao||[0,0,0],wa)};}
const poseOf=p=>({eye:add(add(p.B,mul(p.n,Math.exp(p.ld))),p.off),aim:add(add(p.B,mul(p.off,-DRIFT.arcAim)),p.ao||[0,0,0])});
// is a subject readable from a pose: inside the frame and above the caption band
function readable(P,pt){const l=norm(sub(P.aim,P.eye)),r=norm(cross(l,[0,1,0])),u=cross(r,l),sd=sub(pt,P.eye),z=dot(sd,l);if(z<=0)return false;
 const fx=dot(sd,r)/z/Math.tan(HFOV/2),fy=dot(sd,u)/z/Math.tan(21*Math.PI/180);return Math.abs(fx)<.92&&fy<.92&&fy>-.33;}
function driftAt(run,t){const S=run.drift;let p=driftPose(S[0],t);
 // chained crossfade: each cut blends the running pose into the next shot's drift
 for(let k=1;k<S.length;k++){if(S[k].held)continue; // a held shot shares its group's pose: nothing to blend
  const H=S[k].H,c=S[k].c;if(t<=c-H)continue;
  const q=driftPose(S[k],t);if(t>=c+H){p=q;continue;}
  // staggered like an operator: on a pull-out the frame widens first and then
  // re-aims; on a push-in it re-aims first and then closes in (both subjects stay framed)
  p=blendAt(p,q,(t-(c-H))/(2*H),S[k].out);}
 return poseOf(p);}
function runs0(tr){return tr.depEye||[0,0,0];}
export function globalKeys(){return GLOBAL?{keys:GLOBAL.keys,transfers:GLOBAL.transfers,runs:GLOBAL.runs,holds:[]}:null;}
export function shotAt(shots,t){let i=0;while(i<shots.length-1&&t>=shots[i+1].start)i++;return shots[i];}
// ---------------------------------------------------------------- evaluation
// R04 richer transfers (user: "make more richer camera transition from one place to other").
// Hops inside one room (no STATIONS) no longer dolly in a straight line: they fly an ORBIT ARC
// about the two subjects (angle, log radius and height interpolated about the pivot between
// the old and the new aim), crane up and over (lift) and always swing at least FLY.minSwing
// round the pivot, so the background parallaxes. Every flight (door-threaded ones included)
// is a fast transfer that settles: progress is front-loaded (skew k, limited by a peak-speed
// check so the long city-to-city flights stay inside the speed limit) and the look swing uses
// the same timing. The camera banks gently into the turn (<= 4 deg, zero at both ends).
const FLY={lift:.2,liftMin:.18,liftMax:1.1,minSwing:20,skew:1.55,vmax:34,bank:4,bankGain:.012,
 rooms:{lyon:{x:[-6.6,6.6],y:[.6,5.25]},london:{x:[113.6,126.4],y:[.6,4.9]}}};
const LYON_S=new Set(['fabric','loom','inventor','head','threads','cards','weave']),LONDON_S=new Set(['babbage','engine','ada','notes','portrait']);
let flySign=1;
function arcPath(tr,sceneA,sceneB){const P0=tr.dep.eye,P1=tr.arr.eye,pv=lerp(tr.dep.aim,tr.arr.aim,.5);
 const room=LYON_S.has(sceneA)&&LYON_S.has(sceneB)?FLY.rooms.lyon:LONDON_S.has(sceneA)&&LONDON_S.has(sceneB)?FLY.rooms.london:null;
 const cyl=P=>({f:Math.atan2(P[0]-pv[0],P[2]-pv[2]),r:Math.max(.3,Math.hypot(P[0]-pv[0],P[2]-pv[2])),y:P[1]});
 const a=cyl(P0),b=cyl(P1);let df=b.f-a.f;while(df>Math.PI)df-=2*Math.PI;while(df<-Math.PI)df+=2*Math.PI;
 const ms=FLY.minSwing*Math.PI/180,sg=Math.abs(df)>1e-3?Math.sign(df):(flySign=-flySign),bow=Math.max(0,ms-Math.abs(df))*sg;
 const L=len(sub(P1,P0)),lift=clamp(FLY.lift*L,FLY.liftMin,FLY.liftMax),pts=[];
 for(let i=0;i<=16;i++){const u=i/16,e=smooth(u),bell=Math.sin(Math.PI*u);
  const f=a.f+df*e+bow*bell,r=Math.exp(Math.log(a.r)+(Math.log(b.r)-Math.log(a.r))*e);let y=a.y+(b.y-a.y)*e+lift*bell;
  let q=[pv[0]+Math.sin(f)*r,y,pv[2]+Math.cos(f)*r];
  if(room){q[0]=clamp(q[0],Math.min(room.x[0],P0[0],P1[0]),Math.max(room.x[1],P0[0],P1[0]));q[1]=clamp(q[1],Math.min(room.y[0],P0[1],P1[1]),Math.max(room.y[1],P0[1],P1[1]));}
  if(i===0)q=[...P0];if(i===16)q=[...P1];pts.push(q);}
 return catmull(pts);}
const SKEWPK={};function skewPeak(k){const key=k.toFixed(3);if(SKEWPK[key])return SKEWPK[key];let pk=0;for(let i=1;i<400;i++){const u0=(i-1)/400,u1=i/400;pk=Math.max(pk,(minJerk(1-(1-u1)**k)-minJerk(1-(1-u0)**k))*400);}return SKEWPK[key]=pk;}
function prepFlight(tr,dep,arr,sceneA,sceneB){tr.dep={eye:[...dep.eye],aim:[...dep.aim]};tr.arr={eye:[...arr.eye],aim:[...arr.aim]};tr.dest=[...arr.aim];
 tr.path=RICH&&!tr.st.length?arcPath(tr,sceneA,sceneB):catmull([tr.dep.eye,...tr.st,tr.arr.eye]);tr.fullL=tr.path.L;tr.d0=norm(sub(tr.dep.aim,tr.dep.eye));tr.l0=len(sub(tr.dep.aim,tr.dep.eye));
 // skew: as front-loaded as the speed limit allows (k=1 is the old min-jerk)
 tr.k=1;if(RICH)for(let k=FLY.skew;k>=1;k-=.05)if(tr.path.L/tr.D*skewPeak(k)<=FLY.vmax||k<=1.001){tr.k=Math.max(1,k);break;}}
const flyProg=(tr,u)=>minJerk(1-(1-clamp(u))**(tr.k||1)),lookU=(tr,u)=>1-(1-clamp(u))**(tr.k||1);
function peakTurn(tr){let pk=0,prev=null;const n=Math.ceil(tr.D*24);for(let i=0;i<=n;i++){const f=flight(tr,tr.t0+tr.D*i/n),d=norm(sub(f.aim,f.eye));if(prev)pk=Math.max(pk,Math.acos(clamp(dot(prev,d),-1,1))*n/(tr.D*24));prev=d;}return pk;}
function flight(tr,t){const u=clamp((t-tr.t0)/tr.D),{p}=along(tr.path,flyProg(tr,u)*tr.path.L);
 // the look leaves the old subject and locks onto the new one while flying:
 // both are live directions from the moving eye, so the subject tracks naturally
 const[r0,r1]=tr.rot,r=minJerk((lookU(tr,u)-r0)/(r1-r0));
 const dOld=tr.d0,dNew=norm(sub(tr.dest,p)); // leave on the departure look (fixed: we may fly through the old subject)
 const dir=r<=0?dOld:r>=1?dNew:slerpDir(dOld,dNew,r);
 const aim=add(p,mul(dir,tr.l0*(1-r)+len(sub(tr.dest,p))*r));
 if(!tr.ve0)return{eye:p,aim};
 // Hermite momentum terms: zero offset at both ends, but the flight leaves with
 // the dwell's velocity and lands with the next dwell's velocity (no stop-go)
 const h10=u*u*u-2*u*u+u,h11=u*u*u-u*u,D=tr.D,off=(v0,v1)=>add(mul(v0,D*h10),mul(v1,D*h11));
 return{eye:add(p,off(tr.ve0,tr.ve1)),aim:add(aim,off(tr.va0,tr.va1))};}
function dwell(run,t){if(run.drift)return driftAt(run,t);const K=run.keys;if(t<=K[0].t)return{eye:[...K[0].eye],aim:[...K[0].aim]};if(t>=K.at(-1).t)return{eye:[...K.at(-1).eye],aim:[...K.at(-1).aim]};
 let i=0;while(i<K.length-2&&t>=K[i+1].t)i++;const a=K[i],b=K[i+1],dt=b.t-a.t,u=(t-a.t)/dt,u2=u*u,u3=u2*u;
 const h00=2*u3-3*u2+1,h10=u3-2*u2+u,h01=3*u2-2*u3,h11=u3-u2;
 const H=(p0,m0,p1,m1)=>[0,1,2].map(j=>p0[j]*h00+m0[j]*dt*h10+p1[j]*h01+m1[j]*dt*h11);
 const aim=H(a.aim,a.ta,b.aim,b.ta),n=norm(H(a.n,a.tn,b.n,b.tn)),ld=a.ld*h00+a.tl*dt*h10+b.ld*h01+b.tl*dt*h11;
 return{eye:add(aim,mul(n,Math.exp(ld))),aim};}
// bank into the turn: roll from the eye's sideways acceleration, faded in/out over the flight
function bank(tr,t){if(!RICH||!FLY.bank)return 0;const h=1/60,u=clamp((t-tr.t0)/tr.D),env=Math.sin(Math.PI*u)**2;if(env<1e-4)return 0;
 const a=flight(tr,Math.max(tr.t0,t-h)),b=flight(tr,t),c=flight(tr,Math.min(tr.t1,t+h)),acc=mul(add(sub(a.eye,b.eye),sub(c.eye,b.eye)),1/(h*h));
 const l=norm(sub(b.aim,b.eye)),r=norm(cross(l,[0,1,0])),lat=dot(acc,r),B=FLY.bank*Math.PI/180;
 return env*B*Math.tanh(-lat*FLY.bankGain);}
function rawPose(t){const G=GLOBAL;
 for(const tr of G.transfers)if(t>=tr.t0&&t<=tr.t1){const f=flight(tr,t);f.roll=bank(tr,t);return f;}
 let run=G.runs[0];for(const r of G.runs)if(t>=r.dwellStart-1e-9)run=r;
 return dwell(run,t);}
export function rawPoseAt(t){return rawPose(t);}
export function cameraPose(shot,t,_presets,runs){const p=rawPose(t);
 return{eye:p.eye,aim:p.aim,u:clamp((t-shot.start)/(shot.end-shot.start)),run:shot.run,focus:null,roll:p.roll||0,move:shot.camera?.move||'glide'};}
