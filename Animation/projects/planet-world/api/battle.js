// Vercel serverless functions cannot host the in-memory, continuously ticking match.
export default function(_req,res){res.statusCode=503;res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify({error:'Battle mode needs its dedicated match server. It is not available on this static deployment.'}));}
