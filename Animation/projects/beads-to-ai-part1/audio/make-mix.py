"""Procedural sound design for part 1: music bed + effects synced to shots.js, ducked under the VO.
Usage: python3 audio/make-mix.py   ->  audio/mix-part1.mp3 (90 s, stereo). Fully deterministic (seeded)."""
import re,subprocess,numpy as np,os
from scipy.signal import butter,sosfilt
here=os.path.dirname(os.path.abspath(__file__));SR=44100;DUR=90.0;N=int(SR*DUR)
rng=np.random.default_rng(7);T=np.arange(N)/SR
L=np.zeros(N);R=np.zeros(N)
def add(sig,t0,pan=0.0,gain=1.0):
    i=int(t0*SR)
    if i>=N:return
    s=sig[:N-i]*gain;l=np.sqrt(.5*(1-pan));r=np.sqrt(.5*(1+pan));L[i:i+len(s)]+=s*l;R[i:i+len(s)]+=s*r
def bp(x,lo,hi):return sosfilt(butter(2,[lo,hi],btype='band',fs=SR,output='sos'),x)
def lp(x,f):return sosfilt(butter(2,f,btype='low',fs=SR,output='sos'),x)
def env(n,a,d):t=np.arange(n)/SR;return np.minimum(t/a,1)*np.exp(-t/d)
def tone(f,dur,a=.02,d=.5,h=(1,.4,.2,.1)):
    n=int(dur*SR);t=np.arange(n)/SR;s=sum(w*np.sin(2*np.pi*f*(k+1)*t) for k,w in enumerate(h));return s*env(n,a,d)
def pad(f,dur,gain=1,swell=None):
    n=int(dur*SR);t=np.arange(n)/SR;s=0
    for det in (-.004,0,.004):s=s+np.sin(2*np.pi*f*(1+det)*t)+.3*np.sin(2*np.pi*2*f*(1+det)*t)
    a=min(1.5,dur/3);e=np.minimum(t/a,1)*np.minimum((dur-t)/a,1);return s*e*gain/3
def pluck(f,dur=1.2):
    n=int(dur*SR);t=np.arange(n)/SR;s=np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*2*f*t)*np.exp(-t*6)+.25*np.sin(2*np.pi*3*f*t)*np.exp(-t*9);return s*np.exp(-t*3.2)*np.minimum(t/.004,1)
def click(pitch=1800,dur=.08):
    n=int(dur*SR);t=np.arange(n)/SR;x=rng.standard_normal(n);x=bp(x,pitch*.6,pitch*1.8)*np.exp(-t*70)+np.sin(2*np.pi*pitch*.5*t)*np.exp(-t*90)*.6;return x
def whoosh(dur=.45,up=True):
    n=int(dur*SR);x=rng.standard_normal(n);t=np.arange(n)/SR;out=np.zeros(n);k=6
    for i in range(k):
        a,b=i*n//k,(i+1)*n//k;f=(400+2600*(i/k)) if up else (3000-2600*(i/k));out[a:b]=bp(x[a:b],f*.7,f*1.4)
    return out*np.sin(np.pi*t/dur)**2
def boom(dur=2.4):
    n=int(dur*SR);t=np.arange(n)/SR;f=55*np.exp(-t*.5)+30;ph=np.cumsum(2*np.pi*f/SR);return (np.sin(ph)*np.exp(-t*1.6)+.4*lp(rng.standard_normal(n),300)*np.exp(-t*4))
def riser(dur):
    n=int(dur*SR);t=np.arange(n)/SR;x=rng.standard_normal(n);out=np.zeros(n);seg=n//40
    for i in range(40):
        f=300+4200*(i/40)**2;out[i*seg:(i+1)*seg]=bp(x[i*seg:(i+1)*seg],f*.8,f*1.3)
    return out*(t/dur)**2
def ping(f,dur=1.6):
    n=int(dur*SR);t=np.arange(n)/SR;return (np.sin(2*np.pi*f*t)+.3*np.sin(2*np.pi*f*2.01*t))*np.exp(-t*2.6)*np.minimum(t/.003,1)
# ---- timeline from shots.js
src=open(os.path.join(here,'..','shots.js')).read()
shots=[(m.group(1),float(m.group(2)),float(m.group(3)),m.group(4)) for m in re.finditer(r"id:'([a-z0-9-]*)',a:([\d.]+),b:([\d.]+),set:'(\w+)'",src)]
flash=[float(m.group(1)) for m in re.finditer(r"a:([\d.]+),b:[\d.]+,set:'\w+',trans:flash",src)]
hz=lambda m:440*2**((m-69)/12)
# ---- music bed
def section(t0,t1,chords,g,step=4.0):
    t=t0;i=0
    while t<t1-.01:
        d=min(step,t1-t)+.8
        for m in chords[i%len(chords)]:add(pad(hz(m),d,g),t,pan=(m%7-3)/9)
        t+=step;i+=1
section(0,11.4,[[45,57,64,72],[41,53,60,69]],.11)                    # modern: Am9 / Fmaj7 pad
for k in range(int(11.4/.25)):                                          # soft arp pulse
    m=[69,72,76,79,76,72][k%6];add(ping(hz(m),.5)*.5,k*.25,pan=-.3+.6*((k%4)/3),gain=.022*min(1,k/20))
section(11.4,24,[[38,45,50],[38,45,53]],.11,step=6)                    # workshop drone (D minor)
section(24,29.5,[[38,45,57,64]],.1,step=5.5)
add(riser(3.4),26.1,gain=.05);add(boom(),29.5,gain=.5)
for k,m in enumerate([74,81,86,90]):add(ping(hz(m),2.4),29.55+k*.12,pan=-.4+k*.27,gain=.05)   # title shimmer
section(29.5,38.4,[[50,57,62,66],[47,54,59,62]],.1,step=4.5)
section(38.4,71.5,[[38,45,50,57],[43,50,55,62]],.075,step=6)          # market pad under plucks
pent=[62,64,66,69,71,74,69,66]                                         # D major pentatonic pluck line
for k in range(int((71.5-38.4)/.5)):
    t=38.4+k*.5
    if k%2==0 or k%8==5:add(pluck(hz(pent[(k//2*3+k%3)%len(pent)])),t,pan=-.35+.7*((k%5)/4),gain=.06)
    if k%4==0:add(tone(hz(38),.9,.01,.35,(1,.3)),t,gain=.12)
section(71.5,80.4,[[45,52,60,64]],.09,step=4.5)
section(80.4,87.2,[[38,45,53,57],[41,48,57,60]],.1,step=3.4)
add(riser(2.4),84.8,gain=.05)
n=int(2.8*SR);tt=np.arange(n)/SR                                         # teaser: deep drone, fade out
add((np.sin(2*np.pi*43*tt)+.5*np.sin(2*np.pi*64.5*tt))*np.minimum(tt/.6,1)*np.minimum((2.8-tt)/1.0,1),87.2,gain=.16)
add(ping(hz(81),2.4),88.9,pan=.3,gain=.045)
# ---- effects
for t in flash:add(whoosh(.4,up=(int(t*7)%2==0)),max(0,t-.22),pan=rng.uniform(-.4,.4),gain=.13)
add(ping(hz(88),.6),.3,gain=.07);add(ping(hz(93),.6),.55,gain=.06)     # phone chime
for k in range(14):add(click(900),19.3+0.45*k,gain=.0)                # (placeholder spacing, silent)
for a,b,s in [(11.4,23.95,'w'),(82.62,87.2,'w')]:                      # gear ticks while the mechanism runs
    t=a+.2
    while t<b-.1:add(click(2600,.05),t,pan=.1,gain=.05);t+=.19
for t in np.arange(58.9,64.3,.55):add(click(1500),t,gain=.05)          # idle bead clicks
for t in (64.95,65.3,65.65,66.0):add(click(1700),t,gain=.22)           # add: four beads
for t in (67.3,67.8,68.35):add(click(1400),t,gain=.22)                  # subtract: three beads
for t in (56.72,):add(ping(hz(86),1.4),t,gain=.07)                      # abacus reveal
for i,t in enumerate(np.linspace(71.9,75.4,9)):add(ping(hz([81,86,88,93][i%4]),1.0),t,pan=-.5+(i%5)*.25,gain=.05)   # globe pins
for t in np.arange(76.3,80.2,.32):add(click(2200,.04),t,gain=.045)      # counting devices
add(boom(1.8),87.2,gain=.0)
# ---- VO + ducking
vo=np.frombuffer(subprocess.run(['ffmpeg','-v','quiet','-i',os.path.join(here,'vo-part1.mp3'),'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout,dtype=np.float32).astype(np.float64)
vo=np.pad(vo,(0,max(0,N-len(vo))))[:N]
e=lp(np.abs(vo),6);e=np.clip(e/(e.max()*.35),0,1);duck=1-.55*e
L*=duck*.68;R*=duck*.68
vol=np.clip(T/.5,0,1)*np.clip((DUR-T)/.7,0,1);L*=vol;R*=vol
L+=vo;R+=vo
m=max(np.abs(L).max(),np.abs(R).max());g=.89/m if m>.89 else 1.0;L*=g;R*=g
st=np.stack([L,R],1).astype(np.float32)
subprocess.run(['ffmpeg','-y','-v','quiet','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','192k',os.path.join(here,'mix-part1.mp3')],input=st.tobytes(),check=True)
print('wrote mix-part1.mp3 peak',round(float(m),3),'gain',round(float(g),3))
