// Execute the exact serve() function in isolation, with HTTP and filesystem doubles.
// No server is exposed and no actual file outside the verified source is read.
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
const source=fs.readFileSync(path.join(here,'../../external/3d-video-studio/engine/film.mjs'),'utf8');
const functionText=source.slice(source.indexOf('function serve(root)'),source.indexOf('\nasync function open('));
let handler;const reads=[];
const ctx=vm.createContext({path,ENGINE:'/test/engine',TYPES:{},http:{createServer(fn){handler=fn;return {listen(port,host,done){done();}}}},fs:{readFile(f,cb){reads.push(f);cb(new Error('simulated missing file'));}}});
const serve=vm.runInContext('('+functionText+')',ctx);await serve('/test/project');
const response={writeHead(){},end(){}};
handler({url:'/%2e%2e/private-note.txt'},response);
handler({url:'/_engine/%2e%2e/private-note.txt'},response);
assert.deepEqual(reads,['/test/private-note.txt','/test/private-note.txt']);
let malformed;try{handler({url:'/%E0%A4%A'},response);}catch(e){malformed=e.name;}
assert.equal(malformed,'URIError');
const result={mode:'isolated production serve() with doubles',requestedPaths:['/%2e%2e/private-note.txt','/_engine/%2e%2e/private-note.txt'],resolvedReadPaths:reads,escapedRoots:true,malformedUriThrown:malformed,networkOrPrivateFilesAccessed:false};
fs.writeFileSync(path.join(here,'film-probes.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
