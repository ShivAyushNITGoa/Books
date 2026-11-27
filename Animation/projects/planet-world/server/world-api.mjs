import {validateAvatar} from '../connected/avatar-config.js';
import {makeCredentials,memoryStore,redisStore} from './world-store.mjs';
const roomPattern=/^[a-z0-9-]{1,24}$/;
const credentialPattern={id:/^[a-f0-9]{24}$/,token:/^[a-f0-9]{48}$/};
function validatePlayer(raw,id){
 if(!raw||typeof raw!=='object')throw Error('Invalid player state.');
 const avatar=validateAvatar(raw.avatar),{x,y,z,yaw}=raw,username=typeof raw.username==='string'?raw.username.trim():'';
 if(!/^[A-Za-z0-9_]{3,20}$/.test(username))throw Error('Invalid username. Use 3–20 letters, numbers or underscores.');
 if(![x,y,z,yaw].every(Number.isFinite)||Math.abs(x)>200000||Math.abs(z)>200000||y< -10||y>650||Math.abs(yaw)>100000)throw Error('Invalid player coordinates.');
 const message=typeof raw.message==='string'?raw.message.replace(/[\u0000-\u001f\u007f]/g,'').trim():'';
 if(message.length>120||!['none','wave'].includes(raw.action)||typeof raw.messageId!=='string'||!/^[a-z0-9-]{0,32}$/.test(raw.messageId))throw Error('Invalid interaction.');
 return {id,username,avatar,x,y,z,yaw,action:raw.action,message,messageId:message?raw.messageId:''};
}
async function bodyOf(req){if(req.body&&typeof req.body==='object')return req.body;if(typeof req.body==='string'){if(req.body.length>4096)throw Error('Request too large.');return JSON.parse(req.body||'{}');}let data='';for await(const chunk of req){data+=chunk;if(data.length>4096)throw Error('Request too large.');}return JSON.parse(data||'{}');}
export function createWorldHandler(store){return async function(req,res){
 res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type','application/json; charset=utf-8');
 const send=(code,value)=>{res.statusCode=code;res.end(JSON.stringify(value));};
 if(req.method!=='POST')return send(405,{error:'POST required.'});
 try{
  const body=await bodyOf(req);if(JSON.stringify(body).length>4096)throw Error('Request too large.');const room=typeof body.room==='string'?body.room.trim().toLowerCase():'';
  if(!roomPattern.test(room)||!['join','update','leave'].includes(body.op))return send(400,{error:'Invalid room or operation.'});
  if(body.op==='join'){const {id,token}=makeCredentials(),player=validatePlayer(body.player,id),players=await store.join(room,id,token,player);if(players==='NAME_TAKEN')return send(409,{error:'That username is already in this room. Choose another.'});return players?send(200,{id,token,players}):send(409,{error:'This room already has 10 explorers.'});}
  if(!credentialPattern.id.test(body.id||'')||!credentialPattern.token.test(body.token||''))return send(400,{error:'Invalid session.'});
  if(body.op==='leave'){await store.leave(room,body.id,body.token);return send(200,{ok:true});}
  const player=validatePlayer(body.player,body.id),players=await store.update(room,body.id,body.token,player);return players?send(200,{players}):send(401,{error:'Session expired. Join again.'});
 }catch(error){if(error instanceof SyntaxError||/^Invalid |Request too large/.test(error.message))return send(400,{error:error.message});console.error('World service error',error.message);return send(503,{error:'Shared world unavailable. Check server configuration.'});}
 };}
export function configuredStore({local=false,env=process.env}={}){const url=env.UPSTASH_REDIS_REST_URL,token=env.UPSTASH_REDIS_REST_TOKEN;if(url&&token)return redisStore(url,token);if(url||token)throw Error('Both shared Redis environment variables are required.');if(local)return memoryStore();return null;}
