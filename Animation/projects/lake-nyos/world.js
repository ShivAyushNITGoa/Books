import * as T from '../../engine/vendor/three.module.js';
import {drawingKit, canvasTexture} from './assets/drawing.js';
import {buildGeography, heightAt, VILLAGE_SW, VILLAGE_NE, SECTION, BOTTLE, PIPES} from './environment/geography.js';
import {buildAtmosphere} from './environment/atmosphere.js';
import {buildWater} from './environment/waves.js';
import {buildSection, buildBottle, buildPipes, buildVillage, buildCattle, buildBirds} from './environment/props.js';
import {buildCloud} from './environment/cloud.js';
import {drawPerson} from '../black-box-rebuilt/world.js';

export const CAST = [
  {id: 'villager-a', kind: 'search', x: -322, z: -328},
  {id: 'villager-b', kind: 'engineer', x: -372, z: -372},
  {id: 'ne-farmer', kind: 'search', x: 345, z: -392},
  {id: 'pipe-engineer', kind: 'engineer', x: 143, z: -128},
  {id: 'section-observer', kind: 'search', x: -58, z: 690},
].map(spec => ({...spec, y: heightAt(spec.x, spec.z) + 0.02}));

function buildCast(scene, k) {
  return CAST.map(spec => {
    const canvas = document.createElement('canvas'); canvas.width = 384; canvas.height = 640;
    const tex = new T.CanvasTexture(canvas); tex.colorSpace = T.SRGBColorSpace;
    const group = new T.Group(); group.position.set(spec.x, spec.y, spec.z); scene.add(group);
    const plane = k.mesh(group, new T.PlaneGeometry(1.9, 2.8),
      new T.MeshBasicMaterial({map: tex, transparent: true, alphaTest: 0.05, side: T.DoubleSide}), 0, 1.4, 0);
    const shadowMap = canvasTexture(64, 64, c => {
      const g = c.createRadialGradient(32, 32, 1, 32, 32, 30);
      g.addColorStop(0, '#14283060'); g.addColorStop(1, '#14283000');
      c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    });
    const shadow = k.mesh(scene, new T.PlaneGeometry(1.8, 1),
      new T.MeshBasicMaterial({map: shadowMap, transparent: true, depthWrite: false}), spec.x, spec.y + 0.025, spec.z);
    shadow.rotation.x = -Math.PI / 2;
    return {...spec, canvas, tex, group, plane};
  });
}

export function buildWorld(scene) {
  const k = drawingKit();
  const atmosphere = buildAtmosphere(scene);
  const geography = buildGeography(scene, k);
  const water = buildWater(scene);
  const section = buildSection(scene, k);
  const bottle = buildBottle(scene, k);
  const pipes = buildPipes(scene, k);
  const villageSW = buildVillage(scene, k, VILLAGE_SW, 11);
  const villageNE = buildVillage(scene, k, VILLAGE_NE, 47);
  const cattle = buildCattle(scene, k, VILLAGE_NE, 83);
  const cloud = buildCloud(scene);
  const people = buildCast(scene, k);
  const birds = buildBirds(scene, k);
  return {
    atmosphere, geography, water, section, bottle, pipes, villageSW, villageNE, cattle, cloud, people, birds,
    staticRoots: [section.group, villageSW.group, villageNE.group],
    stats: {
      ...geography.stats, water: water.stats,
      huts: villageSW.huts + villageNE.huts, cattle: cattle.herd.length, pipes: 3, cloudPuffs: cloud.puffs.length,
      sectionWidthMeters: SECTION.width, sectionHeightMeters: SECTION.height,
      bottleHeightMeters: 34, cast: people.length,
      repeatedOrbitController: false,
    },
    update(state, camera) {
      section.update(state);
      bottle.update(state);
      pipes.update(state);
      villageSW.update(state);
      villageNE.update(state);
      cattle.update(state);
      cloud.update(state);
      birds.update(state);
      for (const person of people) {
        drawPerson(person, state.t, camera.position);
        person.plane.rotation.y = Math.atan2(camera.position.x - person.x, camera.position.z - person.z);
      }
      water.update(state);
      return atmosphere.update(camera, state);
    },
  };
}
