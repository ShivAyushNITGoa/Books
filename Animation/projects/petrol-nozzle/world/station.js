/**
 * WORLD station — the night forecourt the film opens and closes on.
 * Canopy, two pumps, the car with its open filler, street and backdrop.
 * Every side the camera sees is finished (lesson: finish visible sides).
 */
import {
  T, mat, fresh, emissive, box, cyl, ball, at, rod, canvasTex, sign,
} from './kit.js';

function groundTexture() {
  return canvasTex('asphalt', 512, 512, (g, W, H) => {
    g.fillStyle = '#2a2c33'; g.fillRect(0, 0, W, H);
    let seed = 77;
    const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    for (let i = 0; i < 5200; i++) {
      const v = 34 + rnd() * 30;
      g.fillStyle = `rgb(${v},${v},${v + 3})`;
      g.fillRect(rnd() * W, rnd() * H, 1.6, 1.6);
    }
  });
}

function pumpScreenTex() {
  return canvasTex('pump-screen', 256, 128, (g, W, H) => {
    g.fillStyle = '#06110d'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#74ff9e'; g.font = 'bold 34px monospace'; g.textAlign = 'center';
    g.fillText('READY', W / 2, 52);
    g.font = '24px monospace';
    g.fillText('0.00  L', W / 2, 96);
    g.strokeStyle = '#1d5c3a'; g.lineWidth = 4; g.strokeRect(6, 6, W - 12, H - 12);
  });
}

function plateTex() {
  return canvasTex('plate', 256, 96, (g, W, H) => {
    g.fillStyle = '#e8e8e0'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#16161a'; g.lineWidth = 8; g.strokeRect(6, 6, W - 12, H - 12);
    g.fillStyle = '#16161a'; g.font = 'bold 52px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('PN 0719', W / 2, H / 2 + 2);
  });
}

function forecourtSign() {
  return sign(3.4, 1.4, function signArt(g, W, H) {
    g.fillStyle = '#12305a'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#e8eefb'; g.lineWidth = 14; g.strokeRect(14, 14, W - 28, H - 28);
    g.fillStyle = '#f4f7ff'; g.font = 'bold 120px Caption, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('AUTO FUEL', W / 2, H * 0.4);
    g.font = 'bold 74px Caption, sans-serif';
    g.fillStyle = '#8fd0ff';
    g.fillText('24 HOURS', W / 2, H * 0.75);
  }, {emissive: 0.9});
}

function buildingRow(group) {
  const wallM = mat(0x23262e, 0.92);
  const wallB = mat(0x1c1f27, 0.92);
  const winOn = emissive(0xffe9a8, 1.3);
  const winCool = emissive(0xcfe4ff, 1.0);
  const specs = [
    [-19, -20, 7, 9, wallM, true],
    [-11, -21, 6, 6.5, wallB, false],
    [-4, -20.5, 7.5, 8, wallM, true],
    [4, -21.5, 7, 5.5, wallB, false],
    [11, -20, 6, 8.5, wallM, true],
  ];
  for (const [x, z, w, h, m, lit] of specs) {
    group.add(at(box(w, h, 5, m), x, h / 2, z));
    // roof lip + side return so silhouettes read from all approach angles
    group.add(at(box(w + 0.4, 0.3, 5.4, mat(0x2c313b, 0.9)), x, h + 0.15, z));
    if (lit) {
      for (let fx = -1; fx <= 1; fx++) for (let fy = 0; fy < 2; fy++) {
        if ((fx + fy + (x | 0)) % 3 === 0) continue;
        group.add(at(box(1.1, 1.3, 0.1, fy ? winOn : winCool), x + fx * (w / 3), 2.2 + fy * 2.6, z + 2.56));
      }
    }
  }
}

function buildCar() {
  const car = new T.Group();
  const paint = mat(0x7e2b2b, 0.42, 0.55);
  const paintDark = mat(0x5c1f1f, 0.5, 0.5);
  const glass = fresh({color: 0x0d1420, roughness: 0.12, metalness: 0.6, transparent: true, opacity: 0.92});
  const trim = mat(0x2a2d33, 0.7);
  const rubber = mat(0x101114, 0.95);

  car.add(at(box(4.6, 0.72, 1.9, paint), 0, 0.78, 0));
  car.add(at(box(4.2, 0.3, 1.84, paintDark), 0, 0.42, 0));
  car.add(at(box(2.5, 0.62, 1.72, paint), -0.25, 1.4, 0));           // cabin
  car.add(at(box(2.3, 0.5, 1.66, glass), -0.25, 1.44, 0));           // glass band
  car.add(at(box(2.34, 0.1, 1.7, paintDark), -0.25, 1.72, 0));       // roof
  // hood + boot slopes
  const hood = box(1.2, 0.16, 1.8, paint, 1.6, 1.1, 0); hood.rotation.z = -0.1; car.add(hood);
  const boot = box(0.9, 0.16, 1.8, paint, -1.85, 1.08, 0); boot.rotation.z = 0.08; car.add(boot);
  // bumpers
  car.add(at(box(0.2, 0.34, 1.86, trim), 2.32, 0.62, 0));
  car.add(at(box(0.2, 0.34, 1.86, trim), -2.32, 0.62, 0));
  // wheels
  for (const [wx, wz] of [[1.5, 0.95], [1.5, -0.95], [-1.5, 0.95], [-1.5, -0.95]]) {
    const wheel = cyl(0.36, 0.36, 0.26, rubber, 18);
    wheel.rotation.x = Math.PI / 2; wheel.position.set(wx, 0.36, wz); car.add(wheel);
    const hub = cyl(0.17, 0.17, 0.28, mat(0x8f959e, 0.35, 0.8), 14);
    hub.rotation.x = Math.PI / 2; hub.position.set(wx, 0.36, wz); car.add(hub);
  }
  // lights
  for (const lz of [0.55, -0.55]) {
    car.add(at(box(0.08, 0.16, 0.4, emissive(0xfff2cf, 1.6)), 2.3, 0.9, lz));
    car.add(at(box(0.08, 0.18, 0.3, emissive(0xff3b30, 1.4)), -2.3, 0.92, lz));
  }
  // mirror + plate + exhaust
  const mir = box(0.16, 0.1, 0.06, trim); mir.position.set(1.0, 1.3, 0.98); mir.rotation.y = 0.3; car.add(mir);
  const plate = new T.Mesh(new T.PlaneGeometry(0.5, 0.19), fresh({map: plateTex(), roughness: 0.7}));
  plate.position.set(-2.43, 0.72, 0); plate.rotation.y = -Math.PI / 2; car.add(plate);
  const exh = cyl(0.05, 0.05, 0.2, mat(0x8f959e, 0.35, 0.85), 12);
  exh.rotation.z = Math.PI / 2; exh.position.set(-2.4, 0.34, -0.55); car.add(exh);

  // rear-left filler: open flap, dark recess, inserted nozzle, cap on a tether
  car.add(at(box(0.34, 0.3, 0.05, paintDark), -1.5, 1.0, 0.95));
  const flap = box(0.3, 0.26, 0.03, paint, -1.5, 1.0, 1.06); flap.rotation.x = -1.9; car.add(flap);
  const recess = cyl(0.14, 0.14, 0.1, mat(0x0d0e11, 0.95), 16);
  recess.rotation.x = Math.PI / 2; recess.position.set(-1.5, 1.0, 0.92); car.add(recess);
  const fillerNoz = new T.Group();
  fillerNoz.add(at(cyl(0.07, 0.06, 0.4, mat(0x9aa6b4, 0.35, 0.8), 12), 0, 0, 0.1));
  fillerNoz.add(at(box(0.14, 0.2, 0.3, mat(0x2c3036, 0.7)), 0, 0.1, 0.34));
  fillerNoz.position.set(-1.5, 1.0, 0.86); fillerNoz.rotation.x = Math.PI / 2 - 0.5;
  car.add(fillerNoz);
  car.add(at(box(0.012, 0.14, 0.012, mat(0x3a3f46, 0.7)), -1.32, 1.1, 1.0));
  const cap = cyl(0.08, 0.08, 0.03, mat(0x8f959e, 0.5, 0.6), 14);
  cap.rotation.x = Math.PI / 2 - 0.5; cap.position.set(-1.32, 0.98, 1.02); car.add(cap);
  return car;
}

function buildPump(index) {
  const pump = new T.Group();
  const body = mat(0x2f6db3, 0.55, 0.3);
  const dark = mat(0x14161a, 0.8);
  pump.add(at(box(1.1, 1.8, 0.66, body), 0, 0.9, 0));
  pump.add(at(box(1.2, 0.14, 0.76, mat(0x224a7c, 0.6)), 0, 1.86, 0));
  pump.add(at(box(1.0, 0.5, 0.06, dark), 0, 1.45, 0.35));
  const screen = new T.Mesh(new T.PlaneGeometry(0.86, 0.42), fresh({map: pumpScreenTex(), emissive: 0xffffff, emissiveMap: pumpScreenTex(), emissiveIntensity: 1.1, toneMapped: false}));
  screen.position.set(0, 1.45, 0.39); pump.add(screen);
  pump.add(at(box(0.92, 0.07, 0.03, emissive(0x4fa8ff, 1.1)), 0, 1.98, 0.3));
  // keypad
  pump.add(at(box(0.2, 0.24, 0.03, dark), 0.3, 1.02, 0.35));
  for (let kb = 0; kb < 6; kb++) {
    pump.add(at(box(0.045, 0.038, 0.014, mat(0x394048, 0.6)),
      0.25 + (kb % 2) * 0.08, 1.09 - Math.floor(kb / 2) * 0.06, 0.37));
  }
  // holster + parked nozzle
  pump.add(at(box(0.1, 0.3, 0.12, mat(0x2f343b, 0.65)), 0.58, 1.5, 0.1));
  const noz = new T.Group();
  noz.add(at(cyl(0.05, 0.045, 0.5, mat(0x9aa6b4, 0.35, 0.8), 10), 0, 0.1, 0));
  noz.add(at(box(0.16, 0.3, 0.14, mat(0x2c3036, 0.7)), 0, -0.15, 0));
  noz.add(at(box(0.05, 0.16, 0.05, mat(0x1a1c20, 0.8)), 0.0, -0.3, 0.02));
  noz.position.set(0.62, 1.62, 0.08); noz.rotation.z = 0.5;
  pump.add(noz);
  // hose loop
  const hose = new T.CatmullRomCurve3([
    new T.Vector3(0.55, 1.4, -0.2), new T.Vector3(0.95, 1.0, -0.3),
    new T.Vector3(0.9, 0.5, -0.1), new T.Vector3(0.66, 1.3, 0.05),
  ]);
  pump.add(new T.Mesh(new T.TubeGeometry(hose, 24, 0.03, 8), mat(0x1a1c20, 0.85)));
  pump.add(at(box(1.14, 0.1, 0.7, mat(0x224a7c, 0.6)), 0, 0.05, 0));
  return pump;
}

export function buildStation(scene) {
  const group = new T.Group();
  scene.add(group);

  // ground
  const ground = new T.Mesh(new T.PlaneGeometry(180, 140), fresh({map: groundTexture(), roughness: 0.96}));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  group.add(ground);
  // lane paint + forecourt markings
  const paintM = mat(0xd8d4c8, 0.9);
  for (let i = -1; i <= 1; i++) group.add(at(box(0.14, 0.012, 26, paintM), i * 3.4, 0.011, -16));
  const arrow1 = box(0.14, 0.012, 1.4, paintM, -4.7, 0.012, 1.6); arrow1.rotation.y = 0.5; group.add(arrow1);
  const arrow2 = box(0.14, 0.012, 1.4, paintM, -3.9, 0.012, 1.6); arrow2.rotation.y = -0.5; group.add(arrow2);
  // drain grate + oil stain
  group.add(at(box(0.6, 0.02, 0.4, mat(0x0d0e11, 0.9)), 4.4, 0.012, 1.2));
  for (let i = 0; i < 4; i++) group.add(at(box(0.54, 0.026, 0.03, mat(0x2a2d33, 0.7)), 4.4, 0.015, 1.06 + i * 0.1));
  group.add(at(cyl(0.55, 0.55, 0.006, mat(0x0e0f12, 1), 20), 3.2, 0.013, 3.4));

  // canopy
  const roofM = mat(0x2c313b, 0.9);
  group.add(at(box(14.4, 0.5, 8.4, roofM), -8, 5.2, -8));
  group.add(at(box(14.8, 0.36, 8.8, mat(0x383f4a, 0.85)), -8, 5.55, -8));
  group.add(at(box(14.5, 0.1, 0.08, emissive(0xfff2d8, 1.5)), -8, 4.98, -3.78));
  group.add(at(box(14.5, 0.1, 0.08, emissive(0xfff2d8, 1.5)), -8, 4.98, -12.22));
  // real downlight pools: emissive discs alone leave the forecourt pitch black
  for (const [lx, lz] of [[-4.5, -6], [-11.5, -10]]) {
    const down = new T.PointLight(0xffe6c0, 85, 24, 1.7);
    down.position.set(lx, 4.8, lz);
    group.add(down);
  }
  for (const [dx, dz] of [[-14, -11], [-2, -11], [-14, -5], [-2, -5]]) {
    group.add(at(cyl(0.26, 0.3, 5.0, mat(0x3a4148, 0.7), 14), dx, 2.5, dz));
    group.add(at(cyl(0.4, 0.4, 0.16, mat(0x2c313b, 0.85), 14), dx, 0.08, dz));
  }
  for (const [dx, dz] of [[-11.5, -6], [-4.5, -6], [-11.5, -10], [-4.5, -10]]) {
    group.add(at(cyl(0.14, 0.14, 0.05, emissive(0xfff6e0, 2.4), 14), dx, 4.92, dz));
  }

  // pumps
  const pump1 = buildPump(1); pump1.position.set(-9, 0, -6.5); group.add(pump1);
  const pump2 = buildPump(2); pump2.position.set(-5, 0, -6.5); pump2.rotation.y = Math.PI; group.add(pump2);
  // warm pool at the car's filler — the closing beats live here
  const pumpGlow = new T.PointLight(0xffe2b8, 45, 14, 1.7);
  pumpGlow.position.set(-1.6, 2.4, -5.2);
  group.add(pumpGlow);

  // car
  const car = buildCar();
  car.position.set(0.5, 0, -6);
  group.add(car);

  // street, lamp, sign, backdrop
  group.add(at(box(60, 0.02, 6, mat(0x101114, 0.95)), -2, 0.008, -15));
  for (let i = 0; i < 10; i++) group.add(at(box(1.6, 0.014, 0.12, mat(0xcfc9a8, 0.9)), -20 + i * 4.4, 0.014, -15));
  group.add(at(box(60, 0.16, 1.6, mat(0x23262b, 0.9)), -2, 0.08, -12.2));
  buildingRow(group);
  // street lamp
  group.add(at(cyl(0.07, 0.09, 5.4, mat(0x23262b, 0.7), 10), -13, 2.7, -12.5));
  group.add(at(box(0.8, 0.09, 0.12, mat(0x23262b, 0.7)), -12.6, 5.35, -12.5));
  group.add(at(box(0.34, 0.12, 0.18, emissive(0xffe9a8, 1.6)), -12.25, 5.28, -12.5));
  const kerb = new T.PointLight(0xffdf9e, 55, 20, 1.9);
  kerb.position.set(-11.8, 5.0, -12.0); group.add(kerb);
  // forecourt sign
  const signPole = cyl(0.1, 0.12, 4.6, mat(0x2c313b, 0.7), 12);
  signPole.position.set(-16.5, 2.3, -13.4); group.add(signPole);
  const board = forecourtSign();
  board.position.set(-16.5, 5.0, -13.3); board.rotation.y = 0.35; group.add(board);
  // bollards + bin
  for (const [bx, bz] of [[-10.6, -5.2], [-7.4, -5.2], [-3.4, -5.2]]) {
    group.add(at(cyl(0.09, 0.11, 0.9, mat(0xd8b23c, 0.6), 12), bx, 0.45, bz));
    group.add(at(cyl(0.11, 0.11, 0.1, mat(0x1a1c20, 0.8), 12), bx, 0.9, bz));
  }
  group.add(at(cyl(0.3, 0.26, 0.8, mat(0x2c313b, 0.85), 14), -12.6, 0.4, -6.4));

  return {
    group,
    stats: {pumps: 2, canopy: true, car: true, litWindows: true},
    update() {},
  };
}
