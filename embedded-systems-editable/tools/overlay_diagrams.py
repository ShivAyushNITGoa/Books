#!/usr/bin/env python3
"""Post-build overlay: draw block diagrams on top of text overlays.

The TeX build paints text overlays (\put commands) on top of the PNG
backgrounds where block diagrams were painted. This script opens the built
preview.pdf and redraws each diagram directly on the PDF page, on top of
everything, so the diagram is always visible.

Runs after add_links.py in the build pipeline.
"""
import sys
import re
from pathlib import Path
import pymupdf as fitz

sys.path.insert(0, str(Path(__file__).resolve().parent))
from rebuild_diagrams import (
    STOCK_RECTS, BOARD_RECTS, DIAGRAMS, draw_step_diagram
)


def main():
    pdf_path = 'preview.pdf'
    doc = fitz.open(pdf_path)

    # Build content-page -> PDF-page map from main.tex.
    # Count ALL \input lines (content + supplements) to get the true PDF page.
    mapping = {}
    pdf_idx = 0
    with open('main.tex') as f:
        for line in f:
            if re.search(r'input\{pages/page-(\d+)\.tex\}', line):
                pdf_idx += 1
                m = re.search(r'input\{pages/page-(\d+)\.tex\}', line)
                mapping[int(m.group(1))] = pdf_idx
            elif re.search(r'input\{pages/page-s(\d+)\.tex\}', line):
                pdf_idx += 1

    all_pages = {}
    for pno, (x0, y0, x1, y1, key) in BOARD_RECTS.items():
        all_pages[pno] = ((x0, y0, x1, y1), key)
    for pno, (rect, key) in STOCK_RECTS.items():
        all_pages[pno] = (rect, key)

    count = 0
    for content_pno, (rect, key) in sorted(all_pages.items()):
        if content_pno not in mapping:
            continue
        pdf_pno = mapping[content_pno]
        if pdf_pno > len(doc):
            continue
        pg = doc[pdf_pno - 1]
        blocks, title, subtitle, insight = DIAGRAMS[key]
        draw_step_diagram(pg, rect, blocks, title, subtitle, insight)
        count += 1

    doc.save('preview.pdf', incremental=True, encryption=fitz.PDF_ENCRYPT_KEEP)
    doc.close()
    print(f'overlay_diagrams.py: drew {count} diagram overlays on top of text')


if __name__ == '__main__':
    main()
