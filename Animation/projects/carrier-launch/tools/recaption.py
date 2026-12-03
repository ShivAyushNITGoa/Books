"""2–3 words per cue, preserving the selected narration and every script word."""
import json
from pathlib import Path

def short_captions(phrases):
    tokens=[]
    for phrase in phrases:
        words=phrase['text'].split();weights=[len(w)+1 for w in words];cursor=phrase['start']
        for i,(word,weight) in enumerate(zip(words,weights)):
            end=cursor+(phrase['end']-phrase['start'])*weight/sum(weights)
            tokens.append(dict(text=word,start=cursor,end=end,phraseEnd=i==len(words)-1));cursor=end
    cues=[];i=0
    while i<len(tokens):
        remaining=len(tokens)-i
        size=2 if remaining in (2,4) or (remaining>3 and (tokens[i+1]['phraseEnd'] or (remaining>=4 and tokens[i+3]['phraseEnd']))) else 3
        group=tokens[i:i+size]
        assert len(group) in (2,3)
        cues.append(dict(start=round(group[0]['start'],4),end=round(group[-1]['end'],4),text=' '.join(w['text'] for w in group)))
        i+=size
    return cues

def stamp(t):
    ms=round(t*1000);return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'

def write_srt(path,cues):
    path.write_text('\n\n'.join(f'{i+1}\n{stamp(c["start"])} --> {stamp(c["end"])}\n{c["text"]}' for i,c in enumerate(cues))+'\n')

if __name__=='__main__':
    root=Path(__file__).resolve().parents[1];p=root/'narration.json';n=json.loads(p.read_text());n['captions']=short_captions(n['phrases']);n['captionStyle']='2–3 words; high-contrast ivory/cyan/gold with dark outline and backing; no voice changes';n['timingMethod']='Measured phrase pauses; proportional word estimates for short captions, not forced alignment.';p.write_text(json.dumps(n,indent=2)+'\n');write_srt(root/'captions.srt',n['captions']);print(len(n['captions']),'cues, all 2–3 words; audio unchanged')
