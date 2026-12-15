#!/usr/bin/env python3
"""PIL verification of robot-arm scan frames."""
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
VO_FRAMES = [t for t in frames if t < 110.9 and not any(abs(t - w) < 0.3 for w in [31.78, 37.6, 50.05, 104.13, 110.96])]
missing = [t for t in VO_FRAMES if frames[t]['band_gold'] + frames[t]['band_cream'] < 60]
if missing:
    problems.append(f'caption band empty at {sorted(missing)[:8]}')

# 2) wipe frames: large flat color area (low edge energy) vs its neighbor
for w in [31.78, 37.6, 50.05, 104.13]:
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

# 3) reveal frames contain arm colors (steel/gold) in the mid field
reveal_keys = sorted(t for t in frames if 96.45 <= t < 104.1)
if len(reveal_keys) < 2:
    problems.append('missing reveal frames')
for key in reveal_keys + [min(frames, key=lambda k: abs(k - 104.5))]:
    if abs(key - 104.5) <= 0.6 and key not in reveal_keys:
        reveal_keys.append(key)
    mid = frames[key]['im'].crop((200, 600, 1240, 1900)).resize((160, 200))
    steel = sum(1 for r, g, b in mid.getdata() if 90 < r < 210 and 100 < g < 220 and b > r and b > 120)
    gold = sum(1 for r, g, b in mid.getdata() if r > 170 and 110 < g < 210 and b < 130)
    # cameras are wide by design (no-crop rule) -> arm is smaller in frame
    if steel + gold < 250:
        problems.append(f'reveal t={key}: arm colors weak steel+gold={steel+gold}')

# 4) final-test dimming: frames inside84.5-91 darker than75-82 average
darkset = [frames[t]['mean'] for t in frames if 84.5 <= t <= 91]
liteset = [frames[t]['mean'] for t in frames if 74 <= t <= 82]
if darkset and liteset and sum(darkset)/len(darkset) >= sum(liteset)/len(liteset):
    problems.append(f'dark scene not darker: {sum(darkset)/len(darkset):.1f} vs {sum(liteset)/len(liteset):.1f}')

# 5) end card: navy + gold title + logo ring
ec = [t for t in frames if t >= 111.4]
if not ec:
    problems.append('missing end-card frame')
else:
    im = frames[min(ec)]['im']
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

bounds = [3.08, 9.24, 19.69, 47.02, 61.05, 79.64, 94.86, 109.7]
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
