#!/usr/bin/env python3
"""Voice assembly, forced word alignment and 2–3 word captions for the sewing-machine short (AnimationJsx).

The six voice-28 takes play at their ORIGINAL speed (no stretch, no speed-up).
The picture is authored directly on this voice clock, so there is no time map:
narration time == video time.

  1. PocketSphinx forced alignment of every script token  -> audio/words.json
  2. takes laid end to end with fixed breaths               -> delivery/voiceover.flac
     (loudness-normalised to -16 LUFS / -1.5 dBTP, 48 kHz)
  3. narration.json (chapters, captions with per-word times) + delivery/captions.srt

Run from Animation/:  .venv/bin/python projects/sewing-machine/tools/prepare_audio.py
"""
import hashlib
import json
import math
import os
from pathlib import Path
import re
import shutil
import subprocess

from pocketsphinx import Decoder, get_model_path

PROJECT = Path(__file__).resolve().parents[1]
RATE = 48000
FPS = 24
LEAD_IN = 0.45      # silence before the first word (title + establishing move)
BREATH = 0.45       # silence between takes (chapter transfer)
TAIL = 2.35         # logo hold after the last word
EXTRA = {"needle's": 'N IY D AH L Z', "machine's": 'M AH SH IY N Z'}
DISPLAY = {}  # spoken -> shown in captions ('Animation J S X!' is merged to 'AnimationJsx!' below)


def ffmpeg():
    found = os.environ.get('FFMPEG_PATH') or shutil.which('ffmpeg')
    if found:
        return found
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()


FF = ffmpeg()


def run(*args, binary=False):
    r = subprocess.run([FF, '-hide_banner', '-v', 'error', *map(str, args)], capture_output=True)
    if r.returncode:
        raise RuntimeError(r.stderr.decode(errors='replace'))
    return r.stdout if binary else r.stdout.decode()


def timestamp(s):
    ms = round(s * 1000)
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f'{h:02}:{m:02}:{s:02},{ms:03}'


def spoken(token):
    out = []
    for part in token.split('-'):   # door-edge, door-open -> two spoken words
        bare = re.sub(r"[^A-Za-z0-9']", '', part).lower().strip("'")
        if bare: out.append(bare)
    return out


def align(takes):
    model = get_model_path()
    dictionary = Path(model, 'en-us/cmudict-en-us.dict')
    known = {l.split()[0].split('(')[0] for l in dictionary.read_text(errors='replace').splitlines() if l}
    decoder = Decoder(hmm=os.path.join(model, 'en-us/en-us'), dict=str(dictionary), logfn=os.devnull)
    for word, phones in EXTRA.items():
        if word in known: continue
        decoder.add_word(word, phones, True)
        known.add(word)
    out = []
    for take in takes:
        tokens = take['text'].split()
        owners, words = [], []
        for i, token in enumerate(tokens):
            for w in spoken(token):
                if w not in known:
                    raise ValueError(f'{take["file"]}: "{w}" is not in the pronunciation dictionary')
                owners.append(i)
                words.append(w)
        pcm = run('-i', PROJECT / 'audio' / take['file'], '-ac', 1, '-ar', 16000, '-f', 's16le', '-', binary=True)
        decoder.set_align_text(' '.join(words))
        decoder.start_utt()
        decoder.process_raw(pcm, full_utt=True)
        decoder.end_utt()
        seg = [s for s in decoder.seg() if not s.word.startswith('<') and s.word != '[NOISE]']
        got = [(re.sub(r'\(\d+\)$', '', s.word), s.start_frame / 100, (s.end_frame + 1) / 100) for s in seg]
        if [g[0] for g in got] != words:
            raise ValueError(f'{take["file"]}: alignment did not cover the script words')
        spans = {}
        for owner, (_, a, b) in zip(owners, got):
            f, l = spans.get(owner, (a, b))
            spans[owner] = (min(f, a), max(l, b))
        out.append({'file': take['file'], 'words': [
            {'text': t, 'start': round(spans[i][0], 3), 'end': round(spans[i][1], 3)} for i, t in enumerate(tokens)]})
    return out


ARTICLES = set('a an the its his her their your my our this those these'.split())
FUNCTION_WORDS = set('''of to in on at for with and but so or that was were would could had has have
    is be as from like into than then by without while because'''.split())
KEEP_TOGETHER = {('two', 'pieces'), ('single', 'knot'), ('two', 'threads'), ('metal', 'plate?'), ('sewing', 'machine'), ('one', 'stitch!'),
                 ('upper', 'thread'), ('tension', 'discs'), ('take', 'up'), ('take-up', 'lever'), ('the', 'bobbin.'), ('main', 'shaft.'),
                 ('rotating', 'hook'), ('bobbin', 'case,'), ('bobbin', 'thread.'), ('one', 'stitch.'), ('straight', 'line?'), ('feed', 'dogs'),
                 ('needle', 'plate,'), ('presser', 'foot'), ('needle', 'down,'), ('loop', 'caught,'), ('threads', 'tightened,'), ('fabric', 'moved.'),
                 ('strong', 'seam!'), ('tiny', 'stitches'), ('miniature', 'dance'), ('the', 'fabric.'), ('Animation', 'J'), ('J', 'S'), ('S', 'X!'), ('clever', 'part!')}
SENTENCE_END = re.compile(r'[.!?…]$')


def short_groups(words):
    """2–3 word cues by dynamic programming: break at sentence ends, commas and
    pauses; never strand a function word at the end of a cue."""
    n = len(words)

    def boundary(i):
        if i == n - 1:
            return 0.0
        text, pause = words[i]['text'], words[i + 1]['start'] - words[i]['end']
        cost = 0.0 if SENTENCE_END.search(text) else 0.5 if re.search(r'[,;:]$', text) or pause > .25 \
            else 1.0 if pause > .15 else 2.0
        bare = re.sub(r"[^a-z']", '', text.lower())
        if not re.search(r'[.,!?…;:]$', text):
            cost += 4.0 if bare in ARTICLES else 1.5 if bare in FUNCTION_WORDS else 0.0
        if (text, words[i + 1]['text']) in KEEP_TOGETHER:
            cost += 4.0
        return cost

    def group(a, b):
        cost = {1: 20.0, 2: 0.6, 3: 0.0}[b - a + 1]
        if words[b]['end'] - words[a]['start'] < .35:
            cost += 10 * (.35 - (words[b]['end'] - words[a]['start']))
        for k in range(a, b):
            cost += 8.0 if SENTENCE_END.search(words[k]['text']) else 1.5 if re.search(r'[,;:]$', words[k]['text']) else 0
        return cost + boundary(b)

    best, back = [0.0] + [math.inf] * n, [0] * (n + 1)
    for end in range(1, n + 1):
        for size in (1, 2, 3):
            s = end - size
            if s >= 0 and best[s] + group(s, end - 1) < best[end]:
                best[end], back[end] = best[s] + group(s, end - 1), s
    groups, end = [], n
    while end:
        groups.append((back[end], end - 1))
        end = back[end]
    return groups[::-1]


def main():
    takes = json.loads((PROJECT / 'audio/takes.json').read_text())
    body = (PROJECT / 'script.txt').read_text().split('\n\n', 1)[1]
    assert ' '.join(body.split()) == ' '.join(t['text'] for t in takes), 'script.txt and takes.json differ'
    aligned = align(takes)
    (PROJECT / 'audio/words.json').write_text(json.dumps({
        'method': 'PocketSphinx forced alignment (en-us acoustic model, CMU dictionary), 10 ms frames',
        'takes': aligned}, indent=1) + '\n')
    data = bytearray(bytes(round(LEAD_IN * RATE) * 2))
    chapters, captions, words_all = [], [], []
    for take, al in zip(takes, aligned):
        pcm = run('-i', PROJECT / 'audio' / take['file'], '-ac', 1, '-ar', RATE, '-f', 's16le', '-', binary=True)
        start = len(data) / (RATE * 2)
        duration = len(pcm) / (RATE * 2)
        w = al['words']
        for a, b in short_groups(w):
            lead = w[a]['start'] - 0.06
            if a:
                lead = max(lead, w[a - 1]['end'])
            captions.append({
                'start': round(start + max(0.0, lead), 4), 'end': round(start + w[b]['end'] + 0.3, 4),
                'text': ' '.join(DISPLAY.get(x['text'], x['text']) for x in w[a:b + 1]),
                'words': [{'text': DISPLAY.get(x['text'], x['text']), 'start': round(start + x['start'], 4),
                           'end': round(start + x['end'], 4)} for x in w[a:b + 1]]})
        words_all += [{'text': x['text'], 'start': round(start + x['start'], 4), 'end': round(start + x['end'], 4),
                       'chapter': take['chapter']} for x in w]
        chapters.append({'index': take['index'], 'name': take['chapter'], 'start': round(start, 4),
                         'speechStart': round(start + w[0]['start'], 4), 'speechEnd': round(start + w[-1]['end'], 4),
                         'end': round(start + duration + BREATH, 4), 'duration': round(duration, 4),
                         'text': take['text'], 'source': 'audio/' + take['file'],
                         'sha256': hashlib.sha256((PROJECT / 'audio' / take['file']).read_bytes()).hexdigest()})
        data.extend(pcm)
        data.extend(bytes(round(BREATH * RATE) * 2))
    for cue in captions:   # the brand is spoken letter by letter but shown as one word
        if cue['text'].endswith('J S X!') or cue['text'] in ('J S X!', 'S X!', 'X!'):
            pass
    merged = []
    for cue in captions:
        if merged and re.fullmatch(r"(J |S |X!|J S|S X!|J S X!)+.*", cue['text']) and 'Animation' in merged[-1]['text'] + cue['text']:
            prev = merged[-1]; prev['text'] = (prev['text'] + ' ' + cue['text']); prev['words'] += cue['words']; prev['end'] = cue['end']
        else:
            merged.append(cue)
    captions[:] = merged
    for cue in captions:
        if 'Animation J' in cue['text'] or cue['text'].startswith('J S'):
            spoken_brand = [w for w in cue['words'] if w['text'] in ('Animation', 'J', 'S', 'X!')]
            if spoken_brand and spoken_brand[0]['text'] == 'Animation':
                keep = [w for w in cue['words'] if w not in spoken_brand]
                brand = {'text': 'AnimationJsx!', 'start': spoken_brand[0]['start'], 'end': spoken_brand[-1]['end']}
                cue['words'] = keep + [brand]; cue['text'] = ' '.join(w['text'] for w in cue['words'])
    for cue, nxt in zip(captions, captions[1:]):
        if nxt['start'] - cue['end'] < 0.25:
            cue['end'] = nxt['start']
        cue['end'] = min(cue['end'], nxt['start'])
    for i, cue in enumerate(captions):  # minimum 0.4 s on screen: show early, never before the previous word ended
        short = 0.4 - (cue['end'] - cue['start'])
        if short > 0 and i:
            prev = captions[i - 1]
            give = max(0.0, min(short, cue['start'] - prev['words'][-1]['end'], prev['end'] - prev['start'] - 0.4))
            cue['start'] = round(cue['start'] - give, 4)
            prev['end'] = min(prev['end'], cue['start'])
    chapters[-1]['end'] = round(chapters[-1]['speechEnd'] + TAIL, 4)
    frames = math.ceil(chapters[-1]['end'] * FPS)
    duration = frames / FPS
    data = data[:round(duration * RATE) * 2]
    data.extend(bytes(round(duration * RATE) * 2 - len(data)))
    out = PROJECT.parents[1] / 'output/sewing-machine'
    out.mkdir(parents=True, exist_ok=True)
    raw = out / 'voice.pcm'
    raw.write_bytes(data)
    voice = PROJECT / 'delivery/voiceover.flac'
    run('-y', '-f', 's16le', '-ar', RATE, '-ac', 1, '-i', raw, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=9',
        '-ar', RATE, '-c:a', 'flac', voice)
    meta = {'title': 'How Does a Sewing Machine Work?', 'thumbnail': 'NO KNOTS?!',
            'voice': 'voice-28 (same male voice as the vending-machine / elevator-doors shorts), six takes; delivered at 1.1x',
            'fps': FPS, 'duration': duration, 'frames': frames, 'chapters': chapters, 'captions': captions,
            'captionTiming': '2–3 word cues, per-word times from PocketSphinx forced alignment (audio/words.json)',
            'voiceoverSha256': hashlib.sha256(voice.read_bytes()).hexdigest()}
    (PROJECT / 'narration.json').write_text(json.dumps(meta, indent=1) + '\n')
    (PROJECT / 'audio/words-global.json').write_text(json.dumps(words_all) + '\n')
    (PROJECT / 'delivery/captions.srt').write_text('\n\n'.join(
        f"{i}\n{timestamp(c['start'])} --> {timestamp(c['end'])}\n{c['text']}" for i, c in enumerate(captions, 1)) + '\n')
    print(json.dumps({'duration': duration, 'frames': frames, 'captions': len(captions),
                      'chapters': [(c['name'], c['start'], c['speechEnd'], c['end']) for c in chapters]}, indent=1))


if __name__ == '__main__':
    main()
