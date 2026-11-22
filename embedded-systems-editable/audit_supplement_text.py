#!/usr/bin/env python3
"""Audit supplement text for LaTeX artifacts and check math rendering."""
import pymupdf as fitz
import re

doc = fitz.open('preview.pdf')

supplement_pages = {}
pdf_idx = 0
with open('main.tex') as f:
    for line in f:
        m = re.search(r'page-(\d+)\.tex', line)
        if m and 'page-s' not in line:
            pdf_idx += 1
            continue
        m = re.search(r'page-s(\d+)\.tex', line)
        if m:
            pdf_idx += 1
            supplement_pages[int(m.group(1))] = pdf_idx

print('=== Supplement text LaTeX artifact check ===')
issues = []
for s in sorted(supplement_pages.keys()):
    pdf_pno = supplement_pages[s]
    page = doc[pdf_pno - 1]
    text = page.get_text()

    artifacts = []
    if '\\' in text:
        artifacts.append('backslash')
    dollar_count = text.count('$')
    if dollar_count > 0:
        artifacts.append(str(dollar_count) + ' dollar signs')
    cmds = re.findall(r'\\[a-zA-Z]+', text)
    if cmds:
        artifacts.append('LaTeX cmds: ' + str(cmds[:3]))
    if '{{' in text or '}}' in text:
        artifacts.append('double braces')
    math_ops = re.findall(r'\\(?:leq|geq|neq|approx|equiv|in|subset|cup|cap|forall|exists|rightarrow|infty)', text)
    if math_ops:
        artifacts.append('raw math ops: ' + str(math_ops[:3]))

    if artifacts:
        issues.append((s, pdf_pno, artifacts))

if issues:
    print('Supplement pages with LaTeX artifacts:', len(issues))
    for s, pdf_pno, artifacts in issues:
        print('  s%02d (PDF p%d): %s' % (s, pdf_pno, artifacts))
else:
    print('  None found - all supplement text is clean')

print()
print('=== Sample math rendering in supplement text ===')
for s in [1, 10, 20, 30, 40, 50]:
    pdf_pno = supplement_pages[s]
    page = doc[pdf_pno - 1]
    text = page.get_text()
    math_lines = []
    for line in text.split('\n'):
        line = line.strip()
        if any(c in line for c in ['=', '<', '>', '^', '_']) and len(line) > 10:
            math_lines.append(line[:80])
    if math_lines:
        print('  s%02d: %s' % (s, math_lines[:3]))

doc.close()
