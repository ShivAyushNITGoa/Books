#!/usr/bin/env python3
"""Tile QA stills into a labelled contact sheet: sheet.py <dir> <out.jpg> [cols]"""
import glob, sys
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 6
fs = sorted(glob.glob(d + '/f*.jpg'))
ims = [Image.open(f).convert('RGB') for f in fs]
w, h = 240, int(240 * ims[0].height / ims[0].width)
rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cols * w, rows * h), (20, 12, 4))
for i, (f, im) in enumerate(zip(fs, ims)):
    im = im.resize((w, h)); g = ImageDraw.Draw(im)
    label = f.split('/f')[-1][:-4]
    g.rectangle([0, 0, 52, 16], fill=(0, 0, 0)); g.text((3, 2), label, fill=(255, 220, 120))
    sheet.paste(im, ((i % cols) * w, (i // cols) * h))
sheet.save(out, quality=88)
