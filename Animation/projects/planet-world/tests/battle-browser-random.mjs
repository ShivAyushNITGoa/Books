// Only the browser smoke child process uses this preload. Deterministic crypto
// choices keep the real HTTP scenario's landing/loot navigation reproducible;
// route/wind variation is tested separately at the engine interface.
import crypto from 'node:crypto';
import {syncBuiltinESMExports} from 'node:module';
crypto.randomInt=(min,max)=>max===undefined?0:min;
syncBuiltinESMExports();
