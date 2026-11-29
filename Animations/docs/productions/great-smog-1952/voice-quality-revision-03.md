# Voice quality report and reversible processing comparison — revision 03

## User report

The user reported intermittent poor voice quality throughout the recording, not a specific timestamp. The active 1.10× MP3/master decoded cleanly and original generated clips had no clipped samples. These checks **do not establish good perceptual speech quality** or disprove the user's report. No listening approval or definitive cause has been claimed.

## Changes

The preview now defaults to an explicitly labelled **alternative processing, lossless** rendition. A **Compare narration** selector switches between it and the untouched previous MP3 at the current narration time. The user can compare both across the whole story rather than guess a timestamp. Switching while playing pauses, verifies/loads the selected source, preserves position, resumes playback and resynchronizes SFX. Both sources are gesture-controlled; there is no autoplay.

- Same original assembled `voice-03` recording and exact supplied script. **No speech was regenerated and no model was downloaded.**
- **1.10× from original**, applied once, pitch scale 1. No 1.20× retime, compounded speed-up or browser-rate change.
- Alternative uses the locally available Rubber Band FFmpeg filter instead of `atempo`: mixed transients, soft detector, laminar phase, standard window, smoothing on, formants preserved and channels together.
- The primary comparison playback is **lossless FLAC**, round-trip checked to match the new PCM master exactly. A 320 kbps MP3 derivative is available separately, but is not the primary preview source.
- All older generated clips, the original assembly, previous 1.10× master and previous MP3 are retained unchanged.
- No denoiser, EQ, compressor, loudness normalizer or limiter has been applied. This avoids attempting to remove speech texture by destructive filtering.
- The alternative is about 1.8 LU quieter than the previous rendition; loudness differences must not be mistaken for a quality diagnosis. User volume remains available. No loudness certification is claimed.

## Timeline and source integrity

The new processor emitted 6,544 fewer 48 kHz samples than the locked old master (0.1363333 seconds). Its last 40 ms were confirmed quiet; **terminal silence was padded**, not speech cut or the rest of the film retimed. The final new master has exactly 11,840,708 stereo frames, 246.6814167 seconds — matching the previous master. The unchanged film remains 7,401 frames at 30 fps. No shot boundary, camera path, story beat, SFX schedule or artwork was changed.

Ten-second broad-amplitude-envelope comparisons found a maximum best-lag of 0.00 seconds within a ±0.20-second search. This is only a coarse consistency diagnostic. It is not exact speech alignment, a proof of retained pronunciation or listening acceptance. The change from `atempo` to Rubber Band changes individual waveforms even at the same nominal rate.

Original clips are 24 kHz generated speech. Writing a 48 kHz master does not create missing high-frequency detail or improve the original voice model itself.

## Evidence

- `projects/great-smog-1952/review/mid-voice-quality-diagnostic.json`: original clip hashes, peaks, coarse levels and full-decode checks.
- `deliveries/great-smog-1952/voice-quality-comparison-r3.json`: exact processing, original/source hashes, duration handling, lossless round trip, loudness and envelope diagnostics.
- `projects/great-smog-1952/check-voice-comparison.mjs`: eight paused A/B switches at 18, 115, 145 and 230 seconds; preserved playback time; resume while playing; source hashes; mobile layout.
- Existing player, SFX and full real-time playback checks are rerun against the lossless source. Current results are in `review/` and summarized in `deliveries/great-smog-1952/voice-quality-revision-03-status.json` after completion.
- Native scene geometry is unchanged from the fully checked story revision 02. All-frame source/shape tests are rerun; the revision-02 browser geometry/capture evidence remains applicable to those identical visual sources and is identified as carried forward rather than freshly recaptured.

## Limits / next decision

**This is an alternative to audition, not a verified repair.** Different time stretching and removal of the MP3 playback stage may avoid some processing artifacts, but cannot fix poor pronunciation or inconsistent vocal timbre already present in the source recording. If the user still hears the problem in both versions, the next step is a fresh voice-03 take or takes with user listening review, not escalating denoising or pretending signal checks prove quality.

Live preview: https://3340-ioqi76dt2s4hvxhrk0z1b.e2b.app/?voice=compare-r3

The quality comparison remains an unencoded live review. No human listening approval, measured words or new video export is claimed.
