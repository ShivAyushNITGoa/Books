// Shared landscape: one ground, one sky, two towns. The Lyon silk workshop
// stands at the west end (x ~ 0) and the London study at the east end
// (x ~ 120), with a channel of water between them, so the journey from the
// loom to Babbage's engine crosses a real geography instead of a cut.
import{T,mat,mesh,box,batch,fin}from'./geometry.js';
import{hash}from'./palette.js';
export const LYON=[0,0,0],LONDON=[120,0,0];
export function buildLand(scene){
 // ---- sky dome (vertical gradient, never fogged)
 const dome=new T.SphereGeometry(1400,40,20),cols=[];
 const hor=new T.Color(0xf3dcc0),mid=new T.Color(0xb9cfdc),top=new T.Color(0x6e9cc4),low=new T.Color(0xd8c4a8);
 const pa=dome.attributes.position;
 for(let i=0;i<pa.count;i++){const y=pa.getY(i)/1400;const c=new T.Color();
  if(y<0)c.copy(hor).lerp(low,Math.min(1,-y*3));else if(y<.2)c.copy(hor).lerp(mid,y/.2);else c.copy(mid).lerp(top,Math.min(1,(y-.2)/.6));
  cols.push(c.r,c.g,c.b);}
 dome.setAttribute('color',new T.Float32BufferAttribute(cols,3));
 const sky=new T.Mesh(dome,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false,depthWrite:false}));sky.renderOrder=-10;sky.position.set(60,0,0);scene.add(sky);
 const sun=mesh(scene,new T.CircleGeometry(40,32),new T.MeshBasicMaterial({color:0xfff2d6,fog:false,transparent:true,opacity:.85,depthWrite:false}),[-500,420,900]);sun.lookAt(60,0,0);sun.renderOrder=-9;
 const S=new T.Group();scene.add(S);
 // ---- ground: meadow with darker patchwork fields, cobbled squares at the towns
 // R03: ground layers are subdivided and spaced centimetres apart. A 1600 m two-triangle
 // quad seen from 2 m interpolates depth so badly near the camera that the meadow 2 cm below
 // won the depth test over the workshop floor on single frames (whole-floor green flashes).
 mesh(S,new T.PlaneGeometry(1600,1600,96,96),mat(0x8fa36a,.95,0),[60,-.14,0]).rotation.x=-Math.PI/2;
 const field=[mat(0x7f9a5c,.95,0),mat(0xa3a86a,.95,0),mat(0x6f8a50,.95,0),mat(0xb0a070,.95,0)];
 for(let i=0;i<70;i++){const x=-220+hash(i)*560,z=-260+hash(i+40)*240;if(z>-40&&x>-40&&x<170)continue;
  const f=mesh(S,new T.PlaneGeometry(18+hash(i+3)*30,12+hash(i+5)*26,6,6),field[i%4],[x,-.08+i*.0004,z]);f.rotation.x=-Math.PI/2;f.rotation.z=(hash(i+9)-.5)*.5;}
 const cobble=mat(0x948470,.95,0);
 for(const[cx,cz]of[[0,0],[120,0]])mesh(S,new T.PlaneGeometry(64,56,32,28),cobble,[cx,-.03,cz+2]).rotation.x=-Math.PI/2;
 // channel between the towns (water strip running north-south)
 const water=mesh(S,new T.PlaneGeometry(26,900,4,150),mat(0x6c97ad,.3,.15),[60,.01,0]);water.rotation.x=-Math.PI/2;
 for(const s of[-1,1])box(S,mat(0xc8b48e,.95,0),[60+s*13.6,.05,0],[1.4,.12,900]);
 // distant hills (Lyon's Fourviere / Croix-Rousse to the west, low downs east)
 const hillM=[mat(0x7d9460,.95,0),mat(0x6f8657,.95,0),mat(0x8a9a68,.95,0)];
 for(let i=0;i<26;i++){const a=i/26*Math.PI*2,r=300+hash(i+70)*220,h=40+hash(i+80)*90;
  const m=mesh(S,new T.ConeGeometry(120+hash(i+90)*120,h,9,1),hillM[i%3],[60+Math.cos(a)*r,h/2-6,Math.sin(a)*r-80]);m.scale.z=.6;}
 // ---- towns: rows of houses with pitched roofs (static, batched)
 const town=new T.Group();S.add(town);
 const walls=[mat(0xe8d6b4,.92,0),mat(0xdcc29a,.92,0),mat(0xcfb08a,.92,0),mat(0xf0e2c8,.92,0)];
 const brick=[mat(0x9a5b44,.9,0),mat(0x8a4f3c,.9,0),mat(0xa86a50,.9,0)];
 const roofs=[mat(0xb35a3c,.85,0),mat(0x9c4a32,.85,0),mat(0xc06c48,.85,0)],slate=mat(0x56606a,.85,.05),winM=mat(0x3b4a56,.4,.1);
 function house(x,z,w,d,h,london,k){const wm=london?brick[k%3]:walls[k%4];box(town,wm,[x,h/2,z],[w,h,d]);
  const rh=london?d*.32:d*.42,r=fin(town,[[-d/2-.25,0],[d/2+.25,0],[0,rh]],w+.3,london?slate:roofs[k%3],[x-w/2-.15,h,z]);r.rotation.y=Math.PI/2;
  // window rows on the street face (+z)
  for(let fy=1.4;fy<h-.6;fy+=1.6)for(let fx=-w/2+.9;fx<w/2-.5;fx+=1.3)box(town,winM,[x+fx,fy,z+d/2+.02],[.6,.9,.04]);
  if(london&&k%2===0){box(town,brick[(k+1)%3],[x+w*.3,h+1.4,z],[.5,1.4,.5]);}}
 const placeTown=(cx,london,seed)=>{let k=seed;
  for(const row of[-16,-26,-36,-48])for(let x=cx-30;x<cx+30;){const w=4+hash(k)*3.5,d=4+hash(k+1)*2,h=4.5+hash(k+2)*4.5;
   if(!(row===-16&&Math.abs(x+w/2-cx)<10))house(x+w/2,row+hash(k+3)*1.5,w,d,h,london,k);x+=w+.4+hash(k+4)*1.2;k++;}
  for(const sx of[-1,1])for(let z=-8;z<22;){const d=4+hash(k)*2.5,w=4+hash(k+1)*2,h=4+hash(k+2)*4;house(cx+sx*(44+hash(k+3)*5),z-14+d/2,w,d,h,london,k);z+=d+3+hash(k+4)*3;k++;}};
 placeTown(0,false,1);placeTown(120,true,500);
 // Lyon landmark on the western hill: a basilica-like silhouette; London: a clock tower
 const lm=mat(0xefe6d4,.9,0);box(town,lm,[-10,6,-70],[14,12,8]);for(const s of[-1,1])box(town,lm,[-10+s*7,10,-70],[2.4,20,2.4]);
 const tw=mat(0xc9b07a,.9,0);box(town,tw,[150,14,-80],[5,28,5]);box(town,mat(0x4d5a52,.8,.1),[150,30.5,-80],[5.6,5,5.6]);mesh(town,new T.ConeGeometry(4,7,4),mat(0x4d5a52,.8,.1),[150,36.5,-80]).rotation.y=Math.PI/4;
 const clk=mesh(town,new T.CircleGeometry(1.6,24),mat(0xf3ead5,.6,0),[150,24,-77.45]);
 // trees along the quays
 const treeM=mat(0x5f7d46,.9,0),trunkM=mat(0x6b4a30,.9,0);
 for(let i=0;i<46;i++){const side=i%2?1:-1,z=-120+i*6+hash(i)*2,x=60+side*(17+hash(i+5)*4);box(town,trunkM,[x,1,z],[.4,2,.4]);mesh(town,new T.SphereGeometry(1.6,10,8),treeM,[x,3,z],[1,1.2,1]);}
 batch(town);
 return{update(){}};}
