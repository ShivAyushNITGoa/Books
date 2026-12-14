/**
 * V2 narration-framing audit — direction accuracy as a testable contract.
 *
 * For each anchor, the object the NARRATION NAMES at that exact caption time
 * must be inside the frame (through the real setCamera path: authored keys +
 * gaussian orientation + focus dolly + bias). Margin 0.85 leaves room for
 * leader lines and captions.
 *
 * Run: node tools/framing-audit.mjs   (exit 1 on any miss)
 */
import * as T from '../../../engine/vendor/three.module.js';
import {stateAt} from '../direction/choreography.js';
import {setCamera} from '../direction/camera.js';
import {POINTS} from '../world/layout.js';

const W = 1080, H = 1920;

// nozzle group sits at (7.2, 5.7, 6); handle-local parts offset by that
const NH = [7.2, 5.7, 6.0];
const TRIGGER = [NH[0] + 13.35, NH[1] - 0.7, NH[2]];      // 20.55, 5.0, 6
const HANDLE = [NH[0] + 12.45, NH[1] + 0.1, NH[2]];       // grip body centre
const PASSAGE_MID = [11.0, 6.0, 6.2];                     // sensing tube span
const FUEL_SURF = [7.6, 4.6, 6.1];                        // rising surface

const ANCHORS = [
  // chapter 1 — the question
  [1.20, 'a petrol pump', POINTS.pump],
  [2.60, 'your tank is full', POINTS.filler],
  [3.60, 'your car', POINTS.car],
  [5.40, 'the nozzle', POINTS.filler],
  // chapter 2 — the nozzle
  [11.50, 'a tiny hole', POINTS.hole],
  [14.30, 'a petrol nozzle', POINTS.neck],
  [17.00, 'the big opening where fuel comes out', POINTS.outlet],
  [19.60, 'much smaller sensing passage', POINTS.hole],
  [19.60, '…beside the big opening', POINTS.outlet],
  [24.70, 'that satisfying CLICK', POINTS.hole],
  // chapter 3 — the flow
  [31.60, 'the Venturi effect', POINTS.venturi],
  [35.80, 'a low-pressure region', POINTS.venturi],
  [38.50, 'draw air through that tiny sensing passage', PASSAGE_MID],
  [43.00, 'shutoff mechanism stays engaged', PASSAGE_MID],
  // chapter 4 — the click
  [47.50, 'fuel rises to cover that tiny opening', POINTS.hole],
  [47.50, '…the fuel surface itself', FUEL_SURF],
  [49.60, 'the airflow gets blocked', POINTS.hole],
  [52.00, 'pressure changes at the covered hole', POINTS.hole],
  [56.30, 'a small diaphragm mechanism', POINTS.diaphragm],
  [57.50, 'inside the handle', HANDLE],
  [60.50, 'releases the trigger', TRIGGER],
  [63.00, 'The internal valve snaps shut', POINTS.valve],
  [64.50, 'And CLICK!', POINTS.valve],
  // chapter 5 — the answer
  [67.00, 'No communication with your car', POINTS.nozzleSide],
  [69.50, 'sensor inside the nozzle', POINTS.nozzleSide],
  [73.00, 'a tiny hole, airflow, pressure', POINTS.hole],
  [76.00, 'brilliantly clever engineering', POINTS.outlet],
  [79.00, 'your petrol pump clicks off', POINTS.pump],
  [82.00, 'how much fuel is in your tank', POINTS.filler],
  [85.50, 'fuel reaches a tiny sensing opening', POINTS.filler],
];

const camera = new T.PerspectiveCamera(50, W / H, 0.1, 400);
const results = [];
let fails = 0;

for (const [t, words, point] of ANCHORS) {
  const state = stateAt(t);
  setCamera(camera, state);           // includes orientation smoothing + dolly
  camera.updateMatrixWorld(true);
  const v = new T.Vector3(...point).project(camera);
  const inFrame = v.z > -1 && v.z < 1 && Math.abs(v.x) < 0.85 && Math.abs(v.y) < 0.85;
  const behind = v.z >= 1;
  if (!inFrame) fails++;
  results.push({
    t, words, point: point.map(n => +n.toFixed(2)),
    ndc: [+v.x.toFixed(3), +v.y.toFixed(3)],
    status: inFrame ? 'OK' : behind ? 'BEHIND' : 'MISS',
    kind: state.focusKind,
  });
}

for (const r of results) {
  const flag = r.status === 'OK' ? ' ok ' : '>>>';
  console.log(`${flag} t${r.t.toFixed(1).padStart(5)} [${r.status.padEnd(6)}] ndc(${r.ndc[0].toFixed(2)},${r.ndc[1].toFixed(2)})  "${r.words}"`);
}
console.log(fails === 0
  ? `\nFRAMING AUDIT PASS — ${results.length}/${results.length} narration anchors framed`
  : `\nFRAMING AUDIT FAIL — ${fails}/${results.length} misses`);
process.exit(fails === 0 ? 0 : 1);
