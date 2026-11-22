#!/usr/bin/env python3
"""Replace irrelevant ASIC/CAN photographs with clearly conceptual diagrams.
Requires PyMuPDF. Repeated runs are idempotent within each target rectangle.
"""
from pathlib import Path
import pymupdf as f
ROOT=Path(__file__).resolve().parents[1]
BLUE=(.07,.22,.33); GRAY=(.35,.42,.48); LIGHT=(.88,.92,.94)
panels={
 'page-113.png':((171.8,286.9,423.5,472.7),'ASIC implementation flow','Specification and RTL','Verification assertions','Synthesis to netlist','Floorplan, place, route','Timing/power/DRC sign-off','Tapeout to silicon'),
 'page-114.png':((171.5,337.3,423.8,523.5),'ASIC type trade-off','Full custom: highest effort','Standard cell: library flow','Structured/gate array: lower NRE','SoC: CPU + accelerators','Trade-off is volume and schedule'),
 'page-115.png':((172.4,291.6,422.9,476.5),'Verification and sign-off','Functional and formal checks','DFT: scan, BIST, boundary scan','CDC/reset and low-power checks','Static timing and power','Physical design rules and ESD'),
 'page-116.png':((134.9,307.3,460.3,547.4),'FPGA versus ASIC decision','Low volume / evolving: FPGA','High volume / fixed: ASIC','SoC combines both roles','Factors: cost, power, NRE','Field update and security'),
 'page-120.png':((124.0,271.5,471.3,520.0),'CAN diagnostic port concept','CAN transceiver','Dominant / recessive arbitration','Error frame, ACK, retransmission','Secured diagnostic service layer','Test access and recovery path'),
}
doc=f.open()
for name,(rect,title,*lines) in panels.items():
 page=doc.new_page(width=595.276,height=841.89)
 page.insert_image(page.rect,filename=str(ROOT/'artwork'/name))
 x0,y0,x1,y1=rect
 page.draw_rect(f.Rect(x0,y0,x1,y1),color=LIGHT,fill=(1,1,1),width=1)
 head=f.Rect(x0+5,y0+5,x1-5,y0+32)
 page.draw_rect(head,color=BLUE,fill=BLUE)
 page.insert_text((x0+13,y0+23),title,fontsize=10,fontname='hebo',color=(1,1,1))
 for i,line in enumerate(lines):
  page.insert_text((x0+13,y0+50+i*30),line,fontsize=9,fontname='helv',color=BLUE)
 page.insert_text((x0+8,y1-10),'CONCEPTUAL DIAGRAM - NOT A SPECIFIC BOARD OR PIN-ACCURATE SCHEMATIC',fontsize=6,fontname='hebo',color=(0,.51,.55))
 page.get_pixmap(matrix=f.Matrix(1.5,1.5),alpha=False).save(str(ROOT/'artwork'/name))
doc.close()
