// Refuse stale writes: another tab or backup import may have replaced the data.
// This is a best-effort conflict check, not an atomic cross-tab transaction.
export function createStorageGuard(getStorage,key){
 let raw=null,reason=null;
 try{raw=getStorage().getItem(key);}catch{reason='unavailable';}
 return {
  get raw(){return raw;},get reason(){return reason;},
  observe(value){if(value!==raw&&!reason)reason='conflict';},
  write(value){
   if(reason)return {ok:false,reason};
   try{const storage=getStorage();if(storage.getItem(key)!==raw){reason='conflict';return {ok:false,reason};}storage.setItem(key,value);raw=value;return {ok:true};}
   catch{reason='unavailable';return {ok:false,reason};}
  }
 };
}
