/**
 * Narration access: word timings, sentences, and phrase lookup used to author
 * and audit the shot list. Generated from audio/words.json + audio/script.json
 * (2 605 words / 268 sentences, 0–885.28 s, verified 1:1 aligned).
 */
import RAW_WORDS from "../../audio/words.json";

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
 * Find the time of a word, by index into the narration, or by a regex over the
 * word text plus an occurrence count. Returns null when the word is absent —
 * the build treats a null boundary as an error so no shot can silently drift.
 */
export function wordTime(pattern: string | RegExp, occurrence = 0): number | null {
  const re = typeof pattern === "string" ? new RegExp(`^${pattern}$`, "i") : pattern;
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
