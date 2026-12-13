// Sunlit Daylight Sky Dome + Sun + Fog + Golden-Hour Dusk Curve (Project Pigeon pattern)
import { T } from './kit.js';

export function buildSky(scene) {
  const daySky = new T.Color(0x93c5fd);
  const duskSky = new T.Color(0xf6c28b);
  scene.background = daySky.clone();
  scene.fog = new T.Fog(0xbadcfb, 95, 420);

  const hemi = new T.HemisphereLight(0xfffbeb, 0x4d7c0f, 1.15);
  scene.add(hemi);

  const sun = new T.DirectionalLight(0xfff1cc, 2.2);
  sun.position.set(40, 75, 55);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 5;
  sun.shadow.camera.far = 360;
  sun.shadow.camera.left = -160;
  sun.shadow.camera.right = 160;
  sun.shadow.camera.top = 100;
  sun.shadow.camera.bottom = -100;
  scene.add(sun);

  const fill = new T.DirectionalLight(0xbae6fd, 0.75);
  fill.position.set(-40, 30, -45);
  scene.add(fill);

  return {
    update(dusk = 0) {
      scene.background.copy(daySky).lerp(duskSky, dusk);
      scene.fog.color.copy(scene.background);
      sun.color.setHex(dusk > 0.4 ? 0xffcb80 : 0xfff1cc);
    }
  };
}
