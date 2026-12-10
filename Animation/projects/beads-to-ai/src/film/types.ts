import * as THREE from "three";
import { DofSpec, GradeSpec } from "./util";

export type WorldId =
  | "modern" // 0 · the phone / the hand
  | "silicon" // 0b · inside a processor
  | "corridor" // fly-through timeline
  | "agora" // A · ancient marketplace
  | "workshop" // A2 · bronze workshop, Antikythera
  | "study" // A3 · the globe / "one inventor?"
  | "sea" // A4 · Antikythera wreck, seabed
  | "mech" // B · seventeenth-century workshop
  | "industrial" // C · Jacquard, Babbage, punched cards
  | "lab" // D · relay rooms, Colossus, ENIAC
  | "macro" // E · tube → transistor → IC → CPU
  | "home" // F · Altair, Apple II, IBM PC, Macintosh
  | "network" // G · ARPANET, globe, fibre, data centres
  | "ai"; // H · GPUs, neural nets, transformers

export interface Shot {
  id: string;
  t0: number;
  t1: number;
  world: WorldId;
  /** shot type, used by the shot board and by default optics */
  type: string;
  /** one line: what this shot must communicate. Audited against in docs/AUDIT.md */
  note: string;
  /** the narration line this shot answers (for the audit and the shot board) */
  vo?: string;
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
  grade?: Partial<GradeSpec>;
  dof?: DofSpec;
  flashIn?: number;
  flashOut?: number;
  whipIn?: number;
  whipOut?: number;
  fadeIn?: number;
  fadeOut?: number;
  roll?: number;
  rollEnd?: number;
  /** optional caption override for shots with no narration (titles, dates) */
  title?: string;
}

export type CamKey = [number, number, number, number, number, number, number, number];
export type V = [number, number, number];

export const K = (u: number, p: V, l: V, fov: number): CamKey => [u, p[0], p[1], p[2], l[0], l[1], l[2], fov];

/** shot factory: keeps the list readable */
export const S = (
  id: string,
  t0: number,
  t1: number,
  world: WorldId,
  type: string,
  note: string,
  cam: CamKey[],
  o: Partial<Shot> = {},
): Shot => ({ id, t0, t1, world, type, note, cam, ...o });

export function shotAt(shots: Shot[], t: number): Shot {
  let lo = 0,
    hi = shots.length - 1;
  if (t <= shots[0].t0) return shots[0];
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (shots[mid].t0 <= t) lo = mid;
    else hi = mid - 1;
  }
  return shots[lo];
}

/** verify the list is contiguous, ordered and covers the film (used by the build) */
export function validateShots(shots: Shot[], duration: number) {
  const problems: string[] = [];
  if (Math.abs(shots[0].t0) > 1e-6) problems.push(`first shot starts at ${shots[0].t0}, not 0`);
  for (let i = 1; i < shots.length; i++) {
    if (shots[i].t0 < shots[i - 1].t1 - 1e-6) problems.push(`overlap ${shots[i - 1].id} -> ${shots[i].id}`);
    if (shots[i].t0 > shots[i - 1].t1 + 1e-6) problems.push(`gap ${shots[i - 1].id} -> ${shots[i].id}`);
  }
  const last = shots[shots.length - 1];
  if (Math.abs(last.t1 - duration) > 0.05) problems.push(`last shot ends ${last.t1}, film is ${duration}`);
  for (const s of shots) {
    if (s.t1 <= s.t0) problems.push(`zero-length shot ${s.id}`);
    if (!s.cam.length && !s.camFn) problems.push(`no camera on ${s.id}`);
    if (!s.note) problems.push(`no note on ${s.id}`);
  }
  return problems;
}

export interface ShotCtx {
  u: number;
  t0: number;
  t1: number;
  id: string;
  shot: Shot;
  /** global film time, same as the t passed to update */
  t?: number;
}

export interface World {
  scene: THREE.Scene;
  update(t: number, cam: THREE.PerspectiveCamera, ctx: ShotCtx): void;
  /** optional: keep only the given shot's props active (used by heavy worlds) */
  enter?(shot: Shot): void;
}
