#!/usr/bin/env node
// Pure camera audit (no browser): node projects/vending-machine/tools/audit.mjs
import {auditCamera} from '../direction/camera.js';
import {SPEED} from '../speed.js';
const r = auditCamera(9 / 16, SPEED);   // the delivered (sped-up) frames
console.log(JSON.stringify({...r, issues: r.issues.slice(0, 20), framing: r.framing.slice(0, 40), issueCount: r.issues.length, framingCount: r.framing.length}, null, 1));
process.exitCode = r.pass ? 0 : 1;
