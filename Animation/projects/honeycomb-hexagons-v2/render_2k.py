#!/usr/bin/env python3
"""
Native 2K Vertical (1440x2560, 9:16, 24fps) Offline Renderer for Honeycomb Hexagons v2.
Zero-flicker, narration-synced across all 6 scenes + Mr. Syn circular mascot logo + active-gold captions.
Outputs: Animation/projects/honeycomb-hexagons-v2/out/honeycomb-hexagons-2k.mp4
"""
import math, os, subprocess, sys, time
from pathlib import Path
import imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
ROOT = Path(__file__).resolve().parent
OUT_DIR = ROOT / "out"
OUT_DIR.mkdir(parents=True, exist_ok=True)
OUT_MP4 = OUT_DIR / "honeycomb-hexagons-2k.mp4"
AUDIO = ROOT / "audio" / "full-vo.mp3"
LOGO_PATH = ROOT / "assets" / "mr-syn-logo.png"

W, H, FPS, DURATION = 1440, 2560, 24, 82.155
TOTAL = math.ceil(DURATION * FPS)  # 1972 frames

def load_font(size):
    for p in [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    ]:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()

FONT_CAP = load_font(78)
FONT_LBL = load_font(44)
FONT_SM = load_font(34)

CAPTIONS = [
    (0.0, 2.2, "Have you ever"), (2.2, 4.4, "looked at honeycombs?"),
    (4.4, 6.8, "Razor-sharp perfect hexagons"), (6.8, 9.56, "with zero math degrees!"),
    (9.56, 12.6, "Pack shapes together"), (12.6, 15.8, "Circles leave gaps"),
    (15.8, 19.64, "Hexagons beat them all"), (19.64, 24.0, "Beeswax is expensive"),
    (24.0, 29.5, "8 lb honey = 1 lb wax"), (29.5, 34.0, "Every millimeter matters"),
    (34.0, 38.77, "Max honey, minimum wax"), (38.77, 43.0, "Here's the wild part"),
    (43.0, 47.0, "Bees build round tubes"), (47.0, 53.5, "Warm wax pops to 120°"),
    (53.5, 58.96, "Pure physics does math"), (58.96, 65.0, "Millions of years"),
    (65.0, 73.48, "100% engineering perfection"), (73.48, 82.16, "Follow Mr. Syn!"),
]

LOGO_IMG = Image.open(LOGO_PATH).convert("RGBA").resize((620, 620), Image.LANCZOS)

def clamp(v, a=0.0, b=1.0): return max(a, min(b, v))
def ease(t): return t * t * (3 - 2 * t)

def draw_sky_and_meadow(draw, dusk=0.0):
    # Daylight blue -> warm golden-hour dusk gradient
    r1, g1, b1 = int(108 + 90 * dusk), int(184 - 65 * dusk), int(244 - 140 * dusk)
    r2, g2, b2 = int(218 + 30 * dusk), int(238 - 60 * dusk), int(252 - 140 * dusk)
    for y in range(0, 1520, 16):
        k = y / 1520.0
        col = (int(r1 + (r2 - r1) * k), int(g1 + (g2 - g1) * k), int(b1 + (b2 - b1) * k))
        draw.rectangle([0, y, W, y + 16], fill=col)
    # Soft sunlit clouds drifting gently across the sky
    for cx0, cy0, cw in [(260, 260, 240), (960, 190, 280), (1220, 390, 210)]:
        draw.ellipse([cx0 - cw, cy0 - 52, cx0 + cw, cy0 + 52], fill=(255, 250, 242))
        draw.ellipse([cx0 - cw * 0.6, cy0 - 85, cx0 + cw * 0.6, cy0 + 30], fill=(255, 252, 246))
    # Sunlit rolling hills & level meadow plain
    draw.ellipse([-300, 1320, 1100, 1850], fill=(82, 138, 62))
    draw.ellipse([500, 1360, 1850, 1900], fill=(72, 126, 54))
    draw.rectangle([0, 1520, W, H], fill=(96, 152, 68))
    # Split-rail wooden fence lining the sunlit gravel farm road
    for fx in range(40, W, 220):
        draw.rectangle([fx, 1820, fx + 18, 1970], fill=(92, 64, 51))
    draw.rectangle([0, 1855, W, 1872], fill=(140, 90, 60))
    draw.rectangle([0, 1915, W, 1932], fill=(140, 90, 60))
    draw.rectangle([0, 1960, W, H], fill=(168, 150, 124))  # sunlit gravel road

def hex_poly(cx, cy, r, morph=1.0):
    pts = []
    steps = 18
    for i in range(steps):
        a = (i / steps) * math.tau
        ang = (a % (math.pi / 3)) - math.pi / 6
        rad = r * ((1 - morph) + morph * (math.cos(math.pi / 6) / math.cos(ang)))
        pts.append((cx + math.cos(a) * rad, cy + math.sin(a) * rad))
    return pts

def draw_fine_comb(draw, x0, y0, rows, cols, r):
    dx, dy = r * math.sqrt(3), r * 1.5
    # Wooden Langstroth frame
    fw, fh = int((cols + 1.1) * dx), int((rows + 1.1) * dy)
    draw.rectangle([x0 - fw // 2 - 28, y0 - fh // 2 - 28, x0 + fw // 2 + 28, y0 + fh // 2 + 28], fill=(140, 90, 60), outline=(92, 64, 51), width=10)
    # Continuous beeswax midrib backing
    draw.rectangle([x0 - fw // 2, y0 - fh // 2, x0 + fw // 2, y0 + fh // 2], fill=(217, 130, 18))
    for row in range(rows):
        for col in range(cols):
            cx = x0 + (col - (cols - 1) / 2) * dx + (dx / 2 if row % 2 else 0) - dx * 0.25
            cy = y0 + (row - (rows - 1) / 2) * dy
            h = (row * 31 + col * 17) % 10
            fill_col = (254, 243, 199) if h < 3 else ((146, 64, 14) if h < 7 else (180, 83, 9))
            draw.polygon(hex_poly(cx, cy, r * 0.94, 1.0), fill=fill_col, outline=(245, 158, 11), width=4)

def draw_bee(draw, cx, cy, t, scale=1.0, cap_drop=0.0):
    bob = math.sin(t * 5.0) * 14 * scale
    cy += bob
    # Wings
    flap = math.sin(t * 28.0) * 18 * scale
    draw.ellipse([cx - 110 * scale, cy - 110 * scale + flap, cx - 10 * scale, cy - 30 * scale + flap], fill=(224, 242, 254))
    draw.ellipse([cx + 10 * scale, cy - 110 * scale - flap, cx + 110 * scale, cy - 30 * scale - flap], fill=(224, 242, 254))
    # Body + stripes
    draw.ellipse([cx - 85 * scale, cy - 55 * scale, cx + 85 * scale, cy + 55 * scale], fill=(245, 158, 11), outline=(23, 23, 23), width=5)
    for sx in (-30, 10, 48):
        draw.rectangle([cx + sx * scale - 10 * scale, cy - 48 * scale, cx + sx * scale + 10 * scale, cy + 48 * scale], fill=(23, 23, 23))
    # Head + glasses
    draw.ellipse([cx - 125 * scale, cy - 45 * scale, cx - 55 * scale, cy + 25 * scale], fill=(245, 158, 11), outline=(23, 23, 23), width=4)
    draw.ellipse([cx - 118 * scale, cy - 28 * scale, cx - 88 * scale, cy + 2 * scale], fill=(255, 255, 255), outline=(15, 23, 42), width=5)
    # Graduation cap
    cap_y = cy - 95 * scale + cap_drop * 42 * scale
    draw.polygon([(cx - 135 * scale, cap_y), (cx - 90 * scale, cap_y - 22 * scale), (cx - 45 * scale, cap_y), (cx - 90 * scale, cap_y + 22 * scale)], fill=(30, 41, 59))

def draw_caption(draw, t):
    for s, e, text in CAPTIONS:
        if s <= t < e:
            words = text.split()
            active = min(len(words) - 1, int(clamp((t - s) / (e - s)) * len(words)))
            widths = [draw.textbbox((0, 0), w + " ", font=FONT_CAP)[2] for w in words]
            x = (W - sum(widths)) / 2
            y = 2160
            for i, w in enumerate(words):
                col = (255, 217, 122) if i == active else (255, 255, 255)
                draw.text((x + 4, y + 4), w, font=FONT_CAP, fill=(0, 0, 0))
                draw.text((x, y), w, font=FONT_CAP, fill=col)
                x += widths[i]
            break

def render_frame(t):
    dusk = clamp((t - 68.0) / 12.0)
    img = Image.new("RGB", (W, H))
    draw = ImageDraw.Draw(img)
    draw_sky_and_meadow(draw, dusk)

    if t < 9.56:
        # Scene 1: Apiary Meadow — Grounded Langstroth Hive + Fine-Cell Continuous Comb + Bee Architect
        draw.rectangle([380, 1480, 1060, 1980], fill=(176, 125, 79), outline=(92, 64, 51), width=10)
        draw_fine_comb(draw, 720, 1060, 10, 13, 30)
        draw_bee(draw, 1060, 740, t, 1.15, ease(clamp((t - 5.2) / 1.5)))
    elif t < 19.64:
        # Scene 2: Carpentry & Geometry Workbench (Circles w/ Red Gaps vs Sliding Hexagons)
        draw.rectangle([120, 1540, 1320, 2020], fill=(107, 66, 38), outline=(74, 44, 22), width=10)
        draw.rectangle([180, 780, 1260, 1540], fill=(212, 163, 115), outline=(92, 64, 51), width=10)
        for cx, cy in [(380, 1060), (570, 1060), (475, 1230)]:
            draw.ellipse([cx - 90, cy - 90, cx + 90, cy + 90], fill=(56, 189, 248), outline=(14, 116, 144), width=8)
        draw.ellipse([455, 1110, 495, 1150], fill=(239, 68, 68))  # red gap marker
        snap = ease(clamp((t - 12.8) / 3.4))
        for i, (tx, ty) in enumerate([(840, 1040), (995, 1040), (1150, 1040), (918, 1175), (1073, 1175), (995, 1310)]):
            sx = tx + (80 if i % 2 else -70) * (1 - snap)
            sy = ty - 90 * (1 - snap)
            draw.polygon(hex_poly(sx, sy, 86, 1.0), fill=(245, 158, 11), outline=(146, 64, 14), width=7)
    elif t < 38.77:
        # Scene 3: Honey-House 1:8 Wax-vs-8-Honey-Jars Balance Scale + Fine Comb + Wax-Saving Gauge
        draw_fine_comb(draw, 640, 920, 10, 14, 28)
        draw.rectangle([180, 1600, 1040, 1960], fill=(120, 68, 33), outline=(74, 44, 22), width=10)
        draw.rectangle([590, 1400, 630, 1600], fill=(51, 65, 85))
        draw.rectangle([280, 1380, 940, 1410], fill=(71, 85, 105))
        draw.rectangle([300, 1440, 440, 1580], fill=(251, 191, 36), outline=(146, 64, 14), width=6)  # 1 lb wax
        for j in range(8):
            jx, jy = 680 + (j % 4) * 65, 1480 - (j // 4) * 90
            draw.rectangle([jx, jy, jx + 50, jy + 78], fill=(217, 119, 6), outline=(120, 53, 15), width=4)
        # 3D Wax-Saving Gauge
        mP = clamp((t - 23.0) / 8.0)
        draw.rectangle([1130, 740, 1320, 1580], fill=(30, 41, 59), outline=(255, 255, 255), width=6)
        bh = int(760 * mP)
        draw.rectangle([1175, 1540 - bh, 1275, 1540], fill=(74, 222, 128))
    elif t < 58.96:
        # Scene 4: Warm-Hive Observation Box & Brass Heat Lamp — Circles -> 120° Hexagons
        draw.rectangle([220, 1600, 1220, 2000], fill=(107, 66, 38), outline=(74, 44, 22), width=10)
        draw.rectangle([260, 740, 1180, 1600], fill=(140, 90, 60), outline=(92, 64, 51), width=14)
        draw.rectangle([300, 780, 1140, 1560], fill=(69, 26, 3))
        draw.polygon([(620, 560), (820, 560), (900, 700), (540, 700)], fill=(180, 83, 9))  # brass heat lamp
        morph = ease(clamp((t - 47.0) / 6.5))
        for dx, dy in [(0, 0), (210, 0), (-210, 0), (105, 182), (-105, 182), (105, -182), (-105, -182)]:
            draw.polygon(hex_poly(720 + dx, 1170 + dy, 108, morph), fill=(180, 83, 9), outline=(245, 158, 11), width=14)
        draw_bee(draw, 720 + math.cos(t * 1.5) * 320, 1100 + math.sin(t * 2.1) * 140, t, 0.78)
    elif t < 73.48:
        # Scene 5: Grand Apiary Monument & Proud Bee Architect
        draw_fine_comb(draw, 720, 1020, 13, 17, 26)
        draw.rectangle([540, 1620, 900, 1980], fill=(140, 90, 60), outline=(92, 64, 51), width=10)
        draw_bee(draw, 720, 1480, t, 1.35)
    else:
        # Scene 6: Sunlit Stone & Oak Garden Plaza — Mr. Syn Circular Mascot Logo
        draw.ellipse([240, 1780, 1200, 1980], fill=(148, 163, 184))
        draw.rectangle([560, 1420, 880, 1860], fill=(92, 64, 51), outline=(58, 36, 24), width=8)
        draw.ellipse([390, 740, 1050, 1400], fill=(251, 191, 36))
        img.paste(LOGO_IMG, (410, 760), LOGO_IMG)

    draw_caption(draw, t)
    return img

print(f"Rendering native 2K ({W}x{H} @ {FPS}fps, {TOTAL} frames) -> {OUT_MP4}", flush=True)
cmd = [
    FFMPEG, "-y",
    "-f", "rawvideo", "-vcodec", "rawvideo", "-pix_fmt", "rgb24",
    "-s", f"{W}x{H}", "-r", str(FPS), "-i", "pipe:0",
    "-i", str(AUDIO),
    "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart",
    str(OUT_MP4),
]
proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
t0 = time.time()
for f in range(TOTAL):
    frame = render_frame(min(DURATION, f / FPS))
    proc.stdin.write(frame.tobytes())
    if f % 120 == 0 or f == TOTAL - 1:
        print(f"Frame {f+1}/{TOTAL} ({(f+1)/TOTAL*100:.1f}%) — {time.time()-t0:.1f}s elapsed", flush=True)

proc.stdin.close()
err = proc.stderr.read().decode("utf-8", errors="ignore")
ret = proc.wait()
if ret != 0:
    print("FFMPEG ERROR:", err[-1000:], file=sys.stderr)
    sys.exit(ret)
mb = OUT_MP4.stat().st_size / (1024 * 1024)
print(f"DONE! Rendered 2K video: {OUT_MP4} ({mb:.2f} MB) in {time.time()-t0:.1f}s", flush=True)
