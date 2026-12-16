import subprocess, json, os, wave

FF = "/home/user/.local/lib/python3.11/site-packages/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v9.0.2"
ROOT = "/home/user/Books/dancing-plague-1518-vertical"
VO_DIR = os.path.join(ROOT, "vo")
SR = 44100

CLIPS = [
    ("01-endless", "01-endless.mp3", 0.28, [
        ("party_3days",  0.14,  4.22, "Imagine joining a dance party... and then realizing it has been going on for three days."),
        ("no_breaks",    4.62,  9.02, "No DJ break. No snack break. And apparently, no one can find the exit."),
        ("strasbourg",   9.52, 13.16, "That's the strange story of Strasbourg's dancing plague of 1518."),
    ]),
    ("02-woman", "02-woman.mp3", 0.20, [
        ("july_woman",   0.14,  3.02, "In July, records say a woman began dancing in the street."),
    ]),
    ("03-crowd", "03-crowd.mp3", 0.18, [
        ("dozens_join",  0.12,  2.76, "She kept going, and soon dozens of others joined."),
        ("hundreds",     3.28,  7.82, "Within weeks, accounts described hundreds of people dancing wildly through the city."),
    ]),
    ("04-serious", "04-serious.mp3", 0.22, [
        ("not_flashmob", 0.14,  2.20, "This wasn't a fun medieval flash mob."),
        ("collapsed",    2.58,  7.40, "Some dancers collapsed from exhaustion, and historical accounts report that some people died."),
        ("uncertain",    8.10, 12.10, "The exact number is uncertain, so be careful with dramatic claims online."),
    ]),
    ("05-curse", "05-curse.mp3", 0.22, [
        ("baffled",      0.14,  1.40, "The authorities were baffled."),
        ("st_vitus",     1.84,  7.64, "Many people at the time believed the dancing was a curse linked to Saint Vitus, who was associated with dancing illnesses."),
        ("what_caused",  7.98,  8.90, "So what caused it?"),
    ]),
    ("06-stress", "06-stress.mp3", 0.22, [
        ("psychogenic",  0.14,  3.40, "One leading modern explanation is mass psychogenic illness:"),
        ("hardship",     3.92, 11.52, "severe stress and shared beliefs may have helped trigger the outbreak in a population already facing famine, hardship, and an unusually hot summer."),
    ]),
    ("07-ergot", "07-ergot.mp3", 0.20, [
        ("ergot_grain",  0.08,  3.44, "Another theory blamed ergot, a fungus that can contaminate grain."),
        ("researchers",  3.82,  8.16, "But researchers point out that it doesn't neatly explain the symptoms or all similar outbreaks."),
        ("maddening",    8.50, 11.68, "And here's the maddening part: no one can prove the exact cause."),
    ]),
    ("08-shrine", "08-shrine.mp3", 0.22, [
        ("sept_shrine",  0.18,  5.90, "By September, authorities sent affected people to a shrine dedicated to Saint Vitus, and the outbreak faded."),
    ]),
    ("09-punchline", "09-punchline.mp3", 0.24, [
        ("stress_or",    0.20,  4.18, "So was it stress, belief, illness, or something else?"),
        ("dont_know",    4.70,  5.62, "We still don't know."),
        ("viral_trend",  6.14, 11.58, "But one thing is certain: this was one dance trend nobody wanted to go viral."),
        ("this_is_jsx", 12.02, 14.16, "This is AnimationJsx!"),
    ]),
]

pcm_chunks = []
sections = []
beats_map = {}
words_list = []
cursor = 0.0

for sec_id, fname, lead_gap, beat_defs in CLIPS:
    gap_n = int(round(lead_gap * SR))
    pcm_chunks.append(b"\x00\x00" * gap_n)
    cursor += gap_n / SR

    raw = subprocess.check_output([
        FF, "-hide_banner", "-loglevel", "error",
        "-i", os.path.join(VO_DIR, fname),
        "-af", "atempo=1.1000",
        "-ac", "1", "-ar", str(SR), "-f", "s16le", "pipe:1"
    ])
    sec_t0 = cursor
    dur = (len(raw) // 2) / SR
    pcm_chunks.append(raw)
    cursor += dur
    sec_t1 = cursor

    sections.append({"id": sec_id, "t0": round(sec_t0, 3), "t1": round(sec_t1, 3)})

    for bid, b0, b1, text in beat_defs:
        t0 = round(sec_t0 + b0, 3)
        t1 = round(sec_t0 + b1, 3)
        beats_map[bid] = {"t0": t0, "t1": t1, "section": sec_id, "text": text}

        toks = text.split()
        weights = [max(2, len(w.strip(".,!?…—\"':"))) for w in toks]
        wsum = sum(weights)
        wt = t0
        span = max(0.15, t1 - t0)
        for tok, wt_val in zip(toks, weights):
            wd = span * (wt_val / wsum)
            words_list.append({
                "w": tok,
                "t0": round(wt, 3),
                "t1": round(wt + wd, 3),
                "beat": bid,
            })
            wt += wd

# Clean 2.0s medieval comedic outro tail
tail_n = int(round(2.00 * SR))
pcm_chunks.append(b"\x00\x00" * tail_n)
cursor += tail_n / SR

out_wav = os.path.join(VO_DIR, "vo-master.wav")
with wave.open(out_wav, "wb") as wf:
    wf.setnchannels(1)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    for c in pcm_chunks:
        wf.writeframes(c)

timeline = {
    "title": "The Dancing Plague of 1518 — Strasbourg",
    "channel": "AnimationJsx",
    "fps": 30,
    "voSpeed": 1.1,
    "duration": round(cursor, 3),
    "sections": sections,
    "beats": beats_map,
}
with open(os.path.join(VO_DIR, "timeline.json"), "w") as f:
    json.dump(timeline, f, indent=2)
with open(os.path.join(VO_DIR, "words.json"), "w") as f:
    json.dump(words_list, f, indent=2)

print(f"Built Dancing Plague 1518 VO master: {cursor:.2f}s ({len(sections)} scenes, {len(beats_map)} beats, {len(words_list)} words)")
for s in sections:
    print(f"  {s['id']:16s} {s['t0']:6.2f} -> {s['t1']:6.2f} ({s['t1']-s['t0']:.2f}s)")
