# Revised Hindi narration — absence and perceived value

The revised supplied script is in `script-hi.txt`; `scene-plan.md` contains the storyboard, reference observations and planned effects. No video has yet been rendered. Storyboard timestamps are estimates, not verified word-aligned cues.

The previously selected voice was used to synthesize four sequential clips. They were joined and processed once with FFmpeg `atempo=1.15`; the resulting narration is 2:13.71. It contains no sound effects or music. The final audio decoded successfully, but has not been manually checked word by word against the script.

Generated audio is kept outside Git history as GitHub release assets:

- [Revised full Hindi VO, 1.15×](https://github.com/ShivAyushNITGoa/Books/releases/download/absence-hindi-vo/absence_revised_full_1.15x.mp3)
- [Four original source clips](https://github.com/ShivAyushNITGoa/Books/releases/download/absence-hindi-vo/absence-revised-source-clips.zip)

## Recreate the sped-up narration

Unzip the source clips and run from the extraction directory:

```sh
ffmpeg -i 01.mp3 -i 02.mp3 -i 03.mp3 -i 04.mp3 \
  -filter_complex '[0:a][1:a][2:a][3:a]concat=n=4:v=0:a=1,atempo=1.15[a]' \
  -map '[a]' -codec:a libmp3lame -b:a 192k absence_revised_full_1.15x.mp3
```

The original script asserts that absence changes the other person's behavior and applies product scarcity concepts to relationships. Those outcomes are not guaranteed; consult the qualifications in the visual plan.
