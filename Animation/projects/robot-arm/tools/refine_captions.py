"""robot-arm pass-5: snap caption word times to the actual speech.

align.py assigns word times by character-length proportions inside VAD
segments — close, but the highlight can drift off the spoken word. This
step re-derives every word boundary with pocketsphinx forced alignment
(set_align_text against the exact script, which narration.json guarantees),
then rewrites only the timings in narration.json: same words, same 2-3
word cues, same segments, everything else untouched.

Usage: venv python3 projects/robot-arm/tools/refine_captions.py [--dry]
"""
import json
import os
import re
import sys
import time

from pocketsphinx import Pocketsphinx

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NAR = os.path.join(ROOT, 'narration.json')
VO = os.path.join(ROOT, 'delivery', 'voiceover.wav')

# alignment-only token fixes (display text never changes)
TOKEN_FIX = {'animationjsx': 'animation'}


def clean(w):
    return re.sub(r"[^a-z0-9']+", '', w.lower())


def main():
    dry = '--dry' in sys.argv
    with open(NAR) as f:
        nar = json.load(f)

    words = [w for c in nar['captions'] for w in c['words']]
    segs = [tuple(s) for s in nar['segments']]
    n = len(words)
    old_times = [(w['start'], w['end']) for w in words]  # capture BEFORE snap
    print(f'words={n} cues={len(nar["captions"])} segs={len(segs)}')

    # segment membership from the existing (good-enough) estimates — the
    # cue grouping is built on it and must not change
    def seg_index(t):
        for i, (a, b) in enumerate(segs):
            if a <= t <= b:
                return i
        # outside any segment: nearest by midpoint
        return min(range(len(segs)), key=lambda i: min(abs(t - segs[i][0]), abs(t - segs[i][1])))

    est_mid = [(w['start'] + w['end']) / 2 for w in words]
    owner = [seg_index(t) for t in est_mid]

    toks = [TOKEN_FIX.get(clean(w['w']), clean(w['w'])) for w in words]
    assert all(toks), 'empty token after clean'

    # 16 kHz copy keeps pocketsphinx's frame math exact (it misreads 44.1k)
    vo16 = os.path.join(ROOT, 'delivery', 'voiceover16k.wav')
    if not os.path.exists(vo16):
        import subprocess
        ff = os.environ.get('FFMPEG_PATH') or os.path.join(
            ROOT, '..', '..', 'node_modules', '@ffmpeg-installer', 'linux-x64', 'ffmpeg')
        subprocess.run([ff, '-v', 'error', '-y', '-i', VO,
                        '-ar', '16000', '-ac', '1', '-c:a', 'pcm_s16le', vo16],
                       check=True)

    t0 = time.time()
    ps = Pocketsphinx()
    ps.set_align_text(' '.join(toks))
    ps.decode(vo16)
    # get_alignment() stays None in this build, but seg() yields the forced
    # word sequence with 10 ms frames — exactly what we need
    segs_ps = list(ps.seg())
    entries = [(re.sub(r'\(\d+\)$', '', s.word), s.start_frame / 100.0, s.end_frame / 100.0)
               for s in segs_ps if not s.word.startswith('<')]  # drop <sil> markers
    print(f'aligned in {time.time()-t0:.1f}s, entries={len(entries)}')

    if len(entries) != n:
        print(f'ERROR: {len(entries)} entries vs {n} words — refusing to snap')
        return 2
    for i, ((ew, _, _), tw) in enumerate(zip(entries, toks)):
        if ew != tw:
            print(f'ERROR: token {i} mismatch {ew!r} vs {tw!r} — refusing to snap')
            return 2

    new_times = [[s, en] for _, s, en in entries]
    snap(words, new_times, segs, owner)

    report(old_times, new_times)
    samples = [(words[i]['w'], old_times[i], (round(new_times[i][0],3), round(new_times[i][1],3)))
               for i in (0, 1, 2, 3, 57, 58, 160, 300, 328, 329, 330)]
    for w, o, nw in samples:
        print(f'  {w!r:16} {o} -> {nw}')
    if not dry:
        save(nar)
    return 0


def snap(words, new_times, segs, owner):
    """trust the forced alignment's global order; only enforce sanity"""
    # minimum readable durations
    for i, (s, en) in enumerate(new_times):
        if en - s < 0.04:
            mid = (s + en) / 2
            new_times[i] = [mid - 0.02, mid + 0.02]
    # globally ordered, 4 ms gaps (rounding-safe)
    for i in range(1, len(new_times)):
        pe = new_times[i - 1][1]
        s, en = new_times[i]
        if s < pe + 0.004:
            if en > pe + 0.04:
                s = pe + 0.004
            else:
                s, en = pe + 0.004, pe + 0.044
            new_times[i] = [s, en]
    # OOV tail: the final word covers trailing VAD speech the surrogate
    # ('animation' for AnimationJsx!) could not absorb
    last = len(new_times) - 1
    seg_end = segs[owner[last]][1] - 0.005
    if seg_end - new_times[last][1] > 0.15:
        new_times[last][1] = seg_end
    for i, w in enumerate(words):
        w['start'] = round(new_times[i][0], 3)
        w['end'] = round(new_times[i][1], 3)


def report(old, new_times):
    shifts = [abs(ns - os_) for (os_, oe), (ns, ne) in zip(old, new_times)]
    import statistics
    print(f'word start shifts: mean {statistics.mean(shifts)*1000:.0f} ms, '
          f'max {max(shifts)*1000:.0f} ms, >100ms: {sum(1 for s in shifts if s > 0.1)}')


def save(nar):
    # recompute cue bounds: start = first word, end butt-joins the next
    # cue's first word (standing contract: captions never flicker through
    # breaths — the last word simply holds while nobody is speaking)
    caps = nar['captions']
    for i, c in enumerate(caps):
        c['start'] = c['words'][0]['start']
        if i + 1 < len(caps):
            c['end'] = caps[i + 1]['start']
        else:
            c['end'] = c['words'][-1]['end']
    # validation
    problems = []
    for i, c in enumerate(caps):
        if not (2 <= len(c['words']) <= 3):
            problems.append(f'cue {i} words {len(c["words"])}')
        if c['end'] <= c['start']:
            problems.append(f'cue {i} empty span')
        if i + 1 < len(caps) and c['end'] > caps[i + 1]['start']:
            problems.append(f'cue {i} overlaps next')
        for w in c['words']:
            if w['end'] <= w['start']:
                problems.append(f'word {w["w"]} empty')
    if problems:
        print('PROBLEMS:', problems)
        sys.exit(1)
    with open(NAR, 'w') as f:
        json.dump(nar, f, indent=1, ensure_ascii=False)
        f.write('\n')
    print(f'narration.json rewritten: {len(caps)} cues snapped to speech')


def fallback(words, toks, entries, entry_word, entry_span, nar, segs, owner, dry):
    print('fallback path not implemented — keeping original timings')
    return 2


if __name__ == '__main__':
    sys.exit(main() or 0)
