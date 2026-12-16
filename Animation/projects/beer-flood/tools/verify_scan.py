#!/usr/bin/env python3
"""PIL verification of beer-flood scan frames."""
import glob, json, os, re, sys
from PIL import Image

SCAN = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'output/scan')
files = sorted(glob.glob(os.path.join(SCAN, '*.png')))
problems = []
stats = []

def t_of(name):
    m = re.search(r't(\d+)_(\d+)\.png', name)
    return int(m.group(1)) + int(m.group(2)) / 100 if m else None

frames = {}
for f in files:
    t = t_of(f)
    if t is None:
        problems.append(f'unparseable name {os.path.basename(f)}')
        continue
    im = Image.open(f).convert('RGB')
    if im.size != (1440, 2560):
        problems.append(f'{t}: size {im.size}')
    px = im.resize((180, 320))
    data = list(px.getdata())
    n = len(data)
    lum = [(0.2126*r + 0.7152*g + 0.0722*b) for r, g, b in data]
    mean = sum(lum) / n
    blown = sum(1 for l in lum if l > 245) / n
    dark = sum(1 for l in lum if l < 12) / n
    if mean < 8:
        problems.append(f't={t}: too dark mean={mean:.1f}')
    if blown > 0.03:
        problems.append(f't={t}: blown {blown:.3f}')
    # gold/cream presence in caption band (y 0.86-0.97) during VO
    band = im.crop((0, int(2560*0.855), 1440, int(2560*0.975))).resize((240, 40))
    goldish = sum(1 for r, g, b in band.getdata() if r > 150 and 90 < g < 230 and b < 130)
    creamish = sum(1 for r, g, b in band.getdata() if r > 210 and g > 200 and b > 150)
    frames[t] = {'mean': round(mean, 1), 'blown': round(blown, 4), 'dark': round(dark, 3),
                 'band_gold': goldish, 'band_cream': creamish, 'im': im}
    stats.append({'t': t, 'mean': round(mean, 1), 'band': goldish + creamish})

# 1) caption band has ink on VO frames (skip wipe moments and end card)
WIPES = [1.7, 3.01, 4.55, 5.88, 7.3, 8.47, 10.6, 12.75, 15.07, 16.76,
         18.85, 21.13, 22.9, 24.48, 26.98, 28.5, 30.2, 31.64, 34.25, 36.05,
         37.7, 39.5, 41.6, 44.3, 47.14, 49.13, 52.0, 54.03, 56.05, 57.87,
         59.62, 61.93, 63.6, 65.37, 67.5, 70.62, 71.9, 74.29, 76.4, 78.14,
         80.3, 82.12, 84.0, 85.4]
VO_FRAMES = [t for t in frames if t < 86.66 and not any(abs(t - w) < 0.3 for w in WIPES)]
missing = [t for t in VO_FRAMES if frames[t]['band_gold'] + frames[t]['band_cream'] < 60]
if missing:
    problems.append(f'caption band empty at {sorted(missing)[:8]}')

# 2) wipe frames: large flat color area (low edge energy) vs its neighbor
for w in [12.75, 31.64, 59.62, 74.29]:
    tw = round(w + 0.18, 2)
    key = min(frames, key=lambda k: abs(k - tw)) if frames else None
    if key is None or abs(key - tw) > 0.35:
        problems.append(f'missing wipe frame near {w}')
        continue
    im = frames[key]['im'].resize((180, 320))
    px = list(im.getdata())
    # flatness: most common quantized color share
    from collections import Counter
    c = Counter((r//24*24, g//24*24, b//24*24) for r, g, b in px)
    top = c.most_common(1)[0][1] / len(px)
    if top < 0.35:
        problems.append(f'wipe t={key}: flat share {top:.2f} < 0.35')

# 3) headline frames: the newspaper (white paper + ink) is in frame
reveal_keys = sorted(t for t in frames if 72.3 <= t < 74.2)
if len(reveal_keys) < 2:
    problems.append('missing headline frames')
for key in reveal_keys:
    mid = frames[key]['im'].crop((200, 500, 1240, 2000)).resize((160, 220))
    paper = sum(1 for r, g, b in mid.getdata() if r > 140 and g > 140 and b > 125)
    if paper < 200:
        problems.append(f'headline t={key}: newspaper weak paper={paper}')

# 4) final-test dimming: frames inside84.5-91 darker than75-82 average
def clean(lo, hi):
    return [frames[t]['mean'] for t in frames
            if lo <= t <= hi and not any(abs(t - w) < 0.3 for w in WIPES)]
darkset = clean(60.5, 66)
liteset = clean(56.5, 59.3)
if darkset and liteset and sum(darkset)/len(darkset) >= sum(liteset)/len(liteset):
    problems.append(f'dark scene not darker: {sum(darkset)/len(darkset):.1f} vs {sum(liteset)/len(liteset):.1f}')

# 5) end card: navy + gold title + logo ring
ec = [t for t in frames if t >= 86.7]
if not ec:
    problems.append('missing end-card frame')
else:
    im = frames[max(ec)]['im']
    title = im.crop((0, int(2560*0.12), 1440, int(2560*0.28))).resize((240, 60))
    gold_title = sum(1 for r, g, b in title.getdata() if r > 190 and 130 < g < 220 and b < 120)
    if gold_title < 200:
        problems.append(f'end card title missing gold={gold_title}')
    logo = im.crop((420, int(2560*0.40), 1020, int(2560*0.64))).resize((120, 80))
    gold_logo = sum(1 for r, g, b in logo.getdata() if r > 170 and 110 < g < 215 and b < 140)
    if gold_logo < 150:
        problems.append(f'end card logo missing gold={gold_logo}')

# 6) boundary change: scene content differs across each wipe/cut boundary
def diff_at(a, b):
    ia = frames[a]['im'].resize((90, 160))
    ib = frames[b]['im'].resize((90, 160))
    pa, pb = list(ia.getdata()), list(ib.getdata())
    return sum(abs(x[0]-y[0]) + abs(x[1]-y[1]) + abs(x[2]-y[2]) for x, y in zip(pa, pb)) / len(pa)

bounds = [12.75, 31.64, 44.3, 59.62, 70.62]
for b in bounds:
    before = min((t for t in frames if t < b - 0.05), key=lambda k: b - k, default=None)
    after = min((t for t in frames if t > b + 0.1), key=lambda k: k - b, default=None)
    if before is None or after is None:
        problems.append(f'boundary {b}: missing frames')
        continue
    d = diff_at(before, after)
    if d < 12:
        problems.append(f'boundary {b}: weak change {d:.1f} ({before}->{after})')

out = {
    'frames': len(frames),
    'problems': problems,
    'ok': len(problems) == 0,
    'means': {str(k): v['mean'] for k, v in sorted(frames.items())},
}
print(json.dumps(out, indent=1))
sys.exit(0 if out['ok'] else 1)
