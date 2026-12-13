// The wider world: a summer meadow around one big oak. Ground, rolling hills,
// far tree lines, giant (bee-scale) wildflowers and grass, the oak's trunk,
// branch, side twigs and canopy, sky dome, sun and fog. Golden hour for the end.
import {T, mat, mesh, ball, rod, box, batch} from './kit.js';
import {bark, sky as skyTex} from './textures.js';
import {BRANCH, TRUNK, COMB, branchR} from './layout.js';
import {hash, mix, clamp} from '../direction/math.js';

const lowBall = new T.SphereGeometry(1, 8, 6);
const lball = (p, m, pos, size) => mesh(p, lowBall, m, pos, Array.isArray(size) ? size : [size, size, size]);
const scatter = (n, seed, f) => { for (let i = 0; i < n; i++) f(i, hash(i, 1, seed), hash(i, 2, seed), hash(i, 3, seed), hash(i, 4, seed)); };

function flower(parent, x, z, h, petalColor, seed) {
  const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
  const lean = (hash(seed, 9) - .5) * .25;
  const top = [Math.sin(lean) * h * .3, h, Math.cos(lean) * h * .1];
  rod(g, mat(0x4f8a34, .7, 0), [0, 0, 0], top, h * .018);
  for (const k of [.35, .6]) { const lf = lball(g, mat(0x5a9a3a, .7, 0), [top[0] * k + h * .05, h * k, 0], [h * .09, h * .012, h * .035]); lf.rotation.y = seed + k * 3; }
  const head = new T.Group(); head.position.set(...top); head.rotation.set(-.9 + hash(seed, 3) * .5, hash(seed, 4) * 6, 0); g.add(head);
  const pr = h * .07;
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const p = lball(head, mat(petalColor, .7, 0), [Math.cos(a) * pr * 1.4, 0, Math.sin(a) * pr * 1.4], [pr, pr * .14, pr * .45]); p.rotation.y = -a; }
  lball(head, mat(0xf2a91e, .9, 0), [0, pr * .12, 0], [pr * .75, pr * .35, pr * .75]);
}

export function buildMeadow(scene) {
  const group = new T.Group(); group.name = 'meadow'; scene.add(group);
  const statics = new T.Group(); group.add(statics);
  // sky dome + fog
  const dome = mesh(group, new T.SphereGeometry(11000, 32, 16), new T.MeshBasicMaterial({map: skyTex(), side: T.BackSide, fog: false, depthWrite: false}));
  dome.renderOrder = -2;
  scene.fog = new T.Fog(0xd6e6d2, 900, 9000);
  scene.background = new T.Color(0x9fd0f2);
  // ground
  const grassTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    g.fillStyle = '#6f9b46'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2200; i++) { g.fillStyle = `rgba(${60 + hash(i, 1) * 60},${110 + hash(i, 2) * 60},${30 + hash(i, 3) * 30},.55)`; g.fillRect(hash(i, 4) * 256, hash(i, 5) * 256, 2, 5); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(160, 160); return t; })();
  const ground = mesh(group, new T.CircleGeometry(10000, 64), new T.MeshStandardMaterial({map: grassTex, roughness: .95, metalness: 0}));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  // hills and far tree lines
  scatter(26, 11, (i, a, b, c, d) => {
    const ang = a * Math.PI * 2, r = 2600 + b * 4200;
    ball(statics, mat(mix(0, 1, c) > .5 ? 0x6f9a4a : 0x7ea655, .95, 0), [Math.cos(ang) * r, -60, Math.sin(ang) * r], [500 + c * 900, 160 + d * 260, 500 + d * 700]);
  });
  const trunkG = new T.CylinderGeometry(1, 1.3, 1, 7), crownG = new T.SphereGeometry(1, 12, 9);
  const farT = new T.InstancedMesh(trunkG, mat(0x5a4030, .9, 0), 160), farC = new T.InstancedMesh(crownG, mat(0x3f6e32, .9, 0), 320);
  const M = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), S = new T.Vector3();
  let ci = 0, ti = 0;
  scatter(160, 12, (i, a, b, c, d) => {
    const ang = a * Math.PI * 2, r = 1500 + b * 3200, x = Math.cos(ang) * r, z = Math.sin(ang) * r, h = 180 + c * 260;
    farT.setMatrixAt(ti++, M.compose(V.set(x, h * .3, z), Q.identity(), S.set(10 + c * 8, h * .6, 10 + c * 8)));
    for (const k of [0, 1]) farC.setMatrixAt(ci++, M.compose(V.set(x + (k - .5) * 40 * d, h * (.75 + k * .18), z), Q.identity(), S.set(80 + d * 50, 70 + c * 40, 80 + d * 50)));
  });
  farC.count = ci; farT.count = ti; group.add(farT, farC);
  // giant wildflowers + grass around the oak (bee scale: 1 unit ≈ 1.4 cm)
  const colors = [0xffffff, 0xf7d23a, 0xe86aa2, 0x9d7be0, 0xf08a3c];
  scatter(70, 13, (i, a, b, c, d) => {
    const ang = a * Math.PI * 2, r = 40 + b * 260;
    flower(statics, Math.cos(ang) * r + 10, Math.sin(ang) * r + 30, 28 + c * 40, colors[Math.floor(d * 5)], i);
  });
  const tuftG = new T.ConeGeometry(1.4, 1, 4, 1, true);
  const tufts = new T.InstancedMesh(tuftG, mat(0x5c8f3a, .9, 0), 2600);
  scatter(2600, 14, (i, a, b, c, d) => {
    const ang = a * Math.PI * 2, r = 12 + Math.sqrt(b) * 420;
    tufts.setMatrixAt(i, M.compose(V.set(Math.cos(ang) * r + 10, 6 + c * 8, Math.sin(ang) * r + 20), Q.setFromAxisAngle(V.clone().set(0, 1, 0), d * 6), S.set(1 + d, 12 + c * 16, 1 + d)));
  });
  group.add(tufts);

  // ------------------------------------------------------------ the oak
  const barkMat = new T.MeshStandardMaterial({map: bark(), roughness: .95, metalness: 0});
  const trunk = mesh(group, new T.CylinderGeometry(TRUNK.r * .78, TRUNK.r, TRUNK.h, 20, 1), barkMat, [TRUNK.x, TRUNK.h / 2, TRUNK.z]);
  trunk.castShadow = true;
  for (let i = 0; i < 5; i++) { const a = i * 1.26; const root = mesh(group, new T.ConeGeometry(4, 26, 8), barkMat, [TRUNK.x + Math.cos(a) * 9, 6, TRUNK.z + Math.sin(a) * 9]); root.rotation.set(Math.sin(a) * .9, 0, -Math.cos(a) * .9); }
  // the long branch (tapered), with a knot and twigs
  const len = BRANCH.x1 - BRANCH.x0;
  const branch = mesh(group, new T.CylinderGeometry(BRANCH.r1, BRANCH.r0, len, 22, 8), barkMat, [(BRANCH.x0 + BRANCH.x1) / 2, BRANCH.y, 0]);
  branch.rotation.z = Math.PI / 2; branch.castShadow = true; branch.receiveShadow = true;
  ball(group, barkMat, [BRANCH.x1, BRANCH.y, 0], BRANCH.r1);
  ball(group, barkMat, [-24, BRANCH.y - 2.6, 1.8], [1.6, 1.2, 1.4]);
  const leafMat = mat(0x4f9a38, .75, 0), leafDark = mat(0x3c7c2c, .8, 0);
  const twig = (from, to, r, leaves = 6, seed = 1) => {
    rod(statics, mat(0x5a4030, .9, 0), from, to, r);
    for (let i = 0; i < leaves; i++) {
      const u = .35 + .65 * i / leaves, p = from.map((v, k) => v + (to[k] - v) * u);
      const lf = lball(statics, i % 2 ? leafMat : leafDark, [p[0] + (hash(i, seed) - .5) * 3, p[1] + (hash(i, seed + 1) - .5) * 2, p[2] + (hash(i, seed + 2) - .5) * 3], [3.2, .25, 1.6]);
      lf.rotation.set(hash(i, seed + 3) - .5, hash(i, seed + 4) * 6, hash(i, seed + 5) - .5);
    }
  };
  twig([-30, 234, 2], [-26, 252, 14], .7, 8, 3);
  twig([48, 233, -1], [62, 222, 16], .6, 9, 5);
  twig([56, 234, 1], [66, 252, -10], .6, 8, 7);
  twig([-50, 235, -2], [-44, 258, -16], .8, 9, 9);
  twig([30, 234, -2], [28, 260, -18], .6, 8, 11);
  // canopy: big clustered leaf masses high above, sun through the gaps
  scatter(46, 15, (i, a, b, c, d) => {
    const x = -90 + a * 200, y = 268 + b * 110, z = -70 + c * 110;
    const r = 18 + d * 26;
    ball(statics, d > .5 ? leafMat : leafDark, [x, y, z], [r, r * .7, r]);
  });
  // branch-top moss / lichen patches for texture under the boardwalk ends
  scatter(30, 16, (i, a, b, c) => { const x = BRANCH.x0 + 10 + a * (len - 20); ball(statics, mat(0x7c9a4a, .95, 0), [x, BRANCH.y + branchR(x) * (.6 + b * .3), (c - .5) * 3], [1.2, .3, .9]); });
  batch(statics);

  // ------------------------------------------------------------ light
  const hemi = new T.HemisphereLight(0xdcefff, 0x6a7a3a, 1.05); group.add(hemi);
  const sun = new T.DirectionalLight(0xfff1d0, 2.4); sun.position.set(80, 360, 160); sun.target.position.set(0, 215, 0);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {left: -70, right: 70, top: 50, bottom: -50, near: 50, far: 500}); sun.shadow.bias = -.0004; sun.shadow.normalBias = .04;
  group.add(sun, sun.target);
  const fill = new T.DirectionalLight(0xffd9a0, .55); fill.position.set(-120, 240, 220); fill.target.position.set(10, 210, 0); group.add(fill, fill.target);
  const sunDisc = mesh(group, new T.SphereGeometry(160, 16, 12), new T.MeshBasicMaterial({color: 0xfff6d8, fog: false}), [1600, 2600, -7200]);

  const day = {sun: new T.Color(0xfff1d0), gold: new T.Color(0xff9238), hemiSky: new T.Color(0xdcefff), hemiGold: new T.Color(0xffb878), fog: new T.Color(0xd6e6d2), fogGold: new T.Color(0xf2b070)};
  return {
    group, stats: {flowers: 70, grassTufts: 2600, farTrees: 160},
    update(state) {
      const g = clamp(state.env?.golden || 0);
      sun.color.copy(day.sun).lerp(day.gold, g); sun.intensity = 2.4 - .5 * g;
      hemi.color.copy(day.hemiSky).lerp(day.hemiGold, g);
      scene.fog.color.copy(day.fog).lerp(day.fogGold, g);
      dome.material.color.setRGB(1, 1 - .2 * g, 1 - .52 * g);
      fill.color.setRGB(1, .85 - .12 * g, .63 - .2 * g); hemi.groundColor.setRGB(.42 + .12 * g, .48 - .04 * g, .23 - .03 * g);
      sun.position.set(80 + 120 * g, 360 - 150 * g, 160);
      sunDisc.position.set(1600, 2600 - 1700 * g, -7200);
    },
  };
}
