// Ten original, individually named houses. Stable IDs support the map and search.
// Roof silhouettes, palettes, facade details and interior accents vary per design.
export const ERANGEL_HOME_DESIGNS=Object.freeze([
 {id:'blue-gable',name:'Blue Gable Cottage',wall:'white',roof:'blue',accent:'blue',roofShape:'gable',detail:'shutters',interior:'blue'},
 {id:'timber-frame',name:'Timber Frame House',wall:'wall',roof:'roof',accent:'timber',roofShape:'hip',detail:'frame',interior:'wood'},
 {id:'brick-chimney',name:'Brick Chimney House',wall:'red',roof:'dark',accent:'stone',roofShape:'gable',detail:'chimney',interior:'red'},
 {id:'sun-porch',name:'Sun Porch Cottage',wall:'sand',roof:'roof',accent:'gold',roofShape:'hip',detail:'porch',interior:'gold'},
 {id:'garden-farmhouse',name:'Garden Farmhouse',wall:'white',roof:'green',accent:'green',roofShape:'gable',detail:'planters',interior:'green'},
 {id:'glasshouse',name:'Glasshouse Cottage',wall:'green',roof:'metal',accent:'glass',roofShape:'shed',detail:'glass',interior:'green'},
 {id:'harbour-house',name:'Harbour Blue House',wall:'blue',roof:'dark',accent:'white',roofShape:'gable',detail:'stripes',interior:'blue'},
 {id:'artisan-home',name:'Artisan Rose House',wall:'pink',roof:'red',accent:'gold',roofShape:'hip',detail:'awning',interior:'pink'},
 {id:'stone-tower',name:'Stone Tower House',wall:'stone',roof:'dark',accent:'white',roofShape:'gable',detail:'tower',interior:'stone'},
 {id:'moss-roof',name:'Moss Roof Cottage',wall:'timber',roof:'green',accent:'gold',roofShape:'shed',detail:'moss',interior:'green'}
].map(Object.freeze));
export const ERANGEL_HOME_PLOTS=Object.freeze([
 {hamlet:0,dx:-30,dz:-68},{hamlet:0,dx:0,dz:-68},{hamlet:0,dx:30,dz:-68},
 {dx:-100,dz:-100},{dx:90,dz:-100},
 {hamlet:1,dx:-30,dz:-68},{hamlet:1,dx:0,dz:-68},{hamlet:1,dx:30,dz:-68},
 {dx:-450,dz:-130},{dx:460,dz:110}
].map(Object.freeze));
