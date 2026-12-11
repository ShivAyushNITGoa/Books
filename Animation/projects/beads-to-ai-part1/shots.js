/**
 * Shot list for part 1 (0 - 90 s). Times are absolute seconds on the voice-over clock.
 * Camera rows: [t, x,y,z, tx,ty,tz, fov], t measured from the start of the shot.
 * Zones (x offsets): tech room 0 / chip 60 / studio 120 (eras pedestals at 160-178);
 * market 0 / devices 60 / globe 120. Cues match narration.js word times.
 */
import {clamp,ease,lerp} from './kit.js';
export const TOTAL=90;

const DEF=[4,2,3,1,5];
const mst=(sets,o)=>{const s=sets.market.state;s.values=DEF.slice();s.hx=-.2;s.row=2;s.pin=0;Object.assign(s,o);};
const STUDIO='#07080d',DEVBG='#0b0908',SPACE='#02030a';
const flash={type:'flash',d:.22},dip={type:'dip',d:.4};

/** HUD readout for the abacus demo. */
const readout=(text,sub)=>({c,W,H,U,lt,MONO,SANS,clamp})=>{
  const a=clamp(lt/.35);c.save();c.globalAlpha=a;c.textAlign='right';
  c.fillStyle='rgba(10,8,6,.55)';c.beginPath();c.roundRect(W-640*U,110*U,520*U,190*U,24*U);c.fill();
  c.fillStyle='#f2c26b';c.font=`500 ${26*U}px ${MONO}`;c.fillText(sub,W-160*U,165*U);
  c.fillStyle='#fff7e6';c.font=`800 ${96*U}px ${SANS}`;c.fillText(text,W-160*U,262*U);c.restore();
};
const addV=u=>3+4*ease(u),subV=u=>7-3*ease(u),hxOf=v=>-1+2*(v/10);

export const SHOTS=[
  // ---- the hook: a phone in your hand -> its processor -> everything it can do
  {id:'phone-1',a:0,b:1.4,set:'tech',cam:[[0,.9,1.2,-1.0,.15,.8,-2.1,32],[1.4,.5,1.0,-1.5,.15,.8,-2.1,28]]},
  {id:'phone-2',a:1.4,b:3.9,set:'tech',cam:[[0,.5,1.05,-1.55,.15,.8,-2.1,28],[2.5,.2,.9,-1.88,.15,.795,-2.1,22]]},
  {id:'ins-books',a:3.9,b:5.2,set:'tech',trans:flash,bg:STUDIO,cam:[[0,119.2,1.5,2.4,120,1.15,0,38],[1.3,120.7,1.45,1.9,120,1.15,0,32]]},
  {id:'ins-globe',a:5.2,b:7.3,set:'tech',trans:flash,bg:STUDIO,cam:[[0,126.4,1.6,2.8,128,1.45,0,40],[2.1,129.4,1.5,2.4,128,1.45,0,34]]},
  {id:'ins-image',a:7.3,b:8.1,set:'tech',trans:flash,bg:STUDIO,cam:[[0,135,1.4,2.7,136,1.4,0,32],[.8,136.6,1.4,2.2,136,1.4,0,27]]},
  {id:'ins-music',a:8.1,b:9.0,set:'tech',trans:flash,bg:STUDIO,cam:[[0,142.9,1.4,2.2,144,1.4,0,32],[.9,144.6,1.45,1.9,144,1.4,0,28]]},
  {id:'chip-fly',a:9.0,b:11.4,set:'tech',trans:flash,cam:[[0,38,.8,.15,55,1.0,0,58],[2.4,56,.95,.1,70,.9,0,64]]},
  // ---- the workshop: 2000 years ago
  {id:'ws-wide',a:11.4,b:14.9,set:'workshop',trans:flash,cam:[[0,-2.5,1.7,3.2,0,1.2,-2,50],[3.5,-1.6,1.5,2.4,0,1.15,-2,46]]},
  {id:'ws-gears',a:14.9,b:17.1,set:'workshop',cam:[[0,.5,1.25,-.9,0,1.03,-1.5,34],[2.2,-.3,1.2,-.95,0,1.03,-1.5,30]]},
  {id:'ws-nopower',a:17.1,b:18.3,set:'workshop',cam:[[0,.3,1.12,-1.2,0,1.03,-1.5,30],[1.2,.1,1.1,-1.3,0,1.03,-1.5,26]]},
  {id:'ws-noscreen',a:18.3,b:19.25,set:'workshop',cam:[[0,0,1.12,-.95,0,1.03,-1.5,28],[.95,0,1.08,-1.1,0,1.03,-1.5,22]]},
  {id:'ws-nosoft',a:19.25,b:20.2,set:'workshop',cam:[[0,.25,1.22,-1.15,-.02,1.03,-1.5,26],[.95,.2,1.2,-1.2,-.02,1.03,-1.5,24]]},
  {id:'ws-bronze',a:20.2,b:23.95,set:'workshop',cam:[[0,2.6,1.9,2.4,0,1.2,-2,44],[3.75,1.3,1.5,1.0,0,1.15,-1.8,40]]},
  // ---- how did we get here: beads -> eras -> worlds
  {id:'abacus-first',a:23.95,b:25.9,set:'market',trans:flash,
    update:(lt,u,s)=>mst(s,{values:DEF.map(v=>v*ease(u)),hx:-1+u*1.4}),
    cam:[[0,-.4,1.9,.9,0,.95,-.45,36],[1.95,.5,1.6,.6,0,.95,-.45,32]]},
  {id:'eras',a:25.9,b:29.12,set:'tech',trans:flash,bg:STUDIO,cam:[[0,157,1.5,3.6,160,1.2,0,42],[3.2,174,1.6,3.4,177,1.2,0,42]]},
  {id:'globe-title',a:29.12,b:33.0,set:'market',bg:SPACE,update:(lt,u,s)=>mst(s,{pin:0}),cam:[[0,120,.4,11,120,0,0,40],[3.9,123,2.4,10,120,0,0,34]]},
  {id:'calc-gears',a:33.0,b:35.5,set:'tech',trans:flash,bg:STUDIO,cam:[[0,165,1.5,1.9,166,1.4,0,34],[2.5,166.6,1.45,1.5,166,1.4,0,28]]},
  {id:'calc-chip',a:35.5,b:38.4,set:'tech',trans:flash,bg:STUDIO,cam:[[0,178,1.55,1.4,178,.8,0,32],[2.9,178.3,.95,.9,178,.8,0,24]]},
  // ---- chapter 1: the marketplace
  {id:'mkt-crane',a:38.4,b:44.2,set:'market',trans:dip,update:(l,u,s)=>mst(s,{}),cam:[[0,-6,1.6,6,0,1.2,-3,45],[5.8,2,5.5,11,0,1,-2,40]]},
  {id:'mkt-pan',a:44.2,b:48.0,set:'market',update:(l,u,s)=>mst(s,{}),cam:[[0,-9,2,6,-2,1.4,-3,50],[3.8,8,1.9,6,3,1.4,-3,50]]},
  {id:'mkt-customers',a:48.0,b:50.3,set:'market',update:(l,u,s)=>mst(s,{}),cam:[[0,-1,1.6,4,0,1.3,-.5,42],[2.3,1.5,1.5,3,0,1.3,-.5,38]]},
  {id:'mkt-merchant',a:50.3,b:54.14,set:'market',update:(l,u,s)=>mst(s,{}),cam:[[0,0,1.6,2.8,0,1.35,-1,32],[3.84,.9,1.6,2.4,0,1.3,-1,28]]},
  {id:'tally',a:54.14,b:56.7,set:'market',trans:flash,bg:DEVBG,update:(l,u,s)=>mst(s,{}),cam:[[0,60.1,1.25,.8,60,.99,0,30],[2.56,59.5,1.15,.6,60,.99,0,28]]},
  {id:'abacus-reveal',a:56.7,b:58.85,set:'market',trans:flash,bg:DEVBG,update:(l,u,s)=>mst(s,{}),cam:[[0,72,1.3,2.5,72,1.2,0,40],[2.15,72,1.2,1.2,72,1.2,0,30]]},
  {id:'beads-rows',a:58.85,b:64.77,set:'market',trans:flash,update:(l,u,s)=>mst(s,{hx:-.4+.5*Math.sin(l*.9)}),cam:[[0,-.7,1.9,1.1,0,.95,-.5,36],[5.9,.5,1.7,.8,0,.95,-.5,32]]},
  {id:'beads-add',a:64.77,b:66.5,set:'market',
    update:(l,u,s)=>{const v=addV(u),vs=DEF.slice();vs[2]=v;mst(s,{values:vs,hx:hxOf(v),row:2});},
    hud:o=>readout('3 + 4 = 7','ADDING')(o),cam:[[0,.1,1.75,.9,0,.95,-.45,32],[1.73,-.3,1.65,.8,0,.95,-.45,30]]},
  {id:'beads-sub',a:66.5,b:69.2,set:'market',
    update:(l,u,s)=>{const v=subV(u),vs=DEF.slice();vs[2]=v;mst(s,{values:vs,hx:hxOf(v),row:2});},
    hud:o=>readout('7 − 3 = 4','SUBTRACTING')(o),cam:[[0,-1.6,1.4,.9,0,.95,-.45,36],[2.7,-1.4,1.5,.8,0,.95,-.45,32]]},
  {id:'mkt-power',a:69.2,b:71.5,set:'market',update:(l,u,s)=>mst(s,{values:DEF.map((v,i)=>i===2?4:v)}),cam:[[0,2.6,1.9,2.4,0,1.1,-.8,44],[2.3,-2,1.9,2.6,0,1.1,-.8,44]]},
  // ---- no one knows where it began
  {id:'globe-pins',a:71.5,b:76.14,set:'market',trans:flash,bg:SPACE,update:(l,u,s)=>mst(s,{pin:clamp(u*1.1)}),cam:[[0,120,.6,6.4,120,0,0,38],[4.64,123.5,1.8,5.6,120,0,0,34]]},
  {id:'dev-tally',a:76.14,b:77.2,set:'market',trans:flash,bg:DEVBG,update:(l,u,s)=>mst(s,{}),cam:[[0,59.5,1.4,1.4,60,.99,0,34],[1.06,60.4,1.3,1.1,60,.99,0,28]]},
  {id:'dev-cord',a:77.2,b:78.3,set:'market',trans:flash,bg:DEVBG,update:(l,u,s)=>mst(s,{}),cam:[[0,63.4,1.1,1.5,64,.8,0,34],[1.1,64.5,1.0,1.2,64,.8,0,28]]},
  {id:'dev-board',a:78.3,b:79.4,set:'market',trans:flash,bg:DEVBG,update:(l,u,s)=>mst(s,{}),cam:[[0,67.5,1.9,1.2,68,.95,0,34],[1.1,68.5,1.6,.8,68,.95,0,28]]},
  {id:'dev-abacus',a:79.4,b:80.4,set:'market',trans:flash,bg:DEVBG,update:(l,u,s)=>mst(s,{}),cam:[[0,71.2,1.4,2.2,72,1.2,0,34],[1,72.6,1.3,1.8,72,1.2,0,30]]},
  // ---- not satisfied with counting: machines
  {id:'mkt-wish',a:80.4,b:82.62,set:'market',trans:flash,update:(l,u,s)=>mst(s,{}),cam:[[0,.9,1.6,2.8,0,1.4,-1,32],[2.22,-.4,1.6,2.5,0,1.4,-1,28]]},
  {id:'ws-push',a:82.62,b:85.45,set:'workshop',trans:flash,cam:[[0,.5,1.25,-.9,0,1.03,-1.5,34],[2.83,.12,1.1,-1.25,0,1.03,-1.5,22]]},
  {id:'ws-pullout',a:85.45,b:87.2,set:'workshop',cam:[[0,0,1.4,-1.0,0,1.03,-1.5,30],[1.75,-1.2,1.9,3.8,0,1.5,-2,52]]},
  // ---- teaser tail: the next chapter
  {id:'sea-dusk',a:87.2,b:88.7,set:'sea',trans:dip,cam:[[0,0,1.5,0,-30,6,-120,50],[1.5,0,.7,-20,-30,9,-120,50]]},
  {id:'seabed',a:88.7,b:90,set:'seabed',trans:dip,cam:[[0,-2.5,1,2,0,.15,-2,36],[1.3,-.8,.45,.2,0,.15,-2,26]]},
];
