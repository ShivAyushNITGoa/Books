"""Transcript-constrained acoustic word alignment. Never rewrites/re-times audio."""
from pathlib import Path
import json,re,subprocess,hashlib
from pocketsphinx import Decoder
import imageio_ffmpeg
P=Path(__file__).resolve().parents[1]
n=json.loads((P/'narration.json').read_text());old=[dict(p) for p in n['phrases']]
starts=[0,5,11,15,17,22,28];words=[];takeReports=[]
SPOKEN={'1800s':['eighteen','hundreds'],'animationjsx':['animation','j','s','x']}
# pronunciations for words outside the CMU dictionary (ARPAbet)
EXTRA={"fabric's":'F AE B R IH K S','babbage':'B AE B IH JH','lovelace':'L AH V L EY S','jacquard':'JH AH K AA R D','algebraical':'AE L JH AH B R EY IH K AH L'}
def normalize(w):
 w=w.lower().replace('’',"'");k=re.sub(r"[^a-z0-9]",'',w)
 if k in SPOKEN:return SPOKEN[k]
 return re.findall(r"[a-z]+(?:'[a-z]+)?",w.replace('-',' '))
for takeIndex,take in enumerate(n['takes']):
 original=[];spoken=[]
 for pi in range(starts[takeIndex],starts[takeIndex+1]):
  for wi,display in enumerate(n['phrases'][pi]['text'].split()):
   normalized=normalize(display)
   if not normalized:  # pure punctuation (an em dash): rides on the previous word
    assert original;original[-1]['text']+=' '+display;continue
   original.append(dict(text=display,phrase=pi,phraseWord=wi,normalized=normalized));spoken.extend(normalized)
 d=Decoder(samprate=16000,loglevel='ERROR')
 for w,ph in EXTRA.items():
  if w in spoken and not d.lookup_word(w):d.add_word(w,ph,True)
 missing=[w for w in sorted(set(spoken)) if not d.lookup_word(w)]
 assert not missing,f'Words missing from dictionary: {missing}'
 d.set_align_text(' '.join(spoken))
 pcm=subprocess.check_output([imageio_ffmpeg.get_ffmpeg_exe(),'-v','error','-i',str(P/take['file']),'-ac','1','-ar','16000','-f','s16le','-'])
 d.start_utt();d.process_raw(pcm,full_utt=True);d.end_utt()
 segments=[dict(word=re.sub(r'\(\d+\)$','',s.word),start=s.start_frame/100,end=(s.end_frame+1)/100) for s in d.seg() if not s.word.startswith('<')]
 assert [s['word'] for s in segments]==spoken,'Decoder did not align complete transcript'
 index=0
 for o in original:
  ss=segments[index:index+len(o['normalized'])];index+=len(ss)
  words.append(dict(text=o['text'],phrase=o['phrase'],phraseWord=o['phraseWord'],start=round(take['start']+ss[0]['start'],4),end=round(take['start']+ss[-1]['end'],4),spoken=o['normalized']))
 takeReports.append(dict(file=take['file'],sha256=hashlib.sha256((P/take['file']).read_bytes()).hexdigest(),displayWords=len(original),spokenTokens=len(spoken),wordSequenceMatched=True))
for i,p in enumerate(n['phrases']):
 ww=[w for w in words if w['phrase']==i];p['start']=ww[0]['start'];p['end']=ww[-1]['end'];p['wordStart']=words.index(ww[0]);p['wordEnd']=words.index(ww[-1])+1
captions=[]
# Prefer short groups ending at an audible pause; dynamic programming ensures
# two or three display words, no orphan word and no text omitted.
for pi,p in enumerate(n['phrases']):
 ww=[w for w in words if w['phrase']==pi];N=len(ww);dp={N:(0,[])}
 for i in range(N-1,-1,-1):
  choices=[]
  for k in [2,3]:
   j=i+k
   if j>N or j not in dp:continue
   pause=ww[j]['start']-ww[j-1]['end'] if j<N else .3
   punctuation=bool(re.search(r'[,!?…\.]$',ww[j-1]['text']))
   duration=ww[j-1]['end']-ww[i]['start'];cost=dp[j][0]+abs(duration-.8)*.2-(min(.6,pause)*2)-(.16 if punctuation else 0)
   choices.append((cost,[ww[i:j]]+dp[j][1]))
  if choices:dp[i]=min(choices,key=lambda a:a[0])
 for group in dp[0][1]:
  end=group[-1]['end'];nextIndex=words.index(group[-1])+1
  # Hold the last word briefly over short gaps, never across the next word.
  if nextIndex<len(words):end=min(end+.09,words[nextIndex]['start'])
  captions.append(dict(start=group[0]['start'],end=round(end,4),text=' '.join(w['text'] for w in group),words=[dict(text=w['text'],start=w['start'],end=w['end']) for w in group]))
n['words']=words;n['captions']=captions;n['timingMethod']='Transcript-constrained PocketSphinx 5.1.1 acoustic word alignment at 100Hz on original WAVs; spoken-form normalization (1800s, AnimationJsx) and ARPAbet entries for Babbage/Lovelace/Jacquard/algebraical where missing. Captions and visual beats use these measured word spans. Model-based, not an assertion of error-free phonetic boundaries.'
(P/'narration.json').write_text(json.dumps(n,indent=2)+'\n')
def stamp(t):
 ms=round(t*1000);return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
(P/'captions.srt').write_text('\n\n'.join(f'{i+1}\n{stamp(c["start"])} --> {stamp(c["end"])}\n{c["text"]}' for i,c in enumerate(captions))+'\n')
report=dict(method=n['timingMethod'],audioUnchanged=True,takes=takeReports,displayWords=len(words),captions=len(captions),phrases=[dict(index=i,text=p['text'],oldStart=old[i]['start'],alignedStart=p['start'],startCorrection=round(p['start']-old[i]['start'],4),end=p['end']) for i,p in enumerate(n['phrases'])],limits='Acoustic forced alignment is model-based. Transcript conservation and anchors were checked; not exhaustive manual listening or a claim that decoder probabilities measure boundary certainty.')
(P/'ALIGNMENT01.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps({'words':len(words),'captions':len(captions),'maxSentenceStartCorrection':max(abs(p['startCorrection']) for p in report['phrases'])},indent=2))
