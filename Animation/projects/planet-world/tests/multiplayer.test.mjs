import test from 'node:test';import assert from 'node:assert/strict';
import {serve} from '../../../tools/server.mjs';
import {DEFAULT_AVATAR,validateAvatar} from '../connected/avatar-config.js';
import {memoryStore,STALE_MS,redisStore} from '../server/world-store.mjs';
import {createWorldHandler,configuredStore} from '../server/world-api.mjs';
const player={username:'guest0',x:0,y:5,z:0,yaw:0,avatar:DEFAULT_AVATAR,action:'none',message:'',messageId:''};
test('avatar styles validate and migrate earlier styles',()=>{const old={...DEFAULT_AVATAR};delete old.hairStyle;assert.equal(validateAvatar(old).hairStyle,'short');for(const bad of [{...old,name:'  '},{...old,skin:'javascript:alert(1)'},{...old,hat:'untrusted'},{...old,hairStyle:'unknown'}])assert.throws(()=>validateAvatar(bad));});
test('room capacity, authenticated updates, chat and expiry',async()=>{
 let now=100000;const web=await serve({port:0,worldHandler:createWorldHandler(memoryStore(()=>now))});const url=`http://127.0.0.1:${web.port}/api/world`;
 async function post(data){const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});return {status:r.status,data:await r.json()};}
 try{
  const joins=await Promise.all(Array.from({length:11},(_,i)=>post({op:'join',room:'friends',player:{...player,username:'guest'+i}})));assert.equal(joins.filter(j=>j.status===200).length,10);assert.equal(joins.filter(j=>j.status===409).length,1);
  const {id,token}=joins[0].data;assert.equal((await post({op:'join',room:'friends',player:{...player,username:'GUEST0'}})).status,409);assert.match((await post({op:'join',room:'friends',player:{...player,username:'GUEST0'}})).data.error,/username/i);assert.equal((await post({op:'join',room:'friends',player:{...player,username:'bad name'}})).status,400);assert.equal(joins[0].data.players[0].token,undefined);assert.equal((await post({op:'join',room:'other',player})).status,200);
  assert.equal((await post({op:'update',room:'friends',id,token:'a'.repeat(48),player})).status,401);
  const payload={...player,x:123,z:-55,action:'wave',message:'Hello!',messageId:'message-1'};
  const update=await post({op:'update',room:'friends',id,token,player:payload});assert.equal(update.status,200);assert.equal(update.data.players.find(p=>p.id===id).message,'Hello!');assert.equal(update.data.players.find(p=>p.id===id).x,123);
  assert.equal((await post({op:'update',room:'friends',id,token,player:{...payload,x:200001}})).status,400);assert.equal((await post({op:'update',room:'friends',id,token,player:{...payload,username:'impostor'}})).status,401);
  assert.equal((await post({op:'join',room:'../escape',player})).status,400);
  assert.equal((await post({op:'join',room:'friends',player:{...player,message:'x'.repeat(121)}})).status,400);
  assert.equal((await post({op:'join',room:'friends',player:{...player,name:'x'.repeat(5000)}})).status,400);
  assert.equal((await post({op:'leave',room:'friends',id,token})).status,200);assert.equal((await post({op:'join',room:'friends',player})).status,200);
  now+=STALE_MS+1;assert.equal((await post({op:'update',room:'friends',id,token,player})).status,401);const fresh=await post({op:'join',room:'friends',player});assert.equal(fresh.status,200);assert.equal(fresh.data.players.length,1);
 }finally{await web.close();}
});
test('Vercel configuration fails closed and Redis errors do not fall back to memory',async()=>{
 assert.equal(configuredStore({env:{}}),null);assert.throws(()=>configuredStore({local:true,env:{UPSTASH_REDIS_REST_URL:'https://example.test'}}));
 let command;const store=redisStore('https://example.test','private',{fetcher:async(_url,options)=>{command=JSON.parse(options.body);return {ok:true,json:async()=>({result:['OK',JSON.stringify({id:'a'})]})};},clock:()=>100000});
 assert.deepEqual(await store.join('room','abc','bearer',player),[{id:'a'}]);assert.equal(command[0],'EVAL');assert.equal(command[2],3);assert.notEqual(command[9],'bearer');assert.ok(!JSON.stringify(command).includes('private'));
});

test('Vercel project root serves the landing page and bundles its own API',async()=>{
 const {readFile,access}=await import('node:fs/promises');const config=JSON.parse(await readFile(new URL('../vercel.json',import.meta.url),'utf8'));
 assert.equal(config.framework,null);assert.equal(config.outputDirectory,'output');assert.equal(config.buildCommand,'node vercel-build.mjs');
 const landing=await readFile(new URL('../index.html',import.meta.url),'utf8');assert.match(landing,/href="\.\/coast\.html"/);assert.match(landing,/legacy-coast\.html/);assert.match(landing,/atlas\.html/);
 for(const path of ['../api/world.js','../server/world-api.mjs','../assets/vendor/three.module.js','../assets/fonts/Inter.ttf','../assets/earth/surface-8k.jpg'])await access(new URL(path,import.meta.url));
 const api=await import('../api/world.js');assert.equal(typeof api.default,'function');
});
