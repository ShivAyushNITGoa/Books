// A laced chain of punched cards running over a square card cylinder (prism)
// and hanging in a loop below it. The loop lives in the group's local x-y
// plane (cards are `width` deep along local z); it goes up the left strand,
// over the prism (the reading position is the top) and down the right strand.
// update(step): `step` = how many cards have passed the reader (fractional
// while the chain is moving); card q sits exactly on top when step === q.
import{T,mesh,box}from'./geometry.js';
export function cardChain(parent,{pos,count=17,cardLen=.2,width=.56,prismMat,matFor,rotY=0}){
 const g=new T.Group();g.position.fromArray(pos);g.rotation.y=rotY;parent.add(g);
 const r=2*cardLen/Math.PI,L=count*cardLen,Ls=(L-2*Math.PI*r)/2;
 // path: s=0 at (-r,0), over the top to (r,0), down to (r,-Ls), round the bottom, up the left
 const at=s=>{s=((s%L)+L)%L;const A=Math.PI*r;
  if(s<A){const a=Math.PI-s/r;return[[r*Math.cos(a),r*Math.sin(a)],[Math.sin(a),-Math.cos(a)]];}
  s-=A;if(s<Ls)return[[r,-s],[0,-1]];s-=Ls;
  if(s<A){const a=-s/r;return[[r*Math.cos(a),-Ls+r*Math.sin(a)],[Math.sin(a),-Math.cos(a)]];}
  s-=A;return[[-r,-Ls+s],[0,1]];};
 const sRead=Math.PI*r/2,geo=new T.PlaneGeometry(width,cardLen*.97),cards=[];
 for(let j=0;j<count;j++){const m=new T.Mesh(geo,matFor(j));g.add(m);cards.push(m);}
 const prism=new T.Group();g.add(prism);box(prism,prismMat,[0,0,0],[cardLen*.86,cardLen*.86,width*1.04]);
 for(const z of[-1,1])mesh(prism,new T.CylinderGeometry(.03,.03,.08,10),prismMat,[0,0,z*(width*.52+.04)]).rotation.x=Math.PI/2;
 const lower=mesh(g,new T.CylinderGeometry(r*.7,r*.7,width*.9,16),prismMat,[0,-Ls,0]);lower.rotation.x=Math.PI/2;
 const X=new T.Vector3(0,0,1),Y=new T.Vector3(),Z=new T.Vector3(),Mx=new T.Matrix4();
 function update(step){const P=Math.floor(step);
  for(let j=0;j<count;j++){const q=j+count*Math.floor((P+count/2-j)/count),c=cards[j];c.material=matFor(q);
   const[[x,y],[tx,ty]]=at(sRead+(step-q)*cardLen),lift=.004;
   Y.set(tx,ty,0);Z.set(-ty,tx,0);Mx.makeBasis(X,Y,Z);c.quaternion.setFromRotationMatrix(Mx);c.position.set(x-ty*lift,y+tx*lift,0);}
  prism.rotation.z=-step*Math.PI/2;lower.rotation.z=-step*cardLen/(r*.7);}
 return{group:g,update,topY:r,cardLen,width,r,Ls};}
