#!/usr/bin/env python3
"""Reproducible selected-voice assembly, measurements and pause-aware captions.

Captions are 2–3 word cues timed from audio/words.json (forced alignment by
tools/align_words.py); without that file they fall back to measured speech
activity plus word weights. No words are rewritten. Re-voiced takes are fitted to the original clock
beforehand by tools/fit_voice.py (gentle whole-take atempo, reported per take).
"""
import array
import hashlib
import json
import math
import os
from pathlib import Path
import re
import shutil
import subprocess

PROJECT = Path(__file__).resolve().parents[1]
REPO = PROJECT.parents[2]
ENCODER = os.environ.get('FFMPEG_PATH') or shutil.which('ffmpeg') or str(
    REPO / 'psychology-of-human-attraction/node_modules/ffmpeg-static/ffmpeg')
RATE = 48000
FPS = 24


def run(*args, binary=False):
    result = subprocess.run([ENCODER, '-hide_banner', '-v', 'error', *map(str, args)],
                            capture_output=True)
    if result.returncode:
        raise RuntimeError(result.stderr.decode(errors='replace'))
    return result.stdout if binary else result.stdout.decode()


def timestamp(seconds):
    milliseconds = round(seconds * 1000)
    hours, milliseconds = divmod(milliseconds, 3600000)
    minutes, milliseconds = divmod(milliseconds, 60000)
    seconds, milliseconds = divmod(milliseconds, 1000)
    return f'{hours:02}:{minutes:02}:{seconds:02},{milliseconds:03}'


def speech_bins(pcm):
    samples = array.array('h', pcm)
    window = RATE // 50
    values = []
    for i in range(0, len(samples), window):
        part = samples[i:i + window]
        values.append(math.sqrt(sum(v * v for v in part) / max(1, len(part))) / 32768)
    threshold = max(0.008, max(values) * 0.025)
    active = [i for i, value in enumerate(values) if value > threshold]
    if not active:
        raise ValueError('Selected narration take is silent')
    # Include brief intra-word/phrase gaps, but not long pauses between clauses.
    expanded = sorted(set(j for i in active for j in range(max(0, i - 2), min(len(values), i + 3))))
    return values, expanded


def caption_groups(text):
    """Legacy long groups (up to 8 words) for takes without forced alignment."""
    words = text.split()
    result = []
    current = []
    for word in words:
        current.append(word)
        punctuation = bool(re.search(r'[.!?…]$', word))
        if len(current) >= 8 or punctuation and len(current) >= 3:
            result.append(' '.join(current))
            current = []
    if current:
        if result and len(current) < 3:
            result[-1] += ' ' + ' '.join(current)
        else:
            result.append(' '.join(current))
    return result


# Short-cue captions: 2–3 words per cue, chosen by dynamic programming so cues
# break at sentence ends, commas and measured pauses and never strand a
# function word at the end of a cue.
ARTICLES = set('a an the its his her their your my our this'.split())
FUNCTION_WORDS = set('''of to in on at for with and but so or that was were would could had has have
    is be as from like into than then'''.split())
# Word pairs that read as one unit and should not be split across cues.
KEEP_TOGETHER = {('World', 'War'), ('War', 'Two.'), ('B.', 'F.'), ('F.', 'Skinner'), ('nose', 'cone'),
                 ('Project', 'Pigeon.'), ('parking', 'lot...'), ('steering', 'system,'),
                 ('guidance', 'system'), ('guidance', 'systems'), ('missile', 'guidance.')}
SENTENCE_END = re.compile(r'(?<!\b[A-Z])[.!?…]$')  # initials such as 'B.' are not sentence ends


def short_groups(words):
    """words: [{'text','start','end'}] for one take -> list of (first, last) index ranges."""
    n = len(words)

    def boundary_cost(i):
        if i == n - 1:
            return 0.0
        text = words[i]['text']
        pause = words[i + 1]['start'] - words[i]['end']
        if SENTENCE_END.search(text):
            cost = 0.0
        elif re.search(r'[,;:]$', text):
            cost = 0.5
        elif pause > 0.25:
            cost = 0.5
        elif pause > 0.15:
            cost = 1.0
        else:
            cost = 2.0
        bare = re.sub(r"[^a-z']", '', text.lower())
        if not re.search(r'[.,!?…;:]$', text):
            cost += 4.0 if bare in ARTICLES else 1.5 if bare in FUNCTION_WORDS else 0.0
        if re.fullmatch(r'[A-Z]\.', text):
            cost += 5.0
        if (text, words[i + 1]['text']) in KEEP_TOGETHER:
            cost += 4.0
        return cost

    def group_cost(a, b):
        size = b - a + 1
        cost = {1: 20.0, 2: 0.6, 3: 0.0}[size]
        spoken = words[b]['end'] - words[a]['start']
        if spoken < 0.35:  # would flash; display borrowing below fixes the rest
            cost += 10.0 * (0.35 - spoken)
        for k in range(a, b):
            if SENTENCE_END.search(words[k]['text']):
                cost += 8.0
            elif re.search(r'[,;:]$', words[k]['text']):
                cost += 1.5
        return cost + boundary_cost(b)

    best = [0.0] + [float('inf')] * n
    back = [0] * (n + 1)
    for end in range(1, n + 1):
        for size in (1, 2, 3):
            start = end - size
            if start < 0:
                continue
            value = best[start] + group_cost(start, end - 1)
            if value < best[end]:
                best[end], back[end] = value, start
    groups, end = [], n
    while end:
        groups.append((back[end], end - 1))
        end = back[end]
    return groups[::-1]


def main():
    takes = json.loads((PROJECT / 'audio/takes.json').read_text())
    body = (PROJECT / 'script.txt').read_text().split('\n\n', 1)[1]
    assert ' '.join(body.split()) == ' '.join(t['text'] for t in takes)
    output = REPO / 'Animation/output/pigeon-missile'
    output.mkdir(parents=True, exist_ok=True)
    silence = bytes(round(0.30 * RATE) * 2)
    data = bytearray(bytes(round(0.35 * RATE) * 2))
    chapters, captions, amplitudes = [], [], []
    words_file = PROJECT / 'audio/words.json'
    alignment = ({t['file']: t['words'] for t in json.loads(words_file.read_text())['takes']}
                 if words_file.exists() else {})
    for take in takes:
        path = PROJECT / 'audio' / take['file']
        pcm = run('-i', path, '-ac', 1, '-ar', RATE, '-f', 's16le', '-', binary=True)
        duration = len(pcm) / (RATE * 2)
        start = len(data) / (RATE * 2)
        rms, bins = speech_bins(pcm)
        aligned = alignment.get(take['file'])
        if aligned:
            assert [w['text'] for w in aligned] == take['text'].split(), take['file']
            for a, b in short_groups(aligned):
                lead = aligned[a]['start'] - 0.04
                if a:  # never reach back into the previous word
                    lead = max(lead, aligned[a - 1]['end'])
                captions.append({
                    'start': round(start + max(0.0, lead), 6),
                    'end': round(start + aligned[b]['end'] + 0.35, 6),
                    'text': ' '.join(w['text'] for w in aligned[a:b + 1]),
                    'words': [{'text': w['text'], 'start': round(start + w['start'], 6),
                               'end': round(start + w['end'], 6)} for w in aligned[a:b + 1]],
                })
        else:
            groups = caption_groups(take['text'])
            weights = [len(re.sub(r'[^a-zA-Z0-9]', '', group)) + len(group.split()) * 2 for group in groups]
            total = sum(weights)
            consumed = 0
            for group, weight in zip(groups, weights):
                a = bins[min(len(bins) - 1, round(consumed / total * (len(bins) - 1)))] / 50
                consumed += weight
                b = (bins[min(len(bins) - 1, round(consumed / total * (len(bins) - 1)))] + 1) / 50
                captions.append({'start': round(start + a, 6), 'end': round(start + b, 6), 'text': group})
        chapters.append({
            'index': take['index'], 'start': round(start, 6),
            'speechStart': round(start + bins[0] / 50, 6),
            'speechEnd': round(start + (bins[-1] + 1) / 50, 6),
            'end': round(start + duration + 0.30, 6),
            'duration': duration, 'text': take['text'], 'source': 'audio/' + take['file'],
            'sha256': hashlib.sha256(path.read_bytes()).hexdigest(),
        })
        amplitudes.append({'start': start, 'step': 0.02, 'rms': [round(v, 4) for v in rms]})
        data.extend(pcm)
        data.extend(silence)
    for cue, following in zip(captions, captions[1:]):
        # Hold each cue until the next one inside a phrase; clear it in real pauses.
        if following['start'] - cue['end'] < 0.25:
            cue['end'] = following['start']
        cue['end'] = min(cue['end'], following['start'])
    # Minimum on-screen time: a cue still shorter than MIN_CUE borrows display time
    # from its neighbours: first shown up to 0.3 s early (never before the previous
    # cue's last word has been spoken), else held up to 0.2 s late, while the
    # neighbours keep at least MIN_CUE themselves.
    MIN_CUE = 0.5  # target; borrowing never makes a cue late, so a few stay ~0.4 s
    for i, cue in enumerate(captions):
        short = MIN_CUE - (cue['end'] - cue['start'])
        if short <= 0:
            continue
        if i and abs(captions[i - 1]['end'] - cue['start']) < 1e-6:
            previous = captions[i - 1]
            spoken_end = previous['words'][-1]['end'] if previous.get('words') else previous['start'] + MIN_CUE
            give = max(0.0, min(short, 0.3, previous['end'] - previous['start'] - MIN_CUE,
                                cue['start'] - spoken_end))
        else:
            give = min(short, 0.3, cue['start'] - (captions[i - 1]['end'] if i else 0.0))
        cue['start'] = round(cue['start'] - give, 6)
        if i:
            captions[i - 1]['end'] = min(captions[i - 1]['end'], cue['start'])
        short -= give
        if short > 0 and i + 1 < len(captions):
            nxt = captions[i + 1]
            if abs(nxt['start'] - cue['end']) < 1e-6:
                first_word = nxt['words'][0]['start'] if nxt.get('words') else nxt['end']
                take = max(0.0, min(short, 0.2, nxt['end'] - nxt['start'] - MIN_CUE,
                                    first_word - nxt['start']))
                nxt['start'] = round(nxt['start'] + take, 6)
            else:
                take = min(short, 0.2, nxt['start'] - cue['end'])
            cue['end'] = round(cue['end'] + take, 6)
    frames = math.ceil((len(data) / (RATE * 2) + 0.7) * FPS)
    duration = frames / FPS
    data.extend(bytes(round(duration * RATE) * 2 - len(data)))
    raw = output / 'selected-voice.pcm'
    raw.write_bytes(data)
    voice = PROJECT / 'delivery/voiceover.flac'
    run('-y', '-f', 's16le', '-ar', RATE, '-ac', 1, '-i', raw,
        '-af', 'loudnorm=I=-16:TP=-1.5:LRA=7', '-ar', RATE, '-c:a', 'flac', voice)
    metadata = {
        'title': 'The US Military Tried Using Pigeons to Guide Missiles',
        'voice': 'User-selected male narration voice-28 (replaces voice-04; each take fitted to the voice-04 narration clock by tools/fit_voice.py) — this fitted take is the AUTHORED clock only; delivery plays the raw takes at original speed (tools/natural_voice.py, audio/timewarp.json)',
        'fps': FPS, 'duration': duration, 'frames': frames,
        'chapters': chapters, 'captions': captions,
        'captionTiming': ('2–3 word cues with per-word times from PocketSphinx forced alignment (audio/words.json)'
                          if alignment else 'Measured speech activity plus word weights; not forced aligned'),
        'voiceoverSha256': hashlib.sha256(voice.read_bytes()).hexdigest(),
    }
    (PROJECT / 'narration.json').write_text(json.dumps(metadata, indent=2) + '\n')
    (PROJECT / 'audio/amplitude.json').write_text(json.dumps(amplitudes) + '\n')
    # Sidecar speaks delivered-video time: voice at original speed, reached
    # through the authored->video map written by tools/natural_voice.py.
    knots = json.loads((PROJECT / 'audio/timewarp.json').read_text())['knots']
    def video(a):
        for (t0, a0), (t1, a1) in zip(knots, knots[1:]):
            if a <= a1: return t0 + (a - a0) * (t1 - t0) / (a1 - a0) if a1 > a0 else t0
        return knots[-1][0]
    srt = '\n\n'.join(f"{i}\n{timestamp(video(c['start']))} --> {timestamp(video(c['end']))}\n{c['text']}"
                       for i, c in enumerate(captions, 1)) + '\n'
    (PROJECT / 'delivery/captions.srt').write_text(srt)
    print(json.dumps({'duration': duration, 'frames': frames, 'captions': len(captions),
                      'chapters': [(c['index'], c['start'], c['end']) for c in chapters]}, indent=2))


if __name__ == '__main__':
    main()
