// Mixed-radix design grammar: every current site has a distinct combination of
// landmark, courtyard, palette, planting and silhouette; IDs stay stable.
const LANDMARKS=['beacon tower','stone arch','sheltered outlook','stepped monument','sculpture spire'];
const COURTS=['circular court','terraced court','crossing court','arcade court','garden court'];
const PLANTINGS=['flower planters','orchard trees','low shrubs','stone urns','lantern posts'];
export function locationDesign(id){
 const number=Number(String(id).split(':')[1]);
 if(!Number.isInteger(number)||number<1||number>3125)throw Error('Invalid location design ID');
 let n=((number-1)*823)%3125;const digits=[];for(let i=0;i<5;i++){digits.push(n%5);n=Math.floor(n/5);}
 const [a,b,c,d,e]=digits;
 // Reversible upper-triangular mixing makes nearby sites and repeating types
 // differ in their landmark and court, not merely in a subtle height.
 const [landmark,court,palette,planting,silhouette]=[(a+b+c+d+e)%5,(b+c+2*d+e)%5,(c+d+e)%5,(d+e)%5,e];
 return Object.freeze({landmark,court,palette,planting,silhouette,signature:[landmark,court,palette,planting,silhouette].join('-'),description:`${LANDMARKS[landmark]}, ${COURTS[court]} and ${PLANTINGS[planting]}`});
}
