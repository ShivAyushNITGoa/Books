# Character design — “From Beads to AI”

The film used to build every human from one tunic mannequin. People now come
from a small costume system in `src/film/chars.ts` (`makePerson`), so a figure
reads by **silhouette first, costume second, face third** — in that order,
because most shots see people from behind a desk, across a hall, or in a crowd.

## The system

`makePerson` options (all optional, legacy `tunic` still works):

- `outfit` — `ancient · artisan · earlyModern · regency · victorian ·
  industrial · formal · uniform · lab · cleanroom · casual · modern`.
  Drives torso profile, collar/lapel construction and default lower/sleeves.
- `top / bottom / under / accent` — garment colours (coat, trousers/skirt,
  shirt, tie/trim). `bottom` is what makes a suit stop looking like a robe.
- `lower` — `tunic · breeches · trousers · jeans · shorts · skirt · gown`,
  with period footwear (`sandals · shoes · boots · sneakers · heels`),
  stockings for breeches, and split sleeves (`short · rolled · long`) with cuffs.
- `hairStyle` — `short · sidePart · shoulder · long · bun · bob · ponytail ·
  curly · wig · receding`; `facialHair` — beard / short beard / moustache /
  goatee; hats — petasos, cap, flat cap, bowler, top hat, headband, scarf,
  cleanroom hood, headphones.
- `accessories` — belt & pouch, collar, cravat, tie, bow tie, waistcoat,
  lapels, buttons, pocket square, glasses, earrings, necklace, brooch, badge,
  watch, bracelet, scarf, shirt stripes, headphones.
- `build` (`slim · average · broad · petite`), `age` (elder lightens hair and
  stoops the idle head), `seed` (per-person idle phase). Idle now breathes,
  shifts weight, scans, and blinks; walk leans and stabilises the head.
- LOD 0 (crowds) keeps the costume silhouette and drops face jewellery,
  glasses and buttons, so the agora can still field ~40 walkers.

## The cast, era by era

| Era / world | Who | Design |
|---|---|---|
| Aegean sea & agora | sailors, merchant, customers, vendors, crowd | linen tunics with belts and sandals; merchant gets petasos, himation cloak and coin pouch; women in peplos-style skirts with bun, earrings, bracelet, necklace |
| Antikythera workshop | the craftsman | broad build, headband, rolled sleeves, tapered leather apron with straps, belt pouch |
| Mechanical hall | Napier, Pascal, Leibniz, Schickard | doublets and breeches with stockings and buckled shoes; Napier elder/receding with beard, Pascal young and slim with shoulder hair, Leibniz in a long white wig and cravat, Schickard bearded in green |
| Industrial hall | Jacquard weaver, engine workers | work shirts, waistcoats, trousers, flat caps, aprons, rolled sleeves, boots |
| Babbage & Ada | Babbage; Ada Lovelace | Babbage: charcoal regency tailcoat, waistcoat, cravat, pocket square, grey side-part. Ada: fitted violet Victorian bodice and full gown, centre-part bun, lace collar, necklace, brooch, earrings |
| Census office, 1890 | desk clerks, punch operator, senior clerk | shirt-and-waistcoat suits with narrow ties (one in four wears glasses), skirted blouse-and-apron punch operator, bowler hat and bow tie for the senior clerk |
| Electronic labs | Zuse; WREN operators; ENIAC programmers | Zuse in a slim suit and tie; WRENs in navy uniform skirts, service caps, ties and badges; ENIAC women in 1940s skirt/blouse silhouettes with bun/bob hair, the engineer in shirt, tie and glasses |
| Semiconductor studio | cleanroom staff | full bunny suits: hood, mask, visor, zip, coloured waist seal and chest stripe, gloves and boots — no skin or hair showing |
| Personal computers | Altair hobbyist, Apple II child & parent, IBM clerk, Macintosh user | bearded hobbyist in flannel and jeans; child in a striped tee, shorts and sneakers; parent in a bob and necklace; IBM suit with tie, glasses and badge; Mac user in black turtleneck, jeans and a rounded bob |
| Connected world | Tim Berners-Lee; data-centre technician | Tim: 1989 jacket, shirt, tie and glasses. Technician: modern polo, badge, headphones and watch |
| AI | imitation-game judge, Dartmouth six, perceptron researcher, AI-winter researcher, generative-AI user | 1950 suit and glasses for the judge; six distinct Dartmouth suits (receding/short/side-part hair, elder statesmen, varied ties); white lab coat, tie and glasses at the perceptron; heavy coat, flat cap and scarf in the AI winter; modern hoodie, jeans, ponytail and headphones for the generative-AI user |

## Rules for adding a person

1. Pick the `outfit` for the decade first; then set `top/bottom` so the
   trousers or skirt contrasts with the coat — never let one colour run from
   neck to ankle unless it is a gown, uniform or cleanroom suit.
2. Named historical figures get a hair silhouette (`wig`, `bun`, `receding`…)
   plus one accessory a viewer can name (cravat, glasses, brooch, pouch).
3. Crowds stay LOD 0 and vary by palette arrays — top, bottom, hair style,
   skin, sex — never by adding geometry.
4. Keep hands free: worlds animate arms with `reachArm`, so costumes must not
   add shoulder geometry that breaks the shoulder pivots in `chars.ts`.
