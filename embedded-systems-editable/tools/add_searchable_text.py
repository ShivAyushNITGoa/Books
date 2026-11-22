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


def strip_latex(text):
    """Remove LaTeX math and formatting, keeping plain text."""
    # Remove $...$ math blocks
    text = re.sub(r'\$[^$]*\$', '', text)
    # Remove \text{...} wrappers
    text = re.sub(r'\\text\{([^}]*)\}', r'\1', text)
    # Remove remaining LaTeX commands
    text = re.sub(r'\\[a-zA-Z]+', '', text)
    # Remove braces
    text = text.replace('{', '').replace('}', '')
    # Clean up whitespace
    text = re.sub(r'\s+', ' ', text).strip()
    return text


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

    # ---- Add invisible searchable text to supplement pages ----
    for supp_num in sorted(content.keys()):
        key = f's{supp_num:02d}'
        if key not in mapping:
            # Try non-padded variant for robustness
            key = f's{supp_num}'
            if key not in mapping:
                continue
        pdf_pno = mapping[key]
        if pdf_pno > len(doc):
            continue
        pg = doc[pdf_pno - 1]

        data = content[supp_num]
        title = data['title']

        # Build searchable text lines from the content
        lines = [
            f"Deep Analysis Supplement",
            f"Chapter {supp_num}",
            title,
            "Formal Model",
            strip_latex(data['formal']),
            "Quantitative Analysis",
            strip_latex(data['analysis']),
            "Worked Example",
            strip_latex(data['example']),
            "Key Takeaways",
        ]

        # Add takeaways as individual lines
        for takeaway in data['takeaways']:
            lines.append(strip_latex(takeaway))

        # Add text as invisible white at small font, wrapping if needed
        y = 20
        for line in lines:
            # Truncate very long lines to keep within page width
            if len(line) > 120:
                line = line[:120]
            pg.insert_text(
                (30, y),
                line,
                fontname='hebo',
                fontsize=5,
                color=(1, 1, 1),  # white = invisible on white background
            )
            y += 7
            # Page height is 842; keep within bounds
            if y > 830:
                break
        count += 1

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
