// R04 physical loading/sorting contacts. Coordinates are shared by paper, IK
// grip and lid; no independently waving hand or envelope outside the bore.
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);};
const mix=(a,b,u)=>a.map((x,i)=>x+(b[i]-x)*u);
const loaded=[-.22,1.25,-.15],mouth=[-.46,1.25,-.15],raised=[-.48,1.54,-.34],tray=[-.78,1.20,-.43];
function extract(u){return u<.45?mix(loaded,mouth,ease(u/.45)):mix(mouth,raised,ease((u-.45)/.55));}
export function postalAction(kind,mode,u){
 let paper,openness;
 if(kind==='sorting'){
  if(u<.45)paper=extract(ease((u-.12)/.33));
  else if(u<.64)paper=mix(raised,tray,ease((u-.45)/.19));
  else paper=extract(1-ease((u-.64)/.25));
  openness=u<.64?ease(u/.18):1-ease((u-.89)/.11);
 }else if(['receiver','final'].includes(kind)){
  paper=extract(ease((u-.18)/.72));openness=ease(u/.25);
 }else{
  paper=extract(1-ease(u/.78));openness=1-ease((u-.80)/.20);
 }
 const cap=[-.55-.30*openness,-.03*openness,.03*openness];
 const capWorld=[.18+cap[0],1.36+cap[1],-.15+cap[2]];
 return {paper,openness,cap,grip:[paper[0],paper[1]+.09,paper[2]-.08],lidGrip:[capWorld[0]-.04,capWorld[1]+.04,capWorld[2]-.16],loaded:paper.every((v,i)=>Math.abs(v-loaded[i])<1e-6)};
}
