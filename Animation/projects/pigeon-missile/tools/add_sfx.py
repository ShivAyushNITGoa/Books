#!/usr/bin/env python3
"""Picture-locked sound design under the voice-28 narration (pigeon-missile).

User brief: "add relevant sfx with controlled volume". Only sounds that belong
to something on screen or to something the narration describes are used:
  * beds: airfield wind and flag flutter, the glide bomb's air rush (swelling
    with each cross-wind gust), lab and workshop room tone, the projector fan,
    stand air with a low crowd murmur and the newsreel camera, HQ electronics
    hum, and modern traffic in the parking lot;
  * one-shots: messenger-pigeon coos, the booster ignition and rail scrape,
    the jettison clank, the nose-cone birds' peck taps on their screens, the
    ship impact and splash, bomber drone, falling-bomb whistles and the ten
    misses on the range, slide clacks, every training peck and the food
    hopper, payroll seeds, the mock-up's pecks / pneumatic signal pulses /
    servo clicks / green lamp, the convoy passing, the demo launch, the hungry
    birds' grumbles, the CANCELLED stamp, and the parking-lot coos, pay-screen
    chirps, wing flaps and scattered seeds.
Every time comes from tools/sfx-cues.mjs (the same clocks the picture uses).

Volume: each event is levelled to a target re the measured speech RMS (loudest
300 ms) and peak-capped at -6 dB re the speech peak; beds are ducked up to
~-6 dB under speech. The effect bus never touches the voice samples.
Outputs (VIDEO clock = voice-28 at original speed, 48 kHz mono; cue times are
mapped from the authored clock through audio/timewarp.json):
  audio/sfx.flac        effect bus only
  audio/sfx.json        manifest: every event, level re speech, margin under voice
  delivery/mix.flac     voice-over + effects (what the live player and finish.py use)
Deterministic (seed 28). Usage from Animation/:
  node projects/pigeon-missile/tools/sfx-cues.mjs && .venv/bin/python projects/pigeon-missile/tools/add_sfx.py
"""
from pathlib import Path
import hashlib, json, subprocess
import numpy as np
import imageio_ffmpeg

P = Path(__file__).resolve().parents[1]
FF = imageio_ffmpeg.get_ffmpeg_exe()
SR = 48000
rng = np.random.default_rng(28)
cues = json.loads((P / 'audio/sfx-cues.json').read_text())
# Video clock: voice-28 at its original speed (tools/natural_voice.py). Cues are
# authored-clock times; they are mapped onto the video clock through the time map.
WARP = json.loads((P / 'audio/timewarp.json').read_text())
KT = np.array([k[0] for k in WARP['knots']]); KA = np.array([k[1] for k in WARP['knots']])
U = lambda a: float(np.interp(a, KA, KT))   # authored -> video
VO = P / 'delivery/voiceover-natural.flac'
raw = subprocess.check_output([FF, '-v', 'error', '-i', str(VO), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'])
voice = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
N = len(voice)
t = np.arange(N) / SR
ta = np.interp(t, KT, KA)  # authored time of every audio sample (bed windows, gust swells)


def db(x):
    return 10 ** (x / 20)


def movavg(x, n):
    c = np.cumsum(np.concatenate([[0.0], x]))
    y = (c[n:] - c[:-n]) / n
    pad = n // 2
    return np.concatenate([np.full(pad, y[0]), y, np.full(len(x) - len(y) - pad, y[-1])])


def band(x, lo, hi):
    spec = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    w = 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4)
    y = np.fft.irfft(spec * w, len(x))
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-12)


def noise(sec, lo=20, hi=16000, slope=0.0):
    n = max(64, int(sec * SR))
    spec = np.fft.rfft(rng.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / SR); f[0] = f[1]
    spec /= f ** (slope / 2)
    y = np.fft.irfft(spec, n)
    return band(y, lo, hi)


def env(n, attack, decay, hold=0.0):
    k = np.arange(n) / SR
    a = np.clip(k / max(attack, 1e-4), 0, 1)
    d = np.where(k < attack + hold, 1.0, np.exp(-(k - attack - hold) / max(decay, 1e-4)))
    return a * d


def smoothstep(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def window(a, b, fade=0.4):
    """Bed window given in authored seconds, evaluated on the video clock."""
    return smoothstep((ta - a) / fade + 1) * (1 - smoothstep((ta - b) / fade))


# ---- speech level and ducking ------------------------------------------------
rms_env = np.sqrt(movavg(voice ** 2, int(.03 * SR)))
speech = rms_env > db(-40) * rms_env.max()
speech_rms = float(np.sqrt(np.mean(voice[speech] ** 2)))
speech_peak = float(np.abs(voice).max())
duck = movavg(movavg(np.clip(rms_env / (speech_rms + 1e-9), 0, 1), int(.05 * SR)), int(.3 * SR))
duck_gain = 1 - .5 * np.clip(duck, 0, 1)
D = WARP['videoDuration']

# ---- one-shot synthesis --------------------------------------------------------
def tick(bright=1.0, body=900):
    """Beak on a screen / tray: a tiny bright click with a woody body."""
    n = int(.06 * SR); k = np.arange(n) / SR
    s = noise(.06, 1800 * bright, 7000 * bright) * np.exp(-k / .006)
    s += .6 * np.sin(2 * np.pi * body * k) * np.exp(-k / .018)
    return s


def coo(f0=310, length=1.0, grumble=0.0):
    """Rock-pigeon 'coo-OO-oo': a throaty falling hum with vibrato and soft breath."""
    n = int(length * SR); k = np.arange(n) / SR; u = k / length
    f = f0 * (1 + .18 * np.sin(np.pi * np.clip(u * 1.6, 0, 1))) * (1 - .22 * u) * (1 + .02 * np.sin(2 * np.pi * 7 * k))
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) + .45 * np.sin(2 * ph) + .2 * np.sin(3 * ph)
    s *= (1 + grumble * np.sin(2 * np.pi * 31 * k))
    am = np.sin(np.pi * np.clip(u / .35, 0, 1)) * (u < .35) + np.sin(np.pi * np.clip((u - .3) / .7, 0, 1)) * (u >= .35) * 1.15
    s = s * am + .08 * noise(length, 300, 2500) * am
    return s


def flap(length=.45, rate=11):
    n = int(length * SR); k = np.arange(n) / SR
    beats = np.clip(np.sin(2 * np.pi * rate * k), 0, 1) ** 3
    return noise(length, 400, 4500) * beats * np.sin(np.pi * k / length)


def boom(length=2.4, f0=58, crack=.6):
    n = int(length * SR); k = np.arange(n) / SR
    low = np.sin(2 * np.pi * np.cumsum(f0 * np.exp(-k / 1.2) + 22) / SR) * np.exp(-k / .5)
    rumble = noise(length, 25, 400, 1.8) * np.exp(-k / .8)
    hit = noise(length, 600, 6000) * np.exp(-k / .05) * crack
    return low + .8 * rumble + hit


def splash(length=1.6):
    k = np.arange(int(length * SR)) / SR
    return noise(length, 500, 6500) * np.clip(k / .04, 0, 1) * np.exp(-k / .45)


def clank(length=.5, f=(523, 1187, 1730, 2449)):
    k = np.arange(int(length * SR)) / SR
    s = sum(np.sin(2 * np.pi * fi * k) * np.exp(-k / (.12 + .04 * i)) / (1 + i) for i, fi in enumerate(f))
    return s + .7 * noise(length, 200, 3000) * np.exp(-k / .02)


def roar(length, attack=.06, decay=.8, hold=0.0):
    n = int(length * SR)
    s = .7 * noise(length, 40, 1200, 1.2) + .5 * noise(length, 900, 6000) + .3 * noise(length, 30, 200, 2)
    k = np.arange(n) / SR
    s *= 1 + .25 * np.sin(2 * np.pi * 17 * k + rng.random() * 6)
    return s * env(n, attack, decay, hold)


def scrape(length=.6):
    k = np.arange(int(length * SR)) / SR
    tone = np.sin(2 * np.pi * np.cumsum(2400 + 700 * k / length) / SR)
    return (.5 * tone + noise(length, 1500, 5000)) * np.sin(np.pi * k / length) ** .5


def whistle(length, f0=1900, f1=650):
    k = np.arange(int(length * SR)) / SR; u = k / length
    f = f0 + (f1 - f0) * u ** 1.4
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * smoothstep(u / .25) * (0.4 + .6 * u)


def chirp(f=1800, length=.09):
    k = np.arange(int(length * SR)) / SR
    return np.sin(2 * np.pi * f * k) * np.sin(np.pi * k / length) ** 2


def thump(length=.5, f=110):
    k = np.arange(int(length * SR)) / SR
    return np.sin(2 * np.pi * f * k * (1 - .3 * k)) * np.exp(-k / .07) + .9 * noise(length, 400, 5000) * np.exp(-k / .012)


def rattle(length=.5, density=90):
    n = int(length * SR); s = np.zeros(n)
    for _ in range(int(density * length)):
        i = rng.integers(0, n - 600); g = tick(1.4, 2400)[:600]
        s[i:i + 600] += g * rng.uniform(.3, 1)
    return s * np.sin(np.pi * np.arange(n) / n) ** .4


def hiss(length=.3):
    k = np.arange(int(length * SR)) / SR
    return noise(length, 2500, 9000) * np.sin(np.pi * k / length) ** 2


def ding(f=1320, length=.6):
    k = np.arange(int(length * SR)) / SR
    return (np.sin(2 * np.pi * f * k) + .3 * np.sin(2 * np.pi * 2.76 * f * k)) * np.exp(-k / .18)


# ---- placement -----------------------------------------------------------------
fx = np.zeros(N)
events = []


def loud300(x):
    w = int(.3 * SR)
    if len(x) <= w:
        return float(np.sqrt(np.mean(x ** 2)))
    c = np.cumsum(np.concatenate([[0], x ** 2]))
    return float(np.sqrt(((c[w:] - c[:-w]) / w).max()))


def place(sig, at, target_db, kind, log=True):
    g = min(speech_rms * db(target_db) / (loud300(sig) + 1e-12), speech_peak * db(-6) / (np.abs(sig).max() + 1e-12))
    at = U(at)
    i0 = int(round(at * SR)); j0, j1 = max(0, -i0), min(len(sig), N - i0)
    if j1 <= j0:
        return
    fx[i0 + j0:i0 + j1] += g * sig[j0:j1]
    if not log:
        return
    seg = voice[max(0, i0):max(0, i0) + len(sig)]
    vo = loud300(seg) if len(seg) else 0
    lvl = loud300(g * sig)
    events.append(dict(kind=kind, time=round(at, 3), duration=round(len(sig) / SR, 3), targetReSpeechDb=target_db,
                       levelReSpeechDb=round(20 * np.log10(lvl / speech_rms + 1e-12), 1),
                       marginUnderVoiceDb=(round(20 * np.log10(vo / (lvl + 1e-12)), 1) if vo > speech_rms * db(-20) else None)))


def group(times, make, target_db, kind):
    """Many small events (pecks): one manifest entry, each hit levelled the same."""
    for k, at in enumerate(times):
        place(make(k), at, target_db, kind, log=False)
    if times:
        events.append(dict(kind=kind, count=len(times), first=round(U(times[0]), 3), last=round(U(times[-1]), 3), targetReSpeechDb=target_db))


# ---- beds ------------------------------------------------------------------------
beds = []
bed = np.zeros(N)


def add_bed(sig, w, level_db, label, duck_it=True):
    global bed
    bed += sig * w * speech_rms * db(level_db) * (duck_gain if duck_it else 1)
    beds.append(dict(bed=label, levelReSpeechDb=level_db))


H, B, L, M, S, Q, C = cues['hook'], cues['bombers'], cues['lab'], cues['mockup'], cues['demo'], cues['hq'], cues['city']
air = noise(D + 1, 150, 2400, .8)[:N] * (1 + .2 * np.sin(2 * np.pi * .13 * t + 1.1))
room = noise(D + 1, 50, 900, 1.6)[:N]
add_bed(air, window(0, H['launch'] - 0.1, .5), -33, 'airfield wind (flag, ramp, loft)')
flutter = noise(D + 1, 700, 5000)[:N] * (.35 + np.clip(np.sin(2 * np.pi * 6.3 * t) * np.sin(2 * np.pi * 9.1 * t + 1), 0, 1))
add_bed(flutter, window(0, 1.6, .3), -31, 'flag flutter')
# Glide air rush, swelling through each gust the birds correct.
gust = np.zeros(N)
for a, b, lat, vert in H['gusts']:
    u = np.clip((ta - a) / (b - a), 0, 1); gust += (abs(lat) / 22) * np.sin(np.pi * u) ** 2
rush = noise(D + 1, 250, 3200, .6)[:N] * (1 + .6 * gust)
add_bed(rush, window(H['railEnd'], H['impact'], .25) * (1 - .35 * window(9.95, 11.45, .2)), -27, 'glide air rush (swells with each gust)')
# Bomber drone: four radial engines with slow beating.
drone = sum(np.sin(2 * np.pi * f * t + p) * (1 + .3 * np.sin(2 * np.pi * (0.7 + i * .23) * t)) for i, (f, p) in enumerate([(92, 0), (94.2, 1), (185, 2), (188.5, 3), (277, 4)]))
drone = drone / np.sqrt(np.mean(drone ** 2)) + .6 * noise(D + 1, 60, 600, 1.4)[:N]
add_bed(drone, window(B['t0'], B['release'] + B['fall'] + 1.2, .8), -27, 'bomber drone (four radial engines)')
add_bed(air, window(B['release'], 18.3, .5), -35, 'range wind')
add_bed(air, window(18.3, 28.4, .5), -35, 'outdoor air at the lab')
add_bed(room, window(28.4, 46.0, .5), -36, 'lab room tone')
fan = band(np.sin(2 * np.pi * 120 * t) + .4 * np.sin(2 * np.pi * 240 * t) + .8 * noise(D + 1, 200, 1800)[:N], 80, 2500)
add_bed(fan, window(*L['projector'], .4), -35, 'slide projector fan')
add_bed(room, window(46.0, 80.6, .5), -36, 'workshop room tone')
add_bed(air, window(80.6, S['stand'][1], .6), -34, 'air at the viewing stand')
murmur = sum(band(rng.standard_normal(N), 250 + 120 * i, 1400 + 200 * i) * np.clip(np.sin(2 * np.pi * (3.1 + .7 * i) * t + i), 0, 1) for i in range(5))
murmur /= np.sqrt(np.mean(murmur ** 2))
add_bed(murmur, window(81.5, 94.2, .8), -34, 'crowd murmur on the stand')
whirr = band(np.clip(np.sin(2 * np.pi * 24 * t), 0, 1) ** 8 * rng.standard_normal(N), 1500, 6000) + .5 * np.sin(2 * np.pi * 96 * t)
whirr /= np.sqrt(np.mean(whirr ** 2))
add_bed(whirr, window(*S['reels'], .3), -37, 'newsreel camera')
# Convoy: three trucks passing the workshop door (closest ~83.1 s).
truck = band(noise(D + 1, 40, 900, 1.5)[:N] * (1 + .4 * np.sin(2 * np.pi * 26 * t)), 40, 1600)
add_bed(truck, window(*S['convoy'], .8) * np.exp(-((ta - 83.1) / 2.2) ** 2), -27, 'convoy trucks passing')
hum = np.sin(2 * np.pi * 60 * t) + .5 * np.sin(2 * np.pi * 120 * t) + .25 * np.sin(2 * np.pi * 180 * t)
hum = hum / np.sqrt(np.mean(hum ** 2)) + .4 * noise(D + 1, 2000, 8000)[:N]
add_bed(hum, window(*Q['room'], .4), -35, 'HQ electronics hum')
traffic = noise(D + 1, 30, 700, 1.7)[:N] * (1 + .25 * np.sin(2 * np.pi * .09 * t))
add_bed(traffic, window(C['show'], WARP['authoredDuration'], 1.2), -33, 'modern traffic around the parking lot')
bed *= smoothstep(t / .5) * (1 - smoothstep((t - (D - 1.5)) / 1.5))

# ---- events ------------------------------------------------------------------------
place(coo(330, .9), 4.15, -25, 'messenger pigeon coo (refuses the letter)')
place(coo(300, .8, .3), 5.25, -27, 'messenger pigeon huff')
place(flap(.5, 10), 5.65, -30, 'loft wing ruffle')
place(roar(H['jettison'] - H['launch'] + .6, .05, .35, H['jettison'] - H['launch'] - .4), H['launch'], -16, 'booster ignition and burn')
place(scrape(H['railEnd'] - H['launch'] + .1), H['launch'], -25, 'cradle scraping up the launch rail')
place(clank(), H['jettison'], -21, 'booster jettison clank')
for i, ps in enumerate(H['pecks']):
    group(ps, lambda k, i=i: tick(1.2 - .1 * i, 1100 - 80 * i), -24 if i == 0 else -30, f'nose-cone bird {i + 1} pecking its screen')
place(boom(2.6), H['impact'], -12, 'ship impact')
place(splash(), H['impact'] + .06, -20, 'water column splash')
for i, rel in enumerate([0.0, .12, .2]):
    place(whistle(B['fall'] - .1, 1900 - 150 * i, 650 - 40 * i), B['release'] + rel, -28, f'falling bomb whistle {i + 1}')
group(B['impacts'], lambda k: boom(1.6, 50 + 4 * (k % 3), .35), -21, 'bombs missing the bullseye')
for at in L['slides']:
    place(clank(.25, (900, 1900, 3100)), at, -26, 'slide projector clack')
group(L['heroPecks'], lambda k: tick(1.0, 950), -23, 'trainee pecks the ship card')
place(clank(.3, (1400, 2200, 3600)), L['reward'], -25, 'food hopper opens')
place(rattle(.45, 70), L['reward'] + .05, -28, 'grain rattles into the tray')
group(L['rowPecks'], lambda k: tick(.9 + .05 * (k % 4), 850 + 40 * (k % 5)), -31, 'pigeon employees pecking down the row')
group(L['payPecks'], lambda k: tick(1.1, 1000), -26, 'pigeon pecks for its pay')
place(rattle(.6, 50), 44.05, -30, 'seeds poured on the pay plate')
for at in M['seat']:
    place(flap(.4, 12), at, -29, 'pigeon settles into its compartment')
for i, ps in enumerate(M['pecks']):
    group(ps, lambda k, i=i: tick(1.15, 1000 + 60 * i), -27 if i == 0 else -32, f'mock-up bird {i + 1} pecking its screen')
sig_times = [round(a + k * 0.55, 3) for a, b in M['signals'] for k in range(int((b - a) / .55))]
group(sig_times, lambda k: hiss(.22), -33, 'pneumatic signal pulses along the line')
for at in M['servo']:
    place(clank(.2, (2600, 3900)), at, -26, 'tail servo engages')
place(ding(), M['green'], -29, 'combiner lamp turns green')
place(roar(3.2, .05, .9, .9), S['launch'], -19, 'demonstration launch')
place(scrape(S['railEnd'] - S['launch'] + .1), S['launch'], -27, 'demo cradle on the rail')
group(S['pecks'], lambda k: tick(1.1, 1000), -28, 'demo pigeon pecking the simulator screen')
for i, at in enumerate([S['hungry'], S['hungry'] + .75, S['hungry'] + 1.45]):
    place(coo(270 - 15 * i, .75, .5), at, -25, f'hungry pigeon grumble {i + 1}')
place(thump(), Q['stampDown'], -16, 'CANCELLED stamp')
for i, at in enumerate(C['coos']):
    place(coo(320 - 10 * i, .95), at, -24, 'parking-lot pigeon coo')
for at in C['hop']:
    place(flap(.45, 12), at, -27, 'wing flap (hop)')
group(C['payPecks'], lambda k: chirp(1760 if k % 2 else 2093), -27, 'pay-screen chirp under each peck')
place(rattle(.7, 80), C['seeds'] + .55, -27, 'seeds scatter on the kerb')
place(flap(1.2, 14), C['flock'], -27, 'flock flutters in')

bus = bed + fx
mix = voice + bus
peak = np.abs(mix).max()
scale = min(1.0, db(-1) / peak)
mix *= scale; bus *= scale


def write(path, x):
    subprocess.run([FF, '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'flac', '-sample_fmt', 's16', str(path)],
                   input=x.astype(np.float32).tobytes(), check=True)


write(P / 'audio/sfx.flac', bus)
write(P / 'delivery/mix.flac', mix)
ratio = 20 * np.log10(np.sqrt(np.mean(bus[speech] ** 2)) / (np.sqrt(np.mean(voice[speech] ** 2)) * scale))
(P / 'audio/sfx.json').write_text(json.dumps(dict(
    description=__doc__.split('\n\n')[0],
    method='Procedural (numpy, seed 28), picture-locked to tools/sfx-cues.mjs; levels re speech RMS, peak cap -6 dB re speech peak, beds ducked under speech.',
    speechRms=round(speech_rms, 5), mixScale=round(float(scale), 4),
    effectsUnderSpeechDb=round(float(ratio), 1),
    voiceoverSha256=hashlib.sha256(VO.read_bytes()).hexdigest(),
    beds=beds, events=events), indent=1))
print(f'{len(events)} events, {len(beds)} beds, effects {ratio:.1f} dB re speech during speech, mix scale {scale:.3f}')
