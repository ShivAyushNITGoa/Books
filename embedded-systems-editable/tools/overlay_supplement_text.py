#!/usr/bin/env python3
"""Post-build: draw supplement-page section text as vector overlays on the PDF.

The supplement page PNGs contain only the section box backgrounds and
labels. This script draws the section text (formal model, analysis, worked
example, key takeaways) directly onto the PDF pages as vector text, so it
is crisp at any zoom and fully selectable/searchable — matching the
approach for content-page diagrams and supplement diagrams.

The text is converted from LaTeX math to readable plain text via
latex_to_plain.py, so expressions like $f_s = 1\,\\text{kHz}$ render as
"f_s = 1 kHz".

Runs after overlay_supplement_diagrams.py in the build pipeline.
"""
import re
import sys
from pathlib import Path
import pymupdf as fitz

sys.path.insert(0, str(Path(__file__).resolve().parent))
from gen_supplement_backgrounds import (
    BOX1_TOP, BOX1_BOT, BOX2_TOP, BOX2_BOT,
    BOX3_TOP, BOX3_BOT, BOX4_TOP, BOX4_BOT,
    TEXT_FS, TEXT_LH, TEXT_DARK, TEAL_DK,
    load_supplement_content, SUPPLEMENT_CONTENT,
)
from latex_to_plain import latex_to_plain


def draw_wrapped_text(pg, text, x, y, max_width, fontsize, line_height, color,
                      fontname='helv'):
    """Draw wrapped text on a PDF page. Returns the y-position after the last line."""
    words = text.split()
    cur = ""
    cur_y = y
    for w in words:
        test = (cur + " " + w).strip()
        if fitz.get_text_length(test, fontname=fontname, fontsize=fontsize) <= max_width:
            cur = test
        else:
            if cur:
                pg.insert_text((x, cur_y), cur, fontname=fontname, fontsize=fontsize, color=color)
                cur_y += line_height
            cur = w
    if cur:
        pg.insert_text((x, cur_y), cur, fontname=fontname, fontsize=fontsize, color=color)
        cur_y += line_height
    return cur_y


def wrap_text_simple(text, max_width, fontsize, fontname='helv'):
    """Word-wrap text to max_width. Returns list of lines."""
    words = text.split()
    lines = []
    cur = ""
    for w in words:
        test = (cur + " " + w).strip()
        if fitz.get_text_length(test, fontname=fontname, fontsize=fontsize) <= max_width:
            cur = test
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def draw_supplement_text(pg, formal, analysis, example, takeaways):
    """Draw all section text on a supplement PDF page."""
    text_x = 50
    text_w = 490

    # Box1 FORMAL MODEL: text area y 613-685
    draw_wrapped_text(pg, formal, text_x, BOX1_TOP + 24, text_w,
                      TEXT_FS, TEXT_LH, TEXT_DARK)

    # Box2 ANALYSIS: text area y 513-585
    draw_wrapped_text(pg, analysis, text_x, BOX2_TOP + 24, text_w,
                      TEXT_FS, TEXT_LH, TEXT_DARK)

    # Box3 WORKED EXAMPLE: text area y 413-485
    draw_wrapped_text(pg, example, text_x, BOX3_TOP + 24, text_w,
                      TEXT_FS, TEXT_LH, TEXT_DARK)

    # Box4 KEY TAKEAWAYS: bullet items, text area y 313-385
    tk_y = BOX4_TOP + 24
    for item in takeaways:
        pg.insert_text((text_x, tk_y), "*", fontname='hebo', fontsize=TEXT_FS, color=TEAL_DK)
        item_lines = wrap_text_simple(item, text_w - 12, TEXT_FS)
        for il in item_lines:
            pg.insert_text((text_x + 10, tk_y), il, fontname='helv', fontsize=TEXT_FS, color=TEXT_DARK)
            tk_y += TEXT_LH


def main():
    pdf_path = 'preview.pdf'
    doc = fitz.open(pdf_path)

    # Build supplement page (chapter number) -> PDF page map from main.tex.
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

    # Load supplement content (raw LaTeX text)
    load_supplement_content()

    count = 0
    for ch, pdf_pno in sorted(supp_map.items()):
        if pdf_pno > len(doc):
            continue
        sc = SUPPLEMENT_CONTENT.get(ch, {})
        pg = doc[pdf_pno - 1]

        # Convert LaTeX math to readable plain text
        formal = latex_to_plain(sc.get('formal', ''))
        analysis = latex_to_plain(sc.get('analysis', ''))
        example = latex_to_plain(sc.get('example', ''))
        takeaways = [latex_to_plain(t) for t in sc.get('takeaways', [])]

        draw_supplement_text(pg, formal, analysis, example, takeaways)
        count += 1

    doc.save('preview.pdf', incremental=True, encryption=fitz.PDF_ENCRYPT_KEEP)
    doc.close()
    print(f'overlay_supplement_text.py: drew {count} supplement text overlays')


if __name__ == '__main__':
    main()
