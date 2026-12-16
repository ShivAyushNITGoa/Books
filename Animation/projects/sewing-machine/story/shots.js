// THE DIRECTOR'S SCRIPT: one entry per narration beat (narration clock; delivery plays it 1.1× faster).
// keys: [t, eye[x,y,z], aim[x,y,z], 'via'?]. Between the last key of one shot and the first key of the next the
// camera makes a fast eased transfer (establish → enter → reveal; fast transfer → settle).
// REAL SCALE (metres): needle at (-0.12, 0.795, 0); the sewer sits at +z; the fabric feeds toward -z; the rotary
// hook sits 12 mm behind the needle, 8–17 mm under the plate; a stitch is 3 mm, the hook 23 mm across.
// FOV 46° (vertical) → frame width ≈ 0.48 × distance: hook shots ≈ 6 cm away, the interlock ≈ 2 cm.
import {TIMES as B} from './beats.js';

const W = (id, label, kind, keys) => ({id, label, kind, focus: 'aim', keys});
const NA = [-.12, .797, -.002];
export const SHOTS = [
  // ───────── 1 · HOOK: the mystery stitch
  W('needle', 'Extreme close-up: needle, foot, fabric racing', 'hero', [[0, [-.07, .846, .062], [-.12, .8, -.004]], [6.6, [-.078, .838, .056], [-.12, .799, -.004]]]),
  W('stroke', 'Slow motion: down… and back up', 'detail', [[7.25, [-.091, .808, .036], [-.12, .801, 0]], [9.55, [-.093, .806, .033], [-.12, .8, 0]]]),
  W('xray', 'FREEZE · one stitch · the fabric turns see-through', 'hero', [[10.75, [-.108, .806, -.004], [-.12, .7968, -.0195]], [13.2, [-.11, .805, -.0065], [-.12, .7968, -.0205]]]),
  W('plate', 'What is under that tiny metal plate?', 'detail', [[13.95, [-.083, .834, .062], [-.12, .797, 0]], [16.5, [-.086, .831, .058], [-.12, .797, 0]]]),
  // ───────── 2 · OPEN IT UP: casing flies off, exploded view, upper ↔ lower link lights up
  W('open', 'Casing off · exploded view', 'wide', [[17.45, [.12, 1.12, 1.02], [.03, .95, 0]], [19.0, [.34, 1.14, .92], [.03, .95, 0]], [20.0, [.42, 1.15, .86], [.03, .96, 0]]]),
  // ───────── 3 · THE THREAD PATH (camera travels with the red thread)
  W('spool', 'The spool (and its face)', 'detail', [[20.95, [.17, 1.145, .175], [.078, 1.095, 0]], [23.55, [.155, 1.14, .16], [.07, 1.093, 0]]]),
  W('guides', 'Through the guides', 'detail', [[24.25, [.0, 1.08, .175], [-.05, 1.052, .045]], [25.3, [-.01, 1.075, .17], [-.055, 1.05, .05]]]),
  W('discs', 'Tension discs squeeze the thread', 'detail', [[25.85, [-.048, 1.003, .118], [-.074, .99, .057]], [26.85, [-.05, 1.0, .113], [-.074, .99, .057]]]),
  W('takeup', 'The take-up lever', 'detail', [[27.4, [-.066, 1.04, .145], [-.104, 1.016, .06]], [28.45, [-.069, 1.036, .14], [-.104, 1.012, .06]]]),
  W('eye', 'Down to the needle eye', 'detail', [[29.2, [-.094, .832, .048], [-.12, .812, 0]], [29.9, [-.095, .83, .046], [-.12, .811, 0]]]),
  W('bobbin', 'Under the plate: the bobbin (blue)', 'detail', [[30.75, [-.08, .7911, .0577], [-.12, .783, -.011]], [34.0, [-.0912, .7911, .0615], [-.12, .783, -.011]]]),
  // ───────── 4 · POWER: pedal → motor → belt → main shaft (maestro) → crank → link → needle bar
  W('pedal', 'Foot on the pedal', 'wide', [[34.55, [-.085, .815, .078], [-.11, .79, .01], 'via'], [34.98, [.16, .88, .56], [.0, .7, .2], 'via'], [35.36, [.58, .78, 1.32], [.13, .52, .34]], [35.75, [.57, .79, 1.29], [.13, .53, .33]]]),
  W('motor', 'Motor + belt + handwheel', 'detail', [[36.3, [.38, 1.02, .32], [.17, .95, -.04]], [36.85, [.37, 1.02, .31], [.17, .95, -.04]]]),
  W('shaft', 'The main shaft conducts', 'detail', [[37.35, [.12, 1.1, .23], [.04, 1.025, 0]], [38.0, [.11, 1.1, .225], [.03, 1.024, 0]]]),
  W('linkage', 'Crank → link → needle bar', 'detail', [[38.55, [-.03, 1.0, .2], [-.115, .955, 0]], [40.6, [-.045, .985, .17], [-.117, .94, 0]], [41.9, [-.055, .97, .15], [-.118, .925, 0]]]),
  // ───────── 5 · ONE STITCH, SLOWLY (hero stitch #89)
  W('pierce', 'The needle carries the thread through', 'hero', [[42.95, [-.098, .804, .022], [-.12, .7975, 0]], [45.25, [-.099, .802, .021], [-.12, .7965, 0]]]),
  W('loop', 'Rising, it leaves a loop (scarf side)', 'hero', [[46.1, [-.093, .787, -.0015], [-.12, .7852, -.0018]], [49.8, [-.094, .787, -.0035], [-.12, .7855, -.002]]]),
  // ───────── 6 · THE CLEVER PART: the rotary hook catches the loop (centrepiece)
  W('clever', 'Here comes the hook', 'hero', [[50.94, [-.0797, .7918, .0472], [-.121, .783, -.009]], [51.68, [-.081, .7918, .0449], [-.121, .783, -.0095]]]),
  W('catch', 'HERO · the hook catches the loop', 'hero', [[52.13, [-.086, .7918, .0351], [-.121, .784, -.0105]], [53.92, [-.1098, .7918, .0452], [-.121, .784, -.011]], [55.51, [-.1573, .7918, .0328], [-.121, .7837, -.011]]]),
  W('around', 'Around the bobbin case', 'hero', [[56.25, [-.1738, .7918, -.002], [-.12, .7837, -.012]], [57.28, [-.1713, .7918, -.0307], [-.12, .7837, -.012]]]),
  W('yank', 'The take-up lever pulls it tight', 'detail', [[58.53, [-.2, .855, .1], [-.118, .84, -.008], 'via'], [59.82, [-.03, .975, .37], [-.112, .945, 0]], [61.21, [-.035, .97, .355], [-.112, .942, 0]]]),
  W('lock', 'Cross-section: the threads lock inside', 'hero', [[62.66, [-.103, .7986, .0075], [-.12, .7966, -.0004]], [65.99, [-.105, .7985, .005], [-.12, .7966, -.0006]]]),
  // ───────── 7 · FEED: walking the fabric
  W('straight', 'A straight line?', 'detail', [[67.5, [-.1, .862, .072], [-.12, .797, -.016]], [69.21, [-.102, .858, .068], [-.12, .797, -.017]]]),
  W('dogs', 'Look underneath: feed dogs (with legs)', 'hero', [[70.43, [-.074, .7975, .016], [-.12, .7945, 0]], [74.66, [-.083, .7972, .011], [-.12, .7945, 0]], [79.51, [-.076, .7975, .014], [-.12, .7945, 0]]]),
  W('foot', 'The presser foot holds it down', 'detail', [[80.34, [-.085, .826, .05], [-.12, .8, 0]], [82.09, [-.087, .824, .048], [-.12, .8, 0]]]),
  W('cycle', 'Needle · loop · tighten · feed (x-ray)', 'wide', [[82.67, [.0, .95, .33], [-.11, .905, -.005]], [87.46, [-.02, .94, .31], [-.112, .9, -.005]]]),
  // ───────── 8 · PAYOFF
  W('seam', 'Along the growing seam', 'detail', [[88.32, [-.104, .813, .03], [-.12, .797, -.01]], [90.27, [-.106, .813, -.025], [-.12, .797, -.062]], [92.22, [-.107, .814, -.085], [-.12, .797, -.125]]]),
  W('rattle', 'Rattling away', 'wide', [[92.92, [.42, 1.1, .95], [.03, .93, 0]], [95.22, [.38, 1.09, .9], [.03, .93, 0]]]),
  W('dance', 'X-ray: the dance above and below', 'wide', [[95.72, [.16, 1.15, .3], [.07, 1.08, 0]], [97.12, [-.04, .96, .22], [-.12, .88, 0]], [98.52, [-.082, .82, .072], [-.12, .787, -.008]]]),
  W('brand', 'This is AnimationJsx!', 'logo', [[99.87, [.02, 1.235, .56], [0, 1.24, .1]], [104.47, [.02, 1.235, .52], [0, 1.24, .1]]]),
];
