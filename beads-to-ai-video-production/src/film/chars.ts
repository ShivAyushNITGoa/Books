import * as THREE from "three";
import { M, shadowAll } from "./assets";
import { drawTex, texGlow, texPlain, texWood, texTerracotta } from "./tex";
import { mat, rng, clamp } from "./util";

/* ------------------------------------------------------------------ */
/* People                                                              */
/* ------------------------------------------------------------------ */
export type PersonOutfit =
  | "ancient"
  | "artisan"
  | "earlyModern"
  | "regency"
  | "victorian"
  | "industrial"
  | "formal"
  | "uniform"
  | "lab"
  | "cleanroom"
  | "casual"
  | "modern";
export type PersonLower = "bare" | "tunic" | "breeches" | "trousers" | "jeans" | "shorts" | "skirt" | "gown";
export type PersonHairStyle = "short" | "sidePart" | "long" | "shoulder" | "bun" | "bob" | "ponytail" | "curly" | "wig" | "receding";
export type PersonHat = "petasos" | "cap" | "flatcap" | "bowler" | "topHat" | "headband" | "scarf" | "hood" | "headphones" | "none";
export type PersonAccessory =
  | "belt" | "pouch" | "collar" | "cravat" | "tie" | "bowtie" | "waistcoat" | "buttons" | "lapels"
  | "glasses" | "earrings" | "necklace" | "brooch" | "badge" | "watch" | "bracelet" | "scarf"
  | "pocketSquare" | "stripes" | "headphones";

export interface PersonOpts {
  /** Legacy shorthand for the main garment colour. Prefer top/bottom for designed costumes. */
  tunic?: number;
  top?: number;
  bottom?: number;
  under?: number;
  trim?: number;
  accent?: number;
  stocking?: number;
  skin?: number;
  hair?: number;
  beard?: boolean;
  facialHair?: "beard" | "shortBeard" | "moustache" | "goatee" | "none";
  hat?: PersonHat;
  hatColor?: number;
  bald?: boolean;
  scale?: number;
  lod?: number;
  cloak?: number | null;
  female?: boolean;
  apron?: number | null;
  outfit?: PersonOutfit;
  lower?: PersonLower;
  sleeves?: "short" | "rolled" | "long";
  hairStyle?: PersonHairStyle;
  accessories?: PersonAccessory[];
  build?: "slim" | "average" | "broad" | "petite";
  age?: "young" | "adult" | "elder";
  shoe?: "sandals" | "shoes" | "boots" | "sneakers" | "heels";
  seed?: number;
}
export interface Person {
  group: THREE.Group;
  hips: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  armL: { s: THREE.Group; e: THREE.Group; hand: THREE.Mesh };
  armR: { s: THREE.Group; e: THREE.Group; hand: THREE.Mesh };
  legL: { h: THREE.Group; k: THREE.Group };
  legR: { h: THREE.Group; k: THREE.Group };
  walk(phase: number, amp?: number): void;
  idle(t: number): void;
}
function limb(r1: number, r2: number, len: number, m: THREE.Material, seg = 10) {
  const geo = new THREE.CylinderGeometry(r1, r2, len, seg);
  geo.translate(0, -len / 2, 0);
  const me = new THREE.Mesh(geo, m);
  return me;
}
function limbAt(parent: THREE.Object3D, y: number, r1: number, r2: number, len: number, m: THREE.Material, seg = 10) {
  const part = limb(r1, r2, len, m, seg);
  part.position.y = y;
  parent.add(part);
  return part;
}
const shade = (hex: number, f: number) => new THREE.Color(hex).multiplyScalar(f).getHex();
const has = (o: PersonOpts, a: PersonAccessory) => !!o.accessories?.includes(a);

export function makePerson(o: PersonOpts = {}): Person {
  const lod = o.lod ?? 1;
  const detail = lod >= 1;
  const seg = detail ? 16 : 10;
  const outfit: PersonOutfit = o.outfit ?? (o.apron ? "industrial" : "ancient");
  const female = !!o.female;
  const age = o.age ?? "adult";
  const build = o.build ?? (female ? "petite" : "average");
  const buildW = { slim: 0.9, average: 1, broad: 1.15, petite: 0.93 }[build];
  const topColor = o.top ?? o.tunic ?? (female ? 0x8a4a62 : 0xe8dcc0);
  const bottomColor = o.bottom ?? (outfit === "ancient" ? topColor : shade(topColor, 0.48));
  const accentColor = o.accent ?? o.trim ?? 0x8a3b2a;
  const underColor = o.under ?? 0xe9e2d2;
  const skinColor = o.skin ?? 0xc58b62;
  const cleanroom = outfit === "cleanroom";
  const skinM = M.skin(cleanroom ? 0xd8c8b8 : skinColor);
  const suitM = mat(0xe9edf0, { roughness: 0.72, map: texPlain(0xffffff, 17, [3, 3], 0.12) });
  const topM = cleanroom ? suitM : mat(0xffffff, { map: texPlain(0xffffff, Math.abs(topColor) % 13, [3, 3], 0.2), roughness: 0.94, side: THREE.DoubleSide });
  topM.color.setHex(cleanroom ? 0xe9edf0 : topColor);
  const bottomM = cleanroom ? suitM : mat(bottomColor, { map: texPlain(0xffffff, Math.abs(bottomColor) % 11, [3, 3], 0.18), roughness: 0.96, side: THREE.DoubleSide });
  const accentM = mat(accentColor, { roughness: 0.82, side: THREE.DoubleSide });
  const underM = mat(underColor, { roughness: 0.92 });
  const leatherM = mat(0x5a3a22, { roughness: 0.78 });
  const darkShoeM = mat(outfit === "modern" || outfit === "casual" ? shade(bottomColor, 0.55) : 0x2e2119, { roughness: 0.58 });
  let hairColor = o.hair ?? 0x2a1c14;
  if (age === "elder") hairColor = new THREE.Color(hairColor).lerp(new THREE.Color(0xb9b4aa), 0.55).getHex();
  const hairM = mat(hairColor, { roughness: 0.96, map: texPlain(0xffffff, Math.abs(hairColor) % 7, [2, 2], 0.3) });
  const phase = (o.seed ?? ((topColor ^ skinColor ^ bottomColor) % 997)) * 0.173;

  const lower: PersonLower = o.lower ?? (cleanroom || outfit === "formal" || outfit === "uniform" || outfit === "lab" || outfit === "modern"
    ? female && (outfit === "formal" || outfit === "uniform") ? "skirt" : "trousers"
    : outfit === "ancient" ? female ? "skirt" : "tunic"
    : outfit === "victorian" ? "gown"
    : outfit === "earlyModern" || outfit === "regency" ? female ? "gown" : "breeches"
    : outfit === "casual" ? female ? "skirt" : "trousers"
    : female ? "skirt" : "trousers");
  const sleeves = o.sleeves ?? (outfit === "ancient" ? "short" : outfit === "artisan" || outfit === "industrial" ? "rolled" : "long");
  const shoe = o.shoe ?? (cleanroom ? "boots" : outfit === "ancient" ? "sandals" : outfit === "industrial" || outfit === "artisan" ? "boots" : outfit === "modern" || outfit === "casual" ? "sneakers" : "shoes");
  const hairStyle: PersonHairStyle = o.hairStyle ?? (female ? outfit === "modern" || outfit === "casual" ? "bob" : "bun" : outfit === "earlyModern" ? "shoulder" : "sidePart");

  const g = new THREE.Group();
  const hips = new THREE.Group();
  const baseHipY = 0.92;
  hips.position.y = baseHipY;
  g.add(hips);
  const torso = new THREE.Group();
  hips.add(torso);

  /* ----- torso: profile changes with sex, build and period silhouette ----- */
  const coatLike = outfit === "earlyModern" || outfit === "regency" || outfit === "formal" || outfit === "uniform" || outfit === "lab";
  const isLab = outfit === "lab";
  const profRaw: [number, number][] = cleanroom
    ? [[0.27, -0.47], [0.25, -0.28], [0.21, -0.02], [0.2, 0.18], [0.21, 0.36], [0.18, 0.48], [0.09, 0.55], [0.055, 0.56]]
    : female
      ? [[0.235, -0.47], [0.205, -0.3], [0.145, -0.06], [0.135, 0.08], [0.175, 0.3], [0.155, 0.45], [0.082, 0.53], [0.05, 0.55]]
      : coatLike
        ? [[0.265, -0.47], [0.24, -0.3], [0.175, -0.05], [0.16, 0.1], [0.19, 0.31], [0.165, 0.46], [0.088, 0.53], [0.052, 0.55]]
        : [[0.255, -0.46], [0.225, -0.3], [0.165, -0.07], [0.15, 0.08], [0.175, 0.3], [0.158, 0.45], [0.085, 0.53], [0.05, 0.55]];
  const prof = profRaw.map(([x, y]) => new THREE.Vector2(x * buildW, y));
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof, seg), topM);
  body.scale.set(1.08, 1, 0.74);
  torso.add(body);
  // shoulder caps make the arm roots read as anatomy/clothing, not sticks in a vase
  for (const sx of [-1, 1]) {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.082, seg, Math.max(6, seg - 6)), topM);
    cap.scale.set(1.25 * buildW, 0.62, 0.78);
    cap.position.set(sx * 0.19 * buildW, 0.455, 0);
    torso.add(cap);
  }
  // pelvis / garment seat
  const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.19, seg, Math.max(6, seg - 6)), lower === "bare" || lower === "tunic" ? topM : bottomM);
  pelvis.scale.set(1.08 * buildW, 0.72, 0.76);
  pelvis.position.y = -0.39;
  torso.add(pelvis);

  if (lower === "skirt" || lower === "gown" || lower === "tunic") {
    const long = lower === "gown";
    const len = long ? 0.9 : lower === "skirt" ? (outfit === "ancient" ? 0.48 : 0.72) : 0.4;
    const flare = long ? 0.46 : lower === "skirt" ? 0.31 : 0.29;
    const pts = [[0.18 * buildW, 0.02], [0.2 * buildW, -len * 0.28], [flare * 0.82, -len * 0.68], [flare, -len]].map(([x, y]) => new THREE.Vector2(x, y));
    const skirt = new THREE.Mesh(new THREE.LatheGeometry(pts, seg), lower === "tunic" ? topM : bottomM);
    skirt.scale.set(1.05, 1, 0.78);
    skirt.position.y = -0.03;
    hips.add(skirt);
    if (long && detail) {
      const hem = new THREE.Mesh(new THREE.TorusGeometry(flare * 0.98, 0.008, 6, seg), accentM);
      hem.rotation.x = Math.PI / 2; hem.position.y = -len + 0.01; hem.scale.set(1.05, 0.78, 1); hips.add(hem);
    }
  }

  const waistY = 0.0;
  if (outfit === "ancient" || has(o, "belt")) {
    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.163 * buildW, outfit === "ancient" ? 0.02 : 0.014, 8, seg), outfit === "ancient" ? accentM : leatherM);
    belt.rotation.x = Math.PI / 2; belt.position.y = waistY; belt.scale.set(1.1, 0.75, 1); torso.add(belt);
    if (detail && has(o, "belt")) { const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.032, 0.008), mat(0xd8b25e, { metalness: 0.75, roughness: 0.3 })); buckle.position.set(0, waistY, 0.128); torso.add(buckle); }
  } else if (outfit !== "cleanroom") {
    const seam = new THREE.Mesh(new THREE.TorusGeometry(0.16 * buildW, 0.006, 6, seg), bottomM);
    seam.rotation.x = Math.PI / 2; seam.position.y = waistY - 0.02; seam.scale.set(1.1, 0.75, 1); torso.add(seam);
  }
  if (has(o, "pouch")) {
    const pouch = new THREE.Group(); pouch.position.set(0.18 * buildW, -0.08, 0.1); pouch.rotation.z = -0.08; torso.add(pouch);
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.055), leatherM); pouch.add(bag);
    const flap = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.05, 0.06), accentM); flap.position.y = 0.045; pouch.add(flap);
  }
  if (o.cloak) {
    const cl = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.31, 0.58, seg, 1, true, Math.PI * 0.58, Math.PI * 1.15), mat(o.cloak, { roughness: 0.96, side: THREE.DoubleSide, map: texPlain(0xffffff, Math.abs(o.cloak) % 9, [2, 2], 0.2) }));
    cl.position.set(0, 0.16, -0.015); cl.scale.z = 0.86; torso.add(cl);
    const clasp = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), mat(0xd8b25e, { metalness: 0.8, roughness: 0.25 }));
    clasp.position.set(0.09, 0.43, 0.13); torso.add(clasp);
  }
  if (o.apron) {
    const shape = new THREE.Shape();
    shape.moveTo(-0.11, 0.27); shape.lineTo(0.11, 0.27); shape.lineTo(0.18, -0.27); shape.lineTo(-0.18, -0.27); shape.closePath();
    const ap = new THREE.Mesh(new THREE.ShapeGeometry(shape), mat(o.apron, { roughness: 0.96, side: THREE.DoubleSide, map: texPlain(0xffffff, Math.abs(o.apron) % 7, [2, 2], 0.25) }));
    ap.position.set(0, -0.08, 0.142); ap.rotation.x = -0.035; torso.add(ap);
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.025, 0.008), mat(shade(o.apron, 0.72), { roughness: 0.9 }));
    strap.position.set(0, 0.075, 0.15); torso.add(strap);
    const neckStrap = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.006, 6, 16, Math.PI), strap.material as THREE.Material);
    neckStrap.position.set(0, 0.36, 0.12); neckStrap.rotation.z = Math.PI; torso.add(neckStrap);
  }

  /* ----- period front details: collars, lapels, waistcoats, ties, lab coats ----- */
  const frontZ = 0.128;
  if (has(o, "collar") || coatLike || outfit === "industrial" || isLab) {
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.098, 0.075, seg, 1, true), has(o, "collar") ? underM : accentM);
    collar.position.set(0, 0.515, 0.005); collar.scale.z = 0.78; torso.add(collar);
  }
  if (has(o, "lapels") || coatLike) {
    for (const sx of [-1, 1]) {
      const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.26, 0.008), isLab ? suitM : topM);
      lapel.position.set(sx * 0.064, 0.32, frontZ + 0.006); lapel.rotation.set(-0.06, sx * 0.12, sx * -0.18); torso.add(lapel);
    }
    // coat opening: a coloured waistcoat (or shaded coat lining) with only a small shirt V at the throat
    const inner = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.3, 0.006), has(o, "waistcoat") ? accentM : mat(shade(topColor, 0.72), { roughness: 0.95 }));
    inner.position.set(0, 0.28, frontZ + 0.002); inner.rotation.x = -0.025; torso.add(inner);
    if (!has(o, "cravat")) { const shirt = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.15, 0.006), underM); shirt.position.set(0, 0.4, frontZ + 0.005); shirt.rotation.x = -0.03; torso.add(shirt); }
  }
  if (isLab) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.42, 0.006), underM);
    panel.position.set(0, 0.17, frontZ + 0.003); torso.add(panel);
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.055, 0.006), suitM);
    pocket.position.set(-0.105, 0.02, frontZ + 0.006); torso.add(pocket);
  }
  if (has(o, "cravat")) {
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.027, 12, 8), underM); knot.scale.set(1.1, 0.72, 0.5); knot.position.set(0, 0.46, frontZ + 0.004); torso.add(knot);
    const fall = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.095, 0.007), underM); fall.position.set(0, 0.4, frontZ + 0.006); fall.rotation.x = -0.04; torso.add(fall);
  }
  if (has(o, "tie")) {
    const knot = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.04, 0.01), accentM); knot.position.set(0, 0.455, frontZ + 0.006); torso.add(knot);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.27, 0.007), accentM); blade.position.set(0, 0.29, frontZ + 0.009); blade.rotation.x = -0.035; torso.add(blade);
  }
  if (has(o, "bowtie")) for (const sx of [-1, 1]) { const wing = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.055, 4), accentM); wing.rotation.z = sx * Math.PI / 2; wing.position.set(sx * 0.032, 0.46, frontZ + 0.006); torso.add(wing); }
  if (has(o, "scarf")) {
    const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.026, 8, seg), accentM); wrap.rotation.x = Math.PI / 2; wrap.position.set(0, 0.5, 0.01); torso.add(wrap);
    const drape = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.24, 0.01), accentM); drape.position.set(0.045, 0.32, frontZ + 0.01); drape.rotation.z = -0.08; torso.add(drape);
  }
  if (detail && (has(o, "buttons") || coatLike || isLab)) {
    const bm = isLab ? accentM : mat(0xd8c58a, { metalness: 0.55, roughness: 0.35 });
    for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 8, 6), bm); b.position.set(has(o, "waistcoat") || isLab ? 0 : 0.018, 0.36 - i * 0.105, frontZ + 0.014); torso.add(b); }
  }
  if (detail && has(o, "stripes")) for (const y of [0.14, 0.27]) { const band = new THREE.Mesh(new THREE.TorusGeometry(0.158 * buildW, 0.011, 6, seg), accentM); band.rotation.x = Math.PI / 2; band.position.y = y; band.scale.set(1.08, 0.74, 1); torso.add(band); }
  if (cleanroom) {
    const zip = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.52, 0.006), mat(0xb9c6cc, { roughness: 0.5 })); zip.position.set(0, 0.16, 0.16); torso.add(zip);
    const seal = new THREE.Mesh(new THREE.TorusGeometry(0.212 * buildW, 0.014, 8, seg), accentM); seal.rotation.x = Math.PI / 2; seal.position.y = -0.03; seal.scale.set(1.1, 0.78, 1); torso.add(seal);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.025, 0.006), accentM); stripe.position.set(0.085, 0.34, 0.158); torso.add(stripe);
  }
  if (detail && has(o, "badge")) { const badge = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.06, 0.006), mat(0xd8e4ea, { roughness: 0.35, metalness: 0.25 })); badge.position.set(-0.115, 0.31, frontZ + 0.008); badge.rotation.z = 0.04; torso.add(badge); }
  if (detail && has(o, "pocketSquare")) { const ps = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.028, 0.005), underM); ps.position.set(-0.115, 0.36, frontZ + 0.008); ps.rotation.z = -0.12; torso.add(ps); }
  if (detail && has(o, "brooch")) { const br = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), mat(0x9fd8e8, { metalness: 0.4, roughness: 0.2 })); br.scale.z = 0.45; br.position.set(-0.07, 0.36, frontZ + 0.01); torso.add(br); }

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.052, 0.11, 10), skinM);
  neck.position.y = 0.57;
  torso.add(neck);

  /* ----- head & face ----- */
  const head = new THREE.Group();
  head.position.y = 0.68;
  torso.add(head);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.105, seg, Math.max(8, seg - 4)), skinM);
  skull.scale.set(0.92, 1.1, 0.99);
  head.add(skull);
  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.086, seg, Math.max(8, seg - 5)), skinM);
  jaw.scale.set(0.78, 0.72, 0.82); jaw.position.set(0, -0.048, 0.018); head.add(jaw);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.019, 8, 6), skinM);
  nose.scale.set(0.9, 1.35, 1.45); nose.position.set(0, -0.014, 0.104); head.add(nose);
  const eyeParts: THREE.Mesh[] = [];
  if (detail) {
    for (const sx of [-1, 1]) {
      const eyeW = new THREE.Mesh(new THREE.SphereGeometry(0.0125, 10, 8), mat(0xf4efe6, { roughness: 0.28 }));
      eyeW.position.set(sx * 0.038, 0.025, 0.09); eyeW.scale.z = 0.58; head.add(eyeW); eyeParts.push(eyeW);
      const pup = new THREE.Mesh(new THREE.SphereGeometry(0.0062, 8, 6), M.black());
      pup.position.set(sx * 0.038, 0.025, 0.0975); head.add(pup); eyeParts.push(pup);
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.037, 0.0065, 0.01), hairM);
      brow.position.set(sx * 0.039, 0.052, 0.093); brow.rotation.z = sx * -0.1; head.add(brow);
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), skinM);
      ear.scale.set(0.38, 1, 0.78); ear.position.set(sx * 0.097, -0.002, -0.004); head.add(ear);
      if (has(o, "earrings")) { const er = new THREE.Mesh(new THREE.SphereGeometry(0.007, 8, 6), mat(0xe6c65a, { metalness: 0.8, roughness: 0.25 })); er.position.set(sx * 0.099, -0.032, -0.004); head.add(er); }
    }
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.0048, 0.006), mat(cleanroom ? 0x8a6a5e : 0x6e3328, { roughness: 0.55 }));
    mouth.position.set(0, -0.056, 0.09); head.add(mouth);
    const lip = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), mat(0x9a5548, { roughness: 0.6 }));
    lip.scale.set(1.25, 0.35, 0.35); lip.position.set(0, -0.064, 0.086); head.add(lip);
  }
  const facial = o.facialHair ?? (o.beard ? "beard" : "none");
  if (facial !== "none" && !cleanroom) {
    if (facial === "moustache") {
      for (const sx of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.009, 0.008), hairM); m.position.set(sx * 0.016, -0.043, 0.096); m.rotation.z = sx * -0.18; head.add(m); }
    } else {
      const b = new THREE.Mesh(new THREE.SphereGeometry(facial === "goatee" ? 0.038 : 0.062, 12, 8), hairM);
      b.scale.set(facial === "goatee" ? 0.75 : 1.02, facial === "shortBeard" ? 0.58 : 0.82, 0.68);
      b.position.set(0, facial === "goatee" ? -0.095 : -0.09, 0.032); head.add(b);
    }
  }

  /* ----- hair & headwear ----- */
  const addHair = () => {
    if (o.bald || cleanroom) return;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.111, seg, Math.max(7, seg - 5), 0, Math.PI * 2, 0, Math.PI * (hairStyle === "bob" ? 0.78 : 0.6)), hairM);
    cap.rotation.x = -0.38; cap.scale.set(0.96, 1.1, 1.03); cap.position.y = 0.012; head.add(cap);
    const back = (len: number, r = 0.105) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.92, r, len, seg, 1, true), hairM); m.position.set(0, -len / 2 + 0.045, -0.035); m.scale.z = 0.78; head.add(m); };
    if (hairStyle === "long") back(0.42);
    else if (hairStyle === "shoulder" || hairStyle === "wig") back(0.3);
    else if (hairStyle === "bob") { const bob = new THREE.Mesh(new THREE.SphereGeometry(0.112, seg, Math.max(8, seg - 5)), hairM); bob.scale.set(0.98, 1.28, 0.96); bob.position.set(0, -0.028, -0.018); head.add(bob); for (const sx of [-1, 1]) { const side = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), hairM); side.scale.set(0.4, 1.25, 0.7); side.position.set(sx * 0.096, -0.04, 0.008); head.add(side); } }
    if (hairStyle === "bun") { const bun = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), hairM); bun.scale.set(1, 0.82, 1); bun.position.set(0, 0.078, -0.088); head.add(bun); }
    if (hairStyle === "ponytail") { const tail = new THREE.Group(); tail.position.set(0, 0.065, -0.095); tail.rotation.x = 0.42; head.add(tail); const t = limb(0.026, 0.014, 0.27, hairM, 10); tail.add(t); const tip = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), hairM); tip.position.y = -0.28; tail.add(tip); }
    if (hairStyle === "curly" && detail) for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; const c = new THREE.Mesh(new THREE.SphereGeometry(0.028 + (i % 3) * 0.005, 8, 6), hairM); c.position.set(Math.cos(a) * 0.072, 0.085 + Math.sin(i * 2.1) * 0.018, Math.sin(a) * 0.07 - 0.012); head.add(c); }
    if (hairStyle === "wig") for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { const curl = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), hairM); curl.position.set(sx * 0.104, -0.025 - i * 0.062, -0.01); head.add(curl); }
    if (hairStyle === "receding") { cap.scale.set(0.86, 0.98, 0.9); cap.position.set(0, 0.035, -0.025); for (const sx of [-1, 1]) { const side = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 6), hairM); side.scale.set(0.5, 1.1, 0.9); side.position.set(sx * 0.094, 0.018, -0.01); head.add(side); } }
    if (hairStyle === "sidePart") { const sweep = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 7), hairM); sweep.scale.set(1.25, 0.32, 0.72); sweep.position.set(0.026, 0.088, 0.055); sweep.rotation.z = -0.12; head.add(sweep); }
    if (hairStyle === "long" || hairStyle === "shoulder") for (const sx of [-1, 1]) { const lock = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), hairM); lock.scale.set(0.45, 1.7, 0.65); lock.position.set(sx * 0.098, -0.055, 0.012); head.add(lock); }
  };
  addHair();
  const hatColor = o.hatColor ?? (outfit === "uniform" ? topColor : accentColor);
  const hatM = mat(hatColor, { roughness: 0.9 });
  const hat = cleanroom ? "hood" : o.hat ?? "none";
  if (hat === "petasos") {
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.01, 20), mat(0xc9a35a, { roughness: 0.95 })); brim.position.y = 0.075; head.add(brim);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 0.09, 16), mat(0xc9a35a, { roughness: 0.95 })); crown.position.y = 0.12; head.add(crown);
  } else if (hat === "cap" || hat === "flatcap") {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(hat === "cap" ? 0.114 : 0.118, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), hatM);
    dome.position.y = hat === "cap" ? 0.018 : 0.032; dome.scale.y = hat === "cap" ? 1 : 0.62; head.add(dome);
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.012, hat === "cap" ? 0.1 : 0.075), hatM); brim.position.set(0, hat === "cap" ? 0.045 : 0.052, 0.125); brim.rotation.x = -0.08; head.add(brim);
  } else if (hat === "bowler") {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.108, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), hatM); dome.position.y = 0.035; head.add(dome);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.009, 22), hatM); brim.position.y = 0.045; head.add(brim);
  } else if (hat === "topHat") {
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.095, 0.17, 18), hatM); crown.position.y = 0.14; head.add(crown);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.009, 22), hatM); brim.position.y = 0.055; head.add(brim);
  } else if (hat === "headband") {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.108, 0.013, 8, 22), accentM); band.rotation.x = Math.PI / 2; band.position.y = 0.055; head.add(band);
  } else if (hat === "scarf") {
    const wrap = new THREE.Mesh(new THREE.SphereGeometry(0.117, seg, Math.max(8, seg - 5), 0, Math.PI * 2, 0, Math.PI * 0.72), accentM); wrap.rotation.x = -0.25; wrap.position.y = 0.012; head.add(wrap);
    const drape = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.22, 0.012), accentM); drape.position.set(0.035, -0.08, -0.105); drape.rotation.x = 0.08; head.add(drape);
  } else if (hat === "hood") {
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.132, seg, Math.max(8, seg - 4), 0, Math.PI * 2, 0, Math.PI * 0.78), suitM);
    hood.rotation.x = -0.18; hood.scale.set(1, 1.08, 1.02); hood.position.y = 0.018; head.add(hood);
    const mask = new THREE.Mesh(new THREE.SphereGeometry(0.076, 14, 8), mat(0xdfe9ec, { roughness: 0.65 }));
    mask.scale.set(0.78, 0.58, 0.5); mask.position.set(0, -0.045, 0.072); head.add(mask);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.035, 0.006), mat(0x9fc8d8, { roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.72 }));
    visor.position.set(0, 0.028, 0.104); head.add(visor);
  }
  if (hat === "headphones" || has(o, "headphones")) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.011, 8, 24, Math.PI), mat(0x17181c, { roughness: 0.45 }));
    band.position.y = 0.018; head.add(band);
    for (const sx of [-1, 1]) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.043, 0.026, 14), mat(0x22242a, { roughness: 0.4 })); cup.rotation.z = Math.PI / 2; cup.position.set(sx * 0.108, -0.002, 0); head.add(cup); }
  }
  if (detail && has(o, "glasses")) {
    const gm = mat(0x1c1c20, { roughness: 0.3, metalness: 0.45 });
    for (const sx of [-1, 1]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.031, 0.0032, 6, 18), gm); ring.position.set(sx * 0.039, 0.026, 0.104); head.add(ring);
      const temple = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.005, 0.1), gm); temple.position.set(sx * 0.071, 0.032, 0.055); head.add(temple);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.004, 0.004), gm); bridge.position.set(0, 0.03, 0.105); head.add(bridge);
  }
  if (detail && has(o, "necklace")) {
    const n = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.005, 6, 20, Math.PI * 1.25), mat(0xe6c65a, { metalness: 0.75, roughness: 0.25 }));
    n.position.set(0, 0.515, 0.072); n.rotation.set(1.15, 0, Math.PI * 0.88); torso.add(n);
  }

  /* ----- arms: sleeves, cuffs, gloves and more hand-like hands ----- */
  const mkArm = (sx: number) => {
    const s = new THREE.Group();
    s.position.set(sx * 0.2 * buildW, 0.46, 0);
    torso.add(s);
    if (sleeves === "short") {
      limbAt(s, 0, 0.052, 0.046, 0.16, topM, 10);
      limbAt(s, -0.16, 0.043, 0.034, 0.14, cleanroom ? suitM : skinM, 10);
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.052, 0.025, 10), accentM); cuff.position.y = -0.165; s.add(cuff);
    } else if (sleeves === "rolled") {
      limbAt(s, 0, 0.052, 0.044, 0.29, topM, 10);
      const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.052, 0.045, 10), accentM); roll.position.y = -0.275; s.add(roll);
    } else {
      s.add(limb(0.052, 0.044, 0.29, topM, 10));
    }
    const e = new THREE.Group();
    e.position.y = -0.29;
    s.add(e);
    if (sleeves === "long") {
      e.add(limb(0.041, 0.032, 0.26, topM, 10));
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 0.035, 10), isLab ? suitM : coatLike ? underM : accentM);
      cuff.position.y = -0.245; e.add(cuff);
    } else {
      e.add(limb(0.04, 0.03, 0.26, cleanroom ? suitM : skinM, 10));
    }
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), cleanroom ? suitM : skinM);
    hand.scale.set(0.78, 1.28, 0.52); hand.position.y = -0.305; e.add(hand);
    const thumb = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), cleanroom ? suitM : skinM);
    thumb.scale.set(0.65, 1.35, 0.65); thumb.position.set(-sx * 0.026, -0.285, 0.018); thumb.rotation.z = sx * 0.5; e.add(thumb);
    if (detail && sx < 0 && has(o, "watch")) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.037, 0.008, 6, 14), leatherM); w.rotation.x = Math.PI / 2; w.position.y = -0.225; e.add(w); }
    if (detail && sx > 0 && has(o, "bracelet")) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.005, 6, 14), mat(0xe6c65a, { metalness: 0.75, roughness: 0.25 })); b.rotation.x = Math.PI / 2; b.position.y = -0.225; e.add(b); }
    return { s, e, hand };
  };
  const armL = mkArm(-1),
    armR = mkArm(1);
  armL.s.rotation.z = 0.1;
  armR.s.rotation.z = -0.1;

  /* ----- legs & footwear ----- */
  const stockingM = mat(o.stocking ?? underColor, { roughness: 0.92 });
  const legMats = (): [THREE.Material, THREE.Material] => {
    if (cleanroom) return [suitM, suitM];
    switch (lower) {
      case "trousers": case "jeans": return [bottomM, bottomM];
      case "breeches": return [bottomM, stockingM];
      case "shorts": return [skinM, skinM];
      default: return [skinM, skinM];
    }
  };
  const mkLeg = (sx: number) => {
    const h = new THREE.Group();
    h.position.set(sx * 0.09 * buildW, 0, 0);
    hips.add(h);
    const [thighM, shinM] = legMats();
    if (lower === "shorts") {
      limbAt(h, 0, 0.066, 0.055, 0.25, bottomM, 10);
      limbAt(h, -0.25, 0.052, 0.042, 0.2, skinM, 10);
    } else {
      h.add(limb(0.064 * buildW, 0.049, 0.45, thighM, 10));
    }
    const k = new THREE.Group();
    k.position.y = -0.45;
    h.add(k);
    k.add(limb(0.047, 0.034, 0.44, shinM, 10));
    if (shoe === "boots") { const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.24, 10), cleanroom ? suitM : darkShoeM); shaft.position.y = -0.33; k.add(shaft); }
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.085, shoe === "sandals" ? 0.026 : 0.042, 0.24), shoe === "sandals" ? skinM : shoe === "sneakers" ? accentM : darkShoeM);
    foot.position.set(0, -0.455, 0.05);
    k.add(foot);
    const toe = new THREE.Mesh(new THREE.SphereGeometry(0.043, 10, 7), foot.material as THREE.Material);
    toe.scale.set(0.95, 0.48, 1.15); toe.position.set(0, -0.462, 0.16); k.add(toe);
    if (shoe === "sandals") {
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.012, 0.25), leatherM); sole.position.set(0, -0.472, 0.052); k.add(sole);
      for (const dz of [-0.035, 0.055]) { const strap = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.008, 0.018), leatherM); strap.position.set(0, -0.438, dz); k.add(strap); }
    } else if (shoe === "sneakers") {
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.014, 0.25), mat(0xf0eee8, { roughness: 0.55 })); sole.position.set(0, -0.48, 0.052); k.add(sole);
    } else if (shoe === "heels") {
      const heel = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.045, 0.03), darkShoeM); heel.position.set(0, -0.485, -0.055); k.add(heel);
    } else if (detail && lower === "breeches") {
      const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.018, 0.006), mat(0xd8b25e, { metalness: 0.75, roughness: 0.3 })); buckle.position.set(0, -0.448, 0.172); k.add(buckle);
    }
    return { h, k };
  };
  const legL = mkLeg(-1),
    legR = mkLeg(1);
  g.scale.setScalar(o.scale ?? 1);
  shadowAll(g);

  const blink = (t: number) => {
    if (!detail) return;
    const cyc = (t * 0.31 + phase) % 1;
    const sy = cyc < 0.025 ? 0.12 : 1;
    eyeParts.forEach((m) => { m.scale.y = sy; });
  };
  const p: Person = {
    group: g,
    hips,
    torso,
    head,
    armL,
    armR,
    legL,
    legR,
    walk(ph, amp = 1) {
      const s = Math.sin(ph),
        c = Math.cos(ph);
      legL.h.rotation.x = s * 0.55 * amp;
      legR.h.rotation.x = -s * 0.55 * amp;
      legL.k.rotation.x = Math.max(0, -c) * 0.82 * amp;
      legR.k.rotation.x = Math.max(0, c) * 0.82 * amp;
      armL.s.rotation.x = -s * 0.46 * amp;
      armR.s.rotation.x = s * 0.46 * amp;
      armL.e.rotation.x = -0.28 * amp;
      armR.e.rotation.x = -0.28 * amp;
      hips.position.y = baseHipY - Math.abs(Math.cos(ph)) * 0.026 * amp;
      hips.position.x = Math.sin(ph) * 0.008 * amp;
      torso.rotation.y = s * 0.085 * amp;
      torso.rotation.x = 0.035 * amp;
      head.rotation.x = -0.025 * amp;
      blink(ph * 0.16);
    },
    idle(t) {
      const breath = Math.sin(t * 1.45 + phase);
      torso.scale.set(1 + breath * 0.004, 1 + breath * 0.006, 1 + breath * 0.003);
      torso.rotation.z = Math.sin(t * 0.9 + phase) * 0.011;
      hips.position.x = Math.sin(t * 0.42 + phase) * 0.006;
      hips.position.y = baseHipY + breath * 0.0035;
      head.rotation.y = Math.sin(t * 0.46 + phase) * 0.17;
      head.rotation.x = 0.018 + Math.sin(t * 0.33 + phase) * 0.024 + (age === "elder" ? 0.035 : 0);
      blink(t);
    },
  };
  return p;
}

/* ------------------------------------------------------------------ */
/* Hand (macro-capable)                                                */
/* ------------------------------------------------------------------ */
export function makeHand(skinHex = 0xc58b62, sleeve = 0xe8dcc0) {
  const skin = M.skin(skinHex);
  const g = new THREE.Group();
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.088, 0.026), skin);
  palm.position.y = 0.046;
  g.add(palm);
  const knuck = new THREE.Mesh(new THREE.CylinderGeometry(0.039, 0.039, 0.026, 12), skin);
  knuck.rotation.x = Math.PI / 2;
  knuck.position.y = 0.09;
  knuck.scale.set(1, 1, 1);
  g.add(knuck);
  const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.034, 0.03, 12), skin);
  wrist.position.y = -0.005;
  wrist.scale.z = 0.7;
  g.add(wrist);
  const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.032, 0.26, 12), skin);
  fore.position.y = -0.14;
  fore.scale.z = 0.8;
  g.add(fore);
  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.052, 0.14, 14), mat(sleeve, { roughness: 0.95 }));
  cuff.position.y = -0.27;
  cuff.scale.z = 0.85;
  g.add(cuff);
  const fingers: THREE.Group[][] = [];
  const lens = [0.04, 0.027, 0.022];
  const defs: [number, number, number][] = [
    [0.029, 0.0086, 1.0],
    [0.0095, 0.0092, 1.1],
    [-0.0095, 0.0088, 1.0],
    [-0.028, 0.0078, 0.82],
  ];
  defs.forEach(([x, r, s]) => {
    const chain: THREE.Group[] = [];
    let parent: THREE.Object3D = g;
    let yy = 0.092;
    lens.forEach((l, i) => {
      const j = new THREE.Group();
      j.position.set(i === 0 ? x : 0, yy, 0);
      const seg = new THREE.Mesh(new THREE.CapsuleGeometry(r * (1 - i * 0.1), l * s - r, 4, 8), skin);
      seg.position.y = (l * s) / 2;
      j.add(seg);
      parent.add(j);
      chain.push(j);
      parent = j;
      yy = l * s;
    });
    fingers.push(chain);
  });
  // thumb
  const thumb: THREE.Group[] = [];
  {
    const base = new THREE.Group();
    base.position.set(0.041, 0.022, 0);
    base.rotation.z = -0.65;
    g.add(base);
    const s1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.0105, 0.03, 4, 8), skin);
    s1.position.y = 0.02;
    base.add(s1);
    const j2 = new THREE.Group();
    j2.position.y = 0.04;
    base.add(j2);
    const s2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.0095, 0.022, 4, 8), skin);
    s2.position.y = 0.014;
    j2.add(s2);
    thumb.push(base, j2);
  }
  function pose(index: number, others: number, th = 0.2) {
    fingers.forEach((chain, fi) => {
      const c = fi === 0 ? index : others;
      chain[0].rotation.x = c * 1.35;
      chain[1].rotation.x = c * 1.6;
      chain[2].rotation.x = c * 1.1;
    });
    thumb[0].rotation.x = th * 0.6;
    thumb[1].rotation.x = th;
  }
  pose(0.0, 1, 0.3);
  shadowAll(g);
  return { group: g, pose, fingers };
}

/* ------------------------------------------------------------------ */
/* Animals                                                             */
/* ------------------------------------------------------------------ */
export function makeSheep(seed = 1, goat = false) {
  const r = rng(seed);
  const g = new THREE.Group();
  const woolM = mat(goat ? 0xb7a58c : 0xeee6d4, { roughness: 1, map: texPlain(0xffffff, seed, [2, 2], 0.6) });
  const body = new THREE.Group();
  g.add(body);
  const cnt = goat ? 1 : 9;
  for (let i = 0; i < cnt; i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(goat ? 0.3 : 0.2 + r() * 0.04, 14, 10), woolM);
    if (goat) s.scale.set(1.4, 0.75, 0.8);
    else s.position.set((r() - 0.5) * 0.45, 0.7 + (r() - 0.5) * 0.12, (r() - 0.5) * 0.2);
    if (goat) s.position.set(0, 0.65, 0);
    body.add(s);
  }
  const headM = mat(goat ? 0x6a5a48 : 0x4a3d33, { roughness: 0.8 });
  const head = new THREE.Group();
  head.position.set(0.38, 0.78, 0);
  body.add(head);
  const hm = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), headM);
  hm.scale.set(1.5, 1, 0.85);
  hm.position.x = 0.08;
  head.add(hm);
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), headM);
    ear.scale.set(1.6, 0.4, 0.7);
    ear.position.set(-0.01, 0.03, s * 0.09);
    ear.rotation.x = s * 0.5;
    head.add(ear);
    if (goat) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.16, 6), mat(0xd8cdb2));
      horn.position.set(0.0, 0.1, s * 0.04);
      horn.rotation.z = 0.6;
      head.add(horn);
    }
  }
  const legM = mat(0x2f2620, { roughness: 0.9 });
  [
    [0.22, 0.1],
    [0.22, -0.1],
    [-0.22, 0.1],
    [-0.22, -0.1],
  ].forEach(([x, z]) => {
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.016, 0.45, 6), legM);
    l.position.set(x, 0.23, z);
    g.add(l);
  });
  shadowAll(g);
  return {
    group: g,
    update(t: number) {
      head.rotation.z = -0.3 - Math.max(0, Math.sin(t * 0.8 + seed * 3)) * 0.5;
      body.position.y = Math.sin(t * 1.6 + seed) * 0.005;
    },
  };
}

/* ------------------------------------------------------------------ */
/* Props                                                               */
/* ------------------------------------------------------------------ */
export function lathe(profile: [number, number][], m: THREE.Material, seg = 28) {
  return new THREE.Mesh(new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), seg), m);
}
export function makeAmphora(h = 0.9, color = 0xb3562f, seed = 1) {
  const g = new THREE.Group();
  const m = mat(0xffffff, { map: texPlain(color, seed, [1, 2], 0.5), roughness: 0.85, side: THREE.DoubleSide });
  m.color.setHex(0xffffff);
  const s = h / 0.9;
  const body = lathe(
    [
      [0.0, 0],
      [0.03 * s, 0.0],
      [0.06 * s, 0.1 * s],
      [0.19 * s, 0.38 * s],
      [0.215 * s, 0.5 * s],
      [0.17 * s, 0.68 * s],
      [0.075 * s, 0.78 * s],
      [0.06 * s, 0.86 * s],
      [0.085 * s, 0.9 * s],
      [0.07 * s, 0.905 * s],
      [0.045 * s, 0.88 * s],
    ],
    m,
    24,
  );
  g.add(body);
  for (const sx of [-1, 1]) {
    const hd = new THREE.Mesh(new THREE.TorusGeometry(0.11 * s, 0.017 * s, 8, 14, Math.PI), m);
    hd.position.set(sx * 0.0, 0.8 * s, 0);
    hd.rotation.set(0, sx * Math.PI * 0.5, Math.PI * 1.0);
    hd.position.x = sx * 0.07 * s;
    hd.scale.set(0.45, 1, 1);
    g.add(hd);
  }
  // decorative band
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.2 * s, 0.2 * s, 0.025 * s, 24, 1, true), mat(0x2b1a10, { roughness: 0.9, side: THREE.DoubleSide }));
  band.position.y = 0.52 * s;
  band.scale.set(1.01, 1, 1.01);
  g.add(band);
  shadowAll(g);
  return g;
}
export function makePithos(h = 1, color = 0xa5522d) {
  const m = mat(color, { roughness: 0.9, map: texTerracotta(4), side: THREE.DoubleSide });
  const s = h;
  const j = lathe(
    [
      [0, 0],
      [0.22 * s, 0.0],
      [0.3 * s, 0.25 * s],
      [0.36 * s, 0.55 * s],
      [0.3 * s, 0.82 * s],
      [0.2 * s, 0.94 * s],
      [0.22 * s, 1.0 * s],
      [0.19 * s, 1.0 * s],
    ],
    m,
    28,
  );
  const g = new THREE.Group();
  g.add(j);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.17 * s, 0.17 * s, 0.03, 20), mat(0x2b2018, { roughness: 1 }));
  lid.position.y = 0.97 * s;
  g.add(lid);
  shadowAll(g);
  return g;
}
export function makeBasket(grain = true, r = 0.3, h = 0.28, seed = 3) {
  const g = new THREE.Group();
  const weave = drawTex(256, 128, (c, w, hh) => {
    c.fillStyle = "#9b7340";
    c.fillRect(0, 0, w, hh);
    for (let y = 0; y < hh; y += 8)
      for (let x = 0; x < w; x += 16) {
        c.fillStyle = (x / 16 + y / 8) % 2 ? "#7c5a2e" : "#b88c52";
        c.fillRect(x + (y / 8 % 2 ? 8 : 0), y, 14, 6);
      }
  });
  weave.wrapS = weave.wrapT = THREE.RepeatWrapping;
  weave.repeat.set(3, 1);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.72, h, 24, 1, true), mat(0xffffff, { map: weave, roughness: 0.95, side: THREE.DoubleSide }));
  body.position.y = h / 2;
  g.add(body);
  const bottom = new THREE.Mesh(new THREE.CircleGeometry(r * 0.72, 20), mat(0x7c5a2e));
  bottom.rotation.x = -Math.PI / 2;
  bottom.position.y = 0.01;
  g.add(bottom);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 6, 28), mat(0x6e4f27));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = h;
  g.add(rim);
  if (grain) {
    const geo = new THREE.SphereGeometry(r * 0.98, 24, 10, 0, Math.PI * 2, 0, Math.PI * 0.2);
    const p = geo.attributes.position;
    const rr = rng(seed);
    for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + (rr() - 0.5) * 0.012);
    geo.computeVertexNormals();
    const gm = new THREE.Mesh(geo, mat(0xe0b85a, { roughness: 0.85, map: texPlain(0xffffff, seed, [4, 4], 0.5) }));
    gm.scale.y = 0.9;
    gm.position.y = h - r * 0.98 * (1 - Math.cos(Math.PI * 0.2)) * 0.9 + 0.01;
    g.add(gm);
  }
  shadowAll(g);
  return g;
}
export function makeSack(color = 0xd8c9a2, s = 1) {
  const m = mat(color, { roughness: 1, map: texPlain(0xffffff, 5, [2, 2], 0.4) });
  const g = new THREE.Group();
  const b = lathe(
    [
      [0, 0],
      [0.18 * s, 0.0],
      [0.25 * s, 0.14 * s],
      [0.23 * s, 0.32 * s],
      [0.12 * s, 0.48 * s],
      [0.05 * s, 0.55 * s],
      [0.09 * s, 0.6 * s],
    ],
    m,
    16,
  );
  g.add(b);
  shadowAll(g);
  return g;
}
export function makeOilLamp() {
  const g = new THREE.Group();
  const clay = mat(0xa2582f, { roughness: 0.75, map: texTerracotta(2) });
  const body = lathe(
    [
      [0, 0],
      [0.022, 0.0],
      [0.04, 0.012],
      [0.043, 0.026],
      [0.03, 0.036],
      [0.0, 0.037],
    ],
    clay,
    20,
  );
  g.add(body);
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.014, 0.05, 10), clay);
  nozzle.rotation.z = Math.PI / 2;
  nozzle.position.set(0.055, 0.026, 0);
  g.add(nozzle);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.005, 6, 12, Math.PI * 1.5), clay);
  handle.position.set(-0.047, 0.026, 0);
  g.add(handle);
  const oil = new THREE.Mesh(new THREE.CircleGeometry(0.029, 16), mat(0x3a2a08, { roughness: 0.1, metalness: 0.4 }));
  oil.rotation.x = -Math.PI / 2;
  oil.position.y = 0.033;
  g.add(oil);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffc766, toneMapped: false }));
  flame.scale.set(0.7, 2.2, 0.7);
  flame.position.set(0.082, 0.048, 0);
  g.add(flame);
  const inner = new THREE.Mesh(new THREE.SphereGeometry(0.0045, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfff3d0, toneMapped: false }));
  inner.scale.set(0.7, 1.8, 0.7);
  inner.position.set(0.082, 0.044, 0);
  g.add(inner);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: texGlow(), color: 0xff9a40, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.45 }));
  glow.scale.set(0.1, 0.1, 1);
  glow.position.set(0.082, 0.05, 0);
  g.add(glow);
  const light = new THREE.PointLight(0xff9a45, 0.6, 3, 2);
  light.position.set(0.082, 0.07, 0);
  g.add(light);
  shadowAll(g, true, true);
  return {
    group: g,
    update(t: number) {
      const f = 1 + Math.sin(t * 17) * 0.08 + Math.sin(t * 31 + 1) * 0.06;
      flame.scale.set(0.7 * f, 2.2 * (1 + (f - 1) * 1.4), 0.7 * f);
      glow.scale.setScalar(0.1 * f);
      light.intensity = 0.55 * f;
    },
  };
}
export function makeScroll(len = 0.3) {
  const g = new THREE.Group();
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, len, 18), M.paper());
  roll.rotation.z = Math.PI / 2;
  g.add(roll);
  for (const s of [-1, 1]) {
    const k = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.03, 8), M.walnut());
    k.rotation.z = Math.PI / 2;
    k.position.x = s * (len / 2 + 0.012);
    g.add(k);
  }
  shadowAll(g);
  return g;
}
export function makeWaxTablet(lines = "ΑΒΓΔ ΕΖΗΘ ΙΚΛΜ") {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.014, 0.14), M.oak());
  g.add(frame);
  const tex = drawTex(256, 180, (c, w, h) => {
    c.fillStyle = "#3d2a1a";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#e4d3a0";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#5b4426";
    c.lineWidth = 2.5;
    c.font = "bold 22px serif";
    c.fillStyle = "#4b3820";
    lines.split(" ").forEach((l, i) => c.fillText(l + " " + "|||".slice(0, (i % 3) + 1), 18, 40 + i * 40));
  });
  const wax = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.115), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }));
  wax.rotation.x = -Math.PI / 2;
  wax.position.y = 0.0075;
  g.add(wax);
  shadowAll(g);
  return g;
}
export function makeBalance() {
  const g = new THREE.Group();
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.02, 0.36, 10), M.bronze(3, 0.1));
  post.position.y = 0.18;
  g.add(post);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.02, 16), M.bronze(3, 0.1));
  base.position.y = 0.01;
  g.add(base);
  const beam = new THREE.Group();
  beam.position.y = 0.36;
  g.add(beam);
  const bm = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.012, 0.012), M.bronze(3, 0.1));
  beam.add(bm);
  const pans: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const pan = new THREE.Group();
    pan.position.set(s * 0.17, 0, 0);
    beam.add(pan);
    for (const a of [0, 1, 2]) {
      const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.0012, 0.0012, 0.17, 4), M.steel());
      const ang = (a / 3) * Math.PI * 2;
      ch.position.set(Math.cos(ang) * 0.03, -0.085, Math.sin(ang) * 0.03);
      ch.rotation.set(Math.sin(ang) * 0.17, 0, -Math.cos(ang) * 0.17);
      pan.add(ch);
    }
    const dish = new THREE.Mesh(new THREE.SphereGeometry(0.05, 18, 8, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.45), M.bronze(5, 0.1));
    dish.position.y = -0.17;
    dish.material = (dish.material as THREE.MeshStandardMaterial).clone();
    (dish.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
    pan.add(dish);
    pans.push(pan);
  }
  shadowAll(g);
  return {
    group: g,
    tilt(a: number) {
      beam.rotation.z = a;
      pans[0].position.y = Math.sin(a) * -0.17 * 1;
      pans[1].position.y = Math.sin(a) * 0.17 * 1;
      pans[0].position.x = -Math.cos(a) * 0.17;
      pans[1].position.x = Math.cos(a) * 0.17;
    },
  };
}
export function makeCoin(n = 1) {
  const g = new THREE.Group();
  const gm = new THREE.CylinderGeometry(0.012, 0.012, 0.0018, 16);
  for (let i = 0; i < n; i++) {
    const c = new THREE.Mesh(gm, mat(0xe6bb4a, { metalness: 1, roughness: 0.25 }));
    c.position.set((i % 3) * 0.002, i * 0.002, 0);
    c.castShadow = true;
    g.add(c);
  }
  return g;
}

export function makeTrees() {
  /* olive & cypress templates */
  const olive = () => {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.22, 2.2, 8), mat(0x6e5f4e, { roughness: 1, map: texPlain(0xffffff, 2, [1, 2], 0.7) }));
    trunk.position.y = 1.1;
    trunk.rotation.z = 0.12;
    g.add(trunk);
    const leaf = mat(0x7d8f5b, { roughness: 0.9, map: texPlain(0xffffff, 6, [2, 2], 0.7) });
    const r = rng(7);
    for (let i = 0; i < 9; i++) {
      const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9 + r() * 0.5, 1), leaf);
      s.scale.y = 0.62;
      s.position.set((r() - 0.5) * 2.2, 2.5 + r() * 0.8, (r() - 0.5) * 2.2);
      g.add(s);
    }
    shadowAll(g);
    return g;
  };
  const cypress = () => {
    const g = new THREE.Group();
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.7, 5.5, 8), mat(0x2f4a2a, { roughness: 1, map: texPlain(0xffffff, 3, [2, 3], 0.7) }));
    c.position.y = 2.75;
    c.scale.x = 0.8;
    g.add(c);
    shadowAll(g);
    return g;
  };
  return { olive, cypress };
}

export const keepTex = { texWood };
export const _c = clamp;

/* ------------------------------------------------------------------ */
/* Two-bone arm IK: place the hand at a world-space target             */
/* ------------------------------------------------------------------ */
const _v1 = new THREE.Vector3(),
  _v2 = new THREE.Vector3(),
  _v3 = new THREE.Vector3(),
  _q1 = new THREE.Quaternion(),
  _q2 = new THREE.Quaternion(),
  _down = new THREE.Vector3(0, -1, 0);
export function reachArm(p: Person, side: "L" | "R", worldTarget: THREE.Vector3, weight = 1) {
  const arm = side === "L" ? p.armL : p.armR;
  const sx = side === "L" ? -1 : 1;
  p.group.updateWorldMatrix(true, true);
  const T = p.torso.worldToLocal(_v1.copy(worldTarget));
  const S = arm.s.position;
  const L1 = 0.29,
    L2 = 0.3;
  const v = _v2.copy(T).sub(S);
  const dist = v.length();
  const d = Math.min(Math.max(dist, 0.08), (L1 + L2) * 0.998);
  v.normalize();
  const ang = Math.acos(Math.min(1, Math.max(-1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
  const pole = _v3.set(sx * 0.45, -1, -0.15).normalize();
  const n = new THREE.Vector3().crossVectors(v, pole).normalize();
  const a = v.clone().applyAxisAngle(n, ang);
  const b = v.clone().applyAxisAngle(n, -ang);
  const upper = a.dot(pole) > b.dot(pole) ? a : b;
  _q1.setFromUnitVectors(_down, upper);
  const elbow = S.clone().addScaledVector(upper, L1);
  const fore = T.clone().sub(elbow).normalize();
  fore.applyQuaternion(_q1.clone().invert());
  _q2.setFromUnitVectors(_down, fore);
  if (weight >= 1) {
    arm.s.quaternion.copy(_q1);
    arm.e.quaternion.copy(_q2);
  } else {
    arm.s.quaternion.slerp(_q1, weight);
    arm.e.quaternion.slerp(_q2, weight);
  }
}
