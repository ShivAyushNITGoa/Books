import test from 'node:test';
import assert from 'node:assert/strict';
import {ISLANDS} from '../archipelago/world.js';
import {JOURNAL_KEY,validateJournal,recordVisit,discoverableIsland} from '../archipelago/journal.js';
import {readBackup,restoreBackup} from '../backup.js';

class Store{constructor(){this.data=new Map();}getItem(k){return this.data.has(k)?this.data.get(k):null;}setItem(k,v){this.data.set(k,v);}removeItem(k){this.data.delete(k);}}
test('island journal validates known unique IDs and records each visit once',()=>{
 let journal={version:1,visited:[]};for(const island of ISLANDS)journal=recordVisit(journal,island.id);assert.equal(journal.visited.length,5);assert.deepEqual(recordVisit(journal,ISLANDS[0].id),journal);assert.throws(()=>recordVisit(journal,'unknown'),/Unknown/);for(const bad of [null,{version:2,visited:[]},{version:1,visited:['erangel','erangel']},{version:1,visited:['unknown']},{version:1,visited:'erangel'}])assert.throws(()=>validateJournal(bad));
});
test('journal is included in backups; importing an older backup preserves local discoveries',()=>{
 const storage=new Store(),backup=readBackup(storage);assert.deepEqual(backup.islandJournal,{version:1,visited:[]});backup.islandJournal=recordVisit(backup.islandJournal,'erangel');restoreBackup(storage,backup);assert.deepEqual(readBackup(storage).islandJournal,backup.islandJournal);const legacy={...backup};delete legacy.islandJournal;restoreBackup(storage,legacy);assert.deepEqual(readBackup(storage).islandJournal,backup.islandJournal);const before=storage.getItem(JOURNAL_KEY),invalid={...backup,islandJournal:{version:1,visited:['missing']}};assert.throws(()=>restoreBackup(storage,invalid),/islandJournal/);assert.equal(storage.getItem(JOURNAL_KEY),before);
});
test('damaged local journal is reported rather than replaced by an empty export',()=>{const storage=new Store();storage.setItem(JOURNAL_KEY,'invalid');assert.throws(()=>readBackup(storage),/Cannot export islandJournal/);});

test('only an on-foot island visit counts',()=>{
 const i=ISLANDS[0],ground={flying:false,aboard:false,swimming:false};
 assert.equal(discoverableIsland(i,ground),i);assert.equal(discoverableIsland(null,ground),null);
 for(const mode of ['flying','aboard','swimming'])assert.equal(discoverableIsland(i,{...ground,[mode]:true}),null);
});
test('visits to retired islands are retained in backups but cannot be newly recorded',()=>{const historical={version:1,visited:['erangel','nusa','rondo']};assert.deepEqual(validateJournal(historical),historical);assert.throws(()=>recordVisit(historical,'nusa'),/Unknown/);const storage=new Store(),backup=readBackup(storage);backup.islandJournal=historical;restoreBackup(storage,backup);assert.deepEqual(readBackup(storage).islandJournal,historical);});
