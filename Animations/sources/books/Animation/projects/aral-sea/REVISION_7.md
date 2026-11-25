# Revision 7 — scene-specific camera direction; no map rotation

Revision 7 answers two directed changes on top of revision 6: design a distinct
camera **movement/direction for each scene** instead of repeating a similar
pattern across the film, and **do not rotate the camera when showing the map**.
Narration, spoken words, the five fixed comparison anchors and the protected
Carrington/originals/other projects are unchanged.

## 1. Scene-specific camera movement/direction

`direction/lenses.js` was fully redesigned. Previously every scene used a similar
"drift down and in" corridor pattern, so the movement felt repeated across the
film. Now each scene has its own authored movement **type**, and its eight
corridors consistently embody that type:

| Scene | Designed movement |
|---|---|
| harbour | **Truck** — lateral slide along the waterfront, eye+aim parallel |
| wreck | **Arc** — orbit around the hull, aim locked on the wreck centre |
| irrigation | **Dolly-in** — push along the canal toward a fixed vanishing point |
| cotton | **Crane-rise** — eye rises over the fields, aim tracks |
| river | **Follow** — translate along the river bend |
| factory | **Dolly-in** — push along the production line toward a fixed point |
| village | **Walk** — low lateral stroll along the lane at human height |
| delta | **Dolly-out** — pull back from the dry channels, aim fixed |
| laboratory | **Dolly-in** — advance between the benches toward a fixed aim |
| home | **Interior drift** — eye slides along the room walls, aim on centre |
| dam | **Truck** — grand high lateral slide along the crest |
| spillway | **Crane-descend** — eye descends down the chute, aim fixed |
| fishing | **Follow** — low parallel translation at water level |
| orbit | **Arc + rise** — orbit the globe, aim fixed on the centre |
| lock | **Dolly-in** — push along the chamber toward a fixed aim |
| pan | **Truck** — lateral translation across the salt pans |
| ground-station | **Dolly-in** — approach the dish, aim fixed on the antenna |
| fish-market | **Truck** — lateral glide along the stalls |
| reed-bed | **Follow** — low drift through the reeds |
| canal-tree | **Dolly-in** — glide along the tree-lined canal |

So the movement vocabulary is deliberately varied (truck, arc, dolly-in,
dolly-out, crane-rise, crane-descend, follow, interior drift) rather than one
pattern repeated. Smooth eased motion and the slow pacing from revision 6 are
retained (`SPEED_SCALE=0.4`, monotonic smoothstep, 0 reversals).

## 2. No camera rotation on the map

- `map-detail` and `regional` corridors now use a **fixed aim** (`aim-in ==
  aim-out`) so the view direction never changes — the camera only dollies
  in/out (zoom) over the map. Verified: 8/8 corridors in each are fixed-aim,
  0 rotating.
- The five comparison `map` anchor shots remain fully static (fixed
  `MAP_CAMERA`), so every time the map is shown the camera does not rotate.

## Verification

- `npm --prefix Animation test` — **95/95 PASS** (pacing, scene alternation,
  camera finiteness/speed, no-reversal smoothness, anchors, audio, captions).
- Catalog self-check: 23 scenes all have lenses; 528 endpoint/midpoint safety
  checks (eye height > 2, eye–target distance > 2) all pass; 0 reversals.
- `tools/smoke-v2.mjs` — all **23 scenes** build with 0 issues.
- `tools/browser-check.mjs` — **543 sampled states, 0 errors, 0 issues,
  success:true**, max shot 2.333333 s, word alignment exact (893 words /
  144 phrases).

No full video export has started; the live preview is the review gate.
