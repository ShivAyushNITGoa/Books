/** Browser-side depth-tested ID pass: unlike a colour heuristic, this proves
 * the intended mesh is on screen rather than a similar patch of sky/terrain.
 * No screenshot viewer/cache is involved. Called with page.evaluate(). */
export async function measureVisibility(time) {
  window.setT(time);
  const T = await import('/engine/vendor/three.module.js');
  const {scene, camera, renderer} = window.__dbg;
  const focus = new T.Vector3(...window.frameInfo.focus);
  const targets = [];
  scene.traverse(object => {
    const name = object.name;
    const nearFocus = object.getWorldPosition(new T.Vector3()).distanceTo(focus) < 15;
    if (time < 14 && name === 'missile' && object.visible ||
        time >= 30 && time < 45 && name === 'pigeon' && nearFocus ||
        time >= 47 && time < 64 && name === 'guidance-screen' ||
        time >= 66 && time < 75 && name === 'pigeon' && nearFocus ||
        time >= 94.5 && time <= 100.5 && ['electronic-guidance-unit','cancel-pigeon-crate'].includes(name) ||
        time >= 99.2 && time <= 100.5 && name === 'cancellation-stamp' ||
        time >= 108 && name === 'hero-pigeon') targets.push(object);
  });
  const saved = [];
  scene.traverse(object => {
    if (!object.isMesh) return;
    saved.push([object, object.material]);
    object.material = new T.MeshBasicMaterial({
      color: 0, side: object.material.side, depthWrite: object.material.depthWrite,
      transparent: object.material.transparent, opacity: object.material.opacity,
    });
  });
  const settings = {fog: scene.fog, background: scene.background,
    toneMapping: renderer.toneMapping, shadows: renderer.shadowMap.enabled};
  scene.fog = null; scene.background = new T.Color(0);
  renderer.toneMapping = T.NoToneMapping; renderer.shadowMap.enabled = false;
  const canvas = document.createElement('canvas'); canvas.width = 360; canvas.height = 640;
  const ctx = canvas.getContext('2d');
  const results = [];
  try {
    for (const target of targets) {
      const selected = [];
      target.traverse(object => {
        if (!object.isMesh) return;
        selected.push([object, object.material]);
        object.material = new T.MeshBasicMaterial({color: 0xff0000, side: object.material.side});
      });
      renderer.render(scene, camera); ctx.drawImage(renderer.domElement, 0, 0, 360, 640);
      const pixels = ctx.getImageData(0, 0, 360, 640).data;
      let count = 0; const bounds = [360, 640, 0, 0];
      for (let y = 0; y < 640; y++) for (let x = 0; x < 360; x++) {
        const i = (y * 360 + x) * 4;
        if (pixels[i] > 200 && pixels[i + 1] < 10 && pixels[i + 2] < 10) {
          count++; bounds[0] = Math.min(x, bounds[0]); bounds[1] = Math.min(y, bounds[1]);
          bounds[2] = Math.max(x, bounds[2]); bounds[3] = Math.max(y, bounds[3]);
        }
      }
      results.push({name: target.name, pixels: count, bounds});
      for (const [object, material] of selected) { object.material.dispose(); object.material = material; }
    }
  } finally {
    for (const [object, material] of saved) { object.material.dispose(); object.material = material; }
    scene.fog = settings.fog; scene.background = settings.background;
    renderer.toneMapping = settings.toneMapping; renderer.shadowMap.enabled = settings.shadows;
  }
  return {time, results};
}
