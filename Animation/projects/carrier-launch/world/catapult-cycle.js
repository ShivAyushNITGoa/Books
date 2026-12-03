import{clamp,smooth}from'../direction.js';
export const cycleDuration=18;
export const cycleStages=[
 {start:0,end:3,label:'Store energy',phase:'energy'},
 {start:3,end:6,label:'Engage launch bar',phase:'couple'},
 {start:6,end:7,label:'Hold under tension',phase:'tension'},
 {start:7,end:11,label:'Accelerate together',phase:'launch'},
 {start:11,end:12.5,label:'Release and brake',phase:'brake'},
 {start:12.5,end:13.5,label:'Aircraft flies free',phase:'release'},
 {start:13.5,end:17.5,label:'Return shuttle',phase:'reset'},
 {start:17.5,end:18,label:'Ready again',phase:'ready'}
];
// This separate slow instructional cycle does not retime or replace narration.
// Acceleration ends at x8, followed by continuous-position/velocity braking
// to14.75. Exact dimensions/speeds are illustrative scene units, not EMALS data.
export function cycleState(seconds){
 const t=clamp(seconds/cycleDuration)*cycleDuration,stage=cycleStages.find(s=>t>=s.start&&t<s.end)||cycleStages.at(-1);
 let x=-10,closing=smooth(3.3,5.6,t),depart=0,progress=0,aircraftX=-15.15,aircraftY=3.8;
 if(t>=7&&t<11){progress=(t-7)/4;x=-10+18*progress*progress;aircraftX=x-5.15;}
 if(t>=11){const s=t-11,v=clamp(s/1.5);x=8+6.75*(2*v-v*v);depart=clamp(s/1.6);aircraftX=2.85+9*s+2*s*s;aircraftY=3.8+1.7*s+.65*s*s;}
 if(t>=13.5){x=14.75-24.75*smooth(13.5,17.5,t);}
 const returning=t>=13.5&&t<17.5;
 return{...stage,t,x,progress,closing,depart,aircraftX,aircraftY,aircraftVisible:t<13.5,holdback:t>=3&&t<7,braking:t>=11&&t<12.5,returning,driveDirection:returning?-1:1,energized:stage.phase==='energy'||(t>=7&&t<12.5)||returning,explorer:true};
}
