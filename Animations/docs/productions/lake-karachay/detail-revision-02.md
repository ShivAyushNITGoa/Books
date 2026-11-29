# Detail revision 02 — deeper material and camera direction

This pass answers “add more details deeply” for **Lake Karachay**, not the earlier Tunguska film. It adds original vector construction to every shot while preserving the selected voice, the **1.10× original-generated narration**, the exact script, all 30 shot boundaries and the 95.176958-second audio duration. No new audio, music, sound effects or video export is introduced.

## Visual construction

### Shoreline and exposure

- Broken, low-contrast water reflections and finer ripple fragments; an uneven damp-bank band rather than a flat strip.
- Faceted pebbles, individual grass tufts, articulated reed leaves and restrained seed-head highlights.
- Weathered warning sign paint, mounting bolts, a post highlight and a contact shadow.
- Boot seams, laces, sole/tread marks and ground contact. Empty boots remain an illustrative scale cue, not a portrayal of an injured historical individual.
- A mechanical clock crown, stepped bezel and readable quarter-hour positions. The incomplete exposure arc and conditional-risk labels remain; no precise death timer is added.

### Mayak and waste handling

- Roof vents, weather marks, service ladders, a catwalk rail and stack bands articulate the industrial silhouettes.
- Pipe-rack anchors and bolted circular flanges give pipes visible support and material contact; foreground fence details occupy a separate parallax plane.
- Vessel shell bands, support feet, ladder, a nonnumeric dial, a branch tube and an outlet flange enrich the storage/disposal comparison.
- The historical dose insert gains a housing seam, probe lead, ventilation slots and a knob. Its **5.6 Sv/h** display and every reported/historical/localized qualification remain unchanged. The extra hardware does not turn the drawing into authenticated measurement evidence.

### Sediment, drying and dust

- Fine interleaved sediment laminations, lenticular deposits, small grain scratches and deeper mineral seams replace a largely uniform mud fill.
- Small desiccated sediment plates, former-water marks, shore stones and intermittent particle wakes add material scale to the dry bed.
- The regional scene gains schematic field parcels, a minor road, roof/chimney/window marks and monitoring-style points, without identifying actual settlements or claiming a surveyed fallout map.
- **Transport now has a causal progression:** tracers travel outward from the lake toward stable target positions. Beyond the transport shot, those same targets persist, including after the source is covered. The cover never “cleans” previously deposited markers.

### Containment and persistence

- Arriving infill rocks have light facets and selected fine fractures.
- Hollow concrete blocks gain bevels, joint lips, chips and dry scratches; the hollow openings remain visible.
- The schematic cover gains rock/soil texture, sparse vegetation, a perimeter shoulder and an illustrated hollow course. These are explanatory construction details, **not an as-built cap or drainage specification**.
- The monitoring well gains head fittings, a small illustrative readout and screened-well ticks to connect surface stewardship to the retained subsurface material.
- The historical comparison now fades a translucent ordinary-water ghost over the retained sediment rather than only fading an outline. Waste below the cover stays visible.

## Camera changes

Timing is unchanged. Four three-key camera tracks move closer to the new material details:

| Shot | Subject | Previous end zoom | Current end zoom | Current end centre Y |
| --- | --- | ---: | ---: | ---: |
| 06A | Sediment grains and laminae | 1.23 | 1.50 | 0.61 |
| 08B | Wind-lifted sediment | 1.14 | 1.22 | 0.55 |
| 10A | Hollow-block joints | 1.14 | 1.28 | 0.52 |
| 11C | Retained waste below grade | 1.14 | 1.36 | 0.61 |

All moves remain deterministic planar 2D with bounded interpolation and plane-weighted parallax. Screen-fixed headings and safety qualifiers remain readable. No 3D orbit or camera shake is introduced.

## Direction board and evidence

`detail-direction.json` records a separate detail note for each of the 30 shots. The linked `/direction.html` board shows those notes, fresh actual-runtime keyframes, and all updated numeric camera keys. The contact sheet and all 90 runtime captures have been refreshed.

Checks completed:

- **9 project tests passed**, including persistent tracer targets, closer detail cameras and complete per-shot detail direction.
- All **2,856 frames** inspected in the actual native Canvas browser: **zero warning frames, zero failures**.
- All **30 midpoint seek-state/pixel comparisons** passed; **90 actual runtime captures** were regenerated.
- Maximum geometry complexity: **313 shapes/frame**, below the existing 500-shape limit. Baseline maximum was 266. Every shot has more authored geometry at its inspected midpoint; shape count alone is not a quality measure.
- Desktop/mobile narration checks passed, including real MP3 decode, all 30 shot seeks, rate guard, terminal frame, 30 loaded direction-board keyframes/notes, and no mobile overflow or external requests.
- A complete real-time playback visited all 30 shots and ended normally at frame 2855 in **95.395 wall seconds**. These clock/playback checks are not human listening acceptance, word alignment or a displayed-frame-rate guarantee.
- Active narration, original script and project timing hashes were verified unchanged against the previous delivered review.

Current summary: `Animations/deliveries/lake-karachay/detail-revision-02-status.json`. Earlier live-review evidence is preserved as `live-preview-status-detail-r1.json` rather than presented as current artwork evidence.

**Open the updated live preview on port 3338. No video export has started.** Factual/unit review, pronunciation/phrase listening, measured words and production approvals are still separate outstanding checks.
