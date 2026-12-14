#!/usr/bin/env python3
"""Sound design pass for petrol-nozzle: SFX from picture cues, laid under the
supplied voice at >=16 dB (integrated), mixed to delivery/mix.{wav,flac}.

All sounds are synthesized (sfx_lib / dsp from the studio engine, MIT) — no
samples, no downloads. Cue times follow THIS film's picture (see DIRECTION.md
pass 4). Deterministic: fixed seeds per cue.
"""
import json
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent            # projects/petrol-nozzle/tools
PROJ = HERE.parent                                # projects/petrol-nozzle
BOOKS = PROJ.parents[2]                           # repo root (…/Books)
ANIM = BOOKS / "Animations"                       # engine/tools/venv live here
LIB = ANIM / "sources/studio/engine/audio"
sys.path.insert(0, str(LIB))

import numpy as np
import dsp as D
import sfx_lib as S

SR = D.SR
DUR = 86.7
N = D.ns(DUR)
FFMPEG = next((ANIM / ".venv/lib/python3.11/site-packages/imageio_ffmpeg/binaries").glob("ffmpeg-*"))

# ---------------------------------------------------------------- cue sheet
# t, sound, opts, level(dB rel. voice), why  — beds use span seconds in opts['dur']
EVENTS = [
    (0.35, "birds", {"n": 3}, -25, "daylight chirps over the question"),
    (1.95, "paper_flutter", {"dur": 1.4}, -13, "pigeon bursts across the opening dive"),
    (3.30, "camera_beep", {"n": 3}, -14, "signal rings ping at the car"),
    (5.10, "knock", {"n": 1}, -11, "filler flap pops open"),
    (6.10, "tap", {"n": 1}, -13, "cap tinkers on its tether"),
    (7.27, "boing", {}, -12, "comedic reject: NOPE!"),
    (7.34, "stamp", {}, -11, "red X slams onto the car"),
    (7.95, "whoosh", {"dur": 0.7}, -15, "lens whip to the nozzle"),
    (11.46, "ding", {}, -13, "the sensing hole reveal"),
    (15.89, "whoosh_soft", {}, -19, "outlet pulse blooms"),
    (21.50, "whoosh_soft", {}, -17, "sweep runs the passage"),
    (24.49, "mech_click", {"bright": 1.1}, -7, "first satisfying click"),
    (31.18, "pressure_shift", {}, -12, "venturi low pressure"),
    (32.70, "whoosh", {"dur": 0.8}, -15, "dip to the throat"),
    (36.80, "air_suck", {}, -14, "air drawn through the passage"),
    (46.24, "whoosh_soft", {}, -19, "fuel rises in the riser"),
    (47.90, "whoosh_soft", {}, -18, "crane up over the tank"),
    (47.95, "liquid_glug", {}, -13, "fuel burbles over the tiny opening"),
    (48.33, "thud", {}, -12, "cover word — muffled"),
    (49.15, "air_cut", {}, -13, "airflow gets blocked"),
    (54.12, "pressure_shift", {}, -9, "the big pressure push"),
    (54.55, "spring_set", {}, -13, "diaphragm moves"),
    (59.84, "latch_snap", {}, -9, "latch releases the trigger"),
    (62.40, "valve_thunk", {}, -10, "valve closes"),
    (64.189, "mech_click", {"bright": 1.2}, -4, "THE click — strongest moment"),
    (65.54, "thud", {}, -11, "pump stops"),
    (65.72, "camera_beep", {"n": 2}, -16, "STOPPED display beeps"),
    (70.08, "mech_click", {}, -9, "sensor callback in the demo"),
    (74.00, "whoosh_soft", {}, -19, "crane out home"),
    (78.50, "ding", {}, -13, "clever engineering"),
    (79.30, "birds", {"n": 2}, -25, "closing daylight chirps"),
    (86.00, "ding", {}, -16, "final tag on 'the opening!'"),
]

BEDS = [
    (0.0, "station", 15.4, -20, "forecourt ambience"),

    (15.4, "fuel", 11.6, -20, "fuel flowing"),
    (27.0, "airflow", 9.7, -19, "venturi region"),
    (36.7, "airflow", 8.5, -21, "narration 'draw air through the passage' — hear the suction"),
    (45.2, "fuel", 8.9, -20, "riser climbing"),
    (54.1, "room", 7.6, -27, "interior mechanism tone"),
    (61.7, "station", 5.0, -22, "valve/click continuity"),
    (66.7, "airflow", 5.0, -19, "demo window"),
    (71.7, "station", 15.0, -20, "return to the forecourt"),

]


def place(buf, x, t, gain_db):
    g = D.dbg(gain_db)
    i = D.ns(t)
    if x.ndim == 1:
        x = np.stack([x, x])
    a, b = max(0, i), min(buf.shape[-1], i + x.shape[1])
    if b > a:
        buf[:, a:b] += g * x[:, a - i:b - i]


def bed_fade(x, fin=0.6, fout=0.6):
    n = x.shape[-1]
    fi, fo = D.ns(fin), D.ns(fout)
    env = np.ones(n)
    env[:fi] = 0.5 - 0.5 * np.cos(np.pi * np.arange(fi) / max(1, fi))
    env[-fo:] = 0.5 + 0.5 * np.cos(np.pi * np.arange(fo) / max(1, fo))
    return x * env


def main():
    # ---- voice: resample 44.1k mono -> 48k stereo, pad to exactly DUR
    vo, sr = D.read_wav(str(PROJ / "delivery/voiceover.wav"))
    if sr != SR:
        from scipy import signal
        vo = signal.resample_poly(vo, SR, sr, axis=-1)
    vo = D.st(vo[0] if vo.shape[0] == 1 else vo)
    if vo.shape[1] < N:
        vo = np.pad(vo, ((0, 0), (0, N - vo.shape[1])))
    vo = vo[:, :N]
    I_vo = D.integrated(vo)
    M_vo = D.momentary_max(vo)
    print(f"voice: {I_vo:.1f} LUFS integrated, {M_vo:.1f} momentary max")

    # ---- sfx stem
    sfx = np.zeros((2, N))
    for t, name, opts, level, why in EVENTS:
        x = S.render(name, opts, seed=int(t * 97) + 7)
        # events: momentary peak sits `level` LU under the voice's peak
        m = D.momentary_max(x)
        gain = (M_vo + level) - m if np.isfinite(m) and m > -70 else level
        place(sfx, x, t, gain)
    for t, name, span, level, why in BEDS:
        x = S.render(name, seed=int(t * 31) + 3, dur=span)
        x = bed_fade(x, min(0.6, span / 3), min(0.6, span / 3))
        # beds: integrated loudness `level` LU relative to the voice
        bi = D.integrated(x)
        gain = (I_vo + level) - bi if np.isfinite(bi) else level
        place(sfx, x, t, gain)

    I_sfx = D.integrated(sfx)
    gap = I_vo - I_sfx
    print(f"sfx stem: {I_sfx:.1f} LUFS integrated -> {gap:.1f} LU under voice")
    if gap < 16.0:
        sfx *= D.dbg(-(16.5 - gap))
        I_sfx = D.integrated(sfx)
        gap = I_vo - I_sfx
        print(f"  rescaled: {I_sfx:.1f} LUFS -> {gap:.1f} LU under voice")

    # ---- mix, normalize to -14 LUFS, true-peak ceiling -1.5 dBTP
    mix = vo + sfx
    mix = mix * D.dbg(-14.0 - D.integrated(mix))
    # soft-knee ceiling instead of a global scale (keeps the mix at -14)
    ceil = D.dbg(-1.7)          # margin: interpolated true peak sits under -1.5
    thr = 0.78 * ceil
    a = ceil - thr
    over = np.abs(mix) > thr
    mix[over] = np.sign(mix[over]) * (thr + a * np.tanh((np.abs(mix[over]) - thr) / a))
    tp = D.true_peak(mix)
    if tp > -1.5:
        mix = mix * D.dbg(-1.5 - tp)
    I_mix, TP, LRA = D.integrated(mix), D.true_peak(mix), D.lra(mix)
    print(f"mix: {I_mix:.1f} LUFS, true peak {TP:.1f} dBTP, LRA {LRA:.1f} LU")

    out = PROJ / "delivery"
    D.write_wav(str(out / "mix.wav"), mix, bits=24)
    subprocess.run([str(FFMPEG), "-y", "-loglevel", "error",
                    "-i", str(out / "mix.wav"), "-c:a", "flac",
                    str(out / "mix.flac")], check=True)
    # browser preview copy: AAC (~2 MB) so the live preview loads fast
    subprocess.run([str(FFMPEG), "-y", "-loglevel", "error",
                    "-i", str(out / "mix.wav"), "-c:a", "aac", "-b:a", "192k",
                    "-movflags", "+faststart", str(out / "mix.m4a")], check=True)
    (out / "sfx-cues.json").write_text(json.dumps(
        {"dur": DUR, "voice_lufs": round(I_vo, 1),
         "sfx_lufs": round(I_sfx, 1), "gap_lu": round(gap, 1),
         "mix_lufs": round(I_mix, 1), "true_peak_dbtp": round(TP, 1),
         "events": [{"t": t, "name": n, "opts": o, "level": lv, "why": w}
                    for t, n, o, lv, w in EVENTS],
         "beds": [{"t": t, "name": n, "span": s, "level": lv, "why": w}
                  for t, n, s, lv, w in BEDS]}, indent=1))
    print(f"wrote {out/'mix.wav'}, {out/'mix.flac'}, {out/'sfx-cues.json'}")


if __name__ == "__main__":
    main()
