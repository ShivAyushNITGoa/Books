#!/usr/bin/env python3
"""Thumbnail "BEES ARE ENGINEERS?!" over a real still of the film (Archie, cap just landed).
From Animation/:
  node projects/honeycomb-hexagons/tools/render.mjs --still 9.9 --width 1080 --captions off --out output/honeycomb-hexagons/thumb-base.png
  .venv/bin/python projects/honeycomb-hexagons/tools/thumbnail.py
"""
from pathlib import Path
import math
from PIL import Image, ImageDraw, ImageFont, ImageFilter
P = Path(__file__).resolve().parents[1]; A = P.parents[1]
base = Image.open(A / 'output/honeycomb-hexagons/thumb-base.png').convert('RGB')
W, H = base.size
cut = 72; k = W * cut // (2 * H)
base = base.crop((k, 0, W - k, H - cut)).resize((W, H), Image.LANCZOS)   # drop the player's progress line, keep aspect
img = base.convert('RGBA')
# soft top darkening for contrast
shade = Image.new('L', (W, H), 0); d = ImageDraw.Draw(shade)
for y in range(int(H * .42)): d.line([(0, y), (W, y)], fill=int(150 * (1 - y / (H * .42)) ** 1.4))
img = Image.alpha_composite(img, Image.merge('RGBA', (*[Image.new('L', (W, H), 30)] * 3, shade)))
font_path = str(A / 'projects/alexandria/assets/Caption-Heavy.ttf')
def hexagon(cx, cy, r): return [(cx + r * math.cos(math.pi / 3 * i + math.pi / 6), cy + r * math.sin(math.pi / 3 * i + math.pi / 6)) for i in range(6)]
deco = Image.new('RGBA', (W, H), (0, 0, 0, 0)); dd = ImageDraw.Draw(deco)
for cx, cy, r, a in [(90, 610, 46, 170), (150, 690, 30, 120), (985, 640, 52, 170), (930, 735, 28, 120), (1020, 760, 22, 90)]:
    dd.polygon(hexagon(cx, cy, r), fill=(255, 196, 60, a), outline=(120, 60, 8, 255), width=5)
img = Image.alpha_composite(img, deco)
def line(text, y, size, fill):
    f = ImageFont.truetype(font_path, size)
    while f.getlength(text) > W * .92: size -= 4; f = ImageFont.truetype(font_path, size)
    x = (W - f.getlength(text)) / 2
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(sh).text((x + 8, y + 12), text, font=f, fill=(40, 18, 2, 200))
    global img; img = Image.alpha_composite(img, sh.filter(ImageFilter.GaussianBlur(6)))
    t = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(t).text((x, y), text, font=f, fill=fill, stroke_width=max(8, size // 14), stroke_fill=(52, 24, 4, 255))
    img = Image.alpha_composite(img, t)
    return y + size * 1.02
y = line('BEES ARE', 120, 190, (255, 250, 236, 255))
line('ENGINEERS?!', y, 210, (255, 205, 70, 255))
out = A / 'output/honeycomb-hexagons/thumbnail.jpg'
img.convert('RGB').save(out, quality=92)
img.convert('RGB').save(P / 'delivery/thumbnail.jpg', quality=88)
print('saved', out, img.size)
