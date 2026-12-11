/**
 * Shots for chapters 8–11: the personal computer, the network, the age of
 * machine learning, and the coda that returns to the counting table.
 *
 * Every cut lands on a narration anchor (`at`), never on a round number; the
 * `vo` field records the line the shot answers so the frame audit can check
 * picture against speech. Times are FILM seconds (see voices.ts).
 */
import { Shot, K, S } from "../types";
import { at, RUNTIME } from "../voices";
import type { GradeSpec } from "../util";
import { G } from "./shotsA";

const DOF_TABLETOP = { focus: 0.9, range: 0.6, max: 0.017 };
const DOF_CLOSE = { focus: 1.5, range: 1.0, max: 0.015 };
const DOF_MED = { focus: 3.4, range: 2.4, max: 0.012 };
const DOF_ROOM = { focus: 6.5, range: 5.5, max: 0.01 };
const DOF_HALL = { focus: 13, range: 11, max: 0.008 };
const DOF_WIDE = { focus: 22, range: 18, max: 0.006 };

/** the cool grade of the connected world */
const G_COOL: Partial<GradeSpec> = { shadow: [0.84, 0.96, 1.16], high: [0.98, 1.02, 1.08], contrast: 1.05, sat: 1.04, lift: 0.012, halation: 0.4, grain: 0.02, vig: 0.4 };
/** the violet-teal grade of the data hall */
const G_MACHINE: Partial<GradeSpec> = { shadow: [0.84, 0.98, 1.16], high: [0.98, 1.04, 1.04], contrast: 1.07, sat: 1.06, lift: 0.01, halation: 0.44, grain: 0.022, vig: 0.42 };

export const SHOTS_C: Shot[] = [
  /* ============ CH 8 — the computer enters our homes ============ */
  S("C001", at("In 1975"), at("the Altair"), "home", "Reveal · the bench", "1975: a hobbyist's bench, its only light a work lamp.", [
    K(0, [3.1, 2.15, 2.4], [-0.3, 1.05, -2.2], 44),
    K(1, [1.9, 1.65, 1.1], [-0.25, 1.0, -2.15], 40),
  ], { dof: DOF_ROOM, grade: G.bronze, exposure: 1.03, bloom: 0.3, ease: "io", title: "1975 · the Altair 8800" }),

  S("C002", at("the Altair"), at("sold as"), "home", "Macro · the panel", "The Altair 8800: a row of switches and a row of red lamps.", [
    K(0, [-0.04, 1.21, -1.42], [-0.2, 1.03, -1.96], 26),
    K(1, [-0.24, 1.19, -1.52], [-0.2, 1.03, -1.96], 24),
  ], { dof: { focus: 0.6, range: 0.38, max: 0.018 }, grade: G.bronze, exposure: 1.05, bloom: 0.36, ease: "lin" }),

  S("C003", at("sold as"), at("Soon,"), "home", "Insert · the kit", "Sold as a kit, for hobbyists and electronics enthusiasts.", [
    K(0, [1.3, 1.06, -1.4], [0.85, 0.92, -1.98], 28),
    K(1, [1.1, 1.0, -1.62], [0.9, 0.91, -1.98], 26),
  ], { dof: DOF_TABLETOP, grade: G.bronze, exposure: 1.04, bloom: 0.28 }),

  S("C004", at("Soon,"), at("governments", 1), "home", "Pull back · the room", "Soon, more people began imagining computers not just as machines", [
    K(0, [1.05, 1.15, -1.3], [-0.1, 1.05, -1.95], 32),
    K(1, [2.6, 2.3, 2.6], [-0.2, 1.1, -2.0], 46),
  ], { dof: DOF_ROOM, grade: G.bronze, exposure: 1.02, ease: "out", bloom: 0.28 }),

  S("C005", at("governments", 1), at("but as"), "home", "Crane · the room", "for governments, universities, and large companies —", [
    K(0, [3.1, 2.45, 3.2], [0.6, 1.1, -1.9], 46),
    K(1, [1.6, 2.2, 2.0], [0.9, 1.1, -1.8], 42),
  ], { dof: DOF_ROOM, grade: G.bronze, exposure: 1.03, ease: "io", bloom: 0.3 }),

  S("C006", at("but as"), at("In 1977,"), "home", "Whip · to the desk", "but as tools for everyday life.", [
    K(0, [3.2, 1.45, 2.3], [2.2, 0.98, 0.5], 34),
    K(1, [3.5, 1.35, 1.85], [2.2, 0.95, 0.45], 33),
  ], { grade: G.bronze, exposure: 1.03, whipOut: 0.3, ease: "out" }),

  S("C007", at("In 1977,"), at("personal computing"), "home", "Reveal · the Apple II", "1977: the Apple II — a computer you could put in a house.", [
    K(0, [3.35, 1.42, 2.15], [2.2, 0.95, 0.42], 34),
    K(1, [2.95, 1.2, 1.6], [2.2, 0.93, 0.42], 30),
  ], { dof: DOF_CLOSE, grade: G.bronze, exposure: 1.05, bloom: 0.32, ease: "io", title: "1977 · the Apple II" }),

  S("C008", at("personal computing"), at("Then, in 1981"), "home", "Macro · the screen", "Homes, schools, businesses: the same aqua glow.", [
    K(0, [2.16, 1.02, 1.28], [2.2, 0.9, 0.52], 24),
    K(1, [2.44, 1.0, 1.22], [2.2, 0.9, 0.52], 22),
  ], { dof: { focus: 0.7, range: 0.45, max: 0.017 }, grade: G.bronze, exposure: 1.06, bloom: 0.34, ease: "lin" }),

  S("C009", at("Then, in 1981"), at("The PC ecosystem"), "home", "Whip · the beige box", "1981: IBM puts its name on a personal computer.", [
    K(0, [2.3, 1.24, 1.55], [2.8, 0.9, 0.55], 30),
    K(1, [2.75, 1.08, 1.3], [2.9, 0.86, 0.55], 28),
  ], { dof: DOF_TABLETOP, grade: G.bronze, exposure: 1.04, whipIn: 0.18, title: "1981 · the IBM PC" }),

  S("C010", at("The PC ecosystem"), at("And in 1984,"), "home", "Insert · the tower", "A standard machine, and an industry growing around it.", [
    K(0, [3.4, 1.05, 1.25], [2.9, 0.4, 0.6], 28),
    K(1, [3.15, 0.92, 1.0], [2.88, 0.36, 0.6], 26),
  ], { dof: DOF_TABLETOP, grade: G.bronze, exposure: 1.03 }),

  S("C011", at("And in 1984,"), at("with windows,"), "home", "Reveal · the Macintosh", "1984: the Macintosh, and a different idea of what a screen is for.", [
    K(0, [3.4, 1.5, 2.4], [2.2, 1.0, 0.45], 36),
    K(1, [3.0, 1.26, 1.75], [2.2, 0.96, 0.45], 32),
  ], { dof: DOF_CLOSE, grade: G.bronze, exposure: 1.05, bloom: 0.34, ease: "io", title: "1984 · the Macintosh" }),

  S("C012", at("with windows,"), at("and a mouse."), "home", "Macro · the icons", "Windows, icons, menus: the screen becomes a place.", [
    K(0, [2.18, 1.0, 1.24], [2.2, 0.9, 0.54], 21),
    K(1, [2.36, 1.0, 1.2], [2.2, 0.9, 0.54], 19),
  ], { dof: { focus: 0.55, range: 0.34, max: 0.018 }, grade: G.bronze, exposure: 1.07, bloom: 0.36, ease: "lin" }),

  S("C013", at("and a mouse."), at("Suddenly,"), "home", "Insert · the mouse", "A device you slide across the desk, and a pointer that answers.", [
    K(0, [1.82, 0.9, 1.02], [2.0, 0.79, 0.86], 18),
    K(1, [1.86, 0.885, 0.94], [2.0, 0.79, 0.86], 16),
  ], { dof: { focus: 0.26, range: 0.16, max: 0.021 }, grade: G.bronze, exposure: 1.05, bloom: 0.26 }),

  S("C014", at("Suddenly,"), at("typing commands"), "home", "Medium · the maker", "Suddenly, using a computer didn't have to mean", [
    K(0, [0.75, 1.35, -0.35], [0.2, 1.1, -1.6], 36),
    K(1, [1.15, 1.28, 0.1], [0.4, 1.08, -1.6], 33),
  ], { dof: DOF_CLOSE, grade: G.bronze, exposure: 1.03, ease: "io" }),

  S("C015", at("typing commands"), at("You could point,"), "home", "Wide · the room", "typing commands into a mysterious screen.", [
    K(0, [1.4, 1.9, 1.0], [0.2, 1.15, -1.9], 42),
    K(1, [3.2, 2.35, 2.9], [1.1, 1.1, -1.6], 46),
  ], { dof: DOF_ROOM, grade: G.bronze, exposure: 1.02, ease: "io", bloom: 0.3 }),

  S("C016", at("You could point,"), at("drag,"), "home", "Macro · the pointer", "You could point,", [
    K(0, [2.14, 0.95, 1.2], [2.2, 0.9, 0.52], 18),
    K(1, [2.1, 0.945, 1.14], [2.24, 0.9, 0.52], 17),
  ], { dof: { focus: 0.28, range: 0.17, max: 0.021 }, grade: G.bronze, exposure: 1.06, bloom: 0.34 }),

  S("C017", at("drag,"), at("Computers were"), "home", "Insert · the hand", "click, drag, and explore.", [
    K(0, [1.9, 0.94, 1.06], [2.0, 0.79, 0.86], 20),
    K(1, [1.78, 0.9, 0.88], [2.0, 0.79, 0.86], 18),
  ], { dof: { focus: 0.34, range: 0.2, max: 0.02 }, grade: G.bronze, exposure: 1.05, bloom: 0.26 }),

  S("C018", at("Computers were"), at("And they were"), "home", "Pull · the room", "Computers were becoming easier for ordinary people to use.", [
    K(0, [1.3, 1.75, 0.8], [0.3, 1.12, -1.8], 40),
    K(1, [3.2, 2.35, 3.0], [1.2, 1.1, -1.6], 46),
  ], { dof: DOF_ROOM, grade: G.bronze, exposure: 1.01, ease: "out", bloom: 0.3 }),

  S("C019", at("And they were"), at("For a long time,"), "home", "Tilt up · the window", "And they were about to become connected.", [
    K(0, [2.9, 1.9, 2.4], [1.2, 1.2, -2.1], 42),
    K(1, [0.9, 2.4, 3.3], [0.2, 1.3, -2.1], 46),
  ], { grade: G.bronze, exposure: 0.97, ease: "out", whipOut: 0.35 }),

  /* ============ CH 9 — connecting the world ============ */
  S("C020", at("For a long time,"), at("computers were", 1), "network", "Reveal · the computer room", "For a long time, computers were isolated machines.", [
    K(0, [-3.6, 2.7, 5.2], [-1.2, 1.3, -2.6], 46),
    K(1, [-1.4, 2.1, 3.6], [-1.0, 1.3, -2.8], 42),
  ], { dof: DOF_ROOM, grade: G_COOL, exposure: 1.04, bloom: 0.32, ease: "io", title: "1969 · ARPANET" }),

  S("C021", at("computers were", 1), at("but they", 1), "network", "Track · the cabinets", "They stored information and processed instructions, alone.", [
    K(0, [-3.2, 1.75, 0.6], [-4.0, 1.35, -2.6], 40),
    K(1, [-2.4, 1.7, -0.3], [-3.4, 1.4, -2.9], 38),
  ], { dof: { focus: 0.9, range: 0.6, max: 0.017 }, grade: G_COOL, exposure: 1.05, bloom: 0.3 }),

  S("C022", at("but they", 1), at("That began"), "network", "Tilt · the cable trays", "But they couldn't easily share data with every other computer.", [
    K(0, [-1.6, 2.9, 0.2], [0.2, 2.9, -2.6], 40),
    K(1, [0.6, 3.1, 0.6], [0.4, 2.9, -2.8], 42),
  ], { grade: G_COOL, exposure: 1.0, bloom: 0.3, ease: "io" }),

  S("C023", at("That began"), at("1969,"), "network", "Reveal · the terminal", "That began changing with ARPANET.", [
    K(0, [0.5, 1.55, 4.0], [0.72, 1.02, 2.1], 36),
    K(1, [0.72, 1.24, 3.2], [0.72, 1.0, 2.15], 30),
  ], { dof: DOF_CLOSE, grade: G_COOL, exposure: 1.03, bloom: 0.34, ease: "io" }),

  S("C024", at("1969,"), at("One of the first", 1), "network", "Wide · the room", "1969: computers at research institutions, joined by one network.", [
    K(0, [1.9, 2.3, 4.4], [0.2, 1.5, -1.6], 46),
    K(0.55, [-0.9, 2.5, 4.6], [-0.4, 1.5, -2.2], 46),
    K(1, [0.35, 1.9, 3.6], [0.6, 1.1, 1.9], 40),
  ], { dof: DOF_HALL, grade: G_COOL, exposure: 1.02, ease: "io", bloom: 0.3 }),

  S("C025", at("One of the first", 1), at("LOGIN"), "network", "Macro · the screen", "One of the first messages was meant to be the word LOGIN.", [
    K(0, [0.72, 1.1, 2.86], [0.72, 0.98, 2.17], 26),
    K(1, [0.72, 1.04, 2.6], [0.72, 0.98, 2.17], 22),
  ], { dof: { focus: 0.5, range: 0.3, max: 0.019 }, grade: G_COOL, exposure: 1.05, bloom: 0.4 }),

  S("C026", at("LOGIN"), at("just two", 1), "network", "Insert · L O", "But the system crashed after transmitting just two letters.", [
    K(0, [0.72, 1.0, 2.46], [0.72, 0.97, 2.18], 17),
    K(1, [0.72, 0.99, 2.36], [0.72, 0.97, 2.18], 15),
  ], { dof: { focus: 0.26, range: 0.16, max: 0.021 }, grade: G_COOL, exposure: 1.07, bloom: 0.44, shake: 0.8 }),

  S("C027", at("just two", 1), at("The message"), "network", "Pull · the desk", "The message received?", [
    K(0, [1.05, 1.3, 3.3], [0.72, 1.0, 2.15], 30),
    K(1, [1.5, 1.6, 3.8], [0.5, 1.05, 2.1], 38),
  ], { dof: DOF_CLOSE, grade: G_COOL, exposure: 1.03, ease: "out" }),

  S("C028", at("The message"), at("Perhaps the first"), "network", "Insert · L O", "LO.", [
    K(0, [0.72, 0.99, 2.33], [0.72, 0.97, 2.18], 16),
    K(1, [0.72, 0.985, 2.28], [0.72, 0.97, 2.18], 14),
  ], { dof: { focus: 0.22, range: 0.13, max: 0.022 }, grade: G_COOL, exposure: 1.08, bloom: 0.46, ease: "lin" }),

  S("C029", at("Perhaps the first"), at("Over time,"), "network", "Wide · the room", "Perhaps the first accidental internet greeting in history.", [
    K(0, [1.4, 2.1, 3.4], [0.2, 1.4, -1.8], 44),
    K(1, [-0.8, 2.5, 4.0], [-0.4, 1.4, -2.4], 46),
  ], { dof: DOF_HALL, grade: G_COOL, exposure: 1.0, ease: "io", bloom: 0.32 }),

  S("C030", at("Over time,"), at("The adoption of TCP/IP"), "network", "Whip · the fibre", "Over time, networking technologies developed.", [
    K(0, [3.8, 1.3, 5.2], [5.5, 1.8, 3.2], 40),
    K(1, [5.2, 2.2, 5.6], [5.5, 1.9, 3.2], 36),
  ], { grade: G_COOL, exposure: 1.02, whipIn: 0.15, bloom: 0.36 }),

  S("C031", at("The adoption of TCP/IP"), at("in 1983"), "network", "Orbit · the globe", "The adoption of TCP/IP, and a milestone in the evolution of the Internet.", [
    K(0, [-3.0, 4.6, -7.2], [0, 3.2, -12], 40),
    K(1, [-1.2, 4.0, -8.6], [0, 3.2, -12], 36),
  ], { dof: DOF_WIDE, grade: G_COOL, exposure: 1.08, bloom: 0.55, bloomThr: 0.75, ease: "io" }),

  S("C032", at("in 1983"), at("But there is something"), "network", "Macro · the arcs", "The modern Internet.", [
    K(0, [0.6, 4.3, -9.2], [0.2, 3.4, -11.9], 34),
    K(1, [-0.4, 4.0, -9.9], [0.1, 3.35, -11.9], 30),
  ], { dof: { focus: 3.4, range: 2.2, max: 0.013 }, grade: G_COOL, exposure: 1.07, bloom: 0.5, title: "1983 · TCP/IP" }),

  S("C033", at("But there is something"), at("The Internet"), "network", "Pull back · the globe", "But there is something important to understand.", [
    K(0, [-1.4, 4.2, -9.8], [0, 3.3, -12], 40),
    K(1, [-3.6, 4.8, -7.8], [0, 3.3, -12], 42),
  ], { dof: DOF_WIDE, grade: G_COOL, exposure: 1.04, ease: "io" }),

  S("C034", at("The Internet"), at("not the same"), "network", "Macro · the cables", "The Internet is the global network infrastructure.", [
    K(0, [-4.4, 2.6, -2.0], [-4.7, 2.6, -5.6], 36),
    K(1, [-3.0, 2.8, -1.0], [-3.6, 2.8, -5.0], 40),
  ], { grade: G_COOL, exposure: 1.03, bloom: 0.3, ease: "io" }),

  S("C035", at("not the same"), at("The Internet is"), "network", "Tilt · the racks", "that connects computers.", [
    K(0, [-1.9, 1.4, 0.4], [-1.6, 1.5, -3.2], 38),
    K(1, [-1.2, 2.4, 0.9], [-1.2, 1.5, -3.4], 40),
  ], { dof: DOF_MED, grade: G_COOL, exposure: 1.04, ease: "io" }),

  S("C036", at("The Internet is"), at("The Web is"), "network", "Macro · the infrastructure", "the global network infrastructure that connects computers.", [
    K(0, [-3.0, 2.8, 0.6], [-1.0, 3.1, -3.4], 40),
    K(1, [-0.6, 2.9, 1.2], [0.8, 3.1, -3.6], 42),
  ], { grade: G_COOL, exposure: 1.03, bloom: 0.3, ease: "lin" }),

  S("C037", at("The Web is"), at("In 1989,"), "network", "Macro · the screen", "The Web is a system of information and linked documents that operates over that network.", [
    K(0, [0.9, 1.2, 2.95], [0.73, 1.0, 2.1], 30),
    K(1, [1.6, 1.7, 3.8], [0.5, 1.05, 2.0], 40),
  ], { dof: DOF_CLOSE, grade: G_COOL, exposure: 1.03, ease: "out" }),

  S("C038", at("In 1989,"), at("Tim Berners-Lee"), "home", "Reveal · the desk", "1989: at CERN, Tim Berners-Lee proposes the World Wide Web.", [
    K(0, [1.85, 1.2, 2.35], [0.85, 0.9, 1.35], 34),
    K(1, [1.45, 1.05, 2.0], [0.85, 0.9, 1.35], 30),
  ], { dof: DOF_CLOSE, grade: G_COOL, exposure: 1.04, bloom: 0.34, ease: "io", title: "1989 · the World Wide Web" }),

  S("C039", at("Tim Berners-Lee"), at("By 1990,"), "home", "Macro · the screen", "The World Wide Web, at CERN.", [
    K(0, [0.86, 0.99, 1.72], [0.85, 0.9, 1.3], 21),
    K(1, [0.9, 0.96, 1.78], [0.85, 0.9, 1.3], 19),
  ], { dof: { focus: 0.32, range: 0.19, max: 0.02 }, grade: G_COOL, exposure: 1.05, bloom: 0.36, ease: "lin" }),

  S("C040", at("By 1990,"), at("including a browser"), "home", "Insert · the laptop", "By 1990 he had developed the key elements —", [
    K(0, [1.25, 1.05, 1.9], [0.85, 0.9, 1.4], 26),
    K(1, [1.15, 1.0, 1.75], [0.86, 0.89, 1.4], 23),
  ], { dof: { focus: 0.45, range: 0.26, max: 0.019 }, grade: G_COOL, exposure: 1.04 }),

  S("C041", at("including a browser"), at("And in 1993,"), "home", "Pull · the room", "a browser and a server.", [
    K(0, [1.7, 1.4, 2.3], [0.9, 0.95, 1.2], 38),
    K(1, [2.9, 1.9, 3.1], [1.2, 1.0, 0.4], 42),
  ], { dof: DOF_MED, grade: G_COOL, exposure: 1.03, ease: "io" }),

  S("C042", at("And in 1993,"), at("the public domain"), "network", "Whip · the rooms", "1993: CERN made the Web software available", [
    K(0, [0.6, 2.1, 2.6], [0.0, 1.6, -3.0], 44),
    K(1, [-2.2, 2.6, 3.4], [-0.6, 1.6, -3.2], 46),
  ], { grade: G_COOL, exposure: 1.01, whipIn: 0.2, ease: "io", title: "1993 · public domain" }),

  S("C043", at("the public domain"), at("Information could"), "network", "Orbit · the globe", "in the public domain. The world was about to change.", [
    K(0, [1.6, 4.9, -8.2], [0, 3.2, -12], 42),
    K(1, [3.6, 4.3, -9.2], [0, 3.2, -12], 40),
  ], { dof: DOF_WIDE, grade: G_COOL, exposure: 1.1, bloom: 0.6, bloomThr: 0.72, ease: "io" }),

  S("C044", at("Information could"), at("Websites appeared."), "network", "Macro · the server", "Information could now travel across the globe.", [
    K(0, [-3.4, 1.7, -0.9], [-3.9, 1.4, -2.3], 32),
    K(1, [-3.55, 1.6, -1.2], [-3.9, 1.38, -2.3], 29),
  ], { dof: { focus: 1.0, range: 0.7, max: 0.016 }, grade: G_COOL, exposure: 1.05, bloom: 0.34 }),

  S("C045", at("Websites appeared."), at("Email became"), "network", "Wide · the racks", "Websites appeared.", [
    K(0, [-1.2, 1.9, 1.6], [0.4, 1.5, -3.6], 46),
    K(1, [0.8, 2.1, 2.2], [0.6, 1.5, -3.8], 44),
  ], { dof: DOF_ROOM, grade: G_COOL, exposure: 1.02, ease: "io" }),

  S("C046", at("Email became"), at("People could"), "network", "Tilt · the traffic", "Email became common.", [
    K(0, [1.8, 1.3, 1.4], [1.0, 1.45, -2.6], 38),
    K(1, [0.6, 1.4, 1.0], [0.8, 1.45, -2.8], 36),
  ], { grade: G_COOL, exposure: 1.03 }),

  S("C047", at("People could"), at("at an unprecedented"), "network", "Crane · the hall", "People could communicate, publish, search, and share information", [
    K(0, [-3.6, 3.2, 1.4], [-1.0, 1.6, -3.4], 46),
    K(1, [-1.2, 3.6, 2.6], [-0.4, 1.6, -3.6], 48),
  ], { dof: DOF_HALL, grade: G_COOL, exposure: 1.0, ease: "io" }),

  S("C048", at("at an unprecedented"), at("Computers moved"), "network", "Orbit · the globe", "at an unprecedented scale.", [
    K(0, [-2.6, 4.5, -7.8], [0, 3.2, -12], 38),
    K(1, [-0.4, 3.8, -9.4], [0, 3.2, -12], 34),
  ], { dof: DOF_WIDE, grade: G_COOL, exposure: 1.09, bloom: 0.55, bloomThr: 0.74, ease: "io" }),

  S("C049", at("Computers moved"), at("Then into pockets."), "home", "Insert · the laptop", "Computers moved from desks into laptops.", [
    K(0, [1.55, 1.28, 2.45], [0.85, 0.9, 1.35], 30),
    K(1, [1.2, 1.02, 2.0], [0.86, 0.88, 1.35], 25),
  ], { dof: DOF_CLOSE, grade: G_COOL, exposure: 1.04, ease: "io" }),

  S("C050", at("Then into pockets."), at("And eventually,"), "modern", "Macro · the phone", "Then into pockets.", [
    K(0, [-0.17, 0.9, 0.25], [0, 0.863, -0.16], 21),
    K(1, [-0.06, 0.872, 0.17], [0, 0.863, -0.16], 18),
  ], { dof: { focus: 0.3, range: 0.2, max: 0.021 }, grade: G.night, exposure: 1.05, bloom: 0.45 }),

  S("C051", at("And eventually,"), at("Your smartphone"), "modern", "Rise · the desk", "And eventually into almost every part of everyday life.", [
    K(0, [0.5, 0.92, 0.6], [0, 0.93, -0.9], 34),
    K(1, [1.5, 1.55, 2.0], [0, 1.0, -1.2], 40),
  ], { dof: DOF_MED, grade: G.night, exposure: 1.03, ease: "io", bloom: 0.4 }),

  S("C052", at("Your smartphone"), at("map,"), "modern", "Macro · the app", "Your smartphone is now a camera,", [
    K(0, [0.03, 0.872, 0.2], [0, 0.863, -0.16], 15),
    K(1, [-0.01, 0.868, 0.17], [0, 0.863, -0.16], 13),
  ], { dof: { focus: 0.22, range: 0.13, max: 0.022 }, grade: G.night, exposure: 1.06, bloom: 0.5 }),

  S("C053", at("map,"), at("calculator,", 3), "modern", "Insert · the glass", "a map, a library,", [
    K(0, [0.05, 0.868, 0.21], [0, 0.863, -0.16], 14),
    K(1, [-0.03, 0.866, 0.19], [0, 0.863, -0.16], 13),
  ], { dof: { focus: 0.2, range: 0.12, max: 0.022 }, grade: G.night, exposure: 1.06, bloom: 0.52 }),

  S("C054", at("calculator,", 3), at("entertainment"), "modern", "Macro · the glass", "a calculator, a communication device,", [
    K(0, [0.0, 0.87, 0.2], [0, 0.864, -0.17], 14),
    K(1, [0.06, 0.872, 0.22], [0, 0.864, -0.17], 13),
  ], { dof: { focus: 0.2, range: 0.12, max: 0.022 }, grade: G.night, exposure: 1.05, bloom: 0.5, ease: "lin" }),

  S("C055", at("entertainment"), at("All packed"), "modern", "Pull · the desk", "an entertainment system, and a computer —", [
    K(0, [0.9, 1.2, 1.2], [0, 0.9, -0.3], 36),
    K(1, [2.0, 1.7, 2.4], [0, 0.95, -0.6], 42),
  ], { dof: DOF_MED, grade: G.night, exposure: 1.02, ease: "out", bloom: 0.4 }),

  S("C056", at("All packed"), at("But the next chapter"), "modern", "Wide · the window", "All packed into one small rectangle.", [
    K(0, [2.6, 1.8, 2.6], [0.4, 1.2, -1.8], 44),
    K(1, [1.0, 2.0, 3.4], [0.2, 1.2, -2.0], 46),
  ], { dof: DOF_ROOM, grade: G.night, exposure: 1.0, ease: "io" }),

  S("C057", at("But the next chapter"), at("We wanted them"), "modern", "Push · the glass", "But the next chapter was going to make computers feel very different. Because we wanted them not just to calculate our instructions.", [
    K(0, [1.1, 1.1, 1.4], [0, 0.88, -0.2], 30),
    K(0.6, [0.08, 0.88, 0.24], [0, 0.863, -0.16], 15),
    K(1, [0.5, 1.0, 0.9], [0, 0.9, -0.5], 26),
  ], { dof: { focus: 0.5, range: 0.3, max: 0.02 }, grade: G.night, exposure: 1.04, bloom: 0.44, ease: "io" }),

  S("C059", at("We wanted them"), at("The idea of"), "ai", "Whip · the aisle", "We wanted them to recognize patterns, and learn.", [
    K(0, [0, 1.55, 4.6], [0, 2.2, -1.0], 42),
    K(1, [0.4, 1.7, 1.6], [0, 2.2, -1.6], 38),
  ], { dof: DOF_MED, grade: G_MACHINE, exposure: 1.04, bloom: 0.5, whipIn: 0.18, ease: "io" }),

  /* ============ CH 10 — the age of artificial intelligence ============ */
  S("C060", at("The idea of"), at("is older"), "ai", "Reveal · the data hall", "The idea of intelligent machines is older", [
    K(0, [-1.6, 2.4, 3.4], [0.4, 2.1, -4.2], 46),
    K(1, [0.0, 2.3, 1.6], [0.2, 2.15, -4.6], 42),
  ], { dof: DOF_MED, grade: G_MACHINE, exposure: 1.03, bloom: 0.46, ease: "io", title: "intelligent machines" }),

  S("C061", at("is older"), at("In 1950,"), "ai", "Pull · the stack", "than today's AI boom.", [
    K(0, [-2.2, 2.5, 1.4], [0, 2.4, -3.0], 40),
    K(1, [-3.4, 2.9, 2.6], [0, 2.4, -3.2], 44),
  ], { dof: DOF_HALL, grade: G_MACHINE, exposure: 1.0, ease: "out" }),

  S("C062", at("In 1950,"), at("asked whether"), "study", "Reveal · the study", "1950: Alan Turing asked whether", [
    K(0, [2.6, 2.2, 3.4], [0.1, 1.15, -0.1], 40),
    K(1, [1.4, 1.7, 2.1], [0.2, 1.15, -0.2], 36),
  ], { dof: DOF_MED, grade: G.bronze, exposure: 1.05, bloom: 0.28, ease: "io", title: "1950 · the imitation game" }),

  S("C063", at("asked whether"), at("could imitate"), "study", "Medium · the desk", "machines could imitate human conversation", [
    K(0, [1.35, 1.35, 0.9], [0.35, 1.05, -0.85], 32),
    K(1, [0.95, 1.28, 0.45], [0.3, 1.03, -0.9], 29),
  ], { dof: DOF_CLOSE, grade: G.bronze, exposure: 1.05 }),

  S("C064", at("could imitate"), at("to challenge"), "study", "Macro · the page", "well enough —", [
    K(0, [0.5, 1.14, -0.3], [0.34, 1.0, -0.86], 23),
    K(1, [0.54, 1.1, -0.44], [0.34, 0.99, -0.86], 20),
  ], { dof: { focus: 0.45, range: 0.26, max: 0.019 }, grade: G.bronze, exposure: 1.06, bloom: 0.26 }),

  S("C065", at("to challenge"), at("In 1955,"), "study", "Orbit · the globe", "to challenge our assumptions about intelligence.", [
    K(0, [1.6, 1.55, 1.7], [0.3, 1.32, -0.9], 38),
    K(1, [0.2, 1.5, 1.5], [0.3, 1.3, -0.9], 36),
  ], { dof: DOF_CLOSE, grade: G.bronze, exposure: 1.05, ease: "io" }),

  S("C066", at("In 1955,"), at("Dartmouth."), "ai", "Tilt · the aisle", "1955: researchers proposed a summer research project at Dartmouth.", [
    K(0, [1.2, 1.7, 2.2], [-0.2, 1.6, -4.0], 42),
    K(1, [-1.0, 1.9, 1.4], [-0.2, 1.6, -4.2], 40),
  ], { dof: DOF_MED, grade: G_MACHINE, exposure: 1.03, bloom: 0.42, ease: "io" }),

  S("C067", at("Dartmouth."), at("The workshop"), "ai", "Insert · the tokens", "At Dartmouth.", [
    K(0, [-1.9, 1.55, -1.4], [-2.3, 1.42, -2.6], 30),
    K(1, [-2.0, 1.5, -1.6], [-2.3, 1.41, -2.6], 27),
  ], { dof: { focus: 0.7, range: 0.45, max: 0.017 }, grade: G_MACHINE, exposure: 1.04, title: "1956 · Dartmouth" }),

  S("C068", at("The workshop"), at("and helped"), "ai", "Track · the hall", "The workshop took place in 1956,", [
    K(0, [-0.8, 1.9, 2.6], [0.0, 1.6, -4.0], 44),
    K(1, [0.4, 1.75, 1.4], [0.1, 1.6, -4.2], 40),
  ], { dof: DOF_MED, grade: G_MACHINE, exposure: 1.03, ease: "io" }),

  S("C069", at("and helped"), at("Early researchers"), "ai", "Reveal · the stacks", "and helped establish artificial intelligence as a field of research.", [
    K(0, [1.0, 2.2, 1.8], [0, 2.4, -3.0], 40),
    K(1, [-0.8, 2.4, 0.6], [0, 2.4, -3.0], 36),
  ], { dof: DOF_HALL, grade: G_MACHINE, exposure: 1.04, bloom: 0.5, ease: "io" }),

  S("C070", at("Early researchers"), at("They imagined"), "ai", "Medium · the researcher", "Early researchers were optimistic.", [
    K(0, [-2.4, 1.55, 3.4], [-3.5, 1.25, 2.1], 34),
    K(1, [-2.9, 1.45, 3.0], [-3.55, 1.22, 2.1], 31),
  ], { dof: DOF_CLOSE, grade: G_MACHINE, exposure: 1.04, bloom: 0.36 }),

  S("C071", at("They imagined"), at("Some approaches"), "ai", "Pull · the aisle", "They imagined machines performing tasks associated with human reasoning.", [
    K(0, [-1.2, 1.6, 1.4], [0.0, 1.6, -3.6], 42),
    K(1, [0.6, 1.9, 2.2], [0.2, 1.6, -4.0], 44),
  ], { dof: DOF_MED, grade: G_MACHINE, exposure: 1.03, ease: "io" }),

  S("C072", at("Some approaches"), at("symbols", 2), "ai", "Macro · the rack", "Some approaches tried to represent intelligence through symbols", [
    K(0, [1.55, 1.5, -0.4], [2.4, 1.35, -2.2], 32),
    K(1, [1.75, 1.45, -0.75], [2.4, 1.32, -2.2], 29),
  ], { dof: { focus: 1.1, range: 0.7, max: 0.016 }, grade: G_MACHINE, exposure: 1.05 }),

  S("C073", at("symbols", 2), at("Others explored"), "ai", "Insert · the logic", "and logical rules.", [
    K(0, [2.06, 1.32, -1.5], [2.4, 1.3, -2.2], 22),
    K(1, [2.14, 1.3, -1.64], [2.4, 1.29, -2.2], 20),
  ], { dof: { focus: 0.45, range: 0.28, max: 0.019 }, grade: G_MACHINE, exposure: 1.05, bloom: 0.38 }),

  S("C074", at("Others explored"), at("inspired,"), "ai", "Reveal · the layers", "Others explored artificial neural networks —", [
    K(0, [-2.4, 2.5, 1.6], [0, 2.4, -3.0], 40),
    K(1, [-1.4, 2.45, 0.9], [0, 2.4, -3.0], 36),
  ], { dof: DOF_MED, grade: G_MACHINE, exposure: 1.05, bloom: 0.52, ease: "io" }),

  S("C075", at("inspired,"), at("In the late 1950s,"), "ai", "Tracking · the nodes", "inspired, in a simplified way, by the human brain.", [
    K(0, [-1.0, 2.35, -1.35], [0.1, 2.35, -3.0], 28),
    K(1, [0.6, 2.4, -1.4], [0.5, 2.35, -3.0], 27),
  ], { dof: { focus: 1.3, range: 0.9, max: 0.015 }, grade: G_MACHINE, exposure: 1.06, bloom: 0.5 }),

  S("C076", at("In the late 1950s,"), at("Frank Rosenblatt"), "ai", "Insert · the nodes", "In the late 1950s,", [
    K(0, [0.35, 2.0, -1.85], [0.2, 2.3, -3.0], 26),
    K(1, [-0.1, 2.1, -1.9], [0.1, 2.3, -3.0], 24),
  ], { dof: { focus: 0.95, range: 0.6, max: 0.017 }, grade: G_MACHINE, exposure: 1.05, bloom: 0.44 }),

  S("C077", at("Frank Rosenblatt"), at("the perceptron,"), "ai", "Pull · the stack", "Frank Rosenblatt developed the perceptron —", [
    K(0, [-0.6, 2.45, -0.9], [0, 2.4, -3.0], 34),
    K(1, [-1.6, 2.5, 0.0], [0, 2.4, -3.0], 36),
  ], { dof: DOF_MED, grade: G_MACHINE, exposure: 1.05, ease: "io", bloom: 0.48 }),

  S("C078", at("the perceptron,"), at("an early learning"), "ai", "Insert · the wiring", "the perceptron,", [
    K(0, [0.5, 2.2, -1.7], [0.3, 2.35, -3.0], 24),
    K(1, [0.2, 2.25, -1.8], [0.25, 2.35, -3.0], 22),
  ], { dof: { focus: 0.85, range: 0.55, max: 0.017 }, grade: G_MACHINE, exposure: 1.06, bloom: 0.46, title: "1958 · the perceptron" }),

  S("C079", at("an early learning"), at("But progress"), "ai", "Pull · the stack", "an early learning system.", [
    K(0, [-0.4, 2.45, -1.2], [0, 2.4, -3.0], 30),
    K(1, [-1.8, 2.6, 0.2], [0, 2.4, -3.1], 36),
  ], { dof: DOF_MED, grade: G_MACHINE, exposure: 1.04, ease: "io" }),

  S("C080", at("But progress"), at("Computers were", 2), "ai", "Wide · the hall", "But progress was harder than expected.", [
    K(0, [0.2, 1.95, 4.6], [0.1, 1.6, -4.0], 44),
    K(1, [1.2, 2.2, 3.4], [0.2, 1.6, -4.2], 42),
  ], { dof: DOF_HALL, grade: G_MACHINE, exposure: 0.99, ease: "io" }),

  S("C081", at("Computers were", 2), at("Data was scarce."), "ai", "Insert · the floor", "Computers were limited.", [
    K(0, [0.9, 1.25, 1.0], [0.2, 0.15, -1.6], 34),
    K(1, [0.4, 1.15, 0.6], [0.1, 0.15, -1.8], 32),
  ], { dof: DOF_MED, grade: G_MACHINE, exposure: 1.0 }),

  S("C082", at("Data was scarce."), at("And many early"), "ai", "Macro · the tiles", "Data was scarce.", [
    K(0, [-1.3, 1.0, 0.4], [-1.9, 0.1, -0.7], 30),
    K(1, [-1.5, 0.95, 0.1], [-1.95, 0.1, -0.8], 27),
  ], { dof: { focus: 0.8, range: 0.5, max: 0.017 }, grade: G_MACHINE, exposure: 1.02 }),

  S("C083", at("And many early"), at("Funding and enthusiasm"), "ai", "Macro · the complexity", "And many early AI systems couldn't handle the complexity of the real world.", [
    K(0, [1.35, 1.4, 1.1], [2.0, 1.2, -1.9], 34),
    K(1, [1.15, 1.3, 0.7], [1.9, 1.2, -2.0], 32),
  ], { dof: DOF_MED, grade: G_MACHINE, exposure: 1.0 }),

  S("C084", at("Funding and enthusiasm"), at("during periods"), "ai", "Pull out · the dark", "Funding and enthusiasm declined", [
    K(0, [-0.4, 2.2, 3.0], [0.0, 1.6, -4.4], 46),
    K(1, [-2.2, 2.8, 4.4], [-0.4, 1.6, -4.4], 48),
  ], { dof: DOF_HALL, grade: G_MACHINE, exposure: 0.93, ease: "out" }),

  S("C085", at("during periods"), at("But research"), "ai", "Wide · the dark hall", "during periods known as AI winters.", [
    K(0, [-2.6, 2.9, 4.6], [-0.4, 1.6, -4.4], 48),
    K(1, [0.4, 2.6, 4.0], [0.1, 1.6, -4.6], 46),
  ], { dof: DOF_HALL, grade: G_MACHINE, exposure: 0.9, ease: "io", title: "the AI winters" }),

  S("C086", at("But research"), at("During the 1980s,"), "ai", "Push · the layers", "But research continued.", [
    K(0, [-1.6, 2.4, 0.6], [0, 2.4, -3.0], 36),
    K(1, [-0.4, 2.4, -0.4], [0, 2.4, -3.0], 32),
  ], { dof: DOF_MED, grade: G_MACHINE, exposure: 1.02, ease: "io", bloom: 0.44 }),

  S("C087", at("During the 1980s,"), at("including through"), "ai", "Tracking · the wires", "During the 1980s, neural networks gained renewed attention,", [
    K(0, [0.9, 2.45, -1.2], [0.4, 2.35, -3.0], 26),
    K(1, [-0.6, 2.4, -1.3], [0.0, 2.35, -3.0], 25),
  ], { dof: { focus: 1.1, range: 0.75, max: 0.016 }, grade: G_MACHINE, exposure: 1.05, bloom: 0.48 }),

  S("C088", at("including through"), at("techniques"), "ai", "Rise · the stack", "including through the development of backpropagation —", [
    K(0, [1.1, 2.05, 0.4], [0.2, 2.4, -3.0], 34),
    K(1, [1.4, 2.9, 1.2], [0.1, 2.4, -3.1], 36),
  ], { dof: DOF_MED, grade: G_MACHINE, exposure: 1.04, ease: "io" }),

  S("C089", at("techniques"), at("Then computers"), "ai", "Tracking · the layers", "backpropagation techniques for training multilayer networks.", [
    K(0, [-0.2, 2.55, 0.8], [0.1, 2.4, -3.0], 30),
    K(1, [1.0, 2.4, -0.6], [0.4, 2.35, -3.0], 28),
  ], { dof: { focus: 1.6, range: 1.1, max: 0.014 }, grade: G_MACHINE, exposure: 1.05, bloom: 0.5, ease: "lin" }),

  S("C090", at("Then computers"), at("Data became"), "ai", "Whip · the GPUs", "Then computers became faster.", [
    K(0, [3.4, 1.35, 2.4], [5.4, 0.75, 3.4], 38),
    K(1, [5.0, 1.25, 2.6], [5.8, 0.72, 3.4], 34),
  ], { grade: G_MACHINE, exposure: 1.03, whipIn: 0.18, bloom: 0.4 }),

  S("C091", at("Data became"), at("And powerful"), "ai", "Macro · the board", "Data became more abundant.", [
    K(0, [4.55, 0.92, 3.9], [5.0, 0.6, 2.95], 28),
    K(1, [4.75, 0.86, 3.65], [5.05, 0.58, 2.95], 25),
  ], { dof: { focus: 0.7, range: 0.45, max: 0.017 }, grade: G_MACHINE, exposure: 1.04 }),

  S("C092", at("And powerful"), at("to train"), "ai", "Tilt · the plinth", "And powerful graphics processors", [
    K(0, [5.3, 1.5, 3.0], [5.6, 0.75, 3.2], 34),
    K(1, [6.0, 1.9, 3.8], [5.6, 0.8, 3.2], 36),
  ], { dof: DOF_MED, grade: G_MACHINE, exposure: 1.03, ease: "io" }),

  S("C093", at("to train"), at("In 2012,"), "ai", "Reveal · the stack", "made it possible to train increasingly large neural networks.", [
    K(0, [-2.4, 2.3, 1.3], [0.0, 2.4, -3.0], 42),
    K(1, [-1.2, 2.4, 0.3], [0.0, 2.4, -3.0], 36),
  ], { dof: DOF_MED, grade: G_MACHINE, exposure: 1.05, bloom: 0.52, ease: "io" }),

  S("C094", at("In 2012,"), at("image recognition."), "ai", "Push · the layers", "2012: AlexNet demonstrated the power of deep learning —", [
    K(0, [-0.8, 2.4, -1.6], [0.2, 2.4, -3.0], 24),
    K(1, [0.4, 2.4, -1.8], [0.6, 2.4, -3.0], 22),
  ], { dof: { focus: 0.9, range: 0.6, max: 0.018 }, grade: G_MACHINE, exposure: 1.06, bloom: 0.5, title: "2012 · deep learning" }),

  S("C095", at("image recognition."), at("It was", 11), "ai", "Pull · the stack", "in image recognition.", [
    K(0, [0.2, 2.4, -1.9], [0.4, 2.4, -3.0], 26),
    K(1, [-1.0, 2.5, -0.9], [0.0, 2.4, -3.0], 32),
  ], { dof: DOF_MED, grade: G_MACHINE, exposure: 1.05, ease: "io" }),

  S("C096", at("It was", 11), at("Then, in 2017,"), "ai", "Wide · the hall", "It was a major milestone.", [
    K(0, [0.4, 2.3, 3.2], [0.1, 1.7, -4.0], 44),
    K(1, [-1.0, 2.5, 4.0], [-0.2, 1.7, -4.0], 46),
  ], { dof: DOF_HALL, grade: G_MACHINE, exposure: 1.02, ease: "io" }),

  S("C097", at("Then, in 2017,"), at("the Transformer"), "ai", "Orbit · the attention", "Then, in 2017, researchers introduced", [
    K(0, [-2.6, 2.5, 2.6], [0, 2.2, 1.2], 38),
    K(1, [-1.2, 2.4, 1.4], [0, 2.2, 1.2], 34),
  ], { dof: DOF_MED, grade: G_MACHINE, exposure: 1.05, bloom: 0.52, ease: "io" }),

  S("C098", at("the Transformer"), at("This design"), "ai", "Macro · the lattice", "the Transformer architecture.", [
    K(0, [-0.9, 2.35, 2.7], [0, 2.2, 1.2], 25),
    K(1, [0.5, 2.4, 2.5], [0, 2.2, 1.2], 23),
  ], { dof: { focus: 0.9, range: 0.6, max: 0.018 }, grade: G_MACHINE, exposure: 1.07, bloom: 0.52, title: "2017 · the Transformer" }),

  S("C099", at("This design"), at("ChatGPT"), "ai", "Pull · the lattice", "This design became fundamental to many modern language models. Then 2022.", [
    K(0, [-1.3, 2.3, 3.2], [0, 2.2, 1.2], 34),
    K(0.45, [0.9, 2.4, 3.0], [0, 2.2, 1.2], 32),
    K(1, [-1.4, 2.1, 2.9], [-0.6, 1.8, -1.6], 42),
  ], { dof: DOF_HALL, grade: G_MACHINE, exposure: 1.05, bloom: 0.52, ease: "io" }),

  S("C100", at("ChatGPT"), at("brought"), "ai", "Reveal · the terminal", "ChatGPT brought conversational generative AI", [
    K(0, [-1.9, 1.6, 3.6], [-3.5, 1.15, 2.2], 34),
    K(1, [-2.6, 1.45, 3.0], [-3.6, 1.12, 2.15], 30),
  ], { dof: DOF_CLOSE, grade: G_MACHINE, exposure: 1.04, bloom: 0.4, ease: "io", title: "2022 · ChatGPT" }),

  S("C102", at("brought"), at("on a massive"), "ai", "Tilt · the aisle", "into the hands of the public", [
    K(0, [-1.2, 1.55, 1.6], [0.0, 1.55, -3.4], 40),
    K(1, [0.2, 1.6, 0.4], [0.0, 1.6, -4.0], 38),
  ], { grade: G_MACHINE, exposure: 1.03, ease: "io" }),

  S("C103", at("on a massive"), at("Suddenly,", 1), "ai", "Pull · the hall", "on a massive scale.", [
    K(0, [0.4, 1.95, 4.0], [0.1, 1.6, -4.2], 44),
    K(1, [-1.2, 2.4, 4.4], [-0.2, 1.6, -4.2], 46),
  ], { dof: DOF_HALL, grade: G_MACHINE, exposure: 1.01, ease: "io" }),

  S("C104", at("Suddenly,", 1), at("using ordinary"), "ai", "Medium · the terminal", "Suddenly, millions of people could interact with an AI system", [
    K(0, [-3.0, 1.4, 3.2], [-3.6, 1.1, 2.2], 28),
    K(1, [-3.3, 1.35, 2.9], [-3.6, 1.1, 2.2], 25),
  ], { dof: DOF_CLOSE, grade: G_MACHINE, exposure: 1.05, bloom: 0.42 }),

  S("C105", at("using ordinary"), at("You could ask"), "ai", "Macro · the prompt", "using ordinary language.", [
    K(0, [-3.42, 1.22, 2.6], [-3.6, 1.08, 2.22], 20),
    K(1, [-3.46, 1.18, 2.5], [-3.6, 1.08, 2.22], 18),
  ], { dof: { focus: 0.4, range: 0.24, max: 0.02 }, grade: G_MACHINE, exposure: 1.06, bloom: 0.44 }),

  S("C106", at("You could ask"), at("generate ideas,"), "ai", "Tracking · the terminal", "You could ask questions, summarize information, write code,", [
    K(0, [-3.1, 1.32, 2.85], [-3.6, 1.1, 2.2], 24),
    K(1, [-3.35, 1.25, 2.65], [-3.6, 1.1, 2.22], 21),
  ], { dof: { focus: 0.5, range: 0.3, max: 0.019 }, grade: G_MACHINE, exposure: 1.05, ease: "lin" }),

  S("C107", at("generate ideas,"), at("But here's", 1), "ai", "Wide · the hall", "generate ideas, and create content.", [
    K(0, [-1.6, 1.9, 3.0], [0.0, 1.6, -4.0], 44),
    K(1, [0.4, 2.2, 3.2], [0.2, 1.6, -4.2], 44),
  ], { dof: DOF_HALL, grade: G_MACHINE, exposure: 1.02, ease: "io" }),

  S("C108", at("But here's", 1), at("AI didn't"), "ai", "Pull · the room", "But here's the important thing.", [
    K(0, [-0.8, 1.9, 3.2], [0.2, 1.6, -4.0], 44),
    K(1, [-2.0, 2.4, 4.0], [0.0, 1.6, -4.2], 46),
  ], { dof: DOF_HALL, grade: G_MACHINE, exposure: 1.0, ease: "io" }),

  S("C109", at("AI didn't"), at("It grew"), "ai", "Insert · the rack", "AI didn't appear out of nowhere.", [
    K(0, [1.35, 1.4, 0.6], [2.3, 1.3, -1.8], 32),
    K(1, [1.15, 1.35, 0.2], [2.3, 1.28, -1.8], 29),
  ], { dof: DOF_CLOSE, grade: G_MACHINE, exposure: 1.03 }),

  S("C110", at("It grew"), at("And today's"), "corridor", "Fly · the whole story", "It grew from centuries of mathematics, mechanical calculation, electronic engineering, computer science, and research into learning systems.", [
    K(0, [0, 1.52, 4.0], [0, 1.5, -2], 58),
  ], {
    camFn: (t) => {
      // one eased run down the timeline corridor between the two anchors
      const u = Math.max(0, Math.min(1, (t - 903.79) / 7.16));
      const e = 0.55 * (u * u * (3 - 2 * u)) + 0.45 * u;
      const z = 4 - e * 62;
      return [Math.sin(t * 0.37) * 0.45, 1.52 + Math.sin(t * 1.1) * 0.07, z, Math.sin(t * 0.31) * 0.2, 1.5, z - 6, 58 + 5 * Math.sin(t * 0.4)];
    },
    near: 0.05, dof: { focus: 6, range: 9, max: 0.008 }, grade: G.dawn, exposure: 1.03, bloom: 0.52, vig: 0.45, shake: 0.18,
  }),

  S("C111", at("And today's"), at("The machines may be"), "silicon", "Macro · the die", "And today's AI still runs on computers.", [
    K(0, [0.09, 0.085, 0.17], [0, 0.012, 0], 30),
    K(1, [0.05, 0.07, 0.14], [0, 0.01, 0], 27),
  ], { dof: { focus: 0.16, range: 0.1, max: 0.022 }, grade: G.night, exposure: 1.08, bloom: 0.5, ease: "io" }),

  S("C112", at("The machines may be"), at("underneath"), "silicon", "Pull · the package", "The machines may be more powerful, but", [
    K(0, [0.13, 0.1, 0.22], [0, 0.01, 0], 34),
    K(1, [0.3, 0.24, 0.5], [0, 0.01, 0], 40),
  ], { dof: { focus: 0.3, range: 0.2, max: 0.018 }, grade: G.night, exposure: 1.06, ease: "out", bloom: 0.46 }),

  S("C113", at("underneath"), at("processors,", 1), "silicon", "Macro · the bond pads", "underneath all the impressive outputs", [
    K(0, [0.22, 0.17, 0.38], [0, 0.01, 0], 34),
    K(1, [0.14, 0.11, 0.24], [0, 0.008, 0], 30),
  ], { dof: { focus: 0.24, range: 0.16, max: 0.02 }, grade: G.night, exposure: 1.05, bloom: 0.44, ease: "io" }),

  S("C114", at("processors,", 1), at("A few beads", 1), "modern", "Rise · the desk", "are processors, memory, electrical signals, and enormous amounts of computation — then a long pull back to the dark room.", [
    K(0, [0.4, 0.9, 0.55], [0, 0.863, -0.16], 30),
    K(0.45, [2.4, 1.7, 2.7], [0, 0.94, -0.5], 40),
    K(1, [4.8, 2.8, 5.8], [0, 1.02, -1.2], 44),
  ], { dof: DOF_HALL, grade: G.night, exposure: 1.0, ease: "lin", bloom: 0.4 }),

  /* ============ CH 11 — from beads to AI ============ */
  S("C115", at("A few beads", 1), at("merchant", 1), "agora", "Crane · back to the square", "So let's return to where we began. A few beads on an ancient counting tool.", [
    K(0, [-3.6, 7.6, 30], [0, 2.6, 6], 40),
    K(1, [1.0, 3.4, 9.0], [-0.1, 1.6, -1.4], 38),
  ], { dof: DOF_MED, grade: G.dawn, exposure: 1.04, bloom: 0.36, ease: "io", title: "from beads to AI" }),

  S("C116", at("merchant", 1), at("Then", 9), "agora", "Insert · the hand", "A merchant moving them, one by one.", [
    K(0, [0.16, 1.11, -1.5], [-0.2, 1.02, -1.95], 21),
    K(1, [-0.44, 1.09, -1.53], [-0.16, 1.02, -1.95], 20),
  ], { dof: { focus: 0.45, range: 0.28, max: 0.019 }, grade: G.dawn, exposure: 1.05, bloom: 0.3 }),

  S("C117", at("Then", 9), at("Mechanical", 6), "workshop", "Match-cut · the gear train", "Then gears turning inside a bronze astronomical mechanism.", [
    K(0, [-0.06, 1.1, -0.6], [0.12, 1.12, -0.86], 22),
    K(1, [0.5, 1.16, -0.6], [0.28, 1.13, -0.86], 21),
  ], { dof: { focus: 0.28, range: 0.17, max: 0.02 }, grade: G.bronze, exposure: 1.04, bloom: 0.26 }),

  S("C118", at("Mechanical", 6), at("Punched", 4), "mech", "Insert · the Pascaline", "Mechanical calculators.", [
    K(0, [0.8, 1.19, -1.09], [0.95, 1.1, -1.58], 22),
    K(1, [0.94, 1.14, -1.34], [0.96, 1.09, -1.58], 19),
  ], { dof: { focus: 0.34, range: 0.2, max: 0.02 }, grade: G.brass, exposure: 1.05 }),

  S("C119", at("Punched", 4), at("Giant"), "industrial", "Macro · the cards", "Punched cards.", [
    K(0, [-2.62, 2.42, -1.62], [-2.9, 2.35, -2.05], 24),
    K(1, [-2.72, 2.4, -1.72], [-2.9, 2.34, -2.05], 21),
  ], { dof: { focus: 0.42, range: 0.26, max: 0.019 }, grade: G.brass, exposure: 1.05, bloom: 0.28 }),

  S("C120", at("Giant"), at("Vacuum", 3), "industrial", "Tilt · the loom", "Giant engines.", [
    K(0, [-2.6, 3.0, 1.8], [-3.0, 1.9, -2.5], 40),
    K(1, [-3.2, 2.5, 1.0], [-3.0, 1.85, -2.5], 38),
  ], { dof: DOF_MED, grade: G.brass, exposure: 1.02, ease: "io" }),

  S("C121", at("Vacuum", 3), at("Transistors."), "macro", "Macro · the tube", "Vacuum tubes.", [
    K(0, [-3.5, 1.72, 0.55], [-4.6, 1.55, -1.98], 30),
    K(1, [-3.75, 1.66, 0.2], [-4.6, 1.55, -1.98], 27),
  ], { dof: { focus: 0.9, range: 0.55, max: 0.017 }, grade: G.night, exposure: 1.04, bloom: 0.46 }),

  S("C122", at("Transistors."), at("Integrated", 2), "macro", "Macro · the transistor", "Transistors.", [
    K(0, [-1.62, 1.4, -1.1], [-1.5, 1.24, -1.95], 20),
    K(1, [-1.5, 1.38, -1.3], [-1.5, 1.24, -1.95], 17),
  ], { dof: { focus: 0.6, range: 0.36, max: 0.02 }, grade: G.night, exposure: 1.02, bloom: 0.3 }),

  S("C123", at("Integrated", 2), at("Microprocessors."), "macro", "Macro · the IC", "Integrated circuits.", [
    K(0, [1.9, 1.36, -1.05], [1.5, 1.13, -1.98], 22),
    K(1, [1.78, 1.28, -1.24], [1.5, 1.13, -1.98], 19),
  ], { dof: { focus: 0.55, range: 0.34, max: 0.02 }, grade: G.night, exposure: 1.05, bloom: 0.34 }),

  S("C124", at("Microprocessors."), at("Personal computers."), "macro", "Macro · the 4004", "Microprocessors.", [
    K(0, [5.55, 1.62, -0.5], [4.6, 1.1, -1.98], 24),
    K(1, [5.2, 1.42, -0.85], [4.6, 1.09, -1.98], 20),
  ], { dof: { focus: 0.75, range: 0.45, max: 0.018 }, grade: G.night, exposure: 1.0, bloom: 0.3, bloomThr: 1.1 }),

  S("C125", at("Personal computers."), at("Networks.", 4), "home", "Reveal · the Apple II", "Personal computers.", [
    K(0, [3.35, 1.42, 2.15], [2.2, 0.95, 0.42], 34),
    K(1, [2.95, 1.2, 1.6], [2.2, 0.93, 0.42], 30),
  ], { dof: DOF_CLOSE, grade: G.bronze, exposure: 1.05, bloom: 0.32 }),

  S("C126", at("Networks.", 4), at("Smartphones."), "network", "Orbit · the globe", "Networks.", [
    K(0, [-2.2, 4.6, -7.8], [0, 3.2, -12], 40),
    K(1, [-0.4, 3.9, -9.2], [0, 3.2, -12], 36),
  ], { dof: DOF_WIDE, grade: G_COOL, exposure: 1.09, bloom: 0.55, bloomThr: 0.75 }),

  S("C127", at("Smartphones."), at("And finally,"), "modern", "Macro · the phone", "Smartphones.", [
    K(0, [-0.1, 0.882, 0.21], [0, 0.863, -0.16], 16),
    K(1, [0.02, 0.872, 0.17], [0, 0.863, -0.16], 14),
  ], { dof: { focus: 0.24, range: 0.14, max: 0.022 }, grade: G.night, exposure: 1.05, bloom: 0.48 }),

  S("C128", at("And finally,"), at("Each generation"), "ai", "Reveal · the layers", "And finally, artificial intelligence.", [
    K(0, [-2.8, 2.5, 1.6], [0, 2.4, -3.0], 40),
    K(1, [-1.0, 2.4, 0.4], [0, 2.4, -3.0], 34),
  ], { dof: DOF_MED, grade: G_MACHINE, exposure: 1.06, bloom: 0.55, ease: "io" }),

  S("C129", at("Each generation"), at("We made calculations"), "agora", "Crane · the stall", "Each generation solved a limitation of the one before.", [
    K(0, [-2.0, 5.0, 16.0], [0, 2.4, 1.0], 42),
    K(1, [0.8, 2.6, 5.0], [-0.1, 1.5, -1.6], 38),
  ], { dof: DOF_MED, grade: G.dawn, exposure: 1.05, ease: "io" }),

  S("C130", at("We made calculations"), at("We made machines"), "agora", "Macro · the beads", "We made calculations faster.", [
    K(0, [0.0, 1.1, -1.52], [-0.2, 1.02, -1.95], 21),
    K(1, [-0.44, 1.09, -1.55], [-0.16, 1.02, -1.95], 20),
  ], { dof: { focus: 0.45, range: 0.28, max: 0.019 }, grade: G.dawn, exposure: 1.05 }),

  S("C131", at("We made machines"), at("We taught"), "industrial", "Whip · the loom", "We made machines programmable.", [
    K(0, [-3.6, 2.7, 1.4], [-3.0, 2.1, -2.5], 40),
    K(1, [-2.7, 2.45, 0.5], [-3.0, 2.06, -2.5], 36),
  ], { grade: G.brass, exposure: 1.02, whipIn: 0.15 }),

  S("C132", at("We taught"), at("We shrank"), "lab", "Reveal · the console", "We taught them to store instructions.", [
    K(0, [-4.3, 1.9, 3.4], [-6.02, 1.16, 1.6], 40),
    K(1, [-5.0, 1.7, 3.0], [-6.06, 1.24, 1.64], 34),
  ], { dof: DOF_CLOSE, grade: G.night, exposure: 1.05, bloom: 0.34, ease: "io" }),

  S("C133", at("We shrank"), at("We connected"), "macro", "Macro · the wafer", "We shrank their components.", [
    K(0, [0.02, 1.6, 2.34], [-0.2, 1.36, 1.6], 27),
    K(1, [-0.24, 1.52, 2.1], [-0.2, 1.36, 1.6], 24),
  ], { dof: { focus: 0.7, range: 0.45, max: 0.018 }, grade: G.night, exposure: 1.05, bloom: 0.36 }),

  S("C134", at("We connected"), at("And now we're"), "network", "Orbit · the planet", "We connected them across the planet.", [
    K(0, [1.2, 4.8, -8.2], [0, 3.2, -12], 42),
    K(1, [3.4, 4.3, -9.4], [0, 3.2, -12], 40),
  ], { dof: DOF_WIDE, grade: G_COOL, exposure: 1.09, bloom: 0.58, bloomThr: 0.74, ease: "io" }),

  S("C135", at("And now we're"), at("But the most"), "ai", "Tracking · the attention", "And now we're building systems that learn patterns from enormous amounts of information.", [
    K(0, [-2.4, 2.35, 2.4], [0, 2.2, 1.2], 36),
    K(1, [0.6, 2.4, 2.2], [0, 2.2, 1.2], 30),
  ], { dof: DOF_MED, grade: G_MACHINE, exposure: 1.07, bloom: 0.55, ease: "io" }),

  S("C136", at("But the most"), at("It's the idea"), "ai", "Pull · the hall", "But the most remarkable part of the story isn't any single machine.", [
    K(0, [-0.4, 2.3, 3.4], [0.1, 1.7, -4.0], 46),
    K(1, [-2.4, 2.7, 4.4], [-0.2, 1.7, -4.2], 48),
  ], { dof: DOF_HALL, grade: G_MACHINE, exposure: 1.01, ease: "out" }),

  S("C137", at("It's the idea"), at("For thousands"), "corridor", "Push · the corridor", "It's the idea that has connected all of them.", [
    K(0, [0, 1.5, 3.0], [0, 1.5, -3], 56),
    K(1, [0, 1.5, 1.2], [0, 1.5, -5], 56),
  ], { dof: DOF_WIDE, grade: G.dawn, exposure: 1.05, bloom: 0.52, ease: "io" }),

  S("C138", at("For thousands"), at("The abacus", 2), "study", "Orbit · the globe", "For thousands of years, humans have found new ways to extend what their minds can do.", [
    K(0, [1.7, 1.5, 1.8], [0.2, 1.3, -0.9], 38),
    K(1, [-0.4, 1.45, 1.9], [0.2, 1.3, -0.9], 36),
  ], { dof: DOF_CLOSE, grade: G.bronze, exposure: 1.05, ease: "io" }),

  S("C139", at("The abacus", 2), at("The mechanical"), "agora", "Macro · the beads", "The abacus helped us count.", [
    K(0, [0.24, 1.095, -1.58], [-0.2, 1.02, -1.95], 20),
    K(1, [-0.5, 1.085, -1.58], [-0.15, 1.02, -1.95], 20),
  ], { dof: { focus: 0.45, range: 0.28, max: 0.019 }, grade: G.dawn, exposure: 1.05 }),

  S("C140", at("The mechanical calculator"), at("The computer", 2), "mech", "Insert · the Pascaline", "The mechanical calculator helped us calculate.", [
    K(0, [0.82, 1.17, -1.12], [0.95, 1.1, -1.58], 20),
    K(1, [0.94, 1.12, -1.36], [0.96, 1.09, -1.58], 18),
  ], { dof: { focus: 0.3, range: 0.18, max: 0.021 }, grade: G.brass, exposure: 1.05 }),

  S("C141", at("The computer", 2), at("And artificial"), "lab", "Reveal · ENIAC", "The computer helped us process information.", [
    K(0, [0.2, 1.8, 2.4], [0.0, 1.6, -3.6], 52),
    K(1, [-0.6, 1.9, 1.4], [-0.2, 1.6, -3.7], 50),
  ], { dof: DOF_MED, grade: G.night, exposure: 1.03, ease: "io", bloom: 0.32 }),

  S("C142", at("And artificial"), at("giving us"), "ai", "Reveal · the stack", "And artificial intelligence is", [
    K(0, [-2.6, 2.4, 1.6], [0, 2.4, -3.0], 40),
    K(1, [-1.2, 2.4, 0.4], [0, 2.4, -3.0], 34),
  ], { dof: DOF_MED, grade: G_MACHINE, exposure: 1.06, bloom: 0.54, ease: "io" }),

  S("C143", at("giving us"), at("From a handful"), "ai", "Macro · the layers", "giving us new ways to work with knowledge and create things.", [
    K(0, [-1.0, 2.4, -0.6], [0, 2.4, -3.0], 30),
    K(1, [0.6, 2.4, -1.9], [0.4, 2.4, -3.0], 24),
  ], { dof: { focus: 1.1, range: 0.8, max: 0.016 }, grade: G_MACHINE, exposure: 1.06, bloom: 0.52 }),

  S("C144", at("From a handful"), at("From bronze"), "macro", "Macro · the wafer", "From a handful of beads to billions of transistors.", [
    K(0, [-0.4, 1.75, 2.5], [-0.2, 1.36, 1.6], 32),
    K(1, [-0.1, 1.55, 2.2], [-0.2, 1.36, 1.6], 28),
  ], { dof: { focus: 0.8, range: 0.5, max: 0.017 }, grade: G.night, exposure: 1.05, bloom: 0.36, ease: "io" }),

  S("C145", at("From bronze"), at("neural networks", 3), "workshop", "Orbit · the mechanism", "From bronze gears", [
    K(0, [1.2, 1.4, 1.1], [0.2, 1.13, -0.85], 34),
    K(1, [-0.5, 1.3, 0.6], [0.2, 1.13, -0.85], 32),
  ], { dof: DOF_CLOSE, grade: G.bronze, exposure: 1.05, ease: "io" }),

  S("C146", at("neural networks", 3), at("The journey"), "ai", "Reveal · the layers", "to neural networks.", [
    K(0, [-2.0, 2.4, 0.8], [0, 2.4, -3.0], 34),
    K(1, [-0.4, 2.4, -0.9], [0.1, 2.4, -3.0], 28),
  ], { dof: DOF_MED, grade: G_MACHINE, exposure: 1.06, bloom: 0.52, ease: "io" }),

  S("C147", at("The journey"), at("imagination"), "modern", "Wide · the window", "The journey of the computer is really the story of humanity", [
    K(0, [4.2, 2.3, 4.4], [0.2, 1.4, -2.0], 46),
    K(1, [1.6, 1.7, 2.6], [0.1, 1.15, -1.4], 40),
  ], { dof: DOF_MED, grade: G.night, exposure: 0.99, ease: "io" }),

  S("C148", at("imagination"), at("And somehow"), "modern", "Macro · the glass", "trying to turn imagination into machinery.", [
    K(0, [0.18, 0.92, 0.32], [0, 0.863, -0.16], 22),
    K(1, [0.03, 0.878, 0.18], [0, 0.863, -0.16], 15),
  ], { dof: { focus: 0.34, range: 0.22, max: 0.02 }, grade: G.night, exposure: 1.02, bloom: 0.46 }),

  S("C149", at("And somehow"), at("started.", 2), "modern", "Rise · the last line", "And somehow, we're still only getting started.", [
    K(0, [0.9, 1.2, 1.3], [0, 0.9, -0.3], 34),
    K(1, [3.2, 2.6, 4.4], [0, 1.0, -1.0], 42),
  ], { dof: DOF_MED, grade: G.night, exposure: 1.0, ease: "out", bloom: 0.44, title: "FROM BEADS TO AI" }),

  S("C150", at("started.", 2), at("started.", 2) + 13, "modern", "Coda · pull out", "The room, the desk, the small lit rectangle — and out.", [
    K(0, [3.2, 2.6, 4.4], [0, 1.0, -1.0], 42),
    K(1, [6.0, 3.4, 7.4], [0, 1.05, -1.45], 44),
  ], { dof: DOF_WIDE, grade: G.night, exposure: 0.96, ease: "lin", bloom: 0.38 }),

  S("C151", at("started.", 2) + 13, RUNTIME, "modern", "Hold · to black", "And out.", [
    K(0, [6.0, 3.4, 7.4], [0, 1.05, -1.45], 44),
    K(1, [7.4, 4.0, 9.2], [0, 1.05, -1.6], 44),
  ], { grade: G.night, exposure: 0.9, ease: "lin", fadeOut: 4.2 }),
];
