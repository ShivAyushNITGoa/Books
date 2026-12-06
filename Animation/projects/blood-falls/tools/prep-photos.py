"""Process the pulled MCM_2018BloodFallsEvent visuals into film-ready assets.

Source: github.com/hdugan/MCM_2018BloodFallsEvent (Doran, Siegfried, Dugan,
Hubbard & Lawrence; CC BY-NC 4.0). 61 daily field-camera stills (2018-09-01..
2018-10-31, Campbell Scientific CC5MPX, 12:01 PM daily) + paper figures.
Stills are resized to 720px wide (progressive JPEG, q82). Figures are kept
full-resolution PNG; Figure2 is split into its three panels (a elevation/
velocity, b zoom, c thermistor depths) and Figure3 into its four dated cells.
"""
from pathlib import Path
import json, re, shutil
from PIL import Image

P = Path(__file__).resolve().parents[1]
RAW = Path('/tmp/bfraw')
STILLS = P / 'assets/photos/stills'
FIGS = P / 'assets/photos/figures'
for d in (STILLS, FIGS): d.mkdir(parents=True, exist_ok=True)
for d in (P / 'assets/photos/stills_old',):
    if d.exists(): shutil.rmtree(d)

# --- 61 field stills -------------------------------------------------------
stills = []
for src in sorted(RAW.glob('Still1_*.jpg')):
    m = re.match(r'Still1_(\d{4})_(\d{2})_(\d{2})_', src.name)
    date = f"{m.group(1)}-{m.group(2)}-{m.group(3)}"
    im = Image.open(src).convert('RGB')
    w, h = im.size
    nw = 720; nh = round(h * nw / w)
    im = im.resize((nw, nh), Image.LANCZOS)
    out = STILLS / f"{date}.jpg"
    im.save(out, quality=82, optimize=True, progressive=True)
    stills.append(dict(file=f"assets/photos/stills/{out.name}", date=date, w=nw, h=nh))

# --- figures ---------------------------------------------------------------
def save_png(im, name):
    out = FIGS / name
    im.save(out, optimize=True)
    return dict(file=f"assets/photos/figures/{name}", w=im.width, h=im.height)

figs = {}
f1 = Image.open(RAW / 'Figure1_map.png').convert('RGB')
figs['map'] = save_png(f1, 'map.jpg')  # photographic satellite basemap -> jpeg
FIGS.joinpath('map.jpg')
(FIGS / 'map.png').unlink(missing_ok=True)

f2 = Image.open(RAW / 'Figure2.png').convert('RGB')
W, H = f2.size
figs['sensor'] = save_png(f2, 'sensor.jpg')
bands = dict(sensorA=(0.015, 0.285), sensorB=(0.295, 0.655), sensorC=(0.665, 0.995))
for key, (y0, y1) in bands.items():
    figs[key] = save_png(f2.crop((0, int(H*y0), W, int(H*y1))), key + '.jpg')

f3 = Image.open(RAW / 'Figure3.png').convert('RGB')
W3, H3 = f3.size
figs['event'] = save_png(f3, 'event.jpg')
cells = dict(eventA=(0.01, 0.485, 0.01, 0.485), eventB=(0.515, 0.99, 0.01, 0.485),
             eventC=(0.01, 0.485, 0.515, 0.99), eventD=(0.515, 0.99, 0.515, 0.99))
for key, (x0, x1, y0, y1) in cells.items():
    figs[key] = save_png(f3.crop((int(W3*x0), int(H3*y0), int(W3*x1), int(H3*y1))), key + '.jpg')

manifest = dict(
    source='github.com/hdugan/MCM_2018BloodFallsEvent',
    sourceUrl='https://github.com/hdugan/MCM_2018BloodFallsEvent',
    credit='Field photographs and figures: Doran, Siegfried, Dugan, Hubbard & Lawrence (2018), "Glacial Drop Triggers Blood Falls Event in the McMurdo Dry Valleys", CC BY-NC 4.0.',
    license='CC BY-NC 4.0',
    camera='Campbell Scientific CC5MPX on tripod, daily 12:01 PM (+13 UTC), Taylor Glacier terminus at Lake Bonney (77.72 S, 162.27 E)',
    stills=stills, figures=figs)
(P / 'photos.json').write_text(json.dumps(manifest, indent=2) + '\n')

total = sum(f.stat().st_size for f in list(STILLS.iterdir()) + list(FIGS.iterdir()))
print(json.dumps(dict(stills=len(stills), figures=len(figs),
                      stillSize=round(sum(f.stat().st_size for f in STILLS.iterdir())/1e6, 1),
                      figSize=round(sum(f.stat().st_size for f in FIGS.iterdir())/1e6, 1),
                      first=stills[0], last=stills[-1])))
