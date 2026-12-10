/**
 * Deterministic, biome-aware vegetation placement.
 *
 * The original Black Box Journey forest was tied to story camera corridors,
 * named sites and project-specific terrain modules. This extraction keeps
 * the reusable sampling/weighting logic and accepts caller-owned callbacks.
 */
export function hash2(x,z,seed=49071){
 let n=Math.imul(x|0,374761393)^Math.imul(z|0,668265263)^seed;
 n=Math.imul(n^(n>>>13),1274126177);
 return ((n^(n>>>16))>>>0)/4294967296;
}
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));

/**
 * @param {object} options
 * @param {[number,number,number,number]} options.bounds [minX,minZ,maxX,maxZ]
 * @param {number} options.cellSize average candidate spacing in world units
 * @param {number} options.seed deterministic seed
 * @param {(x:number,z:number)=>object} options.sampleBiome returns {height,forest,moisture,slope?,coast?,wetland?}
 * @param {Array<{id:string,weight:number,minHeight?:number,maxHeight?:number}>} options.species
 * @param {(x:number,z:number,biome:object)=>boolean} options.exclude optional caller-defined exclusion
 */
export function planVegetation(options={}){
 const {bounds=[-500,-500,500,500],cellSize=12,seed=49071,sampleBiome,
  species=[{id:'deciduous',weight:1},{id:'conifer',weight:1}],exclude=()=>false,
  density=0.82,minHeight=0,maxHeight=Infinity,slopeLimit=1}=options;
 if(typeof sampleBiome!=='function')throw new TypeError('sampleBiome(x,z) callback is required');
 if(!Array.isArray(species)||!species.length)throw new TypeError('At least one species is required');
 const [minX,minZ,maxX,maxZ]=bounds,placements=[],counts=Object.fromEntries(species.map(s=>[s.id,0]));
 if(!(cellSize>0)||!Number.isFinite(cellSize))throw new RangeError('cellSize must be a positive finite number');
 if(!(maxX>minX&&maxZ>minZ))throw new RangeError('bounds must have positive width and depth');
 const nx=Math.ceil((maxX-minX)/cellSize),nz=Math.ceil((maxZ-minZ)/cellSize);
 const totalWeight=species.reduce((sum,s)=>sum+Math.max(0,s.weight||0),0);
 if(totalWeight<=0)throw new RangeError('Species weights must sum to a positive value');
 for(let iz=0;iz<nz;iz++)for(let ix=0;ix<nx;ix++){
  const x=minX+(ix+hash2(ix,iz,seed)-.5)*cellSize;
  const z=minZ+(iz+hash2(ix,iz,seed+1)-.5)*cellSize;
  if(x<minX||x>maxX||z<minZ||z>maxZ)continue;
  const biome=sampleBiome(x,z)||{};
  const h=Number(biome.height??0),slope=Number(biome.slope??0);
  if(!Number.isFinite(h)||h<minHeight||h>maxHeight||slope>slopeLimit)continue;
  const forest=clamp(Number(biome.forest??1));
  const moisture=clamp(Number(biome.moisture??.5));
  const wetland=clamp(Number(biome.wetland??0));
  const localDensity=clamp(density*(.22+.78*forest)*(.8+moisture*.2)*(1-wetland*.65));
  if(hash2(ix,iz,seed+2)>localDensity||exclude(x,z,biome))continue;
  const eligible=species.filter(item=>h>= (item.minHeight??-Infinity)&&h<= (item.maxHeight??Infinity)&&Math.max(0,item.weight||0)>0);
  const eligibleWeight=eligible.reduce((sum,item)=>sum+item.weight,0);
  if(!eligibleWeight)continue;
  let pick=hash2(ix,iz,seed+3)*eligibleWeight,selected=eligible[eligible.length-1];
  for(const item of eligible){pick-=item.weight;if(pick<=0){selected=item;break;}}
  const scale=.72+hash2(ix,iz,seed+4)*.62;
  placements.push({x,z,height:h,species:selected.id,scale,yaw:hash2(ix,iz,seed+5)*Math.PI*2,biome});
  counts[selected.id]++;
 }
 return {placements,counts,stats:{instances:placements.length,cellSize,seed,bounds}};
}
