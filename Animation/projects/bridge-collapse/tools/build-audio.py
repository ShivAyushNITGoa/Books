#!/usr/bin/env python3
"""Procedural sound design for the bridge film, following SOUND_DESIGN_GUIDE.md.

Four layers, locked to the picture:
  1. Voiceover            centre mono (the VO is tempo-shifted 1.10x upstream,
                          in the segment files themselves)
  2. Dynamic music bed    stereo, 122 BPM playful walk, evolves by section,
                          hard-muted on comedy punchlines, ducked by a smooth
                          attack/release envelope follower on the voice
  3. Scene-synced SFX     stereo, panned, impacts pre-rolled ~40 ms before the
                          visual peak, reactions ~150 ms after the punchline
  4. Broadcast mastering  tanh bus glue -> EBU R128 loudnorm -16 LUFS / -1.5 dBTP

Everything is synthesised from numpy: no samples, no stock, no network. Each cue
is keyed to a time or to a shot from render/shots.json, so the sound follows the
picture rather than being laid over it.

Outputs
  audio/music-bed.wav           ducked music bed (pre-glue)
  audio/sfx.wav                 all effects, placed on the timeline
  audio/mix-raw.wav             voice + bed + sfx, glued
  audio/mix.wav                 loudness-normalised master (wav)
  render/master-audio.m4a       delivery master (AAC 192k, -16 LUFS)
"""
import json, os, re, sys, wave, subprocess
import numpy as np

SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUD = os.path.join(ROOT, 'audio')
RENDER = os.path.join(ROOT, 'render')
DELIVERY = os.path.join(ROOT, 'delivery')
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

def hpf(sig, lo=250):
    """golden-checklist high pass: keeps foley out of the voice's low end"""
    return band(sig, lo, 0)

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

def boom(amp=1.0):
    """guide recipe: sub-bass dramatic boom, 140 -> 34 Hz over 120 ms,
    layered with a white-noise slap (exp(-dt*14))"""
    dur = 0.9; n = int(dur*SR); t = np.arange(n)/SR
    f = 34 + (140-34)*np.exp(-t/0.12)
    ph = 2*np.pi*np.cumsum(f)/SR
    body = np.sin(ph)*np.exp(-t*4.2)
    slap = rng.standard_normal(n)*np.exp(-t*14)*0.5
    return amp*(body + band(slap, 200, 5000)*0.6)

def splash(amp=0.9):
    """KERSPLASH: broadband burst + low bubbling tail"""
    dur = 1.1; n = int(dur*SR); t = np.arange(n)/SR
    burst = band(rng.standard_normal(n), 400, 9000)*np.exp(-t*9)
    low = band(rng.standard_normal(n), 60, 500)*np.exp(-t*5)*0.7
    gurgle = np.sin(2*np.pi*(140+60*np.sin(2*np.pi*7*t))*t)*np.exp(-t*6)*0.25
    return amp*(burst*0.8 + low + gurgle)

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

def ding(amp=0.5):
    """invention lightbulb: pure harmonic bell partials 1318.5 / 2637 / 3955.5"""
    dur = 1.4; n = int(dur*SR); t = np.arange(n)/SR
    out = np.zeros(n)
    for f, w in [(1318.5, 1.0), (2637.0, 0.5), (3955.5, 0.28)]:
        out += w*np.sin(2*np.pi*f*t)*np.exp(-t*(2.6 + f*0.0008))
    return amp*hpf(out, 400)

def sparkle(amp=0.35):
    """ascending pentatonic arpeggio, 55 ms apart, A5 -> E6"""
    notes = [880.0, 987.8, 1108.7, 1318.5, 1479.98, 1760.0]
    dur = 1.2; n = int(dur*SR)
    out = np.zeros(n)
    for i, f in enumerate(notes):
        off = int(i*0.055*SR); m = n - off
        if m <= 0: break
        t = np.arange(m)/SR
        out[off:] += (0.8**i)*np.sin(2*np.pi*f*t)*np.exp(-t*6)
    return amp*hpf(out, 700)

def scratch(amp=0.6):
    """vinyl record scratch: 1200*0.18^u slide, 26 rad warble, crackle"""
    dur = 0.55; n = int(dur*SR); t = np.arange(n)/SR
    u = t/dur
    f = 1200*(0.18**u)*(1 + 0.25*np.sin(26*2*np.pi*u*3))
    ph = 2*np.pi*np.cumsum(np.abs(f))/SR
    body = np.sin(ph)*np.exp(-t*4)
    crackle = band(rng.standard_normal(n), 1500, 8000)*np.exp(-t*10)*0.4
    return amp*hpf(body*0.7 + crackle, 300)

def cricket(amp=0.35, pan_sweep=True):
    """3 rapid 75 ms pulses of a 4350 Hz carrier AM'd at 55 Hz"""
    dur = 0.95; n = int(dur*SR); t = np.arange(n)/SR
    out = np.zeros(n)
    for k in range(3):
        off = int(k*0.26*SR); m = int(0.075*SR)
        tt = np.arange(m)/SR
        am = 0.5+0.5*np.sin(2*np.pi*55*tt)
        out[off:off+m] += np.sin(2*np.pi*4350*tt)*am*np.sin(np.pi*tt/0.075)**0.7
    return amp*hpf(out, 1200)

def sad_trombone(amp=0.5):
    """4 descending chromatic brass tones F4 E4 Eb4 D4 with vibrato and a
    pitch droop on the last held note"""
    seq = [349.23, 329.63, 311.13, 293.66]
    note_dur = 0.17; tail = 0.5
    dur = note_dur*3 + tail; n = int(dur*SR)
    out = np.zeros(n)
    for i, f0 in enumerate(seq):
        off = int(i*note_dur*SR)
        m = int((tail if i == 3 else note_dur)*SR)
        t = np.arange(m)/SR
        droop = 1 - (0.06*(t/t[-1])) if i == 3 else 1.0
        vib = 1 + 0.012*np.sin(2*np.pi*5.5*t)
        ph = 2*np.pi*np.cumsum(f0*droop*vib)/SR
        brassy = np.sin(ph) + 0.45*np.sin(2*ph) + 0.2*np.sin(3*ph)
        env = np.minimum(1, t/0.02)*np.exp(-t*(1.2 if i == 3 else 3.5))
        out[off:off+m] += brassy*env
    return amp*out/2.2

def boing(amp=0.5):
    """cartoon rubber-band boing: fast pitch bounce with a wobble"""
    dur = 0.5; n = int(dur*SR); t = np.arange(n)/SR
    f = 190 + 260*np.exp(-t*9) + 40*np.sin(2*np.pi*11*t)
    ph = 2*np.pi*np.cumsum(f)/SR
    return amp*np.sin(ph)*np.exp(-t*5.5)*env_adsr(n,0.003,0.04,0.7,0.3)

def pluck(freq=392.0, amp=0.4):
    """Karplus-Strong-ish string pluck for the musical-instrument gag"""
    dur = 1.0; n = int(dur*SR); t = np.arange(n)/SR
    out = np.sin(2*np.pi*freq*t)*np.exp(-t*4.5)
    out += 0.5*np.sin(2*np.pi*freq*2*t)*np.exp(-t*7)
    out += 0.25*np.sin(2*np.pi*freq*3.01*t)*np.exp(-t*9)
    return amp*hpf(out, 160)

def fanfare(amp=0.5):
    """superhero whoosh + bright major triad C5-E5-G5-C6, staggered 60 ms"""
    w = whoosh(0.45, amp*0.8, 220, 1800)
    notes = [523.25, 659.26, 783.99, 1046.5]
    dur = 1.5; n = int(dur*SR)
    out = np.zeros(n)
    for i, f in enumerate(notes):
        off = int((0.18 + i*0.06)*SR); m = n - off
        if m <= 0: break
        t = np.arange(m)/SR
        out[off:] += (0.85**i)*(np.sin(2*np.pi*f*t) + 0.4*np.sin(4*np.pi*f*t))*np.exp(-t*5)
    sig = np.zeros(n)
    sig[:len(w)] += w
    sig += out*0.6
    return amp*sig

# ---------------------------------------------------------------- the score
def build_music(total, sections, cuts):
    """122 BPM playful bed: pad + walking bass + brushed offbeat hats +
    Rhodes-ish stabs panned L/R + soft kick. Sections follow the argument;
    `cuts` are (t0, t1) comedy dead-air windows that mute everything."""
    n = int(total*SR)
    L = np.zeros(n); R = np.zeros(n)
    BPM = 122.0; beat = 60.0/BPM          # 0.4918 s
    # one sustained pad layer per section (the glue under the rhythm)
    for sec in sections:
        a, b = int(sec['t0']*SR), min(n, int(sec['t1']*SR))
        if b <= a: continue
        m = b-a; tt = np.arange(m)/SR
        fade = np.clip(np.minimum(np.arange(m)/int(2.0*SR), (m-np.arange(m))/int(2.0*SR)), 0, 1)
        root = sec['root']
        for f, w in [(root, 0.5), (root*sec['third'], 0.24), (root*sec['fifth'], 0.2)]:
            detune = 1 + 0.0016*rng.standard_normal()
            pad = np.sin(2*np.pi*f*detune*tt) + 0.3*np.sin(4*np.pi*f*detune*tt)
            L[a:b] += w*pad*fade*0.5
            R[a:b] += w*pad*fade*0.5
    # rhythm section, beat by beat
    BASS = [0, 7, 12, 7, 0, 10, 7, 3]        # root/fifth/octave walk
    for sec in sections:
        root = sec['root']; lvl = sec['level']
        nb = int((sec['t1']-sec['t0'])/beat)
        for bi in range(nb):
            bt = sec['t0'] + bi*beat
            i0 = int(bt*SR)
            if i0 >= n: break
            # walking bass, quarter notes (the intro stays sparse: pad + hats)
            if lvl < 0.7:
                continue
            semi = BASS[bi % len(BASS)]
            if sec.get('minor') and semi in (4,): semi = 3
            f = root*2**(semi/12)
            m = min(int(0.44*SR), n-i0); t = np.arange(m)/SR
            bass = (np.sin(2*np.pi*f*t) + 0.35*np.sin(4*np.pi*f*t))*np.exp(-t*5.2)
            bass = np.tanh(bass*1.6)/1.6
            L[i0:i0+m] += bass*0.30*lvl
            R[i0:i0+m] += bass*0.30*lvl
            # brushed hats on eighths, offbeats louder
            for ei in range(2):
                hi = int((bt + ei*beat/2)*SR)
                if hi >= n: break
                hm = min(int(0.05*SR), n-hi)
                ht = np.arange(hm)/SR
                h = band(rng.standard_normal(hm), 5000, 11000)*np.exp(-ht*(150 if ei else 90))
                g = (0.055 if ei else 0.035)*lvl
                L[hi:hi+hm] += h*g*0.9
                R[hi:hi+hm] += h*g*1.1 if ei else h*g*0.9
            # Rhodes-ish chord stab on the "and" of beats 1 and 3, panned L/R
            if bi % 4 in (1, 3):
                si = int((bt + beat/2)*SR)
                if si < n:
                    sm = min(int(0.30*SR), n-si); st = np.arange(sm)/SR
                    chord = np.zeros(sm)
                    for mult in (1.0, sec['third'], sec['fifth']):
                        chord += np.sin(2*np.pi*root*4*mult*st)*np.exp(-st*9)
                    chord = hpf(chord, 300)*0.05*lvl
                    if bi % 8 == 1:
                        L[si:si+sm] += chord*1.25; R[si:si+sm] += chord*0.55
                    else:
                        L[si:si+sm] += chord*0.55; R[si:si+sm] += chord*1.25
            # kick: 2-and-4 feel early, 4-on-floor in the final section
            kick_beat = (sec.get('four_floor') and True) or (bi % 4 in (0, 2))
            if kick_beat and lvl >= 0.75:
                km = min(int(0.16*SR), n-i0); kt = np.arange(km)/SR
                kf = 42 + (150-42)*np.exp(-kt/0.045)
                kph = 2*np.pi*np.cumsum(kf)/SR
                kick = np.sin(kph)*np.exp(-kt*18)*0.30*lvl
                L[i0:i0+km] += kick; R[i0:i0+km] += kick
    music = np.stack([L, R], axis=1)
    # comedy dead-air: hard cut with 8 ms fades (guide: hard-mute on punchlines)
    gate = np.ones(n, dtype=np.float32)
    fade_n = int(0.008*SR)
    for (t0, t1) in cuts:
        a = max(0, int(t0*SR)); b = min(n, int(t1*SR))
        if b <= a: continue
        gate[a:b] = 0.0
        f = min(fade_n, (b-a)//2)
        if f > 0:
            gate[a:a+f] = np.linspace(1, 0, f)
            gate[b-f:b] = np.linspace(0, 1, f)
    music *= gate[:, None]
    return music

def place(buf, sig, at, gain=1.0, pan=0.0):
    """stamp a mono one-shot at `at` with constant-power pan (-1 L .. +1 R)"""
    i = int(at*SR)
    if i < 0:
        sig = sig[-i:]; i = 0
    if i >= len(buf) or len(sig) == 0: return
    j = min(len(buf), i+len(sig))
    gL = np.sqrt(0.5*(1-pan)); gR = np.sqrt(0.5*(1+pan))
    buf[i:j, 0] += sig[:j-i]*gain*gL*1.414
    buf[i:j, 1] += sig[:j-i]*gain*gR*1.414

def load_captions():
    """[(text, t0, t1)] from delivery/captions.vtt — the single source of
    truth for punchline timing in both picture and sound."""
    path = os.path.join(DELIVERY, 'captions.vtt')
    cues = []
    if not os.path.exists(path): return cues
    ts = lambda s: int(s[0])*3600 + int(s[1])*60 + float(s[2])
    for m in re.finditer(r'(\d\d):(\d\d):(\d\d)\.\d\d\d --> (\d\d):(\d\d):(\d\d)\.\d\d\d\n([^\n]+)',
                         open(path).read()):
        cues.append((m.group(7).strip(), ts(m.group(1,2,3)), ts(m.group(4,5,6))))
    return cues

def cue(cues, text):
    for t, a, b in [(c[0], c[1], c[2]) for c in cues]:
        if t == text: return a, b
    return None

def main():
    plan = load_plan()
    total = plan['totalSeconds']
    shots = plan['shots']
    print(f'plan: {len(shots)} shots, {total:.1f}s')

    # ---- voice track (concatenate the tempo-shifted segments in order)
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

    cues = load_captions()

    # ---- sfx track
    sfx = np.zeros((int(total*SR), 2), np.float32)

    # per-scene sound vocabulary
    for sh in shots:
        sc = sh['scene']; t0 = sh['t0']; i = sh['i']
        # cuts: a soft transient for graphic wipes, nothing for dissolves
        if sh['transition']=='cut' and i>0:
            place(sfx, whoosh(0.36, 0.045, 380, 3200), t0-0.10, 0.55)
        if sc in ('titleCard',):
            place(sfx, swell(2.6, 0.14, 120, 1400), t0+0.05, 0.8)
            place(sfx, sparkle(0.26), t0 + sh['dur']*0.55, 0.7)
        elif sc in ('openStand','openCarPass','openPressure','openPlatform'):
            pass
        elif sc in ('openCollapse',):
            # impact pre-rolled 40 ms (guide Step E), splash on the hit
            place(sfx, boom(1.0), t0-0.04, 0.9)
            place(sfx, splash(0.9), t0 + sh['dur']*0.78, 0.8, pan=0.15)
        elif sc in ('p2Stick',):
            place(sfx, crack(0.5, 0.9), t0 + sh['dur']*0.55, 1.0)
            place(sfx, tick(1400,0.18), t0 + sh['dur']*0.53, 0.6)
        elif sc in ('p3Compression',):
            place(sfx, creak(0.9, 0.16), t0+0.2, 0.8)
            place(sfx, clank(180, 0.7, 0.35, 1.4), t0 + sh['dur']*0.62, 0.7)
        elif sc in ('p3Tension',):
            place(sfx, creak(1.1, 0.14), t0+0.1, 0.9)
            if sh['dur'] > 1.4:
                place(sfx, boing(0.45), t0 + sh['dur']*0.35, 0.8, pan=-0.25)
        elif sc in ('p3ConcreteSteel','p2Many','p2Teamwork','p1PassParcel','p1Layers'):
            place(sfx, clank(240, 0.8, 0.28), t0+0.15, 0.7)
        elif sc in ('p4Triangles','p4Geom'):
            place(sfx, clank(420, 1.0, 0.26, 0.8), t0+0.1, 0.7)
        elif sc in ('p5Beam','p5Arch','p5Suspension','p5CableStayed'):
            place(sfx, swell(2.2, 0.16, 110, 1200), t0+0.05, 0.8)
        elif sc in ('p5Music',):
            place(sfx, pluck(392.0, 0.4), t0+0.12, 0.9, pan=-0.3)
            place(sfx, pluck(523.25, 0.32), t0+sh['dur']*0.5, 0.8, pan=0.3)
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
            if sh['i'] >= plan['shotCount'] - 4:
                place(sfx, swell(3.0, 0.20, 90, 1600), t0+0.1, 1.0)
                place(sfx, sparkle(0.4), t0+0.55, 0.9, 0.15)

    # ---- reaction / gag cues anchored to punchlines (guide Step E):
    #      impacts 40 ms BEFORE, reactions 100-200 ms AFTER the spoken line.
    def react(text, fn, delay=0.15, gain=1.0, pan=0.0):
        c = cue(cues, text)
        if c:
            sig = fn() if callable(fn) else fn
            place(sfx, sig, c[1] + delay, gain, pan)
    def impact(text, fn, lead=0.04, gain=1.0, pan=0.0):
        c = cue(cues, text)
        if c: place(sfx, fn, max(0.0, c[0] - lead), gain, pan)

    impact("So here's a question.", scratch(0.55), 0.04, 0.9)
    react('Not a great idea.', lambda: sad_trombone(0.5), 0.15, 0.9, -0.1)
    react('Well, maybe a little.', lambda: cricket(0.35), 0.15, 0.9, 0.0)
    impact("It's basically a superhero partnership.", fanfare(0.5), 0.04, 0.95)
    impact('No cape.', scratch(0.5), 0.04, 0.85, 0.2)
    c_first_trick = cue(cues, "Here's the first major trick bridges use.")
    if c_first_trick:
        place(sfx, ding(0.5), c_first_trick[0] - 0.04, 0.9)
        place(sfx, sparkle(0.3), c_first_trick[1] + 0.12, 0.8, 0.2)
    c_clever = cue(cues, 'And the clever part?')
    if c_clever:
        place(sfx, ding(0.42), c_clever[0] - 0.04, 0.85, -0.15)

    # ---- music bed, in sections that follow the argument
    marks = []
    for sh in shots:
        if sh['scene']=='p1System' and not any(m[0]=='p1' for m in marks): marks.append(('p1',sh['t0']))
        if sh['scene']=='p3Compression' and not any(m[0]=='p3' for m in marks): marks.append(('p3',sh['t0']))
        if sh['scene']=='p5Beam' and not any(m[0]=='p5' for m in marks): marks.append(('p5',sh['t0']))
        if sh['scene']=='p7Wind' and not any(m[0]=='p7' for m in marks): marks.append(('p7',sh['t0']))
        if sh['scene']=='p9Recap' and not any(m[0]=='p9' for m in marks): marks.append(('p9',sh['t0']))
    md = dict(marks)
    A2, B2, F2, C3 = 110.0, 123.47, 87.31, 130.81
    def sec(t0, t1, root, third, fifth, level, minor=False, four_floor=False):
        return {'t0':t0,'t1':t1,'root':root,'third':third,'fifth':fifth,
                'level':level,'minor':minor,'four_floor':four_floor}
    m3 = 2**(3/12); M3 = 2**(4/12); P5 = 2**(7/12)
    sections = [
        sec(0,                    md.get('p1', total*0.07), A2, m3, P5, 0.55, minor=True),
        sec(md.get('p1',0),       md.get('p3', total*0.20), A2, m3, P5, 0.80, minor=True),
        sec(md.get('p3',0),       md.get('p5', total*0.38), B2, m3, P5, 0.85, minor=True),
        sec(md.get('p5',0),       md.get('p7', total*0.60), A2, M3, P5, 0.90),
        sec(md.get('p7',0),       md.get('p9', total*0.86), F2, m3, P5, 0.80, minor=True),
        sec(md.get('p9',0),       total,                    C3, M3, P5, 1.00, four_floor=True),
    ]
    # comedy dead-air windows (guide: music cuts completely before the punchline)
    cuts = []
    c_done = cue(cues, "I'm done.")
    c_collapse = cue(cues, 'And collapse into the water?')
    if c_done and c_collapse:
        cuts.append((c_done[0]-0.08, c_collapse[1]+0.10))
    c_nocape = cue(cues, 'No cape.')
    if c_nocape:
        cuts.append((c_nocape[0]-0.08, c_nocape[1]+0.45))
    print('comedy cuts:', [(round(a,2), round(b,2)) for a,b in cuts])

    music = build_music(total, sections, cuts)

    # ---- envelope-follower ducking (guide Step C): attack ~25 ms, release
    # ~350 ms, music only, applied BEFORE the sfx are mixed so punchy effects
    # stay crisp. Duck depth ~62% (≈ -9 dB) under speech, swells in pauses.
    hop = int(0.02*SR)
    nwin = len(v)//hop
    rms = np.array([np.sqrt(np.mean(v[i*hop:(i+1)*hop]**2)+1e-12) for i in range(nwin)])
    ref = np.percentile(rms[rms > np.percentile(rms, 50)], 75) + 1e-9
    coef_a = 1 - np.exp(-0.02/0.025)     # 25 ms attack
    coef_r = 1 - np.exp(-0.02/0.350)     # 350 ms release
    env = np.zeros_like(rms); eCur = 0.0
    for i, a in enumerate(rms):
        coef = coef_a if a > eCur else coef_r
        eCur += coef*(a - eCur)
        env[i] = min(1.0, eCur/(ref*1.1))
    duck = 1 - 0.62*env
    duck_full = np.repeat(duck, hop)
    if len(duck_full) < len(music):
        duck_full = np.pad(duck_full, (0, len(music)-len(duck_full)), constant_values=1)
    music *= duck_full[:, None]

    # ---- bus balancing, measured not guessed:
    # voice sits ~-19 dBFS rms. Music belongs ~9.5 dB under it before the
    # 0.72 glue factor (guide Step F), sfx peaks ~5 dB under voice peaks.
    def rms_db(x): return 20*np.log10(np.sqrt(np.mean(x**2))+1e-12)
    v_db = rms_db(v)
    music *= 10**(((v_db-9.5) - rms_db(music))/20)
    # sfx: soft-limit, then peaks at -8 dBFS — about 5 dB under the voice's
    # peaks, punchy but never competing with the narration
    sfx = np.tanh(sfx*1.6)/1.6
    sfx *= 10**(((-8.0) - 20*np.log10(np.max(np.abs(sfx))+1e-12))/20)
    # a hint of room tone so the quiet parts are not digital silence
    tone = band(rng.standard_normal(len(v)), 40, 220)
    tone *= 10**(((v_db-42) - rms_db(tone))/20)
    music += tone[:, None]
    print('levels: voice %.1f  music %.1f  sfx peak %.1f' % (
        v_db, rms_db(music), 20*np.log10(np.max(np.abs(sfx))+1e-12)))

    # ---- mix + tanh bus glue (guide Step F)
    vo = np.stack([v, v], axis=1)
    mix = np.tanh(vo*1.15 + music*0.72 + sfx*0.72)

    write_wav(os.path.join(AUD,'music-bed.wav'), music)
    write_wav(os.path.join(AUD,'sfx.wav'), sfx)
    write_wav(os.path.join(AUD,'mix-raw.wav'), mix)

    # ---- loudness: two-pass EBU R128 to -16 LUFS / -1.5 dBTP / LRA 9
    # (guide Step F; linear mode keeps the dynamics of the performance)
    out = os.path.join(AUD,'mix.wav')
    ff = ffmpeg()
    p = subprocess.run([ff,'-hide_banner','-i',os.path.join(AUD,'mix-raw.wav'),
                        '-af','loudnorm=I=-16:TP=-1.5:LRA=9:print_format=json',
                        '-f','null','-'], capture_output=True, text=True)
    blob = p.stderr[p.stderr.rfind('{'):]
    m = json.loads(blob[:blob.rfind('}')+1])
    filt = ('loudnorm=I=-16:TP=-1.5:LRA=9:linear=true'
            ':measured_I=%s:measured_TP=%s:measured_LRA=%s:measured_thresh=%s:offset=%s'
            % (m['input_i'], m['input_tp'], m['input_lra'], m['input_thresh'],
               m['target_offset']))
    subprocess.run([ff,'-y','-hide_banner','-i',os.path.join(AUD,'mix-raw.wav'),
                    '-af', filt, '-ar','48000','-c:a','pcm_s16le', out],
                   check=True, capture_output=True)
    # delivery master: AAC 192k (48 kHz to match the picture track)
    os.makedirs(DELIVERY, exist_ok=True)
    os.makedirs(RENDER, exist_ok=True)
    subprocess.run([ff,'-y','-hide_banner','-i',out,
                    '-c:a','aac','-b:a','192k','-ar','48000','-ac','2',
                    os.path.join(RENDER,'master-audio.m4a')],
                   check=True, capture_output=True)
    subprocess.run([ff,'-y','-hide_banner','-i',out,'-c:a','aac','-b:a','192k',
                    '-ar','48000','-ac','2',
                    os.path.join(DELIVERY,'master-audio.m4a')],
                   check=True, capture_output=True)
    chk = subprocess.run([ff,'-hide_banner','-i',out,'-af',
                          'loudnorm=I=-16:TP=-1.5:print_format=json','-f','null','-'],
                         capture_output=True, text=True).stderr
    b2 = chk[chk.rfind('{'):]
    m2 = json.loads(b2[:b2.rfind('}')+1])
    print('master: %s LUFS  %s dBTP  LRA %s' % (m2['input_i'], m2['input_tp'], m2['input_lra']))
    print('wrote music-bed.wav, sfx.wav, mix-raw.wav, mix.wav, master-audio.m4a')

if __name__ == '__main__':
    main()
