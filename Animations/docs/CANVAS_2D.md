# Native 2D vector lane

The first actual 2D production adapter is now implemented in `engine/canvas/`. It uses native Canvas, **not** a flattened dimensional character. The supported initial treatment is authored **minimal/technical vectors**, with English/Latin headings and circle, rectangle, line, bounded straight-segment paths/polygons and single-line text primitives. See [path/reveal/arrow authoring](CANVAS_PATHS.md). It is not a sketch brush, painterly simulator, rig importer, automatic diagram engine or general SVG/HTML renderer.

From `Animations/`:

```sh
npm run animations -- init my-vector-film --style canvas-2d
npm run animations -- validate projects/my-vector-film
npm run animations -- serve projects/my-vector-film --port 3333
npm run animations -- inspect projects/my-vector-film
# Select preview audio for THIS request; ask if unresolved.
npm run animations -- render projects/my-vector-film --audio silent
npm run animations -- qa projects/my-vector-film --preview --audio silent
```

`init` supplies a five-second, **unapproved technical demo**. Its script is empty, its voice/words null, and no approvals are created. Replace the topic, script, bible, action and storyboard before production review. Explicit [`migrate --draft`](MIGRATION.md) now also supports homogeneous Canvas/minimal-technical/English intents while preserving unresolved requirements. It refuses mixed renderers or unsupported choices rather than silently converting them.

## Author a scene

`film.js` exports `scene` with a required `#RRGGBB` opaque background and shots whose **IDs and integer boundaries exactly match** `project.json`:

```js
export const scene = {
  background: '#173f5f',
  shots: [{
    id: 'opening', startFrame: 0, endFrame: 150,
    frame(t, {frame, localTime}) {
      return [
        {id: 'disc', type: 'circle', subject: true,
         x: .5 + .2 * Math.sin(t), y: .5, r: .1, fill: '#2f9e9a'},
        {id: 'label', type: 'text', x: .5, y: .25,
         text: 'An authored title', size: .07, fill: '#f4c95d', align: 'center'}
      ];
    }
  }],
  audio: {events: [], beds: [], music: {on: false}}
};
```

`frame()` must return the same shape states for the same absolute time. Never advance a simulation by call count or accumulated delta. `localTime` is seconds since that shot's integer start. Root captures exactly `i/30` for `i` in `[0,durationFrames)`.

- Positions `x/y/x2/y2` are fractions of output width/height. Rect `w/h` scale by width/height; circle `r`, text `size`, and `lineWidth` scale by the **shorter side**. A circle stays circular across aspect ratios.
- Required fields: circle `x,y,r,fill`; rect `x,y,w,h,fill`; line `x,y,x2,y2,stroke`; text `x,y,text,size,fill`. Circle/rect may also set `stroke`/`lineWidth`. Line may set `lineWidth`; text may set `align: left|center|right`.
- Common fields: unique nonempty `id`, `type`, optional boolean `subject`, and `opacity` in `[0,1]`. Colors are explicit six-digit hex. There is no CSS URL/image/font evaluation in shape fields.
- Each frame allows at most **500 shapes**, at most **120 characters per text shape**, finite coordinate magnitudes at most 10 and positive extents at most 2. These bounds protect this small contract, not a measured high-complexity benchmark.
- Text uses the installed, awaited Poppins Latin font at weight 800. Font fallback, non-English coverage, shaping, line wrapping and responsive typography need separate work. The intent resolver blocks unsupported Canvas language/appearance selections rather than claiming they were implemented.
- Frame evaluation resets pixels and Canvas state before drawing. Output is opaque, JPEG capture uses one sample, and root encodes H.264/yuv420p. No alpha/HDR/wide-gamut/motion-blur export is certified.

## Inspection and sound

At least one visible `subject: true` shape is required per sampled/captured frame unless that manifest shot deliberately sets `allowNoMarks`. Nonfinite geometry, mismatched timelines and wholly offscreen subjects fail. Cropping generates warnings using vector/text bounds; this is not overlap, readability or causal-story acceptance. Geometry snapshots and actual captured pixels are compared after out-of-order seeking by the common host.

Optional `scene.audio` uses the existing procedural mixer cue contract: `events: [{t, name}]`, `beds: [{start,end,kind,...}]`, and `music`. Read the existing mixer/library before authoring cues; invalid names/times fail. No implicit Canvas ambience is added. Non-speech `soundtrack` requires actual nonempty sound. Narration/mix use the same real voice/corrected measured words as the Three lane, and measured captions use the common caption-card renderer. Current caption segmentation retains the existing English-centric limitations.

Shared required assets are readable at `/_assets/`; see [media policy](MEDIA.md). This initial shape vocabulary does **not** yet import images/audio clips into scene primitives. Browser media decode fixtures validate the mount, not an image-sequence renderer or external music importer.

Final renders still require all existing fresh ordered approvals and real voice/words. A silent or soundtrack preview does not authorize final/delivery and no default demo grants human acceptance.

## Executed evidence and limits

[Actual Canvas pipeline evidence](evidence/canvas-pipeline.json) records a two-shot **160×284, 30-frame** diagnostic:

- Six shot boundary/middle inspections, no scene warnings, actual same-browser seek-pixel equality.
- Encoded/decoded QA for silent, non-speech SFX, narration-only and full mix; synthetic tone explicitly **not speech**.
- Empty-soundtrack rejection preserving prior output; bad shot boundary, nonfinite shape, offscreen subject and missing subjects rejected.
- Final-render refusal without topic approval; no approval records created.
- Actual PNG decoding to known pixels and WAV decoding to 48 kHz/48,000 mono samples from the curated asset mount.

```sh
node tools/restricted-runtime.mjs tests/canvas-pipeline.mjs
```

The manifest allows the same even 160–3840 sides / 30 fps / ten-minute bounds as root dimensional projects. These are structural limits, **not** maximum-size/performance certification. No real narrated film, human listening, all-language shaping, subjective appearance, cross-driver pixel equality or creative reference acceptance is claimed by this test. Curved paths, brush/rig/import tooling, richer 2D authoring, workers and direct scene editing remain pending. A separate planning workbench already edits intent/shot declarations.
