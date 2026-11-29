import {T,group,box,ball,tube,segment,label,batch,material,colors} from '../engine/geometry.js';
import {TAU,clamp,smooth,easeRange} from '../engine/math.js';
import {episodeTime,fluidHeightAt} from './geography.js';

/** Closed solid curved steel panel, including thickness and edge caps. */
function steelPanelGeometry(start,end,radius,height,thickness=.075) {
  const positions=[],indices=[];
  const steps=6;
  for(let layer=0;layer<2;layer++) {
    const r=radius-layer*thickness;
    for(let j=0;j<=steps;j++) {
      const a=start+(end-start)*j/steps;
      for(const y of [0,height])positions.push(Math.sin(a)*r,y,Math.cos(a)*r);
    }
  }
  const stride=(steps+1)*2;
  function quad(a,b,c,d){indices.push(a,b,c,a,c,d);}
  for(let j=0;j<steps;j++) {
    const a=j*2,b=a+2;
    quad(a,b,b+1,a+1);
    quad(stride+a+1,stride+b+1,stride+b,stride+a);
    quad(a,stride+a,stride+b,b);
    quad(a+1,b+1,stride+b+1,stride+a+1);
  }
  quad(0,1,stride+1,stride);
  quad(steps*2,stride+steps*2,stride+steps*2+1,steps*2+1);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function buildTank(parent) {
  const root=group(parent,[0,0,-26]);
  const base=group(root);
  tube(base,0x817e6c,[0,.1,0],16.3,.2);
  const panels=[];
  for(let i=0;i<20;i++) {
    const start=i/20*TAU,end=(i+1)/20*TAU;
    const mid=(start+end)/2;
    const pivot=group(root,[Math.sin(mid)*16,0,Math.cos(mid)*16]);
    const fixed=group(pivot,[-Math.sin(mid)*16,0,-Math.cos(mid)*16]);
    const geometry=steelPanelGeometry(start,end,16,18);
    const plate=new T.Mesh(geometry,material(i%3===0?0x70513c:0x79553d,.79));
    fixed.add(plate);
    for(let y=1.2;y<18;y+=2.8) {
      for(let j=0;j<6;j++) {
        const a=start+(end-start)*j/5;
        ball(fixed,0xc0a27a,[Math.sin(a)*16.035,y,Math.cos(a)*16.035],.038);
      }
      const points=[];
      for(let j=0;j<7;j++) {
        const a=start+(end-start)*j/6;
        points.push(new T.Vector3(Math.sin(a)*16.025,y-.13,Math.cos(a)*16.025));
      }
      const line=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),6,.023,4,false),material(0x4f4033));
      fixed.add(line);
    }
    batch(fixed);
    panels.push({pivot,mid,index:i});
  }
  const roof=group(root,[0,18.07,0]);
  tube(roof,0x947756,[0,0,0],16.05,.16);
  const roofSeams=group(roof);
  for(let i=0;i<12;i++)segment(roofSeams,0x725e46,[0,.09,0],[Math.sin(i/12*TAU)*15.8,.09,Math.cos(i/12*TAU)*15.8],.025);
  batch(roofSeams);
  const signRoot=group(root);
  label(signRoot,'PURITY DISTILLING · MOLASSES STORAGE',[0,10.5,16.08],10,.8);
  label(signRoot,'50 FT HIGH · 90 FT ACROSS',[0,8.9,16.08],8,.6);
  // Thin leak trails follow the actual cylindrical skin, not a disconnected wall.
  const stains=group(root);
  for(let i=0;i<7;i++) {
    const x=-5.7+Math.sin(i*3)*.13;
    const z=Math.sqrt(16*16-x*x)+.035;
    const y=.6+i*.44;
    segment(stains,0x49301f,[x,y-.34,z],[x+.035,y+.18,z],.012+i*.001);
  }
  const drops=[];
  for(let i=0;i<5;i++)drops.push(ball(root,0x4a2c19,[-5.7,1,15], [.03,.075,.03]));
  // Painted stripes stay individual meshes so the roller sweep can reveal
  // them left-to-right instead of popping the whole patch in at once.
  const paint=group(root),stripes=[];
  for(let i=0;i<15;i++) {
    const x=-4.85+i*(1.5/14),z=Math.sqrt(256-x*x)+.05;
    const stripe=segment(paint,0x805438,[x,.4,z],[x,3.1,z],.073);
    stripe.userData.x=x;
    stripes.push(stripe);
  }
  batch(stains);batch(base);
  // Rupture rubble: deterministic ballistic fragments that persist on the
  // ground (and during the cold open) as failure evidence.
  const rubble=[];
  for(let i=0;i<12;i++) {
    const fragment=box(root,i%2?0x6b4d39:0x7d5b41,[0,-4,0],[.5+.22*(i%3),.13,.66+.3*((i+1)%3)]);
    rubble.push({mesh:fragment,a:i/12*TAU+.17,h:1.1+(i%4)*.9,reach:4.5+(i%3)*2.2,spin:(i%2?1:-1)*(.9+(i%3)*.4)});
  }
  // Rupture splash crown: molasses thrown clear as the sheets give way,
  // gated to the actual failure moment (t>=85) so the cold open and the
  // rewind never flicker it on.
  const crown=[];
  for(let i=0;i<12;i++) {
    const blob=ball(root,0x4a2c19,[0,-4,0],[.14+.1*(i%3),.18+.12*(i%2),.14+.1*(i%3)]);
    crown.push({mesh:blob,a:i/12*TAU+.4,r:13.5+(i%4)*1.6,h0:2.6+(i%5)*1.15,dur:2.1+(i%3)*.5});
  }
  // Rings where fragments strike the pooled molasses.
  const ripples=[];
  for(const fragment of rubble) {
    const ring=new T.Mesh(new T.TorusGeometry(.5,.03,4,24),material(0x8c6040,.4));
    ring.rotation.x=-Math.PI/2;
    root.add(ring);
    ripples.push({mesh:ring,fragment});
  }
  // Rupture dust: pulverized coating and timber dust billowing from the
  // breach, expanding and fading over the first seconds of the failure.
  const dustMat=new T.MeshStandardMaterial({color:0x9a8b76,roughness:1,metalness:0,transparent:true,opacity:.32,depthWrite:false});
  const dust=[];
  for(let i=0;i<9;i++) {
    const puff=new T.Mesh(new T.SphereGeometry(1,10,8),dustMat);
    root.add(puff);
    dust.push({mesh:puff,a:.75+(i%5)*.36,r:14.2+(i%3)*2.6,h0:.9+(i%4)*1.4,dur:3.4+(i%3)*1.1,delay:(i%4)*.35});
  }
  // Splinter shards flung from the breach line, spinning as they fly.
  const shards=[];
  for(let i=0;i<10;i++) {
    shards.push({mesh:box(root,0x6b4a2e,[0,-4,0],[.12+.06*(i%3),.06+.03*(i%2),.5+.25*(i%4)]),a:.7+(i%5)*.42,spin:(i%2?1:-1)*(2.2+(i%3))});
  }
  return {
    root,panels,
    update(t) {
      const e=episodeTime(t);
      const failure=smooth((e-0)/8);
      for(const p of panels) {
        const stagger=smooth((e-(p.index%5)*.23)/6.5);
        p.pivot.quaternion.setFromAxisAngle(new T.Vector3(Math.cos(p.mid),0,-Math.sin(p.mid)),stagger*(1.48+(p.index%4)*.025));
        p.pivot.position.y=stagger*.08;
      }
      roof.visible=e<5;
      roof.position.y=18.07-17.6*failure;
      roof.rotation.set(failure*.08,0,failure*-.055);
      signRoot.visible=e<4;
      stains.visible=e<0;
      // The roller sweeps the patch left-to-right during the narrated
      // painting beat; each stripe appears as the contact passes it.
      const sweep=t>=70?smooth(clamp((t-70)/6)):0;
      const contactX=-4.95+sweep*1.7;
      paint.visible=t>=70&&t<85;
      for(const stripe of stripes)stripe.visible=contactX>=stripe.userData.x-.06;
      // Fragments fly out with the rupture and stay where they land.
      for(const r of rubble) {
        r.mesh.visible=e>=0;
        if(e<0)continue;
        const flight=smooth(clamp(e/2.4));
        const rr=16.2+r.reach*smooth(clamp(e/7));
        r.mesh.position.set(Math.sin(r.a)*rr,.09+r.h*(1-flight*flight),Math.cos(r.a)*rr);
        r.mesh.rotation.set(r.spin*smooth(clamp(e/3)),r.a,r.spin*1.4*smooth(clamp((e-1.2)/2.2)));
      }
      for(const s of crown) {
        const u=t>=85?clamp(e/s.dur):-1;
        s.mesh.visible=u>=0&&u<1;
        if(!s.mesh.visible)continue;
        const rr=s.r+u*4.5;
        s.mesh.position.set(Math.sin(s.a)*rr,.3+s.h0*4*u*(1-u),Math.cos(s.a)*rr);
      }
      for(const d of dust) {
        const u=t>=85?clamp((e-d.delay)/d.dur):-1;
        d.mesh.visible=u>=0&&u<1;
        if(!d.mesh.visible)continue;
        const rr=d.r+u*6;
        d.mesh.position.set(Math.sin(d.a)*rr,d.h0+u*4.5,Math.cos(d.a)*rr);
        const grow=.35+u*3.2;
        d.mesh.scale.set(grow,grow*.78,grow);
      }
      for(const s of shards) {
        const u=t>=85?clamp(e/2.2):-1;
        s.mesh.visible=u>=0&&u<1;
        if(!s.mesh.visible)continue;
        const rr=15.4+u*9;
        s.mesh.position.set(Math.sin(s.a)*rr,.7+3.4*u*(1-u),Math.cos(s.a)*rr);
        s.mesh.rotation.set(s.spin*u*3,s.a,s.spin*u*2.4);
      }
      for(const ripple of ripples) {
        const u=smooth(clamp((e-2.6)/3));
        const rr=16.2+ripple.fragment.reach;
        const wet=fluidHeightAt(Math.sin(ripple.fragment.a)*rr,-26+Math.cos(ripple.fragment.a)*rr,t)>.08;
        ripple.mesh.visible=e>=0&&u>0&&u<1&&wet;
        if(ripple.mesh.visible) {
          const h=fluidHeightAt(Math.sin(ripple.fragment.a)*rr,-26+Math.cos(ripple.fragment.a)*rr,t);
          ripple.mesh.position.set(Math.sin(ripple.fragment.a)*rr,h+.03,Math.cos(ripple.fragment.a)*rr);
          ripple.mesh.scale.setScalar(.6+u*3.2);
        }
      }
      drops.forEach((drop,i)=>{
        drop.visible=e<0&&t>=25;
        const x=-5.7,z=Math.sqrt(256-x*x)+.12;
        drop.position.set(x,3.2-((t*.8+i*.53)%2.9),z);
      });
      return {failure,panels:panels.length};
    },
  };
}
