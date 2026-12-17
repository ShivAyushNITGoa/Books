// World assembly: sewing corner + the Stitch-O-Matic + two layers of fabric + both threads + the logo, and the
// per-frame "look" (casing explode/ghost, x-ray fabric, cross-section cut, highlights, gags) and UI state
// (callouts, bubbles, stamps, HUD cards) with screen-projected anchors for the 2D overlay (ui/overlay.js).
// Everything is a pure function of the narration time t (render any frame in any order).
import {T, mesh} from './world/kit.js';
import {buildRoom} from './world/room.js';
import {buildMachine, ANCHORS as A, SYSTEMS, fade} from './world/machine.js';
import {buildDetails} from './world/details.js';
import {buildThreads} from './world/threads.js';
import * as TX from './world/textures.js';
import * as K from './world/kinematics.js';
import {N, BED_Y, FAB, FAB_TOP, FAB_MID, THREAD, TAKEUP} from './world/layout.js';
import {TIMES as B, until} from './story/beats.js';
import {stitches, rate, HERO_STITCH} from './story/stitch.js';
import {at} from './story/words.js';
import {CALLOUTS, BUBBLES} from './story/callouts.js';
import {clamp, smooth, ramp} from './direction/math.js';
import {SPEED} from './speed.js';

const PI = Math.PI, TAU = PI * 2, X0 = N[0];
export const win = (t, a, b, fi = .25, fo = .3) => Math.min(ramp(a - fi, a, t), 1 - ramp(b, b + fo, t));
export const pop = (t, a, d = .5) => { const u = clamp((t - a) / d); return u <= 0 ? 0 : 1 + Math.sin(u * PI) * .18 * (1 - u) - (1 - smooth(u * 1.6)) * 1; };
const keys = (t, list) => { let v = list[0][1]; for (let i = 1; i < list.length; i++) { const [ta, va] = list[i - 1], [tb, vb] = list[i]; if (t >= tb) v = vb; else if (t > ta) { v = va + (vb - va) * smooth((t - ta) / (tb - ta)); break; } else break; } return v; };

// ── the look timeline (narration seconds) ──
export function lookAt(t) {
  const explode = win(t, B.open + .45, 19.75, .45, .55);
  const ghost = keys(t, [[0, 1], [B.open, 1], [B.open + .6, .35], [19.7, .35], [20.3, .07], [92.62, .07], [93.37, 1], [95.47, 1], [96.07, .12], [98.77, .12], [99.47, 1]]);
  const plateGhost = keys(t, [[0, 1], [29.9, 1], [30.4, .18], [34.5, .18], [34.9, 1], [45.15, 1], [45.48, .16], [58.53, .16], [58.97, .5], [61.78, .5], [62.03, 1], [82.23, 1], [82.62, .35], [87.46, .35], [87.87, 1], [96.87, 1], [97.37, .25], [98.87, .25], [99.37, 1]]);
  // the cloth also turns see-through for the moments the camera dives under the plate / climbs back out
  const fabricO = keys(t, [[0, 1], [10.95, 1], [11.6, .2], [13.3, .2], [13.8, 1], [30.25, 1], [30.5, .22], [30.95, .22], [31.25, 1], [33.75, 1], [33.97, .22], [34.4, .22], [34.7, 1], [45.25, 1], [45.5, .22], [45.95, .22], [46.25, 1], [57.1, 1], [57.35, .22], [57.85, .22], [58.1, 1], [61.91, 1], [62.44, .32], [66.33, .32], [66.75, 1], [82.23, 1], [82.62, .3], [87.46, .3], [87.87, 1], [96.87, 1], [97.37, .3], [98.87, .3], [99.37, 1]]);
  const footGhost = keys(t, [[0, 1], [10.95, 1], [11.5, .22], [13.3, .22], [13.8, 1], [42.6, 1], [42.9, .3], [45.3, .3], [45.6, 1], [50.22, 1], [50.73, .3], [58.53, .3], [58.97, 1], [61.91, 1], [62.21, .2], [66.33, .2], [66.75, 1]]);
  const caseGhost = keys(t, [[0, 1], [30.2, 1], [30.6, .4], [34.3, .4], [34.6, 1], [52.09, 1], [52.65, .45], [58.53, .45], [58.97, 1]]);
  // cross-section cut: x ≤ cut is kept (camera looks from +x)
  // the cut plane SLIDES in from beyond the cloth's edge and back out (no whole-slab pop)
  const kA = win(t, 61.97, 66.47, .3, .3), kB = win(t, 69.74, 79.91, .35, .35), slide = k => (1 - smooth(k)) * .26;
  const cut = kA > 0 ? X0 + .0009 + slide(kA) : kB > 0 ? X0 + .0064 + slide(kB) : 10;
  const plateCut = kB > 0 ? X0 + .0064 + slide(kB) : 10;
  const r = rate(t), fast = smooth((r - 2.4) / 1.8);
  return {t, explode, ghost, plateGhost, fabricO, footGhost, caseGhost, cut, plateCut, fast,
    legs: pop(t, B.feedDogs - .15, .45) * (1 - ramp(79.68, 80.09, t)),
    maestro: pop(t, B.shaft - .35, .45) * (1 - ramp(B.linkages + .1, B.linkages + .45, t)),
    shoe: win(t, B.now - .55, 36.9, .35, .3), press: ramp(B.now - .05, B.now + .2, t) * (1 - ramp(36.6, 36.9, t)),
    live: t > B.open + .1 && t < 20.35 ? 0 : 1};
}
// ── which mechanism lights up, when ──
export function glowAt(t) {
  const g = Object.fromEntries(SYSTEMS.map(s => [s, 0]));
  const add = (s, a, b, v = .9) => { g[s] = Math.max(g[s], v * win(t, a, b, .25, .25)); };   // glows ease in/out (≥5 frames)
  add('shaft', 18.45, 19.85); add('lower', 18.75, 19.85); add('hook', 19.05, 19.85); add('link', 18.6, 19.85); add('needle', 18.75, 19.85);
  add('spool', B.spool - .1, 23.7); add('guides', B.guides - .1, 25.5); add('tension', B.tension - .1, 26.9); add('takeup', B.takeup - .1, 28.5); add('needle', B.reaching, 29.95);
  add('bobbin', B.second, 34.5, .35);
  add('motor', B.motor - .1, 36.85); add('shaft', 36.85, 38.0); add('link', B.linkages - .05, 41.4); add('needle', B.pushes - .1, 45.4, .6);
  add('hook', B.hook - .1, 58.53, .3); add('takeup', B.takeup2 - .1, 61.67); add('dogs', B.tiny, 79.76, .7); add('foot', B.presser - .05, 81.96);
  add('needle', at('needle', 83) - .05, at('loop', 84) - .1); add('hook', at('loop', 84) - .1, at('threads', 85) - .1); add('takeup', at('threads', 85) - .1, at('fabric', 86) - .1); add('dogs', at('fabric', 86) - .1, 87.46);
  if (t > 95.3 && t < 99.3) {   // chase light through the systems: smooth overlapping bumps (no hard switching)
    const order = ['motor', 'shaft', 'link', 'needle', 'takeup', 'hook', 'bobbin', 'dogs'], u = (t - 95.47) / .45, env = .85 * win(t, 95.57, 98.97, .2, .2);
    order.forEach((s, k) => { const d = ((u - k) % 8 + 8) % 8; if (d < 1.6) g[s] = Math.max(g[s], env * Math.sin(PI * d / 1.6)); });
  }
  return g;
}

export function buildWorld(scene) {
  buildRoom(scene);
  const machine = buildMachine(scene);
  const details = buildDetails(machine);
  // ── fabric: denim on top, mustard cotton underneath, fed toward the back (−z) one stitch at a time
  const fabric = new T.Group(); fabric.name = 'fabric'; scene.add(fabric);
  const clipX = new T.Plane(new T.Vector3(-1, 0, 0), 10), clipP = new T.Plane(new T.Vector3(-1, 0, 0), 10);
  const W = FAB.x1 - FAB.x0, Lz = FAB.z1 - FAB.z0;
  const rep = (tex, w, l) => { const c = tex.clone(); c.wrapS = c.wrapT = T.RepeatWrapping; c.repeat.set(w / .004, l / .004); c.needsUpdate = true; return c; };
  const denimM = new T.MeshStandardMaterial({map: rep(TX.denim(), W, Lz), roughness: .85, clippingPlanes: [clipX], side: T.DoubleSide});
  const cottonM = new T.MeshStandardMaterial({map: rep(TX.cotton(), W + .006, Lz), roughness: .85, clippingPlanes: [clipX], side: T.DoubleSide});
  // texture LOD bias shared by both cloth layers (raised while the fabric races under the needle)
  const weaveBias = {value: 0}, weaveBlur = {value: 0};
  for (const m of [denimM, cottonM]) {
    m.onBeforeCompile = sh => { sh.uniforms.weaveBias = weaveBias; sh.uniforms.weaveBlur = weaveBlur;
      // shutter: average the weave along the feed direction (texture v = world z) over one frame's travel
      sh.fragmentShader = 'uniform float weaveBias;\nuniform float weaveBlur;\n' + sh.fragmentShader.replace('#include <map_fragment>', [
        '#ifdef USE_MAP',
        '  vec4 sampledDiffuseColor = vec4( 0.0 );',
        '  for ( int i = 0; i < 9; i ++ ) sampledDiffuseColor += texture2D( map, vMapUv + vec2( 0.0, ( float( i ) / 8.0 - 0.5 ) * weaveBlur ), weaveBias );',
        '  diffuseColor *= sampledDiffuseColor / 9.0;',
        '#endif'].join('\n')); };
    m.customProgramCacheKey = () => 'weave-bias';
  }
  const top = mesh(fabric, new T.BoxGeometry(W, FAB.layer, Lz), denimM, [(FAB.x0 + FAB.x1) / 2, BED_Y + FAB.layer * 1.5, (FAB.z0 + FAB.z1) / 2]);
  // underside lifted 0.1 mm off the table/plate plane: coplanar faces z-fought when seen from below
  const bot = mesh(fabric, new T.BoxGeometry(W + .006, FAB.layer - .0001, Lz), cottonM, [(FAB.x0 + FAB.x1) / 2 - .002, BED_Y + .0001 + (FAB.layer - .0001) / 2, (FAB.z0 + FAB.z1) / 2]);
  top.receiveShadow = bot.receiveShadow = true;
  machine.plateM.clippingPlanes = [clipP]; for (const m of machine.dogMats) m.clippingPlanes = [clipX]; machine.footM.clippingPlanes = [clipX];
  for (const m of details.clipMats) m.clippingPlanes = [clipX];
  for (const m of [...details.plateMats, machine.guideM]) m.clippingPlanes = [clipP];
  const threads = buildThreads(scene, fabric);
  // ── logo medallion (AnimationJsx badge, circular part only) for the sign-off
  const logo = new T.Group(); scene.add(logo); logo.position.set(0, 1.2, .1);
  const disc = new T.Mesh(new T.CylinderGeometry(.072, .072, .008, 72), new T.MeshStandardMaterial({color: 0xffb21e, roughness: .3, metalness: .85}));
  disc.rotation.x = PI / 2; logo.add(disc);
  for (const side of [1, -1]) { const f = new T.Mesh(new T.CircleGeometry(.07, 72), new T.MeshStandardMaterial({map: TX.channelLogo(), roughness: .45, metalness: .05})); f.position.z = .0042 * side; f.rotation.y = side < 0 ? PI : 0; logo.add(f); }
  const halo = new T.Mesh(new T.RingGeometry(.075, .1, 72), new T.MeshBasicMaterial({color: 0xffc44a, transparent: true, opacity: 0, depthWrite: false, toneMapped: false}));
  halo.position.z = -.006; logo.add(halo); logo.scale.setScalar(.001);
  // thread bead light: small glowing sphere that rides the hook point in the hero shot (helps the eye)
  const spark = new T.Sprite(new T.SpriteMaterial({map: TX.glowDot(), transparent: true, depthWrite: false, opacity: 0, color: 0xffe08a}));
  spark.scale.set(.004, .004, 1); scene.add(spark);
  const scr = (p, camera) => { const v = new T.Vector3(...p); const inFront = v.clone().applyMatrix4(camera.matrixWorldInverse).z < 0; v.project(camera); return {x: (v.x + 1) * 360, y: (1 - v.y) * 640, inFront}; };
  const stats = {};
  const ctx = {}; // dynamic anchors read by callouts/bubbles
  // the two translucent cloth layers are almost concentric, so the default centre-depth sort flipped their order
  // from frame to frame (blue/yellow flicker). Fixed order instead: the layer NEAREST the camera is drawn first and
  // (depth-writing) hides the far layer, so x-ray views show one clean see-through sheet; decided by which side of
  // the cloth the camera is on. Every other transparent object keeps three.js' stable back-to-front sort.
  let camAbove = true;
  const transparentSort = (a, b) => {
    if (a.groupOrder !== b.groupOrder) return a.groupOrder - b.groupOrder;
    if (a.renderOrder !== b.renderOrder) return a.renderOrder - b.renderOrder;
    const pair = (a.object === top && b.object === bot) || (a.object === bot && b.object === top);
    if (pair) return (a.object === (camAbove ? top : bot)) ? -1 : 1;
    if (a.z !== b.z) return b.z - a.z;
    return a.id - b.id;
  };
  return {
    machine, threads, stats, fabric, transparentSort,
    update(state, camera) {
      const t = state.t, S = stitches(t), look = lookAt(t), glow = glowAt(t);
      ctx.S = S;
      // rattle: the whole machine buzzes in the wide "rattling away" shot only
      const rat = win(t, 92.87, 95.27, .3, .3);
      machine.root.position.set(Math.sin(t * TAU * 5.3) * .0006 * rat, (.5 + .5 * Math.sin(t * TAU * 7.1 + 1)) * .0007 * rat, 0);   // a readable buzz (no frame-rate aliasing)
      const m = machine.update(S, look);
      details.update(S, look);
      for (const s of SYSTEMS) machine.glow(s, glow[s]);
      fabric.position.z = K.fabricOffset(S);
      clipX.constant = look.cut; clipP.constant = look.plateCut;
      fade(denimM, look.fabricO); fade(cottonM, look.fabricO);
      if (camera) camAbove = camera.position.y > FAB_MID;
      denimM.depthWrite = cottonM.depthWrite = true;   // the nearer cloth layer always hides the farther one (no pop when it turns opaque again)
      // fast sewing: the weave is sampled softer (acts like motion blur, no strobing); a camera skimming the
      // cloth sees it at a grazing angle, where the fine twill beats into moiré waves — soften that too
      const skim = camera ? clamp(1 - (camera.position.y - FAB_TOP) / .014) : 0;
      // motion blur for the feeding cloth: how far it travels during one delivered frame (1.1/24 s of story time)
      const half = SPEED / 32, travel = Math.abs(K.fabricOffset(stitches(t + half)) - K.fabricOffset(stitches(t - half)));
      // at full sewing speed a 1-frame shutter catches the intermittent feed on some frames and not others, so
      // the weave pulses crisp/blurred every frame (reads as flicker): blur over one whole stitch instead → steady
      const r = rate(t), cycle = look.fast > 0 && r > 0 ? look.fast * Math.abs(K.fabricOffset(stitches(t + .5 / r)) - K.fabricOffset(stitches(t - .5 / r))) : 0;
      weaveBlur.value = Math.min(Math.max(travel, cycle) / .004, 4);      // in texture tiles (1 tile = 4 mm)
      weaveBias.value = Math.max(1.6 * look.fast, 1.3 * skim, Math.log2(1 + weaveBlur.value * 16 / 9));
      const camDist = camera ? camera.position.distanceTo(new T.Vector3(X0, BED_Y, 0)) : .3;
      const rFar = Math.max(THREAD.r, Math.min(.0014, camDist * .0021)), rNear = Math.max(THREAD.r, Math.min(.0009, camDist * .0016));
      const hero = win(t, B.hook - .1, 58.53, .2, .3), lockG = win(t, 61.91, 66.43, .2, .3);
      threads.update(S, {fast: look.fast, rFar, rNear, live: look.live, glowU: .18 + .4 * Math.max(hero, lockG, win(t, 45.6, 50.11)), glowB: .18 + .45 * Math.max(win(t, B.second, 34.5), win(t, until('lower') - .6, 58.53), lockG)});
      // spark on the hook point during the catch
      const hp = K.hookPoint(S); spark.position.set(hp[0], hp[1], hp[2]); spark.material.opacity = .85 * win(t, B.catches - .35, B.catches + .7, .1, .3);
      // logo medallion: spins in on "This is AnimationJsx!"
      const lk = pop(t, B.brand - .45, .6);
      logo.scale.setScalar(Math.max(.001, lk)); logo.rotation.y = -2 * PI * (1 - smooth(clamp((t - (B.brand - .45)) / 1.1))) + Math.sin(t * 1.4) * .08 * lk;
      logo.position.y = 1.2 + Math.sin(t * 2) * .003; logo.visible = lk > .002;
      halo.material.opacity = .5 * lk * (.7 + .3 * Math.sin(t * 5));
      // ── UI state ──
      const ui = {callouts: [], bubbles: [], fx: {}, hud: []};
      if (camera) {
        for (const [text, a, b, p, side] of CALLOUTS) { const k = win(t, a, b, .18, .2); if (k > 0) ui.callouts.push({text, k, side, at: scr(typeof p === 'function' ? p(S) : p, camera)}); }
        for (const [text, a, b, p, shout, place] of BUBBLES) { const k = win(t, a, b, .12, .18); if (k > 0) ui.bubbles.push({text, k, shout, place, at: scr(typeof p === 'function' ? p(S) : p, camera)}); }
      }
      const fx = ui.fx;
      fx.freeze = win(t, B.threads - .05, B.cloth - .2, .1, .45);   // long, soft release (no 4-frame pop)
      const stamps = [
        ['NO KNOTS!', B.knot, until('hand') + .3, '#e8412f', 560, -.1],
        ['YANK!', B.tight - .05, until('tight') + .25, '#e8412f', 540, .08],
        ['LOCKSTITCH ✓', B.oneStitch - .05, 66.52, '#2a9a4a', 540, -.05],
        ['STRONG SEAM ✓', B.strong - .05, until('seam', 91) + .35, '#2a9a4a', 540, .05],
      ];
      fx.stamps = stamps.map(([s, a, b, color, y, rot]) => ({s, k: win(t, a, b, .06, .18), u: t - a, color, y, rot})).filter(s => s.k > 0);
      if (camera) {
        const q = [['WHAT\'S UNDER HERE?', B.underneath - .1, A.plate]];
        fx.questions = q.map(([s, a, p]) => ({s, k: win(t, a, B.open - .15, .15, .2), u: t - a, at: scr(p, camera)})).filter(x => x.k > 0);
      }
      const hud = ui.hud;
      const add = (kind, a, b, data = {}) => { const k = win(t, a, b, .15, .2); if (k > 0) hud.push({kind, k, u: t - a, ...data}); };
      const sewn = Math.max(0, Math.floor(S - K.PH.done) - 19);
      add('knots', B.without - .1, until('hand') + .45, {stitches: sewn});
      add('slowmo', B.needle - .1, B.up + .5, {});
      add('note', B.threads + .3, B.cloth + .2, {text: 'THREADS DRAWN THICKER THAN REAL (≈0.2 mm)'});
      const ph = K.frac(S);
      add('phase', 42.8, 66.52, {phi: S >= HERO_STITCH + 1 ? 1 : clamp(S - HERO_STITCH, 0, 1), stage: S >= HERO_STITCH + K.PH.done ? 'done' : K.stage(S)});
      add('note', B.carries - .1, until('case') + .5, {text: 'THE HOOK TURNS TWICE FOR EVERY STITCH'});
      // deeper teaching notes, one at a time, each on the phrase it explains
      add('note', B.discs - .1, B.takeup - .2, {text: 'MORE DISC PRESSURE = TIGHTER UPPER THREAD'});
      add('note', B.takeup - .1, B.under - .3, {text: 'THE LEVER FEEDS SLACK DOWN, THEN REELS IT BACK'});
      add('note', B.second - .1, until('bobbin', 33) + .4, {text: 'A SPRING ON THE CASE SETS THE LOWER TENSION'});
      add('note', B.shaft - .1, B.linkages - .15, {text: '1 SHAFT TURN = 1 STITCH'});
      add('note', B.linkages - .1, until('motion', 40) + .3, {text: 'CRANK + LINK: TURNING → 24 mm UP-AND-DOWN'});
      add('note', B.pushes - .1, B.rise - .3, {text: 'THE EYE IS AT THE NEEDLE\'S TIP, NOT THE TOP!'});
      add('note', B.rise - .1, until('underneath', 48) + .3, {text: 'FRICTION HOLDS THE THREAD AS THE NEEDLE RISES'});
      add('note', B.lock2 - .1, B.oneStitch + .6, {text: 'THE LOCK SITS IN THE MIDDLE OF THE CLOTH'});
      add('note', B.presser - .1, until('down', 81) + .3, {text: 'THE FOOT PRESSES THE CLOTH ONTO THE TEETH'});
      add('length', at('controlled') - .1, until('way') + .3, {});
      const steps = [at('needle', 83), at('loop', 84), at('threads', 85), at('fabric', 86)];
      add('cycle', B.cycle - .1, 87.66, {on: steps.filter(s => t >= s - .05).length});
      add('spm', B.just - .1, until('away') + .2, {spm: Math.round(rate(t) * 60)});
      state.ui = ui;
      stats.hero = HERO_STITCH; stats.S = S; stats.stage = K.stage(S); stats.ph = ph;
    },
  };
}
