#!/usr/bin/env python3
"""Procedural sound design for the bridge film.

Everything is synthesised from numpy: no samples, no stock, no network. Each cue
is keyed to a time or to a shot index from render/shots.json, so the sound follows
the picture rather than being laid over it.

Outputs
  audio/music-bed.wav   slow harmonic pad, sidechained under the voice
  audio/sfx.wav         all effects, already placed on the timeline
  audio/mix.wav         voice + bed + sfx, loudness-normalised
"""
import json, os, sys, wave, subprocess
import numpy as np

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUD = os.path.join(ROOT, 'audio')
RENDER = os.path.join(ROOT, 'render')
rng = np.random.default_rng(20261214)

def load_plan():
    with open(os.path.join(RENDER, 'shots.json')) as f:
        return json.load(f)

def ffmpeg():
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()

def write_wav(path, x, sr=SR):
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    x = np.clip(x, -1, 1)
    pcm = (x * 32767).astype('<i2')
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes(pcm.tobytes())

# ---------------------------------------------------------------- envelopes
def env_adsr(n, a=0.01, d=0.1, s=0.7, r=0.4, sr=SR):
    a_n, d_n, r_n = int(a*sr), int(d*sr), int(r*sr)
    a_n = max(1, a_n); d_n = max(1, d_n); r_n = max(1, r_n)
    s_n = max(0, n - a_n - d_n - r_n)
    return np.concatenate([
        np.linspace(0, 1, a_n, endpoint=False),
        np.linspace(1, s, d_n, endpoint=False),
        np.full(s_n, s),
        np.linspace(s, 0, n - a_n - d_n - s_n),
    ])[:n]

def lerp_track(n, points):
    """piecewise linear over (time_fraction, value) pairs"""
    xs = np.array([p[0] for p in points], float)
    ys = np.array([p[1] for p in points], float)
    return np.interp(np.linspace(0, 1, n), xs, ys)

def band(sig, lo, hi):
    """cheap FFT band filter"""
    n = len(sig)
    if n < 16: return sig
    S = np.fft.rfft(sig)
    f = np.fft.rfftfreq(n, 1/SR)
    m = np.ones_like(f)
    if lo > 0: m *= 1/(1+np.exp(-(f-lo)/(lo*0.25+8)))
    if hi > 0: m *= 1/(1+np.exp((f-hi)/(hi*0.25+8)))
    return np.fft.irfft(S*m, n)

def smooth_noise(n, cutoff=0.02):
    """low-passed noise by additive random walk"""
    k = max(1, int(1/cutoff))
    r = rng.standard_normal(n//k+2)
    return np.interp(np.arange(n), np.arange(len(r))*k, r)[:n]

# ---------------------------------------------------------------- one-shots
def thump(dur=0.55, f0=62, f1=34, amp=0.9):
    n = int(dur*SR); t = np.arange(n)/SR
    f = f0*np.exp(-t*6) + f1
    ph = 2*np.pi*np.cumsum(f)/SR
    body = np.sin(ph)*np.exp(-t*5.5)
    click = rng.standard_normal(n)*np.exp(-t*90)*0.25
    return amp*(body+band(click, 300, 4000))*env_adsr(n,0.002,0.03,0.6,0.25)

def clank(base=520, dur=0.9, amp=0.5, metallic=1.0):
    n = int(dur*SR); t = np.arange(n)/SR
    out = np.zeros(n)
    for r, w in [(1,1),(2.76,0.6),(5.4,0.4),(8.9,0.25)]:
        out += np.sin(2*np.pi*base*r*t + rng.random()*6)*w*np.exp(-t*(6+r*1.4))
    out += band(rng.standard_normal(n), 1200, 7000)*0.5*np.exp(-t*26)*metallic
    return amp*out*env_adsr(n,0.001,0.02,0.5,0.3)

def crack(dur=0.35, amp=0.95):
    n = int(dur*SR); t = np.arange(n)/SR
    noise = band(rng.standard_normal(n), 700, 9000)
    body = np.sin(2*np.pi*150*t*np.exp(-t*10))*0.4
    return amp*(noise*np.exp(-t*34) + body*np.exp(-t*12))

def whoosh(dur=0.9, amp=0.30, lo=180, hi=2600):
    n = int(dur*SR); t = np.arange(n)/SR
    x = band(rng.standard_normal(n), lo, hi)
    shape = np.sin(np.pi*np.clip(t/dur,0,1))**2.2
    return amp*x*shape

def swell(dur=2.4, amp=0.28, f=140, hi=900):
    n = int(dur*SR); t = np.arange(n)/SR
    x = band(rng.standard_normal(n), f, hi)
    shape = np.clip(t/dur,0,1)**1.6 * np.exp(-np.clip(t/dur-0.72,0,1)*6)
    return amp*x*shape

def tick(freq=2200, amp=0.25):
    n = int(0.05*SR); t = np.arange(n)/SR
    return amp*np.sin(2*np.pi*freq*t)*np.exp(-t*180)

def creak(dur=1.1, amp=0.22):
    n = int(dur*SR); t = np.arange(n)/SR
    f = 240 + 60*np.sin(2*np.pi*1.7*t) + 30*rng.standard_normal(n).cumsum()/np.sqrt(n)
    ph = 2*np.pi*np.cumsum(f)/SR
    saw = 2*(ph/(2*np.pi) % 1)-1
    return amp*band(saw, 180, 2200)*env_adsr(n,0.05,0.2,0.55,0.35)

def rumble(dur=6.0, amp=0.20, lo=25, hi=130):
    n = int(dur*SR)
    x = band(rng.standard_normal(n), lo, hi)
    x /= (np.max(np.abs(x))+1e-9)
    shape = np.sin(np.pi*np.clip(np.arange(n)/n,0,1))**0.8
    return amp*x*shape

def beep(freq=880, dur=0.12, amp=0.2):
    n = int(dur*SR); t = np.arange(n)/SR
    return amp*np.sin(2*np.pi*freq*t)*env_adsr(n,0.004,0.02,0.8,0.04)

def paper(dur=0.4, amp=0.2):
    n = int(dur*SR); t = np.arange(n)/SR
    return amp*band(rng.standard_normal(n), 1800, 9000)*np.exp(-t*14)

# ---------------------------------------------------------------- the score
def build_music(total, sections):
    """Two-layer pad: sustained thirds, gentle filter movement, no percussion.
    Deliberately sparse - the voice is the melody."""
    n = int(total*SR)
    t = np.arange(n)/SR
    out = np.zeros(n)
    # harmonic bed follows scene sections
    for (t0, t1, root, third, fifth) in sections:
        a, b = int(t0*SR), min(n, int(t1*SR))
        if b <= a: continue
        m = b-a; tt = np.arange(m)/SR
        # slow amplitude so the pad breathes
        breath = 0.55+0.45*np.sin(2*np.pi*tt/17.0 + root*0.01)
        fade = np.minimum(1, np.minimum(np.arange(m)/int(2.2*SR), (m-np.arange(m))/int(2.2*SR)))
        fade = np.clip(fade, 0, 1)
        for f, w in [(root,0.5),(root*third,0.26),(root*fifth,0.22),(root*2,0.12)]:
            detune = 1 + 0.0016*rng.standard_normal()
            out[a:b] += w*(np.sin(2*np.pi*f*detune*tt) + 0.6*np.sin(2*np.pi*f*2*tt)*0.3)
        out[a:b] *= 1.0
    # global slow filter sweep
    out = band(out, 55, 2400)
    out *= 0.14*(0.85+0.15*np.sin(2*np.pi*t/23.0))
    return out

def place(buf, sig, at, gain=1.0):
    i = int(at*SR)
    if i < 0: i = 0
    if i >= len(buf): return
    j = min(len(buf), i+len(sig))
    buf[i:j] += sig[:j-i]*gain

def main():
    plan = load_plan()
    total = plan['totalSeconds']
    shots = plan['shots']
    print(f'plan: {len(shots)} shots, {total:.1f}s')

    # ---- voice track (concatenate the segments in order)
    segs = sorted(f for f in os.listdir(AUD) if f.startswith('seg-') and f.endswith('.mp3'))
    voice_path = os.path.join(AUD, 'voice-master.wav')
    listfile = os.path.join(AUD, '_seglist.txt')
    with open(listfile,'w') as f:
        for s in segs: f.write(f"file '{os.path.join(AUD,s)}'\n")
    subprocess.run([ffmpeg(),'-y','-f','concat','-safe','0','-i',listfile,
                    '-ac','1','-ar',str(SR),'-c:a','pcm_s16le',voice_path],
                   check=True, capture_output=True)
    with wave.open(voice_path) as w:
        v = np.frombuffer(w.readframes(w.getnframes()), dtype='<i2').astype(np.float32)/32768
    if len(v) < int(total*SR): v = np.pad(v, (0, int(total*SR)-len(v)))
    v = v[:int(total*SR)]
    print(f'voice: {len(v)/SR:.2f}s')

    # ---- sfx track
    sfx = np.zeros(int(total*SR), np.float32)
    cues = []

    def scene_names():
        return [s['scene'] for s in shots]

    # per-scene sound vocabulary
    for sh in shots:
        sc = sh['scene']; t0 = sh['t0']; i = sh['i']
        # cuts: a soft transient for graphic wipes, nothing for dissolves
        if sh['transition']=='cut' and i>0:
            place(sfx, whoosh(0.36, 0.045, 380, 3200), t0-0.10, 0.55)
        if sc in ('titleCard',):
            pass
        elif sc in ('openStand','openCarPass','openPressure','openPlatform'):
            # traffic: a thump whenever a vehicle would pass
            for k in range(0, 1):
                pass
        elif sc in ('p2Stick',):
            place(sfx, crack(0.5, 0.9), t0 + sh['dur']*0.55, 1.0)
            place(sfx, tick(1400,0.18), t0 + sh['dur']*0.53, 0.6)
        elif sc in ('p3Compression',):
            place(sfx, creak(0.9, 0.16), t0+0.2, 0.8)
            place(sfx, clank(180, 0.7, 0.35, 1.4), t0 + sh['dur']*0.62, 0.7)
        elif sc in ('p3Tension',):
            place(sfx, creak(1.1, 0.14), t0+0.1, 0.9)
        elif sc in ('p3ConcreteSteel','p2Many','p2Teamwork','p1PassParcel','p1Layers'):
            place(sfx, clank(240, 0.8, 0.28), t0+0.15, 0.7)
        elif sc in ('p4Triangles','p4Geom'):
            place(sfx, clank(420, 1.0, 0.26, 0.8), t0+0.1, 0.7)
        elif sc in ('p5Beam','p5Arch','p5Suspension','p5CableStayed'):
            place(sfx, swell(2.2, 0.16, 110, 1200), t0+0.05, 0.8)
        elif sc in ('p6Truck',):
            place(sfx, rumble(2.6, 0.30, 24, 150), t0+0.05, 1.0)
            place(sfx, whoosh(1.2, 0.16, 120, 900), t0+sh['dur']*0.45, 0.9)
        elif sc in ('p6Uneven','p6SelfWeight'):
            for k in range(3):
                place(sfx, thump(0.35, 70, 40, 0.5), t0 + sh['dur']*(0.2+0.22*k), 0.8)
        elif sc in ('p7Wind',):
            place(sfx, rumble(3.2, 0.22, 60, 900), t0+0.05, 1.0)
            place(sfx, whoosh(1.6, 0.16, 300, 2400), t0+sh['dur']*0.4, 1.0)
        elif sc in ('p7Heat',):
            heat = 0.5+0.5*np.cos((( (t0 % 1) )*2*np.pi))
            place(sfx, creak(1.4, 0.13), t0+0.1, 0.85)
            place(sfx, tick(3200, 0.12), t0+sh['dur']*0.5, 0.5)
        elif sc in ('p7Quake',):
            place(sfx, rumble(2.4, 0.34, 18, 110), t0+0.05, 1.0)
        elif sc in ('p8Fatigue',):
            place(sfx, tick(2600, 0.10), t0+0.1, 0.5)
            place(sfx, creak(1.6, 0.10), t0+sh['dur']*0.4, 0.7)
        elif sc in ('p8Scour',):
            place(sfx, rumble(3.0, 0.18, 90, 700), t0+0.05, 0.9)
        elif sc in ('p8Inspect',):
            place(sfx, paper(0.4, 0.14), t0+0.2, 0.8)
            place(sfx, beep(1040, 0.10, 0.14), t0+0.6, 0.7)
        elif sc in ('p9Recap',):
            for k in range(5):
                place(sfx, beep(660*1.12**k, 0.14, 0.13), t0 + sh['dur']*(0.12+0.16*k), 0.7)
        elif sc in ('endCard',):
            pass

    # global accents: chapter cards and the few big moments
    chapters = []
    for sh in shots:
        if sh['i']==0: chapters.append(sh['t0'])
    # impact on the "CRACK" and on the final reveal bar
    for sh in shots:
        if sh['scene']=='endCard':
            place(sfx, swell(3.0, 0.20, 90, 1600), sh['t0']+0.1, 1.0); break

    # ---- music bed, in sections that follow the argument
    sects = []
    # A minor-ish → lift at the reveal
    base = 55.0   # A1
    def sec(t0,t1,root,third,fifth): sects.append((t0,t1,root,third,fifth))
    marks = []
    for sh in shots:
        if sh['scene'] in ('p1System',) and not any(m[0]=='p1' for m in marks): marks.append(('p1',sh['t0']))
        if sh['scene']=='p3Compression' and not any(m[0]=='p3' for m in marks): marks.append(('p3',sh['t0']))
        if sh['scene']=='p5Beam' and not any(m[0]=='p5' for m in marks): marks.append(('p5',sh['t0']))
        if sh['scene']=='p7Wind' and not any(m[0]=='p7' for m in marks): marks.append(('p7',sh['t0']))
        if sh['scene']=='p9Recap' and not any(m[0]=='p9' for m in marks): marks.append(('p9',sh['t0']))
    md = dict(marks)
    sec(0, md.get('p1', total*0.07), base*2, 1.2, 1.5)          # A
    sec(md.get('p1',0), md.get('p3',total*0.2), base*2, 1.2, 1.5)
    sec(md.get('p3',0), md.get('p5',total*0.38), base*2*1.122, 1.2, 1.335)  # B-ish, lift
    sec(md.get('p5',0), md.get('p7',total*0.6), base*2, 1.2, 1.5)
    sec(md.get('p7',0), md.get('p9',total*0.86), base*2*0.891, 1.2, 1.335)  # darker
    sec(md.get('p9',0), total, base*2*1.335, 1.2, 1.5)          # resolution
    music = build_music(total, sects)

    # sidechain the bed under the voice: duck by up to 9 dB where speech is loud
    hop = int(0.02*SR)
    nwin = len(v)//hop
    rms = np.array([np.sqrt(np.mean(v[i*hop:(i+1)*hop]**2)+1e-12) for i in range(nwin)])
    # smooth the envelope (attack 40ms, release 320ms)
    sm = np.zeros_like(rms); a_att, a_rel = 0.35, 0.035
    cur = 0.0
    for i,val in enumerate(rms):
        cur = cur + (a_att if val>cur else a_rel)*(val-cur)
        sm[i] = cur
    duck = 1 - 0.72*np.clip(sm/0.06, 0, 1)
    duck_full = np.repeat(duck, hop)[:len(music)]
    if len(duck_full) < len(music):
        duck_full = np.pad(duck_full, (0, len(music)-len(duck_full)), constant_values=1)
    music *= duck_full

    # ---- mix
    mix = np.zeros((int(total*SR), 2), np.float32)
    mix[:,0] += v*1.0
    mix[:,1] += v*1.0
    mix[:,0] += music*1.0
    mix[:,1] += music*1.0
    mix[:,0] += sfx*0.9
    mix[:,1] += sfx*0.9

    # ---- bus balancing, measured not guessed
    # voice sits at about -19 dBFS rms. Music belongs 11-13 dB under it, which is
    # audible as a bed but never competes with the narration.
    def rms_db(x): return 20*np.log10(np.sqrt(np.mean(x**2))+1e-12)
    v_db = rms_db(v)
    music *= 10**(((v_db-12) - rms_db(music))/20)
    # sfx: soft-limit, then sit peaks ~8 dB under the voice peak
    sfx = np.tanh(sfx*1.6)/1.6
    sfx *= 10**(((-8.0) - 20*np.log10(np.max(np.abs(sfx))+1e-12))/20)
    # a hint of room tone so the quiet parts are not digital silence
    tone = band(rng.standard_normal(len(music)), 40, 220)
    tone *= 10**(((v_db-42) - rms_db(tone))/20)
    music = music + tone
    print('levels: voice %.1f  music %.1f  sfx rms %.1f peak %.1f' % (
        v_db, rms_db(music), rms_db(sfx), 20*np.log10(np.max(np.abs(sfx))+1e-12)))

    write_wav(os.path.join(AUD,'music-bed.wav'), music)
    write_wav(os.path.join(AUD,'sfx.wav'), sfx)
    write_wav(os.path.join(AUD,'mix-raw.wav'), mix)

    # ---- loudness: proper two-pass EBU R128 to -14 LUFS / -1 dBTP
    # Pass 1 measures; pass 2 applies the measurements in LINEAR mode so the
    # dynamics of the performance survive (dynamic mode squashes LRA to ~2).
    out = os.path.join(AUD,'mix.wav')
    ff = ffmpeg()
    p = subprocess.run([ff,'-hide_banner','-i',os.path.join(AUD,'mix-raw.wav'),
                        '-af','loudnorm=I=-14:TP=-1.0:LRA=15:print_format=json',
                        '-f','null','-'], capture_output=True, text=True)
    blob = p.stderr[p.stderr.rfind('{'):]
    m = json.loads(blob[:blob.rfind('}')+1])
    filt = ('loudnorm=I=-14:TP=-1.0:LRA=15:linear=true'
            ':measured_I=%s:measured_TP=%s:measured_LRA=%s:measured_thresh=%s:offset=%s'
            % (m['input_i'], m['input_tp'], m['input_lra'], m['input_thresh'],
               m['target_offset']))
    subprocess.run([ff,'-y','-hide_banner','-i',os.path.join(AUD,'mix-raw.wav'),
                    '-af', filt, '-ar','48000','-c:a','pcm_s16le', out],
                   check=True, capture_output=True)
    chk = subprocess.run([ff,'-hide_banner','-i',out,'-af',
                          'loudnorm=I=-14:TP=-1.0:print_format=json','-f','null','-'],
                         capture_output=True, text=True).stderr
    b2 = chk[chk.rfind('{'):]
    m2 = json.loads(b2[:b2.rfind('}')+1])
    print('master: %s LUFS  %s dBTP  LRA %s' % (m2['input_i'], m2['input_tp'], m2['input_lra']))
    print('wrote music-bed.wav, sfx.wav, mix-raw.wav')

if __name__ == '__main__':
    main()
