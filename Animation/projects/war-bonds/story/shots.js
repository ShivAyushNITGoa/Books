/** Beat sheet + word pops. Beats chain across the whole delivery. */
export const BEATS = [
  {t: 0.0,   kind: 'kid',     label: 'a kid, a quarter, 1943',   key: 'Imagine'},
  {t: 4.6,   kind: 'kid',     label: 'the teacher springs it',    key: 'teacher'},
  {t: 8.6,   kind: 'kid',     label: 'WAIT WHAT',                 key: 'WHAT'},
  {t: 11.2,  kind: 'kid',     label: 'candy dream',               key: 'candy'},
  {t: 13.1,  kind: 'money',   label: 'the war bill',              key: 'enormous'},
  {t: 19.4,  kind: 'money',   label: 'ships planes tanks',        key: 'ships'},
  {t: 23.5,  kind: 'bond',    label: 'war bonds',                 key: 'Bonds'},
  {t: 27.4,  kind: 'bond',    label: 'an IOU with interest',      key: 'interest'},
  {t: 31.0,  kind: 'problem', label: 'twenty-five dollars',       key: '$25'},
  {t: 36.4,  kind: 'problem', label: 'three quarters and a wrapper', key: 'quarters'},
  {t: 41.0,  kind: 'stamps',  label: 'war savings stamps',        key: 'Stamps'},
  {t: 47.0,  kind: 'stamps',  label: 'stick them in',             key: 'booklets'},
  {t: 52.5,  kind: 'booklet', label: 'the savings challenge',     key: 'challenge'},
  {t: 57.4,  kind: 'booklet', label: 'not a bicycle',             key: 'bicycle'},
  {t: 60.0,  kind: 'booklet', label: 'an actual war',             key: 'war'},
  {t: 61.4,  kind: 'schools', label: 'schools join in',           key: 'Schools'},
  {t: 66.0,  kind: 'schools', label: 'pool those pennies',        key: 'together'},
  {t: 68.7,  kind: 'schools', label: 'things get crazy',          key: 'CRAZY'},
  {t: 69.7,  kind: 'jeeps',   label: 'ninety thousand jeeps',     key: '90,000'},
  {t: 76.0,  kind: 'jeeps',   label: 'jeep parade',               key: 'purchases'},
  {t: 79.4,  kind: 'jeeps',   label: 'cards vs jeeps',            key: 'baseball'},
  {t: 82.1,  kind: 'truman',  label: 'the bigger number',         key: 'bigger'},
  {t: 86.5,  kind: 'truman',  label: 'report for truman',         key: 'Truman'},
  {t: 90.6,  kind: 'truman',  label: 'seven hundred fifteen million', key: '$715'},
  {t: 95.4,  kind: 'millions',label: 'not the whole war',         key: 'entire'},
  {t: 99.8,  kind: 'millions',label: 'HUGE',                      key: 'HUGE'},
  {t: 101.3, kind: 'showdown',label: 'quarter beats candy',       key: 'cents'},
  {t: 104.5, kind: 'chapter', label: 'remarkable chapter',        key: 'chapter'},
  {t: 110.45,kind: 'outro',   label: 'this is animationjsx',      key: 'AnimationJsx'},
];

/** Big word pops: [t0, t1, text, color] */
export const POPS = [
  [8.7, 10.6,  'WAIT… WHAT?!', '#ffd97a'],
  [11.4, 13.0, 'CANDY?!',      '#ff8a5c'],
  [43.5, 45.2, 'JUST 25¢!',    '#ffd97a'],
  [68.7, 70.6, 'GETS CRAZY',   '#ff5d5d'],
  [71.3, 74.4, '90,000 JEEPS!','#ffd97a'],
  // (no HUGE! pop: the world label 'HUGE!' owns this beat at 99.8–101.3)
  [103.1,104.6,'25¢ > CANDY',  '#ffd97a'],
];
