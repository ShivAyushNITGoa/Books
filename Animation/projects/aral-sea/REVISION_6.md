# Revision 6 — slower speed and smooth camera motion

Revision 6 answers the follow-up direction on top of revision 5: reduce the
camera speed further (**not too fast**) and make the camera **movement/motion
smooth**. Narration, spoken words, the five fixed comparison anchors and the
protected Carrington/originals/other projects are unchanged.

## 1. Reduced speed

- `direction/timeline.js`: `SPEED_SCALE` reduced `0.6 → 0.4`, shrinking each
  authored corridor's one-way travel further toward its midpoint.
  `MAX_SHOT_FRAMES` stays at 56 (max shot 2.333333 s at 24 fps).
- Measured average constant travel is now very calm — **~2.9× slower than
  revision 3**:
  - revision 3: min 2.77 / median 6.83 / max 12.42 units/s
  - revision 5: min 1.23 / median 2.92 / max 5.45 units/s
  - revision 6: min 0.82 / median 1.95 / max 3.64 units/s (non-comparison)
- Coverage unchanged: **151 shots / 23 scene setups**, 0 adjacent same-scene
  cuts, max 56 frames.

## 2. Smooth camera motion

- `direction/timeline.js` `cameraAt()`: replaced the hard constant-velocity
  ramp with a **monotonic smoothstep** ease (`u²(3−2u)`) applied to both the eye
  and the aim target. The camera now accelerates gently into each shot and
  decelerates out of it, so it never starts or stops abruptly.
- The smoothstep is strictly monotonic, so motion stays **directionally
  consistent — no pendulum reversal** (verified: 0 reversals across every axis
  of every non-comparison shot). Clean cuts between shots are preserved.
- This supersedes the earlier constant-velocity contract: the feel is now smooth
  and natural rather than a steady mechanical ramp, while remaining deterministic
  for arbitrary seeks.

## Verification

- `npm --prefix Animation test` — **95/95 PASS** (pacing, scene alternation,
  camera finiteness/speed, no-reversal smoothness, anchors, audio, captions).
- `tools/smoke-v2.mjs` — all **23 scenes** build with 0 issues.
- `tools/browser-check.mjs` — **543 sampled states, 0 errors, 0 issues,
  success:true**, max shot 2.333333 s, word alignment exact (893 words /
  144 phrases).

No full video export has started; the live preview is the review gate.
