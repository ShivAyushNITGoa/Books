#!/usr/bin/env python3
"""Post-build: draw supplement-page diagrams as vector overlays on the PDF.

The supplement page PNGs contain a blank diagram panel (background only).
This script draws the step-by-step block diagrams directly onto the PDF
pages as vector elements, so they remain crisp at any zoom level —
matching the approach used for content-page diagrams in
overlay_diagrams.py.

The diagram geometry matches draw_step_diagram() in
gen_supplement_backgrounds.py:
  dx0, dy0, dx1, dy1 = 40, DIAG_TOP(150), 555, DIAG_BOT(285)

Runs after overlay_diagrams.py in the build pipeline.
"""
import re
import sys
from pathlib import Path
import pymupdf as fitz

# Reuse the diagram definitions and drawing logic from the generator.
sys.path.insert(0, str(Path(__file__).resolve().parent))
from gen_supplement_backgrounds import (
    DIAGRAMS, draw_step_diagram, DIAG_TOP, DIAG_BOT,
    NAVY, TEAL, TEAL_DK, LIGHT_BOX2, BOX_FILL, WHITE, TEXT_DARK,
    CHAPTER_TITLES, SUPPLEMENT_CONTENT, load_supplement_content,
)


def get_insight(ch):
    """Get a short insight from the supplement takeaways."""
    sc = SUPPLEMENT_CONTENT.get(ch, {})
    takeaways = sc.get('takeaways', [])
    if takeaways and takeaways[0]:
        # Take first 80 chars
        t = takeaways[0]
        return t[:80] + ('...' if len(t) > 80 else '')
    return None


def main():
    pdf_path = 'preview.pdf'
    doc = fitz.open(pdf_path)

    # Load supplement content for titles and insights
    load_supplement_content()

    # Build supplement page (chapter number) -> PDF page map from main.tex.
    # Count ALL \input lines (content + supplements) to get true PDF pages.
    supp_map = {}
    pdf_idx = 0
    with open('main.tex') as f:
        for line in f:
            if re.search(r'page-(\d+)\.tex', line) and 'page-s' not in line:
                pdf_idx += 1
                continue
            if re.search(r'page-s(\d+)\.tex', line):
                pdf_idx += 1
                m = re.search(r'page-s(\d+)\.tex', line)
                supp_map[int(m.group(1))] = pdf_idx

    count = 0
    for ch, pdf_pno in sorted(supp_map.items()):
        if pdf_pno > len(doc):
            continue
        pg = doc[pdf_pno - 1]
        # Draw the diagram in the panel area.
        # The panel background is already painted in the PNG; we draw
        # the diagram blocks on top as vector elements.
        title = CHAPTER_TITLES.get(ch, "")
        insight = get_insight(ch)
        draw_step_diagram(pg, ch, title=title, insight=insight)
        count += 1

    doc.save('preview.pdf', incremental=True, encryption=fitz.PDF_ENCRYPT_KEEP)
    doc.close()
    print(f'overlay_supplement_diagrams.py: drew {count} supplement diagram overlays')


if __name__ == '__main__':
    main()
