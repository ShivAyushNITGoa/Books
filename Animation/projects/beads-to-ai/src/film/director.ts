/**
 * THE SHOT LIST — the film, as data.
 *
 * One row per shot: [id, t0, t1, world, type, note, camera keys, optics].
 * Every boundary is authored from the narration's word timings (audio/words.json),
 * never from an even division of the runtime: a cut lands on the word that changes
 * the subject. `vo` records the narration line the shot answers, so the frame audit
 * can check picture against speech.
 *
 * Structure of the film (see docs/SHOT_LIST.md):
 *   CH 0  cold open           0:00      "Imagine holding a computer in your hand"
 *   CH 1  the strange machine the Antikythera
 *   CH 2  the first computers  the abacus, counting boards
 *   CH 3  mechanical age       Napier … Leibniz
 *   CH 4  programmable         Jacquard, Babbage, Lovelace
 *   CH 5  information          Hollerith, Turing
 *   CH 6  electronic           Z3, Colossus, ENIAC, stored program
 *   CH 7  chips                tube, transistor, IC, 4004
 *   CH 8  personal             Altair, Apple II, IBM PC, Macintosh
 *   CH 9  connected            ARPANET, TCP/IP, the Web, phones
 *   CH 10 intelligence         Turing test, Dartmouth, winters, AlexNet, Transformer
 *   CH 11 coda                 back to the beads
 */
import { FILM } from "./util";
import { Shot, shotAt as pick, validateShots, K, S } from "./types";
import { SHOTS_V1 } from "./director.v1";
void SHOTS_V1;

/** v2 film length; set by the timing of the last shot */
export const DURATION = 90;

/**
 * TEMPORARY test shots for the new worlds while the full list is authored.
 * Each entry is replaced by the real, narration-timed shot; keeping them in the
 * same array means the app, the capture tool and the audio all exercise the
 * same code path from the first frame.
 */
const TEST: Shot[] = [
  S("T01", 0, 45, "mech", "Medium", "probe: mech room", [K(0, [1.2, 1.45, 1.1], [0, 0.98, -1.6], 40), K(1, [0.2, 1.3, 0.35], [-0.2, 1.02, -1.7], 36)], {
    dof: { focus: 0.72, range: 0.3, max: 0.016 }, exposure: 1.1,
  }),
  S("T02", 45, 60, "industrial", "Wide", "probe: industrial hall", [K(0, [0.4, 2.6, 7.5], [-2.6, 1.4, -3.0], 42), K(1, [-0.8, 2.2, 5.2], [-3.0, 1.5, -3.2], 40)], {
    dof: { focus: 9, range: 6, max: 0.008 }, exposure: 1.0,
  }),
  S("T03", 60, 75, "lab", "Wide", "probe: ENIAC room", [K(0, [-3.0, 1.7, 5.0], [0, 1.6, -2.0], 44), K(1, [-1.0, 1.8, 3.2], [0, 1.5, -3.0], 40)], {
    dof: { focus: 6, range: 4, max: 0.01 }, exposure: 1.0,
  }),
  S("T04", 75, 90, "macro", "Macro", "probe: tube macro", [K(0, [0.62, 1.42, 0.62], [0, 1.32, 0], 34), K(1, [0.45, 1.36, 0.45], [0, 1.31, 0], 30)], {
    dof: { focus: 0.85, range: 0.4, max: 0.015 }, exposure: 1.0, near: 0.01,
  }),
];
export const SHOTS: Shot[] = TEST;

/** chapter table — boundaries snap to real pauses in the narration (see docs/BEATS.md) */
export interface Chapter {
  n: number;
  title: string;
  t0: number;
  t1: number;
}
export const CHAPTERS: Chapter[] = [
  { n: 0, title: "Cold open", t0: 0, t1: 90 },
];

export const shotAt = (t: number) => pick(SHOTS, t);
export const validate = () => validateShots(SHOTS, DURATION);

FILM.duration = DURATION;
