#!/usr/bin/env python3
"""Reproduce structural and selected high-risk checks on the repository PDF.

Requires PyMuPDF. This is a smoke test of known source findings, NOT a proof
that remaining content is correct. It never edits the source document.
"""
import hashlib
import json
import re
from collections import Counter
from pathlib import Path
from urllib.parse import urlparse

import pymupdf

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / 'Embedded_Systems_Design_Student_Guide_Modules_1-5_2026_compressed.pdf'
EXPECTED_SHA256 = '0cc2448241d9740f9bbbc8ac47ce84476d8a5ac924e99c7db09471db3d5d0730'


def main():
    digest = hashlib.sha256(SOURCE.read_bytes()).hexdigest()
    if digest != EXPECTED_SHA256:
        raise SystemExit(f'Unexpected source SHA-256: {digest}')
    with pymupdf.open(SOURCE) as book:
        if len(book) != 350:
            raise SystemExit(f'Expected 350 pages, got {len(book)}')
        link_kinds = Counter()
        host_counts = Counter()
        bad_destinations = []
        for number, page in enumerate(book, 1):
            for link in page.get_links():
                link_kinds[link['kind']] += 1
                if link['kind'] == pymupdf.LINK_URI:
                    host_counts[urlparse(link.get('uri', '')).hostname or '(no host)'] += 1
                elif link['kind'] == pymupdf.LINK_GOTO and not 0 <= link.get('page', -1) < len(book):
                    bad_destinations.append(number)
        if bad_destinations:
            raise SystemExit(f'Invalid internal link targets on pages {bad_destinations}')
        # These anchors describe the ORIGINAL errors; their presence does not
        # assert the correctness of any unavailable edited reconstruction.
        anchors = {
            155: ['less than or equal to the long-term arrival rate'],
            169: ['bit in each direction per clock edge'],
            231: ['Sensor noise 2 mV rms, gain 10.', 'Input-referred noise=2/10=0.2 mV rms.'],
            268: ['4×16×860=55.04 kbit/s', 'complete scan rate≈215/s'],
            274: ['raw >> 2', 'PWM=raw×255/1023'],
            278: ['0xC5E3', 'i2c_read(ADS1115_ADDR, rx, 2)'],
            279: ['three-data-byte fast update', 'Wire.write(0x40)'],
            286: ['MCP4725 I²C fast write, 3 data bytes'],
            287: ['4096×16/100=655.36 s'],
            291: ['if (!image_valid(active))', 'commit_candidate(); boot(candidate);'],
            298: ['CAN payload efficiency = data bits / (arbitration + control + CRC + ACK + inter-frame bits)'],
            318: ['disconnect the motor before changing current-limit settings'],
            329: ['address bytes+data bytes+ACK bits'],
        }
        for page_number, expected in anchors.items():
            text = ' '.join(book[page_number - 1].get_text().split())
            for fragment in expected:
                if fragment not in text:
                    raise SystemExit(f'Page {page_number} missing expected source anchor {fragment!r}')
        wrong_index = []
        index = book[346]
        for needle in ('Case studies, hardware', 'ESP32-S3 platform'):
            found = [l for l in index.get_links() if needle in index.get_text(clip=l['from'])]
            if len(found) != 1 or found[0].get('page') != 333:
                raise SystemExit(f'Unexpected source index link for {needle}')
            wrong_index.append({'label': needle, 'target_physical_page': found[0]['page'] + 1})
        footer = {}
        for page_no in (343, 344, 346, 347, 350):
            page = book[page_no - 1]
            footer[str(page_no)] = [w[4] for w in page.get_text('words')
                                    if w[1] > 810 and w[0] > 510 and re.fullmatch(r'\d+', w[4])]
        evidence = {
            'source_sha256': digest, 'physical_pages': len(book),
            'bookmark_entries': len(book.get_toc()),
            'internal_links': link_kinds[pymupdf.LINK_GOTO],
            'external_uri_links': link_kinds[pymupdf.LINK_URI],
            'invalid_internal_destinations': len(bad_destinations),
            'selected_source_anchor_pages_verified': sorted(anchors),
            'selected_index_destinations': wrong_index,
            'selected_extracted_footer_numbers': footer,
            'most_common_uri_hosts': host_counts.most_common(10),
        }
        print(json.dumps(evidence, indent=2))


if __name__ == '__main__':
    main()
