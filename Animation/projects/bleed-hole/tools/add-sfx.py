"""Procedural sound design under the original narration (bleed-hole, final pass).

The selected voice takes are never touched. The pure voice mix is kept as
assets/narration-vo.flac (created from the current master on the first run).
Every run rebuilds from it, so the script is idempotent. assets/narration-master.flac
becomes the mixed master (VO + sound design), and narration.json records its hash.

SFX03 (R11, user: "use only relevant sfx with required volume"): a sound is kept
only if it belongs to something on screen or something the narration describes.
  * ambience: outside airflow (exterior/sky) and a muffled cabin hum inside; the
    window cutaways sit inside the cabin, so they get the same hum, much lower.
    Crossfaded through each camera flight and ducked under speech;
  * the airline cabin chime as bookends (opening, and on "job");
  * vent airflow on "fresh air", pane clicks on "multiple layers", a pressure
    swell on "huge pressure", the bleed-hole hiss, an engine spool on "climbs
    higher", a release hiss on "equalize", droplets on "moisture", and a thud as
    each red X stamps onto a myth card.
  Removed as decorative or redundant: flight whooshes, reveal chimes, glass taps,
  sparkle, thin whistle, thinning wind, equalizing tones, breath fog, shimmer and
  the abstract studio bed.
Volume: every event is auto-levelled to a target loudness re the measured speech
RMS (loudest 300 ms window), so each effect is audible but sits under the voice.
Everything is synthesized deterministically (seed 11, 48 kHz mono). Levels are
set relative to the measured speech level, the effect bus is scaled so the mix
never clips, and the master is loudness-normalized like the house films
(I=-16, TP=-1.5, LRA=9).
"""
from pathlib import Path
import hashlib, json, subprocess
import numpy as np
import imageio_ffmpeg

P = Path(__file__).resolve().parents[1]
FF = imageio_ffmpeg.get_ffmpeg_exe()
SR = 48000
rng = np.random.default_rng(11)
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

# ---- ambience beds per location ---------------------------------------------
gust = 1 + .18 * np.sin(2 * np.pi * .13 * t + 1.1) + .10 * np.sin(2 * np.pi * .31 * t + .4)
wind = band(shaped_noise(N, .9), 140, 2600) * gust
hum_noise = band(shaped_noise(N, 1.8), 40, 420)
drone = .35 * np.sin(2 * np.pi * 115 * t) + .18 * np.sin(2 * np.pi * 230.6 * t) + .08 * np.sin(2 * np.pi * 347 * t)
cabin = hum_noise + drone * (1 + .1 * np.sin(2 * np.pi * .5 * t))
cabin /= np.sqrt(np.mean(cabin ** 2))
BED = {'exterior': ('wind', -25), 'sky': ('wind', -24), 'cabin': ('cabin', -27), 'closeup': ('cabin', -29),
       'cutaway': ('cabin', -35), 'hole': ('cabin', -35), 'mist': ('cabin', -34), 'myths': ('cabin', -35)}
beds = {'wind': wind, 'cabin': cabin}
weights = {k: np.zeros(N) for k in beds}
flights = cues['flights']
runs = cues['runs']
for i, r in enumerate(runs):
    # each location owns the time from the middle of its arrival flight to the middle of its departure flight
    a = (flights[i - 1]['t0'] + flights[i - 1]['t1']) / 2 if i else -1
    b = (flights[i]['t0'] + flights[i]['t1']) / 2 if i < len(flights) else cues['duration'] + 1
    wa = flights[i - 1]['D'] if i else .1
    wb = flights[i]['D'] if i < len(flights) else .1
    w = smoothstep((t - (a - wa / 2)) / wa) * (1 - smoothstep((t - (b - wb / 2)) / wb))
    kind, level = BED[r['scene']]
    weights[kind] = np.maximum(weights[kind], w * db(level))
bed = sum(beds[k] * weights[k] for k in beds) * speech_rms * duck_gain
fade = smoothstep(t / .6) * (1 - smoothstep((t - (cues['duration'] - 1.6)) / 1.6))
bed *= fade

# ---- one-shot effects -------------------------------------------------------
fx = np.zeros(N)
events = []


def loud300(x):
    w = int(.3 * SR)
    if len(x) <= w:
        return float(np.sqrt(np.mean(x ** 2)))
    c = np.cumsum(np.concatenate([[0], x ** 2]))
    return float(np.sqrt(((c[w:] - c[:-w]) / w).max()))


def place(sig, at, target_db, kind):
    """Level `sig` so its loudest 300 ms sits `target_db` re speech RMS (peak-capped at -6 dB re speech peak)."""
    gain = min(speech_rms * db(target_db) / (loud300(sig) + 1e-12), speech_peak * db(-6) / (np.abs(sig).max() + 1e-12))
    i0 = int(round(at * SR))
    j0, j1 = max(0, -i0), min(len(sig), N - i0)
    if j1 <= j0:
        return
    fx[i0 + j0:i0 + j1] += gain * sig[j0:j1]
    seg = voice[max(0, i0):max(0, i0) + len(sig)]
    vo = loud300(seg) if len(seg) else 0
    events.append(dict(kind=kind, time=round(at, 3), duration=round(len(sig) / SR, 3), targetReSpeechDb=target_db,
                       levelReSpeechDb=round(20 * np.log10(loud300(gain * sig) / speech_rms + 1e-12), 1),
                       marginUnderVoiceDb=(round(20 * np.log10(vo / (loud300(gain * sig) + 1e-12)), 1) if vo > speech_rms * db(-20) else None),
                       peakDbFS=round(20 * np.log10(np.abs(gain * sig).max() + 1e-12), 2)))


# SFX03: no flight whooshes (camera moves are not sound sources; the beds crossfade through each flight)

for at in cues['stamps']:
    c = int(.45 * SR)
    k = np.arange(c) / SR
    phase = 2 * np.pi * np.cumsum(72 - 24 * np.minimum(k / .25, 1)) / SR
    body = np.sin(phase) * np.exp(-k / .11)
    click = onepole(rng.standard_normal(c), .25) * np.exp(-k / .012)
    sig = body + .35 * click / (np.abs(click).max() + 1e-12)
    sig *= smoothstep(k / .003)
    sig /= np.abs(sig).max()
    place(sig, at - .005, -10, 'stamp: red X on a myth card')

# SFX03: no reveal chimes (decorative; the closing cabin chime already marks the end)

# ---- narration-matched cues (SFX02: effects that illustrate the spoken words) ----
import re
def word(phrase, text, nth=0):
    """Start time of a spoken word (phrase index + word text), straight from the alignment."""
    hits = [w['start'] for w in n['words'] if w.get('phrase') == phrase and re.sub(r"[^a-z]", '', w['text'].lower()) == text]
    if not hits:
        hits = [w['start'] for w in n['words'] if n['phrases'][phrase]['start'] - .01 <= w['start'] < n['phrases'][phrase]['end'] and re.sub(r"[^a-z]", '', w['text'].lower()) == text]
    return hits[nth]


def tone(f0, dur, decay, partials=((1, 1), (2, .2), (3, .06)), attack=.005, f1=None):
    c = int(dur * SR); k = np.arange(c) / SR
    f = f0 if f1 is None else f0 + (f1 - f0) * k / dur
    ph = 2 * np.pi * np.cumsum(np.broadcast_to(f, k.shape)) / SR
    x = sum(a * np.sin(m * ph) for m, a in partials) * np.exp(-k / decay) * smoothstep(k / attack)
    return x / (np.abs(x).max() + 1e-12)


def hissy(dur, lo, hi, a=.08, r=.3, flutter=0.0):
    c = int(dur * SR); k = np.arange(c) / SR
    x = band(rng.standard_normal(c), lo, hi) * smoothstep(k / a) * smoothstep((dur - k) / r)
    if flutter: x *= 1 + flutter * np.sin(2 * np.pi * 17 * k)
    return x / (np.abs(x).max() + 1e-12)


def seq(parts):
    """[(offset, signal, gain)] -> one signal."""
    end = max(int(o * SR) + len(x) for o, x, g in parts); out = np.zeros(end)
    for o, x, g in parts: i = int(o * SR); out[i:i + len(x)] += g * x
    return out / (np.abs(out).max() + 1e-12)


def ding():    # airline cabin chime (bing-bong)
    return seq([(0, tone(659.3, 1.6, .55, ((1, 1), (2, .12), (4, .03)), .004), 1), (.42, tone(523.3, 1.9, .65, ((1, 1), (2, .12), (4, .03)), .004), .95)])




def vent_puff():   # a vent opens, then is cut off ("it's not there to let fresh air inside")
    x = hissy(.85, 500, 5000, .05, .12)
    return x * (1 - smoothstep((np.arange(len(x)) / SR - .55) / .08) * .9)


def layer_clicks():
    click = lambda f: tone(f, .12, .018, ((1, 1), (1.9, .4)), .0008)
    return seq([(0, click(820), 1), (.2, click(760), .9), (.4, click(700), .85)])


def pressure_swell():
    c = int(1.6 * SR); k = np.arange(c) / SR
    body = np.sin(2 * np.pi * np.cumsum(38 + 14 * k / 1.6) / SR) + .5 * band(shaped_noise(c, 1.6), 30, 260)
    x = body * smoothstep(k / .5) * smoothstep((1.6 - k) / .6)
    return x / np.abs(x).max()



def bleed_hiss():
    return hissy(1.25, 3500, 9000, .06, .5, flutter=.25)


def spool_up():
    c = int(2.6 * SR); k = np.arange(c) / SR
    f = 70 + 110 * smoothstep(k / 2.2)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + .4 * np.sin(2 * np.pi * np.cumsum(f * 2.01) / SR) + .6 * band(shaped_noise(c, 1.4), 60, 900)
    x *= smoothstep(k / .6) * smoothstep((2.6 - k) / .7)
    return x / np.abs(x).max()



def equalize():   # a soft release hiss as pressure equalizes through the bleed hole
    return hissy(1.1, 1500, 6000, .03, .7)


def drips():
    drip = lambda f: tone(f, .3, .06, ((1, 1),), .001, f1=f * 1.5)
    return seq([(0, drip(1200), 1), (.28, drip(1500), .8), (.5, drip(1050), .9)])



CUES = [  # (time, builder, target level re speech RMS dB, label) - only on-screen / narrated sources
    (.05, ding, -11, 'cabin chime (opening)'),
    (word(3, 'fresh'), vent_puff, -20, 'vent airflow, cut off: "fresh air"'),
    (word(6, 'multiple'), layer_clicks, -15, 'pane clicks: "multiple layers"'),
    (word(7, 'pressure') - .2, pressure_swell, -12, 'pressure swell: "huge pressure"'),
    (word(9, 'bleed'), bleed_hiss, -18, 'bleed-hole hiss: "bleed hole"'),
    (word(10, 'climbs') - .3, spool_up, -13, 'engine spool: "climbs higher"'),
    (word(12, 'equalize'), equalize, -20, 'release hiss: "equalize"'),
    (word(15, 'moisture'), drips, -15, 'droplets: "moisture"'),
    (word(19, 'job') - .05, ding, -13, 'cabin chime (closing, on "job")'),  # decays into the final fade
]
for at, build, level, label in CUES:
    place(build(), at, level, label)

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
               eventCount=len(events), events=events,
               limits='Synthesized illustrative sound design (filtered noise, sines), not recordings of a real aircraft. Levels measured; not a substitute for a human mixing review.')
(P / 'SFX03.json').write_text(json.dumps(summary, indent=2) + '\n')
n['voMix'] = 'assets/narration-vo.flac'
n['losslessMasterSha256'] = sha
n['sfx'] = dict(method='Procedural sound design (tools/add-sfx.py, seed 11, 48 kHz mono): only on-screen/narrated sources (SFX03): ducked wind/cabin ambience, cabin chime bookends, myth stamps and 8 narration-matched effects, each auto-levelled re speech RMS; bus auto-scaled, master loudnorm I=-16 TP=-1.5. Voice takes byte-unchanged.', summary='SFX03.json')
(P / 'narration.json').write_text(json.dumps(n, indent=2) + '\n')
print(json.dumps(dict(events=len(events), bedUnderSpeechDb=summary['bedUnderSpeechDb'], busScale=summary['busScale'], sha=sha[:16])))
