#!/usr/bin/env python3
"""
Builds vo-master.wav (1.1x sped-up), words.json, and timeline.json for AnimationJsx's
"The Man Who Forgot His Wallet and Helped Create Credit Cards" (9:16 vertical short).
"""
import json, math, os, re, struct, subprocess, wave

FF = "/home/user/.local/lib/python3.11/site-packages/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v9.0.2"
BASE = os.path.dirname(os.path.abspath(__file__))
SR = 44100
VO_SPEED = 1.10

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
    in_sp, st, quiet = False, 0.0, 0
    out = []
    for idx, e in enumerate(rms):
        t = idx * 0.02
        if e >= 450:
            if not in_sp:
                in_sp = True
                st = t
            quiet = 0
        else:
            if in_sp:
                quiet += 1
                if quiet >= 7:
                    end = (idx - quiet + 1) * 0.02
                    if end - st >= 0.08:
                        out.append((round(st, 3), round(end, 3)))
                    in_sp = False
    if in_sp:
        out.append((round(st, 3), round(len(samples) / SR, 3)))
    return out

CLIPS = [
    {
        "id": "01-disaster",
        "file": "01-disaster.mp3",
        "pre_gap": 0.30,
        "phrases": [
            ((0,), "Imagine finishing a fancy dinner in New York…", "fancy_dinner"),
            ((1,), "The waiter brings the bill.", "waiter_bill"),
            ((2,), "You confidently reach for your wallet…", "reach_wallet"),
            ((3,), "And suddenly…", "and_suddenly"),
            ((4,), "NOTHING!", "nothing"),
            ((5,), "No cash.", "no_cash"),
            ((6,), "No cards.", "no_cards"),
            ((7,), "Not even a coupon.", "no_coupon"),
            ((8, 9), "Just lint and broken dreams.", "lint_dreams"),
        ],
    },
    {
        "id": "02-embarrassing",
        "file": "02-embarrassing.mp3",
        "pre_gap": 0.30,
        "trim_after_island": 10,
        "phrases": [
            ((0, 1), "Well, according to a famous story,", "famous_story"),
            ((2, 3), "this is exactly what happened to businessman Frank McNamara in 1949.", "frank_1949"),
            ((4,), "He supposedly forgot his wallet while dining with clients,", "forgot_clients"),
            ((5,), "and his wife had to come to the rescue and pay the bill!", "wife_rescue"),
            ((6, 7), "Imagine explaining THAT phone call.", "phone_call"),
            ((8, 9), "\"Honey… funny story.", "honey_story"),
            ((10,), "I'm financially unavailable.\"", "fin_unavail"),
        ],
    },
    {
        "id": "03-big-idea",
        "file": "03-big-idea.mp3",
        "pre_gap": 0.30,
        "phrases": [
            ((0,), "McNamara started thinking:", "started_thinking"),
            ((1,), "Why should people need cash every time they go out to eat?", "why_cash"),
            ((2,), "What if one card could work at multiple restaurants?", "one_card_multi"),
            ((3, 4, 5), "So, in 1950, he and his partners launched something called", "in_1950"),
            ((6,), "Diners Club.", "diners_club"),
            ((7,), "The original card wasn't even plastic.", "not_plastic"),
            ((8,), "It was CARDBOARD!", "was_cardboard"),
            ((9,), "Yep.", "yep"),
            ((10,), "A tiny piece of cardboard that basically said,", "tiny_cardboard"),
            ((11,), "\"Trust me, bro.", "trust_me_bro"),
            ((12,), "I'll pay later.\"", "pay_later"),
        ],
    },
    {
        "id": "04-how-it-worked",
        "file": "04-how-it-worked.mp3",
        "pre_gap": 0.28,
        "phrases": [
            ((0,), "Customers could use it at participating restaurants,", "participating_rest"),
            ((1,), "sign for their meals,", "sign_meals"),
            ((2,), "and receive one bill at the end of the month.", "one_monthly_bill"),
            ((3,), "No digging through pockets.", "no_digging"),
            ((4,), "No counting cash.", "no_counting"),
            ((5,), "Just one card", "just_one_card"),
            ((6,), "and a monthly bill", "monthly_bill_pop"),
            ((7,), "waiting to ruin your mood.", "ruin_mood"),
        ],
    },
    {
        "id": "05-plot-twist",
        "file": "05-plot-twist.mp3",
        "pre_gap": 0.32,
        "phrases": [
            ((0,), "But here's the plot twist…", "plot_twist"),
            ((1, 2), "The famous forgotten-wallet story may not be true!", "not_true"),
            ((3, 4), "Diners Club's original publicity man, Matty Simmons,", "matty_simmons"),
            ((5,), "later said he invented a version of the embarrassing-lunch story for publicity.", "invented_pr"),
            ((6,), "He said McNamara actually got the idea while riding a commuter train.", "commuter_train"),
            ((7,), "So the credit card revolution might have started with a business idea…", "business_idea"),
            ((8,), "and one seriously memorable marketing story!", "marketing_story"),
        ],
    },
    {
        "id": "06-evolution",
        "file": "06-evolution.mp3",
        "pre_gap": 0.28,
        "phrases": [
            ((0, 1, 2), "And that's how a little cardboard card helped change the way America pays.", "america_pays"),
            ((3,), "From cardboard", "evo_cardboard"),
            ((4,), "to plastic…", "evo_plastic"),
            ((5,), "to tapping your phone!", "evo_phone"),
            ((6, 7), "Next time you tap your card, remember:", "next_tap"),
            ((8, 9), "somewhere in history, a wallet became a legend.", "wallet_legend"),
            ((10,), "Subscribe to AnimationJsx for more ridiculous stories that changed the world!", "subscribe_jsx"),
        ],
    },
]

master = []
sections = []
beats = {}
words = []
cursor = 0.0

for clip in CLIPS:
    gap_n = int(round(clip["pre_gap"] * SR))
    master.extend([0] * gap_n)
    cursor = len(master) / SR

    pcm = decode_pcm(os.path.join(BASE, clip["file"]), tempo=VO_SPEED)
    isl = find_islands(pcm)
    if "trim_after_island" in clip:
        end_sec = isl[clip["trim_after_island"]][1] + 0.14
        end_idx = min(len(pcm), int(round(end_sec * SR)))
        pcm = pcm[:end_idx]
        fade = min(int(0.05 * SR), len(pcm))
        for k in range(fade):
            pcm[len(pcm) - fade + k] = int(pcm[len(pcm) - fade + k] * (1.0 - k / fade))
    sec_t0 = round(cursor, 3)

    for idx_tuple, text, bname in clip["phrases"]:
        a = isl[idx_tuple[0]][0]
        b = isl[idx_tuple[-1]][1]
        gt0 = round(cursor + a, 3)
        gt1 = round(cursor + b, 3)
        beats[bname] = {"t0": gt0, "t1": gt1, "section": clip["id"], "text": text}

        toks = text.split()
        weights = [syl(tok) for tok in toks]
        tot_w = sum(weights) or 1
        span = max(0.10, gt1 - gt0)
        acc = 0.0
        for tok, w in zip(toks, weights):
            wt0 = round(gt0 + (acc / tot_w) * span, 3)
            acc += w
            wt1 = round(gt0 + (acc / tot_w) * span, 3)
            words.append({"w": tok, "t0": wt0, "t1": wt1, "beat": bname})

    master.extend(pcm)
    sec_t1 = round(len(master) / SR, 3)
    sections.append({"id": clip["id"], "t0": sec_t0, "t1": sec_t1})

# Crisp 2.1s outro tail for AnimationJsx end-card & upbeat sting
master.extend([0] * int(round(2.1 * SR)))
total_dur = round(len(master) / SR, 3)

wav_path = os.path.join(BASE, "vo-master.wav")
with wave.open(wav_path, "wb") as wf:
    wf.setnchannels(1)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    wf.writeframes(struct.pack("<" + "h" * len(master), *master))

with open(os.path.join(BASE, "words.json"), "w") as f:
    json.dump(words, f, indent=2)

timeline = {
    "title": "The Man Who Forgot His Wallet and Helped Create Credit Cards",
    "channel": "AnimationJsx",
    "fps": 30,
    "voSpeed": VO_SPEED,
    "duration": total_dur,
    "sections": sections,
    "beats": beats,
}
with open(os.path.join(BASE, "timeline.json"), "w") as f:
    json.dump(timeline, f, indent=2)

print(f"Built vo-master.wav ({total_dur:.3f}s @ {VO_SPEED}x), {len(words)} words, {len(beats)} beats, {len(sections)} sections")
for s in sections:
    print(f"  {s['id']:18s}: {s['t0']:6.2f}s -> {s['t1']:6.2f}s")
