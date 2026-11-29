#!/usr/bin/env python3
"""Offline pause-constrained caption segmentation, not ASR/forced word alignment.

The scene timeline is NOT a caption timing source. Align punctuation clauses to
measured VO pauses globally within each immutable generated clip. Infer word
positions only inside those short acoustic spans. No downloads or audio uploads.
"""
from pathlib import Path
import hashlib
import json
import re
import wave

import numpy as np

P = Path(__file__).resolve().parent
HOP_SECONDS = .01
MIN_CUE_FRAMES = 6
SYLLABLES = {
    '1789': 6, '1812': 3, '1814': 4, '1911': 4, '1920s': 4,
    '1925': 5, '1928': 5, '114': 6, '14': 2,
    'nottawasaga': 5, 'worsley': 2, 'worsleys': 2, 'kilometres': 3,
    'fire': 1, 'firepower': 3, 'island': 2, 'travelled': 2,
    'years': 1, 'several': 2, 'military': 4, 'valuable': 3,
    'raised': 1, 'placed': 1, 'burned': 1, 'armed': 1, 'formed': 1,
    'named': 1, 'chose': 1, 'sometimes': 2,
}


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def syllables(word):
    key = re.sub('[^a-z0-9]', '', word.lower())
    if key in SYLLABLES:
        return SYLLABLES[key]
    n = len(re.findall('[aeiouy]+', key))
    if key.endswith('e') and not key.endswith(('le', 'ee')) and n > 1:
        n -= 1
    return max(1, n)


def weight(word):
    return .75 * syllables(word) + .25


def clauses_for(paragraphs, first_paragraph):
    clauses = []
    for paragraph, text in enumerate(paragraphs, first_paragraph):
        tokens = text.split()
        start = 0
        for j, token in enumerate(tokens):
            # Initials in C. J. H. Snider are NOT sentence endings.
            end = bool(re.search(r'[,;:!?…]$', token) or
                       (token.endswith('.') and not re.fullmatch('[A-Z]\\.', token)))
            if end or j == len(tokens) - 1:
                words = tokens[start:j + 1]
                clauses.append({'paragraph': paragraph, 'tokens': words,
                                'weight': sum(map(weight, words))})
                start = j + 1
    return clauses


def quiet_runs(energy, threshold=.008, minimum=.12):
    quiet = energy < threshold
    edges = np.diff(np.r_[False, quiet, False].astype(int))
    return [(float(a * HOP_SECONDS), float(b * HOP_SECONDS))
            for a, b in zip(np.flatnonzero(edges == 1), np.flatnonzero(edges == -1))
            if (b - a) * HOP_SECONDS >= minimum - 1e-9]


def align_clauses(clauses, bounds, activity_mass):
    """Monotone whole-clip DP; never snaps a guessed old paragraph time.

    Every clause consumes one or more measured speech spans. Incidental pauses
    can be crossed; no one-to-one punctuation/silence assumption. A weak global
    prior prevents drift. This maps supplied text to pauses, not recognized words.
    """
    mass = np.array([activity_mass((a + b) / 2) for a, b in bounds])
    weights = np.array([c['weight'] for c in clauses])
    rate = (mass[-1] - mass[0]) / weights.sum()
    cumulative = np.r_[0, np.cumsum(weights)]
    count, spans = len(clauses), len(bounds)
    if spans - 1 < count:
        raise ValueError('Not enough acoustic spans for punctuation clauses; refusing a duration-only fallback')
    dp = np.full((count + 1, spans), np.inf)
    dp[0, 0] = 0
    back = {}
    for k in range(1, count + 1):
        for j in range(k, spans):
            if k == count and j != spans - 1:
                continue
            for i in range(max(k - 1, j - 6), j):
                if not np.isfinite(dp[k - 1, i]):
                    continue
                observed = mass[j] - mass[i]
                expected = rate * weights[k - 1]
                cost = ((observed - expected) / (.12 + .22 * expected)) ** 2
                cost += .65 * (j - i - 1)
                if j < spans - 1:
                    cost -= .5 * min(.4, bounds[j][1] - bounds[j][0]) / .25
                target = mass[0] + cumulative[k] * rate
                cost += .10 * ((mass[j] - target) / 1.8) ** 2
                candidate = dp[k - 1, i] + cost
                if candidate < dp[k, j]:
                    dp[k, j] = candidate
                    back[k, j] = i
    if not np.isfinite(dp[count, spans - 1]):
        raise ValueError('Acoustic clause segmentation failed')
    j = spans - 1
    result = []
    for k in range(count, 0, -1):
        i = back[k, j]
        result.append((bounds[i][1], bounds[j][0], j - i))
        j = i
    return list(reversed(result))


def pack_words(words):
    """2/3 word packing, favoring phrase ends without delaying speech onsets."""
    count = len(words)
    costs = [float('inf')] * (count + 1)
    steps = [None] * (count + 1)
    costs[count] = 0
    for i in range(count - 1, -1, -1):
        for size in (3, 2):
            k = i + size
            if k > count:
                continue
            crossed = sum(2.8 if words[j]['paragraph'] != words[j + 1]['paragraph']
                          else 1.2 if re.search('[.!?…]$', words[j]['text']) else .3
                          if words[j]['clause'] != words[j + 1]['clause'] else 0
                          for j in range(i, k - 1))
            duration = words[k - 1]['end'] - words[i]['start']
            short = max(0, MIN_CUE_FRAMES - duration) * 3
            bonus = -.7 if re.search('[,.!?…;:]$', words[k - 1]['text']) else 0
            score = costs[k] + crossed + bonus + short + (.12 if size == 2 else 0)
            if score < costs[i]:
                costs[i], steps[i] = score, k
    groups, i = [], 0
    while i < count:
        k = steps[i]
        if k is None:
            raise ValueError('Cannot pack exact script into 2–3-word cues')
        groups.append((i, k))
        i = k
    return groups


def build():
    audio = json.loads((P / 'audio-settings.json').read_text())
    timeline = json.loads((P / 'timeline.json').read_text())
    project = json.loads((P / 'project.json').read_text())
    script = json.loads((P / 'script.json').read_text())
    chunks = json.loads((P / 'narration-chunks.json').read_text())
    master = P.parents[1] / audio['master']
    assert sha(master) == audio['masterSHA256']
    with wave.open(str(master), 'rb') as wav:
        assert wav.getsampwidth() == 2 and wav.getframerate() == 48000
        pcm = np.frombuffer(wav.readframes(wav.getnframes()), dtype='<i2')
        pcm = pcm.reshape(-1, wav.getnchannels()).astype(float).mean(axis=1) / 32768
    hop = 480
    n = len(pcm) // hop
    energy = np.sqrt(np.mean(pcm[:n * hop].reshape(-1, hop) ** 2, axis=1))
    gaps = quiet_runs(energy)
    mass = np.r_[0, np.cumsum(np.clip(energy / .012, 0, 1) ** 2) * HOP_SECONDS]
    times = np.arange(len(mass)) * HOP_SECONDS
    activity_mass = lambda time: float(np.interp(time, times, mass))
    words, anchors = [], []
    offset_samples, paragraph = 0, 1
    for clip, chunk in zip(audio['originals'], chunks):
        start = offset_samples / 48000
        offset_samples += clip['processedSamples']
        end = offset_samples / 48000
        paragraphs = chunk['text'].split('\n\n')
        clauses = clauses_for(paragraphs, paragraph)
        paragraph += len(paragraphs)
        bounds = [(start, start)] + [(a, b) for a, b in gaps
                                    if a > start + .02 and b < end - .08] + [(end, end)]
        mapped = align_clauses(clauses, bounds, activity_mass)
        for clause, (begin, finish, spans) in zip(clauses, mapped):
            cid = len(anchors)
            # Trim only the measured leading/trailing quiet in this clause.
            lo = max(0, int(np.ceil(begin / HOP_SECONDS - 1e-7)))
            hi = min(len(energy), int(np.ceil(finish / HOP_SECONDS - 1e-7)))
            speech = np.flatnonzero(energy[lo:hi] >= .008)
            if not len(speech):
                raise ValueError('Empty acoustic clause')
            lo, hi = lo + int(speech[0]), lo + int(speech[-1]) + 1
            begin, finish = lo * HOP_SECONDS, hi * HOP_SECONDS
            anchors.append({'id': cid, 'paragraph': clause['paragraph'],
                            'text': ' '.join(clause['tokens']),
                            'startSeconds': round(begin, 3), 'endSeconds': round(finish, 3),
                            'measuredSpeechSpans': spans})
            # Estimated words are confined to this measured short phrase, not
            # any legacy paragraph/camera interval. Silence has zero mass.
            weights = np.array(list(map(weight, clause['tokens'])))
            local = np.r_[0, np.cumsum(weights)] / weights.sum()
            masses = mass[lo:hi + 1]
            word_times = np.interp(masses[0] + local * (masses[-1] - masses[0]),
                                   masses, times[lo:hi + 1])
            starts = np.rint(word_times * 30).astype(int)
            for j, token in enumerate(clause['tokens']):
                words.append({'text': token, 'paragraph': clause['paragraph'], 'clause': cid,
                              'start': int(starts[j]), 'end': int(starts[j + 1])})
    assert [w['text'] for w in words] == ' '.join(script).split()
    cues = []
    for q, (i, k) in enumerate(pack_words(words)):
        cues.append({'id': f'c{q + 1:03}', 'startFrame': words[i]['start'],
                     'endFrame': words[k - 1]['end'],
                     'text': ' '.join(w['text'] for w in words[i:k]),
                     'paragraphs': list(dict.fromkeys(w['paragraph'] for w in words[i:k]))})
    for i, cue in enumerate(cues):
        next_start = cues[i + 1]['startFrame'] if i + 1 < len(cues) else project['durationFrames']
        # Do not push a cue later just to meet a reading-time target. Let real
        # pauses clear the caption; at most one frame of end tolerance.
        cue['endFrame'] = min(next_start, cue['endFrame'] + 1)
        assert cue['endFrame'] > cue['startFrame']
        assert cue['endFrame'] - cue['startFrame'] >= MIN_CUE_FRAMES
    result = {
        'kind': 'nancy-short-caption-cues', 'revision': 6, 'fps': 30,
        'voiceMasterSHA256': audio['masterSHA256'], 'rateFromOriginal': audio['effectiveRateFactor'],
        'durationFrames': project['durationFrames'], 'wordCount': len(words),
        'maxWordsAtOnce': 3, 'minWordsPerCue': 2, 'minCueFrames': MIN_CUE_FRAMES,
        'maxReadabilityShiftFrames': 0,
        'method': 'Global monotone punctuation-to-measured-pause segmentation per immutable VO clip; speech-only word-duration estimates within each short acoustic clause. Independent of scene/paragraph timing.',
        'acousticPauseAnchored': True, 'usesSceneTimelineForTiming': False,
        'measuredWordAligned': False, 'humanListeningAccepted': False,
        'limits': 'Measured pauses, inferred text correspondence and inferred word boundaries. Not ASR, phoneme forced alignment, word-perfect synchronization certification or listening approval.',
        'clauseAnchors': anchors, 'cues': cues,
    }
    (P / 'caption-cues.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
    for shot in timeline:
        shot.pop('captionPages', None)
        shot['captionCueIds'] = [c['id'] for c in cues if shot['paragraph'] in c['paragraphs']]
    (P / 'timeline.json').write_text(json.dumps(timeline, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({'passed': True, 'clauses': len(anchors), 'cues': len(cues),
                      'words': len(words), 'minWords': 2, 'maxWords': 3,
                      'measuredWordAligned': False}, indent=2))


if __name__ == '__main__':
    build()
