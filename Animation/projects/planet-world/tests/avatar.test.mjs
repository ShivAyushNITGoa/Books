import test from 'node:test';import assert from 'node:assert/strict';
import {createExplorer} from '../connected/avatar.js';import {DEFAULT_AVATAR} from '../connected/avatar-config.js';
test('every hair and hat style builds an articulated explorer and releases owned materials',()=>{
 const original=globalThis.document;globalThis.document={createElement(){return {getContext(){return {fillRect(){},fillText(){}};}};}};
 try{for(const hairStyle of ['short','wavy','long','bald'])for(const hat of ['none','cap','beanie']){
  const avatar=createExplorer({...DEFAULT_AVATAR,hairStyle,hat},{label:true});assert.equal(avatar.style.hairStyle,hairStyle);assert.ok(avatar.root.children.length>=5);avatar.animate(1,5,'wave');avatar.setLabelDistance(4);avatar.setLabelDistance(.1);let count=0;avatar.root.traverse(o=>{if(o.isMesh)count++;});assert.ok(count>=20);avatar.dispose();assert.equal(avatar.root.parent,null);
 }}finally{if(original===undefined)delete globalThis.document;else globalThis.document=original;}
});
