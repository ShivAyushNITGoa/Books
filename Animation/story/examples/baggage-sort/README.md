# Baggage sorting — remake with voiceover

A new 9:16 story-v1 remake of the airport baggage-sorting explainer. **Voiceover is part of the production plan**, not an optional silent cut.

## Files
- `story.json`: six authored scenes. Each scene contains its own English `narration` field; this is the source of truth for scene voiceover.
- `voiceover.txt`: the complete narration script, aligned one-to-one with the six scenes.

## Visual sequence
1. Check-in and bag-tag hook.
2. Barcode / RFID identification on a conveyor.
3. Automated sorting hall with diverter branches.
4. Security screening and manual exception handling.
5. Destination grouping and cart loading.
6. Aircraft loading and baggage-claim payoff.

## Voiceover
The story pipeline's `prepare` stage synthesizes English narration locally with eSpeak NG when scene-specific audio files are not supplied. It measures the resulting speech clips and uses those measured lengths to time the scenes and captions. This produces a basic synthetic English VO track; it is not the original narrator's recording or a voice clone.

For a polished release, replace the generated speech with a recorded or properly licensed narrator take, then run prepare and render again. Do not describe the generated draft as the original VO.

## Build and delivery status
The story and VO script are authored in this folder. **The MP4 and synthesized narration audio have not yet been rendered in this GitHub workspace.** From `Animation/story/`, follow the CLI workflow in `FORMAT.md` and `BLUEPRINT.md`: validate, prepare (which generates the VO), preview, render a low-resolution full animatic, inspect audio/video/captions, then export the final MP4.
