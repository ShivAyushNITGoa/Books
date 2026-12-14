// One elevator entrance + car. Local frame: x across the doorway (0 = centre),
// y up from the sill, z out of the wall (lobby z > 0, car z < 0).
// Parts: surround + jambs + head trim, threshold sill, two centre-opening leaves
// (brushed steel, or brass for the vintage car), light-curtain edge strips with
// LED dots, the visualised infrared beams (+ diagonals and sheet for a light
// curtain), the car interior, the header (display, fade-to-glass cover, door
// operator: track, hangers, rollers, belt, pulleys, motor, controller) and the
// cartoon face (eyes + brows on the header; the door gap is the mouth).
import {T, mat, mesh, box, ball, rod, batch} from './kit.js';
import {DOOR, HEADER, beamHeights} from './layout.js';
import * as TX from './textures.js';
import {doorOpen} from '../story/doors.js';

const W = DOOR.w, H = DOOR.h, LZ = DOOR.leafZ, LEAF = W / 2 + .02;
const unitCyl = new T.CylinderGeometry(1, 1, 1, 8, 1, true).rotateZ(Math.PI / 2);   // along x, length 1
const glowSphere = new T.SphereGeometry(1, 12, 8);

function faceBox(parent, size, pos, sideMat, frontMat) {   // box whose +z face carries its own material (no decal layers)
  const m = [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat];
  return mesh(parent, new T.BoxGeometry(...size), m, pos);
}
const displayMats = new Map();
function displayMat(text, color = '#ffb347') {
  const k = text + color; if (displayMats.has(k)) return displayMats.get(k);
  const tex = TX.canvasTex('disp' + k, 256, 96, (g, w, h) => {
    g.fillStyle = '#0d1114'; g.fillRect(0, 0, w, h);
    g.fillStyle = color; g.font = `bold 66px ${TX.FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 3);
  });
  const m = new T.MeshBasicMaterial({map: tex, toneMapped: false}); displayMats.set(k, m); return m;
}
const ctrlMats = new Map();
function controllerMat(text) {
  if (ctrlMats.has(text)) return ctrlMats.get(text);
  const col = {OK: '#5dff9a', STOP: '#ff5a4a', REOPEN: '#ffd24a', SENSE: '#7fd8ff'}[text] || '#ffffff';
  const tex = TX.canvasTex('ctrl' + text, 256, 128, (g, w, h) => {
    g.fillStyle = '#0b1a12'; g.fillRect(0, 0, w, h); g.strokeStyle = col; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = col; g.font = `bold 54px ${TX.FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 2);
  });
  const m = new T.MeshBasicMaterial({map: tex, toneMapped: false}); ctrlMats.set(text, m); return m;
}

export function buildElevator(scene, e) {
  const vintage = e.style === 'vintage';
  const group = new T.Group(); group.name = 'elevator-' + e.id; group.position.set(e.x, 0, 0); scene.add(group);
  const statics = new T.Group(); group.add(statics);
  const trimM = vintage ? mat(0xc9a24e, .35, .75) : mat(0xaeb5bb, .3, .8);
  const darkM = mat(0x23282d, .5, .3);
  const wallTex = vintage ? TX.walnut() : TX.wallPanel();
  const surroundM = new T.MeshStandardMaterial({map: wallTex, roughness: vintage ? .55 : .8, metalness: 0});

  // ── surround (wall skin beside and above the opening, flush with the lobby wall z ∈ [-.05, 0])
  for (const s of [-1, 1]) mesh(statics, new T.BoxGeometry(.35, HEADER.y0, .05), surroundM, [s * (W / 2 + .175), HEADER.y0 / 2, -.025]);
  // jambs + head trim (front faces at z .04 / .045, inner faces 1 cm inside the opening)
  const jw = vintage ? .2 : .12;
  for (const s of [-1, 1]) box(statics, trimM, [s * (W / 2 - .01 + jw / 2), (H + .11) / 2, -.005], [jw, H + .11, .09]);
  box(statics, trimM, [0, H + .06, -.0025], [W + 2 * jw - .02, .12, .095]);
  if (vintage) {   // stepped art-deco frame, keystone and fluted pilasters
    for (const s of [-1, 1]) { box(statics, mat(0x8a6a2e, .4, .7), [s * (W / 2 + .26), 1.2, .0], [.06, 2.4, .11]);
      for (let k = 0; k < 3; k++) rod(statics, mat(0xe0c070, .3, .8), [s * (W / 2 + .1 + k * .05), .05, .05], [s * (W / 2 + .1 + k * .05), H - .05, .05], .012); }
    box(statics, mat(0x8a6a2e, .4, .7), [0, H + .19, .005], [W + .62, .1, .1]);
    const key = mesh(statics, new T.CylinderGeometry(.09, .13, .14, 4), trimM, [0, H + .3, .03]); key.rotation.y = Math.PI / 4;
  }
  // door throat: linings in front of and behind the leaf slot (leaves run between z -.085 and -.16)
  const throatM = vintage ? mat(0x8a6a2e, .45, .6) : mat(0x8d959b, .4, .6);
  for (const s of [-1, 1]) { box(statics, throatM, [s * (W / 2 + .01), H / 2, -.0675], [.02, H, .035]); box(statics, throatM, [s * (W / 2 + .01), H / 2, -.25], [.02, H, .18]); }
  box(statics, throatM, [0, H + .06, -.0675], [W + .04, .12, .035]); box(statics, throatM, [0, H + .06, -.25], [W + .04, .12, .18]);
  // threshold sill (grooved aluminium), sunk 1 cm into the floor so no face is coplanar with it
  // (two broad, low-contrast grooves + a matte top: thin dark slats at grazing angles shimmered)
  box(statics, vintage ? mat(0xb08a3c, .55, .6) : mat(0xc3c8cc, .55, .7), [0, .001, -.05], [W + .12, .022, .24]);
  for (let k = 0; k < 2; k++) box(statics, vintage ? mat(0x8e6e30, .6, .5) : mat(0x9aa1a6, .6, .55), [0, .0125, -.115 + k * .09], [W + .06, .005, .035]);

  // ── car interior
  const car = new T.Group(); group.add(car);
  const cw = DOOR.carW, cd = DOOR.carDepth, ch = DOOR.carH, z0 = -.36, z1 = z0 - cd;
  const carWallM = vintage ? new T.MeshStandardMaterial({map: TX.walnut(), roughness: .6, metalness: 0})
    : new T.MeshStandardMaterial({map: TX.brushed(), roughness: .35, metalness: .55, color: 0xe8ecef});
  box(car, new T.MeshStandardMaterial({map: TX.carFloor(vintage), roughness: vintage ? .9 : .7, metalness: vintage ? 0 : .1}), [0, -.015, (z0 + z1) / 2], [cw, .04, cd]);   // floor (top at .005)
  mesh(car, new T.BoxGeometry(cw, ch, .05), carWallM, [0, ch / 2, z1 - .025]);                                          // back
  for (const s of [-1, 1]) mesh(car, new T.BoxGeometry(.05, ch, cd), carWallM, [s * (cw / 2 + .025), ch / 2, (z0 + z1) / 2]);
  box(car, mat(0xe9e6df, .8, 0), [0, ch + .03, (z0 + z1) / 2], [cw + .1, .06, cd + .1]);                               // ceiling
  box(car, new T.MeshStandardMaterial({color: 0xfff6e4, emissive: vintage ? 0xffcf8a : 0xfff2dc, emissiveIntensity: .9}), [0, ch - .04, (z0 + z1) / 2], [cw * .62, .03, cd * .6]);
  for (const s of [-1, 1]) box(car, carWallM, [s * (W / 2 + (cw / 2 - W / 2) / 2 + .01), ch / 2, z0 + .02], [cw / 2 - W / 2 - .02, ch, .04]);  // front returns
  box(car, carWallM, [0, (H + ch) / 2 + .06, z0 + .02], [W + .04, ch - H - .12, .04]);
  rod(car, vintage ? mat(0xd9b664, .3, .8) : mat(0xc9ced2, .25, .9), [-cw / 2 + .1, .92, z1 + .09], [cw / 2 - .1, .92, z1 + .09], .022);
  for (const x of [-cw / 2 + .1, cw / 2 - .1]) rod(car, mat(0x8a8f94, .3, .8), [x, .92, z1 + .09], [x, .92, z1 + .005], .015);
  const panelTex = vintage ? null : TX.carPanelModern();
  const panel = faceBox(car, [.26, .64, .03], [0, 1.15, 0], mat(0x8a9298, .4, .6),
    new T.MeshStandardMaterial({map: panelTex || TX.carPanel(false), roughness: .45, metalness: .2}));
  panel.position.set(cw / 2 - .015, 1.15, z0 - .55); panel.rotation.y = -Math.PI / 2;
  // car detail: kick plates, side handrails, corner trims, ceiling light frame, CCTV dome, capacity plate, mirror (modern)
  const kickM = vintage ? mat(0x8a6a2e, .4, .7) : mat(0x6d757b, .35, .75);
  box(car, kickM, [0, .075, z1 + .02], [cw - .02, .15, .04]);
  for (const s of [-1, 1]) {
    box(car, kickM, [s * (cw / 2 - .02), .075, (z0 + z1) / 2], [.04, .15, cd - .04]);
    rod(car, vintage ? mat(0xd9b664, .3, .8) : mat(0xc9ced2, .25, .9), [s * (cw / 2 - .09), .92, z0 - .45], [s * (cw / 2 - .09), .92, z1 + .2], .02);
    for (const z of [z0 - .45, z1 + .2]) rod(car, mat(0x8a8f94, .3, .8), [s * (cw / 2 - .09), .92, z], [s * (cw / 2 - .005), .92, z], .013);
    box(car, trimM, [s * (cw / 2 - .015), ch / 2, z1 + .015], [.03, ch, .03]);
  }
  for (const [x, z, w, d] of [[0, (z0 + z1) / 2 + cd * .3 + .02, cw * .62 + .08, .04], [0, (z0 + z1) / 2 - cd * .3 - .02, cw * .62 + .08, .04]]) box(car, trimM, [x, ch - .045, z], [w, .03, d]);
  for (const s of [-1, 1]) box(car, trimM, [s * (cw * .31 + .02), ch - .045, (z0 + z1) / 2], [.04, .03, cd * .6 + .08]);
  ball(car, mat(0x15181b, .2, .3), [-cw / 2 + .16, ch - .02, z1 + .16], [.06, .05, .06]);
  box(car, mat(0xe9e6df, .6, 0), [-cw / 2 + .16, ch + .0, z1 + .16], [.1, .02, .1]);
  const plate = faceBox(car, [.22, .11, .03], [0, 0, 0], trimM, new T.MeshStandardMaterial({map: TX.capacityPlate(vintage), roughness: .4, metalness: .3}));
  plate.position.set(cw / 2 - .015, 1.62, z0 - .55); plate.rotation.y = -Math.PI / 2;
  if (!vintage) {
    const mirror = box(car, new T.MeshStandardMaterial({map: TX.mirrorSheen(), color: 0xdfe6ea, roughness: .12, metalness: 1, envMap: scene.environment || null, envMapIntensity: 1.1}), [0, 1.62, z1 + .015], [cw * .66, .95, .03]);
    mirror.name = 'mirror';
    box(car, trimM, [0, 1.62 + .49, z1 + .02], [cw * .66 + .04, .03, .04]); box(car, trimM, [0, 1.62 - .49, z1 + .02], [cw * .66 + .04, .03, .04]);
  }
  if (vintage) { // brass ceiling lamp + fold-down seat
    ball(car, new T.MeshStandardMaterial({color: 0xfff0c8, emissive: 0xffc870, emissiveIntensity: 1.1}), [0, ch - .2, (z0 + z1) / 2], [.12, .1, .12]);
    box(car, mat(0x7a4a2a, .7, 0), [-cw / 2 + .2, .5, z1 + .5], [.32, .05, .5]);
  }

  // ── leaves
  const leafM = vintage ? new T.MeshStandardMaterial({map: TX.brassDeco(), roughness: .32, metalness: .7})
    : new T.MeshStandardMaterial({map: TX.brushed(), roughness: .3, metalness: .7, color: 0xf2f5f7});
  const leaves = [-1, 1].map(s => {
    const g = new T.Group(); group.add(g);
    mesh(g, new T.BoxGeometry(LEAF, H, .04), leafM, [0, H / 2, 0]);
    // hanger plate + two rollers riding the track (up inside the header)
    box(g, mat(0x5c646b, .5, .6), [0, H + .085, -.025], [LEAF * .8, .17, .012]);
    for (const dx of [-.18, .18]) { const r = mesh(g, new T.CylinderGeometry(.03, .03, .025, 12), mat(0x30363b, .4, .4), [dx, H + .16, -.04]); r.rotation.x = Math.PI / 2; }
    return {g, s};
  });
  // light-curtain edge strips + LED dots (modern); rubber safety edge (vintage)
  const heights = beamHeights(e);
  const stripM = new T.MeshStandardMaterial({color: 0x15191c, roughness: .4, metalness: .2, emissive: 0x2ad4ff, emissiveIntensity: 0});
  const ledM = new T.MeshBasicMaterial({color: 0xff4a3a, toneMapped: false});
  let rubber = null, edgeLamp = null;
  for (const L of leaves) {
    const edgeX = -L.s * (LEAF / 2);          // leading edge in leaf-local x
    if (!vintage) {
      // strip ends 6 mm past the leaf edge (leaves stop 12 mm apart, strips meet), front 8 mm proud of the leaf
      box(L.g, stripM, [edgeX + L.s * .0105, 1.08, 0], [.033, 2.06, .056]);
      for (const y of heights) ball(L.g, ledM, [edgeX + L.s * .004, y, .03], [.006, .009, .006]);
    } else if (L.s < 0) {
      const rg = new T.Group(); L.g.add(rg); rg.position.set(edgeX, 0, 0);
      rubber = mesh(rg, new T.CylinderGeometry(.024, .024, 2.12, 12), mat(0x1c1c1e, .85, 0), [.022, 1.1, 0]);
      edgeLamp = ball(L.g, new T.MeshStandardMaterial({color: 0x551111, emissive: 0xff2a1a, emissiveIntensity: 0}), [edgeX - .06, 2.2, .03], [.02, .02, .01]);
    }
  }

  // ── beams (visualised infrared): core + glow per beam, spark at the hit point
  const coreM = new T.MeshBasicMaterial({color: 0xff3a3a, toneMapped: false, transparent: true, opacity: 1, depthWrite: false});
  const glowM = new T.MeshBasicMaterial({color: 0xff5040, toneMapped: false, transparent: true, opacity: .28, blending: T.AdditiveBlending, depthWrite: false});
  const hitM = new T.MeshBasicMaterial({color: 0xffd060, toneMapped: false, transparent: true, opacity: .95, blending: T.AdditiveBlending, depthWrite: false});
  const sheetM = new T.MeshBasicMaterial({color: 0xff4030, toneMapped: false, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide});
  const beams = [];
  const beamGroup = new T.Group(); group.add(beamGroup);
  const ringGeo = new T.RingGeometry(.78, 1, 24).rotateY(Math.PI / 2);   // faces along the beam (x)
  const addBeam = (yL, yR) => {
    const core = mesh(beamGroup, unitCyl, coreM), glow = mesh(beamGroup, unitCyl, glowM), hit = mesh(beamGroup, glowSphere, hitM);
    const ringM = new T.MeshBasicMaterial({color: 0xffc860, toneMapped: false, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide});
    const ring = mesh(beamGroup, ringGeo, ringM); ring.visible = false;
    core.renderOrder = 5; glow.renderOrder = 6; hit.renderOrder = 7; ring.renderOrder = 7;
    beams.push({yL, yR, core, glow, hit, ring, ringM, since: null});
  };
  for (const y of heights) addBeam(y, y);
  if (e.curtain) for (let i = 0; i + 6 < heights.length; i += 4) { addBeam(heights[i], heights[i + 6]); addBeam(heights[i + 6], heights[i]); }
  const sheet = mesh(beamGroup, new T.PlaneGeometry(1, 1.9), sheetM, [0, 1.05, LZ]); sheet.renderOrder = 4;

  // ── header: display / dial, cover (fades to glass on operator cars), cavity + door operator
  const coverM = new T.MeshStandardMaterial({map: wallTex, roughness: .8, metalness: 0, transparent: true, opacity: 1});
  const cover = mesh(group, new T.BoxGeometry(W + .7, HEADER.y1 - HEADER.y0, .05), coverM, [0, (HEADER.y0 + HEADER.y1) / 2, -.025]);
  let display = null, needle = null;
  if (!vintage) display = faceBox(group, [.5, .16, .05], [0, 2.62, .025], darkM, displayMat('L'));
  else {
    const dial = mesh(group, new T.CircleGeometry(.3, 32, 0, Math.PI), new T.MeshStandardMaterial({map: TX.canvasTex('dial', 256, 128, (g, w, h) => {
      g.fillStyle = '#f2e6c4'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a2a14'; g.font = `bold 22px ${TX.FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      ['L', '1', '2', '3', '4', '5', '6'].forEach((n, i) => { const a = Math.PI - i * Math.PI / 6; g.fillText(n, w / 2 + Math.cos(a) * 100, h - 6 - Math.sin(a) * 100); });
    }), roughness: .5, metalness: .1}), [0, 2.66, .03]);
    dial.geometry.attributes.uv && dial.geometry.attributes.uv.array.forEach((v, i, a) => { if (i % 2) a[i] = v * 2 - 1 < 0 ? 0 : v * 2 - 1; });
    mesh(group, new T.TorusGeometry(.3, .022, 6, 32, Math.PI), trimM, [0, 2.66, .035]);
    needle = new T.Group(); group.add(needle); needle.position.set(0, 2.66, .06);
    box(needle, mat(0x2a1c10, .5, .3), [0, .12, 0], [.012, .24, .01]); ball(needle, trimM, [0, 0, 0], [.03, .03, .02]);
  }
  const ops = {};
  if (e.operator) {
    const cav = new T.Group(); group.add(cav);
    const cz = -.17;
    box(cav, mat(0x2b3036, .8, .1), [0, (HEADER.y0 + HEADER.y1) / 2, -.31], [W + .7, HEADER.y1 - HEADER.y0, .02]);         // cavity back
    box(cav, mat(0x9aa2a8, .35, .7), [0, HEADER.y0 + .05, cz + .02], [W + 1.3, .04, .05]);                                 // track rail
    for (const s of [-1, 1]) { const p = mesh(cav, new T.CylinderGeometry(.06, .06, .04, 20), mat(0xc9ced2, .3, .8), [s * .78, 2.78, cz - .03]); p.rotation.x = Math.PI / 2; ops['pulley' + s] = p;
      box(p, mat(0x4a5258, .5, .5), [0, .025, .035], [.1, .012, .012]); }                                                    // spoke mark (shows rotation)
    box(cav, mat(0x1d2124, .9, 0), [0, 2.84, cz - .03], [1.56, .012, .03]);                                                  // belt top run
    box(cav, mat(0x1d2124, .9, 0), [0, 2.72, cz - .03], [1.56, .012, .03]);                                                  // belt bottom run
    const motor = mesh(cav, new T.CylinderGeometry(.085, .085, .2, 18), mat(0x2f6fb3, .45, .4), [.78, 2.78, cz - .15]); motor.rotation.x = Math.PI / 2;
    for (let k = 0; k < 6; k++) { const f = mesh(cav, new T.BoxGeometry(.012, .02, .18), mat(0x24578c, .5, .4), [.78 + Math.cos(k) * .09, 2.78 + Math.sin(k) * .09, cz - .15]); }
    const ctrl = new T.Group(); cav.add(ctrl); ctrl.position.set(-.48, 2.8, cz - .06);
    box(ctrl, mat(0x2e7d4f, .5, .3), [0, 0, 0], [.34, .3, .1]);
    ops.screen = faceBox(ctrl, [.24, .12, .02], [0, .04, .055], darkM, controllerMat('OK'));
    ops.led = ball(ctrl, new T.MeshStandardMaterial({color: 0x113311, emissive: 0x30ff70, emissiveIntensity: 1}), [.12, -.09, .055], [.018, .018, .01]);
    for (const y of [-.06, -.1]) rod(ctrl, mat(0xd8452f, .6, 0), [-.1, y, .02], [-.4, y + .05, .0], .008);                   // wires to the motor side
    ops.clampL = box(cav, mat(0xe0b040, .5, .4), [0, 2.72, cz - .01], [.05, .05, .03]);
    ops.clampR = box(cav, mat(0xe0b040, .5, .4), [0, 2.84, cz - .01], [.05, .05, .03]);
    ops.ctrl = ctrl;
  }
  // cartoon face on the header: eyes + brows (pop out on gag beats)
  const face = new T.Group(); group.add(face); face.position.set(0, vintage ? 2.8 : 2.62, vintage ? .1 : .05);
  const eyes = [-1, 1].map(s => {
    const g = new T.Group(); face.add(g); g.position.x = s * .24;
    ball(g, mat(0xfbfaf6, .4, 0), [0, 0, 0], [.105, .12, .05]);
    const iris = new T.Group(); g.add(iris);
    ball(iris, mat(0x2b3a55, .4, 0), [0, 0, .035], [.055, .062, .025]);
    ball(iris, mat(0x0d0f12, .3, 0), [0, 0, .048], [.03, .034, .018]);
    ball(iris, new T.MeshBasicMaterial({color: 0xffffff}), [.016, .02, .062], [.009, .009, .005]);
    const heart = new T.Shape(); heart.moveTo(0, -.05); heart.bezierCurveTo(-.09, .0, -.05, .07, 0, .03); heart.bezierCurveTo(.05, .07, .09, .0, 0, -.05);
    const hm = mesh(g, new T.ExtrudeGeometry(heart, {depth: .02, bevelEnabled: false}), new T.MeshStandardMaterial({color: 0xff2e5a, emissive: 0xff2e5a, emissiveIntensity: .5}), [0, -.005, .045]);
    hm.scale.setScalar(1.25);
    const lid = mesh(g, new T.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(vintage ? 0x8a6a2e : 0x9aa2a8, .4, .5), [0, 0, 0], [.118, .135, .062]);
    const brow = new T.Group(); g.add(brow); brow.position.set(0, .16, .03);
    box(brow, mat(0x2a2f36, .6, 0), [0, 0, 0], [.16, .028, .03]);
    return {g, iris, heart: hm, lid, brow, s};
  });
  face.visible = false;
  batch(statics); batch(car);

  return {
    e, group, leaves, beams, cover, coverM, display, needle, ops, face, eyes, rubber, edgeLamp, stripM, ledM, sheet, sheetM, panel,
    gap: t => W * doorOpen(e.id, t),
    /** ctx: {beams: 0..1, sweep: 0..1 (zip-in), sheet: 0..1, obstacles: [{x0,x1,y0,y1,z0,z1}] (local), cover: 0..1 glass,
     *  edgeGlow: 0..1, display: text, displayColor, eyes: {show, mode, lx, ly}, controller: 'OK'|'STOP'|'REOPEN', squeeze: 0..1, panelPress} */
    update(t, ctx = {}) {
      const o = doorOpen(e.id, t), half = W / 2 * o;
      for (const L of leaves) L.g.position.set(L.s * (half + LEAF / 2 + .006), 0, LZ);
      // beams
      const on = ctx.beams || 0, cam = ctx.cam || null, px = ctx.px || 0;
      beamGroup.visible = on > .01;
      const xL = -half + .02, xR = half - .02, span = xR - xL;
      let broken = 0;
      if (!beamGroup.visible) for (const b of beams) b.ring.visible = false;
      if (beamGroup.visible) {
        coreM.opacity = on * (e.curtain ? .7 : 1); glowM.opacity = (e.curtain ? .12 : .28) * on;
        beams.forEach((b, i) => {
          const y = (b.yL + b.yR) / 2;
          const zip = ctx.sweep == null ? 1 : Math.max(0, Math.min(1, ctx.sweep * (beams.length + 4) - i));
          let end = xL + span * zip, hit = false;
          if (span > .03) for (const ob of ctx.obstacles || []) {
            if (LZ < ob.z0 || LZ > ob.z1) continue;
            // y along the (possibly diagonal) beam at the obstacle's near side
            const u = Math.max(0, Math.min(1, (ob.x0 - xL) / span)), yy = b.yL + (b.yR - b.yL) * u;
            if (yy >= ob.y0 && yy <= ob.y1 && ob.x0 < end && ob.x1 > xL) { end = Math.max(xL, ob.x0); hit = true; }
          }
          const len = Math.max(.001, end - xL), yEnd = b.yL + (b.yR - b.yL) * (len / Math.max(.001, span));
          const ang = Math.atan2(yEnd - b.yL, len), L = Math.hypot(len, yEnd - b.yL);
          // anti-aliasing: never thinner than ~1.3 px on screen (sub-pixel beams crawl and flicker as the camera moves)
          const dist = cam ? Math.hypot(cam.x - (group.position.x + xL + len / 2), cam.y - (b.yL + yEnd) / 2, cam.z - LZ) : 0;
          const minR = dist * px * .65;
          for (const [m, r] of [[b.core, Math.max(.0055, minR)], [b.glow, Math.max(.02, minR * 3)]]) {
            m.visible = span > .03 && zip > 0; m.position.set(xL + len / 2, (b.yL + yEnd) / 2, LZ + .0); m.rotation.set(0, 0, ang); m.scale.set(L, r, r);
          }
          b.hit.visible = hit && b.core.visible; if (hit) { broken++; b.hit.position.set(end, yEnd, LZ); b.hit.scale.setScalar(.035 + .008 * Math.sin(t * 9 + i)); }
          // ripple ring where the body breaks the beam (pure function of t: phase-offset per beam, small and soft)
          b.ring.visible = hit && b.core.visible;
          if (b.ring.visible) { const u = (t * 1.4 + i * .23) % 1; b.ring.position.set(end, yEnd, LZ); b.ring.scale.setScalar(.035 + .06 * u); b.ringM.opacity = .55 * on * (1 - u) * Math.min(1, u * 8); }
        });
      }
      sheet.visible = (ctx.sheet || 0) > .01 && span > .05; sheetM.opacity = .12 * (ctx.sheet || 0); sheet.scale.x = span; sheet.position.x = (xL + xR) / 2;
      stripM.emissiveIntensity = (ctx.edgeGlow || 0) * 2.2 + (beamGroup.visible ? .25 * on : 0);
      ledM.color.setHex(broken ? 0xffd060 : 0xff4a3a);
      // cover glass + operator motion
      coverM.opacity = 1 - .86 * (ctx.cover || 0); coverM.depthWrite = coverM.opacity > .95;
      if (e.operator) {
        const turn = o * 9.5;
        ops['pulley-1'].rotation.y = turn; ops['pulley1'].rotation.y = turn;
        ops.clampL.position.x = -half * .9; ops.clampR.position.x = half * .9;
        const c = ctx.controller || 'OK';
        ops.screen.material[4] = controllerMat(c);
        ops.led.material.emissive.setHex(c === 'OK' ? 0x30ff70 : c === 'STOP' ? 0xff3020 : 0xffc020);
        ops.ctrl.scale.setScalar(1 + (ctx.ctrlPulse || 0) * .12);
      }
      if (display) display.material[4] = displayMat(ctx.display || 'L', ctx.displayColor || '#ffb347');
      if (needle) needle.rotation.z = ctx.needle ?? .6;
      // vintage rubber edge: squeezes against an obstacle when the gap is smaller than it
      if (rubber) { const sq = ctx.squeeze || 0; rubber.scale.x = 1 - .55 * sq; rubber.position.x = .022 - .01 * sq; edgeLamp.material.emissiveIntensity = sq > .5 ? 3 : 0; }
      // face
      const ey = ctx.eyes || {show: 0};
      face.visible = ey.show > .01;
      if (face.visible) {
        const pop = ey.show; face.scale.setScalar(Math.max(.001, pop * (1 + .12 * Math.sin(Math.min(1, pop) * Math.PI))));
        const mode = ey.mode || 'normal';
        for (const E of eyes) {
          E.iris.position.set((ey.lx || 0) * .035, (ey.ly || 0) * .03, 0);
          E.iris.visible = mode !== 'heart'; E.heart.visible = mode === 'heart';
          if (mode === 'heart') E.heart.scale.setScalar(1.2 + .15 * Math.sin(t * 12));
          const wide = mode === 'wide' ? 1.25 : 1, shut = mode === 'heart' ? 0 : (ey.blink || 0); E.g.scale.set(wide, wide * (1 - .92 * shut), 1);
          // lid: rotation.x = 0 covers the upper half; open lids roll back out of sight
          const lidCover = mode === 'bored' ? .55 : mode === 'squint' ? .7 : mode === 'angry' ? .3 : 0;
          E.lid.visible = lidCover > 0; E.lid.rotation.x = -Math.PI / 2 * (1 - lidCover) - .05;
          E.brow.rotation.z = mode === 'angry' ? E.s * -.45 : mode === 'bored' ? E.s * .12 : mode === 'wide' ? 0 : E.s * .08;
          E.brow.position.y = mode === 'wide' ? .2 : mode === 'bored' ? .09 : .16;
        }
      }
      if (ctx.panelPress != null && vintage) panel.material[4].map = TX.carPanel(!!ctx.panelPress);
      return {o, gap: 2 * half, broken};
    },
  };
}
