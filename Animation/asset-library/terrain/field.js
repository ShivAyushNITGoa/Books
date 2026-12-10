/**
 * Reusable deterministic terrain field.
 *
 * Adapted from Animation/projects/black-box-journey/environment/field.js.
 * Coordinates are metres in XZ; Y is elevation. Unlike the source scene this
 * module has no baked story sites, roads, camera paths or project-only pads.
 */
export function clamp(v, lo=0, hi=1) { return Math.max(lo, Math.min(hi, v)); }
export function mix(a,b,t) { return a+(b-a)*t; }
export function smoothstep(a,b,v) { const t=clamp((v-a)/(b-a)); return t*t*(3-2*t); }
export function hash2(x,z,seed=49071) {
  let n=Math.imul(x|0,374761393)^Math.imul(z|0,668265263)^seed;
  n=Math.imul(n^(n>>>13),1274126177);
  return ((n^(n>>>16))>>>0)/4294967296;
}
export function noise2(x,z,seed=49071) {
  const ix=Math.floor(x), iz=Math.floor(z);
  const fx=smoothstep(0,1,x-ix), fz=smoothstep(0,1,z-iz);
  return mix(mix(hash2(ix,iz,seed),hash2(ix+1,iz,seed),fx),
    mix(hash2(ix,iz+1,seed),hash2(ix+1,iz+1,seed),fx),fz);
}
export function fbm(x,z,{seed=49071,octaves=4}={}) {
  let amp=.55,sum=0,total=0;
  for(let i=0;i<octaves;i++){sum+=noise2(x,z,seed+i*5197)*amp;total+=amp;
    x=x*2.03+11.7;z=z*1.97-4.8;amp*=.5;}
  return sum/total;
}
const gaussian=(x,z,cx,cz,sx,sz,h)=>h*Math.exp(-(((x-cx)/sx)**2)-(((z-cz)/sz)**2));

export function createTerrainField(options={}) {
  const cfg={seed:49071,scale:1,baseHeight:7,relief:19,
    coast:{x:884,waveA:66,waveB:39},river:{z:330,waveA:48,waveB:11},
    ...options};
  const coastX=z=>cfg.coast.x+cfg.coast.waveA*Math.sin(z/345)+cfg.coast.waveB*Math.sin(z/134+.4);
  const riverZ=x=>cfg.river.z+Math.sin(x/170)*cfg.river.waveA+Math.sin(x/71)*cfg.river.waveB;
  const height=(x,z)=>{
    x/=cfg.scale;z/=cfg.scale;
    const d=x-coastX(z),n=fbm(x/260,z/260,{seed:cfg.seed});
    let land=cfg.baseHeight+cfg.relief*n;
    land+=gaussian(x,z,-600,-820,590,490,185)+gaussian(x,z,260,-1130,330,440,120);
    land+=gaussian(x,z,-1450,500,620,820,265)+gaussian(x,z,450,1580,420,590,100);
    land+=(fbm(x/95,z/95,{seed:cfg.seed,octaves:3})-.5)*4;
    const shore=smoothstep(-110,6,d),beach=-d*.085+(n-.5)*.5;
    let h=mix(land,beach,shore);
    const offshore=smoothstep(0,260,d),ocean=-5-38*smoothstep(0,400,d)+(n-.5)*5;
    h=mix(h,ocean,offshore);
    const rd=Math.abs(z-riverZ(x)),river=1-smoothstep(7,70,rd);
    const riverRange=smoothstep(-1400,-1100,x)*(1-smoothstep(760,950,x));
    h=mix(h,1+Math.max(0,580-x)*.0012-1.7,river*riverRange);
    return h;
  };
  const normal=(x,z,epsilon=.7)=>{
    const dx=height(x+epsilon,z)-height(x-epsilon,z);
    const dz=height(x,z+epsilon)-height(x,z-epsilon);
    const l=Math.hypot(dx,2*epsilon,dz);
    return [-dx/l,2*epsilon/l,-dz/l];
  };
  const biome=(x,z)=>{
    const h=height(x,z),d=x/cfg.scale-coastX(z/cfg.scale);
    const moisture=fbm(x/310+16,z/310-18,{seed:cfg.seed});
    const forest=(1-smoothstep(190,520,z))*(1-smoothstep(-20,-150,d))*(.70+moisture*.3);
    const wetland=(1-smoothstep(20,80,Math.abs(z/cfg.scale-riverZ(x/cfg.scale))))*
      smoothstep(140,700,x/cfg.scale)*(1-smoothstep(700,940,x/cfg.scale));
    return {height:h,coast:d,moisture,forest,wetland,
      beach:1-smoothstep(9,75,Math.abs(d)),rock:smoothstep(80,210,h)};
  };
  return Object.freeze({config:Object.freeze(cfg),height,normal,biome,coastX,riverZ,
    coastDistance:(x,z)=>x/cfg.scale-coastX(z/cfg.scale),
    riverDistance:(x,z)=>Math.abs(z/cfg.scale-riverZ(x/cfg.scale))});
}
