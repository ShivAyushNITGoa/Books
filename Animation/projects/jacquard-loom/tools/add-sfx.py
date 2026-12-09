"""Procedural sound design under the original narration (jacquard-loom, SFX01).

The selected voice takes are never touched. The pure voice mix is kept as
assets/narration-vo.flac (created from the current master on the first run).
Every run rebuilds from it, so the script is idempotent. assets/narration-master.flac
becomes the mixed master (VO + sound design), and narration.json records its hash.

House rule SFX03 (user: "use sfx when required with required volume"): a sound is
kept only if it belongs to something on screen or something the narration
describes. Every mechanical event is timed from the same clocks the picture uses
(tools/sfx-cues.mjs -> sfx-cues.json), so each sound lands on its frame.
  * ambience: workshop room tone in Lyon, outdoor air at the street cutaway,
    sky wind + card flutter for the flock of cards, study room tone in London,
    an electronic hum in the digital finale. Crossfaded through each camera
    flight and ducked under speech;
  * the loom itself, only while it is on screen: beater knock and shuttle swish
    every pick, pin ticks and card-chain steps (louder in the close-ups of the
    head and the cards); it speeds up with the picture during the card swap;
  * a card punch on "Punch cards!", a card riffle on "a different set of cards",
    the reader cutaway's pin contact and thread lift, the Analytical Engine's
    gear ratchet each time its card chain steps, the cards landing as code, the
    chip power-up, and a soft tick as the follow badge appears.
  Nothing decorative: no flight whooshes, title stingers or music.
Volume: every event is levelled to a target re the measured speech RMS (loudest
300 ms window) and peak-capped at -6 dB re the speech peak, so each effect is
audible but sits under the voice. Synthesized deterministically (seed 17, 48 kHz
mono); the effect bus is scaled so the mix never clips, and the master is
loudness-normalized like the house films (I=-16, TP=-1.5, LRA=9).
"""
from pathlib import Path
import hashlib, json, subprocess
import numpy as np
import imageio_ffmpeg

P = Path(__file__).resolve().parents[1]
FF = imageio_ffmpeg.get_ffmpeg_exe()
SR = 48000
rng = np.random.default_rng(17)
n = json.loads((P / 'narration.json').read_text())
cues = json.loads((P / 'sfx-cues.json').read_text())

vo_path = P / 'assets/narration-vo.flac'
if not vo_path.exists():
    vo_path.write_bytes((P / 'assets/narration-master.flac').read_bytes())
raw = subprocess.check_output([FF, '-v', 'error', '-i', str(vo_path), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'])
voice = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
N = len(voice)
t = np.arange(N) / SR


def db(x):
    return 10 ** (x / 20)


def onepole(x, alpha):
    """One-pole low-pass. alpha may be a scalar or a per-sample array."""
    out = np.empty_like(x)
    a = np.broadcast_to(alpha, x.shape)
    last = 0.0
    for i in range(len(x)):
        last += a[i] * (x[i] - last)
        out[i] = last
    return out


def shaped_noise(count, slope):
    """Noise with a 1/f^slope spectrum (0 white, 1 pink, 2 brown), unit RMS."""
    spec = np.fft.rfft(rng.standard_normal(count))
    f = np.fft.rfftfreq(count, 1 / SR)
    f[0] = f[1]
    spec /= f ** (slope / 2)
    x = np.fft.irfft(spec, count)
    return x / (np.sqrt(np.mean(x ** 2)) + 1e-12)


def band(x, lo, hi):
    spec = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    w = 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4)
    y = np.fft.irfft(spec * w, len(x))
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-12)


def smoothstep(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)



# ---- speech level and ducking envelope --------------------------------------
a_env = np.abs(voice)
win = int(.03 * SR)
rms_env = np.sqrt(np.convolve(a_env ** 2, np.ones(win) / win, mode='same'))
speech = rms_env > db(-40) * rms_env.max()
speech_rms = float(np.sqrt(np.mean(voice[speech] ** 2)))
speech_peak = float(np.abs(voice).max())
duck_src = np.clip(rms_env / (speech_rms + 1e-9), 0, 1)
duck = onepole(onepole(duck_src, 1 / (.02 * SR)), 1 / (.30 * SR))  # fast attack, slow release
duck_gain = 1 - .45 * np.clip(duck, 0, 1)                             # up to about -5 dB under speech
D = cues['duration']
fade = smoothstep(t / .6) * (1 - smoothstep((t - (D - 1.6)) / 1.6))

# ---- location weights (each run owns the time between the middles of its flights) ----
flights, runs = cues['flights'], cues['runs']


def run_weight(i):
    a = (flights[i - 1]['t0'] + flights[i - 1]['t1']) / 2 if i else -1
    b = (flights[i]['t0'] + flights[i]['t1']) / 2 if i < len(flights) else D + 1
    wa = flights[i - 1]['D'] if i else .1
    wb = flights[i]['D'] if i < len(flights) else .1
    return smoothstep((t - (a - wa / 2)) / wa) * (1 - smoothstep((t - (b - wb / 2)) / wb))


RW = [run_weight(i) for i in range(len(runs))]


def scene_weight(table):
    """Per-sample weight from {scene: gain}, crossfaded through the flights."""
    w = np.zeros(N)
    for i, r in enumerate(runs):
        if r['scene'] in table:
            w = np.maximum(w, RW[i] * table[r['scene']])
    return w


def at_weight(w, at):
    return float(w[min(N - 1, max(0, int(at * SR)))])


# ---- ambience beds ----------------------------------------------------------
room = band(shaped_noise(N, 1.7), 50, 900)                                        # a quiet stone workshop
air = band(shaped_noise(N, .9), 150, 2600) * (1 + .15 * np.sin(2 * np.pi * .17 * t + .7))
study = band(shaped_noise(N, 1.9), 40, 600)                                       # a carpeted London study
hum = .5 * np.sin(2 * np.pi * 100 * t) + .25 * np.sin(2 * np.pi * 200.3 * t) + .12 * np.sin(2 * np.pi * 300.7 * t)
hum = hum / np.sqrt(np.mean(hum ** 2)) * .6 + .5 * band(shaped_noise(N, .4), 2000, 9000)
hum /= np.sqrt(np.mean(hum ** 2))
flap = band(rng.standard_normal(N), 900, 6500)                                     # many paper cards in the wind
flap_env = np.clip(sum(np.sin(2 * np.pi * f * t + p) for f, p in ((7.3, .2), (11.1, 1.9), (17.9, 3.1), (5.2, 4.4))) / 2.2, 0, 1) ** 2
flutter = flap * (.25 + flap_env)
flutter /= np.sqrt(np.mean(flutter ** 2))
LYON = ('fabric', 'loom', 'inventor', 'head', 'threads', 'cards', 'weave')
LONDON = ('babbage', 'engine', 'ada', 'notes', 'portrait')
chip_up = smoothstep((t - cues['digital']['chip']) / 1.4)
BEDS = [  # (signal, {scene: level dB re speech RMS}, label)
    (room, {s: -32 for s in LYON}, 'workshop room tone'),
    (air, {'reader': -33, 'journey': -28}, 'outdoor air (street cutaway, sky over Lyon)'),
    (flutter, {'journey': -27}, 'flutter of the flying cards'),
    (study, {s: -33 for s in LONDON}, 'study room tone'),
]
bed = np.zeros(N)
bed_report = []
for sig, table, label in BEDS:
    w = scene_weight({k: db(v) for k, v in table.items()})
    bed += sig * w
    bed_report.append(dict(bed=label, levels=table))
digital_w = scene_weight({'digital': 1})
bed += hum * digital_w * db(-34 + 6 * chip_up)                                    # the hum rises as the chip powers up
bed_report.append(dict(bed='electronic hum (rises -34 -> -28 dB with the chip)', levels={'digital': -34}))
bed *= speech_rms * duck_gain * fade

# ---- one-shot effects -------------------------------------------------------
fx = np.zeros(N)
events = []


def loud300(x):
    w = int(.3 * SR)
    if len(x) <= w:
        return float(np.sqrt(np.mean(x ** 2)))
    c = np.cumsum(np.concatenate([[0], x ** 2]))
    return float(np.sqrt(((c[w:] - c[:-w]) / w).max()))


def gain_for(sig, target_db):
    return min(speech_rms * db(target_db) / (loud300(sig) + 1e-12), speech_peak * db(-6) / (np.abs(sig).max() + 1e-12))


def add(sig, at, g):
    i0 = int(round(at * SR))
    j0, j1 = max(0, -i0), min(len(sig), N - i0)
    if j1 > j0:
        fx[i0 + j0:i0 + j1] += g * sig[j0:j1]


def place(sig, at, target_db, kind, log=True):
    """Level `sig` so its loudest 300 ms sits `target_db` re speech RMS (peak-capped at -6 dB re speech peak)."""
    g = gain_for(sig, target_db)
    add(sig, at, g)
    if not log:
        return
    i0 = max(0, int(round(at * SR)))
    seg = voice[i0:i0 + len(sig)]
    vo = loud300(seg) if len(seg) else 0
    events.append(dict(kind=kind, time=round(at, 3), duration=round(len(sig) / SR, 3), targetReSpeechDb=target_db,
                       levelReSpeechDb=round(20 * np.log10(loud300(g * sig) / speech_rms + 1e-12), 1),
                       marginUnderVoiceDb=(round(20 * np.log10(vo / (loud300(g * sig) + 1e-12)), 1) if vo > speech_rms * db(-20) else None),
                       peakDbFS=round(20 * np.log10(np.abs(g * sig).max() + 1e-12), 2)))


import re


def word(phrase, text, nth=0):
    """Start time of a spoken word (phrase index + word text), straight from the alignment."""
    hits = [w['start'] for w in n['words'] if w.get('phrase') == phrase and re.sub(r"[^a-z]", '', w['text'].lower()) == text]
    return hits[nth]


def tone(f0, dur, decay, partials=((1, 1), (2, .2), (3, .06)), attack=.005, f1=None):
    c = int(dur * SR); k = np.arange(c) / SR
    f = f0 if f1 is None else f0 + (f1 - f0) * k / dur
    ph = 2 * np.pi * np.cumsum(np.broadcast_to(f, k.shape)) / SR
    x = sum(a * np.sin(m * ph) for m, a in partials) * np.exp(-k / decay) * smoothstep(k / attack)
    return x / (np.abs(x).max() + 1e-12)


def burst(dur, lo, hi, decay, attack=.0015):
    c = int(dur * SR); k = np.arange(c) / SR
    x = band(rng.standard_normal(c), lo, hi) * np.exp(-k / decay) * smoothstep(k / attack)
    return x / (np.abs(x).max() + 1e-12)


def hissy(dur, lo, hi, a=.08, r=.3):
    c = int(dur * SR); k = np.arange(c) / SR
    x = band(rng.standard_normal(c), lo, hi) * smoothstep(k / a) * smoothstep((dur - k) / r)
    return x / (np.abs(x).max() + 1e-12)


def seq(parts):
    """[(offset, signal, gain)] -> one signal."""
    end = max(int(o * SR) + len(x) for o, x, g in parts); out = np.zeros(end)
    for o, x, g in parts: i = int(o * SR); out[i:i + len(x)] += g * x
    return out / (np.abs(out).max() + 1e-12)


# ---- the loom, only while it is on screen ------------------------------------
def knock():      # the beater (batten) hitting the cloth: hollow wooden knock
    return seq([(0, tone(118, .28, .07, ((1, 1), (2.7, .35)), .002), 1), (0, burst(.12, 300, 2600, .022), .8)])


def swish():      # the shuttle flying through the shed
    x = hissy(.30, 1400, 6000, .1, .16)
    return x * (1 + .3 * np.sin(np.linspace(0, np.pi, len(x))))


def pin_ticks():  # a row of needles touching the card: a tight cluster of metal ticks
    c = lambda f: tone(f, .05, .008, ((1, 1), (2.4, .5)), .0005)
    return seq([(o, c(f), g) for o, f, g in ((0, 3100, 1), (.009, 2700, .8), (.017, 3400, .7), (.028, 2900, .6), (.04, 3600, .5))])


def card_step():  # the card chain turns to the next card: papery flap + wooden click
    return seq([(0, burst(.09, 800, 5000, .03, .004), .8), (.05, tone(640, .09, .015, ((1, 1), (2.2, .4)), .001), 1)])


LOOM_W = scene_weight({'fabric': db(-8), 'loom': 1, 'inventor': db(-2), 'head': 1, 'threads': 1, 'cards': 1, 'weave': db(-4)})  # weave: 5 picks/s during the swap, so each strike is softer
PINS_W = scene_weight({'loom': db(-6), 'inventor': db(-8), 'head': 1, 'threads': db(-8), 'cards': 1, 'weave': db(-10)})
STEP_W = scene_weight({'loom': db(-4), 'inventor': db(-6), 'head': db(-2), 'threads': db(-8), 'cards': 1, 'weave': db(-7)})
SHUT_W = scene_weight({'fabric': db(-6), 'loom': 1, 'inventor': db(-3), 'head': db(-6), 'threads': 1, 'cards': db(-10), 'weave': db(-4)})
loom_layers = [('beat', knock, LOOM_W, -23, 'beater knock'), ('shuttle', swish, SHUT_W, -29, 'shuttle swish'),
               ('pins', pin_ticks, PINS_W, -25, 'pin ticks'), ('step', card_step, STEP_W, -27, 'card-chain step')]
loom_report = []
for key, build, w, level, label in loom_layers:
    proto = build()
    g = gain_for(proto, level)
    count = 0
    for i, at in enumerate(cues['loom'][key]):
        ww = at_weight(w, at)
        if ww < .02:
            continue
        sig = build() if i % 3 == 0 else proto          # a little variation between strikes
        add(sig * (1 + .08 * rng.standard_normal()), at, g * ww)
        count += 1
    loom_report.append(dict(layer=label, strikes=count, levelReSpeechDb=level, gatedBy='runs where the loom is on screen'))

# ---- narrated and on-screen moments ------------------------------------------
def punch():      # a hand punch: press, then the chad snapping out
    return seq([(0, tone(95, .25, .06, ((1, 1), (2, .3)), .003), .8), (.06, burst(.07, 1500, 7000, .012), 1), (.065, tone(1900, .06, .01), .4)])


def riffle():     # a stack of cards being swapped: a quick riffle of paper flaps
    parts = [(i * .028 + .004 * rng.standard_normal(), burst(.05, 1200, 6500, .012, .002), .6 + .4 * np.sin(np.pi * i / 22)) for i in range(22)]
    return seq([(max(0, o), x, g) for o, x, g in parts])


def pin_contact():  # left pin slides through the hole (soft), right pin stops on the card (tick)
    return seq([(0, hissy(.12, 2000, 7000, .02, .08), .35), (.0, tone(2300, .07, .012, ((1, 1), (2.6, .4)), .0006), 1)])


def thread_lift():  # the hook rises and pulls the warp thread up: a rising wooden creak + soft string
    c = int(.7 * SR); k = np.arange(c) / SR
    creak = band(rng.standard_normal(c), 500, 1800) * (.5 + .5 * np.sin(2 * np.pi * np.cumsum(28 + 30 * k) / SR) ** 8)
    creak *= smoothstep(k / .08) * smoothstep((.7 - k) / .2)
    creak /= np.abs(creak).max()
    return seq([(0, creak, .7), (.05, tone(196, .7, .3, ((1, 1), (2, .5), (3, .25)), .01, f1=233), .5)])


def ratchet():    # the engine's card chain steps: brass pawl clicks + a gear thunk
    c = lambda f: tone(f, .06, .01, ((1, 1), (2.3, .45)), .0005)
    return seq([(0, tone(150, .18, .05, ((1, 1), (2.1, .3)), .002), .7), (0, c(1700), 1), (.05, c(1550), .8), (.1, c(1650), .7)])


def blip(f):      # a card turning into code
    return tone(f, .16, .05, ((1, 1), (2, .12)), .003, f1=f * 1.25)


def power_up():   # the chip powers up: a rising electrical swell that settles into the hum
    c = int(1.6 * SR); k = np.arange(c) / SR
    f = 100 + 140 * smoothstep(k / 1.2)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + .4 * np.sin(2 * np.pi * np.cumsum(2 * f) / SR) + .3 * band(rng.standard_normal(c), 2000, 8000)
    x *= smoothstep(k / .9) * smoothstep((1.6 - k) / .5)
    return x / np.abs(x).max()


def badge():      # the follow badge appears: soft, short tick
    return seq([(0, tone(1320, .18, .05, ((1, 1),), .002), 1), (.06, tone(1760, .2, .06, ((1, 1),), .002), .8)])


place(punch(), word(8, 'punch') - .02, -14, 'card punch: "Punch cards!"')
place(riffle(), word(15, 'different'), -18, 'card riffle: "a different set of cards"')
for c in cues['reader']:
    place(pin_contact(), c['contact'], -20, 'reader cutaway: pins meet the card')
    place(thread_lift(), c['lift'], -21, 'reader cutaway: the hooked thread lifts')
ENG_W = scene_weight({'babbage': db(-5), 'engine': 1})
eng_n = 0
for i, at in enumerate(cues['engine']):
    ww = at_weight(ENG_W, at)
    if ww < .05:
        continue
    place(ratchet() * ww, at, -24, 'engine card chain + gears', log=False)
    eng_n += 1
dg = cues['digital']
for i, at in enumerate(dg['cards']):
    place(blip(660 * 2 ** (i % 5 / 12 * 2)), at, -27, 'card lands as code', log=(i == 0))
place(power_up(), dg['chip'], -17, 'chip power-up ("modern computing" chip glows)')
place(badge(), dg['follow'], -22, 'follow badge appears')

# ---- mix, scale, normalize --------------------------------------------------
fx *= 1 - smoothstep((t - (cues['duration'] - .45)) / .45)  # nothing is cut off by the film's last frame
bus = bed + fx
k = 1.0
lo, hi = 0.0, 1.0
for _ in range(40):
    m = (lo + hi) / 2
    if np.abs(voice + bus * m).max() > .95:
        hi = m
    else:
        lo = m
k = lo if np.abs(voice + bus).max() > .95 else 1.0
mix = voice + bus * k
pcm = (np.clip(mix, -.99, .99) * 32767).round().astype('<i2')
tmp = P / 'assets/mix.pcm'
tmp.write_bytes(pcm.tobytes())
subprocess.run([FF, '-y', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', str(tmp),
                '-af', 'loudnorm=I=-16:TP=-1.5:LRA=9', '-ar', '48000', '-c:a', 'flac', str(P / 'assets/narration-master.flac')], check=True)
tmp.unlink()
subprocess.run([FF, '-y', '-v', 'error', '-i', str(P / 'assets/narration-master.flac'), '-c:a', 'libmp3lame', '-b:a', '160k', str(P / 'assets/narration.mp3')], check=True)
sha = hashlib.sha256((P / 'assets/narration-master.flac').read_bytes()).hexdigest()
bed_rel = 20 * np.log10(np.sqrt(np.mean(bed[speech] ** 2)) / speech_rms + 1e-12)
summary = dict(voiceMix='assets/narration-vo.flac', master='assets/narration-master.flac', masterSha256=sha,
               cueSheet='sfx-cues.json', speechRmsDbFS=round(20 * np.log10(speech_rms), 2),
               bedUnderSpeechDb=round(float(bed_rel), 1), busScale=round(k, 4), loudnorm='I=-16:TP=-1.5:LRA=9',
               beds=bed_report, loom=loom_report, engineSteps=eng_n, eventCount=len(events), events=events,
               limits='Synthesized illustrative sound design (filtered noise, sines), not recordings of a real loom or engine. Levels measured; not a substitute for a human mixing review.')
(P / 'SFX01.json').write_text(json.dumps(summary, indent=2) + '\n')
n['voMix'] = 'assets/narration-vo.flac'
n['losslessMasterSha256'] = sha
n['sfx'] = dict(method='Procedural sound design (tools/add-sfx.py, seed 17, 48 kHz mono): only on-screen/narrated sources (house rule SFX03): ducked location ambience, the loom (knock, shuttle, pins, card chain) only while on screen, card punch, card riffle, reader pin contact and thread lift, engine ratchet, code blips, chip power-up, follow tick; each auto-levelled re speech RMS; bus auto-scaled, master loudnorm I=-16 TP=-1.5.', report='SFX01.json')
(P / 'narration.json').write_text(json.dumps(n, indent=2) + '\n')
print(json.dumps(dict(events=len(events), engineSteps=eng_n, bedUnderSpeechDb=summary['bedUnderSpeechDb'], busScale=summary['busScale'], sha=sha[:16])))
