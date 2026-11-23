/** Pure planning helpers. They never modify approved media or invoke FFmpeg. */
function positive(value, name) {
  if (!Number.isFinite(value) || value <= 0) throw new RangeError(`${name} must be positive and finite`);
}
export function originalsFirstTiming(originalDuration, factor, fps = 24) {
  positive(originalDuration, 'originalDuration'); positive(factor, 'factor');
  if (!Number.isInteger(fps) || fps < 1 || fps > 240) throw new RangeError('fps must be an integer in [1,240]');
  // Deliberately limit this single-filter helper. Do not silently stack retimes.
  if (factor < .5 || factor > 2) throw new RangeError('This helper supports a single atempo factor in [0.5,2]');
  const exactDuration = originalDuration / factor;
  const rawFrames = exactDuration * fps;
  const nearest = Math.round(rawFrames);
  // Avoid an extra frame caused solely by floating-point roundoff.
  const frames = nearest >= 1 && Math.abs(rawFrames - nearest) < 1e-9 ? nearest : Math.ceil(rawFrames);
  if (!Number.isSafeInteger(frames) || frames < 1) throw new RangeError('Frame count is outside the supported range');
  const duration = frames / fps;
  return {originalDuration, factor, fps, frames, duration,
    framePaddingSeconds: Math.max(0, duration - exactDuration),
    filter: `atempo=${factor},apad,atrim=duration=${duration}`,
    inputRequirement: 'Use an unchanged original-tempo assembly, never an already-retimed delivery'};
}

export function retimeCuesFromOriginal(cues, factor) {
  positive(factor, 'factor');
  return cues.map(cue => {
    if (!Number.isFinite(cue.start) || !Number.isFinite(cue.end) || cue.start < 0 || cue.end <= cue.start) {
      throw new RangeError('Each original cue must have 0 <= start < end');
    }
    return {...cue, start: cue.start / factor, end: cue.end / factor};
  });
}

/** Events use a start fraction within a chapter and an explicit seconds duration.
 * Define events after choosing the final narration tempo. Duration is not retimed.
 */
export function chapterRelativeCues(chapters, events) {
  const byId = new Map();
  for (const chapter of chapters) {
    if (typeof chapter.id !== 'string' || !chapter.id || byId.has(chapter.id) ||
        !Number.isFinite(chapter.start) || chapter.start < 0 ||
        !Number.isFinite(chapter.end) || chapter.end <= chapter.start) throw new RangeError('Invalid or duplicate chapter');
    byId.set(chapter.id, chapter);
  }
  return events.map(event => {
    const chapter = byId.get(event.chapter);
    if (!chapter) throw new RangeError(`Unknown chapter: ${event.chapter}`);
    if (!Number.isFinite(event.fraction) || event.fraction < 0 || event.fraction >= 1) throw new RangeError('fraction must be in [0,1)');
    positive(event.duration, 'event duration');
    const start = chapter.start + (chapter.end - chapter.start) * event.fraction;
    if (start + event.duration > chapter.end + 1e-9) throw new RangeError('Event extends beyond its chapter');
    if (!Number.isFinite(event.gain) || event.gain < 0 || event.gain > 1) throw new RangeError('gain must be in [0,1]');
    return {...event, start};
  }).sort((a, b) => a.start - b.start);
}
