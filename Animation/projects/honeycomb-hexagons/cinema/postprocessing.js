// Cinematic Post-Processing Pipeline: EffectComposer + RenderPass + UnrealBloomPass + OutputPass
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export function createCinemaComposer(renderer, scene, camera, width, height) {
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));

  const bloom = new UnrealBloomPass(
    new THREE.Vector2(width, height),
    0.42,  // subtle cinematic golden bloom strength
    0.65,  // soft radius
    0.78   // threshold so only sunlit honey, pollen & highlights glow
  );
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  return {
    composer,
    bloom,
    resize(w, h) {
      composer.setSize(w, h);
      bloom.setSize(w, h);
    },
    render() {
      composer.render();
    }
  };
}
