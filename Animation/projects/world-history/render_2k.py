#!/usr/bin/env python3
"""
Native 2K (2560x1440, 16:9) Documentary Renderer for World History.
Renders all 20 narrated scenes using:
  - Real 8K NASA Earth surface (assets/earth/surface-8k.jpg)
  - Real 50m Natural Earth countries + Official Survey of India GeoJSON
  - All 100 historical polities from data/world-history-timeline.json
  - Exact 20-part VO audio (audio/vo-01.mp3 .. vo-20.mp3)
Outputs: Animation/output/world-history-documentary-2k.mp4
"""
import json, math, os, re, subprocess, sys
from pathlib import Path
import imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
ROOT = Path(__file__).resolve().parent
OUT_DIR = ROOT.parent.parent / "output"
OUT_DIR.mkdir(parents=True, exist_ok=True)
TMP_DIR = Path("/tmp/world-history-2k-frames")
TMP_DIR.mkdir(parents=True, exist_ok=True)

W, H = 2560, 1440

SCENES = [
    (1, "13.8 — 4.5 BILLION YEARS AGO", "The Big Bang & Formation of Earth", "COSMOS"),
    (2, "3.8 BILLION — 66 MILLION YEARS AGO", "Microbes, Cambrian Explosion & Dinosaurs", "PREHISTORIC"),
    (3, "300,000 — 15,000 BCE", "Homo Sapiens & Global Peopling", "MAP", -30000),
    (4, "10,000 — 3,500 BCE", "End of the Ice Age & Origins of Agriculture", "AGRICULTURE"),
    (5, "3,200 — 1,200 BCE", "Writing, Bronze Age & Collapse", "MAP", -2000),
    (6, "800 — 330 BCE · THE AXIAL AGE", "Iron Age, Axial Age & Persian Empire", "MAP", -500),
    (7, "322 BCE — 476 CE · CLASSICAL EMPIRES", "Classical Empires", "MAP", 117),
    (8, "632 — 1279 CE · GOLDEN AGES", "Afro-Eurasian Golden Ages", "MAP", 900),
    (9, "1206 — 1368 CE · PAX MONGOLICA", "Mongol Empire, Pax Mongolica & Black Death", "MAP", 1279),
    (10, "1492 CE · COLUMBIAN EXCHANGE", "1492 & The Columbian Exchange", "EARTH"),
    (11, "1500 — 1750 CE · GUNPOWDER EMPIRES", "Gunpowder Empires of Eurasia", "MAP", 1650),
    (12, "1543 — 1800 CE · SCIENTIFIC REVOLUTION", "Scientific Revolution & Enlightenment", "ORRERY"),
    (13, "1760 — 1900 CE · INDUSTRIAL AGE", "Industrial Revolution & Global Resistance", "INDUSTRIAL"),
    (14, "1914 — 1945 CE · WORLD WARS", "World Wars & The Atomic Age (1914–1945)", "MAP", 1940),
    (15, "1947 — 1969 CE · APOLLO 11", "Decolonization, Cold War & Moon Landing", "APOLLO"),
    (16, "1989 — 2015 CE · GLOBALIZATION", "Globalization & The World Wide Web", "EARTH_WEB"),
    (17, "2020 — 2026 CE · CLEAN ENERGY", "21st-Century Climate & Clean Energy", "CLEANENERGY"),
    (18, "2024 — 2026 CE · FRONTIER AI", "AI, Deep Space & Artemis (Mid-2020s)", "AI_SPACE"),
    (19, "DECEMBER 2026 · 195+ NATIONS", "Mosaic of Civilizations (December 2026)", "MAP", 2026),
    (20, "DECEMBER 2026 · THE NEXT CHAPTER", "The Next Chapter Belongs to Us", "EARTH"),
]

def get_font(size):
    for p in [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    ]:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()

FONT_ERA = get_font(34)
FONT_TITLE = get_font(64)
FONT_BADGE = get_font(26)

def probe_duration(mp3_path):
    res = subprocess.run([FFMPEG, "-i", str(mp3_path)], capture_output=True, text=True)
    m = re.search(r"Duration:\s*(\d+):(\d+):(\d+\.\d+)", res.stderr)
    if not m:
        return 14.0
    return int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3))

# Load map & Earth assets once
print("Loading 50m GeoJSON, Official Survey of India GeoJSON, Timeline & 8K NASA Earth...", flush=True)
world_geo = json.loads((ROOT / "data/world-countries.geojson").read_text())
india_geo = json.loads((ROOT / "data/india-official.geojson").read_text())
timeline = json.loads((ROOT / "data/world-history-timeline.json").read_text())
earth_8k = Image.open(ROOT / "assets/earth/surface-8k.jpg").convert("RGB")

def project(lon, lat):
    x = (lon + 180.0) / 360.0 * W
    y = (90.0 - lat) / 180.0 * H
    return (x, y)

def draw_base_map():
    img = Image.new("RGB", (W, H), (14, 42, 71))
    d = ImageDraw.Draw(img)
    palette = ["#d9ead3", "#fce5cd", "#fff2cc", "#d9d2e9", "#f4cccc", "#cfe2f3", "#ead1dc"]
    for idx, feat in enumerate(world_geo["features"]):
        name = feat.get("properties", {}).get("name", "")
        if name == "India":
            continue
        col = palette[idx % len(palette)]
        geom = feat["geometry"]
        polys = [geom["coordinates"]] if geom["type"] == "Polygon" else geom["coordinates"]
        for poly in polys:
            ring = [project(lon, lat) for lon, lat in poly[0]]
            if len(ring) >= 3:
                d.polygon(ring, fill=col, outline="#475569")
    # Official Survey of India on top
    for idx, feat in enumerate(india_geo["features"]):
        st = feat.get("properties", {}).get("NAME_1", "")
        if st == "Ladakh":
            col = "#5eead4"
        elif "Jammu" in st:
            col = "#f9a8d4"
        else:
            col = palette[(idx + 2) % len(palette)]
        geom = feat["geometry"]
        polys = [geom["coordinates"]] if geom["type"] == "Polygon" else geom["coordinates"]
        for poly in polys:
            ring = [project(lon, lat) for lon, lat in poly[0]]
            if len(ring) >= 3:
                d.polygon(ring, fill=col, outline="#1e293b")
    return img

BASE_MAP = draw_base_map()

def draw_hud(img, idx, era, title):
    d = ImageDraw.Draw(img, "RGBA")
    # Top cinema bar
    d.rectangle([0, 0, W, 175], fill=(2, 6, 23, 195))
    d.rectangle([0, H - 90, W, H], fill=(2, 6, 23, 195))
    d.text((70, 32), f"SCENE {idx:02d} / 20  ·  {era}", font=FONT_ERA, fill=(245, 158, 11, 255))
    d.text((70, 82), title, font=FONT_TITLE, fill=(248, 250, 252, 255))
    d.text((70, H - 58), "AnimationJsx · The Entire History of the World (2K 16:9 Master)", font=FONT_BADGE, fill=(148, 163, 184, 255))
    return img

def make_scene_frame(sc):
    idx, era, title, kind = sc[0], sc[1], sc[2], sc[3]
    if kind == "MAP":
        year = sc[4]
        img = BASE_MAP.copy()
        d = ImageDraw.Draw(img, "RGBA")
        for p in timeline["polities"]:
            if p["id"] == "modern-world":
                continue
            if p["start"] <= year <= p["end"]:
                ring = [project(lon, lat) for lon, lat in p["polygon"]]
                if len(ring) >= 3:
                    hx = p["color"].lstrip("#")
                    rgb = tuple(int(hx[i:i+2], 16) for i in (0, 2, 4))
                    d.polygon(ring, fill=rgb + (135,), outline=rgb + (255,))
                    cx = sum(pt[0] for pt in ring) / len(ring)
                    cy = sum(pt[1] for pt in ring) / len(ring)
                    d.text((cx - 60, cy - 12), p["name"], font=FONT_BADGE, fill=(255, 255, 255, 240))
    elif kind in ("COSMOS", "EARTH", "EARTH_WEB", "APOLLO", "ORRERY", "AI_SPACE"):
        img = Image.new("RGB", (W, H), (3, 7, 18))
        d = ImageDraw.Draw(img, "RGBA")
        # Starfield
        for i in range(420):
            sx = (i * 1973) % W
            sy = (i * 997) % H
            d.ellipse([sx, sy, sx + 3, sy + 3], fill=(226, 232, 240, 200))
        if kind == "COSMOS":
            # Blazing Yellow Sun (left, large) + 8K Earth (right, smaller)
            d.ellipse([180, 240, 1080, 1140], fill=(254, 240, 138, 255), outline=(249, 115, 22, 255), width=18)
            earth_sq = earth_8k.resize((520, 520))
            mask = Image.new("L", (520, 520), 0)
            ImageDraw.Draw(mask).ellipse([0, 0, 520, 520], fill=255)
            img.paste(earth_sq, (1620, 480), mask)
            d.ellipse([1612, 472, 2148, 1008], outline=(56, 189, 248, 200), width=10)
        else:
            earth_sq = earth_8k.resize((760, 760))
            mask = Image.new("L", (760, 760), 0)
            ImageDraw.Draw(mask).ellipse([0, 0, 760, 760], fill=255)
            img.paste(earth_sq, (W // 2 - 380, H // 2 - 360), mask)
            d.ellipse([W // 2 - 392, H // 2 - 372, W // 2 + 392, H // 2 + 412], outline=(56, 189, 248, 190), width=12)
            if kind in ("EARTH_WEB", "AI_SPACE"):
                for k in range(6):
                    d.arc([W // 2 - 480 - k*25, H // 2 - 440 - k*15, W // 2 + 480 + k*25, H // 2 + 460 + k*15], 0, 360, fill=(56, 189, 248, 160), width=4)
    else:
        # 2D Diorama canvases (Prehistoric, Agriculture, Industrial, Clean Energy)
        colors = {
            "PREHISTORIC": ((4, 47, 46), (15, 118, 110)),
            "AGRICULTURE": ((30, 58, 138), (217, 119, 6)),
            "INDUSTRIAL": ((31, 41, 55), (154, 52, 18)),
            "CLEANENERGY": ((12, 74, 110), (6, 78, 59)),
        }[kind]
        img = Image.new("RGB", (W, H), colors[0])
        d = ImageDraw.Draw(img, "RGBA")
        d.rectangle([0, H // 2, W, H], fill=colors[1])
        d.ellipse([W // 2 - 140, H // 2 - 140, W // 2 + 140, H // 2 + 140], fill=(254, 240, 138, 220))
    return draw_hud(img, idx, era, title)

seg_files = []
for sc in SCENES:
    idx = sc[0]
    mp3 = ROOT / "audio" / f"vo-{idx:02d}.mp3"
    dur = probe_duration(mp3)
    png = TMP_DIR / f"scene-{idx:02d}.png"
    seg = TMP_DIR / f"scene-{idx:02d}.mp4"
    if not seg.exists() or seg.stat().st_size < 10000:
        print(f"[{idx:02d}/20] Rendering 2K frame & encoding {dur:.1f}s segment -> {seg.name}", flush=True)
        make_scene_frame(sc).save(png)
        # Fast 2K 24fps H.264 segment with synced VO audio
        subprocess.run([
            FFMPEG, "-y", "-hide_banner", "-loglevel", "error",
            "-loop", "1", "-framerate", "24", "-t", f"{dur:.3f}", "-i", str(png),
            "-i", str(mp3),
            "-c:v", "libx264", "-preset", "ultrafast", "-crf", "20", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "192k", "-shortest",
            str(seg)
        ], check=True)
    else:
        print(f"[{idx:02d}/20] Reusing existing 2K segment -> {seg.name}", flush=True)
    seg_files.append(seg)

concat_txt = TMP_DIR / "concat.txt"
concat_txt.write_text("\n".join(f"file '{p}'" for p in seg_files) + "\n")
out_mp4 = OUT_DIR / "world-history-documentary-2k.mp4"
print(f"Concatenating 20 segments into final 2K MP4 -> {out_mp4}", flush=True)
subprocess.run([
    FFMPEG, "-y", "-hide_banner", "-loglevel", "error",
    "-f", "concat", "-safe", "0", "-i", str(concat_txt),
    "-c", "copy", "-movflags", "+faststart",
    str(out_mp4)
], check=True)
print(f"DONE! Rendered 2K MP4: {out_mp4} ({out_mp4.stat().st_size / (1024*1024):.2f} MB)", flush=True)
