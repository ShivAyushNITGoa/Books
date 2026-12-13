// Foreground Botanical & Garden Details: Boxwood Hedges, Terracotta Flower Pots,
// Wooden Solitary Bee Hotels, and Stream Lily Pads & Lotus Blossoms.
import * as THREE from 'three';
import { terrainHeight } from './terrain.js';
import { createWoodMaterial } from './materials.js';

export function buildGardenDetails(scene) {
  const hedgeMat = new THREE.MeshLambertMaterial({ color: 0x365314 });
  const potMat = new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.78 });
  const lavenderMat = new THREE.MeshLambertMaterial({ color: 0xa855f7 });
  const marigoldMat = new THREE.MeshLambertMaterial({ color: 0xf59e0b });
  const woodMat = createWoodMaterial('#9c6644');
  const lilyMat = new THREE.MeshLambertMaterial({ color: 0x15803d });
  const lotusMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.4 });

  // 1. Clipped Boxwood Hedge Borders flanking the stepping-stone walkway & Mr. Syn Plaza
  [[-4.8, -10], [4.8, -10], [-4.8, -88], [4.8, -88], [-9.5, -176], [9.5, -176]].forEach(([hx, hz]) => {
    const hedge = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.1, 10.5), hedgeMat);
    hedge.position.set(hx, terrainHeight(hx, hz) + 0.55, hz);
    scene.add(hedge);
  });

  // 2. Terracotta Flower Pots with Blooming Lavender & Marigolds
  [[-3.8, 3.2], [3.8, 3.2], [-4.2, -31], [4.2, -31], [-4.5, -66], [4.5, -66], [-4.8, -178], [4.8, -178]].forEach(([px, pz], idx) => {
    const pot = new THREE.Group();
    pot.position.set(px, terrainHeight(px, pz), pz);
    const vessel = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.32, 0.65, 10), potMat);
    vessel.position.y = 0.32;
    const bloom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.46, 0), idx % 2 === 0 ? lavenderMat : marigoldMat);
    bloom.position.y = 0.85;
    pot.add(vessel, bloom);
    scene.add(pot);
  });

  // 3. Wooden Solitary Bee Hotels mounted near the orchard & barn
  [[-12.2, -14], [12.4, -22], [-12.2, -62]].forEach(([bx, bz]) => {
    const hotel = new THREE.Group();
    hotel.position.set(bx, terrainHeight(bx, bz), bz);
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.4, 0.18), woodMat);
    post.position.y = 1.2;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.1, 0.45), woodMat);
    frame.position.y = 2.6;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.82, 0.5, 4), potMat);
    roof.position.y = 3.4;
    roof.rotation.y = Math.PI / 4;
    hotel.add(post, frame, roof);
    scene.add(hotel);
  });

  // 4. Floating Lily Pads & Pink Lotus Blossoms on the reflective meadow stream
  [[19.2, 26], [18.5, 22], [21.0, 6], [22.2, -4], [20.5, -18]].forEach(([lx, lz]) => {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.06, 12), lilyMat);
    pad.position.set(lx, -3.95, lz);
    const lotus = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), lotusMat);
    lotus.position.set(lx, -3.78, lz);
    scene.add(pad, lotus);
  });
}
