/**
 * Shots for chapters 0–3 (cold open → the mechanical age).
 * Every t0/t1 comes from a narration word (see voices.at) or from a deliberate,
 * documented offset. `vo` records the line the shot answers so the audit can
 * check picture against speech.
 */
import { Shot, K, S } from "../types";
import { at, hs } from "../voices";
import { corridorZ } from "../worldsTech";

const DOF_CLOSE = { focus: 1.6, range: 1.1, max: 0.016 };
const DOF_MED = { focus: 3.4, range: 2.6, max: 0.013 };
const DOF_WIDE = { focus: 14, range: 12, max: 0.008 };

/** grade identities, shared by the chapters that use them */
export const G: Record<string, Partial<import("../util").GradeSpec>> = {
  night: { shadow: [0.88, 0.96, 1.14], high: [1.04, 1.0, 0.98], contrast: 1.06, sat: 0.96, lift: 0.012, halation: 0.42, grain: 0.02, vig: 0.42 },
  bronze: { shadow: [0.94, 0.98, 1.06], high: [1.1, 1.0, 0.86], contrast: 1.05, sat: 1.02, lift: 0.008, halation: 0.34, grain: 0.02, vig: 0.36 },
  dawn: { shadow: [0.92, 0.97, 1.1], high: [1.12, 1.0, 0.84], contrast: 1.04, sat: 1.04, lift: 0.01, halation: 0.36, grain: 0.018, vig: 0.34 },
  sea: { shadow: [0.82, 1.0, 1.12], high: [0.98, 1.02, 1.06], contrast: 1.02, sat: 0.9, lift: 0.014, halation: 0.28, grain: 0.024, vig: 0.46 },
  brass: { shadow: [0.96, 0.99, 1.05], high: [1.09, 1.0, 0.9], contrast: 1.06, sat: 1.0, lift: 0.008, halation: 0.3, grain: 0.02, vig: 0.38 },
};

export const SHOTS_A: Shot[] = [
  /* ============ CH 0 — cold open: the machine in your hand ============ */
  S("A001", 0, 4.0, "modern", "Cold open · establishing", "A dark room. The only light is a phone lying face-up on a desk.", [
    K(0, [4.0, 2.3, 5.0], [0, 0.9, -0.3], 32),
    K(1, [2.2, 1.5, 2.8], [0, 0.88, -0.2], 30),
  ], { dof: { focus: 4.2, range: 2.6, max: 0.013 }, exposure: 0.95, grade: G.night, fadeIn: 1.6, bloom: 0.44, bloomThr: 0.78 }),

  S("A002", 4.0, 7.0, "modern", "Title · push-in", "Title over the desk: the film's whole promise in one frame.", [
    K(0, [2.2, 1.5, 2.8], [0, 0.88, -0.2], 30),
    K(1, [1.1, 1.1, 1.4], [0, 0.86, -0.18], 28),
  ], { dof: { focus: 1.9, range: 1.2, max: 0.015 }, exposure: 1.0, grade: G.night, bloom: 0.4, title: "FROM BEADS TO AI\nThe Incredible History of Computers" }),

  S("A003", 7.0, at("Imagine"), "modern", "Macro · the glass", "The phone's own surface: dust, fingerprints, a lit rectangle.", [
    K(0, [0.3, 0.92, 0.44], [0, 0.85, -0.16], 24),
    K(1, [0.1, 0.88, 0.3], [0, 0.85, -0.16], 22),
  ], { dof: { focus: 0.44, range: 0.22, max: 0.02 }, exposure: 1.05, grade: G.night, bloom: 0.42 }),

  S("A004", at("Imagine"), at("calculate"), "modern", "Close · low angle", "Imagine holding a computer in your hand.", [
    K(0, [-0.24, 0.78, 0.32], [0, 0.85, -0.16], 27),
    K(1, [0.24, 0.8, 0.28], [0, 0.85, -0.16], 26),
  ], { dof: { focus: 0.62, range: 0.34, max: 0.017 }, exposure: 1.1, grade: G.night, bloom: 0.4 }),

  S("A005", at("calculate"), at("store"), "silicon", "Macro · push-in", "Billions of calculations: a die's surface, its clock ring burning.", [
    K(0, [0.1, 0.08, 0.14], [0, 0, 0], 30),
    K(1, [0.04, 0.052, 0.066], [0, 0, 0], 25),
  ], { near: 0.004, dof: { focus: 0.12, range: 0.06, max: 0.018 }, exposure: 1.05, grade: G.night, bloom: 0.5, bloomThr: 0.9, flashOut: 0.14 }),

  S("A006", at("store"), at("connect"), "modern", "Insert · macro", "Store entire libraries: the shelf behind the glass.", [
    K(0, [-0.3, 0.855, 0.17], [0, 0.84, -0.16], 24),
    K(1, [-0.1, 0.865, 0.2], [0, 0.84, -0.16], 22),
  ], { near: 0.01, dof: { focus: 0.36, range: 0.18, max: 0.02 }, exposure: 1.1, grade: G.night, bloom: 0.4, whipIn: 0.1 }),

  S("A007", at("connect"), at("even"), "network", "Reveal · globe", "Connect you to almost anyone on Earth.", [
    K(0, [-2.4, 4.8, -8.0], [0, 3.2, -12], 38),
    K(1, [-0.5, 3.9, -9.4], [0, 3.2, -12], 34),
  ], { dof: DOF_WIDE, grade: { shadow: [0.86, 0.96, 1.16], high: [1.0, 1.02, 1.08], contrast: 1.05, sat: 1.05, lift: 0.012, halation: 0.4, grain: 0.02, vig: 0.4 }, exposure: 1.1, bloom: 0.55, bloomThr: 0.75, whipIn: 0.08 }),

  S("A008", at("even"), at("But"), "ai", "Tracking · data hall", "And even generate images, music, conversations.", [
    K(0, [0, 1.55, 4.4], [0, 1.5, -3], 40),
    K(1, [0.45, 1.5, 1.2], [0, 1.55, -4], 36),
  ], { dof: DOF_MED, grade: { shadow: [0.84, 1.0, 1.14], high: [0.98, 1.04, 1.02], contrast: 1.06, sat: 1.06, lift: 0.01, halation: 0.42, grain: 0.02, vig: 0.4 }, exposure: 1.05, bloom: 0.5, whipIn: 0.08 }),

  S("A009", at("But"), hs("More"), "modern", "Whip · pull back", "But here's something strange — the phone again, small, alone.", [
    K(0, [-0.38, 1.04, 0.52], [0, 0.87, -0.16], 32),
    K(1, [2.2, 1.8, 3.0], [0, 0.92, -0.22], 40),
  ], { dof: DOF_MED, grade: G.night, exposure: 1.08, bloom: 0.38, whipOut: 0.12 }),

  /* ============ CH 1 — the strange machine (sea → workshop) ============ */
  S("A010", hs("More"), at("No electricity"), "sea", "Establishing · open water", "Somewhere in the Aegean: a headland, a sponge boat, open water.", [
    K(0, [-7.5, 4.4, -22], [0.6, 1.6, -38], 40),
    K(1, [0.2, 2.0, -32.2], [0.6, 1.5, -38], 40),
  ], { dof: { focus: 14, range: 12, max: 0.008 }, grade: G.sea, exposure: 1.02, bloom: 0.34, ease: "io" }),

  S("A011", at("No electricity"), at("No screen"), "sea", "Plunge · the seabed", "It had no electricity: down through the water toward the wreck.", [
    K(0, [3.0, 1.0, -16], [1.0, -10, -30], 48),
    K(0.4, [2.8, -10, -26], [1.4, -26, -32], 50),
    K(1, [3.4, -24.0, -28.0], [1.7, -28.6, -31.2], 46),
  ], { dof: { focus: 6, range: 9, max: 0.01 }, grade: G.sea, exposure: 1.2, bloom: 0.5, ease: "io" }),

  S("A012", at("No screen"), at("No software"), "sea", "Macro · the lump", "No screen: a corroded lump of bronze on the seabed.", [
    K(0, [1.95, -29.0, -30.1], [1.62, -29.4, -31.2], 30),
    K(1, [1.8, -29.14, -30.5], [1.63, -29.45, -31.18], 27),
  ], { dof: { focus: 0.62, range: 0.28, max: 0.019 }, grade: G.sea, exposure: 1.24, bloom: 0.46, whipIn: 0.08 }),

  S("A013", at("No software"), at("Just"), "workshop", "Match-cut · a gear", "No software: but inside, dozens of interlocking gears.", [
    K(0, [0.21, 1.17, -0.56], [0.2, 1.15, -0.85], 26),
    K(1, [0.14, 1.16, -0.62], [0.2, 1.15, -0.85], 24),
  ], { dof: { focus: 0.3, range: 0.2, max: 0.02 }, grade: G.bronze, exposure: 1.0, bloom: 0.28, flashIn: 0.14 }),

  S("A014", at("Just"), at("So how"), "workshop", "Tracking macro", "Just bronze and gears: a pass along the train, then out.", [
    K(0, [-0.06, 1.1, -0.6], [0.12, 1.12, -0.86], 22),
    K(1, [0.5, 1.16, -0.6], [0.28, 1.13, -0.86], 21),
  ], { dof: { focus: 0.28, range: 0.18, max: 0.02 }, grade: G.bronze, exposure: 1.0, ease: "lin", bloom: 0.3 }),

  S("A015", at("So how"), hs("Well, the story"), "corridor", "Fly-through", "How did humanity get from counting beads to machines that generate worlds?", [
    K(0, [0, 1.5, 4], [0, 1.5, -2], 58),
  ], {
    camFn: (t) => {
      const z = corridorZ(t),
        zl = corridorZ(t + 0.6);
      return [Math.sin(t * 0.7) * 0.5, 1.5 + Math.sin(t * 1.1) * 0.1, z, Math.sin(t * 0.5) * 0.2, 1.48, zl - 6, 58 + 6 * Math.sin(t * 0.5)];
    },
    near: 0.05, dof: { focus: 6, range: 9, max: 0.008 }, grade: G.dawn, exposure: 1.06, bloom: 0.5, vig: 0.45,
  }),

  S("A016", hs("Well, the story"), at("obsession"), "study", "Establishing · study", "The story of computers isn't really about computers.", [
    K(0, [2.8, 2.3, 3.6], [0, 1.1, 0], 40),
    K(1, [1.3, 1.65, 2.0], [0, 1.15, -0.1], 36),
  ], { dof: DOF_MED, grade: G.bronze, exposure: 1.06, bloom: 0.3 }),

  S("A017", at("obsession"), at("And it started"), "study", "Orbit · the globe", "One human obsession: calculate, store, process.", [
    K(0, [1.8, 1.55, 1.9], [0, 1.3, 0], 40),
    K(0.5, [0.5, 1.5, 2.4], [0, 1.32, 0], 38),
    K(1, [-0.9, 1.42, 1.7], [0, 1.3, 0], 40),
  ], { dof: DOF_MED, grade: G.bronze, exposure: 1.06, ease: "io", title: "Calculate · Store · Process" }),

  S("A018", at("And it started"), hs("Thousands"), "agora", "Crane · dawn", "And it started long before electricity: a harbour town at first light.", [
    K(0, [-10, 13, 64], [0, 4, 22], 36),
    K(0.6, [-4.5, 9.0, 40], [0, 3.0, 10], 38),
    K(1, [-2.4, 7.4, 30], [0, 2.6, 4], 40),
  ], { dof: DOF_WIDE, grade: G.dawn, exposure: 1.06, bloom: 0.32, ease: "io" }),

  /* ============ CH 2 — the first computers ============ */
  S("A019", hs("Thousands"), at("merchant"), "agora", "Descent · rooftops", "Thousands of years ago: over the roofs, down into the market.", [
    K(0, [-2.4, 7.4, 30], [0, 2.6, 4], 40),
    K(0.55, [1.2, 4.2, 12], [0, 1.8, -1], 38),
    K(1, [2.2, 2.2, 4.2], [-0.2, 1.4, -2.2], 36),
  ], { dof: DOF_MED, grade: G.dawn, exposure: 1.06, ease: "io", shake: 0.18 }),

  S("A020", at("merchant"), at("You've got"), "agora", "Medium · over shoulder", "A merchant at his counting table, baskets and jars around him.", [
    K(0, [1.5, 1.75, 3.0], [-0.3, 1.25, -1.4], 34),
    K(1, [0.8, 1.6, 1.5], [-0.2, 1.2, -2.0], 30),
  ], { dof: DOF_CLOSE, grade: G.dawn, exposure: 1.05, ease: "io" }),

  S("A021", at("You've got"), at("oil"), "agora", "Insert · grain", "You've got baskets of grain.", [
    K(0, [-1.2, 0.86, -0.15], [-2.5, 0.2, -1.25], 36),
    K(1, [-1.75, 0.78, -0.35], [-2.6, 0.2, -1.35], 32),
  ], { dof: { focus: 1.1, range: 0.7, max: 0.017 }, grade: G.dawn, exposure: 1.04, whipIn: 0.1 }),

  S("A022", at("oil"), at("livestock"), "agora", "Insert · oil", "Jars of oil.", [
    K(0, [1.15, 1.0, 0.35], [2.5, 0.55, -1.25], 36),
    K(1, [1.5, 0.92, 0.25], [2.75, 0.55, -1.05], 33),
  ], { dof: { focus: 1.3, range: 0.8, max: 0.016 }, grade: G.dawn, exposure: 1.04, whipIn: 0.1 }),

  S("A023", at("livestock"), at("customers"), "agora", "Insert · livestock", "Livestock, restless in the sun.", [
    K(0, [2.0, 1.0, 3.5], [4.0, 0.6, 0.9], 38),
    K(1, [2.7, 0.9, 3.0], [4.2, 0.58, 0.9], 34),
  ], { dof: { focus: 2.0, range: 1.4, max: 0.015 }, grade: G.dawn, exposure: 1.04, whipIn: 0.1 }),

  S("A024", at("customers"), at("You need"), "agora", "Medium · crowd", "Customers pressing in, each with a claim.", [
    K(0, [-0.4, 1.55, 2.0], [-0.4, 1.4, -0.4], 36),
    K(1, [0.6, 1.5, 1.8], [0.3, 1.4, -0.6], 32),
  ], { dof: { focus: 2.6, range: 1.8, max: 0.014 }, grade: G.dawn, exposure: 1.04, whipIn: 0.08 }),

  S("A025", at("You need"), at("brain"), "agora", "Overhead · table", "You need to keep track of all of it.", [
    K(0, [0.7, 2.05, -0.9], [-0.15, 1.02, -2.0], 34),
    K(1, [0.25, 1.95, -1.25], [-0.2, 1.02, -2.05], 32),
  ], { dof: DOF_CLOSE, grade: G.dawn, exposure: 1.05 }),

  S("A026", at("brain"), at("So humans"), "agora", "Close · push-in", "And your brain? It has limits.", [
    K(0, [0.1, 1.52, -1.8], [-0.1, 1.56, -2.78], 24),
    K(1, [0.0, 1.54, -2.05], [-0.1, 1.58, -2.78], 17),
  ], { dof: { focus: 1.0, range: 0.5, max: 0.017 }, grade: G.dawn, exposure: 1.04, ease: "io" }),

  S("A027", at("So humans"), at("One of the most"), "agora", "Macro · pebbles", "So humans began using simple tools to count.", [
    K(0, [1.3, 1.15, -1.3], [1.55, 1.0, -1.75], 26),
    K(1, [1.46, 1.1, -1.4], [1.6, 1.0, -1.8], 22),
  ], { dof: { focus: 0.42, range: 0.24, max: 0.019 }, grade: G.dawn, exposure: 1.05, whipIn: 0.08 }),

  S("A028", at("One of the most"), at("With rows"), "agora", "Reveal · abacus", "One of the most important was the abacus.", [
    K(0, [-1.0, 1.16, -1.4], [-0.95, 1.01, -1.55], 28),
    K(0.5, [-0.44, 1.3, -1.1], [-0.2, 1.02, -1.95], 30),
    K(1, [-0.18, 1.22, -1.2], [-0.2, 1.02, -1.95], 30),
  ], { dof: DOF_CLOSE, grade: G.dawn, exposure: 1.05, ease: "io" }),

  S("A029", at("With rows"), at("calculations could"), "agora", "Macro · tracking beads", "Rows of beads sliding along rods.", [
    K(0, [0.26, 1.07, -1.66], [-0.2, 1.03, -1.95], 22),
    K(1, [-0.55, 1.08, -1.68], [-0.15, 1.03, -1.95], 22),
  ], { dof: { focus: 0.3, range: 0.17, max: 0.02 }, grade: G.dawn, exposure: 1.04, ease: "lin", bloom: 0.26 }),

  S("A030", at("calculations could"), at("Move a few"), "agora", "Orbit · fingers", "Enormous calculations without writing every number.", [
    K(0, [-0.66, 1.1, -1.4], [-0.2, 1.03, -1.95], 26),
    K(0.6, [-0.1, 1.2, -1.18], [-0.2, 1.03, -1.95], 29),
    K(1, [0.3, 1.14, -1.3], [-0.2, 1.03, -1.95], 26),
  ], { dof: DOF_CLOSE, grade: G.dawn, exposure: 1.05, ease: "io" }),

  S("A031", at("Move a few"), at("Move them again"), "agora", "Macro · add", "Move a few beads, and you've added.", [
    K(0, [0.02, 1.09, -1.55], [-0.2, 1.03, -1.95], 20),
    K(1, [-0.3, 1.08, -1.6], [-0.2, 1.03, -1.95], 20),
  ], { dof: { focus: 0.26, range: 0.14, max: 0.021 }, grade: G.dawn, exposure: 1.05, ease: "lin" }),

  S("A032", at("Move them again"), at("It's simple"), "agora", "Macro · subtract", "Move them again, and you've subtracted.", [
    K(0, [-0.4, 1.08, -1.6], [-0.2, 1.03, -1.95], 20),
    K(1, [-0.02, 1.09, -1.56], [-0.2, 1.03, -1.95], 21),
  ], { dof: { focus: 0.26, range: 0.14, max: 0.021 }, grade: G.dawn, exposure: 1.05, ease: "lin" }),

  S("A033", at("It's simple"), at("And here's"), "agora", "Wide · reveal", "Simple, but surprisingly powerful: the stall, the crowd, the sun.", [
    K(0, [-0.6, 1.5, -0.6], [-0.2, 1.15, -2.0], 30),
    K(1, [-3.2, 2.1, 2.4], [0, 1.4, -2.2], 40),
  ], { dof: DOF_MED, grade: G.dawn, exposure: 1.06, ease: "io" }),

  S("A034", at("And here's"), at("Counting boards"), "study", "Orbit · globe", "The abacus wasn't invented by one known person in one known place.", [
    K(0, [1.9, 1.5, 2.0], [0, 1.3, 0], 40),
    K(1, [0.6, 1.4, 2.3], [0, 1.32, 0], 38),
  ], { dof: DOF_MED, grade: G.bronze, exposure: 1.06, ease: "io", title: "Not one inventor.\nNot one place." }),

  S("A035", at("Counting boards"), at("But humans"), "study", "Macro · pins", "Counting boards across different ancient civilizations.", [
    K(0, [0.55, 1.42, 1.5], [0.15, 1.35, 0.3], 26),
    K(1, [0.2, 1.5, 1.1], [0.1, 1.32, 0.1], 24),
  ], { dof: { focus: 0.7, range: 0.4, max: 0.018 }, grade: G.bronze, exposure: 1.08, whipIn: 0.09 }),

  S("A036", at("But humans"), at("They wanted machines"), "industrial", "Close · the ledger", "But humans weren't satisfied with counting objects alone.", [
    K(0, [-4.2, 1.6, 3.9], [-3.2, 1.15, -2.6], 34),
    K(1, [-3.9, 1.55, 3.6], [-3.2, 1.14, -2.6], 32),
  ], { dof: DOF_MED, grade: G.brass, exposure: 1.0, bloom: 0.24 }),

  S("A037", at("They wanted machines"), at("And that's where"), "workshop", "Reveal · a machine that thinks", "They wanted machines that could calculate for them.", [
    K(0, [1.35, 1.42, 1.15], [0.2, 1.13, -0.85], 40),
    K(1, [0.9, 1.3, 0.5], [0.2, 1.14, -0.85], 38),
  ], { dof: { focus: 1.5, range: 1.1, max: 0.015 }, grade: G.bronze, exposure: 1.02, bloom: 0.28, ease: "io" }),

  S("A038", at("And that's where"), at("Deep beneath"), "sea", "Whip · to open water", "And that's where things get really interesting.", [
    K(0, [-6.5, 4.0, -24], [0.6, 1.6, -38], 42),
    K(1, [-3.2, 2.8, -29], [0.6, 1.2, -38], 40),
  ], { grade: G.sea, exposure: 1.0, bloom: 0.3, whipIn: 0.45, ease: "out" }),

  S("A039", at("Deep beneath"), at("A corroded lump"), "sea", "Plunge · the seabed", "Deep beneath the water near Antikythera, divers found something extraordinary.", [
    K(0, [3.0, 1.0, -16], [1.0, -10, -30], 48),
    K(0.45, [2.8, -10, -26], [1.4, -26, -32], 50),
    K(1, [3.2, -27.0, -28.4], [1.6, -29.2, -31.4], 44),
  ], { dof: { focus: 6, range: 9, max: 0.01 }, grade: G.sea, exposure: 1.2, bloom: 0.5, ease: "io" }),

  S("A040", at("A corroded lump"), at("At first glance"), "sea", "Macro · the lump", "A corroded lump of bronze.", [
    K(0, [1.95, -29.0, -30.1], [1.62, -29.4, -31.2], 30),
    K(1, [1.8, -29.14, -30.5], [1.63, -29.45, -31.18], 27),
  ], { dof: { focus: 0.62, range: 0.28, max: 0.019 }, grade: G.sea, exposure: 1.24, bloom: 0.46, whipIn: 0.08 }),

  S("A041", at("At first glance"), at("But inside"), "sea", "Wide · the divers", "At first glance, it looked like nothing special.", [
    K(0, [0.4, -29.2, -32.6], [1.9, -29.5, -31.0], 36),
    K(1, [0.1, -29.0, -33.3], [1.8, -29.45, -31.0], 34),
  ], { dof: { focus: 1.6, range: 1.2, max: 0.014 }, grade: G.sea, exposure: 1.18, bloom: 0.42 }),

  S("A042", at("But inside"), at("This was the Antikythera"), "workshop", "Match-cut · a gear", "But inside were dozens of interlocking gears.", [
    K(0, [0.21, 1.17, -0.56], [0.2, 1.15, -0.85], 26),
    K(1, [0.14, 1.16, -0.62], [0.2, 1.15, -0.85], 24),
  ], { dof: { focus: 0.3, range: 0.2, max: 0.02 }, grade: G.bronze, exposure: 1.0, bloom: 0.28, flashIn: 0.14 }),

  S("A043", at("This was the Antikythera"), at("Turn its mechanism"), "workshop", "Reveal · the mechanism", "This was the Antikythera mechanism, an ancient Greek astronomical calculator.", [
    K(0, [0.55, 1.32, -0.28], [0.2, 1.14, -0.85], 34),
    K(1, [0.42, 1.24, -0.44], [0.2, 1.14, -0.85], 32),
  ], { dof: { focus: 0.62, range: 0.4, max: 0.017 }, grade: G.bronze, exposure: 1.02, bloom: 0.3, title: "the Antikythera mechanism" }),

  S("A044", at("Turn its mechanism"), at("Think about that"), "workshop", "Tracking · the gear train", "Turn it, and its gears represent the cycles of the heavens.", [
    K(0, [-0.06, 1.1, -0.6], [0.12, 1.12, -0.86], 22),
    K(1, [0.5, 1.16, -0.6], [0.28, 1.13, -0.86], 21),
  ], { dof: { focus: 0.28, range: 0.18, max: 0.02 }, grade: G.bronze, exposure: 1.02, ease: "lin", bloom: 0.32 }),

  S("A045", at("Think about that"), at("While much"), "workshop", "Insert · a dial", "The Sun and the Moon, in bronze.", [
    K(0, [0.16, 1.24, -0.66], [0.2, 1.18, -0.88], 20),
    K(1, [0.2, 1.22, -0.7], [0.21, 1.18, -0.88], 18),
  ], { dof: { focus: 0.22, range: 0.14, max: 0.022 }, grade: G.bronze, exposure: 1.04, bloom: 0.34 }),

  S("A046", at("While much"), at("someone was building"), "workshop", "Pull back · the bench", "While much of the world still relied on simple counting tools…", [
    K(0, [0.5, 1.3, -0.5], [0.2, 1.14, -0.85], 30),
    K(1, [1.0, 1.45, 0.1], [0.15, 1.12, -0.9], 40),
  ], { dof: { focus: 0.9, range: 0.7, max: 0.016 }, grade: G.bronze, exposure: 1.02, ease: "out" }),

  S("A047", at("someone was building"), at("It wasn't a modern"), "workshop", "Wide · miniature universe", "…someone was building a miniature mechanical universe.", [
    K(0, [1.5, 1.5, 0.9], [0.15, 1.1, -0.9], 44),
    K(1, [1.2, 1.62, 1.5], [0.1, 1.12, -0.95], 46),
  ], { dof: DOF_MED, grade: G.bronze, exposure: 1.04, ease: "io", bloom: 0.3 }),

  S("A048", at("It wasn't a modern"), at("But it showed"), "workshop", "Macro · no wires", "It wasn't a modern computer, and it didn't run software.", [
    K(0, [0.44, 1.2, -0.62], [0.2, 1.13, -0.86], 26),
    K(1, [0.36, 1.24, -0.56], [0.2, 1.14, -0.86], 24),
  ], { dof: { focus: 0.4, range: 0.26, max: 0.019 }, grade: G.bronze, exposure: 1.02, bloom: 0.26 }),

  S("A049", at("But it showed"), at("The idea had been"), "workshop", "Crane · the idea", "But it showed that humans could build machines that represent information.", [
    K(0, [0.9, 1.28, -0.35], [0.2, 1.13, -0.85], 34),
    K(1, [0.3, 1.62, 0.5], [0.15, 1.05, -0.9], 44),
  ], { dof: DOF_MED, grade: G.bronze, exposure: 1.05, ease: "io", bloom: 0.3 }),

  S("A050", at("The idea had been"), hs("For centuries"), "workshop", "Hold · the silent bench", "The idea had been planted.", [
    K(0, [0.1, 1.5, 0.4], [0.15, 1.08, -0.9], 42),
    K(1, [0.05, 1.56, 0.7], [0.15, 1.08, -0.9], 44),
  ], { dof: DOF_MED, grade: G.bronze, exposure: 1.02, ease: "io", fadeOut: 0.5 }),

  /* ============ CH 3 — when calculations became mechanical ============ */
  S("A051", hs("For centuries"), at("inventors"), "mech", "Establishing · workshop", "For centuries calculations stayed a human job — a 17th-century workshop.", [
    K(0, [2.9, 1.85, 2.6], [-0.2, 1.15, -1.6], 40),
    K(1, [1.5, 1.6, 1.2], [-0.1, 1.12, -1.7], 38),
  ], { dof: DOF_MED, grade: G.brass, exposure: 1.05, bloom: 0.26, ease: "io" }),

  S("A052", at("inventors"), at("In 1614"), "mech", "Medium · bench", "An inventor at his bench, brass instruments catching the window light.", [
    K(0, [0.9, 1.45, 0.3], [-0.2, 1.05, -1.6], 34),
    K(1, [0.4, 1.3, -0.2], [-0.4, 1.03, -1.7], 32),
  ], { dof: DOF_CLOSE, grade: G.brass, exposure: 1.06, ease: "io" }),

  S("A053", at("In 1614"), at("A few years later"), "mech", "Macro · logarithms", "1614: John Napier introduces logarithms.", [
    K(0, [-0.55, 1.19, -0.95], [-0.82, 1.06, -1.35], 25),
    K(1, [-0.45, 1.16, -1.02], [-0.8, 1.06, -1.35], 23),
  ], { dof: { focus: 0.5, range: 0.26, max: 0.019 }, grade: G.brass, exposure: 1.05, whipIn: 0.08, title: "1614 · logarithms" }),

  S("A054", at("A few years later"), at("Imagine carrying"), "mech", "Insert · bones", "A few years later: Napier's Bones, numbered rods.", [
    K(0, [-1.05, 1.24, -0.9], [-1.05, 1.09, -1.35], 26),
    K(1, [-0.9, 1.2, -1.0], [-1.02, 1.08, -1.35], 24),
  ], { dof: { focus: 0.46, range: 0.24, max: 0.02 }, grade: G.brass, exposure: 1.05 }),

  S("A055", at("Imagine carrying"), at("Except this"), "mech", "Top-down · bones", "Imagine carrying a tiny mathematical assistant in your pocket.", [
    K(0, [-1.0, 1.52, -1.05], [-1.05, 1.05, -1.35], 30),
    K(1, [-1.02, 1.36, -1.0], [-1.05, 1.05, -1.35], 27),
  ], { dof: DOF_CLOSE, grade: G.brass, exposure: 1.06, ease: "io" }),

  S("A056", at("Except this"), at("Then came the slide rule"), "mech", "Insert · rods", "Made of rods, doesn't talk, doesn't ask for a salary.", [
    K(0, [-0.95, 1.13, -0.95], [-1.02, 1.07, -1.3], 22),
    K(1, [-1.08, 1.12, -1.12], [-1.04, 1.06, -1.32], 21),
  ], { dof: { focus: 0.34, range: 0.16, max: 0.021 }, grade: G.brass, exposure: 1.05, ease: "lin" }),

  S("A057", at("Then came the slide rule"), at("But some inventors"), "mech", "Macro · slide rule", "The slide rule: logarithmic scales, faster multiplication.", [
    K(0, [-0.55, 1.15, -0.98], [-0.25, 1.03, -1.25], 24),
    K(1, [-0.05, 1.13, -0.92], [-0.15, 1.03, -1.25], 23),
  ], { dof: { focus: 0.34, range: 0.17, max: 0.02 }, grade: G.brass, exposure: 1.06, title: "1620s · the slide rule" }),

  S("A058", at("But some inventors"), at("In 1623"), "mech", "Low angle · bench", "Some wanted something even more ambitious.", [
    K(0, [1.35, 0.98, 0.4], [-0.1, 1.15, -1.7], 36),
    K(1, [0.9, 1.02, -0.3], [-0.1, 1.12, -1.8], 34),
  ], { dof: DOF_CLOSE, grade: G.brass, exposure: 1.05, ease: "io" }),

  S("A059", at("In 1623"), at("Then, in 1642"), "mech", "Orbit · Pascaline", "1623: Wilhelm Schickard's calculating machine.", [
    K(0, [1.55, 1.35, -0.5], [0.95, 1.09, -1.6], 30),
    K(1, [1.15, 1.28, -0.85], [0.95, 1.08, -1.6], 28),
  ], { dof: { focus: 0.9, range: 0.5, max: 0.017 }, grade: G.brass, exposure: 1.05, title: "1623 · Schickard" }),

  S("A060", at("Then, in 1642"), at("It used wheels"), "mech", "Insert · Pascaline", "1642: Blaise Pascal, a teenager, builds the Pascaline.", [
    K(0, [0.75, 1.2, -1.05], [0.95, 1.1, -1.58], 26),
    K(1, [0.95, 1.17, -1.2], [0.96, 1.09, -1.58], 24),
  ], { dof: { focus: 0.55, range: 0.3, max: 0.019 }, grade: G.brass, exposure: 1.06, title: "1642 · the Pascaline" }),

  S("A061", at("It used wheels"), at("Imagine trying"), "mech", "Macro · drums", "Wheels and gears to add and subtract: the drums turning.", [
    K(0, [0.92, 1.15, -1.36], [0.96, 1.11, -1.58], 20),
    K(1, [0.99, 1.13, -1.44], [0.96, 1.11, -1.58], 19),
  ], { dof: { focus: 0.24, range: 0.13, max: 0.022 }, grade: G.brass, exposure: 1.05, ease: "lin" }),

  S("A062", at("Imagine trying"), at("Now imagine"), "mech", "Top-down · paper", "Doing a long calculation by hand: columns of figures.", [
    K(0, [-0.35, 1.3, -1.35], [-0.42, 1.03, -1.62], 28),
    K(1, [-0.3, 1.22, -1.42], [-0.42, 1.03, -1.62], 25),
  ], { dof: { focus: 0.6, range: 0.32, max: 0.018 }, grade: G.brass, exposure: 1.06, whipIn: 0.08 }),

  S("A063", at("Now imagine"), at("That was the promise"), "mech", "Orbit · wheels", "Turning a few wheels and letting a machine do the arithmetic.", [
    K(0, [1.35, 1.24, -1.15], [0.96, 1.1, -1.58], 26),
    K(0.5, [0.75, 1.3, -1.5], [0.96, 1.09, -1.58], 27),
    K(1, [0.55, 1.15, -1.15], [0.97, 1.1, -1.58], 25),
  ], { dof: DOF_CLOSE, grade: G.brass, exposure: 1.05, ease: "io" }),

  S("A064", at("That was the promise"), at("Later, Gottfried"), "mech", "Low · the inventor", "That was the promise: a person and a machine that answers.", [
    K(0, [0.6, 1.05, 0.4], [0.2, 1.2, -0.9], 34),
    K(1, [1.1, 1.15, 0.1], [0.3, 1.18, -1.0], 32),
  ], { dof: DOF_CLOSE, grade: G.brass, exposure: 1.05, ease: "io" }),

  S("A065", at("Later, Gottfried"), at("He also explored"), "mech", "Insert · Leibniz", "Leibniz's stepped-drum calculator, more advanced still.", [
    K(0, [0.5, 1.28, -1.6], [0.15, 1.1, -2.15], 30),
    K(1, [0.35, 1.2, -1.75], [0.15, 1.09, -2.15], 27),
  ], { dof: { focus: 0.75, range: 0.42, max: 0.018 }, grade: G.brass, exposure: 1.05, title: "1673 · Leibniz" }),

  S("A066", at("He also explored"), at("That might sound"), "mech", "Macro · binary", "Binary arithmetic: two digits, zero and one.", [
    K(0, [0.28, 1.14, -1.95], [0.12, 1.09, -2.15], 22),
    K(1, [0.2, 1.12, -2.02], [0.12, 1.09, -2.15], 20),
  ], { dof: { focus: 0.28, range: 0.15, max: 0.021 }, grade: G.brass, exposure: 1.06, ease: "lin" }),

  S("A067", at("That might sound"), at("But these machines"), "modern", "Match-cut · the phone", "That might sound familiar — today's computers still use it.", [
    K(0, [-0.2, 0.8, 0.28], [0, 0.85, -0.16], 26),
    K(1, [0.0, 0.79, 0.24], [0, 0.85, -0.16], 24),
  ], { dof: { focus: 0.5, range: 0.3, max: 0.018 }, grade: G.night, exposure: 1.1, bloom: 0.42, flashIn: 0.14, whipIn: 0.08 }),

  S("A068", at("But these machines"), at("The next breakthrough"), "mech", "Medium · the limit", "They could calculate, but not be re-instructed: the limit.", [
    K(0, [0.9, 1.3, -0.7], [0.2, 1.1, -1.7], 32),
    K(1, [0.55, 1.22, -1.1], [0.2, 1.1, -1.75], 30),
  ], { dof: DOF_CLOSE, grade: G.brass, exposure: 1.05, ease: "io", whipIn: 0.08 }),

  S("A069", at("The next breakthrough"), hs("In 1801"), "industrial", "Whip · into the mill", "The next breakthrough would change that.", [
    K(0, [-3.0, 1.8, 3.2], [-2.2, 1.5, -2.2], 40),
    K(1, [-3.6, 1.9, 1.0], [-2.6, 1.55, -2.6], 40),
  ], { dof: DOF_MED, grade: G.brass, exposure: 1.0, bloom: 0.26, whipOut: 0.16 }),
];
