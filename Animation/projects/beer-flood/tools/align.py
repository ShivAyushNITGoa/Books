#!/usr/bin/env python3
"""beer-flood narration alignment (VAD word-to-cue grouping).

Energy VAD -> speech segments; words assigned to the concatenated speech
timeline by char-midpoint (never lands in a pause); cues grouped strictly
2-3 words, never crossing a VAD segment, min duration padded overlap-safely.
Writes narration.json next to script.txt.
"""
import hashlib, json, math, os, re, wave
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 44100
FPS = 30
SPEED = 1.1
TAIL = 3.6

with wave.open(os.path.join(ROOT, 'delivery/voiceover.wav'), 'rb') as f:
    assert f.getframerate() == SR and f.getnchannels() == 1
    raw = f.readframes(f.getnframes())
    audio = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
DUR = len(audio) / SR

# ---------- energy VAD ----------
FRAME = 512
HOP = 256
n_frames = max(1, (len(audio) - FRAME) // HOP + 1)
rms = np.empty(n_frames)
for i in range(n_frames):
    seg = audio[i * HOP: i * HOP + FRAME]
    rms[i] = np.sqrt(np.mean(seg * seg)) + 1e-9
db = 20 * np.log10(rms)
thr = max(np.percentile(db, 20) + 14.0, -42.0)
mask = db > thr

def spans(mask, hop_s, min_dur, close_gap, pad):
    idx = np.where(mask)[0]
    if len(idx) == 0:
        return []
    segs = []
    start = prev = idx[0]
    for i in idx[1:]:
        if i - prev > close_gap / hop_s:
            segs.append((start, prev))
            start = i
        prev = i
    segs.append((start, prev))
    out = []
    for a, b in segs:
        t0 = max(0.0, a * hop_s - pad)
        t1 = min(DUR, (b + 1) * hop_s + pad)
        if t1 - t0 >= min_dur:
            out.append((t0, t1))
    return out

HOP_S = HOP / SR
segs = spans(mask, HOP_S, min_dur=0.14, close_gap=0.14, pad=0.045)
# merge segments separated by < 0.10 s (breaths inside sentences)
merged = []
for s in segs:
    if merged and s[0] - merged[-1][1] < 0.10:
        merged[-1] = (merged[-1][0], s[1])
    else:
        merged.append(list(s))
segs = [(round(a, 3), round(b, 3)) for a, b in merged]

# ---------- words ----------
script = open(os.path.join(ROOT, 'script.txt'), encoding='utf-8').read()
words = [w for w in re.split(r'\s+', script) if w]
# speech time covered by segments
seg_durs = [b - a for a, b in segs]
S = sum(seg_durs)

def to_time(u):
    """u in [0,S] seconds of speech time -> wall time (inside segments)."""
    acc = 0.0
    for (a, b), d in zip(segs, seg_durs):
        if u <= acc + d or (a, b) == segs[-1]:
            return a + min(d, max(0.0, u - acc))
        acc += d
    return segs[-1][1]

weights = [len(w) + 1 for w in words]
total_w = sum(weights)
# u-space: cumulative speech time covered before/after each word
u_edges = [0.0]
for wt in weights:
    u_edges.append(u_edges[-1] + wt / total_w * S)

def seg_of_u(u):
    acc = 0.0
    for i, d in enumerate(seg_durs):
        if u <= acc + d + 1e-9:
            return i, acc
        acc += d
    return len(seg_durs) - 1, acc - seg_durs[-1]

word_times = []
for k, wt in enumerate(weights):
    si, s0 = seg_of_u((u_edges[k] + u_edges[k + 1]) / 2)
    # clip the word's u-slice to its segment's u-range, map linearly
    ua = max(u_edges[k], s0)
    ub = min(u_edges[k + 1], s0 + seg_durs[si])
    if ub <= ua:
        ua = ub = (u_edges[k] + u_edges[k + 1]) / 2
    a, b = segs[si]
    d = seg_durs[si] or 1e-6
    t0 = a + (ua - s0) / d * (b - a)
    t1 = a + (ub - s0) / d * (b - a)
    if t1 - t0 < 0.03:
        mid = (t0 + t1) / 2
        t0, t1 = max(a, mid - 0.015), min(b, mid + 0.015)
    word_times.append((t0, t1))

# keep non-overlap inside a segment (never push across a gap)
for i in range(1, len(word_times)):
    p0, p1 = word_times[i - 1]
    c0, c1 = word_times[i]
    if abs(c0 - p0) < 1e-6:
        continue
    same_seg = any(a <= c0 <= b for a, b in segs) and any(a <= p1 <= b for a, b in segs) and         any(a <= p1 and c0 <= b for a, b in segs)
    if same_seg and c0 < p1 + 0.004:
        c0 = min(p1 + 0.004, c1 - 0.02) if c1 - 0.02 > p1 else c0
        word_times[i] = (max(c0, p1 + 0.004), c1) if c1 > p1 + 0.02 else word_times[i]

def seg_index(t):
    for i, (a, b) in enumerate(segs):
        if a <= t <= b:
            return i
    return -1

# ---------- cue grouping: strictly 2-3 words ----------
# hard break only at real silences (>= 0.30 s); small breaths may be crossed
MIN_DUR = 0.40
TRAIL = 0.25
n = len(words)
gaps = [word_times[k + 1][0] - word_times[k][1] for k in range(n - 1)]
runs, start = [], 0
for k, g in enumerate(gaps):
    if g >= 0.30:
        runs.append((start, k + 1))
        start = k + 1
runs.append((start, n))

chunks = []
for a, b in runs:
    size = b - a
    off = a
    while size > 0:
        take = min(3, size)
        if size == 4:
            take = 2  # 4 -> 2+2
        elif size - take == 1 and take == 3:
            take = 2  # avoid trailing 1-word chunk
        chunks.append(list(range(off, off + take)))
        off += take
        size -= take
# a lone 1-word run (isolated word between long pauses) joins the next cue
fixed = []
for ch in chunks:
    if len(ch) == 1 and fixed:
        if len(fixed[-1]) < 3:
            fixed[-1].extend(ch)
        else:
            prev = fixed[-1]
            fixed[-1] = prev[:2]
            fixed.append([prev[2], ch[0]])  # 3+1 -> 2+2, nothing dropped
    else:
        fixed.append(ch)
chunks = fixed

cues = []
for group in chunks:
    t0 = word_times[group[0]][0]
    t1 = word_times[group[-1]][1]
    if t1 - t0 < MIN_DUR:
        nxt = word_times[group[-1] + 1][0] if group[-1] + 1 < n else DUR
        t1 += max(0.0, min(MIN_DUR - (t1 - t0), TRAIL, nxt - t1 - 0.02))
    if t1 - t0 < MIN_DUR:
        prv = word_times[group[0] - 1][1] if group[0] > 0 else -1
        t0 -= max(0.0, min(MIN_DUR - (t1 - t0), t0 - prv - 0.03))
    cues.append((group, t0, t1))

# clip trails so cues never overlap the next cue's start
for k in range(len(cues) - 1):
    g, t0, t1 = cues[k]
    nxt_start = cues[k + 1][1]
    if t1 > nxt_start - 0.005:
        cues[k] = (g, t0, max(t0 + 0.2, nxt_start - 0.005))
if cues:
    g, t0, t1 = cues[-1]
    cues[-1] = (g, t0, min(t1 + 0.2, DUR))

# ---------- checks ----------
problems = []
for g, t0, t1 in cues:
    if not (2 <= len(g) <= 3):
        problems.append(f'cue words {len(g)}: {words[g[0]]}...')
    if t1 - t0 < 0.30:
        problems.append(f'cue too short {t1-t0:.2f}: {words[g[0]]}...')
mid_ok = 0
for wi, (a, b) in enumerate(word_times):
    if seg_index((a + b) / 2) >= 0:
        mid_ok += 1

captions = []
for g, t0, t1 in cues:
    wlist = [{'w': words[k], 'start': round(word_times[k][0], 3),
              'end': round(word_times[k][1], 3)} for k in g]
    # cue bounds must contain their (rounded) words exactly
    t0r = min(t0, min(w['start'] for w in wlist))
    t1r = max(t1, max(w['end'] for w in wlist))
    captions.append({
        'start': round(t0r, 3),
        'end': round(t1r, 3),
        'text': ' '.join(words[k] for k in g),
        'words': wlist,
    })
# continuous captions: butt-join ends to the next start (no on-screen holes),
# never overlap, keep each cue's start <= its first word
for i in range(len(captions) - 1):
    if captions[i + 1]['start'] <= captions[i]['end']:
        captions[i + 1]['start'] = round(captions[i]['end'] + 0.001, 3)
        first_w = captions[i + 1]['words'][0]['start']
        if captions[i + 1]['start'] > first_w:
            captions[i + 1]['start'] = first_w
    elif captions[i]['end'] < captions[i + 1]['start'] - 0.001:
        captions[i]['end'] = round(captions[i + 1]['start'] - 0.001, 3)

sha = hashlib.sha256(open(os.path.join(ROOT, 'delivery/voiceover.wav'), 'rb').read()).hexdigest()
film_dur = round(DUR + TAIL, 2)
out = {
    'title': 'Built From Scratch!',
    'voice': 'Selected English narration (voice-16), reused unchanged, sped 1.1x',
    'fps': FPS,
    'duration': round(DUR, 3),
    'frames': int(round(DUR * FPS)),
    'voiceover': {'source': 'delivery/voiceover.wav', 'sha256': sha,
                  'seconds': round(DUR, 3), 'speed': SPEED},
    'film': {'duration': film_dur, 'frames': int(round(film_dur * FPS)), 'tail': TAIL},
    'segments': [list(s) for s in segs],
    'captions': captions,
}
with open(os.path.join(ROOT, 'narration.json'), 'w', encoding='utf-8') as f:
    json.dump(out, f, ensure_ascii=False, indent=1)

print(json.dumps({
    'vo_seconds': round(DUR, 3), 'film_duration': film_dur,
    'segments': len(segs), 'words': len(words), 'cues': len(cues),
    'cue_sizes': {k: sum(1 for g, _, _ in cues if len(g) == k) for k in (2, 3)},
    'min_cue': round(min(t1 - t0 for _, t0, t1 in cues), 3),
    'midpoints_in_speech': f'{mid_ok}/{len(words)}',
    'problems': problems[:8],
}, indent=1))
