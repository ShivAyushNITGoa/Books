# अनुपस्थिति में कीमत — revised visual and audio direction

## Delivered vs planned
- Newly generated full narration from `script-hi.txt`, using the previously selected voice. Four clips joined in order and processed once with FFmpeg `atempo=1.15`, preserving pitch. Deliverable: `audio/absence_revised_vo/absence_revised_full_1.15x.mp3` (workspace root), 2:13.71, 24 kHz mono MP3. Full decode completed; measured mean −20.3 dBFS and sample peak −2.5 dBFS. SHA-256: `696e91fefee94b6e6834c0399f7a8717c37735ebb79999d1b5b038e72c012225`.
- Narration contains the supplied script, without the editorial headings. Sound effects below are a plan only; the delivered MP3 has no effects or music. There is no rendered video yet. The audio has not been manually checked against the transcript, and the scene timings are not word-aligned.
- Clip start boundaries after speed change are approximately 0:00, 0:24, 0:55, 1:29; final file ends at 2:13.71. Intra-clip shot timings below are rough editorial estimates, not measured speech alignment. Listen and map the actual words before production.
- At 2:13.71 the audio is below three minutes but exceeds the former 1–2-minute preference. The current explicit 1.15× instruction is respected; no script was intentionally cut to force 2 minutes.

## Reference analysis and implementation direction
We inspected representative frames from the provided vertical `Why Perfect Railroads Don't Work.mp4` including `output/railroad-reference/detail-002.jpg`, `detail-006.jpg` and `detail-011.jpg`, plus the previously recorded character/camera analysis in `Animation/references/dario-character-camera/ANALYSIS.md`. This is not a claim of complete frame-by-frame inspection of the railroad video or an audio/sound-design audit.

Observed in railroad samples: strong foreground/middle/background depth and contrasting saturated warm and cool environments; wide establishing shots with a clear subject; close prop inserts such as measuring equipment; multilayer platforms that create depth; simplified recognizable figures; and short readable, high-contrast text. Earlier inspection noted rapid camera moves between viewpoints followed by holds. We cannot infer the reference's software, rig or sound mix from stills. Translate these characteristics into original relationship-themed sets rather than copying its railroad props or likeness.

- **Characters:** consistent, non-realistic, dimensionally lit stylized 2.5D/3D stickfigures with rounded head/body volumes, thin joined limbs, hands, grounded shoes and attached expressions. Use code-generated Three.js/HTML/JS. No flat whole-human cutouts or photorealistic humans. Design both characters with distinguishable silhouettes, repeatable face rig and front/profile/rear views.
- **Cameras:** independently animate eye and target, foreground parallax and purposeful cuts/transfers into held shots. Change viewpoint, scale and side when narratively useful; avoid constant orbit, identical layouts and center-pinned subjects. No physical or projected overlap of hands, bodies and props. Establish each setting before moving close.
- **World:** build genuinely separate apartment, street/bus stop, café, visual-research gallery, library, park and rooftop/garden. Distinct palettes, lighting, scenery, depth and props. Stylized Indian-context cues may be used without treating all Indian relationships alike.
- **Text:** short Hindi editorial key phrases, large and legible with safe margins, not unverified word-by-word captions. Keep text away from faces and phone details. Use Devanagari-capable font.
- **Output target:** portrait 1440×2560, 30 fps. Benchmark and inspect representative full-resolution frames and transitions before the full render. Do not reduce format or effects merely to shorten rendering.

## Scientific and ethical note
The submitted narration states that distance will lead the other person to seek or value someone, and applies the scarcity effect directly to relationships. Those are not guaranteed outcomes. Research on scarcity cues includes experiments on products; a product result alone does not establish a causal rule for people's feelings in all relationships. A 1975 cookie study and a meta-analysis of product-scarcity cues are summarized at https://theuxologist.com/ingredients/scarcity-principle . In the visuals, do not present a particular response as inevitable or suggest deliberately withholding attention as a tactic. The script also explicitly discourages ignoring or manipulating others and highlights mutual respect. Preserve the user's words; agree with the user before changing the narration if they want stronger scientific qualification.

## Storyboard — approximate timings only

| Approx. time | Narration beat | Scene / dynamic camera / acting | SFX, below narration |
|---|---|---|---|
| 0:00–0:06 | Title: absence and perceived value | Evening apartment; protagonist looks at phone. Camera travels from unread message to worried face and settles. Show “कद्र?” rather than a numerical price on a person. | Gentle phone tap, subdued room tone |
| 0:06–0:12 | Step back from someone taking presence for granted | Cut to café: protagonist and friend sit across a table; protagonist makes space for their own plans. 3/4 angle, connected hand/phone. | Light chair/cup movement |
| 0:12–0:18 | Message and busy time | Friend notices a delayed reply; cross-cut to protagonist busy in a sunlit work room. Question-mark treatment avoids asserting what the other person feels. | One quiet notification, pencil |
| 0:18–0:24 | Why the change? | Transition to abstract split perspective: presence vs absence as an open question. Wide shot pulls toward the question mark, hold. | Short soft transition; leave question mostly quiet |
| 0:24–0:31 | Scarcity Effect | Distinct conceptual gallery; two shelves show abundant and fewer identical objects. Camera drops to item level. Labels “अधिक” and “कम”. This is an illustration, not a study reenactment. | Light wooden taps |
| 0:31–0:39 | Availability and attention | Shelf quantity changes; gaze shifts. Hold on uncertain comparison rather than a guaranteed relationship equation. | Soft object slide |
| 0:39–0:47 | Always available; listening and initiating | Daytime bus stop and separate friend’s living room; protagonist receives repeated calls, then listens. Show time passing through visible environmental changes. | Quiet phone buzz, faint street ambience |
| 0:47–0:55 | Reduced availability | Library: protagonist continues their work instead of instantly taking another call; cut to friend noticing a quiet phone, with no claim of certainty. | Page turn, soft vibration |
| 0:55–1:03 | Missing vs valuing | Conceptual gallery with two doors: “याद करना” and “कद्र करना”. The camera moves laterally between them and holds. | Two soft door clicks |
| 1:03–1:11 | Missing convenience; attention, help, time | Three visual inserts in different areas: listening to friend, lending an umbrella, marking time on a calendar. Avoid depicting friend as inherently bad. | Umbrella click, paper shuffle |
| 1:11–1:20 | Look at actions over words | Different café table: a message appears, then character listens as protagonist speaks. Reverse angle after a held expression. | Soft phone tap, cup placement |
| 1:20–1:29 | Feelings, boundaries and reciprocity | Park bench then close calendar: the two respectfully agree on a meeting time, with an alternative unscheduled request. Frame as a question, not proof of motives. | Outdoor ambience, pencil tap |
| 1:29–1:37 | Do not ignore or deliberately withdraw | Abstract space: crossed-out timer and deliberately ignored message. Cut to protagonist communicating a clear, calm boundary. | Restrained tick then quiet |
| 1:37–1:45 | Time is not an unlimited obligation | At home desk, protagonist closes a calendar and chooses an available time. Hands remain physically connected to props. | Notebook shut, pencil |
| 1:45–1:53 | Priorities, work, peace | Three far-separated places: workshop, open walking path and quiet reading corner. Fast motivated transfers, a short hold on each. | Tool click, footsteps, page turn |
| 1:53–2:00 | Effort from both sides | Rooftop garden: two people move a small planter together, then relax at an appropriate distance. | Gentle planter set-down, leaves |
| 2:00–2:07 | Worth not determined by who misses you | Protagonist alone in bright park, calmly engaged in their own activity; no rejection or sad isolation framing. | Faint birds, breeze |
| 2:07–2:13.71 | Question and loop | Return to opening apartment camera position and phone, same silhouette and color. End on a natural pause linking back to the opening. | Familiar soft phone tap, no musical sting |

## Sound and quality plan
- No music unless requested. Record or synthesize original low-volume, motivated effects; vary them by environment. Target effects initially approximately 12–18 dB below narration and use short fades; check intelligibility by listening and meter, not volume targets alone. Leave space for the final question.
- Inspect four generated clip joins and verify the entire VO against the supplied words before editing; matching the input text alone does not guarantee pronunciation or transcription accuracy. Adjust shot boundaries to speech, not to this table.
- Preview a short moving sample of character acting and camera transfers, then inspect full-size stills, hands/props, caption placement, transitions and a native 2K benchmark. Validate final frame count, decode, loudness, clip peaks and browser errors after rendering. Do not call approximate scenes word-synchronized.
