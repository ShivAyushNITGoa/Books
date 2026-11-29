// Independent, untimed puzzles; stable IDs and progress form a local save.
export const DEVICE_KEY='planet-world-devices-v1';
export const DEVICE_RADIUS=12;
export const DIRECTIONS=Object.freeze(['north','east','south','west']);
export const DEVICES=Object.freeze([
 {id:'relay',name:'Solar relay',destination:'site:miramar:0',kind:'switch',start:[1,0,1],target:[1,1,1],
  description:'Restore the three lamps at the desert solar station.',
  instructions:'Turn all three lamps on. The left switch changes left and centre, the right changes centre and right, and the centre switch changes all three.',
  hint:'From the starting pattern, try each of the three switches once. Pressing a switch twice undoes it.',
  reward:'Solar relay note: the station’s three lamps shine together.'},
 {id:'compass',name:'Survey compass',destination:'site:paramo:0',kind:'dial',start:[3,2,0],target:[0,1,3],
  description:'Align the research station’s three survey pointers.',
  instructions:'Turn the left pointer north, the centre pointer east, and the right pointer west. Each turn moves clockwise.',
  hint:'The pointers turn north, east, south, west, then north again. Each pointer moves independently.',
  reward:'Survey compass note: the monitoring station has a freshly aligned compass.'},
 {id:'moonstones',name:'Moon gate pattern stones',destination:'site:rondo:1',kind:'pattern',start:[0,0,0],target:[1,3,2],
  description:'Restore the three pattern stones at the moon gate garden.',
  instructions:'Press the stones in this order: left, right, centre. A wrong press clears the pattern; try again.',
  hint:'First left, then right, and finally centre. Progress lights show how many steps are correct.',
  reward:'Moon gate note: the garden stones glow in harmony.'},
 {id:'oasisstones',name:'Oasis pattern stones',destination:'site:karakin:1',kind:'pattern',start:[0,0,0],target:[2,1,2],
  description:'Restore the three pattern stones near the oasis well.',
  instructions:'Press the stones in this order: centre, left, centre. A wrong press clears the pattern; try again.',
  hint:'Start at the centre, visit the left, then return to the centre.',
  reward:'Oasis note: the well-side stones are shining again.'}
]);
const devices=new Map(DEVICES.map(d=>[d.id,d]));
const atTarget=(values,target)=>values.every((value,i)=>value===target[i]);
export function defaultDevices(){return {version:2,progress:Object.fromEntries(DEVICES.map(d=>[d.id,{values:[...d.start],solved:false,earned:false}]))};}
export function validateDevices(data){
 if(!data||![1,2].includes(data.version)||!data.progress||typeof data.progress!=='object'||Array.isArray(data.progress))throw Error('Invalid device progress.');
 const expected=data.version===1?DEVICES.slice(0,2):DEVICES;
 const keys=Object.keys(data.progress);if(keys.length!==expected.length||keys.some(id=>!expected.some(d=>d.id===id)))throw Error('Invalid device progress.');
 const progress=defaultDevices().progress;
 for(const d of expected){const p=data.progress[d.id],max=d.kind==='switch'?1:3;if(!p||!Array.isArray(p.values)||p.values.length!==3||p.values.some(value=>!Number.isInteger(value)||value<0||value>max)||typeof p.solved!=='boolean'||typeof p.earned!=='boolean'||(p.solved&&!p.earned)||p.solved!==atTarget(p.values,d.target))throw Error('Invalid device progress.');
  if(d.kind==='pattern'){let blank=false;for(let i=0;i<3;i++){if(p.values[i]===0)blank=true;else if(blank||p.values[i]!==d.target[i])throw Error('Invalid device progress.');}}
  progress[d.id]={values:[...p.values],solved:p.solved,earned:p.earned};
 }return {version:2,progress};
}
export function canUseDevice(device,point,player){return !!device&&!!point&&!!player&&[point.x,point.z,player.x,player.z].every(Number.isFinite)&&!player.flying&&!player.aboard&&!player.swimming&&Math.hypot(point.x-player.x,point.z-player.z)<=DEVICE_RADIUS;}
function check(data,id,point,player,allowSolved=false){const state=validateDevices(data),device=devices.get(id);if(!device)throw Error('Unknown device.');if(!canUseDevice(device,point,player))throw Error('Reach the device on foot first.');if(state.progress[id].solved&&!allowSolved)throw Error('This device is already restored.');return {state,device};}
export function useDevice(data,id,index,point,player){const {state,device}=check(data,id,point,player);if(!Number.isInteger(index)||index<0||index>2)throw Error('Choose a control.');const progress=state.progress[id];if(device.kind==='switch'){for(const n of index===0?[0,1]:index===1?[0,1,2]:[1,2])progress.values[n]^=1;}else if(device.kind==='pattern'){const step=progress.values.indexOf(0);if(index+1===device.target[step])progress.values[step]=index+1;else progress.values=[0,0,0];}else progress.values[index]=(progress.values[index]+1)%4;progress.solved=atTarget(progress.values,device.target);if(progress.solved)progress.earned=true;return state;}
export function resetDevice(data,id,point,player){const {state,device}=check(data,id,point,player,true);state.progress[id].values=[...device.start];state.progress[id].solved=false;return state;}
