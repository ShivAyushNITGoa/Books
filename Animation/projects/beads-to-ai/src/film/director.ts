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
import { Shot, shotAt as pick, validateShots } from "./types";
import { SHOTS_A } from "./shots/shotsA";
import { SHOTS_B } from "./shots/shotsB";
import { SHOTS_C } from "./shots/shotsC";
import { RUNTIME, CHAPTER_FT, vt, ft } from "./voices";

/** v2 film length: narration + the deliberate cold open / holds / coda */
export const DURATION = RUNTIME;

export const SHOTS: Shot[] = [...SHOTS_A, ...SHOTS_B, ...SHOTS_C];

/** chapter table — boundaries snap to real pauses in the narration (see docs/BEATS.md) */
export type Chapter = { n: number; title: string; t0: number; t1: number };
export const CHAPTERS: Chapter[] = CHAPTER_FT;

export const shotAt = (t: number) => pick(SHOTS, t);
export const validate = () => validateShots(SHOTS, DURATION);
export { vt, ft, RUNTIME };

FILM.duration = DURATION;
