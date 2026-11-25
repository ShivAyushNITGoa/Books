import * as T from '../../../engine/vendor/three.module.js';
import {canvasTexture} from '../assets/drawing.js';
import {hash} from '../direction/math.js';

/**
 * One continuous World War Two airfield world, ~3 km across:
 * gentle plain, hills at the rim, one heightfield shared by every set —
 * airfield, bombing range, Skinner's lab, exhibition hangar, launch pad,
 * cancellation corner and the modern parking lot punchline.
 */
export const SETS = {
  runway: {x: -230, z: 260, length: 560, width: 44},
  hangars: [
    {x: -430, z: 170, w: 44, d: 26, h: 12},
    {x: -360, z: 170, w: 36, d: 22, h: 10},
  ],
  tower: {x: -486, z: 205, w: 14, d: 14, h: 24},
  waterTower: {x: -534, z: 318},
  fuelFarm: {x: -474, z: 118},
  barracks: [
    {x: -556, z: 150, w: 30, d: 12, h: 6},
    {x: -556, z: 200, w: 30, d: 12, h: 6},
    {x: -556, z: 250, w: 30, d: 12, h: 6},
  ],
  windsock: {x: -318, z: 330},
  range: {x: 450, z: -50, radius: 30},
  lab: {x: -150, z: -355, w: 52, d: 22, h: 10},
  porch: {x: -146, z: -343},
  hangar: {x: 150, z: -80, w: 48, d: 28, h: 17},
  cone: {x: 152, z: -74, y: 7.2},
  engineerDesk: {x: 180, z: -62},
  cancelDesk: {x: 157, z: -108},
  pad: {x: 80, z: 420},
  lot: {x: 515, z: 515, w: 74, d: 58},
  pigeon: {x: 515, z: 515, y: 0},
};

/** Solid boxes the camera must never enter (audit volumes). */
export const SOLIDS = [
  {name: 'hangar', x1: 124, x2: 176, z1: -96, z2: -64, y2: 19},
  {name: 'lab', x1: -178, x2: -124, z1: -368, z2: -346, y2: 12},
  {name: 'tower', x1: -495, x2: -477, z1: 196, z2: 214, y2: 26},
  {name: 'hangar-west', x1: -454, x2: -406, z1: 154, z2: 186, y2: 14},
  {name: 'hangar-east', x1: -380, x2: -340, z1: 156, z2: 184, y2: 12},
  {name: 'engineer-desk', x1: 173, x2: 188, z1: -70, z2: -55, y2: 4},
  {name: 'cancel-desk', x1: 150, x2: 166, z1: -116, z2: -101, y2: 4},
  {name: 'water-tower', x1: -546, x2: -522, z1: 306, z2: 330, y2: 34},
  {name: 'fuel-tanks', x1: -494, x2: -454, z1: 100, z2: 136, y2: 14},
  {name: 'barracks', x1: -574, x2: -538, z1: 142, z2: 258, y2: 9},
  {name: 'pad-gantry', x1: 70, x2: 92, z1: 404, z2: 424, y2: 22},
];

/** Gentle plain; hills only at the rim so every set reads as one base. */
export function heightAt(x, z) {
  const r = Math.hypot(x, z);
  let h = 4.2
    + 2.4 * Math.sin(x * 0.006 + 1.7) * Math.cos(z * 0.005 - 0.6)
    + 3.0 * (hash(Math.round(x / 90), Math.round(z / 90)) - 0.5);
  const rim = Math.max(0, (r - 1050) / 420);
  // Bounded foothills, not an unbounded bowl: the old quadratic rim rose
  // over two kilometres at the plane corners and filled the entire skyline.
  h += 160 * (1 - Math.exp(-rim * rim * 2));
  return h;
}

const GRASS = new T.Color('#7d9255');
const DRY = new T.Color('#99905c');
const ROCK = new T.Color('#84796a');
const DARK = new T.Color('#68804a');

export function buildGeography(scene, k) {
  const group = new T.Group();
  scene.add(group);
  const G = {group};
  // Ground plane with altitude/noise vertex colours: green plain → dry rises →
  // rocky rim. 200² segments keep the horizon smooth at 1080p.
  const geo = new T.PlaneGeometry(3400, 3400, 200, 200);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const c = new T.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const h = heightAt(x, z);
    pos.setY(i, h - 0.4);
    const dry = Math.max(0, Math.min(1, (h - 14) / 46));
    const rock = Math.max(0, Math.min(1, (h - 90) / 130));
    c.copy(GRASS).lerp(DRY, dry).lerp(ROCK, rock);
    const n = hash(Math.round(x / 46), Math.round(z / 46));
    if (n > 0.72) c.lerp(DARK, (n - 0.72) * 1.4);
    else if (n < 0.2) c.lerp(DRY, (0.2 - n) * 1.1);
    colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new T.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  // Neutral mottling breaks up flat vertex-colour triangles at ground level.
  // Seeded periodic noise has matching tile edges and is stable across renders.
  const turf=canvasTexture(512,512,ctx=>{
    const image=ctx.createImageData(512,512);
    for(let y=0;y<512;y++)for(let x=0;x<512;x++){
      const value=219+Math.sin(x*Math.PI/32)*Math.sin(y*Math.PI/64)*9+(hash(x,y)-.5)*24;
      const i=(y*512+x)*4;image.data[i]=value;image.data[i+1]=value;image.data[i+2]=value;image.data[i+3]=255;
    }ctx.putImageData(image,0,0);
  });
  turf.wrapS=turf.wrapT=T.RepeatWrapping;turf.repeat.set(150,150);turf.anisotropy=4;
  const ground = new T.Mesh(geo, own('#ffffff', {vertexColors: true,map:turf,shininess:0}));
  ground.name = 'airfield plain';
  ground.castShadow = false; ground.receiveShadow = true;
  group.add(ground);
  // Dirt patches under the sets
  const patch = (x, z, rx, rz, color) => {
    const g = new T.CircleGeometry(1, 56);
    const pa = g.attributes.position;
    for (let i = 0; i < pa.count; i++) {
      const wx = x + pa.getX(i) * rx, wz = z + pa.getY(i) * rz;
      pa.setXYZ(i, wx, heightAt(wx, wz) + 0.15, wz);
    }
    g.computeVertexNormals();
    const p = new T.Mesh(g, k.material(color));
    p.receiveShadow = true; p.castShadow = false;
    group.add(p);
    return p;
  };
  patch(SETS.runway.x, SETS.runway.z, SETS.runway.length / 2 + 14, SETS.runway.width / 2 + 16, '#6b7a52');
  patch(SETS.range.x, SETS.range.z, 95, 95, '#8a9460');
  patch(SETS.lab.x, SETS.lab.z + 8, 55, 40, '#77875a');
  patch(SETS.hangar.x, SETS.hangar.z + 6, 70, 55, '#74845a');
  patch(SETS.pad.x, SETS.pad.z, 60, 60, '#7a8a58');
  patch(SETS.lot.x, SETS.lot.z, SETS.lot.w / 2, SETS.lot.d / 2, '#4a4e55');
  // Worn apron next to the hangar line + service tracks
  patch(-396, 148, 74, 26, '#6e7757');
  patch(SETS.tower.x + 26, SETS.tower.z + 8, 30, 22, '#75805a');
  patch(SETS.lab.x + 34, SETS.lab.z + 26, 26, 18, '#7c8a5c');
  const track = (x, z, w, d) => patch(x, z, w / 2, d / 2, '#87905f');
  track(-230, 196, 380, 9);          // runway-to-apron service track
  track(-60, -180, 10, 300);         // lab approach track
  track(118, 170, 9, 240);           // exhibition-hangar approach
  track(80, 250, 9, 300);            // pad service track
  return {
    ...G,
    stats: {
      worldWidthMeters: 3000, sharedLandAndSeabed: true,
      runwayLengthMeters: SETS.runway.length,
      rangeRadiusMeters: SETS.range.radius,
      groundSegments: 200 * 200,
    },
    update() {},
  };
}

/** Fresh material instance — k.material() caches shared instances. */
function own(color, opts = {}) {
  return new T.MeshPhongMaterial({color, shininess: 14, specular: '#778d88', ...opts});
}
