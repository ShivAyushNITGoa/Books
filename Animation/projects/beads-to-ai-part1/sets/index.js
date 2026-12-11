/** Builds every world once. Each set returns {group,update,bg,fog,env,exposure}. */
const NAMES=['workshop','tech','market','sea','seabed'];
export async function buildSets(ctx){
  const out={};
  for(const n of NAMES){
    try{out[n]=await (await import(`./${n}.js`)).build(ctx);}
    catch(e){console.error('set failed:',n,e);throw e;}
  }
  return out;
}
