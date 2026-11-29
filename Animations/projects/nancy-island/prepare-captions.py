#!/usr/bin/env python3
"""Local audio-assisted editorial caption timing. NO ASR or claimed recognized words.
Uses the immutable selected PCM, existing paragraph anchors, syllabic duration
weights and cumulative speech activity; does not upload audio or acquire models.
"""
from pathlib import Path
import json,re,wave,hashlib
import numpy as np
P=Path(__file__).resolve().parent

def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def syllables(word):
    w=re.sub('[^a-z]','',word.lower())
    if word.isdigit():return max(1,len(word)*.7)
    n=len(re.findall('[aeiouy]+',w))
    if w.endswith('e') and not w.endswith(('le','ee')) and n>1:n-=1
    return max(1,n)
def build():
    audio=json.loads((P/'audio-settings.json').read_text());timeline=json.loads((P/'timeline.json').read_text());project=json.loads((P/'project.json').read_text());script=json.loads((P/'script.json').read_text())
    master=P.parents[1]/audio['master'];assert sha(master)==audio['masterSHA256']
    with wave.open(str(master),'rb') as w:
        assert w.getsampwidth()==2 and w.getframerate()==48000
        pcm=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').reshape(-1,w.getnchannels()).astype(float).mean(axis=1)/32768
    # 10 ms RMS profile from actual selected VO; add a little baseline to keep
    # quiet consonants advancing. No speech/word recognition is performed.
    hop=480;n=len(pcm)//hop;energy=np.sqrt(np.mean(pcm[:n*hop].reshape(-1,hop)**2,axis=1));energy=np.convolve(energy,[.2,.6,.2],mode='same')
    words=[]
    for s in timeline:
        tokens=s['text'].split();lo=max(0,int(s['startFrame']/30/.01));hi=min(len(energy),int(s['endFrame']/30/.01));e=energy[lo:hi]
        threshold=max(.002,float(np.percentile(e,80))*.11);activity=np.clip(e/threshold,0,1)**2
        mass=np.cumsum(.035+activity);weights=np.array([.58+.55*syllables(x)+(.2 if re.search('[,;:]$',x) else 0) for x in tokens]);cum=np.r_[0,np.cumsum(weights)/weights.sum()]
        offsets=np.interp(cum*mass[-1],np.r_[0,mass],np.arange(len(mass)+1))
        starts=np.clip(np.rint((lo+offsets)*.01*30).astype(int),s['startFrame'],s['endFrame'])
        # Caption boundaries will snap to nearby low energy rather than divide
        # each paragraph into equally timed large pages.
        for j,token in enumerate(tokens):words.append({'text':token,'paragraph':s['paragraph'],'start':int(starts[j]),'end':int(starts[j+1])})
    assert [w['text'] for w in words]==' '.join(script).split()
    # Global 2/3-token packing avoids singleton pages, including the supplied
    # one-word paragraph "Sometimes…". Punctuation/paragraph boundaries bias it.
    N=len(words);cost=[float('inf')]*(N+1);steps=[None]*(N+1);cost[N]=0
    for i in range(N-1,-1,-1):
        for size in [3,2]:
            k=i+size
            if k>N:continue
            crossed=sum(2.8 if words[j]['paragraph']!=words[j+1]['paragraph'] else 1.2 if re.search('[.!?…]$',words[j]['text']) else 0 for j in range(i,k-1))
            endbonus=-.7 if re.search('[,.!?…;:]$',words[k-1]['text']) else 0
            duration=(words[k-1]['end']-words[i]['start'])/30
            score=cost[k]+crossed+endbonus+(.12 if size==2 else 0)+max(0,.3-duration)*12
            if score<cost[i]:cost[i]=score;steps[i]=k
    groups=[];i=0
    while i<N:
        k=steps[i];assert k is not None;groups.append((i,k));i=k
    cues=[];previous=-9;max_shift=0
    for q,(i,k) in enumerate(groups):
        target=words[i]['start'];lo=max(previous+9,target-2);hi=min(words[i]['end']-1,target+2)
        candidates=list(range(lo,hi+1))
        start=target if not candidates else min(candidates,key=lambda f:float(energy[min(len(energy)-1,max(0,round(f/30/.01)))])+.015*abs(f-target))
        start=max(previous+9,start);max_shift=max(max_shift,abs(start-target));previous=start
        cues.append({'id':f'c{q+1:03}','startFrame':int(start),'endFrame':int(words[k-1]['end']),'text':' '.join(w['text'] for w in words[i:k]),'paragraphs':list(dict.fromkeys(w['paragraph'] for w in words[i:k]))})
    for i,c in enumerate(cues):
        nextstart=cues[i+1]['startFrame'] if i+1<len(cues) else project['durationFrames']
        # Keep short natural gaps stable, clear captions during longer VO pauses.
        c['endFrame']=nextstart if nextstart-c['endFrame']<9 else min(nextstart,c['endFrame']+2)
        c['endFrame']=max(c['startFrame']+9,c['endFrame']);assert c['endFrame']<=nextstart
        assert 2<=len(c['text'].split())<=3
    result={'kind':'nancy-short-caption-cues','revision':5,'fps':30,'voiceMasterSHA256':audio['masterSHA256'],'rateFromOriginal':audio['effectiveRateFactor'],'durationFrames':project['durationFrames'],'wordCount':N,'maxWordsAtOnce':3,'minWordsPerCue':2,'minCueFrames':9,'maxReadabilityShiftFrames':int(max_shift),'method':'Editorial paragraph anchors + syllabic weights distributed over measured 10ms RMS speech activity, with nearby low-energy boundary snapping. No ASR/forced word alignment.','measuredWordAligned':False,'humanListeningAccepted':False,'limits':'Audio-assisted timing estimates, not certified word-perfect sync. A supplied reviewed timed transcript can replace cue boundaries without modifying the voice. The single-word paragraph Sometimes… shares a cue with adjoining exact script words.','cues':cues}
    (P/'caption-cues.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    for s in timeline:
        s.pop('captionPages',None);s['captionCueIds']=[c['id'] for c in cues if s['paragraph'] in c['paragraphs']]
    (P/'timeline.json').write_text(json.dumps(timeline,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({'passed':True,'cues':len(cues),'words':N,'minWords':2,'maxWords':3,'measuredWordAligned':False},indent=2))
if __name__=='__main__':build()
