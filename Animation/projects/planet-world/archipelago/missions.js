// Optional journeys on already-unlocked islands. Completed level gates are never
// changed by these missions; each mission has its own durable ordered progress.
export const MISSION_KEY='planet-world-island-missions-v1';
export const MISSION_RADIUS=30;
const definitions=[
 {id:'erangel',name:'Orchard welcome',brief:'Bring a packet of seeds from the village to the orchard, preparing it at the windmill.',reward:'Orchard Helper',note:'A carefully labelled seed packet made its way from the village to the orchard.',
  first:['Collect the seed packet','Take the packet from the village meeting point.'],
  puzzle:['Pack the seed packet','Pack the packet safely: prepare the crate, add the seeds, then label it.',['Label the crate','Prepare the crate','Add the seeds'],[1,2,0],'First prepare the crate; add the seeds before labelling.'],
  last:['Deliver the seeds','Bring the prepared packet to the orchard garden.']},
 {id:'miramar',name:'Desert signal kit',brief:'Prepare a small signal kit at the solar station and bring it to the desert water stop.',reward:'Desert Pathfinder',note:'A prepared signal kit can help mark the desert water stop.',
  first:['Collect the signal kit','Pick up the kit at the desert mission.'],
  puzzle:['Prepare the solar signal','Prepare the kit: unfold the panel, connect the cable, then test the lamp.',['Test the lamp','Connect the cable','Unfold the panel'],[2,1,0],'Unfold the panel first; test only after connecting.'],
  last:['Deliver the signal kit','Bring the prepared kit to the water stop.']},
 {id:'sanhok',name:'Jungle field survey',brief:'Take a survey notebook to the shrine, record a careful survey, then share it with the growers.',reward:'Jungle Surveyor',note:'The shrine survey was shared with the people tending the jungle garden.',
  first:['Collect the notebook','Pick up the notebook in the jungle village.'],
  puzzle:['Record the shrine survey','Which features frame the shrine?',['A snow cabin and marker','A stone gate and lanterns','A solar panel and mast'],[1],'Look around the shrine for its gate and lanterns.'],
  last:['Share the survey','Bring the finished notebook to the jungle growers.']},
 {id:'vikendi',name:'Winter supply check',brief:'Take a supply list to the snow station, prepare it, and share it at the winter camp.',reward:'Winter Wayfinder',note:'The winter camp received a checked supply list from the snow station.',
  first:['Collect the supply list','Pick up the list in the snow village.'],
  puzzle:['Check winter supplies','Check the list: count the blankets, mark the list, then fold it.',['Fold the list','Count the blankets','Mark the list'],[1,2,0],'Count before marking; fold the list last.'],
  last:['Share the supply list','Bring the checked list to the winter supply camp.']},
 {id:'taego',name:'Harvest field notes',brief:'Carry a field journal to the rice garden, record the harvest, and share it at the threshing yard.',reward:'Harvest Guide',note:'The rice garden harvest was recorded and shared at the threshing yard.',
  first:['Collect the field journal','Pick up the journal in the heritage village.'],
  puzzle:['Record the rice garden','Which feature marks the rice garden?',['A timber watchtower','A small waterwheel','A desert water tank'],[1],'Look for the waterwheel beside the paddies.'],
  last:['Share the field journal','Bring the completed journal to the threshing yard.']}
];
export const MISSIONS=Object.freeze(definitions.map(d=>Object.freeze({id:d.id,name:d.name,brief:d.brief,reward:d.reward,note:d.note,steps:Object.freeze([
 Object.freeze({id:'collect',kind:'action',destination:`island:${d.id}`,label:d.first[0],prompt:d.first[1]}),
 Object.freeze({id:'prepare',kind:d.puzzle[3].length===1?'choice':'sequence',destination:`site:${d.id}:0`,label:d.puzzle[0],prompt:d.puzzle[1],choices:Object.freeze(d.puzzle[2]),order:Object.freeze(d.puzzle[3]),hint:d.puzzle[4]}),
 Object.freeze({id:'deliver',kind:'action',destination:`site:${d.id}:1`,label:d.last[0],prompt:d.last[1]})
])})));
const byId=id=>MISSIONS.find(m=>m.id===id);
export const defaultMissions=()=>({version:2,progress:Object.fromEntries(MISSIONS.map(m=>[m.id,0])),earned:Object.fromEntries(MISSIONS.map(m=>[m.id,false]))});
export function validateMissions(data){
 if(!data||![1,2].includes(data.version)||!data.progress||typeof data.progress!=='object'||Array.isArray(data.progress)||Object.keys(data.progress).length!==MISSIONS.length||MISSIONS.some(m=>!Object.hasOwn(data.progress,m.id)||!Number.isInteger(data.progress[m.id])||data.progress[m.id]<0||data.progress[m.id]>m.steps.length))throw Error('Invalid island mission progress.');
 if(data.version===2&&(!data.earned||typeof data.earned!=='object'||Array.isArray(data.earned)||Object.keys(data.earned).length!==MISSIONS.length||MISSIONS.some(m=>!Object.hasOwn(data.earned,m.id)||typeof data.earned[m.id]!=='boolean'||(data.progress[m.id]===m.steps.length&&!data.earned[m.id]))))throw Error('Invalid island mission rewards.');
 return {version:2,progress:Object.fromEntries(MISSIONS.map(m=>[m.id,data.progress[m.id]])),earned:Object.fromEntries(MISSIONS.map(m=>[m.id,data.version===1?data.progress[m.id]===m.steps.length:data.earned[m.id]]))};
}
export function restartMission(data,id){const state=validateMissions(data),mission=byId(id);if(!mission)throw Error('Unknown island mission.');if(!state.earned[id]||state.progress[id]!==mission.steps.length)throw Error('Finish the mission before replaying it.');state.progress[id]=0;return state;}
export function missionStep(data,id){const state=validateMissions(data),mission=byId(id);if(!mission)throw Error('Unknown island mission.');return mission.steps[state.progress[id]]??null;}
export function missionReady(data,id,point,player,unlocked){const step=missionStep(data,id);return !!(unlocked&&step&&point&&player&&[point.x,point.z,player.x,player.z].every(Number.isFinite)&&!player.flying&&!player.aboard&&!player.swimming&&Math.hypot(point.x-player.x,point.z-player.z)<=MISSION_RADIUS);}
// A sequence attempt is temporary and is reset by an error, changing missions,
// or reloading. Only completed stages enter the guarded save.
export function workMission(data,id,point,player,unlocked,choice,attempt=[]){const state=validateMissions(data),mission=byId(id),step=missionStep(state,id);if(!step)throw Error('This mission is already complete.');if(!missionReady(state,id,point,player,unlocked))throw Error('Unlock this island and reach the mission stop on foot first.');
 if(step.kind==='sequence'||step.kind==='choice'){
  if(!Array.isArray(attempt)||attempt.length>=step.order.length||attempt.some((value,i)=>value!==step.order[i]))throw Error('Invalid sequence attempt.');
  if(!Number.isInteger(choice)||choice<0||choice>=step.choices.length)throw Error('Choose a listed action.');
  if(choice!==step.order[attempt.length])return {state,attempt:[],correct:false,advanced:false,completed:false};
  const next=[...attempt,choice];if(next.length<step.order.length)return {state,attempt:next,correct:true,advanced:false,completed:false};
 }
 state.progress[id]++;const completed=state.progress[id]===mission.steps.length;if(completed)state.earned[id]=true;return {state,attempt:[],correct:true,advanced:true,completed};
}
