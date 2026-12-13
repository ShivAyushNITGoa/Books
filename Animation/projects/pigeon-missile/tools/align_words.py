#!/usr/bin/env python3
"""Forced-align the exact script words of every narration take.

Writes audio/words.json: per take, every script token (as written in
audio/takes.json, punctuation kept) with take-local start/end seconds measured
by PocketSphinx forced alignment against the CMU dictionary. prepare_audio.py
uses these times for short (2–3 word) caption cues and the active-word
highlight; without this file it falls back to speech-activity weighting.

Needs the Animation virtualenv (pocketsphinx, imageio_ffmpeg). From Animation/:
  .venv/bin/python projects/pigeon-missile/tools/align_words.py
"""
import json
import os
from pathlib import Path
import re
import shutil
import subprocess

from pocketsphinx import Decoder, get_model_path

PROJECT = Path(__file__).resolve().parents[1]
REPO = PROJECT.parents[2]


def encoder():
    found = os.environ.get('FFMPEG_PATH') or shutil.which('ffmpeg')
    if found:
        return found
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()


NUMBERS = {'1944': ['nineteen', 'forty', 'four']}
# Script words missing from the CMU dictionary.
EXTRA = {'pecked': 'P EH K T', 'pecks': 'P EH K S'}


def spoken(token):
    """Script token -> dictionary words actually spoken for it."""
    bare = re.sub(r"[^A-Za-z0-9']", '', token).lower().strip("'")
    if bare in NUMBERS:
        return NUMBERS[bare]
    return [bare] if bare else []


def main():
    model = get_model_path()
    dictionary = Path(model, 'en-us/cmudict-en-us.dict')
    known = {line.split()[0].split('(')[0] for line in dictionary.read_text(errors='replace').splitlines() if line}
    decoder = Decoder(hmm=os.path.join(model, 'en-us/en-us'), dict=str(dictionary), logfn=os.devnull)
    for word, phones in EXTRA.items():
        decoder.add_word(word, phones, True)
        known.add(word)
    takes = json.loads((PROJECT / 'audio/takes.json').read_text())
    ff = encoder()
    result = []
    for take in takes:
        tokens = take['text'].split()
        owners, words = [], []
        for index, token in enumerate(tokens):
            for word in spoken(token):
                if word not in known:
                    raise ValueError(f'{take["file"]}: "{word}" is not in the pronunciation dictionary')
                owners.append(index)
                words.append(word)
        pcm = subprocess.run([ff, '-v', 'error', '-i', PROJECT / 'audio' / take['file'],
                              '-ac', '1', '-ar', '16000', '-f', 's16le', '-'],
                             capture_output=True, check=True).stdout
        decoder.set_align_text(' '.join(words))
        decoder.start_utt()
        decoder.process_raw(pcm, full_utt=True)
        decoder.end_utt()
        segments = [s for s in decoder.seg() if not s.word.startswith('<') and s.word != '[NOISE]']
        aligned = [(re.sub(r'\(\d+\)$', '', s.word), s.start_frame / 100, (s.end_frame + 1) / 100)
                   for s in segments]
        if [a[0] for a in aligned] != words:
            raise ValueError(f'{take["file"]}: alignment did not cover the script words')
        spans = {}
        for owner, (_, start, end) in zip(owners, aligned):
            first, last = spans.get(owner, (start, end))
            spans[owner] = (min(first, start), max(last, end))
        entries = []
        for index, token in enumerate(tokens):
            if index not in spans:
                raise ValueError(f'{take["file"]}: token "{token}" has no aligned speech')
            start, end = spans[index]
            entries.append({'text': token, 'start': round(start, 3), 'end': round(end, 3)})
        result.append({'file': take['file'], 'words': entries})
        print(take['file'], len(entries), 'words', f"{entries[0]['start']:.2f}–{entries[-1]['end']:.2f}s")
    (PROJECT / 'audio/words.json').write_text(json.dumps({
        'method': 'PocketSphinx forced alignment (en-us acoustic model, CMU dictionary), 10 ms frames',
        'takes': result}, indent=1) + '\n')


if __name__ == '__main__':
    main()
