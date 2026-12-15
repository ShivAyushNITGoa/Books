// Cast presets on the shared dimensional character rig (rounded pale heads,
// bean torsos, clustered hair, tube limbs, ball hands — the house style).
// Each placed person has a pure-of-time script returning rig options and an
// optional position offset, so seeking anywhere reproduces the same frame.
import {T} from './kit.js';
import {character, SKINS, HAIRS, IRIS} from './characters.js';

const OD = 0x6b6f45, OD_D = 0x55593a, KHAKI = 0xb5a27a, NAVY = 0x2b3a55;
export const PRESETS = {
  skinner: {height: .93, skin: SKINS[0], hair: {style: 'crop', color: 0x3a2a20}, brows: 'arch', iris: IRIS[1], mouth: 'smile', glasses: true, labcoat: true,
    outfit: {jacket: 0x4a5560, pants: 0x3a4148, shoes: 0x2a2420, tie: true}},
  assistant: {height: .86, skin: SKINS[6], hair: {style: 'bun', color: 0x6e4a2c}, brows: 'arch', iris: IRIS[2], mouth: 'smile', cheeks: true, labcoat: true,
    outfit: {jacket: 0x8a6f9a, pants: 0x4a4458, shoes: 0x3a2a2a}},
  assistant2: {height: .9, skin: SKINS[2], hair: {style: 'curly', color: 0x2e2320}, brows: 'flat', iris: IRIS[0], mouth: 'neutral', labcoat: true,
    outfit: {jacket: 0x3f6a6a, pants: 0x34404a, shoes: 0x2a2420}},
  general: {height: .97, skin: SKINS[1], hair: {style: 'crop', color: 0x9a948c}, headgear: 'officercap', brows: 'angled', iris: IRIS[1], mouth: 'grit', mustache: true, medals: true,
    outfit: {jacket: OD, pants: 0x8a7a5a, shoes: 0x3a2a1e, tie: true, epaulettes: true}},
  colonel: {height: .94, skin: SKINS[3], hair: {style: 'crop', color: 0x2e2320}, headgear: 'officercap', brows: 'flat', iris: IRIS[0], mouth: 'neutral', medals: true,
    outfit: {jacket: OD, pants: 0x8a7a5a, shoes: 0x3a2a1e, tie: true, epaulettes: true}},
  officer: {height: .92, skin: SKINS[0], hair: {style: 'crop', color: 0x6e4a2c}, headgear: 'garrison', brows: 'arch', iris: IRIS[3], mouth: 'smile',
    outfit: {jacket: KHAKI, pants: KHAKI, shoes: 0x3a2a1e, tie: true}},
  officer2: {height: .9, skin: SKINS[4], hair: {style: 'crop', color: 0x1c1a1a}, headgear: 'garrison', brows: 'angled', iris: IRIS[0], mouth: 'smile',
    outfit: {jacket: OD, pants: OD, shoes: 0x2a2420, tie: true}},
  navy: {height: .92, skin: SKINS[1], hair: {style: 'crop', color: 0x4a3323}, headgear: 'pilotcap', brows: 'flat', iris: IRIS[1], mouth: 'neutral',
    outfit: {jacket: NAVY, pants: NAVY, shoes: 0x1f1f22, tie: true, epaulettes: true}},
  soldier: {height: .9, skin: SKINS[2], hair: {style: 'crop', color: 0x2e2320}, headgear: 'helmet', brows: 'flat', iris: IRIS[0], mouth: 'neutral',
    outfit: {jacket: OD_D, pants: OD_D, shoes: 0x3a2a1e}},
  soldier2: {height: .88, skin: SKINS[5], hair: {style: 'crop', color: 0x1c1a1a}, headgear: 'helmet', brows: 'arch', iris: IRIS[0], mouth: 'smile',
    outfit: {jacket: OD_D, pants: OD_D, shoes: 0x3a2a1e}},
  mechanic: {height: .9, skin: SKINS[3], hair: {style: 'crop', color: 0x4a3323}, headgear: 'cap', brows: 'arch', iris: IRIS[2], mouth: 'smile', accessory: 'wrench',
    outfit: {jacket: 0x5b6b7a, pants: 0x4a5a68, shoes: 0x2a2420}},
  engineer: {height: .92, skin: SKINS[1], hair: {style: 'crop', color: 0x74402a}, brows: 'arch', iris: IRIS[1], mouth: 'open', glasses: true,
    outfit: {jacket: 0xe9e4d6, sleeve: 0xe9e4d6, pants: 0x4a4f58, shoes: 0x2a2420, tie: true}},
  clerk: {height: .86, skin: SKINS[0], hair: {style: 'ponytail', color: 0xb08c55}, brows: 'arch', iris: IRIS[2], mouth: 'smile', cheeks: true,
    outfit: {jacket: OD, pants: OD, shoes: 0x2a2420, tie: true}},
  radioman: {height: .9, skin: SKINS[4], hair: {style: 'crop', color: 0x1c1a1a}, headgear: 'headphones', brows: 'flat', iris: IRIS[0], mouth: 'neutral',
    outfit: {jacket: KHAKI, pants: KHAKI, shoes: 0x2a2420}},
  kid: {height: 1, kid: true, skin: SKINS[2], hair: {style: 'curly', color: 0x2e2320}, headgear: 'cap', brows: 'arch', iris: IRIS[0], mouth: 'smile', cheeks: true,
    outfit: {jacket: 0xd8573a, pants: 0x2f4a6a, shoes: 0xe9e4d6}},
  shopper: {height: .88, skin: SKINS[1], hair: {style: 'ponytail', color: 0x6e4a2c}, brows: 'arch', iris: IRIS[1], mouth: 'smile',
    outfit: {jacket: 0x2b777b, pants: 0x33424a, shoes: 0x22303a}},
  commuter: {height: .93, skin: SKINS[5], hair: {style: 'crop', color: 0x1c1a1a}, headgear: 'headphones', brows: 'flat', iris: IRIS[0], mouth: 'neutral',
    outfit: {jacket: 0x4a4f6a, pants: 0x2a2f3a, shoes: 0x1f1f22}},
};

// elevator-doors cast
Object.assign(PRESETS, {
  hero: {height: .9, skin: SKINS[1], hair: {style: 'curly', color: 0x2e2320}, brows: 'arch', iris: IRIS[0], mouth: 'smile', cheeks: true, backpack: 0x2b6cb0, cape: true, keysOnHead: true,
    outfit: {jacket: 0xe0773a, sleeve: 0xe0773a, pants: 0x3a5a8a, shoes: 0xf2f2ee}},
  guard: {height: .14, skin: SKINS[3], hair: {style: 'crop', color: 0x1c1a1a}, headgear: 'cap', brows: 'angled', iris: IRIS[0], mouth: 'open', mustache: true, accessory: 'megaphone',
    outfit: {jacket: 0x2b3a55, pants: 0x1f2a3e, shoes: 0x1a1a1a, tie: true, epaulettes: true}},
  ghost: {height: .92, skin: SKINS[3], hair: {style: 'crop', color: 0x1c1a1a}, headgear: 'cap', brows: 'angled', iris: IRIS[0], mouth: 'grit', mustache: true,
    outfit: {jacket: 0x2b3a55, pants: 0x1f2a3e, shoes: 0x1a1a1a, tie: true, epaulettes: true}},
  rider: {height: .93, skin: SKINS[5], hair: {style: 'crop', color: 0x1c1a1a}, headgear: 'headphones', brows: 'flat', iris: IRIS[0], mouth: 'neutral',
    outfit: {jacket: 0x4a4f6a, pants: 0x2a2f3a, shoes: 0x1f1f22}},
  traveler: {height: .9, skin: SKINS[0], hair: {style: 'bun', color: 0xb08c55}, brows: 'arch', iris: IRIS[1], mouth: 'smile', cheeks: true,
    outfit: {jacket: 0x7a4a9a, pants: 0x34404a, shoes: 0x2a2420}},
  shopper2: {height: .88, skin: SKINS[2], hair: {style: 'bun', color: 0x4a3323}, brows: 'arch', iris: IRIS[2], mouth: 'open', cheeks: true,
    outfit: {jacket: 0xd84a6a, pants: 0x2f4a6a, shoes: 0xe9e4d6}},
  grandpa: {height: .86, skin: SKINS[0], hair: {style: 'crop', color: 0xe8e4dc}, brows: 'flat', iris: IRIS[1], mouth: 'smile', glasses: true, mustache: true, accessory: 'umbrella',
    outfit: {jacket: 0x6b5a3a, pants: 0x4a4a48, shoes: 0x2a2420, vest: false, tie: true}},
  dummy: {height: .9, skin: 0xf2c230, hair: {style: 'bald', color: 0xf2c230}, brows: 'flat', iris: IRIS[0], mouth: 'smile', dummy: true,
    outfit: {jacket: 0xf2c230, pants: 0xf2c230, shoes: 0x1a1a1a}},
  friend1: {height: .9, skin: SKINS[4], hair: {style: 'bun', color: 0x1c1a1a}, brows: 'flat', iris: IRIS[0], mouth: 'neutral', accessory: 'phone',
    outfit: {jacket: 0x3c8a7a, pants: 0x2a2f3a, shoes: 0xf2f2ee}},
  friend2: {height: .92, skin: SKINS[1], hair: {style: 'crop', color: 0x74402a}, brows: 'flat', iris: IRIS[3], mouth: 'neutral', accessory: 'phone', glasses: true,
    outfit: {jacket: 0x5a6b8a, pants: 0x3a3a3a, shoes: 0x2a2420}},
  janitor: {height: .9, skin: SKINS[3], hair: {style: 'crop', color: 0x2e2320}, headgear: 'cap', brows: 'arch', iris: IRIS[0], mouth: 'smile',
    outfit: {jacket: 0x4a6a8a, pants: 0x4a6a8a, shoes: 0x2a2420}},
  receptionist: {height: .88, skin: SKINS[6], hair: {style: 'ponytail', color: 0x6e4a2c}, brows: 'arch', iris: IRIS[2], mouth: 'smile', glasses: true,
    outfit: {jacket: 0x2b3a55, pants: 0x2b3a55, shoes: 0x2a2420, tie: false}},
  walker: {height: .9, skin: SKINS[2], hair: {style: 'curly', color: 0x1c1a1a}, brows: 'arch', iris: IRIS[0], mouth: 'smile', backpack: 0x3c7a4a,
    outfit: {jacket: 0xe9b65c, pants: 0x33424a, shoes: 0x22303a}},
});

// vending-machine cast
Object.assign(PRESETS, {
  snacker: {height: .76, skin: SKINS[2], hair: {style: 'curly', color: 0x2e2320}, brows: 'arch', iris: IRIS[0], mouth: 'smile', cheeks: true,
    outfit: {jacket: 0x2f8f7a, sleeve: 0x2f8f7a, pants: 0x34405a, shoes: 0xf2f2ee}},
  coworker: {height: .74, skin: SKINS[0], hair: {style: 'bun', color: 0x6e4a2c}, brows: 'arch', iris: IRIS[1], mouth: 'smile', glasses: true, accessory: 'phone',
    outfit: {jacket: 0x7a4a9a, pants: 0x34404a, shoes: 0x2a2420}},
});
export const PEOPLE = [];
const BLEND = .6, GRID = 48;   // seconds to ease between poses (Hann window), blend samples per second

/** Place a person. script(t) → {pose, look, nod, laugh, lean, arms, mouth, dx, dz, yaw, walk}. */
export function person(parent, id, preset, x, z, yaw = 0, script = () => ({}), {y = 0, walks = false, spec: extra = {}} = {}) {
  const spec = {...PRESETS[preset], ...extra, phase: (PEOPLE.length * 0.73) % 3.4};
  const walkRig = walks ? character(parent, {...spec, walk: true}) : null;
  const standRig = character(parent, {...spec, walk: false});
  const entry = {id, preset, x, y, z, yaw, script, walkRig, standRig};
  for (const r of [walkRig, standRig].filter(Boolean)) { r.root.position.set(x, y, z); r.root.rotation.y = yaw; r.root.name = 'person:' + id; }
  if (walkRig) walkRig.root.visible = false;
  const poseKey = o => (o.hidden ? 'H' : '') + (o.walk ? 'W' : '') + (o.pose || '') + (o.cape ? 'C' : '') + (o.arms ? 'A' : '');
  entry.update = (t, camera) => {
    const s = {...(script(t) || {})};
    // stateless pose blending: hand the rig the script states of a BLEND-second window CENTRED on t, Hann-
    // weighted, so every pose change is an S-curve that starts a touch early (anticipation) and lands a touch
    // late — no lag behind the script and no first-frame step (the edge samples carry ~0 weight)
    if (!s.hidden) {
      // samples sit on a FIXED global time grid with weights that slide continuously with t (a true
      // convolution) — samples taken relative to t would cross pose switches 1 or 2 at a time and stutter
      const samples = [{o: s, w: 1e-3}], dt = 1 / GRID;
      for (let j = Math.ceil((t - BLEND / 2) * GRID); j <= Math.floor((t + BLEND / 2) * GRID); j++) {
        const g = j * dt, o = script(g) || {};
        if (!o.hidden) samples.push({o, w: Math.cos(Math.PI * (g - t) / BLEND) ** 2});
      }
      s.blendSamples = samples;
    }
    const near = !camera || camera.position.distanceToSquared(new T.Vector3(x, y + 1, z)) < 240 * 240;
    const rig = s.walk && walkRig ? walkRig : standRig, other = rig === walkRig ? standRig : walkRig;
    if (other) other.root.visible = false; rig.root.visible = near && s.hidden !== true;
    if (!rig.root.visible) return;
    rig.root.position.set(x + (s.dx || 0), y + (s.dy || 0), z + (s.dz || 0));
    rig.root.rotation.y = s.yaw ?? yaw;
    rig.update(t, s);
    entry.cx = rig.root.position.x; entry.cz = rig.root.position.z;
  };
  PEOPLE.push(entry);
  return entry;
}

/** World position of a person's hand (side 1 = right, 0 = left) this frame. */
export function handWorld(entry, side = 1, lift = 0.1) {
  const rig = entry.walkRig && entry.walkRig.root.visible ? entry.walkRig : entry.standRig;
  rig.root.updateMatrixWorld(true);
  const s = side ? 1 : -1;
  return rig.arms[side].localToWorld(new T.Vector3(s * 0.06, -0.35 + lift, 0.17));
}
