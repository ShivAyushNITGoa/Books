import { CamKey } from "./util";
import { corridorZ } from "./worldsTech";

export interface Shot {
  id: string;
  t0: number;
  t1: number;
  world: "modern" | "silicon" | "corridor" | "workshop" | "agora" | "study" | "sea";
  cam: CamKey[];
  camFn?: (t: number) => number[];
  ease?: "io" | "lin" | "out" | "soft";
  near?: number;
  far?: number;
  shake?: number;
  exposure?: number;
  bloom?: number;
  bloomThr?: number;
  vig?: number;
  sat?: number;
  tint?: [number, number, number];
  flashIn?: number;
  flashOut?: number;
  whipIn?: number;
  whipOut?: number;
  fadeIn?: number;
  fadeOut?: number;
  roll?: number;
  rollEnd?: number;
  /** [amount, sharp radius, blur radius] for the lens depth-of-field */
  dof?: [number, number, number];
  type: string; // shot type (for the production board)
  note: string;
}
type V = [number, number, number];
const K = (u: number, p: V, l: V, fov: number): CamKey => [u, p[0], p[1], p[2], l[0], l[1], l[2], fov];

const S = (id: string, t0: number, t1: number, world: Shot["world"], type: string, note: string, cam: CamKey[], o: Partial<Shot> = {}): Shot => ({ id, t0, t1, world, cam, type, note, ...o });

export const SHOTS: Shot[] = [
  /* ===== WORLD 0 — the phone in your hand ===== */
  S("S01", 0, 2.1, "modern", "Establishing", "Night study. Dolly toward the glowing phone.", [K(0, [2.3, 1.3, 2.7], [0, 0.85, -0.2], 36), K(1, [0.45, 0.98, 0.95], [0, 0.83, -0.15], 30)], { near: 0.02, exposure: 1.15, fadeIn: 0.7 }),
  S02("S02", 2.1, 5.0),
  S("S03", 5.0, 7.4, "modern", "Orbit · low angle", "The library on the screen — low orbit with window bokeh behind.", [K(0, [-0.24, 0.775, 0.3], [0, 0.85, -0.16], 26), K(1, [0.22, 0.8, 0.27], [0, 0.85, -0.16], 26)], { near: 0.01, exposure: 1.15 }),
  S("S04", 7.4, 9.75, "modern", "Overhead · pull-back", "Connect, generate: overhead pull-back reveals the whole room.", [K(0, [0.04, 1.18, 0.2], [0, 0.82, -0.16], 26), K(1, [0.6, 1.5, 1.4], [0, 0.85, -0.2], 34)], { near: 0.01, exposure: 1.15, ease: "io" }),
  S("S05", 9.75, 11.4, "silicon", "Macro · push-in", "Into the processor: the silicon landscape, clock ring in the centre.", [K(0, [0.09, 0.05, 0.12], [0.0, 0.0, 0.0], 32), K(0.6, [0.03, 0.07, 0.04], [0, 0, 0], 28), K(1, [0.0, 0.082, 0.004], [0, 0, 0], 26)], { near: 0.004, exposure: 1.0, bloom: 0.3, bloomThr: 1.0, ease: "soft", flashOut: 0.16 }),

  /* ===== WORLD A — the bronze workshop ===== */
  S("S06", 11.4, 14.0, "workshop", "Match-cut · pull-back", "Ring becomes bronze gear. Pull back to reveal the mechanism in an ancient workshop.", [K(0, [0.12, 1.2, -0.34], [0.2, 1.13, -0.85], 34), K(0.45, [-0.35, 1.32, 0.35], [0.2, 1.12, -0.85], 34), K(1, [1.5, 1.55, 1.55], [0.1, 1.1, -0.9], 40)], { near: 0.01, flashIn: 0.16, ease: "io", exposure: 0.95, bloom: 0.22, bloomThr: 1.0, dof: [0.45, 0.34, 1.0] }),
  S("S07a", 14.0, 15.4, "workshop", "Orbit · medium", "Orbit the broken dial and gear train.", [K(0, [-0.28, 1.2, -0.38], [0.2, 1.15, -0.85], 26), K(1, [0.72, 1.26, -0.34], [0.2, 1.15, -0.85], 26)], { near: 0.01, ease: "lin", exposure: 0.95, bloom: 0.22 }),
  S("S07b", 15.4, 16.9, "workshop", "Tilt-up · time-lapse", "Tilt up through the window: Sun and Moon cross a time-lapse sky.", [K(0, [0.42, 1.28, 0.45], [0.2, 1.2, -0.85], 38), K(0.35, [0.4, 1.34, 0.3], [0.1, 1.5, -1.6], 44), K(1, [0.3, 1.5, 0.2], [0.0, 2.2, -2.6], 52)], { near: 0.02, exposure: 1.0, whipIn: 0.12 }),
  S("S08", 16.9, 18.2, "workshop", "Macro insert", "No electricity — only a flickering oil lamp.", [K(0, [-0.27, 1.045, -0.5], [-0.43, 1.02, -0.78], 30), K(1, [-0.34, 1.035, -0.6], [-0.44, 1.025, -0.78], 24)], { near: 0.01, bloom: 0.6, exposure: 1.2 }),
  S("S09", 18.2, 19.05, "workshop", "Macro insert", "No screen — a blank bronze face with engraved Greek.", [K(0, [0.08, 1.2, -0.66], [0.23, 1.16, -0.85], 22), K(1, [0.2, 1.17, -0.68], [0.25, 1.15, -0.85], 20)], { near: 0.01, exposure: 1.1, whipIn: 0.08 }),
  S("S10", 19.05, 20.1, "workshop", "Macro insert", "No software — wax tablet and papyrus scrolls.", [K(0, [0.72, 1.12, -0.36], [0.85, 0.97, -0.75], 28), K(1, [0.96, 1.1, -0.42], [0.88, 0.98, -0.95], 26)], { near: 0.01, whipIn: 0.08, exposure: 1.15 }),
  S("S11", 20.1, 22.0, "workshop", "Macro · tracking", "Tracking shot along meshing bronze gears, teeth carrying motion.", [K(0, [-0.08, 1.1, -0.62], [0.12, 1.12, -0.86], 20), K(1, [0.5, 1.17, -0.64], [0.28, 1.14, -0.86], 20)], { near: 0.008, ease: "lin", exposure: 0.98, bloom: 0.3 }),
  S("S12", 22.0, 23.95, "workshop", "Low-angle reveal", "Low sweep from the bench up to the whole workshop and craftsman.", [K(0, [0.9, 0.99, -0.36], [0.2, 1.13, -0.85], 34), K(0.5, [-0.3, 1.0, 0.5], [0.1, 1.15, -0.9], 38), K(1, [-1.5, 1.35, 1.5], [0.0, 1.2, -1.2], 44)], { near: 0.02, ease: "io" }),

  /* ===== The timeline corridor ===== */
  S("S13", 23.95, 28.9, "corridor", "Fly-through", "Beads → gears → cards → tubes → transistors → chips → neural nets.", [K(0, [0, 1.5, 4], [0, 1.5, -2], 56)], {
    camFn: (t) => {
      const z = corridorZ(t);
      const zl = corridorZ(t + 0.5);
      return [Math.sin(t * 0.9) * 0.55, 1.55 + Math.sin(t * 1.3) * 0.12, z, Math.sin(t * 0.7) * 0.25, 1.5, zl - 5, 56 + 8 * Math.sin((t - 23.95) / 4.9 * Math.PI)];
    },
    near: 0.05,
    exposure: 1.1,
    bloom: 0.55,
    whipIn: 0.1,
    flashOut: 0.35,
    vig: 0.45,
  }),

  /* ===== WORLD A — the agora ===== */
  S("S14", 28.9, 32.1, "agora", "Crane · title", "FROM BEADS TO AI. Dawn crane over the harbour toward the ancient town.", [K(0, [-16, 21, 128], [0, 6, 62], 34), K(1, [-5, 13, 55], [0, 3.5, 12], 40)], { near: 0.3, exposure: 1.05, flashIn: 0.35, ease: "io", shake: 0.1 }),
  S("S15", 32.1, 34.3, "agora", "Crane · descent", "Down over the rooftops into the market.", [K(0, [-5, 13, 55], [0, 3.5, 12], 40), K(1, [2.5, 5.8, 19], [0, 2.0, -4], 38)], { near: 0.2, ease: "lin", shake: 0.1 }),
  S("S15b", 34.3, 35.95, "agora", "Dolly · low", "Low push toward the merchant's counter.", [K(0, [2.5, 5.8, 19], [0, 2.0, -4], 38), K(1, [1.4, 1.7, 3.6], [-0.2, 1.1, -2.0], 34)], { near: 0.05, ease: "io" }),
  S("S16a", 35.95, 36.75, "agora", "Macro · CALCULATE", "Beads of the abacus.", [K(0, [0.2, 1.12, -1.45], [-0.2, 1.03, -1.95], 24), K(1, [0.05, 1.09, -1.52], [-0.2, 1.03, -1.95], 22)], { near: 0.01, whipIn: 0.07 }),
  S("S16b", 36.75, 37.45, "agora", "Macro · STORE", "Wax tablet and scrolls: stored information.", [K(0, [-0.85, 1.22, -1.2], [-1.3, 1.02, -1.95], 28), K(1, [-1.1, 1.18, -1.2], [-1.35, 1.02, -1.95], 26)], { near: 0.01, whipIn: 0.07 }),
  S("S16c", 37.45, 38.4, "agora", "Macro · PROCESS", "A balance — weighing, comparing, processing.", [K(0, [0.55, 1.35, -1.15], [0.95, 1.3, -1.95], 28), K(1, [1.3, 1.3, -1.15], [0.95, 1.3, -1.95], 26)], { near: 0.01, whipIn: 0.07 }),
  S("S17", 38.4, 41.1, "agora", "Tracking · colonnade", "Before electricity: a sunlit stoa, people passing.", [K(0, [-13, 1.7, -7], [-5, 2.2, -15], 38), K(1, [5, 1.7, -7], [13, 2.4, -15], 38)], { near: 0.05, ease: "lin" }),
  S("S18", 41.1, 45.0, "agora", "Crane · into the crowd", "Imagine being a merchant: glide through the crowd toward the stall.", [K(0, [-9, 5.2, 13], [0, 1.6, -3], 38), K(0.55, [-4.5, 2.4, 7], [0, 1.5, -2.8], 36), K(1, [-1.9, 1.65, 2.3], [-0.1, 1.5, -2.9], 32)], { near: 0.05, ease: "io" }),
  S("S19a", 45.0, 46.3, "agora", "Insert · grain", "Baskets of grain.", [K(0, [-1.3, 0.85, -0.2], [-2.5, 0.2, -1.3], 36), K(1, [-1.8, 0.75, -0.4], [-2.6, 0.2, -1.4], 32)], { near: 0.02, whipIn: 0.08 }),
  S("S19b", 46.3, 47.2, "agora", "Insert · oil", "Jars of oil.", [K(0, [1.2, 1.0, 0.3], [2.5, 0.55, -1.3], 36), K(1, [1.5, 0.9, 0.2], [2.8, 0.55, -1.0], 32)], { near: 0.02, whipIn: 0.08 }),
  S("S19c", 47.2, 48.0, "agora", "Insert · livestock", "Livestock.", [K(0, [2.0, 0.9, 3.4], [4.0, 0.55, 0.9], 38), K(1, [2.6, 0.8, 3.0], [4.2, 0.55, 0.9], 34)], { near: 0.02, whipIn: 0.08 }),
  S("S19d", 48.0, 49.2, "agora", "Medium · customers", "Customers press in.", [K(0, [-0.3, 1.5, 1.9], [-0.4, 1.4, -0.4], 36), K(1, [0.5, 1.5, 1.7], [0.3, 1.4, -0.6], 32)], { near: 0.03, whipIn: 0.08 }),
  S("S19e", 49.2, 50.3, "agora", "Close · problem", "A very serious problem — the merchant frowns.", [K(0, [0.35, 1.42, -1.1], [-0.1, 1.55, -2.8], 32), K(1, [0.2, 1.46, -1.5], [-0.1, 1.55, -2.8], 25)], { near: 0.03, whipIn: 0.07 }),
  S("S20", 50.3, 51.75, "agora", "Over-shoulder", "Keep track of all of it — numerals pile up.", [K(0, [0.9, 1.5, -1.0], [-0.1, 1.55, -2.85], 34), K(1, [0.6, 1.5, -1.4], [-0.1, 1.55, -2.85], 28)], { near: 0.03 }),
  S("S21", 51.75, 54.1, "agora", "Close-up · push-in", "And your brain? It has limits.", [K(0, [0.1, 1.5, -1.8], [-0.1, 1.56, -2.78], 24), K(1, [0.0, 1.52, -2.0], [-0.1, 1.58, -2.78], 17)], { near: 0.03, ease: "io" }),
  S("S22a", 54.1, 55.35, "agora", "Macro · pebbles", "Simple tools to count: pebbles in a sand tray.", [K(0, [1.35, 1.15, -1.3], [1.55, 1.0, -1.75], 26), K(1, [1.5, 1.1, -1.4], [1.6, 1.0, -1.8], 22)], { near: 0.01, whipIn: 0.07 }),
  S("S22b", 55.35, 56.6, "agora", "Macro · tally stick", "…and notches on a tally stick.", [K(0, [-0.75, 1.1, -1.2], [-0.95, 1.01, -1.55], 26), K(1, [-0.95, 1.08, -1.3], [-1.0, 1.01, -1.55], 22)], { near: 0.01, whipIn: 0.07 }),
  S("S23", 56.6, 58.8, "agora", "Reveal · abacus", "One of the most important was the abacus.", [K(0, [-1.0, 1.15, -1.4], [-0.95, 1.01, -1.55], 28), K(0.5, [-0.45, 1.3, -1.1], [-0.2, 1.02, -1.95], 30), K(1, [-0.2, 1.22, -1.2], [-0.2, 1.02, -1.95], 30)], { near: 0.02, ease: "io" }),
  S("S24", 58.8, 61.5, "agora", "Macro · tracking beads", "Rows of beads sliding along rods.", [K(0, [0.26, 1.07, -1.68], [-0.2, 1.03, -1.95], 22), K(1, [-0.56, 1.08, -1.7], [-0.15, 1.03, -1.95], 22)], { near: 0.01, ease: "lin", bloom: 0.25 }),
  S("S25", 61.5, 64.75, "agora", "Orbit · fingers", "Enormous calculations without writing every number.", [K(0, [-0.66, 1.1, -1.4], [-0.2, 1.03, -1.95], 26), K(0.6, [-0.1, 1.2, -1.2], [-0.2, 1.03, -1.95], 28), K(1, [0.3, 1.14, -1.3], [-0.2, 1.03, -1.95], 26)], { near: 0.01 }),
  S("S26", 64.75, 66.8, "agora", "Top-down", "Move a few beads — you've added.", [K(0, [-0.2, 1.5, -1.8], [-0.2, 1.0, -1.95], 26), K(1, [-0.2, 1.36, -1.84], [-0.2, 1.0, -1.95], 22)], { near: 0.01, whipIn: 0.07 }),
  S("S27", 66.8, 69.2, "agora", "Over-shoulder", "Move them again — you've subtracted.", [K(0, [-0.02, 1.5, -2.62], [-0.2, 1.0, -1.9], 30), K(1, [-0.3, 1.32, -2.45], [-0.2, 1.0, -1.92], 26)], { near: 0.01, whipIn: 0.07 }),
  S("S28", 69.2, 71.5, "agora", "Crane · pull-back", "Simple but powerful — the whole market is running on it.", [K(0, [0.7, 1.95, -0.9], [0.0, 1.2, -2.0], 32), K(1, [7.5, 8.0, 11], [0, 1.4, -2.0], 38)], { near: 0.03, ease: "io" }),

  /* ===== WORLD — the globe ===== */
  S("S29", 71.5, 75.9, "study", "Dolly · globe", "Who invented the abacus? One person, one place? A question mark.", [K(0, [-1.4, 1.8, 2.5], [0.3, 1.45, -0.9], 36), K(1, [0.55, 1.58, 1.05], [0.3, 1.42, -0.9], 34)], { near: 0.03, ease: "io", exposure: 1.2 }),
  S("S30", 75.9, 80.3, "study", "Orbit · globe", "Counting boards appear across many ancient civilisations.", [K(0, [1.3, 1.63, 0.94], [0.3, 1.4, -0.9], 34), K(0.5, [2.35, 1.63, -0.45], [0.3, 1.4, -0.9], 34), K(1, [2.0, 1.63, -2.14], [0.3, 1.4, -0.9], 34)], { near: 0.03, exposure: 1.2, ease: "lin" }),

  /* ===== back in the workshop ===== */
  S("S31", 80.3, 82.6, "workshop", "Medium", "Not satisfied with counting objects: the abacus is pushed aside.", [K(0, [-1.0, 1.4, 0.3], [-0.4, 1.0, -0.85], 36), K(1, [-0.55, 1.28, -0.05], [-0.4, 0.98, -0.8], 30)], { near: 0.03, whipIn: 0.1 }),
  S("S32", 82.6, 85.4, "workshop", "Push-in · gears", "They wanted machines that could calculate — a crank turns meshing gears.", [K(0, [0.55, 1.38, 0.05], [-0.05, 1.0, -0.72], 32), K(1, [0.18, 1.14, -0.42], [-0.02, 0.99, -0.72], 24)], { near: 0.01, ease: "io", exposure: 1.1 }),

  /* ===== the Aegean ===== */
  S("S33", 85.4, 87.3, "sea", "Low skim", "…where things get really interesting. Skimming the Aegean toward Antikythera.", [K(0, [30, 5.0, 54], [-6, 11, -140], 44), K(0.55, [18, 4.2, 28], [-3, 8, -100], 42), K(1, [7, 3.6, -2], [1.2, 4.5, -44], 40)], { near: 0.1, ease: "io", exposure: 1.05 }),
  S("S34", 87.3, 90.0, "sea", "Plunge · descent", "Beneath the waves, a sponge-diver's world; a glint of bronze.", [K(0, [4, 5.5, -15], [0.8, -1, -34], 42), K(0.3, [2.0, 0.9, -25], [1.0, -10, -34], 50), K(0.52, [2.6, -9, -29.5], [1.4, -26, -32.5], 52), K(0.8, [3.5, -26.8, -28.7], [1.5, -29.4, -32], 46), K(1, [3.0, -29.1, -29.8], [2.35, -29.55, -30.9], 38)], { near: 0.03, fadeOut: 1.0, ease: "io", exposure: 1.2, bloom: 0.5 }),
];

function S02(id: string, t0: number, t1: number): Shot {
  return S(id, t0, t1, "modern", "Macro · screen", "Billions of calculations per second — digit-rain across the phone's glass.", [K(0, [-0.09, 0.95, 0.4], [0, 0.84, -0.15], 24), K(1, [0.05, 0.88, 0.24], [0.0, 0.83, -0.15], 21)], { near: 0.01, exposure: 1.2, bloom: 0.4 });
}

export function shotAt(t: number): Shot {
  for (let i = SHOTS.length - 1; i >= 0; i--) if (t >= SHOTS[i].t0) return SHOTS[i];
  return SHOTS[0];
}
