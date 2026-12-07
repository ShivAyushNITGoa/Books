"""VO08: transcript-constrained alignment of the 9 voice-24 replacement takes.

The takes re-narrate the recovered revision-08 script (script-vo08.txt) and
are placed on the film timeline at the same beat times as the original
narration (see VO08-REPLACEMENT.md). Each take is aligned with PocketSphinx
against its known transcript; words, phrases (sentences), captions and the
rev-08 chapter chrome land in narration-vo08.json. Audio is never re-timed.
"""
from pathlib import Path
import array, hashlib, json, re, subprocess
from pocketsphinx import Decoder
import imageio_ffmpeg

P = Path(__file__).resolve().parents[1]
FF = imageio_ffmpeg.get_ffmpeg_exe(); SR = 48000
# take file -> (placement start on the film timeline, sentences spoken)
TAKES = [
 ('vo08-g1.wav', 0.17, ["The glacier in Antarctica is bleeding.",
   "Bright red liquid pours out of a giant wall of ice, spreading across the frozen ground like an open wound.",
   "But this isn't a horror movie.",
   "The strangest part: the red liquid isn't from an animal, or a volcano — it comes from beneath the glacier."]),
 ('vo08-g2.wav', 18.87, ["This is Blood Falls.",
   "It lies in Antarctica's McMurdo Dry Valleys, where the Taylor Glacier meets the frozen landscape.",
   "Scientists first documented the phenomenon in nineteen eleven.",
   "For years, the red color looked impossible to explain.",
   "But the real story hid beneath the ice."]),
 ('vo08-g3.wav', 38.76, ["Beneath the glacier lies a salty reservoir of water, rich in iron —",
   "believed to be connected to an ancient marine environment, from a time when seawater flooded the valley.",
   "Then the glacier advanced, covering and isolating the salty water beneath.",
   "And somehow, this reservoir stayed liquid.",
   "How, in one of the coldest places on Earth?"]),
 ('vo08-g4.wav', 59.99, ["The answer is its high salt content.",
   "The salt lowers the freezing point, allowing the brine to stay liquid even in freezing conditions.",
   "And when this iron-rich water finally escapes, something incredible happens:",
   "the iron reacts with oxygen in the air."]),
 ('vo08-g5.wav', 76.29, ["Forming tiny oxidized, iron-rich particles.",
   "It's the same chemistry responsible for rust.",
   "And that reaction stains the ice a deep reddish orange.",
   "That's why the glacier appears to bleed.",
   "But there's something even stranger hiding beneath."]),
 ('vo08-g6.wav', 90.84, ["Scientists have discovered microorganisms living in this dark, salty environment.",
   "They survive without sunlight, using chemical reactions involving iron and sulfur to obtain energy."]),
 ('vo08-g7.wav', 103.50, ["Just tiny organisms surviving in an isolated world.",
   "That's what makes Blood Falls so fascinating.",
   "What looks like blood pouring from a glacier is actually a window into a hidden ecosystem."]),
 ('vo08-g8.wav', 115.33, ["A place where ancient salty water, unusual chemistry, and microscopic life have created one of Antarctica's strangest natural wonders."]),
 ('vo08-g9.wav', 124.30, ["Sometimes the most extraordinary things on Earth aren't on its surface.",
   "They're hidden underneath."]),
]
TOTAL = 131.763

def normalize(w):
    w = w.lower().replace('’', "'")
    return re.findall(r"[a-z]+(?:'[a-z]+)?", w)

words = []; phrases = []; takes = []
for file, start, sentences in TAKES:
    src = P / 'assets/voice' / file
    spoken = []
    sentence_spans = []   # (phraseIndex, [spoken token indices])
    display_spans = []    # (phraseIndex, [(display, [token indices])])
    pi = len(phrases)
    for s in sentences:
        toks = []; dw = []
        for display in s.split():
            n2 = normalize(display)
            if not n2: continue
            span = list(range(len(spoken), len(spoken) + len(n2)))
            spoken.extend(n2); toks.extend(span); dw.append((display, span))
        sentence_spans.append((pi, toks)); display_spans.append((pi, dw))
        phrases.append(dict(text=s, take=file, start=None, end=None))
        pi += 1
    d = Decoder(samprate=16000, loglevel='ERROR')
    missing = [w for w in sorted(set(spoken)) if not d.lookup_word(w)]
    assert not missing, f'{file}: words missing from dictionary: {missing}'
    d.set_align_text(' '.join(spoken))
    pcm = subprocess.check_output([FF, '-v', 'error', '-i', str(src), '-ac', '1', '-ar', '16000', '-f', 's16le', '-'])
    d.start_utt(); d.process_raw(pcm, full_utt=True); d.end_utt()
    segs = [dict(word=re.sub(r'\(\d+\)$', '', s.word), start=s.start_frame / 100, end=(s.end_frame + 1) / 100)
            for s in d.seg() if not s.word.startswith('<')]
    assert [s['word'] for s in segs] == spoken, f'{file}: decoder did not align the transcript'
    dur = len(pcm) / 2 / 16000
    takes.append(dict(file='assets/voice/' + file, start=start, duration=round(dur, 4),
                      sha256=hashlib.sha256(src.read_bytes()).hexdigest()))
    for pi2, toks in sentence_spans:
        span = segs[toks[0]:toks[-1] + 1]
        phrases[pi2]['start'] = round(start + span[0]['start'], 4)
        phrases[pi2]['end'] = round(start + span[-1]['end'], 4)
    # one word entry per DISPLAY word (hyphenated words span 2+ spoken tokens)
    for pi2, dw in display_spans:
        for display, span in dw:
            ss = segs[span[0]:span[-1] + 1]
            words.append(dict(text=display, phrase=pi2,
                              start=round(start + ss[0]['start'], 4), end=round(start + ss[-1]['end'], 4)))
for i, p in enumerate(phrases):
    ww = [w for w in words if w['phrase'] == i]
    assert ww, f'phrase {i} has no words'
    p['wordStart'] = words.index(ww[0]); p['wordEnd'] = words.index(ww[-1]) + 1
# 2-3 word captions, pause-aware DP (house style)
captions = []
for pi, p in enumerate(phrases):
    ww = words[p['wordStart']:p['wordEnd']]; N = len(ww); dp = {N: (0, [])}
    for i in range(N - 1, -1, -1):
        choices = []
        for k in [2, 3]:
            j = i + k
            if j > N or j not in dp: continue
            pause = ww[j]['start'] - ww[j - 1]['end'] if j < N else .3
            punctuation = bool(re.search(r'[,!?…\.\-]$', ww[j - 1]['text']))
            duration = ww[j - 1]['end'] - ww[i]['start']
            cost = dp[j][0] + abs(duration - .8) * .2 - (min(.6, pause) * 2) - (.16 if punctuation else 0)
            choices.append((cost, [ww[i:j]] + dp[j][1]))
        if choices: dp[i] = min(choices, key=lambda a: a[0])
    for group in dp[0][1]:
        end = group[-1]['end']; ni = words.index(group[-1]) + 1
        if ni < len(words): end = min(end + .09, words[ni]['start'])
        captions.append(dict(start=group[0]['start'], end=round(end, 4),
                             text=' '.join(w['text'] for w in group),
                             words=[dict(text=w['text'], start=w['start'], end=w['end']) for w in group]))
# rev-08 chapter chrome (chapter boundaries from phrase starts; observed
# headers 02 / THE WATER BELOW and 04 / THE HIDDEN WORLD kept verbatim)
def pstart(i): return phrases[i]['start']
chrome = dict(
 chapters=[
  dict(n='00', name='THE BLEEDING', start=0.0, end=pstart(4)),
  dict(n='01', name='THE DISCOVERY', start=pstart(4), end=pstart(9)),
  dict(n='02', name='THE WATER BELOW', start=pstart(9), end=pstart(18)),
  dict(n='03', name='THE RUST', start=pstart(18), end=pstart(23)),
  dict(n='04', name='THE HIDDEN WORLD', start=pstart(23), end=TOTAL)],
 statements=[
  dict(t=round(pstart(0) + .6, 2), text='THE BLEEDING.', eyebrow='TAYLOR GLACIER · MCMURDO DRY VALLEYS'),
  dict(t=round(pstart(4) + .5, 2), text='THE DISCOVERY.', eyebrow='NINETEEN ELEVEN · TERRA NOVA'),
  dict(t=round(pstart(14) + .5, 2), text='THE SALT.', eyebrow='CLOSER INTO THE SAME PORE WATER'),
  dict(t=round(pstart(18) + .5, 2), text='THE RUST.', eyebrow='IRON MEETS AIR'),
  dict(t=round(pstart(23) + .5, 2), text='THE HIDDEN WORLD.', eyebrow='WATER · CHEMISTRY · LIFE')],
 footer='CONCEPTUAL CUTAWAY · NOT TO SCALE · NOT A MEASURED CAVE')
n = dict(
 title='Blood Falls: The Glacier That Bleeds (VO08 — revision-08 visuals cut)',
 voiceId='voice-24', voiceNote='Freshly generated voice-24, re-narration of the recovered revision-08 script.',
 speed=1, width=1440, height=2560, fps=24, duration=TOTAL,
 audio='assets/narration-vo08.mp3', losslessMix='assets/narration-vo08.flac',
 losslessMasterSha256=hashlib.sha256((P / 'assets/narration-vo08.flac').read_bytes()).hexdigest(),
 takes=takes, phrases=phrases, words=words, captions=captions, vo08=True, chrome=chrome,
 timingMethod='Transcript-constrained PocketSphinx acoustic word alignment per replacement take, placed at the original narration beat times. Model-based, not an assertion of error-free phonetic boundaries.')
(P / 'narration-vo08.json').write_text(json.dumps(n, indent=2) + '\n')
def stamp(t):
    ms = round(t * 1000); return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
(P / 'captions-vo08.srt').write_text('\n\n'.join(f'{i+1}\n{stamp(c["start"])} --> {stamp(c["end"])}\n{c["text"]}' for i, c in enumerate(captions)) + '\n')
subprocess.run([FF, '-y', '-v', 'error', '-i', str(P / 'assets/narration-vo08.flac'), '-c:a', 'libmp3lame', '-b:a', '160k', str(P / 'assets/narration-vo08.mp3')], check=True)
print(json.dumps(dict(duration=TOTAL, phrases=len(phrases), words=len(words), captions=len(captions),
                      chapters=[c['n'] + ' ' + c['name'] for c in chrome['chapters']],
                      statements=[s['text'] for s in chrome['statements']])))
