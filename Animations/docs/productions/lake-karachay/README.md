# Lake Karachay — A Buried Legacy

## Active review: continuous-camera revision 04, VO at 1.10× original

[Camera revision 04](camera-revision-04.md) fixes repeated mid-key easing stops and camera resets at connected scene boundaries. Six absolute-frame tracks connect 13 same-plate joins, with C1 pan/log-zoom elsewhere. Fresh all-frame, rendered-camera and full playback checks passed. Audio and shot times are unchanged.

[Sound-design revision 03](sound-design-revision-03.md) adds 23 original, restrained wind/water/industrial/construction effects with independent level and narration-only comparison. The full real-time playback and sound-output checks passed. Visual detail revision 02 and the VO are unchanged.

[Detail revision 02](detail-revision-02.md) adds material construction across all 30 shots and four closer detail camera moves, with fresh 2,856-frame inspection and narrated playback checks. The full direction board has updated keyframes and per-shot detail notes. Narration, script and shot timings are unchanged.

The same previously selected masculine synthetic speaker, **voice-03**, narrates the full 25-paragraph user script. Bracketed performance cues are not spoken. Original generated clips and the original 104.68-second assembly are preserved. The active version is processed **directly from that original assembly with `atempo=1.10`**, not by slowing the 1.20× file or compounding speeds. Pitch is preserved; no extra gain or normalization is applied.

Active duration: **95.176958 seconds**, 4,568,494 samples per channel at 48 kHz stereo, **2,856 frames at 30 fps**, 540 × 960 vertical. The previous 1.20× files remain historical. Browser playback stays at 1× because the speed change is baked into the active audio.

## Open the live preview

```sh
node Animations/tools/animations.mjs serve projects/lake-karachay --port 3338
```

The root is a narrated live Canvas preview, not a rendered video. Press **Play VO + visuals**. Shot queue, waveform seek, pause/restart, independent listening volume, current camera monitor and a linked full direction board are available. Mobile layout is supported. `/?capture=1` retains the strict native inspection/capture entrypoint without starting audio.

## Visual and camera design

30 original vector shots span 12 sequences. Each shot has camera samples, action description, framing, transition intent, script anchor and factual caution. Connected same-plate shots share an absolute-frame camera track; independent compositions use continuous-velocity pan/log-zoom interpolation. The board at `/direction.html` contains all numeric camera tracks plus 30 actual runtime keyframes. The delivery directory has a 30-shot overview; 90 runtime study captures are local in `review/captures/`.

The visual language is layered cinematic 2D: ordinary dark water, foreground reeds, industrial pipe racks, sediment cutaways, visibly qualified historical instruments, a 1967 rewind, windborne sediment transport, hollow concrete blocks and persistent contamination outside the covered source. See [director's treatment](directors-treatment.md) and [source qualifications](source-qualifications.md).

## Honesty and scope

No ASR/acoustic model was downloaded. Quiet intervals are measured from PCM, but their sentence associations and shot subdivisions remain editorial estimates. Three known generated-clip assembly boundaries constrain the fit; there are **no fabricated word timings or human approvals**. The manifest's production `voice` / `words` remain null rather than representing the preview as an approved narrated render.

The latest sound-design pass adds scene-linked effects; the narration stays separate and unchanged. No music is added. No video encoding has started. Source-bound audio hashes and local runtime checks are preparation evidence, not listening/factual/rights or final production approval.
