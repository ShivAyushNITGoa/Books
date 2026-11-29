#!/usr/bin/env python3
from pathlib import Path
import html,json
from PIL import Image,ImageDraw
P=Path(__file__).resolve().parent;D=P.parents[1]/'deliveries/great-smog-1952';D.mkdir(exist_ok=True)
plan=json.loads((P/'storyboard.json').read_text());a=json.loads((P/'audio-settings.json').read_text());cards=[]
for s in plan['shots']:
    h=lambda x:html.escape(str(x));tr=s['camera']['sharedTrack'];cs=tr['keys'][0];ce=tr['keys'][-1]
    camera=f"{tr['id']} / absolute frames {tr['startFrame']}–{tr['endFrame']-1}; zoom {cs['zoom']:.3f} → {ce['zoom']:.3f}; no interior stops."
    cards.append(f'''<article class="card"><img src="review/captures/{s['id']}-key.png" alt="Runtime study: {h(s['framing'])}"><div><small>SHOT {s['id']} · {s['startFrame']/30:.2f}–{s['endFrame']/30:.2f}s</small><h2>{h(s['framing'])}</h2><p class="cue">VO: “{h(s['cueIn'])}”</p><p><b>Visual action:</b> {h(s['visualAction'])}</p><p><b>Camera:</b> {h(camera)}</p><p class="limit">{h(s['factualCaution'])}</p></div></article>''')
(P/'direction.html').write_text('''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Great Smog / visual + camera direction</title><style>*{box-sizing:border-box}body{margin:0;background:#142027;color:#ded8c1;font:15px/1.7 system-ui}header,main{max-width:1400px;margin:auto;padding:30px}h1{line-height:1.2;font-size:36px}a,small{color:#d7b779}.intro{max-width:900px;color:#a8b8b0}.card{display:grid;grid-template-columns:1.1fr 1fr;background:#1e3038;border:1px solid #3d5358;margin-bottom:22px;border-radius:10px;overflow:hidden}.card img{width:100%;align-self:center}.card>div{padding:24px}.card h2{font-size:22px;line-height:1.4}.card p{font-size:13px}.cue{border-left:2px solid #d7b779;padding-left:12px}.limit{color:#a8b8b0}b{color:#d7b779}@media(max-width:780px){header,main{padding:16px}.card{display:block}.card>div{padding:18px}h1{font-size:29px}}</style><header><a href="./">← Narrated live preview</a><h1>The fog that killed 12,000 people.</h1><p class="intro">105 directed landscape shots · 84 explicit story beats · 1280 × 720 · 30 fps. Original vector period reconstructions, 50 connected camera joins and schematic explanatory inserts. The complete 65-paragraph script is preserved. Performance cues are not spoken.</p><p class="intro">Camera tracks use absolute source frames and C1 pan/log zoom; connected views do not restart their zoom. Different compositions retain intentional cuts. Quiet intervals are measured amplitude; phrase associations are editorial estimates, not recognized words. No encoded video or human approval is claimed.</p></header><main>'''+''.join(cards)+'</main></html>')
# Contact overview from real runtime frames, not a fabricated evidence collage.
w=480;h=270;cols=3;rows=(len(plan['shots'])+cols-1)//cols;sheet=Image.new('RGB',(cols*w,rows*(h+32)), '#142027');draw=ImageDraw.Draw(sheet)
for j,s in enumerate(plan['shots']):
    src=P/'review/captures'/f"{s['id']}-key.png"
    if not src.exists():raise FileNotFoundError(src)
    im=Image.open(src).convert('RGB').resize((w,h));x=(j%cols)*w;y=(j//cols)*(h+32);sheet.paste(im,(x,y));draw.text((x+8,y+h+7),s['id']+' '+s['kind'],fill='#d7b779')
sheet.save(D/'105-shot-runtime-overview.jpg',quality=84)
print(json.dumps({'cards':len(cards),'actualRuntimeImages':len(cards),'overview':str(D/'105-shot-runtime-overview.jpg')}))
