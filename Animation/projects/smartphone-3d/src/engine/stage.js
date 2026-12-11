import * as THREE from 'three';
import {mat, metal, emissive, plane, box, contactShadow, dustField, glowSprite, softGradientTexture, gridTexture, makeLabel, tubeCurve} from './gfx.js';

export function makeBackdrop({top = '#0b1220', bottom = '#05080d', glow = '#1b3a5c'} = {}) {
  const g = new THREE.Group();
  const tex = softGradientTexture([[0, top], [0.55, bottom], [1, '#03050a']], 512, 768);
  const wall = plane(32, 20, new THREE.MeshBasicMaterial({map: tex}), 0, 9, -9);
  wall.renderOrder = -2;
  g.add(wall);
  const glowTex = softGradientTexture([[0, 'rgba(90,150,220,.16)'], [0.6, 'rgba(20,50,90,.05)'], [1, 'rgba(0,0,0,0)']], 256, 256);
  const haze = plane(26, 18, new THREE.MeshBasicMaterial({map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false}), 0, 8, -8.2);
  haze.renderOrder = -1;
  g.add(haze);
  return g;
}

export function makeFloor({color = '#0c1017', grid = true, size = 24} = {}) {
  const g = new THREE.Group();
  const floor = plane(size, size, mat(color, {roughness: 0.96, metalness: 0.02}), 0, 0, 0, -Math.PI / 2);
  floor.receiveShadow = true;
  g.add(floor);
  if (grid) {
    const tex = gridTexture(32, 1024, 'rgba(120,170,255,.055)');
    const gridMesh = plane(size, size, new THREE.MeshBasicMaterial({map: tex, transparent: true, depthWrite: false, opacity: 0.65}), 0, 0.003, 0, -Math.PI / 2);
    gridMesh.renderOrder = 1;
    g.add(gridMesh);
  }
  return g;
}

export function makeBench({top = '#20262f', edge = '#3a4655', width = 5.2, depth = 2.6, height = 0.82, front = true} = {}) {
  const g = new THREE.Group();
  const topMat = mat(top, {roughness: 0.55, metalness: 0.12});
  const topMesh = box(width, 0.075, depth, topMat, 0, height, 0);
  topMesh.receiveShadow = true;
  g.add(topMesh);
  const edgeMesh = box(width + 0.03, 0.012, depth + 0.03, mat(edge, {roughness: 0.4, metalness: 0.3}), 0, height + 0.04, 0);
  g.add(edgeMesh);
  if (front) {
    const panel = box(width, height - 0.08, 0.08, mat('#0a0d13', {roughness: 0.9}), 0, (height - 0.08) / 2, depth / 2 + 0.04);
    g.add(panel);
  }
  return g;
}

export function makeWorkLight({pos = [0, 2.2, -2.4], color = '#ffd6a0', intensity = 2.2} = {}) {
  const g = new THREE.Group();
  const arm = tubeCurve([[pos[0], pos[1], pos[2]], [pos[0] + 0.6, pos[1] + 0.1, pos[2] + 0.2]], 0.012, metal('#596373', 0.3), 16);
  arm.position.set(0, 0, 0);
  g.add(arm);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.3, 24, 1, true), mat('#2a3038', {roughness: 0.6, metalness: 0.3}));
  shade.position.set(pos[0] + 0.6, pos[1] + 0.1, pos[2] + 0.2);
  shade.rotation.x = Math.PI;
  g.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 12), emissive(color, 2.8));
  bulb.position.set(pos[0] + 0.6, pos[1] + 0.1, pos[2] + 0.2);
  g.add(bulb);
  const halo = glowSprite(color, 0.9, 0.35);
  halo.position.set(pos[0] + 0.6, pos[1] + 0.1, pos[2] + 0.2);
  g.add(halo);
  const light = new THREE.PointLight(color, intensity, 7, 2);
  light.position.set(pos[0] + 0.6, pos[1] + 0.1, pos[2] + 0.2);
  light.castShadow = false;
  g.add(light);
  return g;
}

export function makeHaze() {
  const tex = softGradientTexture([[0, 'rgba(120,180,255,.06)'], [0.5, 'rgba(40,80,140,.025)'], [1, 'rgba(0,0,0,0)']], 256, 256);
  const mesh = plane(30, 18, new THREE.MeshBasicMaterial({map: tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false}), 0, 10, -7);
  mesh.renderOrder = 0;
  return mesh;
}

export function makeDust(count = 180, seed = 11) {
  const dust = dustField(count, [10, 6, 10], seed, '#a8c9ff', 0.035);
  dust.renderOrder = 2;
  return dust;
}

export function addFloorLabel(text, x = 0, z = 0, color = '#8fb7e8') {
  const label = makeLabel(text, {width: 1.6, height: 0.24, fontSize: 24, bg: 'transparent', color, align: 'center'});
  label.position.set(x, 0.012, z);
  label.rotation.x = -Math.PI / 2;
  return label;
}
