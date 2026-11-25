#!/usr/bin/env python3
"""Rebuild from selected original MP3s, insert tagged pauses, then ONE atempo.

Emotion names are documentary direction, not supported synthesizer controls.
Pause-aligned paragraph/caption estimates are not phonetic forced alignment.
No video rendering or changes to another project occur here.
"""
import hashlib
import json
import math
from pathlib import Path
import subprocess
import sys
from prepare_audio import ENCODER, RATE, caption_groups, timestamp

P = Path(__file__).resolve().parents[1]
OUT = P.parents[1] / 'output/aral-sea'
SPEED = 1.2


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    # Always start over from immutable source takes, never an existing master.
    for tool in ('prepare_audio.py', 'build_timeline.py'):
        subprocess.run([sys.executable, str(P / 'tools' / tool)], check=True)
    n = json.loads((P / 'narration.json').read_text())
    direction = json.loads((P / 'audio/direction.json').read_text())
    takes = json.loads((P / 'audio/takes.json').read_text())
    segments = n['segments']
    assert [s['text'] for s in segments] == [d['text'] for d in direction['paragraphs']]
    edits = []
    for s, d in zip(segments, direction['paragraphs']):
        seconds = d['pauseBeforeSecondsAtFinalTempo']
        if seconds:
            edits.append({'paragraph': s['index'], 'sourceSample': round(s['start'] * RATE),
                          'insertSamples': round(seconds * SPEED * RATE),
                          'addedSecondsAtFinalTempo': seconds,
                          'reason': d['tag'] or d['activeDirection']})
    raw = subprocess.check_output([ENCODER, '-v', 'error', '-i', str(P / 'delivery/voiceover.flac'),
                                   '-ar', str(RATE), '-ac', '1', '-f', 's16le', '-'])
    assembled = bytearray()
    previous = 0
    for e in edits:
        boundary = e['sourceSample'] * 2
        assert previous <= boundary <= len(raw)
        assembled.extend(raw[previous:boundary])
        assembled.extend(bytes(e['insertSamples'] * 2))
        previous = boundary
    assembled.extend(raw[previous:])
    pcm = OUT / 'directed-original-tempo.pcm'
    pcm.write_bytes(assembled)
    original = OUT / 'directed-original-tempo.flac'
    subprocess.run([ENCODER, '-v', 'error', '-y', '-f', 's16le', '-ar', str(RATE), '-ac', '1',
                    '-i', str(pcm), '-c:a', 'flac', str(original)], check=True)
    original_duration = len(assembled) / (2 * RATE)
    duration = math.ceil(original_duration / SPEED * 24) / 24
    # Preserve final-duration frame padding without stacking a second tempo pass.
    samples = round(duration * RATE)
    filters = (f'atempo={SPEED},loudnorm=I=-16:TP=-1.5:LRA=9,aresample={RATE},'
               f'apad=whole_len={samples},atrim=end_sample={samples},asetpts=N/SR/TB')
    master = P / 'delivery/voiceover.flac'
    subprocess.run([ENCODER, '-v', 'error', '-y', '-i', str(original), '-af', filters,
                    '-ar', str(RATE), '-ac', '1', '-c:a', 'flac', str(master)], check=True)
    mp3 = P / 'delivery/aral-sea-directed-voice04-1.2x.mp3'
    subprocess.run([ENCODER, '-v', 'error', '-y', '-i', str(master), '-c:a', 'libmp3lame',
                    '-b:a', '192k', '-metadata', f'title={direction["title"]}',
                    '-metadata', 'comment=Voice-04. Punctuation-guided delivery and edited pauses; emotion tags not natively supported.',
                    str(mp3)], check=True)

    def warp(t, ending=False):
        sample = round(t * RATE)
        added = sum(e['insertSamples'] for e in edits
                    if e['sourceSample'] < sample or (not ending and e['sourceSample'] == sample))
        return round((t + added / RATE) / SPEED, 6)

    for collection in ('chapters', 'segments'):
        for item in n[collection]:
            for key in ('start', 'end', 'speechStart', 'speechEnd'):
                if key in item:
                    item[key] = warp(item[key], ending=key in ('end', 'speechEnd'))
            if 'duration' in item:
                item['duration'] = round(item['end'] - item['start'], 6)
    # Rebuild captions strictly inside the edited paragraph intervals; never span
    # an inserted editorial pause or display bracketed direction to the viewer.
    captions = []
    for s, d in zip(segments, direction['paragraphs']):
        s['direction'] = d['activeDirection']
        groups = caption_groups(s['text'])
        weights = [len(g.replace(' ', '')) + 2 * len(g.split()) for g in groups]
        cumulative = 0
        for g, weight in zip(groups, weights):
            a = s['start'] + (s['end'] - s['start']) * cumulative / sum(weights)
            cumulative += weight
            b = s['start'] + (s['end'] - s['start']) * cumulative / sum(weights)
            captions.append({'start': round(a, 6), 'end': round(max(a + .001, b - .025), 6), 'text': g})
    n.update(title=direction['title'], captions=captions, duration=duration,
             frames=round(duration * 24), voice='voice-04',
             tempo={'factor': SPEED, 'filter': 'atempo=1.2', 'pitchPreserved': True,
                    'originalDurationWithEditorialPauses': original_duration,
                    'source': 'Seven directed original MP3 takes; originals-first assembly; one tempo pass',
                    'framePaddingSeconds': duration - original_duration / SPEED},
             performance={'nativeEmotionTagSupport': False, 'tagsSpoken': False,
                          'method': direction['method'], 'pauseEdits': edits},
             voiceoverSha256=digest(master), mp3Sha256=digest(mp3))
    (P / 'narration.json').write_text(json.dumps(n, indent=2) + '\n')
    (P / 'delivery/captions.srt').write_text('\n\n'.join(
        f"{i}\n{timestamp(c['start'])} --> {timestamp(c['end'])}\n{c['text']}"
        for i, c in enumerate(captions, 1)) + '\n')
    # Re-measure final audio for animation instead of leaving baseline amplitude times.
    from prepare_audio import speech_bins
    final_pcm = subprocess.check_output([ENCODER, '-v', 'error', '-i', str(master),
                                         '-ac', '1', '-ar', str(RATE), '-f', 's16le', '-'])
    rms, _ = speech_bins(final_pcm)
    (P / 'audio/amplitude.json').write_text(json.dumps([{'start': 0, 'step': .02,
                                                       'rms': [round(v, 4) for v in rms]}]) + '\n')
    report = {'title': n['title'], 'voice': n['voice'], 'tempo': n['tempo'],
              'duration': duration, 'frames': n['frames'], 'paragraphs': len(segments),
              'captions': len(captions), 'editorialPauseCount': len(edits),
              'nativeEmotionTagSupport': False, 'tagsSpoken': False,
              'inputs': [{'file': t['file'], 'sha256': digest(P / 'audio' / t['file'])} for t in takes],
              'outputs': [{'file': str(path.relative_to(P)), 'sha256': digest(path),
                           'bytes': path.stat().st_size} for path in (master, mp3)],
              'limitations': ['Emotion delivery is punctuation-guided, not tag-controlled.',
                              'Caption/paragraph boundaries use measured pauses and word weights, not phonetic forced alignment.',
                              'Technical checks are not a claim of human full-length listening approval.']}
    (P / 'delivery/audio-report.json').write_text(json.dumps(report, indent=2) + '\n')
    print(json.dumps(report, indent=2))


if __name__ == '__main__':
    main()
