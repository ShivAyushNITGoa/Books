// Small, type-specific work areas for every location family. These are shared,
// deterministic exterior details, not individually modelled interiors.
export const DETAIL_TYPES=Object.freeze(['farm','garden','ruins','camp','observatory','windfarm','orchard','quarry','research','monastery','market','mill','vineyard','railway','amphitheatre','pottery','glasshouse','birdhide','weather','plaza','hamlet','arcade','depot','solarfield','theatre','fieldlab','sculpture','communityfarm','clockplaza','nursery']);
export function addLocationDetails(site,{box,cyl,ball,post,bench,lantern}){
 const number=Number(site.id.split(':')[1]),side=number%2?1:-1,ox=-48,oz=side*15;
 const b=(m,x,y,z,w,h,d,r=0)=>box(m,ox+x,y,oz+z,w,h,d,r);
 const c=(m,x,y,z,r,h)=>cyl(m,ox+x,y,oz+z,r,h);
 const v=(m,x,y,z,r,sy=r,sz=r)=>ball(m,ox+x,y,oz+z,r,sy,sz);
 const p=(x,z,h)=>post(ox+x,oz+z,h);
 const seat=(x,z)=>bench(ox+x,oz+z);
 const light=(x,z)=>lantern(ox+x,oz+z);
 const plinth=()=>{for(let x=-5;x<=5;x+=2.5)for(let z=-5;z<=5;z+=2.5)b('stone',x,.08,z,2.35,.16,2.35);};
 const shelf=(z=-4)=>{for(const x of [-5,5])p(x,z,3.2);for(const y of [1,2.2,3.1])b('woodLight',0,y,z,11,.2,1.6);};
 const pots=()=>{for(const x of [-4,-2,0,2,4]){c('terracotta',x,.5,1.6,.48,1);v(number%3?'flower':'leafLight',x,1.25,1.6,.55);}};
 const barrels=(z=4.5)=>{for(const x of [-3,0,3]){c('wood',x,.85,z,.8,1.7);b('metal',x,.75,z,1.65,.1,.12);b('darkWood',x,1.68,z,1.45,.1,1.45);}};
 const workbench=()=>{b('woodLight',0,1,0,9,.25,3);for(const x of [-3.5,3.5])for(const z of [-1,1])b('wood',x,.5,z,.2,1,.2);};
 const canopy=()=>{for(const x of [-5,5])for(const z of [-3,3])p(x,z,4);b(['blueRoof','sandRoof','oliveRoof','purpleRoof','redRoof'][site.variant],0,4.15,0,11,.3,7);};
 const planting=()=>{for(const z of [-3,0,3]){b('soil',0,.14,z,10,.28,2);for(let x=-4;x<=4;x+=2){c('leaf',x,.6,z,.25,.9);v('flower',x,1.15,z,.22);}}};
 const instruments=()=>{for(const x of [-4,0,4]){c('metal',x,1.25,2,.2,2.5);v('cream',x,2.8,2,.5);b('darkStone',x,1.6,2,.65,.7,.65);}};
 const columns=()=>{for(const x of [-4,4])for(const z of [-4,4]){c('stone',x,2,z,.38,4);c('cream',x,4.1,z,.55,.2);}};
 const cart=(offset=0)=>{b('woodLight',0,1.1,offset,5,1.2,3);for(const x of [-2,2])for(const z of [-1.8,1.8]){const wheel=c('darkWood',x,.6,z+offset,.65,.25);wheel.rotation.x=Math.PI/2;}b('wood',3,.5,offset,5,.2,.2);};
 // A framed and paved niche makes the extra details legible as an intended scene.
 for(const z of [-6,6])for(const x of [-5,0,5])b('stone',x,.11,z,4.8,.2,.45);
 switch(site.type){
  case 'farm': workbench();for(const x of [-3,0,3]){p(x,-4,3);b('metal',x,2,-4,.35,1.6,.12);}cart(4);c('cream',-5,.65,4,.7,1.3);break;
  case 'garden': plinth();for(const x of [-5,5])for(const z of [-4,4])p(x,z,3.4);for(const z of [-4,4])b('woodLight',0,3.4,z,11,.25,.3);for(const x of [-4,-2,0,2,4])b('woodLight',x,3.6,0,.2,.2,9);pots();seat(0,3);break;
  case 'ruins': plinth();columns();for(const x of [-3,0,3]){b('stone',x,.5,0,2,1,1.2,.2);b('cream',x,1.1,0,1.3,.2,1.3);}b('stone',-4,4.4,0,.7,.7,9);break;
  case 'camp': c('darkStone',0,.15,0,2.8,.3);for(let i=0;i<8;i++){const a=i*Math.PI/4;v('stone',Math.cos(a)*2,.35,Math.sin(a)*2,.35);}v('terracotta',0,1,0,.5,1,.5);for(const x of [-3,3])p(x,0,3.4);b('wood',0,3.4,0,6,.2,.2);c('darkStone',0,1.3,0,.6,.8);seat(-1,5);break;
  case 'observatory': plinth();instruments();c('stone',0,.5,-3,3,.4);for(let i=0;i<8;i++){const a=i*Math.PI/4;b('cream',Math.cos(a)*2.3,.8,-3+Math.sin(a)*2.3,.3,.15,.7,a);}c('metal',0,1,-3,.25,1);break;
  case 'windfarm': workbench();instruments();for(const x of [-4,0,4]){b('darkStone',x,1,-4,2,2,1);b('cream',x,1.3,-3.45,1,.7,.1);for(const y of [.5,1])v('red',x+.5,y,-3.38,.12);}break;
  case 'orchard': cart();for(const x of [-4,4]){p(x,-4,4);for(let y=1;y<4;y++)b('woodLight',x,y,-4,2,.14,.2);}for(const x of [-3,0,3]){b('woodLight',x,.5,4,2,1,2);for(const dx of [-.5,.5])v('red',x+dx,1.2,4,.35);}break;
  case 'quarry': for(const x of [-4,0,4])for(const z of [-3,1])b('stone',x,1,z,3,2,3);workbench();for(const x of [-3,0,3]){p(x,4,2.6);b('metal',x,2.3,4,1,.2,.3);}break;
  case 'research': case 'fieldlab': canopy();workbench();for(const x of [-3,-1,1,3]){c('glass',x,1.4,0,.35,.7);b('cream',x,1.75,0,.4,.1,.4);}instruments();break;
  case 'monastery': plinth();columns();b('terracotta',0,4.4,0,10,.4,10);c('stone',0,.7,0,1.5,1.4);v('cream',0,2,0,.7,1.2,.7);pots();break;
  case 'market': case 'arcade': canopy();workbench();for(const x of [-3,-1,1,3]){b('wood',x,.5,3,1.6,1,1.6);v(x%3?'red':'flower',x,1.25,3,.5);}barrels(-4.5);break;
  case 'mill': barrels();workbench();for(const x of [-4,0,4]){c('cream',x,.75,-3,.8,1.5);b('darkWood',x,1.4,-3,1,.15,.2);}b('water',0,.2,5,12,.25,1.5);break;
  case 'vineyard': for(const z of [-4,0,4]){for(const x of [-5,5])p(x,z,2.7);b('woodLight',0,2,z,10,.16,.16);for(const x of [-3,0,3]){v('leaf',x,1.6,z,1,.5,.5);v('red',x,1,z,.35);}}barrels();break;
  case 'railway': case 'depot': for(const z of [-2,2])b('metal',0,.25,z,12,.2,.18);for(const x of [-5,-3,-1,1,3,5])b('wood',x,.12,0,.5,.25,5);p(-4,-5,5);b('red',-4,4,-5,2,.6,.2);seat(3,5);light(5,4);break;
  case 'amphitheatre': case 'theatre': plinth();b('woodLight',-2,.5,0,7,1,8);columns();for(const z of [-3,3]){p(-5,z,4);b('red',-5,2.4,z,1,2.5,.15);}seat(4,3);seat(4,-3);break;
  case 'pottery': workbench();shelf();for(const x of [-4,-2,0,2,4]){c('terracotta',x,1.4,1,.4,.8);c('darkStone',x,1.82,1,.32,.06);}c('terracotta',4,1,4,1.1,2);break;
  case 'glasshouse': case 'nursery': planting();for(const x of [-5,5])for(const z of [-4,4])p(x,z,3);for(const z of [-4,4])b('metal',0,3,z,11,.16,.16);pots();b('water',-5,.5,0,1.5,.6,3);break;
  case 'birdhide': for(const x of [-4,4])for(const z of [-3,3])p(x,z,2);b('woodLight',0,2,0,10,.3,7);seat(0,1);c('metal',-2,3,0,.2,2);b('darkStone',-2,4,0,2,.5,.7);for(const x of [-4,-2,0,2,4])b('woodLight',x,.15,5,1.7,.3,2);break;
  case 'weather': instruments();p(-4,-4,6);b('metal',-4,6.1,-4,3,.2,.2);v('red',-4,6.8,-4,.35);c('cream',2,.8,-3,.6,1.6);b('metal',2,1.7,-3,1.3,.1,1.3);break;
  case 'plaza': case 'clockplaza': plinth();columns();c('stone',0,.4,0,2,.8);c('water',0,.85,0,1.5,.1);v('cream',0,1.8,0,.5);for(const z of [-5,5]){seat(0,z);light(5,z);}break;
  case 'hamlet': canopy();workbench();barrels();pots();for(const x of [-4,0,4])b('woodLight',x,.08,-5,3,.16,1.5);break;
  case 'solarfield': for(const z of [-3,0,3])for(const x of [-3,3]){p(x,z,1.5);const panel=b('blueRoof',x,1.9,z,4,.15,2);panel.rotation.z=.3;b('metal',x,1.95,z,4,.08,.08);}b('darkStone',5,1,5,2,2,2);break;
  case 'sculpture': plinth();for(const x of [-4,0,4]){c('stone',x,.5,0,1.2,1);v(x?'metal':'redRoof',x,2.3,0,.8,1.4,.8);}seat(0,5);light(5,5);break;
  case 'communityfarm': planting();workbench();for(const x of [-4,0,4]){c('cream',x,.6,4,.6,1.2);b('wood',x,1.2,4,1,.1,.1);}break;
  default: throw new Error(`Missing location detail recipe: ${site.type}`);
 }
 return site.type;
}
