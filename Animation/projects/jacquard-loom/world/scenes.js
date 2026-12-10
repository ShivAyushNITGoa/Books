// ONE persistent, connected world for the Jacquard-loom film: the Lyon silk
// workshop with the working loom (west), the magnified pin-reader model
// floating outside its west bay, a sky-ribbon of punched cards carrying the
// idea east across the channel to the London study (Babbage, the Analytical
// Engine, Ada's notes, the woven portrait), and the digital exhibit outside
// the study's east bay. All motion is a pure function of absolute time.
import{T}from'./geometry.js';
import{smooth}from'./timing.js';
import{decoplanar}from'./decoplanar.js';
import{buildLand}from'./land.js';
import{buildLyon}from'./lyon.js';
import{buildReader}from'./reader.js';
import{buildLondon}from'./london.js';
import{buildJourney,buildDigital}from'./digital.js';
export function buildScenes(runs){
 const scene=new T.Scene();scene.background=new T.Color(0xe9d8c0);scene.fog=new T.Fog(0xe9d8c0,160,1200);
 scene.add(new T.HemisphereLight(0xfff4e6,0x6a5a48,2.1));
 const sun=new T.DirectionalLight(0xffe6c0,2.4);sun.position.set(-30,42,60);scene.add(sun);
 const fill=new T.DirectionalLight(0xcfe0ee,.8);fill.position.set(40,12,-30);scene.add(fill);
 const G=new T.Group();scene.add(G);
 const land=buildLand(scene),lyon=buildLyon(G),reader=buildReader(G),london=buildLondon(G),journey=buildJourney(G),digital=buildDigital(G);
 // R03: one world-wide anti z-fight pass after everything is built (batches stay put)
 {const t0=performance.now();const left=decoplanar(scene);window.__decoplanar={ms:Math.round(performance.now()-t0),left:left.length};}
 // R02: smoothed per-scene weight (0.5 s smoothstep across each run boundary), so
 // scene-dependent highlights fade instead of switching in one frame
 let runsOf=null;const W=(t,shots)=>{if(!runsOf){runsOf=[];for(const s of shots){const l=runsOf.at(-1);if(l&&l.scene===s.scene)l.end=s.end;else runsOf.push({scene:s.scene,start:s.start,end:s.end});}}
  return name=>{let w=0;for(const r of runsOf)if(r.scene===name){const a=r.start?r.start:-1,b=r.end;w=Math.max(w,t<a-.25||t>b+.25?0:t<a+.25?smooth((t-a+.25)/.5):t>b-.25?1-smooth((t-b+.25)/.5):1);}return w;};};
 function update(t,ru,{shot,shots}={}){const sc=shot&&shot.scene||'',w=shots?W(t,shots):()=>0;
  lyon.update(t,sc,w);reader.update(t);london.update(t,sc);journey.update(t);digital.update(t);}
 // per-sample view hook: camera-facing thread ribbons are rebuilt for the exact camera
 function view(camera,H){lyon.view(camera,H);reader.view&&reader.view(camera,H);}
 return{scene,update,view,fx:{lyon,reader,london,journey,digital}};}
