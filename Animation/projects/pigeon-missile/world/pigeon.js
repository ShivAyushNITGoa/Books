// Dimensional cartoon rock pigeon, real size (~0.33 m tall at scale 1).
// Iridescent neck, cere, orange eyes with blink, barred wings, fanned tail,
// pink legs and toes. The head is a separate pivot so it can peck, look and
// bob; wings pivot at the shoulder for flaps. Optional costume pieces: a
// garrison cap (the "military employees"), a flight harness (nose-cone bird),
// a message canister (the messenger pigeon), a tiny helmet.
// Every motion is a pure function of time.
import {T, mat, mesh, box, ball, rod, batch} from './kit.js';

const U = 0.33; // world metres per pigeon unit
const PALETTES = {
  rock: {body: 0x8f99a8, breast: 0x9ea7b5, neck: 0x4f8f80, band: 0x7d5f98, head: 0x7f8a9a, wing: 0x9fa9b5, bar: 0x2f3744, tail: 0x5d6878},
  dark: {body: 0x5f6672, breast: 0x6b7280, neck: 0x3f7f72, band: 0x6a4f86, head: 0x555c68, wing: 0x6f7784, bar: 0x23272f, tail: 0x3f4550},
  pale: {body: 0xc9c6bf, breast: 0xd8d4cb, neck: 0x6f9f8f, band: 0x9a82a8, head: 0xbfbab2, wing: 0xd6d1c7, bar: 0x7b6a5a, tail: 0xa9a196},
  checker: {body: 0x7a7f8c, breast: 0x8a8f9b, neck: 0x467f74, band: 0x6e5590, head: 0x6c7280, wing: 0x8c919b, bar: 0x3a3f4a, tail: 0x4d5462},
};
// Aimed pecks. Head-local beak tip (cone apex) and the head pivot at rest, in pigeon units.
const TIP = new T.Vector3(0, 0.10, 0.315), TIP_DIR = TIP.clone().normalize(), TIP_LEN = TIP.length();
const H0 = new T.Vector3(0, 0.73, 0.23), NECK0 = new T.Vector3(0, 0.66, 0.19), HEAD_C = new T.Vector3(0, 0.11, 0.07);
const AX = new T.Vector3(1, 0, 0), UP = new T.Vector3(0, 1, 0);
const _q = new T.Vector3(), _p = new T.Vector3(), _d = new T.Vector3(), _s = new T.Vector3(), _qs = new T.Quaternion(), _qr = new T.Quaternion();

/** World-space peck point on a display element: obj-local point (default its centre) pushed
 *  `standoff` metres off the surface toward the viewer side (+z of a plane), so the beak
 *  touches the image instead of sinking into it. */
export function aimPoint(obj, local = [0, 0, 0], standoff = 0.003, out = new T.Vector3()) {
  obj.updateWorldMatrix(true, false);
  out.set(...local).applyMatrix4(obj.matrixWorld);
  _d.set(0, 0, 1).transformDirection(obj.matrixWorld);
  return out.addScaledVector(_d, standoff);
}

const blink = (t, ph) => { const c = (t * 1.0 + ph) % 2.9; return c < 0.09 ? 0.15 : 1; };

/** Every pigeon built (for the peck-contact check). */
export const PIGEONS = [];

export function pigeon(parent, opt = {}) {
  const {scale = 1, palette = 'rock', cap = false, harness = false, canister = false, helmet = false, phase = 0} = opt;
  const P = PALETTES[palette] || PALETTES.rock;
  const root = new T.Group(); root.name = opt.name || 'pigeon'; parent.add(root);
  const body = new T.Group(); body.scale.setScalar(U * scale); root.add(body);
  const shell = new T.Group(); body.add(shell);
  const M = k => mat(P[k], 0.7, 0.05);
  // Body, breast, rump.
  ball(shell, M('body'), [0, 0.47, -0.02], [0.25, 0.24, 0.38]);
  ball(shell, M('breast'), [0, 0.55, 0.17], [0.215, 0.235, 0.22]);
  ball(shell, mat(0xd9dbe0, 0.8), [0, 0.42, -0.30], [0.12, 0.09, 0.08]);
  // Iridescent neck with a purple collar band.
  ball(shell, mat(P.neck, 0.35, 0.35), [0, 0.70, 0.20], [0.145, 0.17, 0.145]);
  ball(shell, mat(P.band, 0.35, 0.35), [0, 0.645, 0.235], [0.16, 0.075, 0.15]);
  // Tail fan with dark terminal band.
  const tail = box(shell, M('tail'), [0, 0.40, -0.47], [0.22, 0.045, 0.32]); tail.rotation.x = 0.28;
  const tip = box(shell, M('bar'), [0, 0.355, -0.62], [0.225, 0.048, 0.07]); tip.rotation.x = 0.28;
  // Legs and toes.
  const leg = mat(0xc9716a, 0.6);
  for (const s of [-1, 1]) {
    rod(shell, leg, [s * 0.075, 0.29, 0.03], [s * 0.08, 0.035, 0.05], 0.024);
    for (const toe of [-1, 0, 1]) rod(shell, leg, [s * 0.08, 0.03, 0.05], [s * 0.08 + toe * 0.05, 0.015, 0.17], 0.014);
    rod(shell, leg, [s * 0.08, 0.03, 0.05], [s * 0.08, 0.015, -0.05], 0.013);
  }
  if (harness) {
    const strap = mat(0x6b4a2e, 0.8);
    mesh(shell, new T.TorusGeometry(0.245, 0.022, 6, 22), strap, [0, 0.50, 0.08], [1, 1.02, 1]).rotation.y = Math.PI / 2;
    mesh(shell, new T.TorusGeometry(0.26, 0.022, 6, 22), strap, [0, 0.47, -0.12], [1, 0.95, 1]).rotation.y = Math.PI / 2;
    box(shell, mat(0xc9a35a, 0.4, 0.6), [0, 0.72, -0.02], [0.06, 0.03, 0.12]);
  }
  if (canister) {
    mesh(shell, new T.CylinderGeometry(0.035, 0.035, 0.11, 10), mat(0xc8ccd0, 0.3, 0.8), [0.085, 0.17, 0.04]);
    box(shell, mat(0xf2ead2, 0.9), [0.085, 0.24, 0.04], [0.02, 0.05, 0.02]);
  }
  batch(shell);
  // Wings: shoulder pivots so they can open for flaps.
  const wings = [];
  for (const s of [-1, 1]) {
    const w = new T.Group(); w.position.set(s * 0.215, 0.58, 0.05); body.add(w);
    const f = new T.Group(); w.add(f);
    ball(f, M('wing'), [s * 0.02, -0.04, -0.10], [0.07, 0.17, 0.35]);
    for (const z of [-0.06, -0.19]) box(f, M('bar'), [s * 0.065, -0.05, z], [0.03, 0.15, 0.045]);
    ball(f, M('bar'), [s * 0.01, -0.08, -0.42], [0.05, 0.09, 0.15]);
    batch(f); wings.push(w);
  }
  // Head pivot at the neck base.
  const head = new T.Group(); head.position.set(0, 0.73, 0.23); body.add(head);
  const face = new T.Group(); head.add(face);
  ball(face, M('head'), [0, 0.11, 0.07], [0.13, 0.125, 0.14]);
  ball(face, mat(0xe9e6dc, 0.9), [0, 0.13, 0.20], [0.04, 0.026, 0.04]);
  const beak = mesh(face, new T.ConeGeometry(0.032, 0.12, 10), mat(0x4c4548, 0.5), [0, 0.10, 0.255]); beak.rotation.x = Math.PI / 2;
  if (cap) {
    const c = mat(0x6b6f45, 0.8);
    box(face, c, [0, 0.235, 0.05], [0.085, 0.05, 0.19]);
    mesh(face, new T.CylinderGeometry(0.045, 0.045, 0.19, 8), c, [0, 0.255, 0.05]).rotation.x = Math.PI / 2;
    ball(face, mat(0xe9b65c, 0.4, 0.6), [0.045, 0.24, 0.10], [0.012, 0.016, 0.016]);
  }
  if (helmet) {
    mesh(face, new T.SphereGeometry(0.15, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x5a6247, 0.6, 0.2), [0, 0.15, 0.05]);
    mesh(face, new T.TorusGeometry(0.15, 0.012, 6, 18), mat(0x4a5139), [0, 0.15, 0.05]).rotation.x = Math.PI / 2;
  }
  batch(face);
  const eyes = [];
  for (const s of [-1, 1]) {
    const e = new T.Group(); e.position.set(s * 0.09, 0.145, 0.12); head.add(e);
    ball(e, mat(0xe48a2a, 0.3), [0, 0, 0], [0.034, 0.034, 0.03]);
    ball(e, mat(0x14181c, 0.2), [s * 0.016, 0, 0.012], [0.017, 0.017, 0.016]);
    ball(e, mat(0xffffff, 0.1), [s * 0.024, 0.008, 0.02], [0.006, 0.006, 0.004]);
    eyes.push(e);
  }
  const mouth = ball(head, mat(0xb85a5a, 0.6), [0, 0.085, 0.24], [0.022, 0.016, 0.03]); mouth.visible = false;
  let neck = null; // stretch segment between neck and head, added the first time a bird aims
  const k = U * scale;
  const reach = {ext: 0, lean: 0, aimed: false, peck: 0, target: new T.Vector3()};
  /** Aimed peck: rest = beak pointed at the target; strike (peck = 1) = beak tip exactly on it.
   *  The body leans (forward or rearing up) to keep the neck stretch smallest. */
  function aimed(aim, peck, t) {
    reach.t = t;
    root.updateWorldMatrix(true, false);
    _q.copy(aim); root.worldToLocal(_q).divideScalar(k);  // body units, unleaned
    let lean = 0, best = Infinity;
    for (let l = -0.35; l <= 0.9001; l += 0.025) {
      const ext = _p.copy(_q).applyAxisAngle(AX, -l).distanceTo(H0) - TIP_LEN;
      const c = ext * ext + 0.0015 * l * l;
      if (c < best) { best = c; lean = l; }
    }
    _p.copy(_q).applyAxisAngle(AX, -lean);                     // target in the leaned body frame
    reach.ext = (_p.distanceTo(H0) - TIP_LEN) * k; reach.lean = lean; reach.aimed = true; reach.peck = peck; reach.target.copy(aim);
    _qs.setFromUnitVectors(TIP_DIR, _d.copy(_p).sub(H0).normalize());
    _s.copy(TIP).applyQuaternion(_qs); _s.subVectors(_p, _s);   // strike pivot: tip lands on target
    _qr.setFromUnitVectors(TIP_DIR, _d.copy(_q).sub(H0).normalize());
    body.rotation.set(lean * peck, 0, 0);
    head.position.lerpVectors(H0, _s, peck);
    head.quaternion.slerpQuaternions(_qr, _qs, peck);
    if (!neck) neck = ball(body, mat(P.neck, 0.35, 0.35), [0, 0, 0], 1);
    _d.copy(HEAD_C).applyQuaternion(head.quaternion).add(head.position).sub(NECK0);
    const len = _d.length();
    neck.position.copy(NECK0).addScaledVector(_d, 0.5);
    neck.quaternion.setFromUnitVectors(UP, _d.normalize());
    neck.scale.set(0.105, len / 2 + 0.06, 0.105);
  }
  const api = {
    root, body, head, wings, eyes, reach,
    /** World position of the beak tip (for checks). */
    beakTip(out = new T.Vector3()) { head.updateWorldMatrix(true, false); return out.copy(TIP).applyMatrix4(head.matrixWorld); },
    /** peck: 0..1 strike depth; look: yaw; walk: phase speed; flap: 0..1; open: beak open;
     *  aim: world-space Vector3 the beak points at and strikes (see aimPoint). */
    update(t, o = {}) {
      const open = blink(t, phase);
      for (const e of eyes) e.scale.y = open;
      const peck = o.peck ?? 0, walk = o.walk ?? 0, flap = o.flap ?? 0;
      if (o.aim) {
        aimed(o.aim, peck, t);
        const fl = flap ? Math.sin(t * 22 + phase) : 0;
        wings.forEach((w, i) => { const s = i ? 1 : -1; w.rotation.z = s * (flap * (0.9 + 0.7 * fl)); w.rotation.x = -flap * 0.4; });
        mouth.visible = !!o.open;
        return;
      }
      reach.aimed = false;
      if (neck) { neck.position.set(0, 0.75, 0.22); neck.quaternion.identity(); neck.scale.setScalar(0.1); }
      const bob = walk ? Math.sin(t * walk * 2 * Math.PI) : 0;
      head.position.set(0, 0.73 - peck * 0.08, 0.23 + peck * 0.10 + bob * 0.05);
      head.rotation.set(peck * 1.05 + (o.tilt ?? 0), (o.look ?? 0) + Math.sin(t * 0.9 + phase) * 0.08, (o.roll ?? 0));
      body.rotation.x = -(o.lean ?? 0) + peck * 0.12;
      const fl = flap ? Math.sin(t * 22 + phase) : 0;
      wings.forEach((w, i) => { const s = i ? 1 : -1; w.rotation.z = s * (flap * (0.9 + 0.7 * fl)); w.rotation.x = -flap * 0.4; });
      mouth.visible = !!o.open;
    },
  };
  PIGEONS.push(api);
  return api;
}

/** Peck stroke helper: periodic strike envelope (0 rest → 1 strike). */
export function peckWave(t, rate = 2.2, phase = 0) {
  const c = (t * rate + phase) % 1;
  return c < 0.3 ? Math.sin(c / 0.3 * Math.PI) : 0;
}
