// Small, independent single-player projects. Stable IDs and steps are part of the save format.
export const PROJECT_KEY='planet-world-projects-v1';
export const PROJECT_RADIUS=12;
export const PROJECTS=Object.freeze([
 {id:'orchard',name:'Orchard planting',destination:'site:erangel:1',description:'Help start a new orchard planter at Erangel’s garden.',reward:'Orchard field note: a little care turns a bare bed into a living garden.',steps:[
  {prompt:'The planter is empty. What should you do first?',choices:['Loosen the soil','Water an empty can','Pick ripe fruit'],correct:0,hint:'Roots need loose soil before planting.',feedback:'You loosen the soil in the planter.'},
  {prompt:'The soil is ready. What belongs in the bed?',choices:['A lantern','A young sapling','A bundle of rope'],correct:1,hint:'Plant something that can grow.',feedback:'You plant a young sapling.'},
  {prompt:'The sapling is planted. How do you finish?',choices:['Stack the tools','Cover it with stones','Water the roots'],correct:2,hint:'New roots need a drink.',feedback:'You water the sapling. The orchard bed is growing!'}]},
 {id:'weather',name:'Snow station signal',destination:'site:vikendi:0',description:'Put the watch station’s small weather signal back in order.',reward:'Snow station field note: a clear signal helps explorers read the weather.',steps:[
  {prompt:'A loose signal sits at the snowy station. Where do you begin?',choices:['Raise it immediately','Secure the base','Hide the signal'],correct:1,hint:'Make the support stable first.',feedback:'You secure the signal base.'},
  {prompt:'The base is stable. Which part can show wind direction?',choices:['A weather vane','A watering can','A basket'],correct:0,hint:'Look for something that can turn in the wind.',feedback:'You fit a weather vane to the post.'},
  {prompt:'The vane is in place. What makes the signal easier to see?',choices:['Cover the post in snow','Take the vane down','Raise a bright marker'],correct:2,hint:'Choose the visible marker.',feedback:'You raise a bright marker. The signal is ready!'}]},
 {id:'nursery',name:'Farm nursery care',destination:'site:taego:1',description:'Prepare a young sapling at Taego’s farm yard.',reward:'Nursery field note: young saplings need a protected start.',steps:[
  {prompt:'The seedling needs a home. What do you prepare?',choices:['A sheltered planter','A metal crate','A snowbank'],correct:0,hint:'Choose a place where a plant can take root.',feedback:'You prepare a sheltered planter.'},
  {prompt:'The planter is ready. What goes in it?',choices:['A flag','A sapling','A stone marker'],correct:1,hint:'This nursery grows saplings.',feedback:'You set the sapling in place.'},
  {prompt:'The young sapling is planted. How do you help it settle?',choices:['Leave the roots exposed','Cover it with a tarp','Water the soil'],correct:2,hint:'Water helps the young plant settle.',feedback:'You water the soil. The young sapling is settled!'}]}
]);
const byId=new Map(PROJECTS.map(p=>[p.id,p]));
export function defaultProjects(){return {version:1,progress:Object.fromEntries(PROJECTS.map(p=>[p.id,0]))};}
export function validateProjects(data){
 if(!data||data.version!==1||!data.progress||typeof data.progress!=='object'||Array.isArray(data.progress))throw Error('Invalid projects progress.');
 const keys=Object.keys(data.progress);if(keys.length!==PROJECTS.length||keys.some(id=>!byId.has(id)))throw Error('Invalid projects progress.');
 const progress={};for(const p of PROJECTS){const n=data.progress[p.id];if(!Number.isInteger(n)||n<0||n>p.steps.length)throw Error('Invalid projects progress.');progress[p.id]=n;}return {version:1,progress};
}
export function canWork(project,point,player){return !!project&&!!point&&!!player&&[point.x,point.z,player.x,player.z].every(Number.isFinite)&&!player.flying&&!player.aboard&&!player.swimming&&Math.hypot(point.x-player.x,point.z-player.z)<=PROJECT_RADIUS;}
export function workProject(data,id,choice,point,player){
 const state=validateProjects(data),project=byId.get(id);if(!project)throw Error('Unknown project.');const step=project.steps[state.progress[id]];if(!step)throw Error('Project already complete.');if(!canWork(project,point,player))throw Error('Reach the workstation on foot first.');if(!Number.isInteger(choice)||choice<0||choice>=step.choices.length)throw Error('Choose an action.');
 if(choice!==step.correct)return {state,correct:false,feedback:'Not quite. Try another action or show the hint.'};state.progress[id]++;return {state,correct:true,feedback:step.feedback};
}
