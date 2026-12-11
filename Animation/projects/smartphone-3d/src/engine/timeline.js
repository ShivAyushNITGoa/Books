import chaptersData from '../../data/chapters.json';
import wordsData from '../../data/words.json';
import shotsData from '../../data/shots.json';
import sentencesData from '../../data/sentences.json';

const normWord = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
const splitNorm = s => s.toLowerCase().replace(/[’]/g, "'").split(/\s+/).filter(Boolean).map(normWord);

export function resolveAnchor(phrase) {
  const toks = splitNorm(phrase);
  if (!toks.length) return null;
  const words = wordsData;
  outer: for (let i = 0; i <= words.length - toks.length; i++) {
    for (let j = 0; j < toks.length; j++) {
      if (normWord(words[i + j].w) !== toks[j]) continue outer;
    }
    return {start: words[i].s, end: words[i + toks.length - 1].e};
  }
  return null;
}

const AUTO_SPLIT_MAX = 7.5;
const AUTO_MOVES = ['push', 'orbit', 'macro', 'pull'];

const SNAP_TOLERANCE = 0.85;
const MIN_SHOT = 1.0;

// Move an auto-split cut to the nearest sentence start so picture changes
// land on a change of subject in the voice rather than mid-clause.
function snapCut(t, raw) {
  let best = raw, bestD = SNAP_TOLERANCE;
  for (const sent of sentencesData) {
    if (sent.start < t - bestD || sent.start > t + bestD) continue;
    const d = Math.abs(sent.start - t);
    if (d < bestD) { bestD = d; best = sent.start; }
  }
  return Math.abs(best - raw) < 0.05 ? raw : best;
}

function autoSplit(shot) {
  const dur = shot.end - shot.start;
  if (dur <= AUTO_SPLIT_MAX) return [shot];
  const n = Math.ceil(dur / AUTO_SPLIT_MAX);
  const raw = [];
  for (let i = 1; i < n; i++) raw.push(shot.start + (dur * i) / n);
  const cuts = raw.map(t => snapCut(t, t));
  for (let i = 0; i < cuts.length; i++) {
    const prev = i === 0 ? shot.start : cuts[i - 1];
    if (cuts[i] - prev < MIN_SHOT) cuts[i] = prev + MIN_SHOT;
  }
  const bounds = [shot.start, ...cuts, shot.end];
  const base = AUTO_MOVES.indexOf(shot.move);
  const out = [];
  for (let i = 0; i < bounds.length - 1; i++) {
    // `indexOf` returns -1 for an unknown move; without this guard the first
    // segment would get AUTO_MOVES[-1] === undefined and silently fall back to
    // a static 'hold' rig (a frozen, top-down camera) for the whole segment.
    const step = (i + (base < 0 ? 0 : base)) % AUTO_MOVES.length;
    out.push({...shot, id: `${shot.id}-${i + 1}`, start: bounds[i], end: bounds[i + 1],
      move: AUTO_MOVES[step], auto: true});
  }
  return out;
}

function buildShots(chapter) {
  const defs = (shotsData[chapter.id] || []).slice().sort((a, b) => {
    const aa = resolveAnchor(a.anchor), bb = resolveAnchor(b.anchor);
    return (aa?.start ?? chapter.t0) - (bb?.start ?? chapter.t0);
  });
  const built = [];
  for (let i = 0; i < defs.length; i++) {
    const d = defs[i];
    const hit = resolveAnchor(d.anchor);
    let start = hit ? hit.start : chapter.t0 + ((i + 1) / (defs.length + 1)) * (chapter.voEnd - chapter.t0);
    if (i === 0 && start - chapter.t0 < 1.2) start = chapter.t0;
    built.push({...d, id: `${chapter.id}-${i + 1}`, start, end: null, anchorHit: !!hit});
  }
  // lead-in shot if the narration begins before the first anchor
  if (built.length && built[0].start > chapter.t0 + 1.2) {
    built.unshift({...built[0], id: `${chapter.id}-lead`, start: chapter.t0, end: built[0].start, move: 'hold', label: built[0].label, anchorHit: false});
  }
  for (let i = 0; i < built.length; i++) {
    built[i].end = i + 1 < built.length ? built[i + 1].start : chapter.voEnd;
  }
  const flat = [];
  for (const s of built) flat.push(...autoSplit(s));
  return flat;
}

export const chapters = chaptersData.chapters.map(ch => {
  const shots = buildShots(ch);
  return {...ch, shots, gapStart: ch.gapStart, t0: ch.t0, voEnd: ch.voEnd};
});

export const words = wordsData;

export function chapterAt(t) {
  for (let i = 0; i < chapters.length; i++) {
    const ch = chapters[i];
    const next = chapters[i + 1];
    const boundary = next ? next.gapStart : chaptersData.duration;
    if (t >= ch.gapStart && t < boundary) {
      return {...ch, inGap: t < ch.t0, credits: ch.id === 'outro' && t >= ch.voEnd};
    }
  }
  return chapters.length ? {...chapters[chapters.length - 1], inGap: false, credits: true} : null;
}

export function shotAt(t) {
  const ch = chapterAt(t);
  if (!ch || ch.inGap || t >= ch.voEnd || !ch.shots?.length) return null;
  for (const s of ch.shots) {
    if (t >= s.start && t < (s.end ?? ch.voEnd)) return s;
  }
  return ch.shots[ch.shots.length - 1];
}

export function wordIndexAt(t) {
  let lo = 0, hi = words.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (words[mid].e < t) lo = mid + 1; else hi = mid;
  }
  return lo;
}

function splitClauses(text) {
  const parts = text.match(/[^,;:.!?—–]+[,;:.!?—–]+|[^,;:.!?—–]+$/g) || [text];
  const out = [];
  for (const part of parts) {
    const clean = part.trim();
    if (!clean) continue;
    const words = clean.match(/[A-Za-z0-9'’-]+/g) || [];
    if (words.length <= 12) { out.push(clean); continue; }
    const chunks = [];
    for (let i = 0; i < words.length; i += 12) chunks.push(words.slice(i, i + 12).join(' '));
    // reattach punctuation from the clause to its final chunk
    const punctuation = clean.match(/[,;:.!?—–]+$/);
    if (punctuation && chunks.length) chunks[chunks.length - 1] += punctuation[0];
    out.push(...chunks);
  }
  return out;
}

export function buildCues() {
  const cues = [];
  for (const sent of sentencesData) {
    const sw = words.filter(w => w.s >= sent.start - 0.02 && w.e <= sent.end + 0.02);
    if (!sw.length) continue;
    let wi = 0;
    for (const clause of splitClauses(sent.text)) {
      const cw = clause.match(/[A-Za-z0-9'’-]+/g) || [];
      if (!cw.length) continue;
      const chunkWords = sw.slice(wi, wi + cw.length);
      if (!chunkWords.length) break;
      wi += cw.length;
      cues.push({start: chunkWords[0].s, end: chunkWords.at(-1).e + 0.24, text: clause, words: chunkWords});
    }
  }
  return cues;
}

export const cueList = buildCues();

export function cueAt(t) {
  let lo = 0, hi = cueList.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (cueList[mid].end < t) lo = mid + 1; else hi = mid;
  }
  return cueList[lo];
}
