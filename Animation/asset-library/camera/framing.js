import * as THREE from '../../engine/vendor/three.module.js';

/**
 * Fit a perspective camera around world-space points or a THREE.Box3.
 * The current viewing direction is preserved; only camera distance changes.
 * The target defaults to the bounds centre. Padding is the fraction of the
 * half-frustum available to the subject (0, 1]; smaller values leave more room.
 */
export function fitCameraToBounds(camera, bounds, {
  target = null,
  padding = 0.88,
  minDistance = 0.01,
  maxDistance = Infinity,
  distanceOffset = 0,
  update = true,
} = {}) {
  if (!camera?.isPerspectiveCamera) throw new TypeError('A PerspectiveCamera is required');
  if (!(padding > 0 && padding <= 1) || !(minDistance > 0) || !(maxDistance >= minDistance)) {
    throw new RangeError('Invalid camera-fit limits');
  }
  const points = bounds?.isBox3
    ? [
        new THREE.Vector3(bounds.min.x, bounds.min.y, bounds.min.z),
        new THREE.Vector3(bounds.min.x, bounds.min.y, bounds.max.z),
        new THREE.Vector3(bounds.min.x, bounds.max.y, bounds.min.z),
        new THREE.Vector3(bounds.min.x, bounds.max.y, bounds.max.z),
        new THREE.Vector3(bounds.max.x, bounds.min.y, bounds.min.z),
        new THREE.Vector3(bounds.max.x, bounds.min.y, bounds.max.z),
        new THREE.Vector3(bounds.max.x, bounds.max.y, bounds.min.z),
        new THREE.Vector3(bounds.max.x, bounds.max.y, bounds.max.z),
      ]
    : Array.from(bounds ?? [], point => point?.isVector3 ? point.clone() : new THREE.Vector3(...point));
  if (!points.length || points.some(point => !Number.isFinite(point.x + point.y + point.z))) {
    throw new TypeError('Bounds must contain finite THREE.Vector3 points or be a non-empty Box3');
  }
  const centre = target?.isVector3 ? target.clone() : target ? new THREE.Vector3(...target)
    : bounds?.isBox3 ? bounds.getCenter(new THREE.Vector3())
    : points.reduce((sum, point) => sum.add(point), new THREE.Vector3()).multiplyScalar(1 / points.length);
  if (!Number.isFinite(centre.x + centre.y + centre.z)) throw new TypeError('Target must be finite');

  camera.updateMatrixWorld(true);
  const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).normalize();
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion).normalize();
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion).normalize();
  const tanY = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
  const tanX = tanY * camera.aspect;
  if (!(tanY > 0) || !(tanX > 0)) throw new RangeError('Camera must have a valid field of view and aspect');
  let required = minDistance;
  for (const point of points) {
    const offset = point.clone().sub(centre);
    const along = offset.dot(forward);
    const horizontal = Math.abs(offset.dot(right)) / (tanX * padding);
    const vertical = Math.abs(offset.dot(up)) / (tanY * padding);
    required = Math.max(required, along + horizontal, along + vertical);
  }
  const distance = THREE.MathUtils.clamp(required + distanceOffset, minDistance, maxDistance);
  camera.position.copy(centre).addScaledVector(forward, -distance);
  camera.lookAt(centre);
  if (update) camera.updateMatrixWorld(true);
  return { target: centre, distance, points: points.length, clippedByMaxDistance: required + distanceOffset > maxDistance };
}

/** World-space corners for a scene object's current transformed bounds. */
export function worldBounds(object, target = new THREE.Box3()) {
  if (!object?.isObject3D) throw new TypeError('An Object3D is required');
  object.updateWorldMatrix(true, true);
  return target.setFromObject(object);
}
