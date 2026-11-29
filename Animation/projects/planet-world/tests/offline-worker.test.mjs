import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import vm from 'node:vm';

test('worker caches the release and reports missing assets; cached pages survive offline and HTTP errors',async()=>{
 const script=await readFile(new URL('../service-worker.js',import.meta.url),'utf8'),listeners={},stores=new Map();let networkCalls=0,failInstall=false;
 const caches={async open(name){if(!stores.has(name)){const entries=new Map();stores.set(name,{entries,async addAll(urls){if(failInstall)throw Error('install failed');for(const u of urls)entries.set(u,{status:200,url:u});},async match(url){return entries.get(url);}});}return stores.get(name);},async has(name){return stores.has(name)},async keys(){return [...stores.keys()]},async delete(name){return stores.delete(name)}};
 const self={location:{href:'https://example.test/project/service-worker.js'},clients:{async claim(){}},addEventListener(name,fn){listeners[name]=fn;}};
 vm.runInNewContext(script,{self,caches,URL,Response:{error:()=>({status:0})},fetch:async()=>{networkCalls++;return {status:503};}});
 const event=()=>({waitUntil(p){this.pending=p;}});let e=event();listeners.install(e);await e.pending;assert.equal(stores.get('planet-world-shell-v45').entries.size,90+22);
 let result;e=event();e.data='planet-world-cache-version';e.ports=[{postMessage(v){result=v;}}];listeners.message(e);await e.pending;assert.equal(result,'planet-world-shell-v45');
 let response;e={request:{method:'GET',url:'https://example.test/project/coast.html'},respondWith(p){response=p;}};listeners.fetch(e);assert.equal((await response).status,200);assert.equal(networkCalls,0);
 stores.get('planet-world-shell-v45').entries.delete('https://example.test/project/coast.html');e=event();e.data='planet-world-cache-version';e.ports=[{postMessage(v){result=v;}}];listeners.message(e);await e.pending;assert.equal(result,null);
 e={request:{method:'GET',url:'https://example.test/project/coast.html'},respondWith(p){response=p;}};listeners.fetch(e);assert.equal((await response).status,503);assert.equal(networkCalls,1);
 stores.clear();failInstall=true;e=event();listeners.install(e);await assert.rejects(e.pending,/install failed/);e=event();e.data='planet-world-cache-version';e.ports=[{postMessage(v){result=v;}}];listeners.message(e);await e.pending;assert.equal(result,null);
});
