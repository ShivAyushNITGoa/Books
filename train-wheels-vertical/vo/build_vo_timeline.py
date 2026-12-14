#!/usr/bin/env python3
"""
Builds vo-master.wav, words.json, and timeline.json for AnimationJsx's
"Why Don't Train Wheels Slip Off the Tracks?" (9:16 vertical short).
"""
import json, math, os, re, struct, subprocess, wave

FF = "/home/user/.local/lib/python3.11/site-packages/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v9.0.2"
BASE = os.path.dirname(os.path.abspath(__file__))
SR = 44100
VO_SPEED = 1.08

def decode_pcm(path, tempo=1.0):
    cmd = [FF, "-hide_banner", "-loglevel", "error", "-i", path]
    if abs(tempo - 1.0) > 1e-4:
        cmd += ["-af", f"atempo={tempo:.4f}"]
    cmd += ["-ar", str(SR), "-ac", "1", "-f", "s16le", "-"]
    p = subprocess.run(cmd, capture_output=True, check=True)
    return list(struct.unpack("<" + "h" * (len(p.stdout) // 2), p.stdout))

def syl(w):
    w = re.sub(r"[^a-z0-9]", "", w.lower())
    if not w:
        return 1
    if w.isdigit():
        return max(1, len(w))
    g = re.findall(r"[aeiouy]+", w)
    c = max(1, len(g))
    if w.endswith("e") and c > 1:
        c -= 1
    return c

def find_islands(samples):
    win = int(SR * 0.02)
    rms = []
    for i in range(0, len(samples) - win, win):
        seg = samples[i:i+win]
        rms.append(math.sqrt(sum(x * x for x in seg) / win))
    thresh = 450
    in_sp, st, quiet = False, 0.0, 0
    out = []
    for idx, e in enumerate(rms):
        t = idx * 0.02
        if e >= thresh:
            if not in_sp:
                in_sp = True
                st = t
            quiet = 0
        else:
            if in_sp:
                quiet += 1
                if quiet >= 8:
                    end = (idx - quiet + 1) * 0.02
                    if end - st >= 0.10:
                        out.append((round(st, 3), round(end, 3)))
                    in_sp = False
    if in_sp:
        out.append((round(st, 3), round(len(samples) / SR, 3)))
    return out

CLIPS = [
    {
        "id": "01-opening",
        "file": "01-opening.mp3",
        "pre_gap": 0.45,
        "phrases": [
            ((0,), "Imagine a giant train weighing hundreds of tonnes,", "giant_train"),
            ((1,), "and it's balancing on just two skinny metal tracks!", "skinny_tracks"),
            ((2,), "No steering wheel,", "no_steering"),
            ((3,), "no driver turning left or right,", "no_driver"),
            ((4,), "and definitely no training wheels!", "no_training"),
            ((5, 6), "So, what's stopping this enormous metal monster from simply sliding off?", "sliding_off"),
            ((7,), "Does it have superglue?", "superglue"),
            ((8,), "Magnetic powers?", "magnets"),
            ((9,), "Or perhaps the train wheels have secretly mastered yoga?", "yoga"),
            ((10, 11), "Well, welcome back to AnimationJsx,", "welcome_jsx"),
            ((12,), "where we uncover the genius hiding inside everyday machines!", "everyday_machines"),
            ((13, 14, 15), "And trust me, train wheels are way smarter than they look.", "smarter_look"),
        ],
    },
    {
        "id": "02-secret",
        "file": "02-secret.mp3",
        "pre_gap": 0.40,
        "phrases": [
            ((0, 1), "First, take a close look at a train wheel.", "close_look"),
            ((2,), "Surprise!", "surprise"),
            ((3,), "It's not actually a perfectly flat cylinder.", "not_flat"),
            ((4,), "Its surface is slightly cone-shaped!", "cone_shaped"),
            ((5,), "Yes!", "cone_yes"),
            ((6, 7), "The wheel is wider on one side and narrower on the other.", "wider_narrower"),
            ((8,), "And that tiny difference is doing some seriously clever engineering work.", "clever_work"),
        ],
    },
    {
        "id": "03-centering",
        "file": "03-centering.mp3",
        "pre_gap": 0.40,
        "phrases": [
            ((0,), "Imagine the wheels move slightly towards one side.", "shift_side"),
            ((1, 2), "Because of their cone shape, one wheel now rolls on a larger diameter,", "larger_diam"),
            ((3, 4), "while the other rolls on a smaller diameter.", "smaller_diam"),
            ((5, 6), "Remember, both wheels are connected by the same axle.", "same_axle"),
            ((7,), "So they rotate together!", "rotate_together"),
            ((8, 9), "But the larger rolling diameter travels a greater distance with each rotation.", "greater_dist"),
            ((10, 11), "This creates a steering effect that helps guide the wheels back towards the centre.", "guide_centre"),
            ((12, 13), "Basically, the wheels are correcting themselves!", "correct_self"),
            ((14, 15), "Meanwhile, I'm still struggling to walk straight after bumping into a table.", "bump_table"),
        ],
    },
    {
        "id": "04-curve",
        "file": "04-curve.mp3",
        "pre_gap": 0.40,
        "phrases": [
            ((0,), "But wait!", "but_wait"),
            ((1,), "What happens when the train reaches a curve?", "reaches_curve"),
            ((2,), "Here's where things get even cooler.", "even_cooler"),
            ((3,), "The outer rail is longer than the inner rail.", "outer_longer"),
            ((4, 5), "So the outer wheel needs to travel farther than the inner wheel.", "travel_farther"),
            ((6,), "And guess what?", "guess_what"),
            ((7,), "The conical wheel design helps make that happen!", "conical_helps"),
            ((8,), "The wheelset shifts sideways slightly.", "curve_shift"),
            ((9, 10), "Now the outer wheel rolls on a larger effective diameter,", "curve_outer_d"),
            ((11,), "while the inner wheel rolls on a smaller one.", "curve_inner_d"),
            ((12,), "Same axle rotation.", "curve_same_rot"),
            ((13,), "Different distances travelled.", "curve_diff_dist"),
            ((14,), "No steering wheel required!", "curve_no_steer"),
        ],
    },
    {
        "id": "05-flange",
        "file": "05-flange.mp3",
        "pre_gap": 0.40,
        "phrases": [
            ((0,), "And what about those little metal lips on the inside of the wheels?", "metal_lips"),
            ((1,), "They're called flanges!", "called_flanges"),
            ((2,), "Think of them as the train's emergency safety guards.", "safety_guards"),
            ((3, 4), "They help prevent excessive sideways movement and keep the wheels guided by the rails.", "prevent_excess"),
            ((5,), "The clever part is that they don't normally need to constantly rub against the rails on straight track.", "no_rub"),
            ((6,), "The wheel shape does much of the guiding.", "shape_guides"),
        ],
    },
    {
        "id": "06-ending",
        "file": "06-ending.mp3",
        "pre_gap": 0.40,
        "phrases": [
            ((0, 1, 2), "So, the next time you see a train passing by, remember:", "next_time"),
            ((3,), "it's not balancing on the tracks by luck.", "not_luck"),
            ((4, 5, 6), "It's using clever geometry, physics, and some seriously smart engineering!", "geo_phys_eng"),
            ((7, 8), "And no, the train does not need a driving licence to turn.", "no_licence"),
            ((9,), "That's another mystery solved by AnimationJsx!", "solved_jsx"),
            ((10,), "Subscribe for more fascinating engineering secrets.", "subscribe_cta"),
            ((11, 12), "Because the world is full of things that look simple,", "look_simple"),
            ((13,), "until you look inside!", "look_inside"),
        ],
    },
]

OUTRO_TAIL = 2.4
master = []
words = []
beats = {}
sections = []

for clip in CLIPS:
    gap_n = int(round((clip["pre_gap"] / VO_SPEED) * SR))
    master.extend([0] * gap_n)
    clip_start = len(master) / SR
    orig_path = os.path.join(BASE, clip["file"])
    orig_samples = decode_pcm(orig_path, tempo=1.0)
    orig_islands = find_islands(orig_samples)
    samples = decode_pcm(orig_path, tempo=VO_SPEED)
    scale = (len(samples) / SR) / max(1e-6, (len(orig_samples) / SR))
    islands = [(round(a * scale, 3), round(b * scale, 3)) for a, b in orig_islands]
    master.extend(samples)
    clip_end = len(master) / SR
    sections.append({"id": clip["id"], "t0": round(clip_start, 3), "t1": round(clip_end, 3)})

    for idxs, text, tag in clip["phrases"]:
        a = round(clip_start + islands[idxs[0]][0], 3)
        b = round(clip_start + islands[idxs[-1]][1], 3)
        beats[tag] = {"t0": a, "t1": b, "text": text}

        ws = text.split()
        sub_spans = [(clip_start + islands[i][0], clip_start + islands[i][1]) for i in idxs]
        total_sp = sum(e - s for s, e in sub_spans)
        weights = [syl(w) + (0.35 if w[-1] in ",;:—-" else 0.0) for w in ws]
        total_w = sum(weights)

        cum = 0.0
        def speech_t(frac):
            target = frac * total_sp
            acc = 0.0
            for s, e in sub_spans:
                L = e - s
                if acc + L >= target - 1e-9:
                    return s + max(0.0, min(L, target - acc))
                acc += L
            return sub_spans[-1][1]

        for w, wt in zip(ws, weights):
            ws_t = speech_t(cum / total_w)
            cum += wt
            we_t = speech_t(cum / total_w)
            words.append([w, round(ws_t, 3), round(max(ws_t + 0.05, we_t), 3), tag])

master.extend([0] * int(round(OUTRO_TAIL * SR)))
total_dur = round(len(master) / SR, 3)

wav_path = os.path.join(BASE, "vo-master.wav")
with wave.open(wav_path, "wb") as wf:
    wf.setnchannels(1)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    wf.writeframes(struct.pack("<" + "h" * len(master), *master))

with open(os.path.join(BASE, "words.json"), "w") as f:
    json.dump(words, f)

timeline = {
    "duration": total_dur,
    "fps": 30,
    "width": 1080,
    "height": 1920,
    "sections": sections,
    "beats": beats,
}
with open(os.path.join(BASE, "timeline.json"), "w") as f:
    json.dump(timeline, f, indent=2)

print(f"VO master written: {wav_path} ({total_dur:.3f}s, {len(words)} words, {len(beats)} beats)")
for s in sections:
    print(f"  SECTION {s['id']:14s}: {s['t0']:6.2f}s -> {s['t1']:6.2f}s")
for k in ["giant_train", "superglue", "magnets", "yoga", "welcome_jsx", "surprise", "cone_shaped", "shift_side", "bump_table", "reaches_curve", "curve_shift", "called_flanges", "no_rub", "no_licence", "solved_jsx", "look_inside"]:
    b = beats[k]
    print(f"  BEAT {k:16s}: {b['t0']:6.2f}s -> {b['t1']:6.2f}s")
