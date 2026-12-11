#!/usr/bin/env python3
"""Narration-locked timeline preparation.

Decodes the generated VO chunks, estimates word-level timings from punctuation
and measured pauses, inserts silent chapter-title gaps, concatenates one mono
VO master, and writes the words/chapters JSON consumed by the renderer.
"""
import json, math, os, re, subprocess, sys, wave
from pathlib import Path
import numpy as np
import imageio_ffmpeg

ROOT = Path(__file__).resolve().parent.parent
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
SR = 48000
HOP = 480  # 10 ms

def decode(path):
    cmd = [FFMPEG, '-v', 'error', '-i', str(path), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-']
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype='<f4').copy()

def rms_envelope(x, hop=HOP):
    n = len(x) // hop
    y = x[:n*hop].reshape(n, hop)
    return np.sqrt(np.mean(y*y, axis=1) + 1e-12)

def split_sentences(text):
    # Sentence boundary: . ! ? (optionally followed by a closing quote) then whitespace.
    out, start = [], 0
    i = 0
    while i < len(text):
        c = text[i]
        if c in '.!?':
            j = i + 1
            if j < len(text) and text[j] in '"\u201d\u2019':
                j += 1
            if j < len(text) and text[j].isspace():
                # avoid splitting common abbreviations / decimals
                if c == '.' and i >= 1 and text[i-1].isdigit() and j < len(text) and text[j+1].isdigit():
                    i += 1; continue
                out.append(text[start:i+ (j-i) if j < len(text) and text[j].isspace() else i+1].strip())
                # include the closing quote, not the whitespace
                k = j
                while k < len(text) and text[k].isspace(): k += 1
                start = k; i = k; continue
        i += 1
    tail = text[start:].strip()
    if tail: out.append(tail)
    return [s for s in out if s]

def syllables(word):
    w = re.sub(r'[^a-z]', '', word.lower())
    if not w: return 1
    groups = re.findall(r'[aeiouy]+', w)
    n = max(1, len(groups))
    if w.endswith('e') and not w.endswith('le') and n > 1:
        n -= 1
    if w.endswith('le') and len(w) > 2 and w[-3] not in 'aeiouy':
        n += 1
    return n

TOKEN = re.compile(r"[A-Za-z0-9]+(?:['\u2019-][A-Za-z0-9]+)*|[^\sA-Za-z0-9]")
def sentence_tokens(s):
    return TOKEN.findall(s)

def sentence_weight(s):
    toks = sentence_tokens(s)
    w = 2.2  # base pause allowance
    for t in toks:
        if re.match(r'^[A-Za-z0-9]', t):
            w += syllables(t)
        elif t in ',;:':
            w += 0.55
        elif t in '\u2014\u2013-':
            w += 0.9
        elif t in '.!?':
            w += 1.2
    return w

def detect_pauses(env, threshold):
    mask = env < threshold
    pauses = []
    i = 0
    while i < len(mask):
        if mask[i]:
            j = i
            while j < len(mask) and mask[j]: j += 1
            if (j-i)*HOP/SR >= 0.075:
                pauses.append((i*HOP/SR, j*HOP/SR))
            i = j
        else:
            i += 1
    return pauses

def estimate_chunk(x, text):
    env = rms_envelope(x)
    peak = float(np.max(np.abs(x))) or 1.0
    p95 = float(np.percentile(env, 95)) or peak
    threshold = max(p95 * 0.16, peak * 0.008)
    pauses = detect_pauses(env, threshold)
    sents = split_sentences(text)
    if not sents: return [], 0.0
    weights = np.array([sentence_weight(s) for s in sents], dtype=float)
    total = weights.sum()
    dur = len(x) / SR
    # proportional estimates, with a tiny lead-in/out
    usable = max(0.2, dur - 0.12)
    bounds = [0.06 + usable * float(np.cumsum(weights)[:-1].sum() / total)]
    bounds = [0.06 + usable * float(c/total) for c in np.cumsum(weights)[:-1]]
    # Match measured pauses to estimated boundaries, in order.
    used = set()
    for k, b in enumerate(bounds):
        best = None; bestd = 1e9
        for pi, (a, z) in enumerate(pauses):
            if pi in used: continue
            mid = (a+z)/2
            if abs(mid - b) < 1.15 and abs(mid-b) < bestd:
                best = mid; bestd = abs(mid-b); bestpi = pi
        if best is not None:
            used.add(bestpi); bounds[k] = best
    # keep strictly increasing and inside the chunk
    for k in range(1, len(bounds)):
        if bounds[k] <= bounds[k-1] + 0.18:
            bounds[k] = bounds[k-1] + 0.18
    for k in range(len(bounds)-2, -1, -1):
        if bounds[k] >= bounds[k+1] - 0.18:
            bounds[k] = bounds[k+1] - 0.18
    bounds = [max(0.03, min(dur-0.03, b)) for b in bounds]
    # Build word timings.
    words = []
    for si, sent in enumerate(sents):
        a = 0.06 if si == 0 else bounds[si-1]
        b = dur - 0.06 if si == len(sents)-1 else bounds[si]
        if b - a < 0.25:
            b = a + 0.25
        toks = sentence_tokens(sent)
        # punctuation gaps inside a sentence
        gaps = []
        for i, t in enumerate(toks):
            gaps.append(0.0)
            if i < len(toks)-1:
                if t in ',;:': gaps[-1] = 0.055
                elif t in '\u2014\u2013-': gaps[-1] = 0.10
        gap_total = sum(gaps)
        wsum = sum(syllables(t) for t in toks if re.match(r'^[A-Za-z0-9]', t)) or 1.0
        avail = max(0.1, (b-a) - gap_total)
        cursor = a
        for i, t in enumerate(toks):
            if re.match(r'^[A-Za-z0-9]', t):
                w = syllables(t) / wsum * avail
                words.append({'w': t, 's': round(cursor, 3), 'e': round(cursor + w, 3),
                              'sentence': si, 'chapter': None})
                cursor += w
            if i < len(toks)-1:
                cursor += gaps[i]
    sent_meta=[]
    for si,sent in enumerate(sents):
        ws=[w for w in words if w.get('sentence')==si]
        if ws: sent_meta.append({'text':sent,'start':ws[0]['s'],'end':ws[-1]['e']})
    return words, dur, sent_meta

def main():
    chunks = json.loads((ROOT/'vo/chunks.json').read_text())['chunks']
    spec = json.loads((ROOT/'data/chapters.json').read_text())
    chapters = spec['chapters']
    by_chapter = {c['id']: [] for c in chapters}
    for c in chunks: by_chapter[c['chapter']].append(c)
    for cid in by_chapter: by_chapter[cid].sort(key=lambda c: c['chunk'])

    all_words = []
    all_sentences = []
    chunk_meta = []
    chapter_audio = {}
    cursor_chapter = 0.0
    for ch in chapters:
        gap = float(ch.get('gap', 0))
        chapter_start = cursor_chapter + gap
        arrs = []
        chunk_cursor = 0.0
        for c in by_chapter[ch['id']]:
            x = decode(ROOT/'vo'/f"{c['id']}.mp3")
            words, dur, sent_meta = estimate_chunk(x, c['text'])
            chunk_start = chapter_start + chunk_cursor
            # gentle level match to the chapter's running median
            rms = float(np.sqrt(np.mean(x*x))) or 1e-6
            arrs.append((x, rms, words, dur, c, chunk_start))
            chunk_cursor += dur
        if arrs:
            rmses = np.array([a[1] for a in arrs])
            target = float(np.median(rmses))
            for idx, (x, rms, words, dur, c, cstart) in enumerate(arrs):
                gain = float(np.clip(target / rms, 0.82, 1.22))
                x = x * gain
                cwords = []
                for w in words:
                    ww = dict(w); ww['s'] = round(w['s'] + cstart, 3); ww['e'] = round(w['e'] + cstart, 3)
                    ww['chapter'] = ch['id']; cwords.append(ww); all_words.append(ww)
                for sm in sent_meta:
                    ss=dict(sm); ss['start']=round(ss['start']+cstart,3); ss['end']=round(ss['end']+cstart,3); ss['chapter']=ch['id']; all_sentences.append(ss)
                chunk_meta.append({'id': c['id'], 'chapter': ch['id'], 'start': round(cstart,3),
                                   'duration': round(dur,3), 'words': cwords, 'text': c['text']})
                arrs[idx] = (x, rms, cwords, dur, c)
        audio = np.concatenate([a[0] for a in arrs]) if arrs else np.zeros(0, dtype=np.float32)
        chapter_audio[ch['id']] = audio
        cursor_chapter = chapter_start + (len(audio)/SR if len(audio) else 0)
        print(f"{ch['id']:12s} start={chapter_start:7.2f}s audio={len(audio)/SR:6.2f}s")

    # Assemble: chapter audio, silence gaps, outro silence.
    parts = []
    timeline = []
    cursor = 0.0
    for ch in chapters:
        gap = float(ch.get('gap', 0))
        if gap > 0:
            parts.append(np.zeros(int(gap*SR), dtype=np.float32))
            cursor += gap
        start = cursor
        a = chapter_audio[ch['id']]
        parts.append(a); cursor += len(a)/SR
        timeline.append({'id': ch['id'], 'title': ch['title'], 'subtitle': ch['subtitle'],
                         'gap': gap, 'gapStart': round(start-gap,3), 't0': round(start,3),
                         'voEnd': round(cursor,3), 'duration': round(len(a)/SR,3)})
    outro = float(spec.get('outroSilence', 90))
    parts.append(np.zeros(int(outro*SR), dtype=np.float32))
    cursor += outro
    total = cursor

    y = np.concatenate(parts) if parts else np.zeros(0, dtype=np.float32)
    peak = float(np.max(np.abs(y))) or 1.0
    y = y * (0.89 / peak)
    pcm = np.clip(y, -1, 1)
    pcm16 = (pcm * 32767).astype('<i2')
    (ROOT/'audio').mkdir(exist_ok=True)
    with wave.open(str(ROOT/'audio'/'vo-full.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(pcm16.tobytes())
    subprocess.run([FFMPEG, '-v', 'error', '-y', '-i', str(ROOT/'audio'/'vo-full.wav'),
                    '-ac', '1', '-ar', str(SR), '-b:a', '80k', str(ROOT/'audio'/'vo-full.mp3')], check=True)

    for t in timeline:
        t['end'] = round(t['voEnd'] + (float(chapters[[c['id'] for c in chapters].index(t['id'])].get('gap',0)) if False else 0),3)
    # credits begin after the final narration
    timeline[-1]['creditsStart'] = round(timeline[-1]['voEnd'],3)
    out = {'duration': round(total,3), 'voEnd': round(timeline[-1]['voEnd'],3),
           'outroSilence': outro, 'chapters': timeline}
    (ROOT/'data'/'chapters.json').write_text(json.dumps(out, indent=2) + '\n')
    (ROOT/'data'/'words.json').write_text(json.dumps([{'w': w['w'], 's': w['s'], 'e': w['e'], 'sentence': w.get('sentence')} for w in all_words], indent=2) + '\n')
    (ROOT/'data'/'sentences.json').write_text(json.dumps([{'text': s['text'], 'start': s['start'], 'end': s['end'], 'chapter': s['chapter']} for s in all_sentences], indent=2) + '\n')
    (ROOT/'vo'/'word-timings.json').write_text(json.dumps({'chunks': chunk_meta, 'total': round(total,3)}, indent=2) + '\n')
    print(f"TOTAL {total:.2f}s  words={len(all_words)}  chapters={len(timeline)}")

if __name__ == '__main__':
    main()
