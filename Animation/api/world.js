import {createWorldHandler,configuredStore} from '../projects/planet-world/server/world-api.mjs';
// Production deliberately fails closed without shared Redis: separate Vercel
// functions cannot safely use process memory as a shared online world.
let store=null;try{store=configuredStore();}catch{/* Fail closed if credentials are incomplete or invalid. */}
export default store?createWorldHandler(store):(req,res)=>{res.statusCode=503;res.setHeader('Content-Type','application/json');res.end(JSON.stringify({error:'Online world is not configured. Add shared Redis environment variables.'}));};
