// ONE persistent, connected world for the Jacquard-loom film: the Lyon silk
// workshop with the working loom (west), the magnified pin-reader model
// floating outside its west bay, a sky-ribbon of punched cards carrying the
// idea east across the channel to the London study (Babbage, the Analytical
// Engine, Ada's notes, the woven portrait), and the digital exhibit outside
// the study's east bay. All motion is a pure function of absolute time.
import{T}from'./geometry.js';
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
 function update(t,ru,{shot}={}){const sc=shot&&shot.scene||'';
  lyon.update(t,sc);reader.update(t);london.update(t,sc);journey.update(t);digital.update(t);}
 return{scene,update,fx:{lyon,reader,london,journey,digital}};}
