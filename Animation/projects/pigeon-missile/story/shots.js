// Narration-driven shot list for the one continuous take.
//
// Every entry is a beat of the voice-over (narration seconds; word times from
// audio/words.json): WHERE in the world it happens, WHAT the frame must show,
// and HOW the camera moves while it shows it.
//
// Camera direction (house grammar: establish → enter → reveal; fast transfer →
// settle) — rev 3:
//  · No parked holds. Every beat carries one motivated move — push-in on the
//    line that matters, a slow arc for parallax, a crane up to reveal, or a
//    truck alongside a row — authored in SUBJECT space with `orbit` keys
//    [t, distance m, bearing°, elevation°]. Bearing 0 = camera due south of
//    the subject looking north, +90 = camera east of it.
//  · Composition: the aim sits a little BELOW the subject (`lift`), so the
//    subject reads in the upper-middle of the portrait frame, clear of the
//    2–3 word captions at the bottom.
//  · Transfers: direction/choreography.js swings the lens onto the NEXT
//    subject as soon as a transfer starts, so the camera always travels
//    toward what it is about to show (never at empty ground or a blank wall).
//    `via` are eye-only waypoints that thread doorways and clear props.
//
// `rel` keys (hook flight) are offsets in the missile's frame [forward, up,
// right]. `settle` overrides the settled (audited) window. `sweep` raises the
// one-way bearing budget for a deliberate orbit. `focus` is the protected
// subject point ('hook' / 'bombers' / 'aim' are dynamic).
import {convoyX} from './paths.js';

const D = 115.08333333333333;
const R = Math.PI / 180;

/** Eye on a sphere around subject F; aim slightly below F (subject sits high in frame). */
export function orbit(F, d, b, e, lift = 0.09) {
  const h = d * Math.cos(e * R);
  return [[F[0] + h * Math.sin(b * R), F[1] + d * Math.sin(e * R), F[2] + h * Math.cos(b * R)], [F[0], F[1] - lift * Math.min(d, 12), F[2]]];
}
/** Subject-space keys → world keys. Each entry: [t, d, b, e, lift?]. */
const K = (F, ...ks) => ks.map(([t, d, b, e, lift]) => [t, ...orbit(F, d, b, e, lift)]);
const cx = t => convoyX(t, 0);

// Subjects (world points; see world/layout.js and each set module).
const P = {
  flag: [23.5, 11.4, 34], loading: [58.3, 2.2, 62.6], loft: [40, 2.15, 81.45], ramp: [63, 3, 62],
  ship: [1250, 8, -24], skinner: [440, 1.85, -35.6], trio: [440, 1.6, -35.2], whatif: [440.15, 2.05, -35.4],
  row: [440, 1.35, -52.9], slides: [428.5, 3.4, -54.2], peck: [439.15, 1.33, -53.15], food: [439.5, 1.08, -53.1],
  payroll: [453.4, 1.35, -43.5], blueprint: [309, 1.05, -44.6], mockup: [301, 1.6, -51],
  screen: [301, 1.71, -51], nearBay: [300.58, 1.58, -51], nearBird: [300.45, 1.58, -51], bays: [300.6, 1.45, -51],
  combiner: [299.55, 1.42, -51], tail: [296.2, 1.6, -51], board: [282.4, 1.6, -51.2], drawing: [282, 1.9, -52.4],
  feathers: [285.1, 0.95, -52.45], general: [74, 2.15, 105.1], hungry: [72.9, 1.05, 94],
  hq: [-97.5, 1.5, -50], desk: [-81.4, 0.95, -47.4], hero: [-150.6, 0.38, 521.8], poster: [-153.2, 1.25, 521],
  pay: [-147.5, 1.15, 521.1], seeds: [-148.6, 0.45, 522],
};

export const SHOTS = [
  // ── Ch1 · "The American military…" — low angle up the flagpole, craning round.
  {id: 'flag', start: 0, end: 1.4, kind: 'flag', label: 'The American military', focus: [22, 8.5, 34], settle: [0.1, 0.95],
    keys: K(P.flag, [0, 19, -34, -26, 0], [1.25, 17, -14, -18, 0])},
  // "…once tried putting pigeons inside missiles." — push in on the technician loading the bird.
  {id: 'loading', start: 1.4, end: 3.9, kind: 'loading', label: 'Pigeons inside missiles', focus: P.loading,
    keys: K(P.loading, [2.0, 8.6, -36, 16], [3.6, 5.0, -12, 9])},
  // "And no, they weren't delivering messages." — over the blast wall to the loft, arcing in.
  {id: 'messenger', start: 3.9, end: 6.5, kind: 'messenger', label: 'Not delivering messages', focus: P.loft, settle: [4.95, 6.1],
    via: [[4.25, [47.5, 6.4, 86.5]]],
    keys: K([40.1, 1.9, 82.0], [4.85, 6.6, 46, 12], [6.2, 5.2, 24, 9])},
  // "They were supposed to steer the weapon…" — elevated wide of the ramp as it fires.
  {id: 'launch', start: 6.5, end: 7.4, kind: 'launch', label: 'Steer the weapon', focus: P.ramp, settle: [6.9, 7.0],
    keys: K(P.ramp, [6.8, 18, -40, 12, 0.04], [7.2, 16.5, -34, 10, 0.04])},
  {id: 'chase', start: 7.4, end: 12.4, kind: 'missile', label: 'Straight into its target', focus: 'hook',
    rel: [[7.5, [-12, 3, 6], [2, 0, 0]], [8.6, [-9, 2.4, 4.5], [3, 0, 0]], [9.5, [-3, 1.6, 2.6], [2.2, 0.3, 0]],
      // "And the strangest part?" — the pigeon at the controls, pecking its screen
      [10.1, [0.5, 1.02, 0.95], [2.0, 0.44, -0.15]], [10.9, [0.8, 0.96, 0.8], [2.05, 0.46, -0.15]],
      // "The birds were actually pretty good at it."
      [11.6, [-5, 2, 3.5], [3, 0, 0]]]},
  {id: 'impact', start: 12.4, end: 13.3, kind: 'ship', label: 'Direct hit', focus: P.ship,
    keys: K(P.ship, [12.9, 120, -38, 7, 0.03], [13.25, 112, -34, 8, 0.03])},
  // ── Ch2 · "It was World War Two." — bombers in from the sea
  {id: 'bombers', start: 13.3, end: 15.2, kind: 'bombers', label: 'World War Two', focus: 'bombers',
    keys: [[14.1, [1108, 32, 205], [1166, 106, 42]], [15.0, [1062, 40, 232], [1050, 100, 42]]]},
  // "Missiles and bombs weren't nearly as accurate as they are today."
  {id: 'bombs', start: 15.2, end: 18.6, kind: 'range', label: 'Not very accurate', focus: [730, 3, 40],
    keys: [[16.3, [850, 46, 192], [752, 8, 52]], [17.3, [792, 31, 180], [730, 4, 46]], [18.4, [750, 17, 184], [722, 3, 56]]]},
  // "So a psychologist named B. F. Skinner came up with an idea…" — fly to the lab, push in on him.
  {id: 'skinner', start: 18.6, end: 21.9, kind: 'skinner', label: 'B. F. Skinner', focus: P.skinner,
    keys: [[19.5, [590, 55, 72], [452, 6, -34]], ...K(P.skinner, [20.5, 7.6, 42, 7], [21.6, 4.6, 24, 4])]},
  // "…that sounded completely ridiculous." — from the side, the three faces stack in depth.
  {id: 'laugh', start: 21.9, end: 25.2, kind: 'laugh', label: 'Completely ridiculous', focus: P.trio,
    keys: K(P.trio, [22.5, 5.4, 54, 9], [25.0, 4.5, 36, 7])},
  // "What if… a pigeon could control a missile?" — slow push on Skinner and the bird on his hand.
  {id: 'whatif', start: 25.2, end: 28.4, kind: 'whatif', label: 'What if…?', focus: P.whatif,
    keys: K(P.whatif, [25.8, 3.0, 24, 6], [28.0, 2.0, 6, 3])},
  // ── Ch3 · "Instead of laughing, he started training them." — through the doorway onto the boxes.
  {id: 'enter-lab', start: 28.4, end: 31.6, kind: 'lab', label: 'He started training them', focus: P.row,
    keys: [[29.1, [440.8, 2.75, -30.0], [440, 1.6, -52.9]], [30.3, [440.4, 2.6, -38.8], [440, 1.4, -52.9]], [31.3, [439.3, 2.4, -44.6], [439.2, 1.45, -52.9]]]},
  // "First, he showed pigeons pictures of targets."
  {id: 'slides', start: 31.6, end: 34.9, kind: 'slides', label: 'Pictures of targets', focus: P.slides,
    keys: K(P.slides, [32.2, 10.0, 50, -6, 0.03], [34.6, 7.2, 36, -3, 0.03])},
  // "Whenever a bird pecked at the correct image, it received a little food."
  {id: 'peck', start: 34.9, end: 37.3, kind: 'training', label: 'Peck the right picture', focus: P.peck,
    via: [[35.05, [436.6, 2.3, -49.4]]],
    keys: K(P.peck, [35.55, 2.1, -32, 14], [37.1, 1.45, -14, 8])},
  {id: 'food', start: 37.3, end: 38.9, kind: 'training', label: 'A little food', focus: P.food,
    keys: K(P.food, [37.75, 1.6, -34, 20], [38.75, 1.28, -20, 15])},
  // "And soon, the pigeons were pecking away like tiny military employees…" — truck down the row.
  {id: 'employees', start: 38.9, end: 43.6, kind: 'row', label: 'Tiny military employees', focus: 'aim',
    via: [[39.05, [438.4, 2.6, -49.4]]],
    // The eye rises as it passes Skinner (so he stays low in the foreground
    // instead of crossing the lens), then turns with the line onto the queue.
    keys: [[39.5, [434.5, 3.3, -48.3], [436.8, 1.25, -53]], [41.7, [439.6, 4.95, -46.9], [440.3, 1.2, -53]],
      [42.55, [442.5, 4.5, -46.5], [449.8, 1.45, -53.6]], [43.35, [445.3, 4.2, -46.0], [452.6, 1.5, -44.2]]]},
  // "…who worked exclusively for snacks."
  {id: 'payroll', start: 43.6, end: 45.8, kind: 'payroll', label: 'Paid in snacks', focus: P.payroll,
    keys: K(P.payroll, [44.15, 3.9, -52, 11], [45.5, 3.4, 0, 6])},
  // ── Ch4 · "But Skinner had a bigger plan." — back out of the lab door, swing west, into the workshop.
  {id: 'bigger-plan', start: 45.8, end: 47.9, kind: 'workshop', label: 'A bigger plan', focus: 'aim', settle: [46.0, 46.12], travel: true,
    keys: [[46.0, [441.0, 2.9, -41.5], [440, 2.4, -52]], [46.45, [440.4, 4.6, -28.5], [440, 3.6, -46]],
      [47.05, [330, 12, 26], [302, 4, -40]], [47.6, [302.5, 4.6, -22], [308.5, 1.4, -44.6]]]},
  // "He designed a missile nose cone with a screen inside."
  {id: 'blueprint', start: 47.9, end: 48.9, kind: 'blueprint', label: 'He designed…', focus: P.blueprint,
    keys: K(P.blueprint, [48.15, 3.9, 14, 28], [48.75, 3.3, 32, 26])},
  {id: 'nosecone', start: 48.9, end: 51.1, kind: 'nosecone', label: 'A nose cone…', focus: P.mockup,
    keys: K(P.mockup, [49.6, 6.2, -26, 26], [50.7, 4.8, -14, 22])},
  // "The image of the target would appear on that screen." — over the bird's shoulder onto the screen face.
  {id: 'screen', start: 51.1, end: 54.2, kind: 'screen', label: 'A screen inside', focus: P.screen,
    keys: K(P.screen, [51.75, 1.55, -62, 32], [54.0, 1.1, -48, 25])},
  // "And a trained pigeon would sit right in front of it…" — high side view: bird and screen together.
  {id: 'sit', start: 54.2, end: 57.2, kind: 'screen', label: 'A trained pigeon', focus: P.nearBay,
    keys: K(P.nearBay, [54.7, 2.15, -22, 47], [57.0, 1.7, -6, 42])},
  // "…pecking wherever the target appeared."
  {id: 'pecking', start: 57.2, end: 59.4, kind: 'screen', label: 'Peck where it appears', focus: [300.66, 1.6, -51],
    keys: K([300.66, 1.6, -51], [57.6, 1.4, -64, 34], [59.2, 1.12, -54, 29])},
  // "Its pecks would send signals to the missile's steering system…" — follow the pulse aft.
  {id: 'signals', start: 59.4, end: 62.9, kind: 'signals', label: 'Pecks become signals', focus: 'aim',
    keys: [...K([300.4, 1.35, -50.8], [59.95, 1.8, 0, 54]), ...K([298.8, 1.3, -50.8], [61.1, 2.5, 70, 58]), ...K([296.2, 1.35, -50.9], [62.5, 3.4, 80, 50])]},
  // "…helping keep it on course." — rise and pull back: the whole mock-up, tail surfaces moving.
  {id: 'course', start: 62.9, end: 64.8, kind: 'mockup', label: 'Keep it on course', focus: [297.6, 1.6, -51],
    keys: K([297.6, 1.6, -51], [63.6, 10.2, 40, 24], [64.6, 11.4, 46, 26])},
  // ── Ch5 · "And because apparently one pigeon wasn't enough…" — close on one bird.
  {id: 'alone', start: 64.8, end: 67.9, kind: 'pigeon', label: 'One wasn’t enough', focus: P.nearBird,
    keys: K(P.nearBird, [65.6, 1.35, -28, 46], [67.7, 1.05, -16, 43])},
  // "The design included three." — crane up to reveal all three.
  {id: 'three', start: 67.9, end: 69.7, kind: 'bays', label: 'Three pigeons', focus: P.bays,
    keys: K(P.bays, [68.3, 1.7, -14, 52], [69.5, 2.4, -8, 62])},
  // "Each bird had its own compartment…" — top-down over the partitions.
  {id: 'compartments', start: 69.7, end: 71.7, kind: 'bays', label: 'Its own compartment', focus: P.bays,
    keys: K(P.bays, [70.1, 2.45, -6, 67], [71.5, 2.15, 6, 71])},
  // "…and their pecks could be combined to improve reliability." — down onto the combiner.
  {id: 'combined', start: 71.7, end: 74.95, kind: 'combiner', label: 'Combined for reliability', focus: P.combiner,
    keys: K(P.combiner, [72.2, 1.45, -10, 56], [74.5, 1.0, 10, 47])},
  // ── Ch6 · "Imagine being a missile engineer…" — over the officers' shoulders onto the chalkboard.
  {id: 'engineer', start: 74.95, end: 77.5, kind: 'engineer', label: 'Imagine the engineer', focus: P.board,
    via: [[75.2, [299.0, 4.2, -48.5]]],
    keys: K(P.board, [75.9, 7.4, 70, 11], [77.3, 5.8, 62, 8])},
  // "…and having to explain that your guidance system…" — push square onto the drawing.
  {id: 'explain', start: 77.5, end: 79.3, kind: 'engineer', label: 'Explaining the guidance', focus: P.drawing,
    keys: K(P.drawing, [77.95, 4.3, 76, 6], [79.15, 3.7, 86, 4])},
  // "…has feathers."
  {id: 'feathers', start: 79.3, end: 80.6, kind: 'feathers', label: 'It has feathers', focus: P.feathers,
    keys: K(P.feathers, [79.7, 1.85, 40, 22], [80.4, 1.45, 26, 18])},
  // ── Ch7 · "The project was called Project Pigeon." — pull back out of the door; the banner comes down into frame.
  {id: 'banner', start: 80.6, end: 82.6, kind: 'banner', label: 'Project Pigeon', focus: [300, 12.1, -37], settle: [82.0, 82.45], travel: true,
    keys: [[81.1, [292.5, 3.4, -42.5], [297, 2.0, -52]], [81.65, [298.6, 5.0, -30], [299, 7.0, -50]],
      [82.1, [300, 7.6, -11], [300, 10.2, -37]], [82.5, [300, 8.4, 6], [300, 10.9, -37]]]},
  // "It received military support…" — run alongside the supply convoy heading for the stand.
  {id: 'support', start: 82.6, end: 84.6, kind: 'convoy', label: 'Military support', focus: 'convoy', settle: [83.25, 83.6],
    keys: [[83.2, [cx(83.2) + 12, 4.8, 18.5], [cx(83.2) + 5, 2.0, 2.6]], [83.6, [cx(83.6) + 10.5, 5.1, 19], [cx(83.6) + 4, 2.1, 2.6]], [83.95, [cx(83.95) + 9, 5.4, 19.5], [cx(83.95) + 1, 2.2, 2.6]]]},
  // "…and Skinner demonstrated that trained birds could track targets." — from the stand, over the audience.
  {id: 'demo', start: 84.6, end: 86.3, kind: 'stand', label: 'Skinner demonstrates', focus: [72.6, 2.2, 92],
    via: [[84.95, [96, 9, 121]]],
    keys: [[85.4, [75.6, 4.5, 106.6], [73.2, 2.0, 92.4]], [86.2, [74.9, 4.25, 105.5], [72.6, 2.3, 91.8]]]},
  {id: 'track', start: 86.3, end: 88.7, kind: 'tracking', label: 'Birds track targets', focus: [70, 3.1, 90.4],
    keys: [[86.9, [74.3, 4.0, 104.0], [70.2, 3.0, 90.5]], [88.6, [80.4, 3.6, 99.4], [69.6, 3.0, 90.3]]]},
  // "But there was one problem. The military wasn't quite ready to trust its weapons…"
  {id: 'general', start: 88.7, end: 91.7, kind: 'general', label: 'One problem', focus: P.general,
    keys: K(P.general, [89.95, 8.6, 128, 8], [91.55, 7.0, 140, 6])},
  // "…to three hungry pigeons."
  {id: 'hungry', start: 91.7, end: 94.5, kind: 'hungry', label: 'Three hungry pigeons', focus: P.hungry, settle: [93.1, 93.95],
    keys: K(P.hungry, [92.95, 3.5, 40, 16], [94.2, 2.6, 28, 12])},
  // ── Ch8 · "And as electronic guidance systems improved…" — fly at HQ, its radar tower turning behind, then inside.
  {id: 'radar', start: 94.5, end: 95.9, kind: 'radar', label: 'Electronic guidance', focus: [-128, 13, -74],
    via: [[94.5, [76.0, 8.5, 99.0]]],
    keys: [[95.3, [-42, 22, -4], [-112, 8, -62]]]},
  {id: 'electronics', start: 95.9, end: 97.4, kind: 'electronics', label: 'Electronics improved', focus: P.hq,
    // Dollhouse view through the open south front: the electronics room…
    via: [[95.72, [-96.5, 5.6, -31]]],
    keys: [[96.35, [-97.2, 3.4, -35.0], [-97.0, 1.6, -49.5]], [97.15, [-95.2, 3.0, -34.0], [-96.0, 1.5, -49.2]]]},
  // "…the project was eventually cancelled…"
  {id: 'cancel', start: 97.4, end: 98.6, kind: 'cancel', label: 'Cancelled', focus: P.desk,
    // …then a truck east along the front (the partition only wipes past as a
    // thin edge) and in onto the director's desk as the stamp comes down.
    keys: [[97.85, [-84.8, 3.0, -34.4], [-81.6, 1.0, -47.2]], ...K(P.desk, [98.45, 3.4, -14, 21])]},
  // "…in 1944." — tilt up from the stamped folder to the wall calendar.
  {id: '1944', start: 98.6, end: 99.5, kind: 'calendar', label: '1944', focus: [-81.3, 2.2, -50.4],
    keys: [[98.95, [-82.0, 2.45, -43.4], [-81.3, 2.15, -50]], [99.35, [-81.95, 2.47, -43.5], [-81.3, 2.2, -50]]]},
  // ── Ch9 · Out of HQ, a climbing left turn over the airfield, and the modern city rises ahead.
  {id: 'to-city', start: 99.5, end: 102.8, kind: 'city', label: 'Today', focus: 'aim', travel: true,
    keys: [[99.9, [-80, 8, -22], [-97, 4, -58]], [100.45, [-66, 34, 18], [-240, 0, -82]], [101.0, [-75, 62, 110], [-325, 0, 154]],
      [101.55, [-105, 70, 240], [-297, 0, 471]], [102.05, [-140, 45, 410], [-150, 0.5, 522]], [102.5, [-144.8, 6.2, 509.5], [-150.6, 0.4, 521.8]]]},
  // "So the next time you see a pigeon in a parking lot…" — orbit the bird.
  {id: 'see-pigeon', start: 102.8, end: 104.9, kind: 'lot', label: 'A pigeon in a parking lot', focus: P.hero, sweep: 140,
    keys: K(P.hero, [102.95, 3.4, 150, 24], [103.7, 3.0, 92, 18], [104.5, 3.2, 38, 15])},
  // "Remember."
  {id: 'remember', start: 104.9, end: 105.9, kind: 'pigeon', label: 'Remember', focus: P.hero,
    keys: K(P.hero, [105.35, 1.55, 24, 18], [105.8, 1.4, 19, 16])},
  // "One of its ancestors might have been preparing for a career in missile guidance." — arc across the
  // museum poster until the living pigeon stands in the foreground of its own history.
  {id: 'ancestor', start: 105.9, end: 109.9, kind: 'poster', label: 'Its ancestors', focus: P.poster, sweep: 100,
    keys: [...K(P.poster, [106.6, 3.6, -24, 4, 0.04], [108.2, 2.6, 8, 3, 0.04]), ...K([-151.9, 0.8, 521.4], [109.6, 3.6, 62, 10])]},
  // "And honestly… It probably still expects to be paid in seeds."
  {id: 'pay', start: 109.9, end: 112.3, kind: 'pay', label: 'Still expects…', focus: P.pay,
    keys: K(P.pay, [110.6, 3.0, -16, 10], [112.0, 2.4, 10, 8])},
  {id: 'seeds', start: 112.3, end: D, kind: 'seeds', label: 'Paid in seeds', focus: P.seeds,
    keys: K(P.seeds, [112.85, 3.4, 20, 18], [D, 8.6, 30, 30])},
];
