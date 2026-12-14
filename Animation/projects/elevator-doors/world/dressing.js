// Detail pass set dressing for the lobby: hall lanterns that light up when a car
// arrives (doors opening), fire-safety placards, braille jamb plates, framed
// inspection certificates, CCTV domes, smoke detectors, ceiling vents, a fire
// extinguisher cabinet, the building directory and a stairs sign.
// Flat signs are boxes whose +z face carries the texture (no decal layers); every
// front face stands at least 3 cm proud of the wall it hangs on.
import {T, mat, mesh, box, ball, rod, batch} from './kit.js';
import {ELEV, DOOR, CEIL_Y} from './layout.js';
import * as TX from './textures.js';
import {doorOpen} from '../story/doors.js';

function faceBox(parent, size, pos, sideMat, frontMat) { return mesh(parent, new T.BoxGeometry(...size), [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat], pos); }
const tri = (up) => { const s = new T.Shape(); const d = up ? 1 : -1; s.moveTo(0, .045 * d); s.lineTo(-.045, -.03 * d); s.lineTo(.045, -.03 * d); s.closePath(); return new T.ShapeGeometry(s); };

export function buildDressing(scene) {
  const group = new T.Group(); group.name = 'dressing'; scene.add(group);
  const statics = new T.Group(); group.add(statics);
  const lanterns = [];
  for (const e of Object.values(ELEV)) {
    const vintage = e.style === 'vintage', trim = vintage ? mat(0xc9a24e, .35, .75) : mat(0xaeb5bb, .3, .8);
    // hall lantern (up + down arrows) right of the number sign
    const L = new T.Group(); group.add(L); L.position.set(e.x + .42, 3.42, 0);
    box(L, trim, [0, 0, .02], [.16, .3, .04]);
    box(L, mat(0x14181b, .3, .2), [0, 0, .045], [.12, .26, .012]);
    const upM = new T.MeshStandardMaterial({color: 0x1a2a1e, emissive: 0x3cff7a, emissiveIntensity: .04});
    const dnM = new T.MeshStandardMaterial({color: 0x2a1a14, emissive: 0xff5a3a, emissiveIntensity: .04});
    mesh(L, tri(true), upM, [0, .06, .058]); mesh(L, tri(false), dnM, [0, -.06, .058]);
    lanterns.push({id: e.id, upM, dnM});
    // fire placard above the call station; certificate further along the wall
    const cx = e.x + (vintage ? 1.05 : .98);
    faceBox(statics, [.18, .24, .03], [cx, 1.62, .015], mat(0xd8d2c6, .5, 0), new T.MeshStandardMaterial({map: TX.firePlacard(), roughness: .5}));
    faceBox(statics, [.26, .34, .03], [e.x + 1.62, 1.55, .015], trim, new T.MeshStandardMaterial({map: TX.certificate(e.id), roughness: .55}));
    // braille floor plates on both jambs (jamb fronts at z = .04)
    const jw = vintage ? .2 : .12;
    for (const s of [-1, 1]) faceBox(statics, [.06, .09, .012], [e.x + s * (DOOR.w / 2 - .01 + jw / 2), 1.5, .046], trim, new T.MeshStandardMaterial({map: TX.braillePlate(vintage), roughness: .4, metalness: .2}));
  }
  // CCTV domes + smoke detectors + vents on the ceiling (3 cm below the tiles)
  const domeM = mat(0x15181b, .15, .4), baseM = mat(0xf1eee8, .5, 0);
  for (const [x, z] of [[2.0, 1.7], [-6.2, 2.2], [8.1, 1.8]]) {
    mesh(statics, new T.CylinderGeometry(.12, .12, .03, 20), baseM, [x, CEIL_Y - .015, z]);
    mesh(statics, new T.SphereGeometry(.095, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), domeM, [x, CEIL_Y - .03, z]);
  }
  for (const [x, z] of [[-1.0, 3.2], [4.0, 3.0], [11.0, 3.4], [-9.5, 3.1]]) {
    mesh(statics, new T.CylinderGeometry(.075, .085, .035, 18), baseM, [x, CEIL_Y - .0175, z]);
    ball(statics, mat(0xff3a2a, .4, 0), [x + .04, CEIL_Y - .036, z], [.008, .006, .008]);
  }
  for (const [x, z] of [[-3.0, 5.6], [6.5, 5.9], [12.5, 6.2]]) {
    box(statics, mat(0xdcd7cd, .7, .05), [x, CEIL_Y - .015, z], [.62, .03, .62]);
    for (let k = -2; k <= 2; k++) box(statics, mat(0x9f9a90, .7, .05), [x, CEIL_Y - .035, z + k * .1], [.54, .012, .03]);
  }
  // fire extinguisher cabinet (between the vintage wing and car A)
  const fx = new T.Group(); statics.add(fx); fx.position.set(-2.95, 1.05, 0);
  box(fx, mat(0xf4f1ea, .6, 0), [0, 0, .012], [.34, .6, .024]);
  for (const [x, y, w, h] of [[0, .29, .38, .04], [0, -.29, .38, .04], [-.17, 0, .04, .62], [.17, 0, .04, .62]]) box(fx, mat(0xc8261a, .45, .1), [x, y, .06], [w, h, .12]);
  mesh(fx, new T.CylinderGeometry(.065, .065, .36, 18), mat(0xd42a1c, .35, .2), [0, -.04, .07]);
  mesh(fx, new T.CylinderGeometry(.03, .04, .05, 12), mat(0x23282d, .4, .4), [0, .17, .07]);
  rod(fx, mat(0x23282d, .5, .2), [.02, .18, .07], [.09, .06, .1], .008);
  const glass = box(fx, new T.MeshStandardMaterial({color: 0xdfefff, roughness: .05, metalness: 0, transparent: true, opacity: .14, depthWrite: false}), [0, 0, .118], [.3, .54, .004]);
  glass.userData.keep = true;
  // building directory + stairs sign (right of car C)
  faceBox(statics, [.62, .82, .04], [15.65, 1.72, .02], mat(0xc9a24e, .35, .75), new T.MeshStandardMaterial({map: TX.directory(), roughness: .45}));
  faceBox(statics, [.62, .2, .04], [15.65, 2.52, .02], mat(0x1f6a3a, .5, .1), new T.MeshStandardMaterial({map: TX.sign('STAIRS →', {w: 512, h: 160, bg: '#1f6a3a', ink: '#f4efe2', size: 84, radius: 10}), roughness: .5}));
  batch(statics);

  return {group, stats: {dressing: statics.children.length},
    update(t) {
      for (const L of lanterns) {
        const o = doorOpen(L.id, t), lit = o > .03 ? 1 : 0;
        // arrival flash: brighter for the first instant the doors part
        L.upM.emissiveIntensity = .04 + lit * 2.0;
        L.dnM.emissiveIntensity = .04;
      }
    }};
}
