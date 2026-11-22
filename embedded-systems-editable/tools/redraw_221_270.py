#!/usr/bin/env python3
"""Replace irrelevant stock board photos with explicitly conceptual diagrams.
Requires PyMuPDF. Idempotent within each target rectangle.
"""
from pathlib import Path
import pymupdf as f
ROOT = Path(__file__).resolve().parents[1]
BLUE = (.07, .22, .33); LIGHT = (.88, .92, .94)

panels = {
 'page-256.png': ((194, 150, 401, 298), 'Viva answer: definition to consequence',
    ['State the definition precisely',
     'Give one relevant practical example',
     'State a limitation or trade-off',
     'Connect to a measurable system consequence']),
 'page-257.png': ((199, 151, 397, 299), 'Viva answer: definition to consequence',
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
    head = f.Rect(x0 + 5, y0 + 5, x1 - 5, y0 + 28)
    page.draw_rect(head, color=BLUE, fill=BLUE)
    page.insert_text((x0 + 12, y0 + 19), title, fontsize=8, fontname='hebo', color=(1, 1, 1))
    for i, line in enumerate(lines):
        page.insert_text((x0 + 12, y0 + 44 + i * 22), line, fontsize=7, fontname='helv', color=BLUE)
    page.insert_text((x0 + 8, y1 - 7), 'CONCEPTUAL DIAGRAM - NOT A SPECIFIC BOARD OR PINOUT', fontsize=5.5, fontname='hebo', color=(0, .51, .55))
    page.get_pixmap(matrix=f.Matrix(1.5, 1.5), alpha=False).save(str(ROOT / 'artwork' / name))
doc.close()
print('redraw_221_270.py: %d panels processed' % len(panels))
