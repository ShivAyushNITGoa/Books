// A small first slice of Erangel stories. Completed IDs are durable, attempts are not.
export const ERANGEL_STORY_KEY='planet-world-erangel-stories-v1';
export const STORIES=Object.freeze([
 Object.freeze({id:'exchange',name:'Village grain exchange',destination:'island:erangel',x:-3025,z:-2900,radius:8,description:'Arrange a seasonal display at the village exchange.',clue:'Seeds are sown, crops are gathered, and food is shared.',hint:'Begin with sowing; share after harvesting.',reward:'The village exchange links the fields to the community table.'}),
 Object.freeze({id:'seeds',name:'Field Edge seed ledger',destination:'west:erangel',x:-3420,z:-3075,radius:8,description:'Sort the labelled packets at the western seed store.',clue:'Place flower, herb and vegetable packets on their matching ledger rows.',hint:'Match each packet to the row with the same name.',reward:'The seed store keeps planting supplies organised for the island.'}),
 Object.freeze({id:'school',name:'School map exhibit',destination:'school:erangel',x:-2805,z:-3303,radius:5,description:'Read the island map inside Harbour City school.',clue:'Village at centre, windmill to the west, pier to the south.',hint:'Read the direction of the windmill in the map note.',reward:'A map helps visitors understand the island’s layout.'})
]);
const ids=new Set(STORIES.map(s=>s.id));
export function defaultErangelStories(){return {version:1,completed:[]};}
export function validateErangelStories(data){if(!data||data.version!==1||!Array.isArray(data.completed)||data.completed.length>STORIES.length||new Set(data.completed).size!==data.completed.length||data.completed.some(id=>!ids.has(id)))throw Error('Invalid Erangel stories.');return {version:1,completed:[...data.completed]};}
export function nearStory(story,player){return !!story&&!!player&&[story.x,story.z,player.x,player.z].every(Number.isFinite)&&!player.flying&&!player.aboard&&!player.swimming&&Math.hypot(story.x-player.x,story.z-player.z)<=story.radius;}
export function completeStory(data,id,answer,player){const state=validateErangelStories(data),story=STORIES.find(s=>s.id===id);if(!story)throw Error('Unknown story.');if(!nearStory(story,player))throw Error('Reach the exhibit on foot first.');let correct=false;
 if(id==='exchange'||id==='seeds'){const allowed=id==='exchange'?['sow','harvest','share','']:['flower','herb','vegetable',''];if(!Array.isArray(answer)||answer.length!==3||answer.some(a=>!allowed.includes(a)))throw Error('Choose three display cards.');correct=answer.join(',')===(id==='exchange'?'sow,harvest,share':'flower,herb,vegetable');}
 else{if(typeof answer!=='string'||!['','windmill','orchard','pier'].includes(answer))throw Error('Choose a map answer.');correct=answer==='windmill';}
 if(correct&&!state.completed.includes(id))state.completed.push(id);return {state,correct};}
