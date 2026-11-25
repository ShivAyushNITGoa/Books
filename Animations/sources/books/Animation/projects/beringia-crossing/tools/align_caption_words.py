#!/usr/bin/env python3
"""Align the exact transcript to the FINAL 1.15x narration waveform.

PocketSphinx acoustic forced alignment, 10 ms frame precision. Produces
delivery/captions-word-timed.json with per-word and per-caption timings.
No word rewriting, no audio changes. Segments where alignment fails fall
back to even distribution across the segment duration.
"""
import hashlib, json, re, subprocess
from pathlib import Path
from pocketsphinx import Decoder

P = Path(__file__).resolve().parents[1]
ENCODER = "/home/user/Books/Animation/output/install-check/node_modules/ffmpeg-static/ffmpeg"

# Proper nouns and number/compound tokens: align as a single display token.
PRONUNCIATIONS = {
    'beringia': 'B EH R IH N JH IY AH',
    'clovis': 'K L OW V IH S',
    'laurentide': 'L AO R AH N T AY D',
    'cordilleran': 'K AO R D IH L Y EH R AH N',
    'twenty': 'T W EY N T IY', 'thousand': 'TH AH W AH N D',
    'hundred': 'HH AH N D R AH D', 'metres': 'M IY T ER Z',
    'meters': 'M IY T ER Z', 'ice': 'AY S', 'age': 'EY JH',
    'million': 'M IH L Y AH N', 'eight': 'EY T', 'nine': 'N AY N',
    'zero': 'Z IH R OW', 'one': 'W AH N', 'two': 'T UW',
    'three': 'TH R IY', 'four': 'F AO R', 'five': 'F AY V',
    'six': 'S IH K S', 'seven': 'S EH V AH N',
}

def split_words(text):
    """Split text into display words, keeping hyphenated compounds as single
    display units but tokenizing them for alignment."""
    return text.split()

def token(w):
    return re.sub(r"[^a-z0-9']", "", w.lower())

def fallback_segment(seg, display, words, word_index, captions):
    """Even distribution of words across the segment duration."""
    seg_dur = seg["end"] - seg["start"]
    step = seg_dur / len(display)
    for i, w in enumerate(display):
        words.append({"text": w, "start": round(seg["start"] + i * step, 6),
                      "end": round(seg["start"] + (i + 1) * step, 6), "index": word_index})
        word_index += 1
    captions.append({"text": seg["text"], "start": seg["start"],
                     "displayEnd": seg["end"]})
    return word_index

def main():
    n = json.loads((P / "narration.json").read_text())
    words = []
    captions = []
    word_index = 0
    for seg in n["segments"]:
        display = split_words(seg["text"])
        normalized = [token(w) for w in display]
        decoder = Decoder(lm=None, loglevel="ERROR", samprate=16000)
        # Register any unknown tokens with the decoder.
        for key in dict.fromkeys(normalized):
            if not key:
                continue
            if decoder.lookup_word(key):
                continue
            expansion = PRONUNCIATIONS.get(key, key)
            if expansion == expansion.upper():
                phones = expansion
            else:
                phones = " ".join(p for p in (decoder.lookup_word(w) for w in expansion.split()) if p) or expansion
            try:
                decoder.add_word(key, phones, False)
            except Exception:
                pass
        # set_align_text can fail if a token couldn't be registered.
        try:
            decoder.set_align_text(" ".join(normalized))
        except Exception as e:
            print(f"FALLBACK: seg {seg['index']} ({seg['id']}) — set_align_text failed: {e}")
            word_index = fallback_segment(seg, display, words, word_index, captions)
            continue
        raw = subprocess.check_output([ENCODER, "-v", "error", "-ss", str(seg["start"]),
            "-i", str(P / "delivery/narration-voice.mp3"),
            "-t", str(seg["end"] - seg["start"]), "-ar", "16000", "-ac", "1", "-f", "s16le", "-"])
        decoder.start_utt()
        decoder.process_raw(raw, full_utt=True)
        decoder.end_utt()
        raw_segs = decoder.seg()
        if not raw_segs:
            print(f"FALLBACK: seg {seg['index']} ({seg['id']}) — no alignment result")
            word_index = fallback_segment(seg, display, words, word_index, captions)
            continue
        aligned = [s for s in raw_segs if not s.word.startswith("<")]
        actual = [re.sub(r"\(\d+\)$", "", s.word) for s in aligned]
        if actual != normalized or len(actual) != len(normalized):
            print(f"FALLBACK: seg {seg['index']} ({seg['id']}) — token mismatch {len(actual)} vs {len(normalized)}")
            word_index = fallback_segment(seg, display, words, word_index, captions)
            continue
        for text, s in zip(display, aligned):
            words.append({"text": text, "start": round(seg["start"] + s.start_frame * .01, 6),
                          "end": round(seg["start"] + (s.end_frame + 1) * .01, 6), "index": word_index})
            word_index += 1
        captions.append({"text": seg["text"], "start": seg["start"],
                         "displayEnd": seg["end"]})

    # Build caption-level word ranges (recompute wordStart/wordEnd per caption).
    out_captions = []
    idx = 0
    for cap in captions:
        wcount = len(cap["text"].split())
        cap["wordStart"] = idx
        cap["wordEnd"] = idx + wcount - 1
        idx += wcount
        out_captions.append(cap)

    out = {"words": words, "captions": out_captions,
           "narrationSha256": n["voiceoverSha256"]}
    (P / "delivery/captions-word-timed.json").write_text(json.dumps(out, indent=2) + "\n")
    print(f"words: {len(words)}  captions: {len(out_captions)}  sha256: {n['voiceoverSha256'][:16]}…")

if __name__ == "__main__":
    main()
