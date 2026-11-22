#!/usr/bin/env python3
"""One-time extraction of a requested range of original physical pages.

Creates page TeX and graphics. Refuses to overwrite files so it cannot destroy
editorial work. The source PDF must be the exact checked-in original.
"""
from pathlib import Path
import hashlib
import argparse
import pymupdf

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'embedded-systems-editable'
SOURCE = ROOT / 'Embedded_Systems_Design_Student_Guide_Modules_1-5_2026_compressed.pdf'
SHA = '0cc2448241d9740f9bbbc8ac47ce84476d8a5ac924e99c7db09471db3d5d0730'

def escape(text):
    replacements = {'\\': r'\textbackslash{}', '{': r'\{', '}': r'\}',
                    '#': r'\#', '$': r'\$', '%': r'\%', '&': r'\&',
                    '_': r'\_', '^': r'\textasciicircum{}', '~': r'\textasciitilde{}',
                    'ᴺ': r'\textsuperscript{N}'}
    return ''.join(replacements.get(c, c) for c in text).replace('<<', '<{}<').replace('>>', '>{}>')

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('start', type=int)
    parser.add_argument('end', type=int)
    args = parser.parse_args()
    if not (1 <= args.start <= args.end <= 350):
        parser.error('range must be within physical pages 1–350')
    if hashlib.sha256(SOURCE.read_bytes()).hexdigest() != SHA:
        raise SystemExit('Unexpected source PDF; refusing extraction')
    paths = [OUT / group / f'page-{i:03d}.{extension}'
             for i in range(args.start, args.end + 1) for group, extension in [('pages','tex'), ('artwork','png')]]
    if any(p.exists() for p in paths):
        raise SystemExit('Output exists: refusing to overwrite editorial work')
    with pymupdf.open(SOURCE) as original:
        for i in range(args.start - 1, args.end):
            number = i + 1
            source_page = original[i]
            blocks = source_page.get_text('dict')['blocks']
            # The later replacement content on p. 8 (rather than the stale
            # overlapping first table) is the better match to this edition.
            if number == 8:
                assert 'CONTENTS' in blocks[58]['lines'][0]['spans'][0]['text']
            d = pymupdf.open()
            d.insert_pdf(original, from_page=i, to_page=i)
            page = d[0]
            selected = []
            for index, block in enumerate(blocks):
                if block['type'] != 0:
                    continue
                for line in block['lines']:
                    for s in line['spans']:
                        if not s['text'].strip():
                            continue
                        page.add_redact_annot(s['bbox'], fill=False, cross_out=False)
                        if number == 8 and index < 58:
                            continue
                        # p. 14 has an obsolete, incomplete paragraph drawn
                        # underneath the later complete replacement.
                        if number == 14 and s['text'].startswith((
                            'Power efficiency, compact size and cost optimisation are coupled.',
                            'reduce power but may increase execution time; integration can reduce BOM')):
                            continue
                        selected.append(s)
            page.apply_redactions(images=0, graphics=0, text=0)
            page.get_pixmap(matrix=pymupdf.Matrix(1.5, 1.5), alpha=False).save(
                OUT / 'artwork' / f'page-{number:03d}.png')
            h = source_page.rect.height
            tex = [f'% Physical PDF page {number}; editable text extracted from source.',
                   '% Art is flattened. Coordinates and line breaks require manual review.',
                   r'\AddToShipoutPictureBG*{%',
                   r'\AtPageLowerLeft{\begin{picture}(0,0)%',
                   rf'\put(0,0){{\includegraphics[width=\paperwidth,height=\paperheight]{{artwork/page-{number:03d}.png}}}}%']
            for s in selected:
                x,y = s['origin']
                size=s['size']
                font=s['font'].lower()
                style = ('\\bfseries' if 'bold' in font else '\\mdseries') + ('\\itshape' if 'italic' in font or 'oblique' in font else '\\upshape')
                color=f"{s['color']:06X}"
                width=s['bbox'][2]-s['bbox'][0]
                tex.append(rf'\put({x:.3f},{h-y:.3f}){{\makebox(0,0)[l]{{\resizebox{{{width:.3f}bp}}{{\height}}{{\fontsize{{{size:.3f}bp}}{{{size*1.2:.3f}bp}}\selectfont{style}\color[HTML]{{{color}}}{escape(s["text"])}}}}}}}%')
            tex += [r'\end{picture}}}', r'\null\clearpage', '']
            (OUT / 'pages' / f'page-{number:03d}.tex').write_text('\n'.join(tex), encoding='utf-8')
            d.close()
            print(f'page {number:03}: {len(selected)} text spans')

if __name__ == '__main__':
    main()
