import * as THREE from "three";
import { World, ENV, makeDust, makeShaft, glowSprite } from "./world";
import { texWood, texPlaster, drawTex, texSand } from "./tex";
import { M, shadowAll, makePhone, makeAbacus, makeVacuumTube, makeTransistorCan, makeChip, makeDie, makeNeural, buildGearTrain } from "./assets";
import { makePerson, reachArm } from "./chars";
import { box, cyl, ball, point, labelPlane, makeDesk, makeRoom, instanced, mx, cable, Screen, makeCRT, makeKeyboard, makeCard, flicker } from "./kit";
import { POI } from "./rig";
import { mat, sstep, rng } from "./util";
import { T } from "./timeline";
import earthUrl from "../assets/earth.jpg";

/* ============================ THE NETWORK WORLD ============================ */
export const NX = { arpa: 0, globe: 16, cern: 34, dc: 50, devices: 78 };
export const POI_NET: Record<string, POI> = {
  arpa: { c: [NX.arpa, 1.2, 0], r: 8, az: 0.4, hgt: 1.5, fov: 38 },
  arpaL: { c: [NX.arpa - 2.6, 1.3, 0], r: 1.7, az: 0.5, hgt: 0.2, fov: 30 },
  arpaR: { c: [NX.arpa + 2.6, 1.3, 0], r: 1.7, az: -0.5, hgt: 0.2, fov: 30 },
  arpaLink: { c: [NX.arpa, 1.0, 0.2], r: 3.8, az: 0.15, hgt: 0.5, fov: 34 },
  globe: { c: [NX.globe, 2.4, 0], r: 5.0, az: 0.4, hgt: 1.2, fov: 36 },
  globeClose: { c: [NX.globe, 2.4, 0], r: 4.6, az: 1.0, hgt: 0.4, fov: 34 },
  globeNodes: { c: [NX.globe + 1.4, 3.0, 1.4], r: 3.4, az: 0.7, hgt: 0.3, fov: 32 },
  globeTop: { c: [NX.globe, 3.2, 0], r: 8.5, az: 0.0, hgt: 5.5, fov: 36 },
  globeWeb: { c: [NX.globe, 3.2, 0], r: 8, az: -0.4, hgt: 3, fov: 38 },
  cern: { c: [NX.cern, 1.2, -1.6], r: 4.6, az: 0.3, hgt: 0.5, fov: 34 },
  cernScreen: { c: [NX.cern + 0.1, 1.2, -2.0], r: 1.0, az: 0.05, hgt: 0.1, fov: 28 },
  cernNext: { c: [NX.cern - 0.7, 0.97, -2.0], r: 0.9, az: 0.3, hgt: 0.3, fov: 28 },
  cernPerson: { c: [NX.cern, 1.4, -2.2], r: 2.5, az: 0.2, hgt: 0.15, fov: 32 },
  cernProp: { c: [NX.cern + 1.1, 1.0, -1.9], r: 0.9, az: -0.2, hgt: 0.4, fov: 28 },
  dc: { c: [NX.dc, 1.5, -10], r: 12, az: 0.0, hgt: 0.5, fov: 40 },
  dcRacks: { c: [NX.dc, 1.3, -6], r: 4.2, az: 0.45, hgt: 0.1, fov: 34 },
  dcFly: { c: [NX.dc, 1.5, -14], r: 6, az: 0.0, hgt: 0.2, fov: 40 },
  dcTop: { c: [NX.dc, 0.5, -12], r: 12, az: 0.05, hgt: 1.0, fov: 38 },
  dcCables: { c: [NX.dc, 2.9, -6], r: 4.0, az: 0.6, hgt: -0.2, fov: 34 },
  devices: { c: [NX.devices, 1.0, 0], r: 4.6, az: 0.15, hgt: 0.9, fov: 38 },
  desktop: { c: [NX.devices - 4, 1.2, 0], r: 2.6, az: 0.3, hgt: 0.3, fov: 32 },
  laptop: { c: [NX.devices, 0.9, 0.2], r: 2.0, az: 0.2, hgt: 0.4, fov: 30 },
  phone: { c: [NX.devices + 4, 1.4, 0], r: 2.9, az: 0.2, hgt: 0.2, fov: 32 },
  phoneMacro: { c: [NX.devices + 4, 1.4, 0], r: 1.4, az: 0.1, hgt: 0.1, fov: 28 },
  phoneCards: { c: [NX.devices + 4, 1.45, 0], r: 5.8, az: 0.05, hgt: 0.35, fov: 36 },
};
const CITIES: [number, number][] = [[34, -118], [37.4, -122], [40.7, -74], [51.5, -0.1], [46.2, 6.1], [48.8, 2.3], [52.5, 13.4], [55.7, 37.6], [28.6, 77.2], [19, 72.8], [35.7, 139.7], [1.3, 103.8], [-33.9, 151.2], [-23.5, -46.6], [-34.6, -58.4], [30, 31.2], [-26, 28], [6.5, 3.4], [39.9, 116.4], [31.2, 121.5], [37.5, 127], [25.2, 55.3], [43.6, -79.4], [19.4, -99.1], [59.3, 18], [-1.3, 36.8], [41, 29], [22.3, 114.2]];
const ll = (lat: number, lon: number, R: number) => { const la = (lat * Math.PI) / 180, lo = (lon * Math.PI) / 180; return new THREE.Vector3(Math.cos(la) * Math.sin(lo) * R, Math.sin(la) * R, Math.cos(la) * Math.cos(lo) * R); };

export function buildNet(): World {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x04070d);
  scene.environment = ENV.dark!;
  scene.environmentIntensity = 0.5;
  scene.fog = new THREE.Fog(0x04070d, 18, 90);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(260, 80), new THREE.MeshStandardMaterial({ color: 0x0a0f18, roughness: 0.18, metalness: 0.85 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(45, 0, -14); floor.receiveShadow = true; scene.add(floor);
  scene.add(new THREE.HemisphereLight(0x6a8ac0, 0x05070a, 0.8)); point(scene, [NX.devices, 3.2, 2.5], 0xdfeaff, 60, 14, 2);
  const spot = (x: number, y: number, z: number, tx: number, ty: number, tz: number, c = 0xffffff, i = 500, ang = 0.7) => { const s = new THREE.SpotLight(c, i, 40, ang, 0.8, 2); s.position.set(x, y, z); s.target.position.set(tx, ty, tz); s.castShadow = true; s.shadow.mapSize.set(1024, 1024); scene.add(s, s.target); return s; };
  /* --- ARPANET --- */
  const tIn = T("One of the first messages sent"), tCrash = T("But the system crashed"), tRecv = T("The message received");
  const termL = new Screen(512, 384), termR = new Screen(512, 384);
  const mkTerm = (x: number, sc: Screen, label: string, ry: number) => {
    const g = new THREE.Group(); g.position.set(NX.arpa + x, 0, 0); g.rotation.y = ry; scene.add(g);
    cyl(g, 0.5, 0.58, 0.9, mat(0x2a3038, { metalness: 0.5, roughness: 0.4 }), 0, 0.45, 0, 28);
    box(g, 1.1, 0.06, 0.8, M.iron(), 0, 0.93, 0);
    const crt = makeCRT({ w: 0.7, h: 0.55, d: 0.6, color: 0x9aa09a, screen: sc, sw: 0.56, sh: 0.42 }); crt.group.position.set(0, 0.96, 0); g.add(crt.group);
    const kb = makeKeyboard(0.6, 0.2, 0x8a908a, 4); kb.position.set(0, 0.96, 0.4); g.add(kb);
    const pl = labelPlane(label, 1.1, 0.16, { bg: "#c9a24a", px: 38 }); pl.position.set(0, 0.6, 0.55); pl.rotation.x = -0.1; g.add(pl);
    return g;
  };
  mkTerm(-2.6, termL, "UCLA · SDS Sigma 7", 0.5); mkTerm(2.6, termR, "SRI · SDS 940", -0.5);
  const link = cable([[NX.arpa - 2.0, 0.5, 0.2], [NX.arpa - 1, 0.1, 1.0], [NX.arpa + 1, 0.1, 1.0], [NX.arpa + 2.0, 0.5, 0.2]], 0.03, 0x2a2a2e, scene, 60);
  const packets: THREE.Sprite[] = []; for (let i = 0; i < 6; i++) { const p = glowSprite(0x7fd8ff, 0.32, 0); scene.add(p); packets.push(p); }
  spot(NX.arpa, 6, 5, NX.arpa, 0.5, 0, 0xc0d8ff, 420, 0.8);
  /* --- GLOBE: Internet layer (cyan) vs Web layer (amber) --- */
  const gc = new THREE.Vector3(NX.globe, 2.4, 0), GR = 2.0;
  const globe = new THREE.Group(); globe.position.copy(gc); scene.add(globe);
  const eTex = drawTex(1024, 512, (c, w, h) => { c.fillStyle = "#0e2236"; c.fillRect(0, 0, w, h); });
  { const img = new Image(); img.onload = () => { const c = (eTex as any).ctx as CanvasRenderingContext2D; c.drawImage(img, 0, 0, 1024, 512); const d = c.getImageData(0, 0, 1024, 512); for (let i = 0; i < d.data.length; i += 4) { const r = d.data[i], g = d.data[i + 1], b = d.data[i + 2]; const ocean = b > r * 1.12 && b > g * 0.95; if (ocean) { d.data[i] = 10; d.data[i + 1] = 28 + b * 0.1; d.data[i + 2] = 52 + b * 0.2; } else { const l = (r + g + b) / 3; d.data[i] = 30 + l * 0.2; d.data[i + 1] = 62 + l * 0.35; d.data[i + 2] = 70 + l * 0.2; } } c.putImageData(d, 0, 0); eTex.needsUpdate = true; }; img.src = earthUrl; }
  eTex.colorSpace = THREE.SRGBColorSpace;
  const earth = new THREE.Mesh(new THREE.SphereGeometry(GR, 96, 64), new THREE.MeshStandardMaterial({ map: eTex, roughness: 0.7, metalness: 0.05, emissive: 0xbfd4e6, emissiveMap: eTex, emissiveIntensity: 1.6 }));
  earth.castShadow = true; globe.add(earth);
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(GR * 1.04, 48, 32), new THREE.MeshBasicMaterial({ color: 0x4aa8ff, transparent: true, opacity: 0.1, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false })); globe.add(atmo);
  const inet = new THREE.Group(); globe.add(inet);
  const nodeP = CITIES.map(([a, b]) => ll(a, b, GR * 1.01));
  const nodes = instanced(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshBasicMaterial({ color: 0x66f0ff, toneMapped: false }), nodeP.map((p) => mx(p.x, p.y, p.z)));
  inet.add(nodes);
  const arcs: THREE.Curve<THREE.Vector3>[] = []; const rr = rng(4); const arcLines = new THREE.Group(); inet.add(arcLines);
  for (let i = 0; i < 46; i++) {
    const a = nodeP[Math.floor(rr() * nodeP.length)], b = nodeP[Math.floor(rr() * nodeP.length)]; if (a === b) continue;
    const mid = a.clone().add(b).multiplyScalar(0.5); mid.y += 0.02; mid.setLength(GR * (1.1 + 0.55 * (a.distanceTo(b) / (2 * GR))));
    const curve = new THREE.QuadraticBezierCurve3(a, mid.clone().multiplyScalar(1.0), b);
    arcs.push(curve);
    const g = new THREE.BufferGeometry().setFromPoints(curve.getPoints(40));
    arcLines.add(new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0x3aa8ff, transparent: true, opacity: 0.55 })));
  }
  const PN = 120, pk = new Float32Array(PN * 3), pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(pk, 3));
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xbff8ff, size: 0.06, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false, map: (glowSprite(0xffffff, 1).material as THREE.SpriteMaterial).map, alphaTest: 0.01 })); pts.frustumCulled = false; inet.add(pts);
  const web = new THREE.Group(); globe.add(web);
  const pageTex = [0, 1, 2, 3].map((k) => drawTex(256, 320, (c, w, h) => { c.fillStyle = "#f4efe0"; c.fillRect(0, 0, w, h); c.fillStyle = "#1a1a24"; c.font = "bold 24px Georgia"; c.fillText(["World Wide Web", "News", "Library", "Weather"][k], 16, 40); c.fillStyle = "#c8c0a8"; for (let i = 0; i < 8; i++) c.fillRect(16, 64 + i * 24, 220 - ((i * 37 + k * 11) % 70), 8); c.fillStyle = "#1a4ad0"; c.font = "18px Georgia"; c.fillText("link ▸  www." + ["info", "cern", "nasa", "news"][k], 16, 290); c.fillStyle = "#1a4ad0"; c.fillRect(16, 296, 150, 2); }));
  const cards: { m: THREE.Mesh; a: number; r: number; y: number }[] = [];
  for (let i = 0; i < 34; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.62), new THREE.MeshBasicMaterial({ map: pageTex[i % 4], side: THREE.DoubleSide, transparent: true, opacity: 0 })); web.add(m); cards.push({ m, a: (i / 34) * Math.PI * 2 * 2.7, r: GR * (1.9 + (i % 3) * 0.28), y: (rr() - 0.5) * 3.4 }); }
  const linkPos = new Float32Array(60 * 6); const linkGeo = new THREE.BufferGeometry(); linkGeo.setAttribute("position", new THREE.BufferAttribute(linkPos, 3));
  const links = new THREE.LineSegments(linkGeo, new THREE.LineBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0 })); links.frustumCulled = false; web.add(links);
  const linkPairs = Array.from({ length: 60 }, () => [Math.floor(rr() * 34), Math.floor(rr() * 34)]);
  const lblNet = labelPlane(["THE INTERNET", "the global network of cables & machines"], 2.4, 0.5, { bg: "#06182c", fg: "#7fe0ff", px: 40, emissive: true, border: "#2a8ac8" }); lblNet.position.set(NX.globe - 3.6, 4.9, 1.0); scene.add(lblNet);
  const lblWeb = labelPlane(["THE WORLD WIDE WEB", "linked documents that run on top of it"], 2.7, 0.5, { bg: "#2a1804", fg: "#ffd080", px: 38, emissive: true, border: "#c8882a" }); lblWeb.position.set(NX.globe + 3.6, 4.9, 1.0); scene.add(lblWeb);
  const lblTcp = labelPlane(["TCP/IP · 1983", "a common language for every network"], 2.6, 0.5, { bg: "#06182c", fg: "#cfffff", px: 38, emissive: true, border: "#2a8ac8" }); lblTcp.position.set(NX.globe, 0.4, 2.6); scene.add(lblTcp);
  const tInet = T("That began changing with ARPANET"), tTcp = T("The adoption of TCP/IP"), tWebDef = T("The Web is a system"), tIntDef = T("The Internet is the global network"), tTim = T("In 1989, Tim Berners-Lee");
  spot(NX.globe + 6, 7, 6, NX.globe, 2.4, 0, 0xcfe4ff, 900, 0.6);
  point(scene, [NX.globe - 4, 2, -3], 0x2a6aff, 40, 14, 2);
  /* --- CERN office, 1989 --- */
  const cern = new THREE.Group(); cern.position.set(NX.cern, 0, -2.6); scene.add(cern);
  const room = makeRoom(6.4, 5, 3, mat(0xd7d2c0, { roughness: 0.95 }), mat(0x6a6a6a, { roughness: 0.8 }), mat(0xcfcab8, { roughness: 1 })); room.position.set(0, 0, 1.2); room.children[3].visible = true; cern.add(room);
  const dk = makeDesk(2.2, 0.85, 0.76, mat(0xb8b2a0, { roughness: 0.6 })); cern.add(dk);
  const webScreen = new Screen(512, 384);
  const mon = makeCRT({ w: 0.5, h: 0.44, d: 0.45, color: 0x25262a, screen: webScreen, sw: 0.4, sh: 0.32 }); mon.group.position.set(0.1, 0.78, 0.0); cern.add(mon.group);
  box(cern, 0.28, 0.28, 0.28, mat(0x0c0c0e, { roughness: 0.3, metalness: 0.2 }), -0.7, 0.9, -0.05); // the NeXT cube
  box(cern, 0.3, 0.02, 0.3, mat(0x0c0c0e, { roughness: 0.3 }), -0.7, 0.76, -0.05);
  const note = labelPlane(["THIS MACHINE IS A SERVER.", "DO NOT POWER IT DOWN!!"], 0.17, 0.11, { bg: "#f6f0a0", fg: "#a01010", px: 36 }); note.position.set(-0.7, 0.95, 0.092); cern.add(note);
  const kb = makeKeyboard(0.42, 0.15, 0x2a2a2e, 4); kb.position.set(0.1, 0.78, 0.35); cern.add(kb);
  const prop = labelPlane(["INFORMATION MANAGEMENT:", "A PROPOSAL", "", "“Vague, but exciting…”"], 0.3, 0.4, { bg: "#eee8d4", fg: "#1a1a24", px: 30 }); prop.rotation.set(-Math.PI / 2 + 0.15, 0, -0.2); prop.position.set(0.85, 0.77, 0.0); cern.add(prop);
  const board = labelPlane(["HyperText", "● → ●", "  ↘ ↗", "    ●"], 2.0, 1.2, { bg: "#f4f4ee", fg: "#2a4a9a", px: 60, border: "#888" }); board.position.set(1.8, 1.7, -1.28); cern.add(board);
  const tim = makePerson({ outfit: "formal", top: 0x46536b, bottom: 0x2f333a, under: 0xdce8ee, accent: 0x5d2f3a, hair: 0x5a3d26, hairStyle: "sidePart", skin: 0xe0b896, build: "slim", accessories: ["tie", "glasses", "buttons"] }); tim.group.position.set(0.1, 0, 0.8); tim.group.rotation.y = Math.PI; cern.add(tim.group);
  point(scene, [NX.cern, 2.7, -1], 0xfff4e0, 22, 9, 2);
  /* --- data centre --- */
  const dcT = drawTex(128, 256, (c, w, h) => {
    c.fillStyle = "#14181f"; c.fillRect(0, 0, w, h); const r = rng(7);
    for (let u = 0; u < 20; u++) { c.fillStyle = "#1e242e"; c.fillRect(4, 4 + u * 12, w - 8, 10); c.fillStyle = "#0a0d12"; for (let k = 0; k < 9; k++) c.fillRect(10 + k * 7, 8 + u * 12, 5, 4); for (let k = 0; k < 6; k++) { c.fillStyle = r() > 0.4 ? "#38ff7a" : r() > 0.5 ? "#4ac8ff" : "#ffb030"; c.fillRect(80 + k * 6, 8 + u * 12, 3, 3); } }
  });
  const ledTexs = [0, 1, 2].map(() => { const t = dcT.clone(); t.needsUpdate = true; t.wrapT = THREE.RepeatWrapping; return t; });
  const rackMats = ledTexs.map((t) => new THREE.MeshStandardMaterial({ color: 0x14181f, map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 1.1, roughness: 0.5, metalness: 0.5 }));
  const rackGeo = new THREE.BoxGeometry(0.6, 2.2, 1.0);
  for (const side of [-1, 1]) for (let i = 0; i < 26; i++) {
    const m = new THREE.Mesh(rackGeo, [mat(0x1a1e26), mat(0x1a1e26), mat(0x1a1e26), mat(0x1a1e26), rackMats[(i + (side > 0 ? 1 : 0)) % 3], mat(0x1a1e26)]);
    m.position.set(NX.dc + side * 2.2, 1.1, -i * 0.62 + 1); m.rotation.y = side > 0 ? Math.PI / 2 * 0 + 0 : 0; m.castShadow = true; m.receiveShadow = true;
    m.rotation.y = side < 0 ? -Math.PI / 2 : Math.PI / 2; m.geometry = rackGeo; scene.add(m);
    // faces point to the aisle: remap which face shows the LEDs by rotating the box so that +z points to centre
    m.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
  }
  for (let i = 0; i < 17; i++) box(scene, 3.4, 0.05, 0.6, mat(0x1a1e26), NX.dc, 0.5, 0.5 - i * 1.1, false); // raised-floor cable trays down the aisle
  const dcFloor = new THREE.Mesh(new THREE.PlaneGeometry(6, 40), new THREE.MeshStandardMaterial({ color: 0x1a2430, roughness: 0.22, metalness: 0.7 })); dcFloor.rotation.x = -Math.PI / 2; dcFloor.position.set(NX.dc, 0.01, -8); scene.add(dcFloor);
  const dcCeil = box(scene, 6, 0.1, 40, mat(0x12161c), NX.dc, 3.4, -8, false); void dcCeil;
  for (let i = 0; i < 14; i++) { box(scene, 0.12, 0.05, 1.6, mat(0xffffff, { emissive: 0x7ac8ff, emissiveIntensity: 3 }), NX.dc - 0.9, 3.3, 0.5 - i * 2.6, false); box(scene, 0.12, 0.05, 1.6, mat(0xffffff, { emissive: 0x7ac8ff, emissiveIntensity: 3 }), NX.dc + 0.9, 3.3, 0.5 - i * 2.6, false); }
  for (let k = 0; k < 6; k++) cable([[NX.dc - 1.4 + k * 0.5, 3.0, 1], [NX.dc - 1.4 + k * 0.5, 3.05, -10], [NX.dc - 1.4 + k * 0.5, 3.0, -22]], 0.025, mat(k % 2 ? 0xff9a20 : 0x20c8ff, { emissive: k % 2 ? 0x883300 : 0x0a4a8a, emissiveIntensity: 1.2, roughness: 0.5 }), scene, 30);
  for (let i = 0; i < 9; i++) point(scene, [NX.dc, 3.0, -1 - i * 3.2], 0x6ab8ff, 7, 8, 2);
  const tech = makePerson({ outfit: "modern", top: 0x24425f, bottom: 0x1d222b, accent: 0x6ab8ff, hair: 0x17110d, hairStyle: "short", skin: 0x8a5a36, lower: "trousers", shoe: "shoes", accessories: ["badge", "headphones", "watch"] }); tech.group.position.set(NX.dc + 0.0, 0, -9); tech.group.rotation.y = 0.3; scene.add(tech.group);
  /* --- device evolution: desktop → laptop → smartphone --- */
  const dv = new THREE.Group(); scene.add(dv);
  const stage = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 0.1, 64), new THREE.MeshStandardMaterial({ color: 0x10151d, roughness: 0.2, metalness: 0.8 })); stage.position.set(NX.devices, 0.05, 0); scene.add(stage);
  const dScr = new Screen(512, 384);
  const dsk = makeCRT({ w: 0.6, h: 0.5, d: 0.55, color: 0xd6d0b8, screen: dScr, sw: 0.46, sh: 0.36 }); dsk.group.position.set(NX.devices - 4, 0.1, 0); dsk.group.scale.setScalar(1.6); dv.add(dsk.group);
  box(dv, 0.9, 0.12, 0.8, mat(0xd6d0b8, { roughness: 0.5 }), NX.devices - 4, 0.17, 0.2);
  const lScr = new Screen(512, 340);
  const lap = new THREE.Group(); lap.position.set(NX.devices, 0.1, 0); dv.add(lap);
  box(lap, 1.3, 0.05, 0.9, mat(0xb0b4ba, { metalness: 1, roughness: 0.25 }), 0, 0.025, 0);
  const lid = new THREE.Group(); lid.position.set(0, 0.05, -0.45); lid.rotation.x = -0.2; lap.add(lid);
  box(lid, 1.3, 0.85, 0.035, mat(0xb0b4ba, { metalness: 1, roughness: 0.25 }), 0, 0.425, 0);
  const lg = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.76), lScr.material(1.0)); lg.position.set(0, 0.425, 0.0185); lid.add(lg);
  box(lap, 1.1, 0.01, 0.5, mat(0x1a1c20, { roughness: 0.6 }), 0, 0.055, 0.15);
  const ph = makePhone(); ph.group.scale.setScalar(6.5); ph.group.position.set(NX.devices + 4, 1.4, 0); ph.group.rotation.y = -0.2; dv.add(ph.group);
  const caps = ["CAMERA", "MAP", "LIBRARY", "CALCULATOR", "COMMUNICATION", "ENTERTAINMENT", "COMPUTER"];
  const capM = caps.map((c, i) => { const m = labelPlane(c, 1.7, 0.36, { bg: "#0a1424", fg: ["#ffd08a", "#8affc0", "#ffe0a0", "#a0d0ff", "#ffa0c0", "#d0a0ff", "#ffffff"][i], px: 52, emissive: true, border: "#3a6aa8" }); dv.add(m); return m; });
  const tCaps = T("Your smartphone is now a camera");
  spot(NX.devices, 9, 6, NX.devices, 0.8, 0, 0xfff0e0, 1400, 0.9);
  { const bk = new THREE.Mesh(new THREE.PlaneGeometry(30, 7), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x2a4a72).multiplyScalar(0.4) })); bk.position.set(NX.devices, 2.4, -7.5); scene.add(bk); const rim = new THREE.Mesh(new THREE.TorusGeometry(9, 0.03, 8, 96), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x6ad0ff).multiplyScalar(0.5) })); rim.rotation.x = Math.PI / 2; rim.position.set(NX.devices, 0.12, 0); scene.add(rim); }
  shadowAll(scene);
  const dust = makeDust(260, new THREE.Vector3(140, 8, 40), new THREE.Vector3(40, 3, -6), 0.02, 0xcfe4ff, 0.35, 0.03, 5); scene.add(dust.points); dust.points.frustumCulled = false;
  const tgt = new THREE.Vector3(); let lastW = -1, lastD = -1, lastL = -1;
  const typed = (t: number, a: number) => Math.max(0, Math.min(5, Math.floor((t - a) / 0.95)));
  return {
    scene,
    update(t) {
      dust.update(t);
      // ARPANET: LOGIN → crash → "LO"
      const nTyped = typed(t, tIn + 0.8), crashed = t > tCrash + 1.4;
      const kk = Math.floor(t * 10);
      if (kk !== lastD) {
        lastD = kk;
        const sent = "LOGIN".slice(0, Math.min(nTyped, 2)) + (!crashed && nTyped > 2 ? "LOGIN".slice(2, nTyped) : "");
        termL.draw((c, w, h) => { c.fillStyle = "#06170a"; c.fillRect(0, 0, w, h); c.fillStyle = "#7dff9b"; c.font = "bold 30px monospace"; c.fillText("UCLA HOST  ·  OCT 29 1969", 16, 40); c.fillText("> " + sent + (kk % 6 < 3 ? "_" : ""), 16, 110); if (crashed) { c.fillStyle = "#ff5a4a"; c.fillText("*** CONNECTION LOST ***", 16, 200); if (kk % 4 < 2) c.fillRect(0, 160 + (kk * 17) % 120, w, 3); } });
        const got = t > tRecv - 0.4 ? "LO" : nTyped >= 1 && !crashed ? "LOGIN".slice(0, Math.min(nTyped, 2)) : crashed ? "LO" : "";
        termR.draw((c, w, h) => { c.fillStyle = "#06170a"; c.fillRect(0, 0, w, h); c.fillStyle = "#7dff9b"; c.font = "bold 30px monospace"; c.fillText("SRI HOST  ·  RECEIVING", 16, 40); c.fillText("< " + got + (kk % 6 < 3 ? "_" : ""), 16, 110); if (crashed) { c.fillStyle = "#ffd070"; c.font = "bold 90px monospace"; c.fillText("LO", 16, 260); } });
      }
      packets.forEach((p, i) => {
        const active = t > tIn + 1 && t < tCrash + 1.5 ? 1 : 0;
        const u = ((t * 0.55 + i / packets.length) % 1);
        p.position.copy(link.curve.getPointAt(u)); (p.material as THREE.SpriteMaterial).opacity = active * (0.4 + 0.6 * Math.sin(u * Math.PI));
      });
      // globe layers
      globe.rotation.y = t * 0.06;
      const aI = sstep(tInet - 0.5, tInet + 3, t), aW = sstep(tWebDef - 0.5, tWebDef + 3, t) * 0.0 + sstep(tTim - 0.5, tTim + 3, t);
      arcLines.children.forEach((l, i) => ((l as THREE.Line).material as THREE.LineBasicMaterial).opacity = 0.5 * aI * (i < 8 ? 1 : sstep(tInet, tInet + 20, t) + 0.1) * (0.6 + 0.4 * Math.sin(t * 1.5 + i)));
      (nodes.material as THREE.MeshBasicMaterial).opacity = 1; nodes.visible = aI > 0.02;
      for (let i = 0; i < PN; i++) { const c = arcs[i % arcs.length]; const p = c.getPointAt(((t * (0.12 + (i % 7) * 0.02) + i * 0.173) % 1)); pk[i * 3] = p.x; pk[i * 3 + 1] = p.y; pk[i * 3 + 2] = p.z; }
      pg.attributes.position.needsUpdate = true; (pts.material as THREE.PointsMaterial).opacity = aI;
      const hiI = 1 - 0.5 * sstep(tWebDef - 0.2, tWebDef + 0.5, t) * (1 - sstep(tWebDef + 4, tWebDef + 6, t));
      void hiI;
      cards.forEach((c, i) => { const a = c.a + t * 0.07; c.m.position.set(Math.cos(a) * c.r, c.y + Math.sin(t * 0.3 + i) * 0.08, Math.sin(a) * c.r); c.m.lookAt(0, c.y * 0.3, 0); c.m.rotateY(Math.PI); (c.m.material as THREE.MeshBasicMaterial).opacity = aW * 0.95; });
      linkPairs.forEach(([a, b], i) => { const pa = cards[a].m.position, pb = cards[b].m.position; linkPos.set([pa.x, pa.y, pa.z, pb.x, pb.y, pb.z], i * 6); });
      linkGeo.attributes.position.needsUpdate = true; (links.material as THREE.LineBasicMaterial).opacity = aW * 0.45;
      lblNet.visible = t > tIntDef - 0.5 && t < tTim + 4; lblWeb.visible = t > tWebDef - 0.5 && t < tTim + 22; lblTcp.visible = t > tTcp - 0.3 && t < tTcp + 7;
      // CERN browser
      const kw = Math.floor(t * 2);
      if (kw !== lastW) { lastW = kw; webScreen.draw((c, w, h) => { c.fillStyle = "#d8d8d4"; c.fillRect(0, 0, w, h); c.fillStyle = "#000"; c.font = "bold 26px Georgia"; c.fillText(kw % 4 < 2 ? "World Wide Web" : "CERN — Welcome", 20, 46); c.font = "20px Georgia"; c.fillText("The WorldWideWeb (W3) is a wide-area", 20, 90); c.fillText("hypermedia information retrieval initiative", 20, 118); c.fillStyle = "#1a3ae8"; ["What's out there?", "Help", "Software Products", "Technical", "Bibliography"].forEach((s, i) => { c.fillText(s, 20, 170 + i * 34); c.fillRect(20, 175 + i * 34, c.measureText(s).width, 1.5); }); if (kw % 3 === 0) { c.fillStyle = "#000"; c.fillRect(190, 140 + (kw % 5) * 34, 10, 16); } }); }
      tim.idle(t); tgt.set(0.1 + NX.cern + 0.25 * Math.sin(t * 1.3), 0.82, -2.6 + 0.3); reachArm(tim, "R", tgt);
      // data-centre blink
      ledTexs.forEach((tx, i) => { tx.offset.y = Math.floor(t * 6 + i * 3) * 0.137; });
      tech.idle(t);
      // devices
      const kd = Math.floor(t * 4);
      if (kd !== lastL) { lastL = kd; dScr.draw((c, w, h) => { c.fillStyle = "#06180a"; c.fillRect(0, 0, w, h); c.fillStyle = "#6dff6d"; c.font = "bold 26px monospace"; c.fillText("C:\\> WIN", 20, 50); c.fillText("Loading…" + ".".repeat(kd % 4), 20, 90); }); lScr.draw((c, w, h) => { const g2 = c.createLinearGradient(0, 0, w, h); g2.addColorStop(0, "#1a3a8a"); g2.addColorStop(1, "#6a9ae8"); c.fillStyle = g2; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(255,255,255,0.9)"; c.fillRect(30, 40, 200, 140); c.fillStyle = "#1a1a24"; c.font = "bold 22px sans-serif"; c.fillText("Inbox (" + (3 + (kd % 7)) + ")", 44, 76); c.fillRect(44, 96, 160, 6); c.fillRect(44, 118, 120, 6); c.fillStyle = "rgba(255,255,255,0.9)"; c.fillRect(260, 80, 200, 200); c.fillStyle = "#1a3ae8"; c.fillText("www.news", 274, 120); }); }
      caps.forEach((_, i) => { const a = sstep(tCaps + i * 0.9 - 0.2, tCaps + i * 0.9 + 0.6, t); const ang = -1.3 + i * 0.44 + Math.sin(t * 0.4) * 0.05; capM[i].position.set(NX.devices + 4 + Math.sin(ang) * 3.4, 1.4 + 0.2 * Math.sin(t + i) + (i % 2) * 0.5, Math.cos(ang) * 3.4 - 0.3); capM[i].lookAt(NX.devices + 4 + Math.sin(ang) * 7, 1.6, 12); capM[i].scale.setScalar(0.2 + 0.8 * a); (capM[i].material as THREE.MeshBasicMaterial).opacity = a; (capM[i].material as THREE.MeshBasicMaterial).transparent = true; });
      ph.group.rotation.y = -0.2 + Math.sin(t * 0.4) * 0.3;
    },
  };
}

/* ============================ UNDER THE SEA ============================ */
export const POI_DEEP: Record<string, POI> = {
  wide: { c: [0, -1.6, -8], r: 12, az: 0.35, hgt: 2, fov: 40 },
  cable: { c: [0, -2.35, -6], r: 3.2, az: 0.4, hgt: 0.4, fov: 34 },
  repeater: { c: [1.5, -2.2, -14], r: 2.8, az: 0.6, hgt: 0.4, fov: 32 },
  pulse: { c: [0, -2.4, -3], r: 1.4, az: 0.2, hgt: 0.3, fov: 28 },
};
export function buildDeep(): World {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x06303c);
  scene.fog = new THREE.FogExp2(0x063a4a, 0.07);
  scene.environment = ENV.day!; scene.environmentIntensity = 0.22;
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(120, 120, 80, 80), mat(0xffffff, { map: texSand(21, [24, 24], 0x9a9370), roughness: 1 }));
  const pp = sand.geometry.attributes.position; for (let i = 0; i < pp.count; i++) pp.setZ(i, Math.sin(pp.getX(i) * 0.4) * Math.cos(pp.getY(i) * 0.3) * 0.12 + Math.sin(pp.getX(i) * 1.7 + pp.getY(i) * 0.9) * 0.03);
  sand.geometry.computeVertexNormals(); sand.rotation.x = -Math.PI / 2; sand.position.y = -2.5; sand.receiveShadow = true; scene.add(sand);
  const sunL = new THREE.DirectionalLight(0x9ae8ff, 2.2); sunL.position.set(6, 14, 4); sunL.target.position.set(0, -2.5, -8); sunL.castShadow = true; sunL.shadow.mapSize.set(2048, 2048); Object.assign(sunL.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 50 }); scene.add(sunL, sunL.target);
  scene.add(new THREE.HemisphereLight(0x5ac8e8, 0x0a2a30, 0.7));
  const pts: [number, number, number][] = [[0, -2.42, 4], [0.8, -2.42, -2], [-0.6, -2.42, -8], [0.6, -2.42, -16], [-0.2, -2.42, -26]];
  const cab = cable(pts, 0.05, mat(0x2a2a2a, { roughness: 0.6, metalness: 0.5 }), scene, 90);
  for (let i = 0; i < 60; i++) { const p = cab.curve.getPointAt(i / 60); const b = box(scene, 0.01, 0.012, 0.09, mat(0x9a7a30, { metalness: 1, roughness: 0.4 }), p.x, p.y + 0.045, p.z); b.rotation.y = 0.3; }
  const rp = cab.curve.getPointAt(0.55);
  const rep = new THREE.Group(); rep.position.copy(rp); rep.position.y += 0.1; scene.add(rep);
  cyl(rep, 0.3, 0.3, 1.2, mat(0x8a8f96, { metalness: 0.9, roughness: 0.35 }), 0, 0.15, 0, 28, "z"); for (const z of [-0.5, 0.5]) cyl(rep, 0.34, 0.34, 0.1, M.steel(), 0, 0.15, z, 28, "x").rotation.x = Math.PI / 2;
  const pulses: THREE.Sprite[] = []; for (let i = 0; i < 14; i++) { const s = glowSprite(0x8ae8ff, 0.5, 0.0); scene.add(s); pulses.push(s); }
  const rr = rng(8); for (let i = 0; i < 60; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.15 + rr() * 0.5, 0), mat(0x5a625a, { roughness: 1 })); r.position.set((rr() - 0.5) * 30, -2.5 + 0.05, -rr() * 40 + 8); if (Math.abs(r.position.x) < 1.4) r.position.x += 2.4; r.castShadow = true; scene.add(r); }
  const fishM: THREE.Matrix4[] = []; for (let i = 0; i < 70; i++) fishM.push(mx(0, 0, 0));
  const fish = instanced(new THREE.ConeGeometry(0.06, 0.28, 6).rotateX(Math.PI / 2), mat(0xcfe0e8, { metalness: 0.7, roughness: 0.3 }), fishM); scene.add(fish);
  const bub = new Float32Array(120 * 3), bg = new THREE.BufferGeometry(); bg.setAttribute("position", new THREE.BufferAttribute(bub, 3));
  const bubbles = new THREE.Points(bg, new THREE.PointsMaterial({ color: 0xcfffff, size: 0.04, transparent: true, opacity: 0.5, depthWrite: false, map: (glowSprite(0xffffff, 1).material as THREE.SpriteMaterial).map, alphaTest: 0.01 })); bubbles.frustumCulled = false; scene.add(bubbles);
  // kelp strands rising from the rocks
  for (let i = 0; i < 7; i++) { const k = cyl(scene, 0.012, 0.045, 1.3 + (i % 3) * 0.35, mat(0x2a6a42, { roughness: 0.8 }), -4.5 + i * 1.4, -1.85 + (i % 3) * 0.17, -11 - (i % 2) * 2.5, 7); k.rotation.z = (i % 3 - 1) * 0.09; }
  const shafts = makeShaft(14, 1.2, 3.2, 0x9ae8ff, 0.14); shafts.position.set(2, 8, -6); shafts.rotation.set(0.2, 0.5, 0.25); scene.add(shafts);
  shadowAll(scene);
  const m4 = new THREE.Matrix4();
  return {
    scene,
    update(t) {
      pulses.forEach((p, i) => { const u = (t * 0.12 + i / pulses.length) % 1; p.position.copy(cab.curve.getPointAt(u)); p.position.y += 0.08; (p.material as THREE.SpriteMaterial).opacity = 0.9 * Math.sin(u * Math.PI); });
      for (let i = 0; i < 70; i++) { const a = t * (0.2 + (i % 5) * 0.04) + i, R = 4 + (i % 7); m4.compose(new THREE.Vector3(Math.cos(a) * R + 3, -1.2 + Math.sin(i) * 0.8, -8 + Math.sin(a) * R), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -a + Math.PI, 0)), new THREE.Vector3(1, 1, 1)); fish.setMatrixAt(i, m4); }
      fish.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < 120; i++) { bub[i * 3] = Math.sin(i * 12.9) * 10 + Math.sin(t + i) * 0.1; bub[i * 3 + 1] = -2.5 + ((t * 0.5 + i * 0.37) % 6); bub[i * 3 + 2] = -8 + Math.cos(i * 7.7) * 12; }
      bg.attributes.position.needsUpdate = true;
    },
  };
}

/* ============================ FINALE: the hall of eras ============================ */
export const RZ = 14;
export const POI_RECAP: Record<string, POI> = Object.fromEntries(
  Array.from({ length: 11 }, (_, i) => [`s${i}`, { c: [0, 2.05, -i * RZ] as [number, number, number], r: 3.8, az: 0.45 - (i % 3) * 0.4, hgt: 0.6, fov: 34 } as POI]),
);
POI_RECAP.hall = { c: [0, 2.0, -60], r: 26, az: 0.12, hgt: 4, fov: 44 };
POI_RECAP.end = { c: [0, 1.8, -10 * RZ - 8], r: 12, az: 0.0, hgt: 0.2, fov: 40 };
// the transistor + chip pair is a wide two-object exhibit: give it more room
POI_RECAP.s6 = { ...POI_RECAP.s6, r: 5.4 };
// the opening push-in was close enough to clip the "ANCIENT COUNTING" plate: give it room
POI_RECAP.s0 = { ...POI_RECAP.s0, r: 5.2, az: 0.3, hgt: 0.8 };
export function buildRecap(): World {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05070b); scene.environment = ENV.room!; scene.environmentIntensity = 0.55; scene.fog = new THREE.Fog(0x05070b, 12, 130);
  const L = 11 * RZ + 30;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(40, L + 40), new THREE.MeshStandardMaterial({ color: 0x0b0e14, roughness: 0.12, metalness: 0.9 })); fl.rotation.x = -Math.PI / 2; fl.position.z = -L / 2 + 10; scene.add(fl);
  const eras = [0xffb35c, 0xffa347, 0xd9a35a, 0xff7e3a, 0xe8a050, 0x6ad0ff, 0x7ad8ff, 0x4aa0ff, 0x7af0ff, 0x9b8cff, 0xffe0b0];
  const label = ["ANCIENT COUNTING", "THE ANTIKYTHERA MECHANISM", "MECHANICAL CALCULATORS", "PUNCHED CARDS", "GIANT ENGINES", "VACUUM TUBES", "TRANSISTORS · INTEGRATED CIRCUITS", "MICROPROCESSORS", "PERSONAL COMPUTERS · NETWORKS", "SMARTPHONES", "ARTIFICIAL INTELLIGENCE"];
  const years = ["c. 2000 BCE", "c. 100 BCE", "1642", "1801", "1822 – 1843", "1945", "1947 – 1959", "1971", "1975 – 1993", "2007", "2012 – today"];
  const upd: ((t: number) => void)[] = [];
  const pedestal = (z: number, c: number) => {
    cyl(scene, 1.1, 1.25, 0.2, mat(0x151b24, { metalness: 0.8, roughness: 0.25 }), 0, 0.1, z, 48);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.02, 8, 64), new THREE.MeshBasicMaterial({ color: c, toneMapped: false })); ring.rotation.x = Math.PI / 2; ring.position.set(0, 0.21, z); scene.add(ring);
    for (let k = 0; k < 2; k++) { const a = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.04, 8, 64, Math.PI), new THREE.MeshBasicMaterial({ color: c, toneMapped: false })); a.position.set(0, 0, z - 3 + k * 6); scene.add(a); }
    const pl = labelPlane([label[Math.round(-z / RZ)], years[Math.round(-z / RZ)]], 3.2, 0.7, { bg: "#08101a", fg: "#ffe8c0", px: 44, emissive: true, border: "#" + c.toString(16).padStart(6, "0") }); pl.position.set(-2.15, 0.9, z + 0.6); pl.rotation.y = 0.5; scene.add(pl);
    const l = new THREE.PointLight(c, 12, 20, 2); l.position.set(0, 3.6, z + 1.2); scene.add(l);
    const sp = new THREE.SpotLight(0xfff4e0, 36, 12, 0.55, 0.65, 2); sp.position.set(0.8, 4.6, z + 0.8); sp.target.position.set(0, 1.6, z); scene.add(sp, sp.target);
    const bk = new THREE.Mesh(new THREE.CircleGeometry(0.9, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(0.09), transparent: true, opacity: 0.9 })); bk.position.set(0, 2.1, z - 1.7); scene.add(bk);
    const sp2 = new THREE.SpotLight(0xfff4e0, 25, 11, 0.6, 1.0, 2); sp2.position.set(0.6, 4.3, z + 1.0); sp2.target.position.set(0, 2.0, z); scene.add(sp2, sp2.target);
    const pl2 = new THREE.Mesh(new THREE.CircleGeometry(0.95, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(0.3) })); pl2.rotation.x = -Math.PI / 2; pl2.position.set(0, 1.44, z); scene.add(pl2);
  };
  eras.forEach((c, i) => pedestal(-i * RZ, c));
  { const pts: THREE.Vector3[] = []; for (let i = 0; i < 40; i++) pts.push(new THREE.Vector3(0, 0.32, -(L - 70) * (i / 39) + 6)); const route = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineDashedMaterial({ color: 0xffd9a0, dashSize: 1.2, gapSize: 0.8, transparent: true, opacity: 0.85 })); route.computeLineDistances(); scene.add(route); }
  const place = (g: THREE.Object3D, i: number, y: number, s: number, f?: (t: number, pivot: THREE.Group) => void) => {
    const pivot = new THREE.Group(); pivot.position.set(0, y, -i * RZ); scene.add(pivot);
    g.scale.setScalar(s); g.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(g); const ctr = bb.getCenter(new THREE.Vector3());
    g.position.x -= ctr.x; g.position.z -= ctr.z; g.position.y += (y + 0.5) - ctr.y - y;
    pivot.add(g); shadowAll(pivot);
    if (f) upd.push((t) => f(t, pivot));
  };
  const ab = makeAbacus(); ab.set([3, 7, 1, 8, 0, 4, 6]); const abG = new THREE.Group(); abG.add(ab.group); place(abG, 0, 1.6, 3.2, (t, p) => { p.rotation.y = t * 0.14; });
  const ant = buildGearTrain([{ N: 28, x: 0, y: 0, z: 0, thick: 0.006, seed: 4, spokes: 4 }, { N: 18, x: Math.cos(0.5) * 0.0024 * 23, y: Math.sin(0.5) * 0.0024 * 23, z: 0, mesh: 0, alpha: 0.5, thick: 0.006, seed: 6 }] as any, 0.0024); const antG = new THREE.Group(); antG.add(ant.group); place(antG, 1, 1.6, 20, (t, p) => { ant.setAngle(t); p.rotation.y = t * 0.12; });
  const wh = new THREE.Group(); for (let i = 0; i < 4; i++) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 36), new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: 1, roughness: 0.3 })); w.rotation.x = Math.PI / 2; w.position.x = (i - 1.5) * 0.12; wh.add(w); } place(wh, 2, 1.5, 9, (t, p) => { p.rotation.y = t * 0.14; });
  const cards = new THREE.Group(); for (let i = 0; i < 7; i++) { const c = makeCard(i, 0.187, 0.083); c.position.set(i * 0.02, i * 0.006, -i * 0.03); c.rotation.y = -0.2 - i * 0.05; cards.add(c); } place(cards, 3, 1.5, 9, (t, p) => { p.rotation.y = t * 0.12; });
  const gearsAE = buildGearTrain([{ N: 40, x: 0, y: 0, z: 0, thick: 0.01, seed: 3, spokes: 6 }, { N: 24, x: Math.cos(0.8) * 0.0024 * 32, y: Math.sin(0.8) * 0.0024 * 32, z: 0, mesh: 0, alpha: 0.8, thick: 0.01, seed: 8 }] as any, 0.0024); const aeG = new THREE.Group(); aeG.add(gearsAE.group); place(aeG, 4, 1.6, 20, (t, p) => { gearsAE.setAngle(t * 0.8); p.rotation.y = t * 0.1; });
  const vt = makeVacuumTube(); const vtG = new THREE.Group(); vtG.add(vt.group); vt.group.position.y = -0.06; place(vtG, 5, 1.6, 14, (t, p) => { vt.setGlow(0.6 + 0.4 * Math.sin(t * 4)); p.rotation.y = t * 0.16; });
  const tr = makeTransistorCan(); const trG = new THREE.Group(); tr.position.y = -0.01; trG.add(tr); const chip = makeChip(0.04, 0.012, 7); chip.position.set(0.014, -0.01, 0); chip.scale.setScalar(0.5); trG.add(chip); tr.position.x = -0.012; place(trG, 6, 1.5, 38, (t, p) => { p.rotation.y = t * 0.16; });
  trG.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.material = mat(0x878f98, { metalness: 0.85, roughness: 0.48 }); });
  const die = makeDie(0.2); const dG = new THREE.Group(); dG.add(die.group); dG.rotation.x = Math.PI / 2.4; place(dG, 7, 1.6, 9, (t) => { die.update(t); });
  const pcs = new Screen(256, 192); const pcM = new THREE.Group(); const crt = makeCRT({ w: 0.36, h: 0.3, d: 0.36, screen: pcs }); crt.group.position.y = -0.15; pcM.add(crt.group); place(pcM, 8, 1.5, 6, (t, p) => { p.rotation.y = Math.sin(t * 0.5) * 0.6; pcs.draw((c, w, h) => { c.fillStyle = "#031a05"; c.fillRect(0, 0, w, h); c.fillStyle = "#6dff6d"; c.font = "bold 22px monospace"; c.fillText("HELLO, WORLD", 14, 50); c.fillText("] _", 14, 90); }); });
  const ph = makePhone(); const phG = new THREE.Group(); phG.add(ph.group); place(phG, 9, 1.5, 6.5, (t, p) => { p.rotation.y = t * 0.16; });
  const nn = makeNeural([4, 7, 7, 3], 0.06); place(nn.group, 10, 1.6, 9, (t, p) => { nn.update(t); p.rotation.y = t * 0.08; });
  const portal = new THREE.Mesh(new THREE.CircleGeometry(6, 48), new THREE.MeshBasicMaterial({ color: 0xfff3dd, toneMapped: false, fog: false })); portal.position.set(0, 3, -L + 28); scene.add(portal);
  const pg = glowSprite(0xffd9a0, 60, 0.9); pg.position.set(0, 3, -L + 27); scene.add(pg);
  const cl = new THREE.PointLight(0xffe0b0, 12, 22, 2); scene.add(cl); const cl2 = new THREE.PointLight(0x6ab8ff, 8, 22, 2); scene.add(cl2);
  const dust = makeDust(500, new THREE.Vector3(16, 8, L), new THREE.Vector3(0, 3.5, -L / 2 + 10), 0.05, 0xffe9c4, 0.5, 0.15, 9); scene.add(dust.points); dust.points.frustumCulled = false;
  return { scene, update(t, cam) { cl.position.set(cam.position.x + 0.8, 2.6, cam.position.z - 2); cl2.position.set(cam.position.x - 1.2, 0.8, cam.position.z - 6); upd.forEach((f) => f(t)); dust.update(t); } };
}
void texWood; void texPlaster; void flicker; void ball; void makeVacuumTube;
