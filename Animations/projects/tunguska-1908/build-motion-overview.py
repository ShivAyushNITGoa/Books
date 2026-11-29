#!/usr/bin/env python3
"""Contact sheets from real Canvas captures, separate from design illustrations."""
from pathlib import Path
import json
from PIL import Image, ImageDraw, ImageFont
P=Path(__file__).resolve().parent
D=P.parents[1]/'deliveries'/'tunguska-1908'/'implemented-28-shot'
shots=json.loads((P/'project.json').read_text())['shots']
def font(n):return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',n)
for mode in ['key','boundaries']:
    w=1296;top=170;tilew=288;tileh=554;gap=24
    im=Image.new('RGB',(w,top+7*(tileh+gap)+24),'#08131e');d=ImageDraw.Draw(im)
    d.text((36,25),'TUNGUSKA / IMPLEMENTED 28-SHOT CANVAS',font=font(33),fill='#f1eddf')
    d.text((36,80),'Actual runtime captures • '+('shot keyframes' if mode=='key' else 'shot start / end comparison'),font=font(23),fill='#f4b76d')
    d.text((36,119),'Estimated visual blocking only. No measured VO sync, encoded video or human approval.',font=font(19),fill='#8fb4b1')
    for i,s in enumerate(shots):
        x=36+(i%4)*(tilew+gap);y=top+(i//4)*(tileh+gap)
        if mode=='key':
            src=Image.open(D/(s['id']+'-key.png')).convert('RGB').resize((tilew,512),Image.Resampling.LANCZOS);im.paste(src,(x,y))
        else:
            for j,k in enumerate(['start','end']):
                src=Image.open(D/(s['id']+'-'+k+'.png')).convert('RGB').resize((144,256),Image.Resampling.LANCZOS);im.paste(src,(x+j*144,y+125))
            d.text((x+20,y+95),'START',font=font(16),fill='#8fb4b1');d.text((x+165,y+95),'END',font=font(16),fill='#8fb4b1')
        d.text((x,y+519),s['id'].upper()+f"  /  f{s['startFrame']}–{s['endFrame']-1}",font=font(17),fill='#f4b76d')
    im.save(D/('runtime-28-shot-'+mode+'.jpg'),quality=93,optimize=True)
    print(mode,im.size)
