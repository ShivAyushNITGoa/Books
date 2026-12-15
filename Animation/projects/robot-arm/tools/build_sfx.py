#!/usr/bin/env python3
"""robot-arm sound design: events + music bed built to the narration & visuals,
subordinate to the VO (war-bonds pass-6 levels: bed x0.40, events x0.38,
duck 0.30, VO x1.0). Writes delivery/mix.m4a + delivery/sfx-cues.json."""
import json, math, os, struct, subprocess, sys, wave
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 44100
FPS = 30
DUR = 114.56
TAIL = DUR + 0.6
N = int(TAIL * SR)

BED_GAIN = 0.40
EV_GAIN = 0.20  # reduced per user feedback (was 0.38): SFX sit further under the VO
DUCK = 0.30
VO_GAIN = 1.0

narr = json.load(open(os.path.join(ROOT, 'narration.json')))
segs = narr['segments']
VO_DUR = narr['duration']

rng = np.random.default_rng(7)
t_axis = np.arange(N) / SR

def env_adsr(n, a=0.01, d=0.08, s=0.6, r=0.12):
    a_n, d_n, r_n = int(a*SR), int(d*SR), int(r*SR)
    s_n = max(0, n - a_n - d_n - r_n)
    return np.concatenate([
        np.linspace(0, 1, max(1, a_n)),
        np.linspace(1, s, max(1, d_n)),
        np.full(s_n, s),
        np.linspace(s, 0, max(1, r_n)),
    ])[:n] if n > 0 else np.zeros(0)

def tone(freq, dur, kind='sine', detune=0.0):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    f = freq * (1 + detune)
    if kind == 'sine':
        w = np.sin(2*np.pi*f*tt)
    elif kind == 'tri':
        w = 2*np.abs(2*((f*tt) % 1) - 1) - 1
    elif kind == 'saw':
        w = 2*((f*tt) % 1) - 1
    elif kind == 'square':
        w = np.sign(np.sin(2*np.pi*f*tt))
    else:
        w = np.sin(2*np.pi*f*tt)
    return w

def lp(x, cutoff):
    a = math.exp(-2*math.pi*cutoff/SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1-a)*x[i] + a*acc
        y[i] = acc
    return y

def lp_fast(x, cutoff):
    # 2-pole IIR via lfilter-equivalent using np (cheap approximation)
    a = math.exp(-2*math.pi*cutoff/SR)
    # y[i] = (1-a)x[i] + a y[i-1] applied twice
    y = np.zeros_like(x)
    prev = 0.0
    b = 1 - a
    for _ in range(2):
        prev = 0.0
        for i in range(len(x)):
            prev = b*x[i] + a*prev
            y[i] = prev
        x = y.copy()
    return y

def noise(dur):
    return rng.uniform(-1, 1, int(dur*SR))

def place(buf, t0, sig, g=1.0):
    i0 = int(t0 * SR)
    i1 = min(N, i0 + len(sig))
    if i0 >= N or i1 <= 0:
        return
    buf[max(0, i0):i1] += sig[max(0, -i0):i1 - i0] * g

events = []  # {t, name, kind}

# ---------------- EVENT SYNTHS ----------------
def ev_clank(t0, bright=1.0, g=1.0):
    dur = 0.5
    n = int(dur*SR); tt = np.arange(n)/SR
    body = (np.sin(2*np.pi*760*bright*tt) * 0.5 + np.sin(2*np.pi*1290*bright*tt) * 0.3
            + np.sin(2*np.pi*2100*bright*tt) * 0.2)
    click = noise(0.03) * np.linspace(1, 0, int(0.03*SR))
    sig = body * np.exp(-tt*9)
    sig[:len(click)] += click * 0.8
    place(EV, t0, sig, 0.5*g)
    events.append({'t': round(t0, 3), 'name': 'clank', 'kind': 'metal'})

def ev_click(t0, f=1400, g=1.0):
    dur = 0.09
    n = int(dur*SR); tt = np.arange(n)/SR
    sig = np.sin(2*np.pi*f*tt) * np.exp(-tt*45) + noise(dur)*np.exp(-tt*80)*0.5
    place(EV, t0, sig, 0.4*g)
    events.append({'t': round(t0, 3), 'name': 'click', 'kind': 'ui'})

def ev_servo(t0, dur, up=True, g=1.0):
    n = int(dur*SR); tt = np.arange(n)/SR
    f0, f1 = (160, 340) if up else (340, 150)
    f = np.linspace(f0, f1, n)
    ph = 2*np.pi*np.cumsum(f)/SR
    wob = 1 + 0.06*np.sin(2*np.pi*7*tt)
    sig = (np.sin(ph)*0.6 + np.sin(2*ph)*0.25 + noise(dur)*0.12) * wob
    sig *= env_adsr(n, 0.05, 0.1, 0.85, 0.12)
    place(EV, t0, sig, 0.34*g)
    events.append({'t': round(t0, 3), 'name': 'servo', 'kind': 'motor', 'dur': round(dur, 2)})

def ev_boing(t0, g=1.0):
    dur = 0.55
    n = int(dur*SR); tt = np.arange(n)/SR
    f = 150 + 60*np.sin(2*np.pi*4.5*tt) * np.exp(-tt*3)
    ph = 2*np.pi*np.cumsum(f)/SR
    sig = np.sin(ph) * np.exp(-tt*4.5)
    place(EV, t0, sig, 0.5*g)
    events.append({'t': round(t0, 3), 'name': 'boing', 'kind': 'cartoon'})

def ev_wobble(t0, dur, g=1.0):
    n = int(dur*SR); tt = np.arange(n)/SR
    f = 130 + 45*np.sin(2*np.pi*3.2*tt)
    ph = 2*np.pi*np.cumsum(f)/SR
    sig = np.sin(ph)*0.7 + np.sin(2*ph)*0.3
    sig *= np.sin(np.pi*np.clip(tt/dur, 0, 1))**0.7
    place(EV, t0, sig, 0.4*g)
    events.append({'t': round(t0, 3), 'name': 'noodle', 'kind': 'cartoon', 'dur': round(dur, 2)})

def ev_gears(t0, dur, g=1.0):
    n_ticks = int(dur / 0.11)
    for i in range(n_ticks):
        tt0 = t0 + i*0.11
        n = int(0.05*SR); tt = np.arange(n)/SR
        sig = (np.sin(2*np.pi*(1900 + (i % 3)*300)*tt) * np.exp(-tt*60)
               + noise(0.05)[:n]*np.exp(-tt*90)*0.6)
        place(EV, tt0, sig, 0.3*g)
    events.append({'t': round(t0, 3), 'name': 'gear-ticks', 'kind': 'mech', 'dur': round(dur, 2)})

def ev_whoosh(t0, dur=0.4, g=1.0, down=False):
    n = int(dur*SR); tt = np.arange(n)/SR
    x = noise(dur)
    cut = np.linspace(300, 5000, n) if not down else np.linspace(5000, 300, n)
    # cheap band sweep: modulate noise by a moving sine resonance
    res = np.sin(2*np.pi*np.cumsum(cut)/SR)
    sig = (x*0.5 + res*0.5) * np.sin(np.pi*np.clip(tt/dur, 0, 1))**1.2
    place(EV, t0, sig, 0.3*g)
    events.append({'t': round(t0, 3), 'name': 'whoosh', 'kind': 'motion', 'dur': round(dur, 2)})

def ev_beep(t0, f=880, dur=0.12, g=1.0):
    n = int(dur*SR); tt = np.arange(n)/SR
    sig = np.sign(np.sin(2*np.pi*f*tt)) * np.exp(-tt*22)
    place(EV, t0, sig, 0.22*g)
    events.append({'t': round(t0, 3), 'name': 'beep', 'kind': 'ui'})

def ev_thump(t0, g=1.0, f0=95):
    dur = 0.5
    n = int(dur*SR); tt = np.arange(n)/SR
    f = f0*np.exp(-tt*6) + 38
    ph = 2*np.pi*np.cumsum(f)/SR
    sig = np.sin(ph) * np.exp(-tt*7)
    place(EV, t0, sig, 0.6*g)
    events.append({'t': round(t0, 3), 'name': 'thump', 'kind': 'impact'})

def ev_clang(t0, g=1.0):
    ev_clank(t0, bright=1.25, g=1.4*g)
    dur = 0.9
    n = int(dur*SR); tt = np.arange(n)/SR
    ring = sum(np.sin(2*np.pi*f*tt) for f in (1570, 2410, 3120)) * np.exp(-tt*4) * 0.1
    place(EV, t0, ring, 0.5*g)
    events.append({'t': round(t0, 3), 'name': 'grab-clang', 'kind': 'metal'})

def ev_riser(t0, dur, g=1.0):
    n = int(dur*SR); tt = np.arange(n)/SR
    u = tt/dur
    f = 70 * (2 ** (2.2*u))
    ph = 2*np.pi*np.cumsum(f)/SR
    saw = 2*((ph/(2*np.pi)) % 1) - 1
    nz = noise(dur)
    sig = (saw*0.4 + nz*0.6*(0.3+0.7*u)) * (u**1.5)
    place(EV, t0, sig, 0.3*g)
    events.append({'t': round(t0, 3), 'name': 'riser', 'kind': 'tension', 'dur': round(dur, 2)})

def ev_shimmer(t0, g=1.0):
    dur = 1.2
    n = int(dur*SR); tt = np.arange(n)/SR
    sig = sum(np.sin(2*np.pi*f*tt + i) for i, f in enumerate((1960, 2620, 3300, 4150))) * 0.12
    sig *= np.exp(-tt*2.2)
    place(EV, t0, sig, 0.4*g)
    events.append({'t': round(t0, 3), 'name': 'shimmer', 'kind': 'ui'})

def ev_chime(t0, g=1.0):
    dur = 1.6
    n = int(dur*SR); tt = np.arange(n)/SR
    sig = sum(np.sin(2*np.pi*f*tt)*a for f, a in ((523.25, 0.5), (783.99, 0.3), (1046.5, 0.25), (1567.98, 0.12)))
    sig *= np.exp(-tt*2.4)
    place(EV, t0, sig, 0.42*g)
    events.append({'t': round(t0, 3), 'name': 'chime', 'kind': 'ui'})

EV = np.zeros(N)

# ---------------- EVENT SCHEDULE (to narration + visuals) ----------------
# part snaps
for t0, name in [(3.15, 'base'), (9.6, 'shoulder'), (15.1, 'frame'), (17.3, 'motorA'),
                 (18.1, 'motorB'), (19.95, 'elbow'), (28.15, 'forearm'), (31.95, 'gears'),
                 (33.6, 'bearing'), (37.8, 'wrist'), (50.35, 'fingerL'), (51.05, 'fingerR'),
                 (51.75, 'gripMotor'), (58.85, 'controller'), (61.3, 'wires'),
                 (71.6, 'battery'), (74.3, 'cover1'), (75.6, 'cover2'), (77.0, 'cover3'),
                 (79.64, 'reachBolt')]:
    ev_clank(t0, bright=0.85 + 0.3*((t0 * 7) % 1), g=1.0 if t0 < 50 else 1.1)

# gag beats
ev_clank(5.0, bright=0.7, g=0.7)                 # papers land
ev_servo(9.7, 2.2, up=True)                      # turntable demo
ev_boing(21.4)                                   # elbow overbend
ev_wobble(24.35, 3.3)                            # metal noodle
ev_gears(32.0, 5.2)                              # gear close-up
ev_servo(39.0, 1.6, up=True)                     # wrist demo
ev_servo(42.0, 1.4, up=False)
ev_beep(47.6, 660, 0.1); ev_beep(48.0, 520, 0.1) # ball floats away (sad bleeps)
ev_whoosh(49.9, 0.5, down=True)                  # grab fail slide
for i, tc in enumerate([55.2, 55.9, 56.6]):      # finger pinch clicks
    ev_click(tc, 1200 + i*260)
ev_thump(57.35, g=0.8)                           # cube grabbed
ev_thump(59.0, g=0.6, f0=75)                     # cube lands
for i in range(6):                               # wire signal blips
    ev_beep(61.6 + i*0.55, 980 + (i % 3)*160, 0.09, g=0.8)
ev_chime(67.75, g=0.7)                           # brain pops
for i in range(6):                               # heartbeat under brain
    ev_thump(68.6 + i*0.5, g=0.35, f0=62)
ev_servo(72.1, 0.9, up=True)                     # power up
ev_beep(72.7, 1320, 0.14)                        # LED on
ev_riser(79.7, 14.9, g=1.0)                      # final-test tension
ev_beep(84.4, 740, 0.2, g=1.2)                   # spotlight on
for i, tc in enumerate([86.37, 87.57, 88.77, 89.97]):  # quick-cut whooshes
    ev_whoosh(tc, 0.34, g=1.15, down=(i % 2 == 1))
ev_servo(91.3, 1.5, up=False)                    # reach down
ev_clang(92.95)                                  # grab!
ev_servo(93.4, 1.3, up=True)                     # lift
ev_whoosh(94.86, 0.7, g=1.3)                     # camera pull-back
ev_thump(96.45, g=1.2)                           # reveal impact
ev_shimmer(97.9)                                 # title
ev_chime(109.9, g=1.1)                           # logo
ev_shimmer(111.3, g=0.9)                         # end card

# ---------------- MUSIC BED ----------------
BED = np.zeros(N)
BPM = 112
BEAT = 60 / BPM
ROOT_HZ = 110.0  # A2
PENTA = [0, 3, 5, 7, 10]

def section(t):
    if t < 9.24: return 'intro'
    if t < 47.02: return 'build'
    if t < 79.64: return 'brainy'
    if t < 94.86: return 'tension'
    if t < 109.7: return 'heroic'
    return 'outro'

def pluck(f, dur, g):
    n = int(dur*SR); tt = np.arange(n)/SR
    sig = (np.sin(2*np.pi*f*tt) + 0.4*np.sin(4*np.pi*f*tt) + 0.15*np.sin(6*np.pi*f*tt))
    sig *= np.exp(-tt*7.5)
    return sig * g

def pad(f, dur, g, det=0.004):
    n = int(dur*SR); tt = np.arange(n)/SR
    sig = (np.sin(2*np.pi*f*tt) + np.sin(2*np.pi*f*(1+det)*tt)
           + 0.5*np.sin(2*np.pi*f*1.5*tt) + 0.3*np.sin(2*np.pi*f*2*tt))
    a = int(0.4*SR); r = int(0.7*SR)
    e = np.ones(n)
    e[:min(a, n)] = np.linspace(0, 1, min(a, n))
    if n > r: e[-r:] = np.linspace(1, 0, r)
    return sig * e * g * 0.25

def kick(g):
    dur = 0.16
    n = int(dur*SR); tt = np.arange(n)/SR
    f = 120*np.exp(-tt*22) + 45
    ph = 2*np.pi*np.cumsum(f)/SR
    return np.sin(ph)*np.exp(-tt*16) * g

def hat(g):
    dur = 0.05
    n = int(dur*SR)
    x = noise(dur)
    x = x - lp_fast(x, 5000)  # crude hp
    return x * np.exp(-np.arange(n)/SR*90) * g

# intro drone
place(BED, 0.0, pad(ROOT_HZ/2, 9.4, 0.8), 1.0)
place(BED, 0.0, pad(ROOT_HZ*1.5, 9.4, 0.3), 1.0)
for i in range(10):  # sparse mystery ticks
    place(BED, 0.8 + i*0.85, hat(0.5), 1.0)

# arpeggio sections
def arp_section(t0, t1, oct_up=1, g=1.0, with_kick=False, with_hat=False, root=ROOT_HZ):
    t = t0
    i = 0
    while t < t1 - 0.05:
        step = PENTA[i % len(PENTA)]
        f = root * (2 ** (step/12)) * oct_up * (2 if (i // 5) % 2 == 0 else 1)
        place(BED, t, pluck(f, 0.42, 0.5*g), 1.0)
        if with_kick and i % 4 == 0:
            place(BED, t, kick(0.9*g), 1.0)
        if with_hat and i % 2 == 1:
            place(BED, t, hat(0.45*g), 1.0)
        t += BEAT/2
        i += 1

arp_section(9.24, 47.02, oct_up=1, g=0.85, with_kick=False, with_hat=False)
arp_section(47.02, 79.64, oct_up=1, g=0.9, with_kick=False, with_hat=True, root=ROOT_HZ*1.122)  # up a tone
# chord pads per section
place(BED, 9.24, pad(ROOT_HZ, 19, 0.5), 1.0)
place(BED, 28.2, pad(ROOT_HZ*1.335, 19, 0.45), 1.0)
place(BED, 47.02, pad(ROOT_HZ*1.498, 16.5, 0.5), 1.0)
place(BED, 63.5, pad(ROOT_HZ*1.122, 16, 0.45), 1.0)

# tension strings (crescendo) under the riser
tn0, tn1 = 79.7, 94.86
n = int((tn1-tn0)*SR); tt = np.arange(n)/SR
u = tt/(tn1-tn0)
strg = sum(np.sin(2*np.pi*f*tt + p) for f, p in
           ((ROOT_HZ*2, 0), (ROOT_HZ*2*1.005, 1), (ROOT_HZ*3, 2), (ROOT_HZ*4, 0.5)))
strg *= (0.15 + 0.85*u**1.6) * 0.16
place(BED, tn0, strg, 1.0)

# heroic full arp + kick
arp_section(94.86, 109.7, oct_up=2, g=1.15, with_kick=True, with_hat=True, root=ROOT_HZ*1.498)
place(BED, 94.86, pad(ROOT_HZ*1.498, 8, 0.7), 1.0)
place(BED, 102.9, pad(ROOT_HZ*1.122, 7, 0.6), 1.0)

# outro chord
place(BED, 109.7, pad(ROOT_HZ*1.498, 4.6, 0.9), 1.0)
place(BED, 109.7, pad(ROOT_HZ*2, 4.6, 0.5), 1.0)
place(BED, 111.1, kick(0.8), 1.0)

# ---------------- DUCK + MIX ----------------
# speech gate from VAD segments (smoothed)
gate = np.zeros(N)
for a, b in segs:
    i0, i1 = int(a*SR), min(N, int(b*SR))
    gate[i0:i1] = 1.0
k = int(0.12*SR)
kern = np.ones(k)/k
gate = np.convolve(gate, kern, mode='same')
gate = np.clip(gate, 0, 1)

bed_sig = BED * BED_GAIN * (DUCK + (1-DUCK)*(1-gate))
ev_sig = EV * EV_GAIN * (DUCK + (1-DUCK)*(1-gate))
mix = bed_sig + ev_sig

# VO
with wave.open(os.path.join(ROOT, 'delivery/voiceover.wav'), 'rb') as f:
    vo = np.frombuffer(f.readframes(f.getnframes()), dtype=np.int16).astype(np.float64)/32768.0
mix[:len(vo)] += vo * VO_GAIN

# soft limit + headroom
peak = np.max(np.abs(mix)) + 1e-9
if peak > 0.97:
    mix = np.tanh(mix/peak*1.4)/np.tanh(1.4) * 0.97
mix = mix / (np.max(np.abs(mix)) + 1e-9) * 0.94

# ---------------- WRITE ----------------
raw_path = os.path.join(ROOT, 'delivery/_mix_raw.wav')
with wave.open(raw_path, 'wb') as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR)
    f.writeframes((mix * 32767).astype(np.int16).tobytes())

mix_path = os.path.join(ROOT, 'delivery/mix.m4a')
FF = os.environ.get('FFMPEG_PATH', 'ffmpeg')
cmd = [FF, '-y', '-loglevel', 'error', '-i', raw_path,
       '-af', 'loudnorm=I=-14:TP=-3:LRA=11',
       '-c:a', 'aac', '-b:a', '192k', mix_path]
r = subprocess.run(cmd, capture_output=True, text=True)
if r.returncode != 0:
    print('ffmpeg failed:', r.stderr, file=sys.stderr)
    sys.exit(1)
os.remove(raw_path)

cues = {'bed': {'gain': BED_GAIN, 'duck': DUCK},
        'events': {'gain': EV_GAIN, 'duck': DUCK},
        'vo': {'gain': VO_GAIN},
        'cues': events}
with open(os.path.join(ROOT, 'delivery/sfx-cues.json'), 'w') as f:
    json.dump(cues, f, indent=1)

# quick measurement
probe = subprocess.run([FF, '-hide_banner', '-i', mix_path, '-af',
                        'volumedetect', '-f', 'null', '-'],
                       capture_output=True, text=True)
vol = [ln for ln in probe.stderr.splitlines() if 'mean_volume' in ln or 'max_volume' in ln]
print(json.dumps({'mix': mix_path, 'events': len(events),
                  'duration': round(len(mix)/SR, 2), 'vol': vol}, indent=1))
