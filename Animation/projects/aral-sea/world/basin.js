import {T,group,ball,segment,batch} from '../engine/geometry.js';
import {flowParticles,groundTexture} from './common.js';
import {mapState} from '../direction/timeline.js';
import {getGeography,getAtlas,projectGeo,geographicShape} from '../maps/geography.js';

function fill(parent,poly,color,y=.08,salt=false){
 const m=new T.Mesh(new T.ShapeGeometry(geographicShape(poly)),new T.MeshBasicMaterial({color,map:salt?groundTexture('salt'):null,side:T.DoubleSide}));
 m.rotation.x=-Math.PI/2;m.position.y=y;parent.add(m);return m;
}
function edge(parent,points,color,height=.14,dashed=false){
 const geometry=new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(...projectGeo(p,height))));
 const mat=dashed?new T.LineDashedMaterial({color,dashSize:.19,gapSize:.11,depthWrite:false}):new T.LineBasicMaterial({color,transparent:true,opacity:.86,depthWrite:false});
 const line=new T.Line(geometry,mat);if(dashed)line.computeLineDistances();parent.add(line);
}
export function buildBasin(parent,n,{regional=false}={}){
 const root=group(parent),data=getGeography();
 const [west,south,east,north]=data.bounds,center=projectGeo([(west+east)/2,(south+north)/2]);
 const [x0,,z0]=projectGeo([west,north]),[x1,,z1]=projectGeo([east,south]);
 const plane=new T.Mesh(new T.PlaneGeometry(x1-x0,z1-z0),new T.MeshBasicMaterial({map:getAtlas()}));plane.rotation.x=-Math.PI/2;plane.position.set(center[0],-.12,center[2]);root.add(plane);
 const salt=group(root);for(const p of data.historic){fill(salt,p,0xe2d6b7,.015);edge(root,p.outer,0xf9c86f,.16,true);}
 const states={};for(const [year,polys] of Object.entries(data.states)){
  const g=group(root);g.name=`geographic-water-${year}`;
  for(const p of polys){fill(g,p,+year===1960?0x255d77:0x357d8f);edge(g,p.outer,0xa0d1cf);for(const h of p.holes||[])edge(g,h,0xa0d1cf);}
  states[year]=g;
 }
 const riverPaths=data.rivers.filter(r=>r.name.includes('Darya')).flatMap(r=>r.lines).filter(l=>l.length>2).map(l=>l.map(p=>projectGeo(p,.2)));
 const flow=flowParticles(root,riverPaths,150);flow.points.material.size=regional?.19:.075;
 const marks=group(root);for(const p of data.places.filter(p=>['port','city'].includes(p.kind))){const point=projectGeo(p.coordinates);ball(marks,0x6b4435,[point[0],.22,point[2]],.075);}
 batch(marks);
 const evaporation=new Float32Array(140*3),geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(evaporation,3));
 const mist=new T.Points(geo,new T.PointsMaterial({color:0xf4ead5,size:.08,transparent:true,opacity:.48,depthWrite:false}));root.add(mist);
 const labels=[...data.places.map(p=>({...p,position:projectGeo(p.coordinates,.4)})),
  {name:'Amu Darya',kind:'river',position:projectGeo([62.15,41.8],.4)},
  {name:'Syr Darya',kind:'river',position:projectGeo([65.35,45.05],.4)},
  {name:'North Aral',kind:'basin',position:projectGeo([60.55,46.55],.4)},
  {name:'South Aral',kind:'basin',position:projectGeo([59.7,44.7],.4)}];
 return {root,states,actors:[],update(t,shot){
  const state=mapState(shot,t,n);for(const [y,g] of Object.entries(states))g.visible=+y===state.year;flow.update(t);
  mist.visible=!!state.evaporation&&!regional;
  for(let i=0;i<140;i++){const p=projectGeo([59.5+Math.sin(i*73.1)*.8,45+Math.cos(i*41.3)*1.2]);evaporation[i*3]=p[0];evaporation[i*3+1]=((t*.9+i*.21)%4)+.25;evaporation[i*3+2]=p[2];}geo.attributes.position.needsUpdate=true;
  return {year:state.year,reconstruction:true,regional,geographicLabels:state.year<1989?[...labels.filter(l=>l.kind!=='basin'),{name:'ARAL SEA',kind:'basin',position:projectGeo([59.8,45.1],.4)}]:labels,historicVertices:data.historic.reduce((s,p)=>s+p.outer.length,0),riverFeatures:data.rivers.length,modernBorders:true,basins:data.states[state.year].length};
 }};
}
