import{T,mat,mesh,box,ball,rod,arrow,batch}from'./geometry.js';
import{fighter}from'./fighter.js';
export function airflow(parent){
 const root=new T.Group();parent.add(root);const curves=[],markers=[];const m=new T.MeshBasicMaterial({color:0x9ce7ed});
 for(const z of[-5,-3.5,3.5,5])for(const upper of[false,true]){
  const yy=upper?3.0:1.15;const pts=[[14,yy,z],[5,yy,z],[0,yy+(upper?1.05:-.3),z],[-5,yy,z],[-13,yy,z]].map(p=>new T.Vector3(...p));const c=new T.CatmullRomCurve3(pts);curves.push(c);root.add(new T.Mesh(new T.TubeGeometry(c,40,.036,5,false),m));
  for(let j=0;j<3;j++){const g=new T.Group();root.add(g);const head=mesh(g,new T.ConeGeometry(.17,.62,8),m);head.rotation.z=Math.PI/2;markers.push({g,c,phase:j/3});}
 }
 const lift=arrow(root,0xffcb83,[-1,3,4.0],[-1,9,4.0],.13);
 return{root,lift,curves,update(t){for(const{g,c,phase}of markers){const u=(t*.25+phase)%1;g.position.copy(c.getPoint(u));const tangent=c.getTangent(u);g.quaternion.setFromUnitVectors(new T.Vector3(-1,0,0),tangent);}}};
}
export function analogy(){
 const scene=new T.Scene();scene.background=new T.Color(0x103247);scene.add(new T.HemisphereLight(0xe7eff0,0x203c50,3));const key=new T.DirectionalLight(0xffdca1,3);key.position.set(20,35,15);scene.add(key);
 const root=new T.Group();scene.add(root);const wood=mat(0xdea267),dark=mat(0x527b83),band=mat(0xf5cb83);box(root,dark,[0,-1,0],[28,.6,18]);
 for(const z of[-6,6]){rod(root,wood,[1,-.7,z],[1,5,z],.45);ball(root,wood,[1,5,z],[.55,.55,.55]);}
 const jet=fighter(root);jet.root.scale.setScalar(.6);const elastic=new T.Group();root.add(elastic);const a=rod(elastic,band,[1,5,-6],[-6,2.0,0],.10),b=rod(elastic,band,[1,5,6],[-6,2.0,0],.10);
 return{scene,jet,update(t){const u=Math.max(0,Math.min(1,(t-44.95)/1.8));jet.root.position.set(-6+u*u*19,1.3+u*.6,0);jet.update(t,{power:.3,airborne:1});elastic.visible=u<.1;}};
}
