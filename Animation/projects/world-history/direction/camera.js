/**
 * Carrington-style damped cinema camera controller for World History 3D scenes.
 */
export function updateCinemaCamera(camera, stage, progress, damping = 0.045) {
  if (!stage || !Array.isArray(stage.shots) || !stage.shots.length) return;
  let activeShot = stage.shots[0];
  for (const shot of stage.shots) {
    if (progress >= (shot.at ?? 0)) activeShot = shot;
  }
  if (!activeShot.cam) return;
  const [tx, ty, tz] = activeShot.cam;
  const [lx, ly, lz] = activeShot.look || [0, 0, 0];
  camera.position.x += (tx - camera.position.x) * damping;
  camera.position.y += (ty - camera.position.y) * damping;
  camera.position.z += (tz - camera.position.z) * damping;
  camera.lookAt(lx, ly, lz);
  return activeShot.name;
}
