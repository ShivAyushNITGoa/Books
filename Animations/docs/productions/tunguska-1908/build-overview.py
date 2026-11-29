#!/usr/bin/env python3
"""Assemble board-check composition captures; not video or frame-locked storyboard."""
from pathlib import Path
import json
from PIL import Image, ImageDraw, ImageFont
HERE=Path(__file__).resolve().parent
scratch=HERE.parents[2]/'.cache'/'tunguska-direction-review'
data=json.loads((HERE/'direction-plan.json').read_text())
shots=[q for s in data['sequences'] for q in s['subshots']]
fontdir=Path('/usr/share/fonts/truetype/dejavu')
def font(n,bold=False):
    p=fontdir/('DejaVuSans-Bold.ttf' if bold else 'DejaVuSans.ttf')
    return ImageFont.truetype(str(p),n) if p.exists() else ImageFont.load_default()
w=1296;tilew=288;tileh=605;gap=24;top=190
im=Image.new('RGB',(w,top+7*(tileh+gap)+25),'#080f16');d=ImageDraw.Draw(im)
d.text((36,25),'TUNGUSKA / VISUAL & CAMERA DIRECTION',font=font(36,True),fill='#f0eddf')
d.text((36,80),'28 SHOTS / 12 SEQUENCES / CINEMATIC 2D / 9:16',font=font(21,True),fill='#f6ba69')
d.text((36,119),'Original composition studies — not rendered film frames or measured VO synchronization.',font=font(19),fill='#8eb7b5')
for i,q in enumerate(shots):
    x=36+(i%4)*(tilew+gap);y=top+(i//4)*(tileh+gap)
    src=Image.open(scratch/(q['id']+'.png')).convert('RGB');src=src.resize((tilew,512),Image.Resampling.LANCZOS)
    im.paste(src,(x,y));d.rectangle((x,y,x+tilew,y+512),outline='#34515b',width=1)
    d.text((x,y+523),q['id'],font=font(20,True),fill='#f6ba69')
    words=q['framing'].split();lines=[];line=''
    for word in words:
        trial=(line+' '+word).strip()
        if d.textlength(trial,font=font(16))>tilew and line:lines.append(line);line=word
        else:line=trial
    if line:lines.append(line)
    for j,line in enumerate(lines[:3]):d.text((x,y+550+j*20),line,font=font(16),fill='#bdcecb')
im.save(HERE/'direction-overview.jpg',quality=92,optimize=True)
print(f'Wrote {im.width}x{im.height} / 28 composition studies')
