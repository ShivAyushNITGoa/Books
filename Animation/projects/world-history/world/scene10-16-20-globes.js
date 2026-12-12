/**
 * 3D PHOTOREALISTIC WORLDS — SCENES 10, 12, 15, 16, 18, 20
 * Uses real 8K NASA Earth textures, 4K Clouds, GLSL Rayleigh Atmosphere, and custom 3D rigs.
 */
import * as THREE from '../vendor/three.module.js';

function makeGlowTex() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(255,255,255,0.55)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

function makeAtmoMat() {
  return new THREE.ShaderMaterial({
    vertexShader: `varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `varying vec3 vN; void main(){ float i = pow(0.68 - dot(vN, vec3(0,0,1)), 3.2); gl_FragColor = vec4(0.28,0.68,1.0,1.0) * i * 1.3; }`,
    blending: THREE.AdditiveBlending, side: THREE.BackSide, transparent: true, depthWrite: false
  });
}

function makeRealEarth(loader, radius = 2.2) {
  const grp = new THREE.Group();
  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 64, 64),
    new THREE.MeshPhongMaterial({
      map: loader.load('./assets/earth/surface-8k.jpg'),
      bumpMap: loader.load('./assets/earth/relief-8k.jpg'),
      bumpScale: 0.05,
      specularMap: loader.load('./assets/earth/land-mask.png'),
      specular: new THREE.Color(0x38bdf8),
      shininess: 20
    })
  );
  const clouds = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 1.018, 48, 48),
    new THREE.MeshStandardMaterial({
      map: loader.load('./assets/earth/clouds-4k.png'),
      transparent: true, opacity: 0.72, depthWrite: false
    })
  );
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.08, 40, 40), makeAtmoMat());
  grp.add(earth, clouds, atmo);
  grp.userData.clouds = clouds;
  return grp;
}

export function create3DWorldScene(type) {
  const root = new THREE.Group();
  const loader = new THREE.TextureLoader();
  const glowTex = makeGlowTex();

  if (type === 'columbian' || type === 'connected' || type === 'finale') {
    const earth = makeRealEarth(loader, 2.3);
    root.add(earth);
    if (type === 'columbian' || type === 'connected') {
      const count = type === 'connected' ? 10 : 5;
      for (let i = 0; i < count; i++) {
        const arc = new THREE.Mesh(
          new THREE.TorusGeometry(2.58 + i * 0.09, 0.016, 8, 96),
          new THREE.MeshBasicMaterial({
            color: type === 'columbian' ? 0xf59e0b : (i % 2 ? 0x38bdf8 : 0xfbbf24),
            transparent: true, opacity: 0.72
          })
        );
        arc.rotation.set(i * 0.65, i * 1.05, 0);
        root.add(arc);
      }
    }
    return {
      group: root,
      update: (t) => {
        root.rotation.y = t * 0.16;
        if (earth.userData.clouds) earth.userData.clouds.rotation.y = t * 0.06;
      }
    };
  }

  if (type === 'orrery') {
    const sun = new THREE.Mesh(new THREE.SphereGeometry(1.05, 40, 40), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xf59e0b, blending: THREE.AdditiveBlending }));
    sunGlow.scale.set(4.8, 4.8, 1);
    root.add(sun, sunGlow);
    const pivots = [];
    const specs = [
      { r: 2.1, size: 0.34, realEarth: true, speed: 0.75 },
      { r: 3.3, size: 0.25, col: 0xef4444, speed: 0.48 },
      { r: 4.8, size: 0.50, col: 0xeab308, ring: true, speed: 0.28 }
    ];
    specs.forEach(p => {
      const orbit = new THREE.Mesh(
        new THREE.TorusGeometry(p.r, 0.014, 8, 100),
        new THREE.MeshBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.55 })
      );
      orbit.rotation.x = Math.PI / 2;
      const piv = new THREE.Group();
      piv.userData.speed = p.speed;
      const body = p.realEarth ? makeRealEarth(loader, p.size)
        : new THREE.Mesh(new THREE.SphereGeometry(p.size, 32, 32), new THREE.MeshStandardMaterial({ color: p.col }));
      body.position.x = p.r;
      if (p.ring) {
        const sring = new THREE.Mesh(new THREE.TorusGeometry(p.size * 1.75, 0.06, 8, 64), new THREE.MeshBasicMaterial({ color: 0xfde68a }));
        sring.rotation.x = Math.PI * 0.4;
        body.add(sring);
      }
      piv.add(body);
      pivots.push(piv);
      root.add(orbit, piv);
    });
    return {
      group: root,
      update: (t) => pivots.forEach(p => { p.rotation.y = t * p.userData.speed; })
    };
  }

  if (type === 'apollo') {
    const earth = makeRealEarth(loader, 1.7);
    earth.position.x = -3.1;
    const moon = new THREE.Mesh(new THREE.SphereGeometry(0.72, 36, 36), new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.9 }));
    moon.position.x = 3.2;
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-1.3, 0.4, 0), new THREE.Vector3(0.2, 2.5, 0.5), new THREE.Vector3(2.45, 0.2, 0));
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(72)), new THREE.LineBasicMaterial({ color: 0xfbbf24 }));
    const ship = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.52, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    root.add(earth, moon, line, ship);
    return {
      group: root,
      update: (t) => {
        earth.rotation.y = t * 0.14;
        const u = (t * 0.12) % 1;
        ship.position.copy(curve.getPoint(u));
      }
    };
  }

  // Scene 18: AI Neural Lattice & Deep Space
  const nodes = [];
  for (let i = 0; i < 44; i++) {
    const n = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 16, 16),
      new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0xf59e0b : 0x38bdf8 })
    );
    n.position.set((Math.random() - 0.5) * 6.2, (Math.random() - 0.5) * 4.4, (Math.random() - 0.5) * 4.8);
    nodes.push(n);
    root.add(n);
  }
  const linePts = [];
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      if (nodes[i].position.distanceTo(nodes[j].position) < 2.4) {
        linePts.push(nodes[i].position, nodes[j].position);
      }
    }
  }
  root.add(new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(linePts),
    new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.42 })
  ));
  return {
    group: root,
    update: (t) => { root.rotation.y = t * 0.2; root.rotation.x = Math.sin(t * 0.3) * 0.14; }
  };
}
