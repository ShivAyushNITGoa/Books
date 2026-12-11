/**
 * Narration access: word timings, sentences, and phrase lookup used to author
 * and audit the shot list. Generated from audio/words.json + audio/script.json
 * (2 605 words / 268 sentences, 0–885.28 s, verified 1:1 aligned).
 */
import RAW_WORDS from "../../audio/words.json";
import BEATS from "./beats.json";

export interface Word {
  w: string;
  s: number;
  e: number;
  /** index of the sentence this word belongs to */
  i?: number;
}

export const WORDS: Word[] = RAW_WORDS as Word[];

export const VO_END = WORDS[WORDS.length - 1].e;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, "");

/**
 * Find the time of a word. A string pattern is a case-insensitive phrase,
 * matched against the narration one word at a time (spaces in the pattern mean
 * "the next words in sequence"), so `at("No electricity")` lands on "No".
 * A RegExp is tested against single words. Returns null when absent — the build
 * treats a null boundary as an error so no shot can silently drift.
 */
export function wordTime(pattern: string | RegExp, occurrence?: number): number | null {
  if (typeof pattern === "string" && occurrence === undefined) {
    // bare occurrence: "Punched cards#2" — disambiguates repeated phrases
    const m = /^(.*)#(\d+)$/.exec(pattern);
    if (m) return wordTime(m[1], parseInt(m[2], 10));
  }
  occurrence = occurrence ?? 0;
  if (typeof pattern === "string") {
    const parts = pattern.split(/\s+/).filter(Boolean).map((p) => p.toLowerCase().replace(/[^a-z0-9']/g, ""));
    let seen = 0;
    for (let i = 0; i + parts.length <= WORDS.length; i++) {
      let ok = true;
      for (let k = 0; k < parts.length; k++) {
        if (norm(WORDS[i + k].w) !== parts[k]) {
          ok = false;
          break;
        }
      }
      if (ok) {
        if (seen === occurrence) return WORDS[i].s;
        seen++;
      }
    }
    return null;
  }
  const re = pattern;
  let seen = 0;
  for (const w of WORDS) {
    if (re.test(w.w)) {
      if (seen === occurrence) return w.s;
      seen++;
    }
  }
  return null;
}

/** start time of a whole sentence, matched by its opening words */
export function sentenceStart(prefix: string): number | null {
  const target = prefix.split(/\s+/).map(norm);
  for (let i = 0; i + target.length <= WORDS.length; i++) {
    let ok = true;
    for (let k = 0; k < target.length; k++) {
      if (norm(WORDS[i + k].w) !== target[k]) {
        ok = false;
        break;
      }
    }
    if (ok) return WORDS[i].s;
  }
  return null;
}

/**
 * Caption text for time t: the sentence currently being spoken, wrapped to a
 * readable maximum width. Derived from the same array the director cuts on, so
 * captions can never drift from the voice.
 */
export function captionAt(t: number, maxChars = 84): string | null {
  let i = -1;
  for (let k = 0; k < WORDS.length; k++) {
    if (WORDS[k].s <= t + 0.02) i = k;
    else break;
  }
  if (i < 0) return null;
  // extend to sentence end (a gap of > 0.42 s or terminal punctuation ends it)
  let a = i;
  while (a > 0 && !/[.!?]$/.test(WORDS[a - 1].w) && WORDS[a].s - WORDS[a - 1].e < 0.42) a--;
  let b = i;
  while (b < WORDS.length - 1 && !/[.!?]$/.test(WORDS[b].w) && WORDS[b + 1].s - WORDS[b].e < 0.42) b++;
  const text = WORDS.slice(a, b + 1)
    .map((w) => w.w)
    .join(" ")
    .replace(/\s+([,.;:!?])/g, "$1");
  if (text.length <= maxChars) return text;
  // wrap into at most two lines, centred on the spoken word
  const words = WORDS.slice(a, b + 1);
  const mid = Math.floor((a + b) / 2);
  let split = mid - a;
  let best = Infinity;
  for (let k = 1; k < words.length - 1; k++) {
    const l1 = words.slice(0, k).join(" ").length;
    const l2 = words.slice(k).join(" ").length;
    const cost = Math.max(l1, l2) + Math.abs(k - split) * 2;
    if (cost < best && l1 <= maxChars && l2 <= maxChars) {
      best = cost;
      split = k;
    }
  }
  const l1 = words.slice(0, split).map((w) => w.w).join(" ");
  const l2 = words.slice(split).map((w) => w.w).join(" ");
  return `${l1}\n${l2}`.replace(/\s+([,.;:!?])/g, "$1");
}

/** words active at time t, for karaoke-free but word-accurate reveals */
export function wordsAt(t: number): Word[] {
  return WORDS.filter((w) => w.s <= t && w.e >= t);
}

/* ------------------------------------------------------------------ */
/* Film time                                                           */
/* ------------------------------------------------------------------ */
/**
 * The voice-over runs at its original recorded speed (docs/DECISIONS.md D1).
 * Film time is narration time plus a small, monotonically growing offset that is
 * introduced only in deliberate places: the cold open, and holds where a
 * mechanism completes after its sentence ends. Offsets are applied WHERE THE
 * PAUSE IS, so no word is ever moved relative to its neighbours and every
 * caption stays glued to its voice.
 */
export const OFFSETS: { at: number; add: number; why: string }[] = [
  /* cold open: the phone, the room, the title, the first breath of score */
  { at: 0, add: 10.0, why: "cold open — no narration, picture and score only" },
  /* chapter openings: a music-only beat while the new world arrives */
  { at: 3.59, add: 5.0, why: "the sea: establish the wreck site before it is described" },
  { at: 11.4, add: 7.0, why: "CH1 — the workshop and the mechanism before 'more than 2,000 years ago'" },
  { at: 41.16, add: 7.5, why: "CH2 — harbour crane over the town before the merchant" },
  { at: 64.33, add: 0.9, why: "the abacus finishes its add" },
  { at: 66.78, add: 0.9, why: "the abacus finishes its subtract" },
  { at: 126.75, add: 6.5, why: "CH3 — the 17th-century workshop before Napier" },
  { at: 207.83, add: 6.5, why: "CH4 — the Jacquard mill before the loom is named" },
  { at: 232.24, add: 5.0, why: "the loom changes pattern after 'a different task'" },
  { at: 288.62, add: 5.0, why: "the Difference Engine's carry completes after 'never built'" },
  { at: 321.07, add: 6.0, why: "CH5 — the tabulating room before the census" },
  { at: 373.77, add: 6.5, why: "CH6 — the relay laboratory before the 1930s" },
  { at: 428.06, add: 4.5, why: "the ENIAC plugboard is rewired after 'rewiring your entire living room'" },
  { at: 475.42, add: 6.0, why: "CH7 — the vacuum-tube macro before the tubes" },
  { at: 490.21, add: 4.0, why: "the transistor switches for the first time after 'then came the transistor'" },
  { at: 554.91, add: 6.0, why: "CH8 — the hobbyist's bench before the Altair" },
  { at: 604.19, add: 6.0, why: "CH9 — the computer room and the globe before ARPANET" },
  { at: 698.27, add: 6.0, why: "CH10 — the data hall before the idea of intelligent machines" },
  { at: 772.15, add: 4.5, why: "the network trains after 'a major milestone'" },
  { at: 817.39, add: 7.0, why: "CH11 — the recap ride before 'so let's return'" },
  { at: 885.28, add: 30.0, why: "coda — the film resolves from the machine back to the hand and the beads" },
];
export const RUNTIME = VO_END + OFFSETS.reduce((a, o) => a + o.add, 0);

/** narration time (VO clock) -> film time */
export function ft(vo: number) {
  let s = 0;
  for (const o of OFFSETS) if (vo >= o.at - 1e-9) s += o.add;
  return vo + s;
}
/**
 * film time -> narration time (used by captions and the world reactions).
 * Outside a hold the map is 1:1; inside a hold (the music-only window just
 * before a word) narration freezes on the word it precedes, so a caption never
 * appears before its line is spoken and never drifts afterwards.
 */
export function vt(film: number) {
  let cum = 0;
  for (const o of OFFSETS) {
    const holdStart = o.at + cum;
    const holdEnd = holdStart + o.add;
    if (film < holdStart) return Math.max(0, Math.min(VO_END, film - cum));
    if (film < holdEnd) return Math.max(0, Math.min(VO_END, o.at));
    cum += o.add;
  }
  return Math.max(0, Math.min(VO_END, film - cum));
}

/**
 * The voice-over, laid out on the film clock: one segment per stretch of
 * narration between holds. Inside a hold the voice is silent, so the narration
 * keeps its original recorded speed and the pause is added *between* sentences.
 */
export interface VoSegment {
  /** first and last VO second carried by this segment */
  va: number;
  vb: number;
  /** film second at which `va` is heard */
  f0: number;
}
export function voSchedule(): VoSegment[] {
  const cuts = OFFSETS.map((o) => o.at).sort((a, b) => a - b);
  const out: VoSegment[] = [];
  for (let i = 0; i < cuts.length; i++) {
    const va = cuts[i];
    const vb = i + 1 < cuts.length ? cuts[i + 1] : VO_END;
    if (vb - va < 1e-6) continue;
    out.push({ va, vb, f0: ft(va) });
  }
  return out;
}

/**
 * Film-time start of the music-only hold that sits immediately BEFORE a word
 * (or the word's own film time when there is no hold). Chapter-opening shots
 * start here, so the new world is established before the narration names it.
 */
export function hs(pattern: string | RegExp, occurrence?: number) {
  const t = wordTime(pattern, occurrence);
  if (t === null) throw new Error(`narration word not found: ${pattern}`);
  const o = OFFSETS.find((f) => Math.abs(f.at - t) < 0.02);
  return ft(t) - (o ? o.add : 0);
}

/** a word's start in FILM time (use this for shot boundaries) */
export function wf(word: Word) {
  return ft(word.s);
}
/** find a word start in film time */
export function at(pattern: string | RegExp, occurrence?: number) {
  const t = wordTime(pattern, occurrence);
  if (t === null) throw new Error(`narration word not found: ${pattern}`);
  return ft(t);
}

/** chapters in film time */
export const CHAPTER_FT = BEATS.chapters.map((c, i) => ({
  n: i + 1,
  title: c.title,
  t0: ft(c.t0),
  t1: i + 1 < BEATS.chapters.length ? ft(BEATS.chapters[i + 1].t0) : RUNTIME,
}));
