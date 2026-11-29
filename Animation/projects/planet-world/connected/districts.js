// Fifty named destinations in five regions. Each region reuses ten detailed
// design families with locally varied materials and arrangements.
const regions=[
 {name:'Cedar Reach',prefix:'Cedar',x:-33000,z:-26000},
 {name:'Amber Plains',prefix:'Amber',x:35000,z:-30000},
 {name:'Fern Highlands',prefix:'Fern',x:-45000,z:38000},
 {name:'Silver Meadows',prefix:'Silver',x:52000,z:34000},
 {name:'Sunward Coast',prefix:'Sunward',x:67000,z:-41000}
];
const designs=[
 ['Hamlet','hamlet','A cluster of cottages, a community well, gardens and fences.'],
 ['Market Hall','arcade','Sheltered market tables, produce crates, canopies and a gathering court.'],
 ['Rail Heritage Park','depot','A static rail exhibit, a platform and railway furnishings.'],
 ['Solar Field','solarfield','Rows of solar panels, a service hut, fencing and equipment.'],
 ['Open Air Theatre','theatre','A small stage with tiered seating, columns and lamps.'],
 ['Field Laboratory','fieldlab','A fieldwork cabin, sample tables, instruments and a survey mast.'],
 ['Sculpture Garden','sculpture','A garden of stone sculptures, paved paths, trees and benches.'],
 ['Community Farm','communityfarm','A farmstead with crop beds, storage and a turning wind pump.'],
 ['Clock Plaza','clockplaza','A clock tower, an open court, benches and lamps.'],
 ['Plant Conservatory','nursery','A glass nursery with planting tables, flowers and supplies.']
];
export function districtDefinitions(){return regions.flatMap((region,variant)=>designs.map(([label,type,description],i)=>[`${region.prefix} ${label}`,type,region.x+(i%5-2)*3500,region.z+(Math.floor(i/5)*2-1)*2600,`${region.name}: ${description}`,variant]));}
