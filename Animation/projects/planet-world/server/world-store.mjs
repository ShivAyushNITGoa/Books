import {randomBytes,createHash} from 'node:crypto';
export const CAPACITY=10,STALE_MS=25000;
const tokenHash=token=>createHash('sha256').update(token).digest('hex');
export const makeCredentials=()=>({id:randomBytes(12).toString('hex'),token:randomBytes(24).toString('hex')});
// Local preview only. Vercel never uses this process-local store.
export function memoryStore(clock=()=>Date.now()){
 const rooms=new Map();
 function room(name){if(!rooms.has(name))rooms.set(name,new Map());const r=rooms.get(name);for(const [id,p] of r)if(p.seen<=clock()-STALE_MS)r.delete(id);return r;}
 return {
  async join(name,id,token,player){const r=room(name);if([...r.values()].some(p=>p.player.username&&player.username&&p.player.username.toLowerCase()===player.username.toLowerCase()))return 'NAME_TAKEN';if(r.size>=CAPACITY)return null;r.set(id,{hash:tokenHash(token),seen:clock(),player});return [...r.values()].map(p=>p.player);},
  async update(name,id,token,player){const r=room(name),p=r.get(id);if(!p||p.hash!==tokenHash(token)||p.player.username!==player.username)return null;p.seen=clock();p.player=player;return [...r.values()].map(p=>p.player);},
  async leave(name,id,token){const r=room(name),p=r.get(id);if(p?.hash===tokenHash(token))r.delete(id);return true;}
 };
}
// One atomic Lua operation owns pruning, admission and update across serverless
// instances. Redis receives a SHA-256 of the bearer token, never the token.
const LUA=`
local stale=redis.call('ZRANGEBYSCORE',KEYS[1],'-inf',ARGV[1]-25000)
for _,id in ipairs(stale) do redis.call('HDEL',KEYS[2],id);redis.call('HDEL',KEYS[3],id) end
redis.call('ZREMRANGEBYSCORE',KEYS[1],'-inf',ARGV[1]-25000)
local op=ARGV[2];local id=ARGV[3];local secret=ARGV[4]
if op=='join' then
 local username=string.lower(cjson.decode(ARGV[5]).username)
 for _,value in ipairs(redis.call('HVALS',KEYS[2])) do local p=cjson.decode(value);if p.username and string.lower(p.username)==username then return {'NAME_TAKEN'} end end
 if redis.call('ZCARD',KEYS[1])>=10 then return {'FULL'} end
 redis.call('HSET',KEYS[3],id,secret)
elseif redis.call('HGET',KEYS[3],id)~=secret then return {'INVALID'} end
if op=='update' then local old=redis.call('HGET',KEYS[2],id);if not old or cjson.decode(old).username~=cjson.decode(ARGV[5]).username then return {'INVALID'} end end
if op=='leave' then redis.call('ZREM',KEYS[1],id);redis.call('HDEL',KEYS[2],id);redis.call('HDEL',KEYS[3],id);return {'OK'} end
redis.call('ZADD',KEYS[1],ARGV[1],id);redis.call('HSET',KEYS[2],id,ARGV[5])
for _,key in ipairs(KEYS) do redis.call('EXPIRE',key,60) end
local out={'OK'};for _,value in ipairs(redis.call('HVALS',KEYS[2])) do table.insert(out,value) end;return out
`;
export function redisStore(url,token,{fetcher=fetch,clock=()=>Date.now()}={}){
 if(!/^https:\/\//.test(url)||!token)throw Error('Shared Redis is not configured.');
 async function operation(op,room,id,secret,player){const base=`planet-world:v1:${room}`,command=['EVAL',LUA,3,`${base}:presence`,`${base}:players`,`${base}:tokens`,clock(),op,id,tokenHash(secret),JSON.stringify(player||{})];const response=await fetcher(url.replace(/\/$/,''),{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify(command),signal:AbortSignal.timeout(8000)});if(!response.ok)throw Error('Shared store unavailable.');const result=await response.json();if(result.error||!Array.isArray(result.result))throw Error('Shared store unavailable.');const [status,...players]=result.result;if(status==='NAME_TAKEN')return 'NAME_TAKEN';if(status==='FULL'||status==='INVALID')return null;if(status!=='OK')throw Error('Shared store returned an invalid response.');return players.map(JSON.parse);}
 return {join:(r,id,t,p)=>operation('join',r,id,t,p),update:(r,id,t,p)=>operation('update',r,id,t,p),leave:(r,id,t)=>operation('leave',r,id,t)};
}
