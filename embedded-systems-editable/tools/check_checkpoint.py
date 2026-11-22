#!/usr/bin/env python3
"""Static completeness and known editorial checks; does not compile TeX."""
from pathlib import Path
import hashlib
import re

root = Path(__file__).resolve().parents[1]
source = root.parent / 'Embedded_Systems_Design_Student_Guide_Modules_1-5_2026_compressed.pdf'
assert hashlib.sha256(source.read_bytes()).hexdigest() == '0cc2448241d9740f9bbbc8ac47ce84476d8a5ac924e99c7db09471db3d5d0730'
main = (root / 'main.tex').read_text()
assert re.findall(r'\\input\{pages/page-(\d{3})\.tex\}', main) == [f'{x:03d}' for x in range(1, 21)]
for n in range(1, 21):
    page = (root / 'pages' / f'page-{n:03}.tex').read_text()
    artwork = root / 'artwork' / f'page-{n:03}.png'
    assert artwork.read_bytes().startswith(b'\x89PNG\r\n\x1a\n')
    assert f'artwork/page-{n:03}.png' in page
    assert r'\AddToShipoutPictureBG*' in page and r'\null\clearpage' in page
assert 'RTOS, network protocols and limits' in (root/'pages/page-008.tex').read_text()
assert 'Short recaps for Chapters 1–30' not in (root/'pages/page-008.tex').read_text()
p14=(root/'pages/page-014.tex').read_text()
assert 'Power efficiency, compact size and cost are coupled' in p14
assert 'Power efficiency, compact size and cost optimisation are coupled' not in p14
print('OK: source hash, 20 page inputs, assets and selected overlap choices verified.')
print('NOTE: TeX compilation, visual review and hyperlink validation have not been performed.')
