import { T } from "./art.js";
import { ease, mix, clamp } from "./art.js";
import { updateBuckle } from "./scenery.js";
const Y = 10;
// Artistic reconstruction coordinates, not measured source camera solutions.
// Consecutive half-beat camera windows supply the requested 64 inspection segments.
const shot = (p, q, f = 45) => ({ p, q, f });
export const CAMERAS = [
  [
    shot([-3.85, 11.35, 5.2], [-4.75, 11.35, -1.5], 48),
    shot([-3.9, 11.35, 5], [-4.75, 11.3, -1.5], 48),
  ],
  [
    shot([-3.9, 11.35, 5], [-4.75, 11.3, -1.5], 48),
    shot([0.5, 12.6, 7], [-4, 10.5, -7], 55),
  ],
  [shot([34, 25, 30], [15, 6, -22], 55), shot([27, 21, -6], [10, 16, -24], 48)],
  [
    shot([13, 13, -5], [10, 10, -12], 45),
    shot([12.3, 12, -7.5], [10, 9.3, -12], 45),
  ],
  [
    shot([0, 27, -38], [0, 10, -90], 62),
    shot([0, 12, -80], [0, 11.4, -86], 44),
  ],
  [
    shot([10.8, 11.8, -7.7], [10.6, 10.8, -14], 48),
    shot([10.6, 11.65, -8.2], [10.4, 10.6, -14], 48),
  ],
  [
    shot([-2.5, 11.4, 4.7], [-4.1, 11.2, 0], 50),
    shot([-2.65, 11.1, 4.4], [-4.1, 11.1, 0], 53),
  ],
  [
    shot([-2.65, 11.1, 4.4], [-4.1, 11.1, 0], 53),
    shot([-2.7, 11.4, 4.6], [-4.1, 11.3, 0.1], 48),
  ],
  [
    shot([-2.7, 11.65, 3.5], [-3.6, 11.6, 0.4], 42),
    shot([-2.7, 11.65, 3.5], [-3.6, 11.6, 0.4], 39),
  ],
  [
    shot([-5.0, 11.7, 3.4], [-5.1, 11.55, 0], 42),
    shot([-4.8, 11.65, 3.5], [-5.1, 11.5, 0], 42),
  ],
  [
    shot([24, 13, -14], [22, 11, -23], 50),
    shot([23, 11.4, -18], [22, 10.2, -23], 50),
  ],
  [
    shot([22.7, 10.6, -18], [22, 10.1, -24], 48),
    shot([25, 12.5, -17], [22, 11.2, -24], 50),
  ],
  [
    shot([14, 11.5, -74.5], [14, 11.45, -79], 46),
    shot([14, 11.4, -75.8], [14, 11.45, -79], 42),
  ],
  [
    shot([20, 11.4, -75.1], [20, 11.4, -79], 43),
    shot([20, 11.4, -75.4], [20, 11.4, -79], 43),
  ],
  [
    shot([20, 11.5, -75.9], [20, 11.45, -79], 43),
    shot([20, 11.5, -75.8], [20, 11.5, -79], 43),
  ],
  [
    shot([1, 13, -70], [0, 11, -82], 54),
    shot([6, 12.7, -71], [3, 11, -82], 54),
  ],
  [
    shot([-6, 11.7, -2.2], [-6.5, 11, -6.5], 49),
    shot([-5.7, 11.8, -3.4], [-6.1, 11.2, -6.5], 47),
  ],
  [
    shot([-2.8, 10.8, 2.8], [-4.7, 10.2, 0], 48),
    shot([-4, 10.65, 1.8], [-4.78, 10.18, 0], 45),
  ],
  [
    shot([-4.1, 10.9, 1.4], [-4.78, 10.3, 0], 39),
    shot([-4.16, 10.83, 1.25], [-4.78, 10.3, 0], 38),
  ],
  [
    shot([-4.16, 10.83, 1.25], [-4.78, 10.3, 0], 38),
    shot([-4.2, 10.77, 1.18], [-4.78, 10.28, 0], 38),
  ],
  [
    shot([-3, 11.5, 3.7], [-3.9, 11.4, 0.2], 45),
    shot([-3.1, 11.55, 3.7], [-3.9, 11.4, 0.2], 45),
  ],
  [
    shot([-3.4, 11.5, 3.5], [-4, 11.45, 0.1], 45),
    shot([-3.8, 11.6, 3.8], [-4.2, 11.5, 0.1], 45),
  ],
  [
    shot([23, 10.65, -8], [22, 10.2, -23], 47),
    shot([22.6, 10.6, -12], [22, 10.2, -28], 47),
  ],
  [
    shot([22.6, 10.6, -12], [22, 10.2, -28], 47),
    shot([22.5, 10.5, -16], [22, 10.2, -29], 47),
  ],
  [
    shot([24, 12, -6.5], [22, 11.4, -14], 49),
    shot([23.7, 11.9, -9.2], [22.5, 11.5, -14], 49),
  ],
  [
    shot([-5, 11.7, 3.5], [-5.2, 11.6, 0], 41),
    shot([-5.05, 11.7, 3.35], [-5.2, 11.6, 0], 41),
  ],
  [
    shot([-3.5, 10.8, 2.8], [-4.78, 10.2, 0], 46),
    shot([-4.25, 10.5, 1.4], [-4.78, 10.19, 0], 43),
  ],
  [
    shot([-4.25, 10.5, 1.4], [-4.78, 10.19, 0], 43),
    shot([-2.8, 11.8, 4.8], [-4.9, 10.9, 0], 48),
  ],
  [shot([43, 23, 21], [17, 8, -10], 54), shot([31, 17, 12], [22, 10, -12], 49)],
  [
    shot([22.4, 11.2, -1], [22, 10.7, -15], 48),
    shot([22.3, 11, -2], [22, 10.6, -13], 48),
  ],
  [shot([38, 14, 0], [22, 6, -7], 54), shot([38, 8, 3], [22, 0, -6], 54)],
  [shot([-1, 12, 6], [-4, 11.4, 0], 50), shot([-1, 12, 6], [-4, 11.4, 0], 50)],
];
// The post-crew inspection orbits to the canyon side of the same physical joint.
for (const i of [6, 7, 8, 9, 20, 21, 25]) {
  const focus =
    i === 9 || i === 25 ? [-5.05, 11.45, -0.2] : [-4.15, 11.3, -0.2];
  const p = i === 9 || i === 25 ? [-6.5, 11.65, 3.5] : [-6.3, 11.45, 5.5];
  CAMERAS[i] = [
    shot(p, focus, i === 8 ? 45 : 52),
    shot([p[0] + 0.12, p[1], p[2] - 0.18], focus, i === 8 ? 43 : 52),
  ];
}
CAMERAS[3] = [
  shot([7.1, 12.6, -4.1], [10, 10.4, -10], 48),
  shot([7.4, 12.2, -5], [10, 10.2, -10], 48),
];
CAMERAS[5] = [
  shot([11.8, 11.3, -7.3], [10.7, 10.45, -14], 52),
  shot([11.5, 11.2, -7.7], [10.7, 10.45, -14], 52),
];
CAMERAS[16] = [
  shot([-8.1, 12, -2.4], [-6.6, 11.3, -6.6], 49),
  shot([-8, 11.8, -3.3], [-6.6, 11.3, -6.6], 49),
];
CAMERAS[14] = [
  shot([0, 11.5, -74.8], [0, 11.3, -80], 45),
  shot([0, 11.45, -75.2], [0, 11.3, -80], 45),
];
CAMERAS[24] = [
  shot([23.7, 12, -5.1], [25.8, 11.5, -14], 55),
  shot([24, 12, -6.2], [25.8, 11.6, -14], 55),
];
CAMERAS[27] = [
  shot([-4.25, 10.5, 1.4], [-4.78, 10.19, 0], 43),
  shot([-7.2, 11.4, 4.8], [-4.9, 10.9, 0], 48),
];
CAMERAS[31] = [
  shot([-7, 12, 6], [-4.2, 11.3, 0], 52),
  shot([-7, 12, 6], [-4.2, 11.3, 0], 52),
];
export function createTimeline(world, camera, scene, plan) {
  const A = world.actors;
  const defaults = {
    engineer: [-5.05, Y, 0],
    boss: [-3.4, Y, 0.1],
    owner: [22, Y, -23],
    magnate: [0, Y, -86],
    crew0: [9, Y - 0.7, -14],
    crew1: [10.2, Y - 0.7, -14],
    crew2: [11.4, Y - 0.7, -14],
    beamWorker: [10, Y - 0.1, -10],
    layer: [21.4, Y, -22],
    rich: [14, Y + 0.1, -79],
    poor: [20, Y + 0.1, -79],
  };
  const windows = plan.scenes.flatMap((s, i) =>
    s.reviewWindows.map((w, j) => ({
      ...w,
      beat: s.id,
      cameraFrom: j
        ? interpolate(CAMERAS[i][0], CAMERAS[i][1], 0.5)
        : CAMERAS[i][0],
      cameraTo: j
        ? CAMERAS[i][1]
        : interpolate(CAMERAS[i][0], CAMERAS[i][1], 0.5),
    })),
  );
  function interpolate(a, b, t) {
    return {
      p: a.p.map((v, i) => mix(v, b.p[i], t)),
      q: a.q.map((v, i) => mix(v, b.q[i], t)),
      f: mix(a.f, b.f, t),
    };
  }
  const opts = {};
  let current;
  function actor(id, options = {}) {
    opts[id] = { ...options, visible: true };
    if (options.position) A[id].root.position.set(...options.position);
  }
  return {
    windows,
    get current() {
      return current;
    },
    update(t) {
      t = clamp(t, 0, 65.25818);
      let i = plan.scenes.findIndex((s) => t >= s.start && t < s.end);
      if (i < 0) i = 31;
      const s = plan.scenes[i],
        u = (t - s.start) / (s.end - s.start),
        k = interpolate(CAMERAS[i][0], CAMERAS[i][1], ease(u));
      current = {
        index: i,
        id: s.id,
        title: s.title,
        start: s.start,
        end: s.end,
        window: windows[i * 2 + (u < 0.5 ? 0 : 1)].id,
      };
      camera.position.set(...k.p);
      camera.fov = k.f;
      camera.lookAt(new T.Vector3(...k.q));
      camera.updateProjectionMatrix();
      for (const [id, p] of Object.entries(defaults))
        A[id].root.position.set(...p);
      for (const id of Object.keys(A)) opts[id] = { visible: false };
      world.station.visible = [4, 14, 15].includes(i);
      world.construction.visible = i < 11;
      world.completed.visible = i >= 10;
      world.train.root.visible = [0, 1].includes(i);
      world.train.root.position.set(-4, Y, -15 + clamp((t - 2) * 7, 0, 40));
      world.train.root.rotation.set(0, 0, 0);
      world.rivalTrain.root.visible = i >= 28;
      world.rivalTrain.root.position.set(22, Y, -39);
      world.rivalTrain.root.rotation.set(0, 0, 0);
      world.rivalTrain.coaches.forEach((c, j) => {
        c.position.set(0, 0, -11 - j * 6.6);
        c.rotation.set(0, 0, 0);
      });
      world.luxury.visible = i === 12;
      world.coach.visible = i === 13;
      world.newspaper.mesh.visible = false;
      world.tools.visible = i >= 16 && i <= 27;
      world.measure.visible = [18, 19].includes(i);
      world.paper.visible = i === 19;
      world.coin.visible = i === 18;
      world.heat.visible = [17, 18, 19, 22, 23, 26, 27].includes(i);
      world.heat.position.x = [22, 23].includes(i) ? 22 : -4;
      world.heatMat.opacity = 0.22 + Math.sin(t * 7) * 0.07;
      world.joint.visible = i >= 17;
      world.joint.scale.z = clamp((t - 38) / 20);
      world.joint.position.z = (world.joint.scale.z - 1) * 0.055;
      world.sparks.visible = i === 0 || i === 29;
      world.sparks.position.set(
        i === 0 ? -4.78 : 22,
        Y + 0.23,
        i === 0 ? 0 : -10,
      );
      world.fire.visible = t >= 64.15;
      world.fire.position.set(
        i === 31 ? -1 : 22,
        i === 31 ? Y + 1 : Y - 8,
        i === 31 ? -10 : -6,
      );
      world.lounge.visible = i === 24;
      world.flyingHat.visible = (i === 24 && u > 0.88) || i === 31;
      if (world.flyingHat.visible) {
        const h = i === 24 ? (u - 0.88) * 8 : u;
        world.flyingHat.position.set(
          i === 24 ? 26.8 + h : -3.2 + h,
          Y + 2.6 + Math.sin(h * Math.PI) * 2.8,
          i === 24 ? -14 : 0,
        );
        world.flyingHat.rotation.set(h * 2, h * 3, h * 4);
      }
      world.calendar.mesh.visible = i >= 16 && i <= 27;
      world.flag.rotation.y = Math.sin(t * 3) * 0.18;
      const month = t < 40.77 ? "MAY" : "JULY";
      if (world.calendar.mesh.userData.month !== month) {
        world.calendar.mesh.userData.month = month;
        const { ctx, canvas } = world.calendar;
        ctx.fillStyle = "#f0e3bf";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.textAlign = "center";
        ctx.fillStyle = "#903b35";
        ctx.font = "bold 170px Georgia";
        ctx.fillText(month, canvas.width / 2, 220);
        ctx.font = "100px Georgia";
        ctx.fillStyle = "#344446";
        ctx.fillText("1869", canvas.width / 2, 390);
        ctx.font = "58px Georgia";
        for (let d = 0; d < 28; d++)
          ctx.fillText(
            String(d + 1),
            100 + (d % 7) * 137,
            530 + Math.floor(d / 7) * 100,
          );
        world.calendar.mesh.material.map.needsUpdate = true;
      }

      // Performance is keyed by the observed dramatic intent, not camera-facing defaults.
      if (i <= 1)
        actor("engineer", {
          pose: i === 0 ? "saw" : "stand",
          expression: i === 0 ? "focused" : "happy",
          look: i === 0 ? 1 : 0,
          attention: "saw and rail contact",
        });
      if (i === 2 || i === 3) {
        actor("beamWorker", {
          pose: "beam",
          expression: "shock",
          look: -1,
          attention: "drop below projecting beam",
        });
      }
      if (i === 4) {
        actor("magnate", {
          expression: "smug",
          look: 0,
          attention: "arriving bidders",
        });
      }
      if (i === 5) {
        for (let j = 0; j < 3; j++)
          actor("crew" + j, {
            pose: "beam",
            expression: j === 1 ? "calm" : "neutral",
            look: j === 2 ? -1 : 1,
            attention: "young engineer",
          });
        actor("engineer", {
          position: [12.7, Y - 0.7, -14],
          pose: "beam",
          expression: "happy",
          look: -1,
          attention: "older colleagues",
        });
      }
      if (i === 6 || i === 7) {
        actor("engineer", {
          expression: "neutral",
          look: 1,
          position: [-5.3, Y, -1.3],
          attention: "boss inspecting joint",
        });
        actor("boss", {
          pose: i === 6 ? "bend" : "stand",
          expression: i === 6 ? (u < 0.5 ? "shock" : "angry") : "angry",
          look: -1,
          attention: "opening in the steel",
        });
      }
      if (i === 8) {
        actor("boss", {
          expression: "rage",
          gesture: "argue",
          look: -1,
          attention: "engineer",
        });
        actor("engineer", {
          expression: "skeptical",
          look: 1,
          position: [-5.3, Y, -1.3],
          attention: "boss",
        });
      }
      if (i === 9) {
        actor("engineer", {
          expression: "talk",
          gesture: "point",
          look: 1,
          profile: 1,
          attention: "boss",
        });
        actor("boss", { expression: "angry", look: -1, attention: "engineer" });
      }
      if (i === 10 || i === 11) {
        actor("layer", {
          pose: i === 10 ? "bend" : "stand",
          expression: "focused",
          look: -1,
          attention: "new rail ends",
        });
        actor("owner", {
          position: [23.2, Y, -23.5],
          expression: "smug",
          look: -1,
          gesture: "point",
          attention: "construction crew",
        });
      }
      if (i === 12)
        actor("rich", {
          pose: "cup",
          expression: "calm",
          attention: "tea cup",
        });
      if (i === 13 || i === 14) {
        actor("poor", {
          position: i === 14 ? [0, Y, -80] : [20, Y + 0.1, -79],
          pose: "cup",
          expression: i === 13 ? "dizzy" : u < 0.65 ? "neutral" : "shock",
          attention: i === 13 ? "spilling mug" : "newspaper headline",
        });
        if (i === 13) {
          camera.position.x += Math.sin(t * 33) * 0.024;
          camera.position.y += Math.sin(t * 38) * 0.025;
          camera.rotation.z = Math.sin(t * 30) * 0.009;
          A.poor.root.position.y += Math.sin(t * 30) * 0.035;
        } else {
          world.newspaper.mesh.visible = true;
          world.newspaper.mesh.position.y = Y + 1.3;
          world.newspaper.mesh.lookAt(camera.position);
        }
      }
      if (i === 15) {
        world.crowd.forEach((a, j) => {
          const id = "passenger" + j;
          actor(id, {
            position: [-6 + j * 1.4 + u * 5, Y, -80 + (j % 3) * 1.1],
            pose: "walk",
            expression: "happy",
            look: 1,
            attention: "quiet-service platform",
            back: j % 3 === 0,
            profile: j % 3 === 1 ? 1 : 0,
          });
        });
      }
      if (i === 16)
        actor("engineer", {
          position: [-5.5, Y, -6],
          expression: "focused",
          look: -1,
          attention: "calendar and thermometer",
        });
      if (i === 17 || i === 18 || i === 19) {
        world.measure.position.y = Y + Math.sin(t * 2) * 0.01;
        world.paper.position.y = 0.4 + ease(u) * 0.04;
      }
      if (i === 20 || i === 21) {
        actor("engineer", {
          expression: "skeptical",
          look: 1,
          attention: "boss",
        });
        actor("boss", {
          expression: "smug",
          gesture: i === 21 ? "point" : "rest",
          profile: -1,
          look: -1,
          attention: "engineer and shrinking clearance",
        });
      }
      if (i === 24)
        actor("owner", {
          position: [26.8, Y - 0.1, -14],
          pose: "beam",
          expression: u < 0.88 ? "calm" : "shock",
          hat: u < 0.88,
          gesture: u < 0.88 ? "rest" : "shock",
          look: -1,
          attention: u < 0.88 ? "refreshments" : "groaning rails",
        });
      if (i === 25)
        actor("engineer", {
          expression: "happy",
          look: 0,
          attention: "heated track",
        });
      if (i === 27)
        actor("engineer", {
          position: [-5.5, Y - 0.25, 0],
          pose: "seat",
          expression: "calm",
          look: 0,
          attention: "quiet contentment at safe rail contact",
        });
      if (i === 28) {
        world.rivalTrain.root.position.z = mix(-39, -24, u);
      }
      if (i === 29) {
        world.rivalTrain.root.position.z = mix(-24, -12, u);
        world.rivalTrain.root.position.x = 22 + Math.sin(u * 7) * u * 0.18;
      }
      if (i === 30) {
        world.rivalTrain.root.position.set(22, Y - u * 13, -10 + u * 3);
        world.rivalTrain.root.rotation.x = u * Math.PI * 0.48;
        for (let j = 0; j < 3; j++) {
          const c = world.rivalTrain.coaches[j];
          c.rotation.x = -u * 0.09 * j;
        }
      }
      if (i === 31) {
        actor("engineer", {
          position: [-5.3, Y, 0.0],
          expression: "shock",
          gesture: "shock",
          look: 1,
          attention: "explosion across canyon",
        });
        actor("boss", {
          position: [-3.2, Y, 0.1],
          expression: "shock",
          hat: false,
          gesture: "shock",
          look: 1,
          attention: "explosion across canyon",
        });
      }
      world.buckle.visible = i === 29;
      world.rivalBridge.userData.railGroup.visible = i !== 29;
      updateBuckle(world, i === 29 ? ease(u) * 1.1 : 0);
      for (const [id, a] of Object.entries(A)) {
        a.update(t, camera, opts[id]);
        const sh = world.shadows[id];
        sh.visible = a.root.visible;
        sh.position.set(a.root.position.x, Y - 0.095, a.root.position.z);
      }
      world.updateEffects(t);
      return current;
    },
  };
}
