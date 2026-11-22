#!/usr/bin/env python3
"""Replace two misleading/clipped source figures with conceptual teaching diagrams.
Requires PyMuPDF. Idempotently draws within the bounded original figure area.
The generated artwork is committed; this script documents its provenance.
"""
from pathlib import Path
import pymupdf as fitz
ROOT = Path(__file__).resolve().parents[1]
BLUE = (0.07, 0.22, 0.33)
TEAL = (0.0, 0.51, 0.55)

def redraw(n, lines, title):
    path = ROOT / 'artwork' / f'page-{n:03}.png'
    doc = fitz.open(); page = doc.new_page(width=595.276, height=841.89)
    page.insert_image(page.rect, filename=str(path))
    box = fitz.Rect(11.5, 249 if n == 41 else 254, 583.8, 450 if n == 41 else 500)
    page.draw_rect(box, color=(0.82,0.88,0.91), fill=(1,1,1), width=1)
    header = fitz.Rect(box.x0+6, box.y0+6, box.x1-6, box.y0+39)
    page.draw_rect(header, color=BLUE, fill=BLUE)
    page.insert_text((header.x0+10,header.y0+23), title, fontsize=13, fontname='hebo', color=(1,1,1))
    y=header.y1+25
    for line in lines:
        page.insert_text((box.x0+22,y), line, fontsize=11, fontname='helv', color=BLUE)
        y+=27
    page.insert_text((box.x0+20,box.y1-14), 'CONCEPTUAL TEACHING DIAGRAM - verify the device-specific implementation', fontsize=7, fontname='hebo', color=TEAL)
    page.get_pixmap(matrix=fitz.Matrix(1.5,1.5),alpha=False).save(str(path))
    doc.close()

redraw(36, [
    'Address  ->  row decoder  ->  word line selects a cell',
    'SRAM array  <->  complementary bit lines  <->  sense amplifier  ->  data out',
    'Write data  ->  write drivers  ->  selected cell via the bit lines',
    'A conventional 6T cell uses two cross-coupled inverters and two access devices.',
    'This is a functional block view, not a transistor-level circuit.'
], 'SRAM: conceptual read and write path')
redraw(41, [
    '8-bit illustration:   b7  b6  [ b5  b4  b3 ]  b2  b1  b0',
    'Field width = 3, starting bit = 3  =>  mask = 00111000 binary = 0x38.',
    'Clear the field, then OR in the masked value; check register write semantics.',
    'C shifts require an unsigned operand and valid shift/count boundaries.'
], 'Bit fields: an explicitly bounded example')
