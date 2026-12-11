/**
 * Shots for chapters 4–7: Jacquard's mill and Babbage's engines, Hollerith and
 * Turing, ENIAC and the stored program, then the tube → transistor → IC → CPU
 * decades. Every boundary is a narration anchor (at/hs), never a round number.
 */
import { Shot, K, S } from "../types";
import { at, hs } from "../voices";
import { G } from "./shotsA";

const DOF_TABLETOP = { focus: 0.9, range: 0.6, max: 0.017 };
const DOF_ROOM = { focus: 6, range: 5, max: 0.011 };

export const SHOTS_B: Shot[] = [
  /* ============ CH 4 — the machine that inspired the computer ============ */
  S("B001", at("In 1801"), at("Instead of manually"), "industrial", "Reveal · the mill", "1801: Jacquard's loom, its head bristling with needles and cards.", [
    K(0, [-7.4, 4.2, 6.6], [-3.0, 2.0, -2.4], 42),
    K(1, [-5.4, 3.4, 4.2], [-3.0, 2.0, -2.4], 40),
  ], { dof: DOF_ROOM, grade: G.brass, exposure: 0.98, bloom: 0.3, ease: "io", title: "1801 · the Jacquard loom" }),

  S("B002", at("Instead of manually"), at("Those holes"), "industrial", "Macro · the cards", "A chain of punched cards feeding the head, one pattern per card.", [
    K(0, [-2.55, 2.55, -0.55], [-2.9, 2.15, -2.3], 34),
    K(1, [-2.7, 2.4, -0.9], [-2.9, 2.1, -2.35], 32),
  ], { dof: { focus: 0.7, range: 0.5, max: 0.016 }, grade: G.brass, exposure: 1.02, bloom: 0.3 }),

  S("B003", at("Those holes"), at("The result"), "industrial", "Insert · warp", "Raised and lowered threads: the holes decide which threads lift.", [
    K(0, [-3.05, 1.65, -1.1], [-3.2, 1.35, -2.6], 30),
    K(1, [-3.15, 1.5, -1.35], [-3.2, 1.3, -2.6], 28),
  ], { dof: DOF_TABLETOP, grade: G.brass, exposure: 1.04 }),

  S("B004", at("The result"), at("And this was a huge"), "industrial", "Pull back · cloth", "A pattern no hand could weave, appearing row by row.", [
    K(0, [-2.4, 1.6, -0.7], [-3.2, 1.1, -2.8], 40),
    K(1, [-1.2, 2.1, 0.7], [-3.0, 1.2, -2.8], 44),
  ], { dof: DOF_ROOM, grade: G.brass, exposure: 1.02, ease: "out", bloom: 0.32 }),

  S("B005", at("And this was a huge"), at("A physical pattern"), "industrial", "Macro · the chain", "The card chain running over its prism: a physical program.", [
    K(0, [-1.85, 2.35, -1.05], [-2.75, 2.35, -2.2], 30),
    K(1, [-2.1, 2.3, -1.3], [-2.8, 2.3, -2.25], 28),
  ], { dof: { focus: 0.6, range: 0.4, max: 0.017 }, grade: G.brass, exposure: 1.04, bloom: 0.28 }),

  S("B006", at("A physical pattern"), at("Change the cards"), "industrial", "Insert · card face", "Holes in a card, close enough to read: this is an instruction.", [
    K(0, [-2.62, 2.42, -1.62], [-2.9, 2.35, -2.05], 24),
    K(1, [-2.7, 2.4, -1.7], [-2.9, 2.34, -2.05], 22),
  ], { dof: { focus: 0.38, range: 0.24, max: 0.02 }, grade: G.brass, exposure: 1.06, bloom: 0.26 }),

  S("B007", at("Change the cards"), at("This concept"), "industrial", "Wide · the hall", "Change the cards and the whole machine does a different job.", [
    K(0, [-4.6, 2.6, 2.4], [-2.2, 1.9, -2.6], 46),
    K(1, [-3.4, 3.2, 1.0], [-2.4, 1.7, -2.6], 44),
  ], { dof: DOF_ROOM, grade: G.brass, exposure: 1.0, ease: "io", bloom: 0.34 }),

  S("B008", at("This concept"), at("A few decades later"), "industrial", "Whip · to the engine", "The idea travels: from cloth to calculation.", [
    K(0, [-2.2, 2.4, 1.2], [-1.0, 1.6, -2.4], 40),
    K(1, [-0.4, 2.1, 0.2], [1.5, 1.3, -2.6], 38),
  ], { grade: G.brass, exposure: 1.0, whipOut: 0.4, shake: 0.4 }),

  S("B009", at("A few decades later"), at("Mathematical tables"), "industrial", "Reveal · Babbage", "Babbage, a mathematician, in front of a wall of wrong tables.", [
    K(0, [0.2, 2.6, 1.6], [1.5, 1.4, -3.0], 42),
    K(1, [0.7, 2.2, 0.6], [1.6, 1.3, -2.9], 40),
  ], { dof: DOF_ROOM, grade: G.brass, exposure: 1.0, bloom: 0.3 }),

  S("B010", at("Mathematical tables"), at("And these errors"), "industrial", "Macro · tables", "Printed tables, crowded with figures and quiet mistakes.", [
    K(0, [2.05, 1.12, -2.35], [1.6, 0.95, -2.85], 34),
    K(1, [2.2, 1.05, -2.5], [1.6, 0.93, -2.9], 30),
  ], { dof: { focus: 0.5, range: 0.32, max: 0.019 }, grade: G.brass, exposure: 1.04 }),

  S("B011", at("And these errors"), at("Babbage imagined"), "industrial", "Insert · the sea chart", "A ship's chart: errors in tables were errors at sea.", [
    K(0, [1.35, 1.2, -2.1], [1.7, 0.95, -2.85], 36),
    K(1, [1.5, 1.14, -2.24], [1.7, 0.94, -2.85], 34),
  ], { dof: DOF_TABLETOP, grade: G.brass, exposure: 1.02 }),

  S("B012", at("Babbage imagined"), at("In 1822"), "industrial", "Crane · the engine", "A machine that calculates tables by itself.", [
    K(0, [3.4, 2.4, 0.4], [1.6, 1.3, -2.8], 44),
    K(1, [2.5, 2.0, -0.6], [1.6, 1.35, -2.8], 40),
  ], { dof: DOF_ROOM, grade: G.brass, exposure: 1.02, ease: "io", bloom: 0.32 }),

  S("B013", at("In 1822"), at("It was a massive"), "industrial", "Low angle · Difference Engine", "1822: the Difference Engine, brass columns and figure wheels.", [
    K(0, [1.9, 0.75, -1.45], [1.6, 1.5, -2.8], 34),
    K(1, [2.15, 1.0, -1.7], [1.6, 1.55, -2.8], 32),
  ], { dof: { focus: 1.5, range: 0.9, max: 0.015 }, grade: G.brass, exposure: 1.04, title: "1822 · the Difference Engine" }),

  S("B014", at("It was a massive"), at("But Babbage wasn't"), "industrial", "Macro · wheels turning", "Columns of figure wheels, carrying a digit from one place to the next.", [
    K(0, [1.25, 1.45, -2.35], [1.6, 1.42, -2.85], 26),
    K(1, [1.34, 1.5, -2.44], [1.6, 1.45, -2.85], 24),
  ], { dof: { focus: 0.45, range: 0.3, max: 0.019 }, grade: G.brass, exposure: 1.05, bloom: 0.26 }),

  S("B015", at("But Babbage wasn't"), at("He began imagining"), "industrial", "Medium · the man", "Not finished — because he had already thought of something bigger.", [
    K(0, [2.3, 1.6, -1.4], [1.65, 1.45, -2.8], 36),
    K(1, [2.05, 1.5, -1.85], [1.62, 1.44, -2.8], 34),
  ], { dof: { focus: 1.2, range: 0.8, max: 0.015 }, grade: G.brass, exposure: 1.0 }),

  S("B016", at("He began imagining"), at("This wasn't just"), "industrial", "Whip · down the hall", "The turn toward the far end of the hall.", [
    K(0, [2.0, 1.7, -1.0], [0.6, 1.4, -6.0], 44),
    K(1, [0.8, 1.9, -3.2], [0.0, 1.5, -12.0], 46),
  ], { grade: G.brass, exposure: 0.98, whipOut: 0.45, ease: "out" }),

  S("B017", at("This wasn't just"), at("It was a design"), "industrial", "Reveal · Analytical Engine", "A monumental engine, taller than the people who imagined it.", [
    K(0, [0, 1.6, -5.2], [0, 3.0, -13], 48),
    K(1, [0, 1.9, -6.6], [0, 3.1, -13], 46),
  ], { dof: { focus: 9, range: 8, max: 0.008 }, grade: G.brass, exposure: 1.0, ease: "io", bloom: 0.34 }),

  S("B018", at("It was a design"), at("It had a component"), "industrial", "Tilt · the Mill", "A general-purpose engine, not a calculator for one problem.", [
    K(0, [-1.4, 2.6, -9.4], [0, 3.0, -13], 42),
    K(1, [0.6, 2.2, -10.2], [0, 2.9, -13], 42),
  ], { dof: DOF_ROOM, grade: G.brass, exposure: 1.02 }),

  S("B019", at("It had a component"), at("Another component"), "industrial", "Macro · the Store", "The Store: a wall of wheels where numbers live.", [
    K(0, [-2.0, 2.0, -9.6], [-1.6, 2.1, -12.6], 34),
    K(1, [-1.7, 2.2, -10.2], [-1.5, 2.2, -12.7], 32),
  ], { dof: { focus: 2.4, range: 1.8, max: 0.012 }, grade: G.brass, exposure: 1.04, title: "the Store" }),

  S("B020", at("Another component"), at("It would use punched"), "industrial", "Orbit · the Mill", "The Mill: where the arithmetic actually happens.", [
    K(0, [0.9, 2.4, -11.4], [0.7, 2.1, -13.2], 36),
    K(1, [0.2, 2.5, -11.2], [0.7, 2.15, -13.2], 38),
  ], { dof: { focus: 1.6, range: 1.2, max: 0.014 }, grade: G.brass, exposure: 1.03, title: "the Mill" }),

  S("B021", at("It would use punched"), at("In other words"), "industrial", "Macro · cards again", "Punched cards feed the engine: instructions, not just patterns.", [
    K(0, [1.5, 2.5, -11.0], [1.0, 2.35, -13.1], 30),
    K(1, [1.35, 2.45, -11.3], [0.95, 2.34, -13.1], 28),
  ], { dof: { focus: 0.9, range: 0.6, max: 0.016 }, grade: G.brass, exposure: 1.04 }),

  S("B022", at("In other words"), at("There was just"), "industrial", "Rise · the whole engine", "Every idea in a modern computer, laid out in brass.", [
    K(0, [1.2, 1.4, -8.4], [0, 2.8, -13], 50),
    K(1, [-0.6, 2.0, -7.4], [0, 2.9, -13], 50),
  ], { dof: { focus: 8, range: 7, max: 0.009 }, grade: G.brass, exposure: 1.0, ease: "io", bloom: 0.34 }),

  S("B023", at("There was just"), at("It was incredibly"), "industrial", "Close · the machine", "There was one small problem.", [
    K(0, [0.9, 2.3, -11.6], [0.4, 2.3, -13.0], 34),
    K(1, [0.7, 2.25, -12.0], [0.4, 2.28, -13.0], 32),
  ], { dof: { focus: 1.4, range: 1.0, max: 0.015 }, grade: G.brass, exposure: 1.02 }),

  S("B024", at("It was incredibly"), at("The complete machine"), "industrial", "Macro · a thousand parts", "It was incredibly complicated.", [
    K(0, [0.35, 2.55, -12.2], [0.6, 2.45, -13.15], 26),
    K(1, [0.45, 2.6, -12.35], [0.62, 2.5, -13.15], 24),
  ], { dof: { focus: 0.6, range: 0.4, max: 0.018 }, grade: G.brass, exposure: 1.03, bloom: 0.26 }),

  S("B025", at("The complete machine"), at("But someone else"), "industrial", "Wide · never built", "The complete machine was never finished in his lifetime.", [
    K(0, [0.2, 2.0, -7.6], [0, 2.6, -13], 46),
    K(1, [-1.2, 2.6, -6.2], [0, 2.7, -13], 50),
  ], { dof: DOF_ROOM, grade: G.brass, exposure: 0.94, ease: "io", bloom: 0.3 }),

  S("B026", at("But someone else"), at("Her name was"), "industrial", "Whip · to the study", "But someone else saw what it could become.", [
    K(0, [-1.4, 2.6, -6.0], [3.0, 1.8, 0.0], 46),
    K(1, [4.3, 1.9, 4.0], [7.0, 1.2, 2.0], 40),
  ], { grade: G.dawn, exposure: 1.0, whipOut: 0.45, ease: "out" }),

  S("B027", at("Her name was"), at("In 1843"), "industrial", "Reveal · Ada's desk", "Ada Lovelace at a desk, notes spreading out in candlelight.", [
    K(0, [5.25, 1.75, 3.55], [7.0, 1.0, 2.0], 36),
    K(1, [5.9, 1.55, 3.0], [7.0, 1.0, 2.0], 34),
  ], { dof: { focus: 1.9, range: 1.2, max: 0.014 }, grade: G.dawn, exposure: 1.04, bloom: 0.34, title: "Ada Lovelace" }),

  S("B028", at("In 1843"), at("And within those"), "industrial", "Overhead · the notes", "1843: her published notes, page after page.", [
    K(0, [6.65, 1.62, 2.1], [7.0, 0.79, 2.0], 34),
    K(1, [6.9, 1.42, 2.05], [7.0, 0.79, 2.0], 30),
  ], { dof: { focus: 0.7, range: 0.45, max: 0.018 }, grade: G.dawn, exposure: 1.05, title: "1843 · the Notes" }),

  S("B029", at("And within those"), at("This is why"), "industrial", "Macro · the algorithm", "Inside them, a step-by-step algorithm for the engine to run.", [
    K(0, [6.62, 1.44, 2.28], [6.95, 1.28, 2.02], 24),
    K(1, [6.72, 1.4, 2.2], [6.97, 1.26, 2.02], 22),
  ], { dof: { focus: 0.32, range: 0.2, max: 0.02 }, grade: G.dawn, exposure: 1.06, bloom: 0.28 }),

  S("B030", at("This is why"), at("But her vision"), "industrial", "Medium · the first programmer", "Lovelace: celebrated as the first computer programmer.", [
    K(0, [6.4, 1.5, 2.6], [7.02, 1.15, 1.95], 32),
    K(1, [6.6, 1.48, 2.35], [7.02, 1.14, 1.95], 30),
  ], { dof: { focus: 1.0, range: 0.7, max: 0.016 }, grade: G.dawn, exposure: 1.02 }),

  S("B031", at("But her vision"), at("She understood"), "industrial", "Pull back · the desk", "But her vision went beyond numbers.", [
    K(0, [6.3, 1.55, 2.9], [7.0, 1.05, 2.0], 36),
    K(1, [5.8, 1.9, 3.6], [7.0, 1.05, 2.0], 40),
  ], { dof: DOF_ROOM, grade: G.dawn, exposure: 1.0, ease: "out" }),

  S("B032", at("She understood"), at("It was an extraordinary"), "industrial", "Insert · symbols", "A machine manipulating symbols, not only numbers.", [
    K(0, [6.7, 1.5, 2.3], [7.0, 1.24, 2.0], 26),
    K(1, [6.8, 1.46, 2.24], [7.0, 1.22, 2.0], 24),
  ], { dof: { focus: 0.4, range: 0.26, max: 0.019 }, grade: G.dawn, exposure: 1.05, bloom: 0.3 }),

  S("B033", at("It was an extraordinary"), at("The computer age"), "industrial", "Rise · the hall again", "An extraordinary prediction, a century early.", [
    K(0, [6.6, 1.6, 2.7], [6.0, 1.5, 0.0], 40),
    K(1, [3.0, 2.6, 3.6], [0.0, 2.4, -6.0], 50),
  ], { dof: DOF_ROOM, grade: G.brass, exposure: 0.98, ease: "io", bloom: 0.32 }),

  S("B034", at("The computer age"), at("But its blueprint"), "industrial", "Wide · the hall", "The computer age was still decades away.", [
    K(0, [1.0, 2.6, 4.0], [0.0, 2.2, -6.0], 50),
    K(1, [-0.6, 3.0, 5.0], [0.0, 2.0, -6.0], 50),
  ], { dof: DOF_ROOM, grade: G.brass, exposure: 0.96, ease: "io", bloom: 0.3 }),

  S("B035", at("But its blueprint"), at("By the late"), "industrial", "Whip · to the world", "Its blueprint was already taking shape.", [
    K(0, [-1.0, 2.8, 4.2], [0.0, 2.0, -6.0], 46),
    K(1, [-2.4, 3.2, 5.6], [0.0, 1.8, -6.0], 48),
  ], { grade: G.brass, exposure: 0.94, whipOut: 0.4, fadeOut: 0.3 }),

  /* ============ CH 5 — computers learn to process information ============ */
  S("B036", at("By the late"), at("Governments needed"), "lab", "Reveal · the ledger hall", "An age drowning in records: population, business, paperwork.", [
    K(0, [-7.6, 3.2, 6.4], [0, 1.8, -3.0], 44),
    K(1, [-6.0, 2.6, 4.6], [0, 1.7, -3.0], 42),
  ], { dof: DOF_ROOM, grade: G.night, exposure: 1.0, bloom: 0.36, ease: "io" }),

  S("B037", at("Governments needed"), at("Businesses needed"), "lab", "Insert · census sheets", "Governments counting populations by hand.", [
    K(0, [1.6, 1.15, -0.85], [2.6, 0.95, -1.35], 32),
    K(1, [1.9, 1.1, -1.0], [2.6, 0.95, -1.35], 30),
  ], { dof: { focus: 0.9, range: 0.5, max: 0.017 }, grade: G.night, exposure: 1.02 }),

  S("B038", at("Businesses needed"), at("And the United States"), "lab", "Medium · the clerks", "Businesses managing records that would not stop growing.", [
    K(0, [-1.2, 1.5, 1.6], [-0.4, 1.35, -0.4], 36),
    K(1, [-0.8, 1.45, 1.2], [-0.4, 1.34, -0.4], 34),
  ], { dof: { focus: 2.0, range: 1.4, max: 0.014 }, grade: G.night, exposure: 1.0 }),

  S("B039", at("And the United States"), at("Its 1890 census"), "lab", "Overhead · the stacks", "One country, one enormous problem of counting.", [
    K(0, [2.4, 3.4, 1.4], [1.0, 1.2, -1.2], 40),
    K(1, [2.0, 3.0, 0.9], [1.0, 1.2, -1.2], 38),
  ], { dof: DOF_ROOM, grade: G.night, exposure: 1.0, ease: "io" }),

  S("B040", at("Its 1890 census"), at("Counting and processing"), "lab", "Macro · the paper", "1890: a census that could not be counted by hand in time.", [
    K(0, [1.75, 1.62, -0.55], [2.2, 1.34, -1.1], 30),
    K(1, [1.85, 1.5, -0.72], [2.2, 1.32, -1.1], 28),
  ], { dof: { focus: 0.7, range: 0.45, max: 0.018 }, grade: G.night, exposure: 1.03, title: "1890 · the census" }),

  S("B041", at("Counting and processing"), at("Enter Herman"), "lab", "Pull back · the room", "Counting all of it by hand would take years.", [
    K(0, [1.4, 1.9, 0.6], [2.0, 1.3, -1.4], 42),
    K(1, [0.4, 2.5, 2.4], [1.6, 1.2, -1.6], 46),
  ], { dof: DOF_ROOM, grade: G.night, exposure: 0.98, ease: "out" }),

  S("B042", at("Enter Herman"), at("He developed an"), "lab", "Reveal · Hollerith's press", "Enter Herman Hollerith, with a desk-sized reading press.", [
    K(0, [5.0, 1.75, 0.6], [6.0, 1.0, -1.0], 36),
    K(1, [5.5, 1.55, 0.2], [6.0, 1.0, -1.0], 34),
  ], { dof: { focus: 1.6, range: 1.1, max: 0.015 }, grade: G.night, exposure: 1.02, bloom: 0.32, title: "Herman Hollerith" }),

  S("B043", at("He developed an"), at("Machines could read"), "lab", "Macro · pins and cards", "A card goes in; spring-loaded pins find the holes.", [
    K(0, [5.82, 1.12, -0.7], [6.02, 1.0, -1.02], 28),
    K(1, [5.88, 1.09, -0.78], [6.02, 1.0, -1.02], 26),
  ], { dof: { focus: 0.42, range: 0.28, max: 0.019 }, grade: G.night, exposure: 1.05, bloom: 0.28 }),

  S("B044", at("Machines could read"), at("It was a major step"), "lab", "Insert · the counters", "Where the pins close a circuit, a counter steps forward.", [
    K(0, [6.22, 1.2, -0.95], [6.34, 1.08, -1.15], 24),
    K(1, [6.24, 1.17, -1.0], [6.34, 1.07, -1.15], 22),
  ], { dof: { focus: 0.3, range: 0.2, max: 0.02 }, grade: G.night, exposure: 1.06, bloom: 0.3 }),

  S("B045", at("It was a major step"), at("But there was another"), "lab", "Pull back · the hall", "Information processing, automated: a major step.", [
    K(0, [5.6, 1.7, 0.8], [4.0, 1.3, -1.4], 42),
    K(1, [3.4, 2.4, 3.0], [2.0, 1.2, -1.6], 48),
  ], { dof: DOF_ROOM, grade: G.night, exposure: 1.0, ease: "out" }),

  S("B046", at("But there was another"), at("What exactly is"), "lab", "Close · a machine?", "But there was another question.", [
    K(0, [2.6, 1.8, 0.4], [2.0, 1.4, -1.2], 34),
    K(1, [2.3, 1.7, 0.1], [2.0, 1.4, -1.2], 32),
  ], { dof: { focus: 1.4, range: 0.9, max: 0.015 }, grade: G.night, exposure: 0.96 }),

  S("B047", at("What exactly is"), at("In 1936"), "lab", "Whip · to the blackboard", "What exactly is a computer?", [
    K(0, [2.2, 1.7, 0.2], [-3.0, 1.6, -0.4], 40),
    K(1, [-2.2, 1.6, 1.0], [-4.6, 1.5, -0.8], 38),
  ], { grade: G.night, exposure: 0.98, whipOut: 0.4, ease: "out", title: "What is a computer?" }),

  S("B048", at("In 1936"), at("It wasn't a physical"), "lab", "Reveal · Turing's tape", "1936: Alan Turing describes a machine made of symbols and rules.", [
    K(0, [-3.9, 2.0, 1.9], [-5.6, 1.55, -0.6], 42),
    K(1, [-4.7, 1.72, 1.0], [-5.6, 1.55, -0.58], 36),
  ], { dof: { focus: 2.2, range: 1.6, max: 0.013 }, grade: G.night, exposure: 1.04, bloom: 0.36, title: "1936 · Alan Turing" }),

  S("B049", at("It wasn't a physical"), at("It was a theoretical"), "lab", "Macro · the tape", "Not a physical computer — a tape, a head, a set of rules.", [
    K(0, [-5.05, 1.52, -0.2], [-5.6, 1.46, -0.56], 26),
    K(1, [-5.2, 1.5, -0.3], [-5.6, 1.45, -0.56], 24),
  ], { dof: { focus: 0.4, range: 0.26, max: 0.019 }, grade: G.night, exposure: 1.06, bloom: 0.3 }),

  S("B050", at("It was a theoretical"), at("But it helped"), "lab", "Tilt · the model", "A theoretical model, drawn in chalk, not built.", [
    K(0, [-4.95, 1.6, 0.3], [-5.55, 1.5, -0.56], 34),
    K(1, [-4.75, 1.66, 0.6], [-5.55, 1.5, -0.56], 32),
  ], { dof: { focus: 1.2, range: 0.8, max: 0.015 }, grade: G.night, exposure: 1.02 }),

  S("B051", at("But it helped"), at("And as the world"), "lab", "Pull back · the foundations", "But it gave computing its mathematical foundations.", [
    K(0, [-4.6, 1.7, 1.0], [-3.6, 1.5, -1.2], 42),
    K(1, [-3.0, 2.2, 2.4], [-1.6, 1.4, -1.6], 46),
  ], { dof: DOF_ROOM, grade: G.night, exposure: 1.0, ease: "out" }),

  S("B052", at("And as the world"), hs("During the 1930s"), "lab", "Wide · gathering storm", "And the world moved toward another global conflict.", [
    K(0, [-2.0, 2.4, 3.2], [0.0, 1.6, -2.4], 48),
    K(1, [-0.8, 2.8, 4.4], [0.0, 1.5, -2.6], 50),
  ], { dof: DOF_ROOM, grade: G.night, exposure: 0.92, ease: "io", bloom: 0.28 }),

  /* ============ CH 6 — the electronic revolution ============ */
  S("B053", hs("During the 1930s"), at("In 1941"), "lab", "Reveal · the relay room", "1930s–40s: machines grow more capable, room by room.", [
    K(0, [3.0, 2.6, 5.6], [6.0, 1.8, -0.5], 46),
    K(1, [4.4, 2.0, 3.4], [6.0, 1.7, -0.5], 44),
  ], { dof: DOF_ROOM, grade: G.night, exposure: 1.0, bloom: 0.36, ease: "io" }),

  S("B054", at("In 1941"), at("Then came Colossus"), "lab", "Macro · relays", "1941: the Z3, adding with electromechanical relays.", [
    K(0, [5.35, 1.55, -0.1], [6.0, 1.5, -0.5], 30),
    K(1, [5.6, 1.5, -0.22], [6.0, 1.48, -0.5], 28),
  ], { dof: { focus: 0.8, range: 0.5, max: 0.017 }, grade: G.night, exposure: 1.04, title: "1941 · Konrad Zuse's Z3" }),

  S("B055", at("Then came Colossus"), at("Built in Britain"), "lab", "Whip · to the racks", "Then came Colossus.", [
    K(0, [6.4, 1.9, 0.6], [5.2, 1.6, -1.4], 40),
    K(1, [4.2, 2.4, 2.0], [3.0, 1.6, -2.0], 44),
  ], { grade: G.night, exposure: 0.98, whipOut: 0.45, ease: "out" }),

  S("B056", at("Built in Britain"), at("It was specialized"), "lab", "Reveal · Colossus", "1944: Colossus, electronic, built to break Lorenz traffic.", [
    K(0, [1.2, 2.4, 4.6], [-1.0, 1.8, -3.0], 46),
    K(1, [0.0, 2.0, 3.0], [-1.0, 1.7, -3.0], 44),
  ], { dof: DOF_ROOM, grade: G.night, exposure: 1.02, bloom: 0.4, ease: "io", title: "1944 · Colossus" }),

  S("B057", at("It was specialized"), at("And then came one"), "lab", "Macro · valves", "Specialized, but proof of what electronics could do.", [
    K(0, [-0.6, 1.9, 1.2], [-1.2, 1.7, -2.6], 36),
    K(1, [-0.9, 1.8, 0.6], [-1.2, 1.68, -2.6], 34),
  ], { dof: { focus: 2.0, range: 1.2, max: 0.014 }, grade: G.night, exposure: 1.04 }),

  S("B058", at("And then came one"), at("ENIAC"), "lab", "Whip · the hall", "And then came one of the most famous machines in history.", [
    K(0, [1.6, 2.4, 4.2], [1.2, 1.7, -3.0], 46),
    K(1, [0.6, 1.9, 1.6], [0.4, 1.6, -3.6], 48),
  ], { grade: G.night, exposure: 0.98, whipOut: 0.5, ease: "out" }),

  S("B059", at("ENIAC"), at("Completed in 1945"), "lab", "Reveal · ENIAC", "ENIAC. The word itself, and then the wall of panels.", [
    K(0, [0.2, 1.8, 2.4], [0.0, 1.6, -3.6], 52),
    K(1, [0.1, 1.8, 0.9], [0.0, 1.6, -3.8], 52),
  ], { dof: { focus: 5.5, range: 4.5, max: 0.01 }, grade: G.night, exposure: 1.0, bloom: 0.44, title: "ENIAC" }),

  S("B060", at("Completed in 1945"), at("It contained around"), "lab", "Tilt · the panels", "1946: an enormous electronic general-purpose computer.", [
    K(0, [-2.2, 1.85, 1.0], [-3.4, 1.65, -3.4], 44),
    K(1, [-2.9, 2.05, 0.4], [-3.7, 1.7, -3.2], 44),
  ], { dof: DOF_ROOM, grade: G.night, exposure: 1.02, title: "1945 · ENIAC" }),

  S("B061", at("It contained around"), at("It occupied a huge"), "lab", "Macro · 18,000 tubes", "Eighteen thousand vacuum tubes, each with a warm orange filament.", [
    K(0, [-2.36, 1.66, -1.9], [-2.5, 1.62, -2.9], 30),
    K(1, [-2.42, 1.64, -2.12], [-2.5, 1.62, -2.95], 27),
  ], { dof: { focus: 0.5, range: 0.3, max: 0.019 }, grade: G.night, exposure: 1.05, bloom: 0.4 }),

  S("B062", at("It occupied a huge"), at("And it generated"), "lab", "Crane · the room", "It occupied a whole room.", [
    K(0, [-3.6, 1.9, 0.6], [-1.2, 1.6, -3.4], 48),
    K(1, [-1.2, 3.9, 1.8], [-0.4, 1.4, -3.6], 52),
  ], { dof: DOF_ROOM, grade: G.night, exposure: 0.98, ease: "io" }),

  S("B063", at("And it generated"), at("Programming it was not"), "lab", "Overhead · the heat", "So much heat that operators worked around the machinery.", [
    K(0, [-1.8, 3.8, 1.2], [-0.6, 1.4, -3.6], 50),
    K(1, [0.8, 3.3, 0.8], [-0.4, 1.4, -3.8], 50),
  ], { dof: DOF_ROOM, grade: G.night, exposure: 1.0, ease: "io", bloom: 0.38 }),

  S("B064", at("Programming it was not"), at("Initially, operators"), "lab", "Medium · the programmers", "Programming it was not like typing a command.", [
    K(0, [-1.5, 1.6, 0.2], [-0.9, 1.42, -2.9], 38),
    K(1, [-1.8, 1.55, -0.2], [-1.0, 1.42, -2.9], 36),
  ], { dof: { focus: 2.2, range: 1.5, max: 0.014 }, grade: G.night, exposure: 1.02 }),

  S("B065", at("Initially, operators"), at("Imagine changing"), "lab", "Macro · patch cables", "Operators configured cables and switches to change the program.", [
    K(0, [-2.15, 1.5, -2.05], [-2.3, 1.34, -2.9], 28),
    K(1, [-2.2, 1.46, -2.2], [-2.32, 1.32, -2.9], 26),
  ], { dof: { focus: 0.45, range: 0.3, max: 0.019 }, grade: G.night, exposure: 1.05, bloom: 0.3 }),

  S("B066", at("Imagine changing"), at("That was computing"), "lab", "Pull back · the room", "Imagine rewiring your whole living room to change an app.", [
    K(0, [-2.4, 1.7, -0.9], [-1.4, 1.5, -3.2], 42),
    K(1, [-0.6, 2.5, 1.6], [-0.9, 1.5, -3.4], 48),
  ], { dof: DOF_ROOM, grade: G.night, exposure: 1.0, ease: "out" }),

  S("B067", at("That was computing"), at("And an important part"), "lab", "Wide · the era", "That was computing in the ENIAC era.", [
    K(0, [-0.8, 2.6, 1.4], [-0.4, 1.6, -3.4], 50),
    K(1, [1.2, 3.0, 2.2], [-0.2, 1.5, -3.6], 50),
  ], { dof: DOF_ROOM, grade: G.night, exposure: 0.96, ease: "io" }),

  S("B068", at("And an important part"), at("Women were among"), "lab", "Close · the operators", "An important part of this story is often overlooked.", [
    K(0, [-1.15, 1.55, -0.4], [-0.6, 1.44, -2.9], 34),
    K(1, [-1.0, 1.52, -0.65], [-0.6, 1.43, -2.9], 32),
  ], { dof: { focus: 1.2, range: 0.8, max: 0.016 }, grade: G.night, exposure: 1.04 }),

  S("B069", at("Women were among"), at("They developed"), "lab", "Medium · the programmers", "Women were among ENIAC's first programmers.", [
    K(0, [-0.95, 1.5, -0.7], [-0.5, 1.42, -2.8], 32),
    K(1, [-0.8, 1.48, -0.95], [-0.5, 1.42, -2.8], 30),
  ], { dof: { focus: 0.9, range: 0.6, max: 0.017 }, grade: G.night, exposure: 1.05, title: "the first programmers" }),

  S("B070", at("They developed"), at("Their work was"), "lab", "Insert · the diagram", "They wrote the programs that made the machine useful.", [
    K(0, [-1.3, 1.66, -0.9], [-0.8, 1.5, -2.8], 30),
    K(1, [-1.2, 1.64, -1.1], [-0.8, 1.5, -2.8], 28),
  ], { dof: { focus: 0.6, range: 0.4, max: 0.018 }, grade: G.night, exposure: 1.04, bloom: 0.3 }),

  S("B071", at("Their work was"), at("But engineers still"), "lab", "Pull back · the era", "Their work was essential to the early history of software.", [
    K(0, [-1.2, 1.7, -0.2], [-0.2, 1.55, -3.4], 44),
    K(1, [0.8, 2.4, 1.8], [0.2, 1.5, -3.4], 48),
  ], { dof: DOF_ROOM, grade: G.night, exposure: 1.0, ease: "out" }),

  S("B072", at("But engineers still"), at("The next breakthrough", 1), "lab", "Whip · to the bench", "Engineers wanted computers to be easier to program.", [
    K(0, [0.8, 2.4, 1.8], [-4.0, 1.4, 1.8], 44),
    K(1, [-4.6, 1.7, 2.4], [-6.0, 1.2, 1.6], 40),
  ], { grade: G.night, exposure: 1.0, whipOut: 0.45, ease: "out", title: "make it easier to program" }),

  S("B073", at("The next breakthrough", 1), at("Instead of configuring"), "lab", "Reveal · stored programs", "The next breakthrough: the stored-program concept.", [
    K(0, [-3.9, 1.85, 3.4], [-6.05, 1.15, 1.75], 40),
    K(1, [-4.6, 1.62, 2.9], [-6.02, 1.12, 1.8], 36),
  ], { dof: { focus: 2.0, range: 1.4, max: 0.014 }, grade: G.night, exposure: 1.04, bloom: 0.36, title: "the stored program" }),

  S("B074", at("Instead of configuring"), at("In 1948"), "lab", "Macro · the tape", "Instructions could live in memory, alongside the data.", [
    K(0, [-4.75, 1.85, 3.5], [-6.05, 1.24, 1.6], 40),
    K(1, [-5.15, 1.62, 3.1], [-6.05, 1.22, 1.62], 36),
  ], { dof: { focus: 0.4, range: 0.26, max: 0.019 }, grade: G.night, exposure: 1.06, bloom: 0.3 }),

  S("B075", at("In 1948"), at("And in 1949"), "lab", "Wide · the small machine", "1948: a small machine runs a stored program.", [
    K(0, [-4.0, 2.0, 4.0], [-6.05, 1.2, 1.5], 44),
    K(1, [-4.9, 1.68, 3.2], [-6.05, 1.16, 1.55], 40),
  ], { grade: G.night, exposure: 1.02, ease: "io", title: "1948 · the Manchester Baby" }),

  S("B076", at("And in 1949"), at("This was a turning"), "lab", "Close · the CRT", "1949: EDSAC enters regular operation.", [
    K(0, [-5.3, 1.55, 2.8], [-6.12, 1.28, 1.66], 32),
    K(1, [-5.5, 1.48, 2.6], [-6.12, 1.27, 1.66], 28),
  ], { dof: { focus: 0.5, range: 0.34, max: 0.018 }, grade: G.night, exposure: 1.05, bloom: 0.42, title: "1949 · EDSAC" }),

  S("B077", at("This was a turning"), at("A computer could now"), "lab", "Pull back · the bench", "A turning point, quietly made at a bench.", [
    K(0, [-6.5, 1.95, 4.1], [-6.0, 1.25, 1.5], 44),
    K(1, [-5.3, 2.45, 5.0], [-5.6, 1.2, 1.3], 48),
  ], { dof: DOF_ROOM, grade: G.night, exposure: 1.0, ease: "out" }),

  S("B078", at("A computer could now"), at("The foundations of modern"), "lab", "Macro · memory", "A computer could now store instructions and execute them.", [
    K(0, [-5.62, 1.44, 2.24], [-6.14, 1.31, 1.68], 26),
    K(1, [-5.74, 1.4, 2.12], [-6.14, 1.3, 1.68], 22),
  ], { dof: { focus: 0.34, range: 0.22, max: 0.02 }, grade: G.night, exposure: 1.06, bloom: 0.34 }),

  S("B079", at("The foundations of modern"), hs("Early electronic"), "lab", "Wide · foundations", "The foundations of modern software were becoming real.", [
    K(0, [-4.4, 1.8, 3.6], [-5.6, 1.2, 1.5], 46),
    K(1, [-2.6, 2.5, 5.4], [-5.0, 1.15, 1.2], 48),
  ], { dof: DOF_ROOM, grade: G.night, exposure: 0.98, ease: "io" }),

  /* ============ CH 7 — from enormous machines to tiny chips ============ */
  S("B080", hs("Early electronic"), at("These devices controlled"), "macro", "Reveal · the tube", "Early computers leaned on vacuum tubes.", [
    K(0, [-1.2, 2.1, 3.6], [-4.6, 1.45, -2.0], 40),
    K(1, [-2.6, 1.85, 1.9], [-4.6, 1.45, -2.0], 38),
  ], { dof: { focus: 3.4, range: 2.4, max: 0.012 }, grade: G.night, exposure: 1.02, bloom: 0.46, ease: "io" }),

  S("B081", at("These devices controlled"), at("Imagine building an"), "macro", "Macro · filament", "Glass, vacuum, and a filament: a switch you can see.", [
    K(0, [-3.5, 1.72, 0.55], [-4.6, 1.55, -1.98], 30),
    K(1, [-3.7, 1.66, 0.2], [-4.6, 1.55, -1.98], 27),
  ], { dof: { focus: 0.9, range: 0.55, max: 0.017 }, grade: G.night, exposure: 1.05, bloom: 0.5 }),

  S("B082", at("Imagine building an"), at("Not exactly convenient"), "macro", "Pull back · the plinth", "Bulky, hot, power-hungry, and prone to failing.", [
    K(0, [-3.2, 1.8, 1.1], [-4.6, 1.4, -2.0], 36),
    K(1, [-1.0, 2.4, 3.4], [-4.6, 1.3, -2.0], 42),
  ], { dof: { focus: 4.0, range: 3.0, max: 0.011 }, grade: G.night, exposure: 1.0, ease: "out" }),

  S("B083", at("Not exactly convenient"), at("Then came the transistor"), "macro", "Wide · thousands of bulbs", "An entire computer built from thousands of glass bulbs.", [
    K(0, [-3.0, 2.4, 2.8], [-2.4, 1.5, -3.2], 46),
    K(1, [-1.0, 2.7, 3.4], [-2.0, 1.4, -3.2], 46),
  ], { dof: { focus: 7, range: 5, max: 0.009 }, grade: G.night, exposure: 0.98, ease: "io" }),

  S("B084", at("Then came the transistor"), at("In December 1947"), "macro", "Reveal · the transistor", "Then came the transistor.", [
    K(0, [0.25, 1.7, 1.3], [-1.5, 1.32, -2.0], 40),
    K(1, [-1.15, 1.45, 0.15], [-1.5, 1.3, -2.0], 32),
  ], { dof: { focus: 2.6, range: 1.8, max: 0.013 }, grade: G.night, exposure: 1.02, bloom: 0.4, ease: "io", title: "the transistor" }),

  S("B085", at("In December 1947"), at("A transistor could"), "macro", "Macro · point contact", "December 1947: Bardeen and Brattain's point-contact transistor.", [
    K(0, [-0.72, 1.6, -0.55], [-1.5, 1.36, -1.98], 30),
    K(1, [-0.95, 1.55, -0.78], [-1.5, 1.35, -1.98], 27),
  ], { dof: { focus: 1.1, range: 0.7, max: 0.016 }, grade: G.night, exposure: 0.94, bloom: 0.26, bloomThr: 1.15, title: "1947 · Bell Labs" }),

  S("B086", at("A transistor could"), at("It was smaller"), "macro", "Insert · the junction", "A solid-state device, doing what a tube did — in miniature.", [
    K(0, [-1.24, 1.5, -1.05], [-1.5, 1.42, -1.99], 20),
    K(1, [-1.31, 1.49, -1.16], [-1.5, 1.415, -1.99], 16),
  ], { dof: { focus: 0.55, range: 0.4, max: 0.02 }, grade: G.night, exposure: 0.92, bloom: 0.24, bloomThr: 1.2 }),

  S("B087", at("It was smaller"), at("And it would transform"), "macro", "Pull back · comparison", "Smaller, more reliable, more efficient than any tube.", [
    K(0, [-1.4, 1.5, 0.1], [-1.5, 1.2, -1.95], 32),
    K(1, [0.6, 2.1, 2.0], [-2.2, 1.3, -2.2], 42),
  ], { dof: { focus: 3.0, range: 2.2, max: 0.012 }, grade: G.night, exposure: 1.01, ease: "out" }),

  S("B088", at("And it would transform"), at("But engineers wanted"), "macro", "Orbit · the gallery", "And it would transform electronics.", [
    K(0, [0.4, 1.9, 1.8], [0.0, 1.3, -2.2], 44),
    K(1, [2.2, 2.0, 1.4], [1.0, 1.2, -2.2], 44),
  ], { dof: { focus: 6, range: 4.5, max: 0.01 }, grade: G.night, exposure: 1.0, ease: "io", bloom: 0.38 }),

  S("B089", at("But engineers wanted"), at("In 1958"), "macro", "Whip · to the die", "But engineers wanted to shrink computers further.", [
    K(0, [2.4, 1.7, 0.9], [1.5, 1.15, -2.0], 40),
    K(1, [1.9, 1.5, 0.1], [1.5, 1.1, -2.0], 38),
  ], { grade: G.night, exposure: 1.0, whipOut: 0.4, ease: "out" }),

  S("B090", at("In 1958"), at("In 1959"), "macro", "Macro · the first IC", "1958: Jack Kilby's early integrated circuit.", [
    K(0, [2.05, 1.5, -0.62], [1.5, 1.13, -1.98], 28),
    K(1, [1.86, 1.42, -0.86], [1.5, 1.13, -1.98], 26),
  ], { dof: { focus: 1.2, range: 0.8, max: 0.016 }, grade: G.night, exposure: 1.04, bloom: 0.4, title: "1958 · the integrated circuit" }),

  S("B091", at("In 1959"), at("Instead of assembling"), "macro", "Rise · the die", "1959: Noyce's monolithic design on a slab of silicon.", [
    K(0, [1.9, 1.36, -0.92], [1.5, 1.13, -1.98], 24),
    K(1, [1.72, 1.86, -0.72], [1.5, 1.16, -1.98], 30),
  ], { dof: { focus: 1.4, range: 0.9, max: 0.015 }, grade: G.night, exposure: 1.03, ease: "io", title: "1959 · monolithic" }),

  S("B092", at("Instead of assembling"), at("Now imagine shrinking"), "macro", "Macro · circuits", "Many components, etched together instead of wired apart.", [
    K(0, [1.8, 1.28, -1.12], [1.5, 1.13, -1.98], 22),
    K(1, [1.74, 1.24, -1.3], [1.5, 1.13, -1.98], 19),
  ], { dof: { focus: 0.6, range: 0.42, max: 0.02 }, grade: G.night, exposure: 1.05, bloom: 0.4 }),

  S("B093", at("Now imagine shrinking"), at("That was the revolution"), "macro", "Orbit · the wafer", "A whole electronic system, shrunk onto a chip.", [
    K(0, [0.9, 1.9, 3.2], [-0.2, 1.3, 1.6], 38),
    K(1, [-1.4, 1.7, 3.0], [-0.2, 1.32, 1.6], 38),
  ], { dof: { focus: 2.4, range: 1.8, max: 0.013 }, grade: G.night, exposure: 1.04, ease: "io", bloom: 0.38 }),

  S("B094", at("That was the revolution"), at("And it kept accelerating"), "macro", "Macro · the wafer", "That was the revolution: hundreds of dies on one disc.", [
    K(0, [0.28, 1.72, 2.68], [-0.2, 1.36, 1.6], 30),
    K(1, [0.02, 1.6, 2.34], [-0.2, 1.36, 1.6], 27),
  ], { dof: { focus: 1.0, range: 0.7, max: 0.017 }, grade: G.night, exposure: 1.05, bloom: 0.42 }),

  S("B095", at("And it kept accelerating"), at("In 1971"), "macro", "Pull back · accelerating", "And it kept accelerating.", [
    K(0, [-0.2, 1.8, 2.9], [-0.2, 1.34, 1.6], 40),
    K(1, [2.3, 2.5, 4.2], [0.3, 1.25, -1.6], 46),
  ], { dof: { focus: 4.5, range: 3.4, max: 0.011 }, grade: G.night, exposure: 1.0, ease: "out" }),

  S("B096", at("In 1971"), at("It placed the central"), "macro", "Reveal · the 4004", "1971: the Intel 4004, a CPU on a single chip.", [
    K(0, [6.4, 1.95, 0.9], [4.6, 1.1, -2.0], 38),
    K(1, [5.55, 1.62, -0.55], [4.6, 1.08, -2.0], 30),
  ], { dof: { focus: 2.2, range: 1.5, max: 0.014 }, grade: G.night, exposure: 1.0, bloom: 0.3, title: "1971 · the microprocessor" }),

  S("B097", at("It placed the central"), at("A machine that once"), "macro", "Macro · the die", "The whole central processing unit, on one piece of silicon.", [
    K(0, [5.9, 1.8, -0.05], [4.6, 1.1, -1.98], 26),
    K(1, [5.5, 1.62, -0.5], [4.6, 1.09, -1.98], 22),
  ], { dof: { focus: 0.75, range: 0.5, max: 0.018 }, grade: G.night, exposure: 0.98, bloom: 0.3, bloomThr: 1.15 }),

  S("B098", at("A machine that once"), at("The computer was becoming"), "macro", "Pull back · a fingertip", "A room-sized machine's brain, smaller than a fingertip.", [
    K(0, [5.6, 1.66, -0.45], [4.6, 1.1, -1.98], 26),
    K(1, [5.5, 2.4, 2.4], [4.2, 1.1, -1.8], 44),
  ], { dof: { focus: 3.4, range: 2.6, max: 0.012 }, grade: G.night, exposure: 1.01, ease: "out" }),

  S("B099", at("The computer was becoming"), at("In 1975"), "macro", "Wide · the gallery", "The computer was becoming personal.", [
    K(0, [5.4, 2.6, 3.2], [3.6, 1.15, -1.9], 44),
    K(1, [2.4, 3.1, 7.2], [0.0, 1.25, -2.1], 46),
  ], { dof: { focus: 9, range: 7, max: 0.008 }, grade: G.night, exposure: 1.02, ease: "io", fadeOut: 0.5 }),
];
