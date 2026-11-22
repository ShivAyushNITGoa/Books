#!/usr/bin/env python3
"""Replace the source's unequal-rung image with an honest conceptual panel.
Requires PyMuPDF; repeated runs are idempotent within the edited rectangle.
"""
from pathlib import Path
import pymupdf as f
p=Path(__file__).resolve().parents[1]/'artwork/page-083.png'
d=f.open();page=d.new_page(width=595.276,height=841.89);page.insert_image(page.rect,filename=str(p))
blue=(.07,.22,.33); box=f.Rect(11.5,262,583.8,500)
page.draw_rect(box,color=(.82,.88,.91),fill=(1,1,1),width=1)
head=f.Rect(18,268,577,299);page.draw_rect(head,color=blue,fill=blue)
page.insert_text((28,289),'R-2R weighting: example model',fontsize=12,fontname='hebo',color=(1,1,1))
lines=['A standard terminated ladder uses only R and 2R resistor values.',
       'For a common ideal non-inverting 4-bit scaling:',
       'Vout = Vref x (b3/2 + b2/4 + b1/8 + b0/16) = Vref x D/16.',
       'Full-scale code D=15 gives 15/16 of Vref, not Vref.',
       'Other topologies may invert or scale output; verify the actual schematic.']
for i,line in enumerate(lines):page.insert_text((30,322+i*27),line,fontsize=10,fontname='helv',color=blue)
page.insert_text((30,487),'CONCEPTUAL MODEL - not a construction schematic',fontsize=7,fontname='hebo',color=(0,.51,.55))
page.get_pixmap(matrix=f.Matrix(1.5,1.5),alpha=False).save(str(p));d.close()
