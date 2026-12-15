// Office break room around the machine: tiled floor, painted back wall with posters, a water cooler,
// a coffee counter, a plant, a little table — enough layered dressing that every angle has depth.
import {T, mat, mesh, box, ball, rod, batch} from './kit.js';
import * as TX from './textures.js';
import {ROOM} from './layout.js';

export function buildRoom(scene) {
  const g = new T.Group(); g.name = 'room'; scene.add(g);
  const floor = mesh(g, new T.PlaneGeometry(ROOM.x1 - ROOM.x0 + 6, ROOM.z1 - ROOM.z0 + 6), new T.MeshStandardMaterial({map: TX.tile(), roughness: .55, metalness: 0}), [0, 0, (ROOM.z0 + ROOM.z1) / 2]);
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
  const wall = mesh(g, new T.PlaneGeometry(ROOM.x1 - ROOM.x0 + 6, ROOM.h + 1), new T.MeshStandardMaterial({map: TX.wallPaint(), roughness: .9}), [0, (ROOM.h + 1) / 2, ROOM.z0]);
  wall.receiveShadow = true;
  for (const x of [ROOM.x0 - 3, ROOM.x1 + 3]) { const w = mesh(g, new T.PlaneGeometry(ROOM.z1 - ROOM.z0 + 6, ROOM.h + 1), new T.MeshStandardMaterial({map: TX.wallPaint(), roughness: .9}), [x, (ROOM.h + 1) / 2, (ROOM.z0 + ROOM.z1) / 2]); w.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; }
  const stat = new T.Group(); g.add(stat);
  box(stat, mat(0x8a6a4a, .6, 0), [0, .05, ROOM.z0 + .015], [ROOM.x1 - ROOM.x0 + 6, .1, .03]);          // skirting
  box(stat, mat(0x3a5a7a, .7, 0), [0, 1.0, ROOM.z0 + .01], [ROOM.x1 - ROOM.x0 + 6, .06, .02]);          // dado stripe
  // posters
  const posters = [['BREAK ROOM', ['RELAX', 'RECHARGE', 'SNACK!'], '#2b6cb0', '#ffffff', -1.6], ['SAFETY', ['WASH HANDS', 'NO RUNNING', 'BE NICE'], '#f2c230', '#1e2630', 1.55], ['TEAM', ['FRIDAY', 'PIZZA', '12:30'], '#d84a3a', '#ffffff', 2.5]];
  for (const [title, lines, bg, ink, x] of posters) { mesh(g, new T.PlaneGeometry(.5, .68), new T.MeshStandardMaterial({map: TX.poster(title, lines, bg, ink), roughness: .8}), [x, 1.6, ROOM.z0 + .02]); box(stat, mat(0x2a2a2a, .5, .2), [x, 1.6, ROOM.z0 + .012], [.54, .72, .01]); }
  // water cooler (left)
  const wc = new T.Group(); g.add(wc); wc.position.set(-1.5, 0, ROOM.z0 + .35);
  box(wc, mat(0xe9edf2, .5, .1), [0, .5, 0], [.32, 1.0, .32]);
  mesh(wc, new T.CylinderGeometry(.13, .13, .38, 20), new T.MeshStandardMaterial({color: 0x7fc8ff, roughness: .05, transparent: true, opacity: .55}), [0, 1.2, 0]);
  box(wc, mat(0x2a7fd0, .4, .2), [-.06, .82, .165], [.03, .04, .03]); box(wc, mat(0xd8382a, .4, .2), [.06, .82, .165], [.03, .04, .03]);
  // coffee counter (right)
  const cc = new T.Group(); g.add(cc); cc.position.set(2.1, 0, ROOM.z0 + .35);
  box(cc, mat(0xf2ede4, .6, 0), [0, .45, 0], [1.6, .9, .6]); box(cc, mat(0x5a4a3a, .4, 0), [0, .92, 0], [1.66, .04, .64]);
  box(cc, mat(0x2a2f36, .4, .5), [-.4, 1.12, -.05], [.32, .36, .3]); box(cc, mat(0x111111, .2, .3), [-.4, 1.1, .101], [.18, .12, .005]);
  for (let i = 0; i < 3; i++) { mesh(cc, new T.CylinderGeometry(.04, .035, .1, 16), mat([0xd8382a, 0xffffff, 0x2b6cb0][i], .5, 0), [.1 + i * .14, .99, .1]); }
  // plant (far left) + table with chairs (front right)
  const pl = new T.Group(); g.add(pl); pl.position.set(-2.6, 0, ROOM.z0 + .5);
  mesh(pl, new T.CylinderGeometry(.2, .15, .4, 18), mat(0xc96a3a, .7, 0), [0, .2, 0]);
  for (let i = 0; i < 9; i++) ball(pl, mat(i % 2 ? 0x3c8a4a : 0x2f7a3e, .8, 0), [Math.cos(i * 2.1) * .18, .55 + (i % 3) * .2, Math.sin(i * 2.1) * .18], [.2, .22, .2]);
  const tb = new T.Group(); g.add(tb); tb.position.set(2.0, 0, 1.6);
  mesh(tb, new T.CylinderGeometry(.45, .45, .04, 32), mat(0xf2ede4, .5, 0), [0, .74, 0]); rod(tb, mat(0x3a3f48, .4, .6), [0, 0, 0], [0, .72, 0], .04);
  mesh(tb, new T.CylinderGeometry(.25, .25, .02, 24), mat(0x3a3f48, .4, .6), [0, .01, 0]);
  for (const a of [0, 2.2, 4.2]) { const c = new T.Group(); tb.add(c); c.position.set(Math.cos(a) * .7, 0, Math.sin(a) * .7); c.rotation.y = -a + Math.PI / 2;
    box(c, mat(0x2b6cb0, .6, 0), [0, .45, 0], [.4, .05, .4]); box(c, mat(0x2b6cb0, .6, 0), [0, .7, -.18], [.4, .45, .04]); for (const [x, z] of [[-.17, -.17], [.17, -.17], [-.17, .17], [.17, .17]]) rod(c, mat(0x3a3f48, .4, .6), [x, 0, z], [x, .44, z], .012); }
  batch(stat);
  // lights
  scene.add(new T.HemisphereLight(0xfff8ee, 0x8a7c6a, 1.05));
  scene.add(new T.AmbientLight(0xffffff, .16));
  const key = new T.DirectionalLight(0xfff2e0, 1.9); key.position.set(2.5, 5, 4.5); key.target.position.set(0, .9, -.4);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, {left: -2.4, right: 2.4, top: 2.6, bottom: -.6, near: 1, far: 14}); key.shadow.bias = -.0004; key.shadow.normalBias = .02;
  scene.add(key, key.target);
  const fill = new T.DirectionalLight(0xdfe8ff, .5); fill.position.set(-4, 3, 3); scene.add(fill);
  const rim = new T.DirectionalLight(0xffe6c8, .45); rim.position.set(0, 3, -6); scene.add(rim);
  scene.background = new T.Color(0xd9d2c4);
  return g;
}
