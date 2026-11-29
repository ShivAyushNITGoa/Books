export const AVATAR_KEY='planet-world-avatar-v1';
export const DEFAULT_AVATAR=Object.freeze({name:'Explorer',skin:'#bc8766',hair:'#393028',shirt:'#527f70',pants:'#495c68',hairStyle:'short',hat:'cap',backpack:true});
const color=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
export function validateAvatar(value){
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Invalid avatar.');
 const name=typeof value.name==='string'?value.name.trim().replace(/[\u0000-\u001f\u007f]/g,''):'';
 const hairStyle=value.hairStyle??'short';
 if(!name||name.length>20||!['skin','hair','shirt','pants'].every(k=>color(value[k]))||!['short','wavy','long','bald'].includes(hairStyle)||!['none','cap','beanie'].includes(value.hat)||typeof value.backpack!=='boolean')throw Error('Invalid avatar.');
 return {name,skin:value.skin.toLowerCase(),hair:value.hair.toLowerCase(),shirt:value.shirt.toLowerCase(),pants:value.pants.toLowerCase(),hairStyle,hat:value.hat,backpack:value.backpack};
}
