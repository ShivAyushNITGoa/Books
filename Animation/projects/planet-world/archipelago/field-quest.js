// Short, offline observation quiz. Answers refer to authored field notes.
export const QUEST_KEY='planet-world-field-quest-v1';
export const QUESTIONS=Object.freeze([
 Object.freeze({id:'village',destination:'island:erangel',question:'What is the central Erangel landmark called?',choices:Object.freeze(['Hilltop village','Desert mission','Garden pavilion']),answer:0,hint:'Explore Erangel’s central village and read its field notes.'}),
 Object.freeze({id:'snow',destination:'site:vikendi:0',question:'What marks the snow watch station?',choices:Object.freeze(['Solar panels','A timber watchtower and marked trail','A stone well']),answer:1,hint:'Find Vikendi’s snow watch station and read the nearby field notes.'}),
 Object.freeze({id:'market',destination:'site:miramar:1',question:'What marks the desert water stop?',choices:Object.freeze(['A raised water tank and trough','Snow markers','Industrial cranes']),answer:0,hint:'Visit Miramar’s water stop and read the nearby field notes.'})
]);
export const defaultQuest=()=>({version:1,completed:[]});
export function validateQuest(data){if(!data||data.version!==1||!Array.isArray(data.completed)||data.completed.length>QUESTIONS.length||data.completed.some((id,i)=>id!==QUESTIONS[i].id))throw Error('Invalid field quest progress.');return {version:1,completed:[...data.completed]};}
export function currentQuestion(data){return QUESTIONS[validateQuest(data).completed.length]??null;}
export function answerQuestion(data,answer,point,player){const state=validateQuest(data),q=currentQuestion(state);if(!q)throw Error('Field quest already complete.');if(!point||!Number.isFinite(point.x)||!Number.isFinite(point.z)||!player||player.flying||player.aboard||player.swimming||!Number.isFinite(player.x)||!Number.isFinite(player.z)||Math.hypot(player.x-point.x,player.z-point.z)>45)throw Error('Visit the place on foot first.');if(answer!==q.answer)return {state,correct:false};state.completed.push(q.id);return {state,correct:true};}
