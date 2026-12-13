// Custom GLSL Shaders for Cinematic Golden-Hour Sky & Subsurface Beeswax Glow
import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

export function createAtmosphericSky() {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uSunDir: { value: new THREE.Vector3(0.45, 0.28, -0.84).normalize() },
      uIndoor: { value: 0.0 },
    },
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uSunDir;
      uniform float uIndoor;
      varying vec3 vWorldDir;
      void main() {
        vec3 d = normalize(vWorldDir);
        float h = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
        // Rayleigh zenith-to-horizon golden-hour gradient
        vec3 zenith = vec3(0.08, 0.22, 0.52);
        vec3 midSky = vec3(0.32, 0.62, 0.88);
        vec3 horizon = vec3(0.99, 0.82, 0.52);
        vec3 dayCol = mix(horizon, midSky, smoothstep(0.46, 0.72, h));
        dayCol = mix(dayCol, zenith, smoothstep(0.68, 0.98, h));

        // Mie scattering golden sun halo + crisp sun disc
        float sunDot = max(dot(d, uSunDir), 0.0);
        dayCol += vec3(1.0, 0.86, 0.55) * pow(sunDot, 12.0) * 0.55;
        dayCol += vec3(1.0, 0.97, 0.88) * smoothstep(0.996, 0.9992, sunDot) * 1.8;

        // Warm amber hive cathedral interior ambiance
        vec3 hiveCol = mix(vec3(0.08, 0.04, 0.01), vec3(0.24, 0.12, 0.02), h);
        vec3 col = mix(dayCol, hiveCol, uIndoor);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  return { mesh: new THREE.Mesh(new THREE.SphereGeometry(420, 32, 24), mat), mat };
}

export function createSubsurfaceBeeswaxMaterial() {
  return new THREE.MeshPhysicalMaterial({
    color: 0xf4c95d,
    emissive: 0xb45309,
    emissiveIntensity: 0.22,
    roughness: 0.34,
    metalness: 0.02,
    clearcoat: 0.45,
    clearcoatRoughness: 0.22,
    sheen: 0.4,
    sheenColor: new THREE.Color(0xfef08a),
    envMapIntensity: 1.4,
  });
}

export function createGlisteningHoneyMaterial() {
  return new THREE.MeshPhysicalMaterial({
    color: 0xd97706,
    emissive: 0xb45309,
    emissiveIntensity: 0.42,
    roughness: 0.03,
    metalness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    reflectivity: 1.0,
    envMapIntensity: 2.0,
  });
}
