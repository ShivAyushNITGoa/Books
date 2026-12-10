import test from 'node:test';
import assert from 'node:assert/strict';
import {T} from './textile-geometry.js';
import {spool,creel,skeins,basket,stool,crate,chair,bookStack,curtains,chandelier,gown,tailcoat,gearGeo} from './textile-workshop.js';

test('textile workshop builders create caller-owned groups and geometry',()=>{
 const root=new T.Group();
 for(const build of [()=>spool(root,[0,0,0],0x9c2433),()=>creel(root,[2,0,0]),()=>skeins(root,[4,0,0]),()=>basket(root,[6,0,0]),()=>stool(root,[8,0,0]),()=>crate(root,[10,0,0]),()=>chair(root,[12,0,0]),()=>bookStack(root,[14,0,0]),()=>curtains(root,[16,0,0]),()=>chandelier(root,new T.Group(),[18,0,0])]) assert.ok(build());
 const gear=gearGeo(1,16);assert.ok(gear.isBufferGeometry);gear.dispose();
 const body=new T.Group();gown(body);tailcoat(body);assert.ok(body.children.length>0);assert.ok(root.children.length>=10);
});
