# Absence and perceived value — Hindi VO and video plan

This project contains the user-supplied spoken script (`script-hi.txt`) and an initial visual/sound plan (`scene-plan.md`). No video has been rendered; scene times are approximate, not word-aligned.

The previously selected voice was used for the opening demo and six sequential clips. The full 1.2× narration was 3:22.60. On the user's request to keep the audio under three minutes, the same six original clips were concatenated and processed at 1.38×; the resulting full narration is 2:56.17. Both are VO only, without effects or music. The suggested SFX are a future video production plan.

Generated audio is stored as release assets, outside Git history:
- [Full VO, under three minutes](https://github.com/ShivAyushNITGoa/Books/releases/download/absence-hindi-vo/absence_full_vo_under_3min.mp3)
- [All audio files: demo, six original clips, 1.2× and 1.38× versions](https://github.com/ShivAyushNITGoa/Books/releases/download/absence-hindi-vo/absence-hindi-vo-all.zip)

## Reproduce the final VO

Unzip the audio archive and run FFmpeg from the extracted archive directory:

```sh
ffmpeg -i absence_vo/01.mp3 -i absence_vo/02.mp3 -i absence_vo/03.mp3 \
  -i absence_vo/04.mp3 -i absence_vo/05.mp3 -i absence_vo/06.mp3 \
  -filter_complex '[0:a][1:a][2:a][3:a][4:a][5:a]concat=n=6:v=0:a=1,atempo=1.38[a]' \
  -map '[a]' -codec:a libmp3lame -b:a 192k absence_full_vo_under_3min.mp3
```

The resulting file duration and encoding can vary slightly across FFmpeg builds. The delivered file was decoded and measured but not manually checked word by word; the plan explicitly notes that interpersonal scarcity claims require qualification.
