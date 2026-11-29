// Forty named regions, each with 25 walkable, composed exterior sites. The
// locations use shared thematic building blocks, with unique site-specific
// architectural compositions rather than individually sculpted assets. Anchors are deterministic and terrain placement
// is performed by locations.js without modifying the underlying heightfield.
const northSouth=['North','High','Middle','South','Outer'];
const regionNames=['Ashwood','Bracken','Cloudfall','Dunewood','Elderbrook','Foxglove','Glenmere','Hawthorn'];
const designs=[
 ['Farm','farm','a barn, windmill and cultivated beds'],
 ['Botanical Garden','garden','planted beds and a garden fountain'],
 ['Ancient Ruins','ruins','broken arches and stone columns'],
 ['Woodland Camp','camp','tents and a campfire circle'],
 ['Sky Observatory','observatory','a domed station and telescope'],
 ['Wind Energy Field','windfarm','wind turbines and service equipment'],
 ['Orchard','orchard','fruit trees, a shelter and produce'],
 ['Stone Quarry','quarry','cut blocks and a timber hoist'],
 ['Research Station','research','a field cabin and sampling equipment'],
 ['Lantern Garden','monastery','a pavilion, gate and planted borders'],
 ['Market Square','market','stalls, produce and a fountain'],
 ['Vineyards','vineyard','trellised vines and a pressing shed'],
 ['Railway Yard','railway','a static train and platform'],
 ['Amphitheatre','amphitheatre','tiered seating around a small stage'],
 ['Potters Courtyard','pottery','kilns, pottery and drying shelves'],
 ['Glasshouse','glasshouse','a glasshouse and planted beds'],
 ['Weather Station','weather','field instruments and a weather mast'],
 ['Stone Plaza','plaza','a fountain, colonnades and paving'],
 ['Hamlet','hamlet','cottages, gardens and a community well'],
 ['Market Hall','arcade','sheltered tables and market produce'],
 ['Rail Heritage Park','depot','a rail exhibit and platform'],
 ['Solar Field','solarfield','solar panels and a service hut'],
 ['Open Air Theatre','theatre','a stage, seating and columns'],
 ['Sculpture Garden','sculpture','sculptures and garden seating'],
 ['Plant Conservatory','nursery','a glass nursery and planting tables']
];
export function expansionDefinitions(){
 const out=[];
 for(let row=0;row<5;row++)for(let col=0;col<8;col++){
  const region=`${northSouth[row]} ${regionNames[col]}`,cx=-157500+col*45000,cz=-144000+row*72000;
  for(let i=0;i<designs.length;i++){
   const [label,type,description]=designs[i];
   const x=cx+(i%5-2)*3800,z=cz+(Math.floor(i/5)-2)*3800;
   out.push([`${region} ${label}`,type,x,z,`${region}: ${description}.`,(row*8+col+i)%5,region]);
  }
 }
 return out;
}
