#!/usr/bin/env python3
"""
Assembles the 6 VO clips into vo-master.wav with exact comedic pause splices,
computes speech-island-locked word timings (words.json), and exports a shared
timeline.json used by both the 9:16 cartoon renderer and the SFX/score engine.
"""
import json, math, os, re, struct, subprocess, wave

FF = "/home/user/.local/lib/python3.11/site-packages/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v9.0.2"
BASE = os.path.dirname(os.path.abspath(__file__))
SR = 44100
VO_SPEED = 1.1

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

# Each clip: filename, list of (island_indices_tuple, text, optional_tag), optional splice (local_time, extra_silence_s, gag_tag)
CLIPS = [
    {
        "id": "01-opening",
        "file": "01-opening.mp3",
        "pre_gap": 0.45,
        "splice": None,
        "phrases": [
            ((0,), "Imagine you're swimming peacefully in a river.", "swim"),
            ((1,), "Suddenly,", "suddenly"),
            ((2,), "a fish", "fish_appear"),
            ((3,), "gives you an electric shock!", "shock_build"),
            ((4,), "Zap!", "zap"),
            ((5,), "Your hair stands up.", "hair_up"),
            ((6,), "Your eyes pop out.", "eyes_pop"),
            ((7,), "Your brain starts buffering!", "buffering"),
            ((8,), "What just happened?", "what_happened"),
            ((9, 10), "Did someone throw a toaster into the river?", "toaster"),
            ((11,), "Nope!", "nope"),
            ((12,), "Meet the electric eel,", "meet_eel"),
            ((13,), "nature's swimming power outlet!", "power_outlet"),
            ((14,), "This fish doesn't need a charger,", "no_charger"),
            ((15,), "a power bank,", "no_powerbank"),
            ((16,), "or even a cable.", "no_cable"),
            ((17,), "It IS the charger!", "is_charger"),
        ],
    },
    {
        "id": "02-electrocytes",
        "file": "02-electrocytes.mp3",
        "pre_gap": 0.45,
        "splice": (28.08, 0.95, "marching_boom"),
        "phrases": [
            ((0,), "Inside the electric eel", "zoom_inside"),
            ((1, 2), "are special organs packed with thousands of tiny cells called electrocytes.", "electrocytes"),
            ((3, 4), "Think of each cell as a microscopic battery.", "sunglasses_cell"),
            ((5,), "Each cell produces a small electrical difference.", "small_diff"),
            ((6,), "But when the eel's brain sends a signal,", "brain_signal"),
            ((7,), "thousands of these cells activate almost together.", "activate_together"),
            ((8, 9), "Their electrical outputs combine to create a much stronger discharge!", "combine_discharge"),
            ((10,), "It's like connecting thousands of little batteries in a row.", "marching_band"),
            ((11,), "Basically, this fish has a built-in power supply.", "power_supply"),
            ((12,), "And you can't even ask it for the Wi-Fi password!", "wifi_joke"),
        ],
    },
    {
        "id": "03-hunting",
        "file": "03-hunting.mp3",
        "pre_gap": 0.45,
        "splice": (15.65, 1.05, "fish_exe"),
        "phrases": [
            ((0,), "When the eel activates its electric organs,", "organs_on"),
            ((1,), "electrical current spreads through the surrounding water.", "current_spread"),
            ((2,), "A nearby fish can be affected", "little_fish"),
            ((3,), "because the current interferes with its nerves and muscles.", "nerves_muscles"),
            ((4,), "And that can stun the fish,", "fish_stun"),
            ((5,), "making it easier for the electric eel to catch dinner.", "catch_dinner"),
            ((6, 7), "The electric eel casually swims over.", "eel_casually"),
            ((8,), "Dinner is served!", "dinner_served"),
            ((9,), "Imagine being a fish and losing a fight to something that looks like a wet extension cord!", "extension_cord"),
        ],
    },
    {
        "id": "04-settings",
        "file": "04-settings.mp3",
        "pre_gap": 0.45,
        "splice": None,
        "phrases": [
            ((0,), "But here's something interesting.", "interesting"),
            ((1,), "The electric eel doesn't always use its strongest discharge.", "not_strongest"),
            ((2, 3), "It can also produce weaker electrical signals to sense its surroundings and detect nearby objects.", "sonar_sense"),
            ((4,), "Some electrical signals are also used for communication.", "eel_chat"),
            ((5, 6), "So, it has something like different power settings!", "panel_enter"),
            ((7, 8), "LOW POWER: Who's there?", "mode_low"),
            ((9, 10), "HIGH POWER: BACK OFF!", "mode_high"),
            ((11, 12, 13), "DINNER MODE: You look delicious.", "mode_dinner"),
            ((14, 15), "Okay, those aren't the eel's actual settings.", "not_actual"),
            ((16,), "But you get the idea!", "get_idea"),
        ],
    },
    {
        "id": "05-lie",
        "file": "05-lie.mp3",
        "pre_gap": 0.45,
        "splice": None,
        "phrases": [
            ((0,), "And there's one more surprising fact.", "surprising_fact"),
            ((1,), "Despite being called an electric eel,", "called_eel"),
            ((2,), "it isn't actually a true eel!", "not_true_eel"),
            ((3,), "It's a type of knifefish.", "knifefish"),
            ((4,), "So it's electric.", "so_electric"),
            ((5,), "It's fish-shaped.", "fish_shaped"),
            ((6,), "And its name is technically misleading.", "misleading"),
            ((7,), "Nature really needs to update its naming department!", "naming_dept"),
        ],
    },
    {
        "id": "06-ending",
        "file": "06-ending.mp3",
        "pre_gap": 0.45,
        "splice": None,
        "phrases": [
            ((0, 1), "So, how does an electric eel produce electricity?", "recap_q"),
            ((2,), "It uses thousands of special cells called electrocytes.", "recap_cells"),
            ((3,), "Its nervous system activates them,", "recap_nerves"),
            ((4,), "and their tiny electrical outputs combine to create powerful electric discharges.", "recap_combine"),
            ((5,), "A living power station", "living_station"),
            ((6, 7), "that swims, hunts, and occasionally gives other fish the worst day of their lives!", "worst_day"),
            ((8,), "And remember,", "remember"),
            ((9,), "never ask an electric eel for a handshake.", "handshake"),
            ((10,), "Stay curious with Mr. Syn!", "mr_syn_outro"),
        ],
    },
]

OUTRO_TAIL = 2.65
master = []
words = []
beats = {}
sections = []

def shift_local(t, splice):
    if splice and t >= splice[0]:
        return t + splice[1]
    return t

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
    splice = (round(clip["splice"][0] * scale, 3), clip["splice"][1], clip["splice"][2]) if clip["splice"] else None

    if splice:
        sp_idx = int(round(splice[0] * SR))
        # Fade 10ms around splice to avoid any click
        fade = int(SR * 0.01)
        for k in range(fade):
            if sp_idx - 1 - k >= 0:
                samples[sp_idx - 1 - k] = int(samples[sp_idx - 1 - k] * (k / fade))
            if sp_idx + k < len(samples):
                samples[sp_idx + k] = int(samples[sp_idx + k] * (k / fade))
        sp_gap = [0] * int(round(splice[1] * SR))
        master.extend(samples[:sp_idx])
        gag_t0 = len(master) / SR
        master.extend(sp_gap)
        gag_t1 = len(master) / SR
        master.extend(samples[sp_idx:])
        beats[splice[2]] = {"t0": round(gag_t0, 3), "t1": round(gag_t1, 3)}
    else:
        master.extend(samples)

    clip_end = len(master) / SR
    sections.append({"id": clip["id"], "t0": round(clip_start, 3), "t1": round(clip_end, 3)})

    # Map phrases -> words locked to actual island boundaries
    for idxs, text, tag in clip["phrases"]:
        a_local = islands[idxs[0]][0]
        b_local = islands[idxs[-1]][1]
        a = round(clip_start + shift_local(a_local, splice), 3)
        b = round(clip_start + shift_local(b_local, splice), 3)
        beats[tag] = {"t0": a, "t1": b, "text": text}

        # Distribute words across the sub-islands proportional to syllable weights
        ws = text.split()
        # If multiple islands in one phrase, allocate words greedily to islands by time ratio
        sub_spans = [(clip_start + shift_local(islands[i][0], splice), clip_start + shift_local(islands[i][1], splice)) for i in idxs]
        total_sp = sum(e - s for s, e in sub_spans)
        weights = [syl(w) + (0.35 if w[-1] in ",;:—-" else 0.0) for w in ws]
        total_w = sum(weights)

        # Map cumulative word progress onto active speech time across sub_spans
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

# Save WAV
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
    print(f"  SECTION {s['id']:16s}: {s['t0']:6.2f}s -> {s['t1']:6.2f}s")
for k in ["zap", "buffering", "toaster", "meet_eel", "sunglasses_cell", "marching_band", "marching_boom", "fish_exe", "dinner_served", "panel_enter", "mode_low", "mode_high", "mode_dinner", "not_true_eel", "knifefish", "handshake", "mr_syn_outro"]:
    b = beats[k]
    print(f"  BEAT {k:16s}: {b['t0']:6.2f}s -> {b['t1']:6.2f}s")
