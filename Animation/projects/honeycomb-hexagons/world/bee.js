// Bee characters in the house (Dario) style: a large rounded pale head with
// drawn-looking eyes, brows and mouth attached to it, a compact striped bean
// abdomen, a fuzzy thorax, thin dark tube limbs with ball "mitten" hands and
// small rounded shoes, ball-tipped antennae and translucent wings.
//
//   bee(parent, opts) -> hero rig, every joint a pivot, update(t, pose) is a
//                        pure function of t (blink, wing beat, breathing).
//   swarm(parent, n)  -> cheap instanced crowd (7 draw calls for n bees),
//                        set(i, position, forward, up, wing, scale) per frame.
import {T, mat, ball, rod, box, mesh} from './kit.js';
import {beeStripes} from './textures.js';
import {hash} from '../direction/math.js';

const LIMB = 0x2a1e16, HEAD = 0xffdc73, THORAX = 0xe39a2a;
const wingMat = new T.MeshStandardMaterial({color: 0xe8f6ff, roughness: .25, metalness: 0, transparent: true, opacity: .5, side: T.DoubleSide, depthWrite: false});
const sphere = new T.SphereGeometry(1, 24, 16), LOW = new T.SphereGeometry(1, 12, 8);
const smile = new T.TorusGeometry(.075, .017, 8, 20, Math.PI);
const grin = new T.TorusGeometry(.095, .02, 8, 20, Math.PI);

function limb(parent, length, r = .026) {
  const g = new T.Group(); parent.add(g);
  rod(g, mat(LIMB, .7, 0), [0, 0, 0], [0, -length, 0], r);
  ball(g, mat(LIMB, .7, 0), [0, 0, 0], r * 1.15);
  return g;
}

export function bee(parent, {name = 'bee', glasses = false, cap = false, hardhat = false, scale = 1, stripe = 0, apron = false} = {}) {
  const root = new T.Group(); root.name = name; root.scale.setScalar(scale); parent.add(root);
  const body = new T.Group(); body.position.y = .24; root.add(body);   // pitch pivot at the hips
  const abdomen = mesh(body, sphere, new T.MeshStandardMaterial({map: beeStripes(stripe), roughness: .6, metalness: 0}), [0, .2, -.05], [.34, .42, .33]);
  abdomen.rotation.x = .18;
  const stinger = mesh(body, new T.ConeGeometry(.045, .12, 10), mat(LIMB, .6, 0), [0, -.2, -.16]); stinger.rotation.x = Math.PI * .82;
  ball(body, mat(THORAX, .95, 0), [0, .55, 0], [.25, .22, .24]);
  for (let i = 0; i < 9; i++) ball(body, mat(THORAX, .95, 0), [Math.cos(i * 2.4) * .2, .55 + Math.sin(i * 1.7) * .12, Math.sin(i * 2.4) * .19], .07); // fuzz
  if (apron) { const a = mesh(body, sphere, mat(0xf4f1e6, .8, 0), [0, .2, .05], [.31, .36, .31]); a.scale.z = .3; a.position.z = .26; }

  // head: big, round, pale; face marks sit just proud of the surface
  const head = new T.Group(); head.position.set(0, .72, .02); body.add(head);
  ball(head, mat(HEAD, .55, 0), [0, .27, 0], .32);
  ball(head, mat(0xf7a99a, .7, 0), [-.19, .19, .24], [.055, .04, .03]);
  ball(head, mat(0xf7a99a, .7, 0), [.19, .19, .24], [.055, .04, .03]);
  const eyes = [], pupils = [], browList = [];
  for (const s of [-1, 1]) {
    const e = new T.Group(); e.position.set(s * .11, .31, .26); head.add(e);
    ball(e, mat(0xffffff, .3, 0), [0, 0, 0], [.085, .11, .06]);
    const p = new T.Group(); e.add(p);
    ball(p, mat(0x1a1410, .3, 0), [0, -.01, .05], .048);
    ball(p, mat(0xffffff, .2, 0), [.016, .015, .085], .014);
    eyes.push(e); pupils.push(p);
    browList.push(rod(head, mat(LIMB, .7, 0), [s * .06, .45, .27], [s * .17, .47, .23], .016)); // brow
    const ant = new T.Group(); ant.position.set(s * .1, .55, .05); head.add(ant);
    rod(ant, mat(LIMB, .7, 0), [0, 0, 0], [s * .1, .22, .06], .014);
    ball(ant, mat(LIMB, .6, 0), [s * .1, .22, .06], .042);
  }
  const brows = browList, browBase = browList.map(b => b.position.y);
  const mouths = {
    smile: mesh(head, smile, mat(0x5a2a1a, .6, 0), [0, .15, .3]),
    grin: mesh(head, grin, mat(0x5a2a1a, .6, 0), [0, .16, .3]),
    open: mesh(head, sphere, mat(0x5a1a14, .6, 0), [0, .14, .29], [.07, .055, .03]),
    o: mesh(head, sphere, mat(0x5a1a14, .6, 0), [0, .14, .29], [.04, .045, .03]),
  };
  mouths.smile.rotation.z = Math.PI; mouths.grin.rotation.z = Math.PI;
  if (glasses) {
    for (const s of [-1, 1]) { const r = mesh(head, new T.TorusGeometry(.105, .014, 8, 24), mat(0x222a33, .4, .5), [s * .11, .31, .335]); }
    rod(head, mat(0x222a33, .4, .5), [-.01, .32, .34], [.01, .32, .34], .012);
    rod(head, mat(0x222a33, .4, .5), [-.215, .32, .33], [-.29, .33, .1], .01);
    rod(head, mat(0x222a33, .4, .5), [.215, .32, .33], [.29, .33, .1], .01);
  }
  const capGroup = new T.Group(); head.add(capGroup); capGroup.visible = false;
  if (cap) {
    mesh(capGroup, new T.CylinderGeometry(.24, .26, .13, 20), mat(0x1c1c26, .6, 0), [0, .55, 0]);
    box(capGroup, mat(0x1c1c26, .6, 0), [0, .63, 0], [.6, .035, .6]);
    ball(capGroup, mat(0xf2c230, .5, .2), [0, .655, 0], .03);
    rod(capGroup, mat(0xf2c230, .5, .2), [0, .655, 0], [.27, .65, .1], .012);
    rod(capGroup, mat(0xf2c230, .5, .2), [.27, .65, .1], [.28, .48, .11], .014);
    ball(capGroup, mat(0xf2c230, .5, .2), [.28, .46, .11], .03);
  }
  const hat = new T.Group(); head.add(hat); hat.visible = false;
  if (hardhat) {
    mesh(hat, new T.SphereGeometry(.3, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xffc21a, .4, .1), [0, .45, 0]);
    mesh(hat, new T.CylinderGeometry(.36, .36, .03, 24), mat(0xffc21a, .4, .1), [0, .46, .03]);
  }

  // wings on the thorax back: fore + hind pairs
  const wings = [];
  for (const s of [-1, 1]) for (const k of [0, 1]) {
    const w = new T.Group(); w.position.set(s * .1, .66 - k * .06, -.17); body.add(w);
    const m = mesh(w, sphere, wingMat, [s * (k ? .2 : .28), .05, 0], k ? [.2, .1, .02] : [.3, .14, .02]);
    m.rotation.z = s * (k ? -.25 : .15);
    m.renderOrder = 3 + wings.length * .01; wings.push({w, s, k});   // fixed order: overlapping wings never swap sort order
  }
  // arms (front legs): shoulder -> elbow -> mitten hand
  const arms = [-1, 1].map(s => {
    const sh = new T.Group(); sh.position.set(s * .2, .56, .06); body.add(sh);
    const upper = limb(sh, .2);
    const el = new T.Group(); el.position.y = -.2; upper.add(el);
    const fore = limb(el, .18);
    const hand = ball(fore, mat(LIMB, .6, 0), [0, -.2, 0], .058);
    return {sh, upper, el, fore, hand, s};
  });
  // middle legs: short, from the waist
  for (const s of [-1, 1]) { const m = limb(body, .14, .022); m.position.set(s * .2, .4, .02); m.rotation.z = s * 1.0; }
  // hind legs to small rounded shoes
  const legs = [-1, 1].map(s => {
    const hip = new T.Group(); hip.position.set(s * .12, .26, 0); root.add(hip);
    const thigh = limb(hip, .13);
    const knee = new T.Group(); knee.position.y = -.13; thigh.add(knee);
    limb(knee, .1);
    ball(knee, mat(0x3a2414, .6, 0), [0, -.12, .04], [.065, .04, .09]);
    return {hip, knee};
  });

  const state = {root, body, head, arms, legs, capGroup, hat};
  const v = new T.Vector3();
  return {
    root, name, head, body, capGroup, hat, arms,
    hand(side = 1) { return arms[side > 0 ? 1 : 0].hand.getWorldPosition(new T.Vector3()); },
    handGroup(side = 1) { return arms[side > 0 ? 1 : 0].fore; },
    update(t, p = {}) {
      root.visible = !p.hidden; if (p.hidden) return;
      root.position.set(p.x ?? 0, p.y ?? 0, p.z ?? 0);
      root.rotation.set(0, p.yaw ?? 0, p.roll ?? 0, 'YXZ');
      const fly = p.fly ?? 0, seed = hash(name.length, name.charCodeAt(0) | 0);
      const breathe = Math.sin(t * 2.4 + seed * 6) * .015;
      body.rotation.x = (p.pitch ?? 0) + breathe;
      body.position.y = .24 + (fly ? Math.sin(t * 9 + seed) * .03 : 0) + (p.hop ?? 0);
      head.rotation.set(p.nod ?? 0, p.look ?? 0, p.tilt ?? 0, 'YXZ');
      // deterministic blink: closed ~2 frames in a 3.4 s cycle
      const blink = ((t + seed * 3.4) % 3.4) < .085 || p.squint ? .12 : 1;
      for (const e of eyes) e.scale.y = blink * (p.wide ? 1.18 : 1);
      for (const q of pupils) q.position.set(p.gazeX ?? 0, p.gazeY ?? 0, 0);
      const mouth = p.mouth || 'smile';
      for (const [k, m] of Object.entries(mouths)) m.visible = k === mouth;
      brows.forEach((b, i) => { b.position.y = browBase[i] + (p.browUp ? .04 : 0); });
      capGroup.visible = !!p.cap; hat.visible = !!p.hardhat;
      if (p.capDrop !== undefined) capGroup.position.y = p.capDrop;
      // wings: folded on the back at rest, buzzing in flight (7.3 Hz pattern —
      // a non-integer fraction of 24 fps, so it never strobes to a standstill)
      for (const {w, s, k} of wings) {
        const beat = fly ? Math.sin((t * 7.3 + k * .25) * Math.PI * 2) : 0;
        w.rotation.set(0, s * (fly ? .5 : 1.25) - s * k * .1, s * (fly ? .9 * beat : -.15), 'XYZ');
      }
      // arms: [shoulder pitch, shoulder spread, elbow]
      const arm = (a, pose) => { a.sh.rotation.set(pose[0], 0, a.s * pose[1], 'ZXY'); a.el.rotation.x = -pose[2]; };
      arm(arms[0], p.armL || [fly ? -.5 : .1, .35, .4]);
      arm(arms[1], p.armR || [fly ? -.5 : .1, .35, .4]);
      // legs: walk cycle or dangle in flight
      const ph = p.walk ? Math.sin(p.walk * Math.PI * 2) : 0;
      legs.forEach((l, i) => {
        const swing = (i ? 1 : -1) * ph * .55;
        l.hip.rotation.x = fly ? .5 : -swing + (p.sit ? -1.4 : 0);
        l.knee.rotation.x = fly ? .4 : Math.max(0, swing) * .7 + (p.sit ? 1.4 : 0);
      });
    },
  };
}

/** Instanced worker crowd: abdomen, thorax, head, eyes, pupils, wings. */
export function swarm(parent, n, {seed = 1} = {}) {
  const group = new T.Group(); parent.add(group);
  const sphere = LOW;
  const parts = [
    {g: sphere, m: new T.MeshStandardMaterial({map: beeStripes(1), roughness: .6, metalness: 0}), local: [[0, .04, -.3], [.3, .28, .4], [-1.45, 0, 0]]},
    {g: sphere, m: mat(THORAX, .95, 0), local: [[0, .08, .06], [.22, .2, .22]]},
    {g: sphere, m: mat(HEAD, .55, 0), local: [[0, .12, .34], [.26, .25, .25]]},
    {g: sphere, m: mat(0xffffff, .3, 0), local: [[-.09, .2, .54], [.07, .09, .05]], extra: [[.09, .2, .54], [.07, .09, .05]]},
    {g: sphere, m: mat(0x1a1410, .3, 0), local: [[-.09, .2, .585], [.04, .04, .03]], extra: [[.09, .2, .585], [.04, .04, .03]]},
    {g: sphere, m: wingMat, local: [[-.22, .3, -.02], [.28, .02, .13]], wing: -1},
    {g: sphere, m: wingMat, local: [[.22, .3, -.02], [.28, .02, .13]], wing: 1},
  ];
  const meshes = parts.map(p => {
    const count = n * (p.extra ? 2 : 1);
    const im = new T.InstancedMesh(p.g, p.m, count); im.frustumCulled = false; im.count = 0;
    if (p.wing) im.renderOrder = 3;
    group.add(im); return im;
  });
  const M = new T.Matrix4(), B = new T.Matrix4(), L = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(),
    s = new T.Vector3(), pos = new T.Vector3(), x = new T.Vector3(), y = new T.Vector3(), z = new T.Vector3();
  const local = (spec, wing = 0) => {
    e.set(...(spec[2] || [0, 0, 0])); if (wing) e.set(0, 0, wing);
    return L.compose(new T.Vector3(...spec[0]), q.setFromEuler(e), s.set(...spec[1]));
  };
  let used = 0;
  return {
    group,
    begin() { used = 0; },
    /** p: world position (feet/belly), f: forward, u: up, wing: 0 folded … 1 buzzing, t for beat */
    add(p, f, u, {wing = 0, t = 0, size = 1} = {}) {
      if (used >= n) return;
      z.copy(f).normalize(); x.crossVectors(u, z).normalize(); y.crossVectors(z, x);
      B.makeBasis(x, y, z).setPosition(p); if (size !== 1) B.scale(s.set(size, size, size));
      const beat = wing ? Math.sin((t * 7.3 + used * .37) * Math.PI * 2) * .8 * wing : 0;
      parts.forEach((part, k) => {
        const im = meshes[k], w = part.wing;
        const folded = w ? w * (wing ? .25 + beat : -.05) : 0;
        if (w) { e.set(0, w * (wing ? 0 : .9), folded); L.compose(new T.Vector3(...part.local[0]), q.setFromEuler(e), s.set(...part.local[1])); }
        else local(part.local);
        im.setMatrixAt(part.extra ? used * 2 : used, M.multiplyMatrices(B, L));
        if (part.extra) im.setMatrixAt(used * 2 + 1, M.multiplyMatrices(B, local(part.extra)));
      });
      used++;
    },
    end() { meshes.forEach((im, k) => { im.count = used * (parts[k].extra ? 2 : 1); im.instanceMatrix.needsUpdate = true; }); },
  };
}
