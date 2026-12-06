"""Add procedural sound effects under the original narration.

The selected voice takes are never touched: the pure voice mix is preserved
as assets/narration-vo.flac, and assets/narration-master.flac becomes the
mixed master (VO + SFX) whose hash narration.json records. All effects are
synthesized deterministically (seed 7) with envelopes and measured peaks.
The effect bus is auto-scaled so the combined mix peaks at 0.95 maximum;
speech stays dominant and the master is loudness-normalized exactly like
the plain film was (I=-16, TP=-1.5).
"""
from pathlib import Path
import array, hashlib, json, math, random, re, subprocess
import imageio_ffmpeg
P=Path(__file__).resolve().parents[1];FF=imageio_ffmpeg.get_ffmpeg_exe();SR=48000
n=json.loads((P/'narration.json').read_text())
vo=subprocess.check_output([FF,'-v','error','-i',str(P/'assets/narration-master.flac'),'-ac','1','-ar',str(SR),'-f','f32le','-'])
voice=array.array('f');voice.frombytes(vo);total=len(voice)/SR
words=n.get('words') or []
def clean(w):return re.sub(r"[^a-z0-9']",'',w.lower())
def word_time(phrase,target):
 for w in words:
  if w['phrase']==phrase and clean(w['text'])==clean(target):return w['start']
 return n['phrases'][phrase]['start']
# Deterministic synthesis primitives: one-pole filters, seeded noise.
random.seed(7)
def fnoise(count):return [random.uniform(-1,1) for _ in range(count)]
def brown(count,seed):
 r=random.Random(seed);last=0;out=[]
 for _ in range(count):last=(last+.02*(r.uniform(-1,1)))/1.02;out.append(last*3.5)
 return out
def lp(x,alpha):
 last=0;out=[]
 for v in x:last+=alpha*(v-last);out.append(last)
 return out
def hp(x,alpha):
 low=lp(x,alpha);return [v-l for v,l in zip(x,low)]
def env(count,a,r):
 A=max(1,int(a*SR));R=max(1,int(r*SR));out=[]
 for i in range(count):
  k=min(min(1,i/A),min(1,(count-i)/R));out.append(k*k*(3-2*k))
 return out
def sweep(f0,f1,count):
 out=[];phase=0
 for i in range(count):
  f=f0+(f1-f0)*i/count;phase+=2*math.pi*f/SR;out.append(math.sin(phase))
 return out
def whoosh_b(dur,rise=True,seed=1):
 c=int(dur*SR);x=fnoise(c);out=[];last=0
 for i,v in enumerate(x):
  u=i/c;a=(.16*u if rise else .16*(1-u))+.03;last+=min(.5,a)*(v-last);out.append(last)
 out=hp(out,.008);e=env(c,.18,.35);return [v*k for v,k in zip(out,e)]
def spool_b(dur,seed=2):
 c=int(dur*SR);b=brown(c,seed);out=[];last=0
 for i,v in enumerate(b):
  a=.04+.10*i/c;last+=a*(v-last);out.append(last)
 tone=sweep(55,105,c);e=env(c,.5,.5);return [v*k+.25*t*k for v,t,k in zip(out,tone,e)]
def whine_b(dur,f0=900,f1=1700):
 c=int(dur*SR);x=sweep(f0,f1,c);vib=sweep(6,6,c)
 out=[v+.30*math.sin(2*math.pi*(f0+(f1-f0)*i/c)*2*i/SR)+.06*v*w for i,(v,w) in enumerate(zip(x,vib))]
 e=env(c,.12,.30);return [v*k for v,k in zip(out,e)]
def burst_b(dur,seed=5):
 c=int(dur*SR);r=random.Random(seed);out=[]
 for i in range(c):
  out.append(r.uniform(-1,1)*math.exp(-i/(SR*.05))*.8+.9*math.sin(2*math.pi*82*i/SR)*math.exp(-i/(SR*.14)))
 e=env(c,.008,.2);return [v*k for v,k in zip(out,e)]
def roar_b(dur,seed=3):
 c=int(dur*SR);b=lp(brown(c,seed),.09);w=sweep(620,1050,c);h=lp(fnoise(c),.12)
 e=env(c,.30,.5);return [(b[i]+.35*w[i]+.5*h[i])*e[i] for i in range(c)]
def hiss_b(dur):
 c=int(dur*SR);x=hp(fnoise(c),.35);e=env(c,.10,.3);return [v*k for v,k in zip(x,e)]
BUILD={'whoosh':whoosh_b,'spool':spool_b,'whine':whine_b,'burst':burst_b,'roar':roar_b,'hiss':hiss_b}
sfx=array.array('f',[0.0])*len(voice);events=[]
def add(kind,gain,at,dur,**kw):
 sig=BUILD[kind](dur,**kw);i0=int(at*SR);peak=0
 for j,v in enumerate(sig):
  i=i0+j
  if 0<=i<len(sfx):sfx[i]+=gain*v;peak=max(peak,abs(gain*v))
 events.append(dict(kind=kind,time=round(at,3),duration=dur,gain=gain,peakDbFS=round(20*math.log10(peak+1e-9),2)))
add('spool',.15,word_time(2,'runway')-.25,2.6)
add('whoosh',.27,word_time(2,'launch')-.05,1.3)
add('roar',.20,word_time(2,'launch')+.05,1.9)
add('spool',.12,word_time(2,'engines'),2.0)
add('whoosh',.23,word_time(5,'pump'),1.7)
add('whoosh',.26,word_time(5,'fast-moving'),1.25,rise=False)
add('whoosh',.21,word_time(7,'pulls'),1.9)
add('whine',.11,word_time(8,'squeeze'),1.7)
add('burst',.31,word_time(10,'ignited')-.02,.9)
add('whoosh',.20,word_time(11,'rush'),1.6)
add('whine',.10,word_time(12,'spin'),1.6,f0=1200,f1=700)
add('hiss',.17,word_time(14,'backward'),1.5)
add('whoosh',.24,word_time(14,'forward')-.03,.9)
add('whoosh',.20,word_time(17,'around'),2.0)
add('spool',.15,word_time(19,'thrust'),2.2)
add('roar',.30,word_time(20,'roar')-.08,2.5)
add('roar',.24,word_time(21,'powerful'),3.0,seed=4)
sfxPeak=max(abs(v) for v in sfx);basePeak=max(abs(v) for v in voice)
# Auto-scale the effect bus so the combined mix peaks at 0.95 maximum.
k=1.0
if sfxPeak>0:
 lo,hi=0.0,1.0
 for _ in range(40):
  k=(lo+hi)/2
  combined=max(abs(voice[i]+sfx[i]*k) for i in range(0,len(voice),4))
  if combined>0.95:hi=k
  else:lo=k
  k=(lo+hi)/2
for i in range(len(voice)):voice[i]+=sfx[i]*k
peak=max(abs(v) for v in voice)
for e in events:e['effectiveGain']=round(e['gain']*k,4)
scaleNote=dict(sfxBusScale=round(k,4),sfxBusPeak=round(sfxPeak,4),baseVoicePeak=round(basePeak,4))
# Preserve the pure VO mix, then write the mixed master (same loudness spec).
(P/'assets/narration-vo.flac').write_bytes((P/'assets/narration-master.flac').read_bytes())
pcm=array.array('h',(round(max(-.99,min(.99,v))*32767) for v in voice));tmp=P/'assets/mix.pcm';tmp.write_bytes(pcm.tobytes())
subprocess.run([FF,'-y','-v','error','-f','s16le','-ar',str(SR),'-ac','1','-i',str(tmp),'-af','loudnorm=I=-16:TP=-1.5:LRA=9','-ar','48000','-c:a','flac',str(P/'assets/narration-master.flac')],check=True);tmp.unlink()
subprocess.run([FF,'-y','-v','error','-i',str(P/'assets/narration-master.flac'),'-c:a','libmp3lame','-b:a','160k',str(P/'assets/narration.mp3')],check=True)
n['voMix']='assets/narration-vo.flac';n['losslessMasterSha256']=hashlib.sha256((P/'assets/narration-master.flac').read_bytes()).hexdigest()
n['sfx']=dict(method='Procedurally synthesized effects (filtered noise, sine sweeps, seeded 48kHz); deterministic seed 7; effect bus auto-scaled so the mix never clips; master loudnorm I=-16 TP=-1.5. The voice takes are byte-unchanged.',events=events)
n['timingMethod']=(n.get('timingMethod') or '')+' SFX mixed under the original speech without re-timing it.'
(P/'narration.json').write_text(json.dumps(n,indent=2)+'\n')
(P/'SFX01.json').write_text(json.dumps(dict(voiceMix='assets/narration-vo.flac',master='assets/narration-master.flac',masterSha256=n['losslessMasterSha256'],preMixPeakDbFS=round(20*math.log10(peak+1e-9),2),loudnorm='I=-16:TP=-1.5:LRA=9',eventCount=len(events),bus=scaleNote,events=events,limits='Synthesized illustrative effects, not recordings of a real engine or aircraft. Levels measured per event and bus-scaled; not a substitute for human mixing review.'),indent=2)+'\n')
print(json.dumps({'duration':round(total,3),'events':len(events),'busScale':scaleNote['sfxBusScale'],'preMixPeakDbFS':round(20*math.log10(peak+1e-9),2),'masterSha256':n['losslessMasterSha256'][:16]}))
