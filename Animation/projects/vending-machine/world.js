// World assembly: break room + the machine + the cast, and the per-frame UI state (callouts, speech
// bubbles, stamps, HUD cards) with screen-projected anchors for the 2D overlay (ui/overlay.js).
import {T, mat, mesh} from './world/kit.js';
import {buildRoom} from './world/room.js';
import {buildMachine, win, pop, heroEvents} from './world/machine.js';
import {person, handWorld, PEOPLE} from './world/people.js';
import * as TX from './world/textures.js';
import {TIMES as B, SPIN, until} from './story/beats.js';
import {at} from './story/words.js';
import {CALLOUTS, BUBBLES} from './story/callouts.js';
import {clamp, smooth, ramp} from './direction/math.js';

const PI = Math.PI;
const CUSTOMER = {x: .3, z: .62};          // stands at the pay column, leaving the glass clear for the camera
export const CUSTOMER_HIDDEN = [B.journey + 1.1, B.together - 1.2];
function customerScript(t) {
  const hidden = t > CUSTOMER_HIDDEN[0] && t < CUSTOMER_HIDDEN[1] - .1;
  if (hidden) return {hidden: true};
  // walks back in from the right for the grab
  if (t >= CUSTOMER_HIDDEN[1] - .1 && t < B.together + .2) {
    const u = smooth((t - (CUSTOMER_HIDDEN[1] - .1)) / (B.together + .2 - CUSTOMER_HIDDEN[1] + .1));
    return {dx: 1.7 * (1 - u), walk: u < .97, yaw: u < .9 ? -PI / 2 : PI, pose: 'hold'};
  }
  if (t > B.together + .2) {
    if (t < B.deliver + .2) { const k = win(t, B.together + .4, B.deliver + .1, .3, .25); return {yaw: PI, pose: 'reach', arms: [null, -.62, null, -.05], crouch: 1.05 * k, lean: .14 * k, look: 0, nod: .45 * k}; }   // squats down to the flap
    const turn = smooth((t - (B.deliver + .3)) / .9);                   // turns to the camera with the prize
    return {yaw: PI + (PI - .3) * turn, pose: 'holdup', mouth: true, laugh: win(t, B.deliver + .5, B.brand, .3, .3) * .6};
  }
  if (t > B.coins - .7 && t < B.coins + .5) return {yaw: PI, pose: 'reach', look: -.15};
  if (t > B.button - .5 && t < B.button + .4) return {yaw: PI, pose: 'point', look: -.2};
  if (t > B.drops - .6 && t < B.which - .4) return {yaw: PI, pose: 'pat', lean: .12, nod: .25, mouth: t > B.drops};
  if (t > B.which - .4 && t < B.open) return {yaw: PI, pose: 'holdup', look: .35 * Math.sin(t * 2.2), nod: -.1};
  if (t >= B.open && t < CUSTOMER_HIDDEN[0]) {   // steps aside (left) so the exploded-view orbit sees the machine, then cheers
    const u = smooth((t - B.open) / .7);
    return {dx: -.85 * u, dz: .25 * u, walk: u < .97, yaw: u < .9 ? -PI / 2 : PI, pose: u < .9 ? 'hold' : 'up', mouth: true, laugh: .4 * u};
  }
  return {yaw: PI, pose: 'hold'};
}
function coworkerScript(t) {
  const surprise = win(t, B.drops + .2, B.which, .2, .4);
  return {yaw: PI * .82, pose: 'hold', look: -.6 * surprise, mouth: surprise > .5};
}

export function buildWorld(scene) {
  buildRoom(scene);
  const machine = buildMachine(scene);
  const people = new T.Group(); scene.add(people);
  const customer = person(people, 'customer', 'snacker', CUSTOMER.x, CUSTOMER.z, PI, customerScript, {walks: true});
  person(people, 'coworker', 'coworker', 2.25, -2.35, PI * .82, coworkerScript);
  for (const p of PEOPLE) p.standRig.root.traverse(o => { if (o.isMesh) o.castShadow = true; });
  // logo medallion (AnimationJsx badge, circular part only) for the sign-off
  const logo = new T.Group(); scene.add(logo); logo.position.set(0, 1.93, .45);
  const disc = new T.Mesh(new T.CylinderGeometry(.3, .3, .03, 72), new T.MeshStandardMaterial({color: 0xffb21e, roughness: .3, metalness: .85}));
  disc.rotation.x = PI / 2; logo.add(disc);
  for (const side of [1, -1]) { const face = new T.Mesh(new T.CircleGeometry(.292, 72), new T.MeshStandardMaterial({map: TX.channelLogo(), roughness: .45, metalness: .05})); face.position.z = .0155 * side; face.rotation.y = side < 0 ? PI : 0; logo.add(face); }
  const halo = new T.Mesh(new T.RingGeometry(.31, .42, 72), new T.MeshBasicMaterial({color: 0xffc44a, transparent: true, opacity: 0, depthWrite: false, toneMapped: false}));
  halo.position.z = -.02; logo.add(halo); logo.scale.setScalar(.001);
  // the snack in the customer's hand at the end
  const held = new T.Mesh(new T.BoxGeometry(.122, .175, .044), new T.MeshStandardMaterial({map: TX.wrapper('chips'), roughness: .4, metalness: .2})); scene.add(held); held.visible = false;
  const cam = new T.Vector3();
  const scr = (p, camera) => { const v = new T.Vector3(...p); const inFront = v.clone().applyMatrix4(camera.matrixWorldInverse).z < 0; v.project(camera); return {x: (v.x + 1) * 360, y: (1 - v.y) * 640, inFront}; };
  const stats = {};
  return {
    machine, customer, stats,
    update(state, camera) {
      const t = state.t;
      machine.update(t);
      for (const p of PEOPLE) p.update(t, camera);
      // held snack after the grab
      held.visible = t > B.deliver - .05 && t < B.end;
      if (held.visible) { const h = handWorld(customer, 1, .02); held.position.copy(h); held.rotation.set(-.2, PI + .3, .1); }
      // logo medallion: spins in on "This is AnimationJsx!"
      const lk = pop(t, B.brand - .45, .6);
      logo.scale.setScalar(Math.max(.001, lk)); logo.rotation.y = -2 * PI * (1 - smooth(clamp((t - (B.brand - .45)) / 1.1))) + Math.sin(t * 1.4) * .08 * lk;
      logo.position.y = 1.93 + Math.sin(t * 2) * .01;
      halo.material.opacity = .5 * lk * (.7 + .3 * Math.sin(t * 5));
      // ── UI state ──
      const ui = {callouts: [], bubbles: [], fx: {}, hud: []};
      if (camera) {
        for (const [text, a, b, at, side] of CALLOUTS) { const k = win(t, a, b, .18, .2); if (k > 0) ui.callouts.push({text, k, side, at: scr(at, camera)}); }
        for (const [text, a, b, at, shout] of BUBBLES) { const k = win(t, a, b, .12, .18); if (k > 0) ui.bubbles.push({text, k, shout, at: scr(typeof at === 'function' ? at(t) : at, camera)}); }
      }
      const fx = ui.fx;
      fx.freeze = win(t, 4.9, 6.0, .08, .15);
      fx.flash = Math.max(0, 1 - Math.abs(t - B.drop) / .08) * .0;
      const stamps = [
        ['REJECTED!', B.reject + .05, B.bills - .05, '#e8412f', 330, -.1],
        ['ACCEPTED ✓', B.scanned + .9, until('validator', 24) + .25, '#2a9a4a', 300, .06],
        ['APPROVED ✓', B.approval, until('approval') + .35, '#2a9a4a', 300, -.06],
        ['DELIVERED!', B.delivery - .05, B.product - .3, '#2a9a4a', 300, -.08],
        ['RETRY ↻', at('try', 78) - .1, until('again', 78) + .3, '#2b6cb0', 540, .06],   // below the retry/refund card
        ['PARACHUTE FAIL', B.drop + .62, B.slides + .3, '#e8412f', 260, -.05],
      ];
      fx.stamps = stamps.map(([s, a, b, color, y, rot]) => ({s, k: win(t, a, b, .06, .18), u: t - a, color, y, rot})).filter(s => s.k > 0);
      // question tags in the hook, anchored to the part of the machine each one is about
      if (camera) {
        const q = [['WHICH SNACK?', B.which, [.38, 1.24, .01]], ['HOW MUCH?', B.much, [.305, 1.065, .01]], ['DID IT FALL?', B.fell - .55, [-.15, .3, .01]]];
        fx.questions = q.map(([s, a, at]) => ({s, k: win(t, a, B.open - .15, .15, .2), u: t - a, at: scr(at, camera)})).filter(x => x.k > 0);
      }
      // HUD cards
      const hud = ui.hud;
      const add = (kind, a, b, data = {}) => { const k = win(t, a, b, .15, .2); if (k > 0) hud.push({kind, k, u: t - a, ...data}); };
      add('readout', B.physical - .1, B.reject - .1, {rows: [['DIAMETER', '24.0 mm'], ['THICKNESS', '2.0 mm'], ['METAL', 'Cu-Ni']], step: .28});
      add('approval', at('requests') - .1, B.approval + .15, {ok: false});        // the APPROVED stamp takes over on "approval"
      const credit = t < B.credit - .3 ? 0 : Math.min(2, 2 * smooth((t - (B.credit - .3)) / .6));
      add('credit', at('keeps') - .1, until('credit', 30) + .4, {value: credit});
      add('price', at('checks', 34) - .1, until('price') + .3, {code: 'B3', name: 'CRUNCHOS', price: '$1.50', credit: '$2.00'});
      add('map', B.selection - .15, until('available') + .35, {pick: 'B3', ok: t > B.available - .05});
      add('arrived', B.job - .1, until('arrived') + .25, {done: false});
      add('note', B.beam + .3, B.falling - .5, {text: 'REAL INFRARED IS INVISIBLE · GLOW ADDED'});
      add('replay', B.falling - .5, B.registers - .2, {});
      add('options', at('some', 77) - .1, until('credit', 80) + .3, {pick: t < B.restore - .1 ? 0 : 1});
      add('design', at('exact') - .1, until('design') + .35, {});
      add('stock', at('tracks') - .1, until('motors', 87) + .3, {left: t < B.stock ? 4 : 3});
      add('fridge', B.refrigerated - .1, until('models', 89) + .3, {});
      state.ui = ui;
      stats.heroEvents ||= heroEvents();          // memoised: beam / chute / rest times of the explained vend
    },
  };
}
