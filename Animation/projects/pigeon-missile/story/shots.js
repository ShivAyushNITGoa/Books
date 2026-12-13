// Narration-driven shot list for the one continuous take.
//
// Every entry is a beat of the voice-over (narration seconds; word times from
// audio/words.json) and says WHERE in the world it happens, WHAT the frame must
// show, and the camera keys [t, eye, aim]. Keys between shots are the transfer
// paths. Staging rule: almost every set in the world faces south (lab door,
// workshop door, HQ cutaway, loft, stand audience faces north toward Skinner),
// so the camera mostly looks NORTH and travels between sets by crabbing —
// fast transfer, then settle — instead of whip-panning.
//
// `rel` keys (hook flight) are offsets in the missile's frame
// [forward, up, right]; direction/choreography.js resolves them.
// `fov` (degrees, default 46) narrows the lens for the stand chapter so the
// general, Skinner and the screen can be framed from one side of the stand.
// `settle` overrides the settled (audited) window when a shot opens with a
// transfer key. `focus` is the protected subject point ('hook'/'bombers'/'aim' are dynamic).
const D = 115.08333333333333;
export const SHOTS = [
  // ── Ch1 · "The American military once tried putting pigeons inside missiles."
  {id: 'flag', start: 0, end: 1.4, kind: 'flag', label: 'The American military', focus: [22, 8.5, 34], settle: [0.1, 0.95],
    keys: [[0, [12.5, 8.6, 49.5], [22, 8.8, 34]], [1.2, [18, 7.6, 55], [25.5, 8, 37]]]},
  {id: 'loading', start: 1.4, end: 3.9, kind: 'loading', label: 'Pigeons inside missiles', focus: [58.3, 2.2, 62.6],
    keys: [[2.0, [56.6, 3.1, 69.8], [58.2, 2.2, 62.6]], [3.55, [57.0, 3.0, 69.4], [58.3, 2.2, 62.4]]]},
  // "And no, they weren't delivering messages."
  {id: 'messenger', start: 3.9, end: 6.5, kind: 'messenger', label: 'Not delivering messages', focus: [40, 2.15, 81.45], settle: [4.85, 6.1],
    keys: [[4.15, [47, 4.5, 78], [48.5, 2.4, 70]], [4.75, [37.4, 2.65, 84.2], [40, 2.1, 81.45]], [6.2, [37.6, 2.6, 84.0], [40, 2.1, 81.45]]]},
  // "They were supposed to steer the weapon straight into its target."
  {id: 'launch', start: 6.5, end: 7.4, kind: 'launch', label: 'Steer the weapon', focus: [63, 3, 62], settle: [6.75, 6.9],
    keys: [[6.8, [48, 4.6, 72.5], [60, 3.1, 62.5]], [7.2, [51.5, 5.4, 72.5], [72, 4.4, 62]]]},
  {id: 'chase', start: 7.4, end: 12.4, kind: 'missile', label: 'Straight into its target', focus: 'hook',
    rel: [[7.5, [-12, 3, 6], [2, 0, 0]], [8.6, [-9, 2.4, 4.5], [3, 0, 0]], [9.5, [-3, 1.6, 2.6], [2.2, 0.3, 0]],
      // "And the strangest part?" — the pigeon at the controls, pecking its screen
      [10.1, [0.45, 0.95, 1.4], [1.9, 0.4, 0]], [10.9, [0.8, 0.9, 1.3], [1.95, 0.42, 0]],
      // "The birds were actually pretty good at it."
      [11.6, [-5, 2, 3.5], [3, 0, 0]]]},
  {id: 'impact', start: 12.4, end: 13.3, kind: 'ship', label: 'Direct hit', focus: [1250, 8, -24],
    keys: [[12.9, [1150, 25, 120], [1250, 8, -24]], [13.25, [1146, 27, 132], [1252, 22, -20]]]},
  // ── Ch2 · "It was World War Two." — bombers in from the sea
  {id: 'bombers', start: 13.3, end: 15.2, kind: 'bombers', label: 'World War Two', focus: 'bombers',
    keys: [[14.1, [1108, 32, 205], [1166, 106, 42]], [15.0, [1062, 40, 232], [1050, 100, 42]]]},
  // "Missiles and bombs weren't nearly as accurate as they are today."
  {id: 'bombs', start: 15.2, end: 18.6, kind: 'range', label: 'Not very accurate', focus: [730, 3, 40],
    keys: [[16.3, [850, 46, 192], [752, 8, 52]], [17.3, [792, 31, 180], [730, 4, 46]], [18.4, [750, 17, 184], [722, 3, 56]]]},
  // "So a psychologist named B. F. Skinner came up with an idea…"
  {id: 'skinner', start: 18.6, end: 21.9, kind: 'skinner', label: 'B. F. Skinner', focus: [440, 1.85, -35.6],
    keys: [[19.5, [590, 55, 72], [452, 6, -34]], [20.5, [443.2, 2.3, -30.6], [440, 1.85, -35.6]], [21.55, [442.9, 2.25, -30.9], [440, 1.85, -35.6]]]},
  // "…that sounded completely ridiculous."
  {id: 'laugh', start: 21.9, end: 25.2, kind: 'laugh', label: 'Completely ridiculous', focus: [440, 1.6, -35],
    keys: [[22.6, [440.75, 2.25, -28.3], [440, 1.6, -35]], [25.0, [440.55, 2.2, -29.1], [440, 1.6, -35]]]},
  // "What if… a pigeon could control a missile?"
  {id: 'whatif', start: 25.2, end: 28.4, kind: 'whatif', label: 'What if…?', focus: [440.15, 2.05, -35.4],
    keys: [[25.85, [440.95, 2.3, -32.6], [440.15, 2.05, -35.4]], [28.0, [440.9, 2.3, -32.8], [440.15, 2.05, -35.4]]]},
  // ── Ch3 · "Instead of laughing, he started training them." — into the lab
  {id: 'enter-lab', start: 28.4, end: 31.6, kind: 'lab', label: 'He started training them', focus: 'aim',
    keys: [[29.15, [441.5, 2.8, -30.2], [440, 2.2, -40]], [29.9, [440.3, 2.7, -36.4], [439.4, 1.9, -48]], [31.3, [438.4, 2.5, -42.4], [434, 2.6, -52]]]},
  // "First, he showed pigeons pictures of targets."
  {id: 'slides', start: 31.6, end: 34.9, kind: 'slides', label: 'Pictures of targets', focus: [428.5, 3.4, -54.2],
    keys: [[32.2, [434.5, 2.4, -46.3], [428.6, 3.3, -54]], [34.6, [434.0, 2.45, -46.8], [428.4, 3.35, -54]]]},
  // "Whenever a bird pecked at the correct image, it received a little food."
  {id: 'peck', start: 34.9, end: 37.3, kind: 'training', label: 'Peck the right picture', focus: [439.15, 1.33, -53.15],
    keys: [[35.55, [438.6, 1.6, -51.6], [439.15, 1.33, -53.15]], [37.1, [438.65, 1.57, -51.75], [439.15, 1.32, -53.15]]]},
  {id: 'food', start: 37.3, end: 38.9, kind: 'training', label: 'A little food', focus: [439.5, 1.08, -53.1],
    keys: [[37.75, [438.95, 1.45, -51.9], [439.5, 1.08, -53.1]], [38.75, [438.95, 1.47, -51.85], [439.45, 1.1, -53.1]]]},
  // "And soon, the pigeons were pecking away like tiny military employees…"
  {id: 'employees', start: 38.9, end: 43.6, kind: 'row', label: 'Tiny military employees', focus: 'aim',
    keys: [[39.5, [435.2, 2.2, -47.8], [436.0, 1.3, -53]], [43.3, [438.9, 2.25, -47.7], [439.4, 1.3, -53]]]},
  // "…who worked exclusively for snacks."
  {id: 'payroll', start: 43.6, end: 45.8, kind: 'payroll', label: 'Paid in snacks', focus: [453.4, 1.35, -43.5],
    keys: [[44.15, [452.0, 1.8, -40.4], [453.3, 1.35, -43.5]], [45.5, [452.3, 1.75, -40.7], [453.4, 1.35, -43.5]]]},
  // ── Ch4 · "But Skinner had a bigger plan." — out of the lab, west to the workshop
  {id: 'bigger-plan', start: 45.8, end: 47.9, kind: 'workshop', label: 'A bigger plan', focus: 'aim',
    keys: [[46.15, [440.2, 3, -36.3], [440, 2.3, -46]], [46.8, [415, 9, -12], [405, 4.5, -40]], [47.45, [330, 8, -14], [318, 3.5, -42]]]},
  // "He designed a missile nose cone with a screen inside."
  {id: 'blueprint', start: 47.9, end: 48.9, kind: 'blueprint', label: 'He designed…', focus: [309, 1.05, -44.6],
    keys: [[48.15, [309.9, 2.55, -41.2], [309.1, 1.1, -44.6]], [48.75, [309.5, 2.5, -41.5], [308.8, 1.1, -44.6]]]},
  {id: 'nosecone', start: 48.9, end: 51.1, kind: 'nosecone', label: 'A nose cone…', focus: [301.2, 1.6, -51],
    keys: [[49.6, [303.4, 2.9, -47.2], [301.2, 1.6, -51]], [50.7, [302.5, 2.7, -47.6], [301, 1.6, -51]]]},
  // "The image of the target would appear on that screen."
  {id: 'screen', start: 51.1, end: 54.2, kind: 'screen', label: 'A screen inside', focus: [301, 1.7, -51],
    keys: [[51.75, [300.1, 2.2, -50.15], [301.0, 1.68, -51.0]], [54.0, [300.15, 2.17, -50.2], [301.0, 1.68, -51.0]]]},
  // "And a trained pigeon would sit right in front of it, pecking wherever the target appeared."
  {id: 'sit', start: 54.2, end: 57.2, kind: 'screen', label: 'A trained pigeon', focus: [300.75, 1.55, -51],
    keys: [[54.7, [299.65, 2.35, -49.9], [300.8, 1.55, -51]], [57.0, [299.75, 2.3, -50.0], [300.8, 1.57, -51]]]},
  {id: 'pecking', start: 57.2, end: 59.4, kind: 'screen', label: 'Peck where it appears', focus: [301, 1.68, -51],
    keys: [[57.6, [300.0, 2.05, -50.25], [300.85, 1.65, -51.0]], [59.2, [300.05, 2.03, -50.3], [300.85, 1.65, -51.0]]]},
  // "Its pecks would send signals to the missile's steering system, helping keep it on course."
  {id: 'signals', start: 59.4, end: 62.9, kind: 'signals', label: 'Pecks become signals', focus: 'aim',
    keys: [[59.9, [300.3, 2.3, -49.9], [300.4, 1.45, -51]], [60.7, [299.1, 3.0, -49.4], [299.4, 1.55, -51]], [61.5, [297.0, 3.1, -49.0], [296.6, 1.6, -51]], [62.5, [295.2, 3.1, -48.6], [295.0, 1.7, -51]]]},
  {id: 'course', start: 62.9, end: 64.8, kind: 'mockup', label: 'Keep it on course', focus: [297.6, 1.6, -51],
    keys: [[63.6, [304.6, 4.9, -42.2], [297.6, 1.5, -51.2]], [64.6, [304.9, 4.8, -42.5], [297.8, 1.5, -51.2]]]},
  // ── Ch5 · "And because apparently one pigeon wasn't enough… The design included three."
  {id: 'alone', start: 64.8, end: 67.9, kind: 'bays', label: 'One wasn’t enough', focus: [300.7, 1.5, -51],
    keys: [[65.6, [300.55, 2.6, -49.0], [300.75, 1.5, -51]], [67.7, [300.45, 2.55, -49.15], [300.75, 1.5, -51]]]},
  {id: 'three', start: 67.9, end: 69.7, kind: 'bays', label: 'Three pigeons', focus: [300.7, 1.5, -51],
    keys: [[68.3, [300.4, 2.5, -49.3], [300.75, 1.5, -51]], [69.5, [300.35, 2.55, -49.35], [300.75, 1.5, -51]]]},
  // "Each bird had its own compartment, and their pecks could be combined to improve reliability."
  {id: 'compartments', start: 69.7, end: 71.7, kind: 'bays', label: 'Its own compartment', focus: [300.6, 1.45, -51],
    keys: [[70.1, [300.25, 2.95, -49.65], [300.6, 1.45, -51]], [71.5, [300.2, 2.9, -49.7], [300.6, 1.45, -51]]]},
  {id: 'combined', start: 71.7, end: 74.95, kind: 'combiner', label: 'Combined for reliability', focus: [299.6, 1.45, -51],
    keys: [[72.2, [299.95, 2.3, -49.4], [299.65, 1.4, -51]], [73.3, [299.65, 1.98, -49.7], [299.5, 1.45, -51]], [74.6, [299.62, 1.95, -49.75], [299.55, 1.45, -51]]]},
  // ── Ch6 · "Imagine being a missile engineer and having to explain that your guidance system has feathers."
  {id: 'engineer', start: 74.95, end: 77.5, kind: 'engineer', label: 'Imagine the engineer', focus: [282.4, 1.6, -51.2],
    keys: [[75.8, [284.6, 2.4, -44.6], [282.5, 1.6, -51.3]], [77.3, [284.3, 2.35, -45.0], [282.4, 1.6, -51.3]]]},
  {id: 'explain', start: 77.5, end: 79.3, kind: 'engineer', label: 'Explaining the guidance', focus: [282, 1.9, -52.4],
    keys: [[77.95, [285.4, 2.3, -46.6], [282.1, 1.85, -52.4]], [79.15, [285.6, 2.25, -46.9], [282.3, 1.8, -52.4]]]},
  {id: 'feathers', start: 79.3, end: 80.6, kind: 'feathers', label: 'It has feathers', focus: [285.2, 1.0, -52.7],
    keys: [[79.7, [287.3, 1.95, -50.0], [285.2, 1.0, -52.7]], [80.4, [287.5, 2.0, -49.8], [285.2, 1.0, -52.7]]]},
  // ── Ch7 · "The project was called Project Pigeon." — pull out through the door to the banner
  {id: 'banner', start: 80.6, end: 82.6, kind: 'banner', label: 'Project Pigeon', focus: [300, 12.1, -37],
    keys: [[81.3, [298, 6, -24], [300, 10.5, -37]], [82.0, [300, 8.5, -6], [300, 11.2, -37]], [82.5, [300, 9.4, 13], [300, 10.6, -37]]]},
  // "It received military support…" — the supply convoy rolls past the workshop
  {id: 'support', start: 82.6, end: 84.6, kind: 'convoy', label: 'Military support', focus: [291, 2.5, 2.6],
    keys: [[83.6, [296, 9, 24], [291, 4.2, -26]]]},
  // "…and Skinner demonstrated that trained birds could track targets."
  {id: 'demo', start: 84.6, end: 86.3, kind: 'stand', label: 'Skinner demonstrates', focus: [74.2, 1.9, 92.4], fov: 30,
    keys: [[85.4, [81.6, 2.8, 98.4], [74.9, 1.9, 92.6]], [86.2, [81.4, 2.9, 98.6], [74.2, 2.2, 92.2]]]},
  {id: 'track', start: 86.3, end: 88.7, kind: 'tracking', label: 'Birds track targets', focus: [70, 3.1, 90.4], fov: 30,
    keys: [[86.9, [82.3, 3.6, 99.4], [70.5, 3.1, 90.6]], [88.6, [82, 3.6, 99.6], [70, 3.1, 90.4]]]},
  // "But there was one problem. The military wasn't quite ready to trust its weapons…"
  {id: 'general', start: 88.7, end: 91.7, kind: 'general', label: 'One problem', focus: [74, 2.15, 105.1], fov: 30,
    keys: [[89.95, [81, 3, 100.2], [74, 2.15, 105.1]], [91.55, [80.7, 2.9, 100.4], [74, 2.1, 105.1]]]},
  // "…to three hungry pigeons."
  {id: 'hungry', start: 91.7, end: 94.5, kind: 'hungry', label: 'Three hungry pigeons', focus: [72.9, 1.05, 94], fov: 30,
    keys: [[92.95, [75.6, 1.95, 96.9], [72.9, 1.05, 94]], [94.2, [75.4, 1.9, 96.7], [72.9, 1.08, 94]]]},
  // ── Ch8 · "And as electronic guidance systems improved…" — radar and HQ
  {id: 'radar', start: 94.5, end: 95.9, kind: 'radar', label: 'Electronic guidance', focus: [-128, 13, -74],
    keys: [[95.1, [-15, 38, 16], [-118, 12, -68]]]},
  {id: 'electronics', start: 95.9, end: 97.4, kind: 'electronics', label: 'Electronics improved', focus: [-97.5, 1.5, -50],
    keys: [[96.3, [-97.8, 2.9, -40.5], [-97.6, 1.6, -50]], [97.2, [-97.0, 2.2, -44.6], [-97.5, 1.45, -50]]]},
  // "…the project was eventually cancelled in 1944."
  {id: 'cancel', start: 97.4, end: 98.6, kind: 'cancel', label: 'Cancelled', focus: [-81.4, 0.95, -47.4],
    keys: [[97.9, [-82.6, 2.2, -43.6], [-81.4, 1.0, -47.4]], [98.4, [-82.4, 2.25, -43.6], [-81.4, 1.1, -47.6]]]},
  // "…in 1944." — tilt up from the stamped folder to the wall calendar behind the desk
  {id: '1944', start: 98.6, end: 99.5, kind: 'calendar', label: '1944', focus: [-81.3, 2.2, -50.4],
    keys: [[98.95, [-82.0, 2.45, -43.4], [-81.3, 2.15, -50]], [99.35, [-81.95, 2.47, -43.5], [-81.3, 2.2, -50]]]},
  // ── Ch9 · Eighty years later: fly back over the base (still facing it) as the
  // modern city rises behind the highway, and settle in its parking lot.
  {id: 'to-city', start: 99.5, end: 102.8, kind: 'city', label: 'Today', focus: 'aim',
    keys: [[100.0, [-84, 10, -15], [-84, 5, -48]], [100.6, [-95, 58, 100], [-92, 6, -40]], [101.2, [-110, 80, 250], [-104, 4, 70]],
      [101.8, [-128, 60, 420], [-132, 4, 360]], [102.35, [-143, 22, 552], [-150, 0.6, 522]]]},
  {id: 'see-pigeon', start: 102.8, end: 104.9, kind: 'lot', label: 'A pigeon in a parking lot', focus: [-150.7, 0.35, 521.8],
    keys: [[102.95, [-148.9, 1.1, 524.9], [-150.7, 0.35, 521.8]], [103.6, [-148.2, 1.7, 527.2], [-150.6, 0.45, 521.7]], [104.45, [-146.2, 3.4, 533], [-150, 0.9, 521.2]]]},
  // "Remember."
  {id: 'remember', start: 104.9, end: 105.9, kind: 'pigeon', label: 'Remember', focus: [-150.6, 0.4, 521.8],
    keys: [[105.35, [-150.05, 0.76, 523.3], [-150.6, 0.4, 521.8]], [105.8, [-150.1, 0.77, 523.25], [-150.6, 0.4, 521.8]]]},
  // "One of its ancestors might have been preparing for a career in missile guidance."
  {id: 'ancestor', start: 105.9, end: 109.9, kind: 'poster', label: 'Its ancestors', focus: [-153.2, 1.25, 521],
    keys: [[106.6, [-151.4, 1.0, 524.3], [-152.4, 0.95, 521.2]], [107.6, [-152.6, 1.3, 523.6], [-153.2, 1.25, 521]], [109.6, [-152.8, 1.3, 523.4], [-153.2, 1.25, 521]]]},
  // "And honestly… It probably still expects to be paid in seeds."
  {id: 'pay', start: 109.9, end: 112.3, kind: 'pay', label: 'Still expects…', focus: [-147.5, 1.15, 521.1],
    keys: [[110.6, [-146.6, 1.55, 523.6], [-147.5, 1.15, 521.1]], [112.0, [-146.7, 1.5, 523.7], [-147.5, 1.15, 521.1]]]},
  {id: 'seeds', start: 112.3, end: D, kind: 'seeds', label: 'Paid in seeds', focus: [-148.6, 0.45, 522],
    keys: [[112.85, [-146.8, 1.4, 525.2], [-148.6, 0.45, 522]], [D, [-146, 2.6, 528.5], [-148.6, 0.6, 522]]]},
];
