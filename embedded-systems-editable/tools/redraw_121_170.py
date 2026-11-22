#!/usr/bin/env python3
"""Replace irrelevant board photos with explicitly conceptual diagrams.
Requires PyMuPDF. Repeated runs are idempotent within each target rectangle.
"""
from pathlib import Path
import pymupdf as f
ROOT = Path(__file__).resolve().parents[1]
BLUE = (.07, .22, .33); GRAY = (.35, .42, .48); LIGHT = (.88, .92, .94)

# (page, rect (x0,y0,x1,y1), title, [lines])
panels = {
 'page-122.png': ((130, 308, 465, 548), 'MCU / MPU / DSP / ARM comparison',
    ['MCU: core + memory + peripherals, control-focused',
     'MPU: core + external memory, richer software',
     'DSP: arithmetic-optimised for streaming signal work',
     'ARM: ISA/IP family that may appear in any of the above']),
 'page-123.png': ((130, 308, 465, 548), 'Comparison axes: implementation vs conversion',
    ['FPGA vs ASIC: reconfigurable vs fixed silicon',
     'Flash vs SAR ADC: speed/area vs balance',
     'Sigma-delta vs dual-slope: noise shaping vs DC accuracy',
     'Binary DAC vs R-2R: weighted resistors vs two values']),
 'page-124.png': ((174, 323, 422, 509), 'One-page selection checklist',
    ['Start from workload, deadline and energy budget',
     'Record worst-case cycles, memory and interfaces',
     'Capture conversion, actuation and interconnect limits',
     'Document at least one rejected alternative']),
 'page-126.png': ((167, 303, 428, 490), 'Formula handbook: use with units',
    ['Identify known and unknown variables first',
     'Choose the correct formula convention',
     'Carry units through every substitution step',
     'Check the result against a system limit']),
 'page-127.png': ((186, 252, 410, 475), 'Converter, timer and motor formulas',
    ['ADC LSB and quantisation: state the code convention',
     'PWM duty and timer tick: map clock to event',
     'Motor power: Pin = VI, Pmech = tau * omega',
     'Data sheets add INL, DNL, jitter and delay terms']),
 'page-130.png': ((168, 251, 427, 436), 'Two-mark answer structure',
    ['1. Give one exact definition',
     '2. Add one distinguishing example or formula',
     'Avoid a paragraph that never names the term']),
 'page-131.png': ((146, 327, 450, 555), 'Five-mark answer structure',
    ['1. Definition / purpose',
     '2. Correct blocks and signal path',
     '3. Formula or timing relation',
     '4. Advantage, limitation and application']),
 'page-132.png': ((211, 312, 384, 543), 'Ten-mark answer structure',
    ['Requirements and assumptions',
     'Architecture diagram with labelled signals',
     'Operation, formula and solved example',
     'Limitations, failure handling and test plan']),
 'page-135.png': ((171, 133, 424, 315), 'Viva answer: definition to consequence',
    ['State the definition precisely',
     'Give one relevant practical example',
     'State a limitation or trade-off',
     'Connect to a measurable system consequence']),
 'page-136.png': ((230, 136, 366, 317), 'Viva answer: definition to consequence',
    ['State the definition precisely',
     'Give one relevant practical example',
     'State a limitation or trade-off',
     'Connect to a measurable system consequence']),
 'page-137.png': ((177, 138, 419, 319), 'Viva answer: definition to consequence',
    ['State the definition precisely',
     'Give one relevant practical example',
     'State a limitation or trade-off',
     'Connect to a measurable system consequence']),
 'page-138.png': ((175, 138, 421, 319), 'Viva answer: definition to consequence',
    ['State the definition precisely',
     'Give one relevant practical example',
     'State a limitation or trade-off',
     'Connect to a measurable system consequence']),
 'page-139.png': ((207, 136, 388, 317), 'Viva answer: definition to consequence',
    ['State the definition precisely',
     'Give one relevant practical example',
     'State a limitation or trade-off',
     'Connect to a measurable system consequence']),
}

doc = f.open()
for name, (rect, title, *lines) in panels.items():
    page = doc.new_page(width=595.276, height=841.89)
    page.insert_image(page.rect, filename=str(ROOT / 'artwork' / name))
    x0, y0, x1, y1 = rect
    page.draw_rect(f.Rect(x0, y0, x1, y1), color=LIGHT, fill=(1, 1, 1), width=1)
    head = f.Rect(x0 + 5, y0 + 5, x1 - 5, y0 + 30)
    page.draw_rect(head, color=BLUE, fill=BLUE)
    page.insert_text((x0 + 13, y0 + 21), title, fontsize=9, fontname='hebo', color=(1, 1, 1))
    for i, line in enumerate(lines):
        page.insert_text((x0 + 13, y0 + 48 + i * 24), line, fontsize=8, fontname='helv', color=BLUE)
    page.insert_text((x0 + 8, y1 - 8), 'CONCEPTUAL DIAGRAM - NOT A SPECIFIC BOARD OR PINOUT', fontsize=6, fontname='hebo', color=(0, .51, .55))
    page.get_pixmap(matrix=f.Matrix(1.5, 1.5), alpha=False).save(str(ROOT / 'artwork' / name))
doc.close()
print('redraw_121_170.py: %d panels processed' % len(panels))
