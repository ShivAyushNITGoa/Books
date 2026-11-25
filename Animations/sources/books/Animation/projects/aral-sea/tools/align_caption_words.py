#!/usr/bin/env python3
"""Align the exact approved transcript to the FINAL clean narration waveform.

PocketSphinx acoustic forced alignment, 10 ms frame precision. No word-weight
estimates and no audio, paragraph, shot or soundtrack changes. Alignment is an
acoustic estimate, not a claim of frame-perfect human verification.
"""
import hashlib
import importlib.metadata
import json
from pathlib import Path
import re
import subprocess
from pocketsphinx import Decoder
from prepare_audio import ENCODER
P=Path(__file__).resolve().parents[1]

def token(text):
    return re.sub(r"[^a-z0-9']",'',text.lower())

# Compound display tokens retain their exact spelling, punctuation and case.
# Numbers are aligned as a single display token over their spoken expansion.
PRONUNCIATIONS={
 'driedup':'dried up','halfburied':'half buried','1960s':'nineteen sixties',
 'fourthlargest':'fourth largest','60000':'sixty thousand','harbours':'harbors',
 'amu':'AA M UW','syr':'S IH R','darya':'D AA R Y AH',
 '1970s':'nineteen seventies','1980s':'nineteen eighties',
 'lakebed':'lake bed','2014':'twenty fourteen','kokaral':'kok aral',
}

def main():
    n=json.loads((P/'narration.json').read_text())
    words=[]
    for chapter in n['chapters']:
        decoder=Decoder(lm=None,loglevel='ERROR',samprate=16000)
        display=chapter['text'].split()
        normalized=[token(w) for w in display]
        for key in dict.fromkeys(normalized):
            if decoder.lookup_word(key):continue
            expansion=PRONUNCIATIONS[key]
            phones=expansion if expansion==expansion.upper() else ' '.join(decoder.lookup_word(w) for w in expansion.split())
            decoder.add_word(key,phones,False)
        decoder.set_align_text(' '.join(normalized))
        raw=subprocess.check_output([ENCODER,'-v','error','-ss',str(chapter['start']),'-i',str(P/'delivery/voiceover.flac'),
            '-t',str(chapter['end']-chapter['start']),'-ar','16000','-ac','1','-f','s16le','-'])
        decoder.start_utt();decoder.process_raw(raw,full_utt=True);decoder.end_utt()
        aligned=[s for s in decoder.seg() if not s.word.startswith('<')]
        actual=[re.sub(r'\(\d+\)$','',s.word) for s in aligned]
        assert actual==normalized,f'Incomplete/mismatched alignment in take {chapter["index"]}'
        for text,key,s in zip(display,normalized,aligned):
            start=round(chapter['start']+s.start_frame*.01,6)
            end=min(n['duration'],round(chapter['start']+(s.end_frame+1)*.01,6))
            assert end>start
            if words:assert start>=words[-1]['end']-1e-6
            words.append({'index':len(words),'text':text,'start':start,'end':end,'take':chapter['index']})
        print(f'Aligned take {chapter["index"]}: {len(display)} exact display tokens')
    # Short stable phrases; break at true acoustic pauses, not evenly spaced time.
    groups=[];current=[]
    def flush():
        if not current:return
        groups.append({'index':len(groups),'start':current[0]['start'],'end':current[-1]['end'],
                       'wordStart':current[0]['index'],'wordEnd':current[-1]['index']+1,
                       'text':' '.join(w['text'] for w in current)})
        current.clear()
    for word in words:
        if current and (len(current)>=8 or word['start']-current[-1]['end']>.38 or
                        (re.search(r'[.!?]$',current[-1]['text']) and len(current)>=3)):
            flush()
        current.append(word)
    flush()
    for i,g in enumerate(groups):
        # Hold the phrase briefly after speech, but never highlight a word in silence.
        next_start=groups[i+1]['start'] if i+1<len(groups) else n['duration']
        g['displayEnd']=round(min(g['end']+.2,next_start),6)
    output={'version':1,'voice':'voice-04','tempo':1.2,'duration':n['duration'],
      'narrationSha256':hashlib.sha256((P/'delivery/voiceover.flac').read_bytes()).hexdigest(),
      'method':'PocketSphinx exact-transcript acoustic forced alignment on final clean 1.2x narration, independently per take',
      'alignerVersion':importlib.metadata.version('pocketsphinx'),'analysisSampleRate':16000,'frameSeconds':.01,
      'caveat':'Word boundaries are acoustic estimates. Number/compound display tokens span their spoken expansion. No full-length human timing approval claimed.',
      'words':words,'captions':groups}
    assert ' '.join(w['text'] for w in words)==' '.join(' '.join(c['text'].split()) for c in n['chapters'])
    (P/'delivery/captions-word-timed.json').write_text(json.dumps(output,indent=2)+'\n')
    report={'words':len(words),'phrases':len(groups),'duration':n['duration'],'narrationSha256':output['narrationSha256'],
      'method':output['method'],'alignerVersion':output['alignerVersion'],'frameSeconds':.01,
      'shortWordCountUnder30ms':sum(w['end']-w['start']<.029 for w in words),
      'longTokensOver1500ms':[w for w in words if w['end']-w['start']>1.5],
      'caveat':output['caveat']}
    (P/'delivery/word-caption-alignment-report.json').write_text(json.dumps(report,indent=2)+'\n')
    print(json.dumps(report,indent=2))

if __name__=='__main__':main()
