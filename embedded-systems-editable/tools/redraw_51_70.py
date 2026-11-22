#!/usr/bin/env python3
"""Replace irrelevant or missing illustrations with labelled concept panels.
Requires PyMuPDF. This redraw is idempotent within the specified figure areas.
"""
from pathlib import Path
import pymupdf as fitz
ROOT = Path(__file__).resolve().parents[1]
BLUE=(0.07,0.22,0.33); TEAL=(0,0.51,0.55)
PANELS={
52:(250,520,'Ready / valid: synchronous example',[
 'Clock edge:            1             2             3             4',
 'VALID:                    1             1             1             0',
 'READY:                   0             0             1             1',
 'Transfer:                 no           no           YES          no',
 'Hold VALID and payload stable until a rising edge where both are high.'
]),
54:(250,520,'Alarm clock: functional partition',[
 'RTC  <->  MCU  <->  non-volatile settings',
 'Buttons  ->  MCU state machine  ->  display and buzzer driver',
 'Define reset state, debounce, rollover, snooze and power-loss behavior.',
 'Connect real outputs through rated drivers and follow the device manuals.'
]),
58:(347,555,'Hybrid system: interface and ownership',[
 'Sensors  ->  acquisition  ->  DSP / FPGA  ->  result buffer',
 'MCU: modes, communications and health monitoring',
 'Boundary contract: buffer owner, format, deadline, error and reset behavior.',
 'DMA / shared memory require synchronization and cache-coherency rules.'
]),
59:(297,500,'Control partition with independent protection',[
 'Feedback sensor  ->  control algorithm  ->  power-stage command',
 'MCU supervision  ->  configuration, telemetry and fault records',
 'Independent comparator  ->  hardware disable path (conceptual)',
 'Specify fault detection, safe state, recovery and verification for the design.'
]),
64:(270,535,'FSM control and dataflow',[
 'FSM: current state + event + guard  ->  next state and action',
 'Dataflow: sensor  ->  filter  ->  result buffer  ->  consumer',
 'Define queue capacity, ownership, rates, latency and overload response.',
 'These models can coexist; validate timing and fault behavior.'
]),
}
for n,(y0,y1,title,lines) in PANELS.items():
 path=ROOT/'artwork'/f'page-{n:03}.png'; doc=fitz.open();page=doc.new_page(width=595.276,height=841.89)
 page.insert_image(page.rect,filename=str(path));box=fitz.Rect(11.5,y0,583.8,y1)
 page.draw_rect(box,color=(.82,.88,.91),fill=(1,1,1),width=1)
 head=fitz.Rect(box.x0+6,box.y0+6,box.x1-6,box.y0+38)
 page.draw_rect(head,color=BLUE,fill=BLUE);page.insert_text((head.x0+9,head.y0+22),title,fontsize=12,fontname='hebo',color=(1,1,1))
 y=head.y1+24
 for line in lines:
  page.insert_text((box.x0+20,y),line,fontsize=10,fontname='helv',color=BLUE);y+=26
 page.insert_text((box.x0+20,box.y1-12),'CONCEPTUAL TEACHING DIAGRAM - verify the chosen hardware and protocol',fontsize=7,fontname='hebo',color=TEAL)
 page.get_pixmap(matrix=fitz.Matrix(1.5,1.5),alpha=False).save(str(path));doc.close()
