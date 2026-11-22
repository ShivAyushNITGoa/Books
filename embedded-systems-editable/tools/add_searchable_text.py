#!/usr/bin/env python3
"""Post-build: add invisible searchable text to supplement pages and cover.

The 57 Deep Analysis supplement pages are rendered as full-page PNG images with
no selectable or searchable text. This script parses the content defined in
gen_deep_analysis.py, extracts the plain-text portions (stripping LaTeX math),
and adds them as invisible white text on each supplement page so the text is
searchable in PDF viewers without affecting the visual appearance.

Also adds invisible searchable text on the cover page (page 1).

Runs after add_bookmarks.py in the build pipeline.
"""
import re
import sys
import ast
from pathlib import Path
import pymupdf as fitz


def parse_supplement_content():
    """Parse gen_deep_analysis.py and extract content for each supplement.

    Returns dict: supp_num -> {title, formal, analysis, example, takeaways}
    """
    with open(Path(__file__).resolve().parent / 'gen_deep_analysis.py') as f:
        source = f.read()

    # Extract the CHAPTERS list by finding the assignment and using ast
    # Find the CHAPTERS assignment
    match = re.search(r'CHAPTERS\s*=\s*(\[.*?\n\])', source, re.DOTALL)
    if not match:
        return {}

    try:
        chapters_list = ast.literal_eval(match.group(1))
    except (ValueError, SyntaxError):
        return {}

    content = {}
    for entry in chapters_list:
        if len(entry) < 6:
            continue
        num = entry[0]
        title = entry[1]
        formal = entry[2]
        analysis = entry[3]
        example = entry[4]
        takeaways = entry[5] if len(entry) > 5 else []

        content[num] = {
            'title': title,
            'formal': formal,
            'analysis': analysis,
            'example': example,
            'takeaways': takeaways,
        }
    return content


from latex_to_plain import latex_to_plain as strip_latex


def main():
    pdf_path = 'preview.pdf'
    doc = fitz.open(pdf_path)

    # Build content-page -> PDF-page map
    mapping = {}
    pdf_idx = 0
    with open('main.tex') as f:
        for line in f:
            m1 = re.search(r'input\{pages/page-(\d+)\.tex\}', line)
            if m1:
                pdf_idx += 1
                mapping[int(m1.group(1))] = pdf_idx
            m2 = re.search(r'input\{pages/page-s(\d+)\.tex\}', line)
            if m2:
                pdf_idx += 1
                mapping[f's{m2.group(1)}'] = pdf_idx

    content = parse_supplement_content()
    count = 0

    # ---- Supplement pages now have visible vector text overlays ----
    # (overlay_supplement_text.py), so no invisible searchable text is
    # needed there. The text is already searchable as real vector text.

    # ---- Add invisible searchable text to cover page (page 1) ----
    if len(doc) >= 1:
        pg = doc[0]
        cover_lines = [
            "Embedded Systems Design",
            "Ayush Kumar",
            "First Edition 2026 Student Guide",
            "Architectures, Processors, Memory, Interfaces, RTOS, Networks and System Design",
        ]
        for i, line in enumerate(cover_lines):
            pg.insert_text(
                (30, 20 + i * 10),
                line,
                fontname='hebo',
                fontsize=7,
                color=(1, 1, 1),
            )
        count += 1

    doc.save('preview.pdf', incremental=True, encryption=fitz.PDF_ENCRYPT_KEEP)
    doc.close()
    print(f'add_searchable_text.py: added invisible searchable text to {count} pages')


if __name__ == '__main__':
    main()
