import * as T from '../../engine/vendor/three.module.js';
import {drawingKit, canvasTexture, batchStatic} from './assets/drawing.js';
import {buildGeography, heightAt, SETS} from './environment/geography.js';
import {buildAtmosphere} from './environment/atmosphere.js';
import {buildAirfield, buildRange, buildLab, buildHangar, buildPad, buildCancel, buildLot, buildFlock} from './environment/props.js';
import {buildLandscapeDetail} from './environment/landscape-detail.js';
import {buildSetDressing} from './environment/set-dressing.js';
import {drawPerson} from '../black-box-rebuilt/world.js';

export const CAST = [
  {id: 'skinner', kind: 'search', x: -136, z: -336},
  {id: 'engineer', kind: 'engineer', x: 185, z: -54},
  {id: 'officer', kind: 'pilot', x: 164, z: -98},
  {id: 'pilot', kind: 'pilot', x: -258, z: 238},
  {id: 'ground-crew', kind: 'engineer', x: 102, z: 404},
  {id: 'mechanic-west', kind: 'engineer', x: -397, z: 218},
  {id: 'flight-officer', kind: 'pilot', x: -328, z: 226},
  {id: 'lab-assistant', kind: 'search', x: -171, z: -336},
  {id: 'range-observer', kind: 'pilot', x: 408, z: -72},
  {id: 'pad-technician', kind: 'engineer', x: 94, z: 431},
  {id: 'office-clerk', kind: 'search', x: 149, z: -111},
].map(spec => ({...spec, y: heightAt(spec.x, spec.z) + 0.02}));

function buildCast(scene, k) {
  return CAST.map(spec => {
    const canvas = document.createElement('canvas'); canvas.width = 384; canvas.height = 640;
    const tex = new T.CanvasTexture(canvas); tex.colorSpace = T.SRGBColorSpace;
    const group = new T.Group(); group.position.set(spec.x, spec.y, spec.z); scene.add(group);
    const plane = k.mesh(group, new T.PlaneGeometry(1.9, 2.8),
      new T.MeshBasicMaterial({map: tex, transparent: true, alphaTest: 0.05, side: T.DoubleSide}), 0, 1.4, 0);
    plane.castShadow = false; plane.receiveShadow = false;
    const shadowMap = canvasTexture(64, 64, c => {
      const g = c.createRadialGradient(32, 32, 1, 32, 32, 30);
      g.addColorStop(0, '#14283060'); g.addColorStop(1, '#14283000');
      c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    });
    const shadow = k.mesh(scene, new T.PlaneGeometry(1.8, 1),
      new T.MeshBasicMaterial({map: shadowMap, transparent: true, depthWrite: false}), spec.x, spec.y + 0.025, spec.z);
    shadow.rotation.x = -Math.PI / 2; shadow.castShadow = false; shadow.receiveShadow = false;
    return {...spec, canvas, tex, group, plane};
  });
}

export function buildWorld(scene) {
  const k = drawingKit();
  const atmosphere = buildAtmosphere(scene);
  const geography = buildGeography(scene, k);
  const airfield = buildAirfield(scene, k);
  batchStatic(airfield.group);
  const dressing = buildSetDressing(scene, k);
  const detail = buildLandscapeDetail(scene, k);
  const range = buildRange(scene, k);
  const lab = buildLab(scene, k);
  const hangar = buildHangar(scene, k);
  const pad = buildPad(scene, k);
  const cancel = buildCancel(scene, k);
  const lot = buildLot(scene, k);
  const flock = buildFlock(scene, k);
  const people = buildCast(scene, k);
  return {
    atmosphere, geography, airfield, range, lab, hangar, pad, cancel, lot, flock, people,
    staticRoots: [airfield.group, range.group, lab.group, hangar.group, pad.group, cancel.group, lot.group],
    stats: {
      ...geography.stats, ...dressing.stats, ...detail.stats,
      huts: 3, cast: people.length,
      pigeonCompartments: 3, trainingCages: 3, parkedAircraft: 6, lotCars: 7,
      worldSets: 7, repeatedOrbitController: false,
    },
    update(state, camera) {
      range.update(state);
      lab.update(state);
      hangar.update(state);
      pad.update(state);
      cancel.update(state);
      lot.update(state);
      flock.update(state);
      for (const person of people) {
        drawPerson(person, state.t, camera.position);
        person.plane.rotation.y = Math.atan2(camera.position.x - person.x, camera.position.z - person.z);
      }
      return atmosphere.update(camera, state);
    },
  };
}
