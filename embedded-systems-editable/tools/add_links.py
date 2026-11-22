#!/usr/bin/env python3
"""Post-process the built PDF to add clickable links.

The glyphtex-engine supports external URI links but not internal GoTo links,
so all linking is done here on the rendered PDF with PyMuPDF:

  1. External URI links: every https?:// URL in the text becomes a clickable
     link annotation (located precisely with rawdict character boxes).
  2. Internal GoTo links: on the Contents pages, every chapter title and
     module header becomes a clickable jump to the chapter's physical page.

The chapter -> physical-page map is derived from the printed folio shown in
each page's footer (printed folio + ~8 = physical page), read from the PDF
itself, so it stays correct as pages are added.
"""
import json
import os
import re
import sys

import pymupdf

INPUT = sys.argv[1] if len(sys.argv) > 1 else "preview.pdf"
TMP = INPUT + ".linked.tmp"

# Chapter list: (number, title, printed folio) from the Contents pages.
CHAPTERS = [
    (1, "Introduction to Embedded Systems", 2),
    (2, "Embedded System Architecture", 7),
    (3, "ARM Processor Architecture", 12),
    (4, "SHARC DSP Architecture", 18),
    (5, "Architectural Design Methodology", 22),
    (6, "Memory Organization", 26),
    (7, "Data Operations", 31),
    (8, "Bus Configurations", 34),
    (9, "System-on-Chip (SoC)", 37),
    (10, "Scalable Bus Architectures", 42),
    (11, "Alarm Clock Design", 45),
    (12, "Hybrid Architectures", 49),
    (13, "Embedded Design Life Cycle (EDLC)", 52),
    (14, "Program Modelling", 55),
    (15, "Sensor Interface", 60),
    (16, "ADC", 66),
    (17, "DAC", 73),
    (18, "Timers and PWM", 78),
    (19, "Servo Motors", 82),
    (20, "Relay Interfacing", 85),
    (21, "Stepper Motors", 88),
    (22, "H-Bridge", 92),
    (23, "CODEC", 96),
    (24, "FPGA", 99),
    (25, "ASIC", 104),
    (26, "Diagnostic Ports", 109),
    (27, "Comparison Tables", 113),
    (28, "Formula Handbook", 117),
    (29, "Solved University Questions", 121),
    (30, "Viva Questions", 126),
    (31, "RTOS foundations and real-time concepts", 133),
    (32, "RTOS architecture and selection", 136),
    (33, "System architecture, thread creation and management", 138),
    (34, "Scheduling and timing analysis", 140),
    (35, "Synchronization: critical sections, mutexes and semaphores", 143),
    (36, "Message queues, pipes and event signalling", 146),
    (37, "Interrupts, timers and RTOS integration", 148),
    (38, "RTOS design example: multisensor control node", 151),
    (39, "Module 3 worked problems and review", 154),
    (40, "Distributed embedded architecture", 157),
    (41, "I2C bus: addressing, transactions and limits", 159),
    (42, "SPI and serial communication interfaces (SCI)", 161),
    (43, "CAN bus: arbitration, frames and fault handling", 163),
    (44, "Ethernet, TCP/IP and Internet-connected embedded systems", 166),
    (45, "USB 2.0: host, device and transfer types", 169),
    (46, "Bluetooth and Zigbee wireless networks", 171),
    (47, "Fieldbus: PROFIBUS DP and PA", 173),
    (48, "Communication analysis and network performance", 175),
    (49, "Hardware platform design, allocation and scheduling", 177),
    (50, "Design example: elevator controller", 180),
    (51, "System design: requirements and architectural design", 184),
    (52, "Architectural design of a PBX system", 187),
    (53, "Architectural design of a set-top box", 190),
    (54, "Architectural design of an ink-jet printer", 193),
    (55, "Architectural design of a laser printer", 196),
    (56, "Architectural design of personal digital assistants (PDAs)", 199),
    (57, "Comparative design review and system verification", 202),
]

MODULES = [
    ("MODULE 1", 1),
    ("MODULE 2", 59),
    ("MODULE 3", 132),
    ("MODULE 4", 156),
    ("MODULE 5", 183),
]

# Contents pages (physical): p6 = chapters 01-30, p7 = chapters 31-57.
CONTENTS_PAGES = {6: list(range(1, 31)), 7: list(range(31, 58))}

URL_RE = re.compile(r'https?://[^\s<>"\)\]\}]+')


def build_folio_map(doc):
    """printed folio -> physical page, read from each page's footer."""
    fmap = {}
    for n in range(1, doc.page_count + 1):
        page = doc[n - 1]
        words = [w for w in page.get_text("words") if w[3] > 805]
        nums = [w[4] for w in words if re.fullmatch(r"\d{1,3}", w[4])]
        if nums:
            fmap[nums[-1]] = n
    return fmap


def link_urls(doc):
    """Add URI link annotations for every URL, using exact char boxes."""
    total = 0
    for n in range(1, doc.page_count + 1):
        page = doc[n - 1]
        raw = page.get_text("rawdict")
        links = []
        for block in raw.get("blocks", []):
            for line in block.get("lines", []):
                for span in line.get("spans", []):
                    text = "".join(ch.get("c", "") for ch in span.get("chars", []))
                    if "http" not in text:
                        continue
                    # char bboxes in PDF coordinate space (top-left origin)
                    chars = span.get("chars", [])
                    if not chars:
                        continue
                    cx = [c["bbox"][0] for c in chars]
                    cy = [c["bbox"][1] for c in chars]
                    # map char index -> x position (use char bbox x0)
                    for m in URL_RE.finditer(text):
                        s, e = m.start(), m.end()
                        if s >= len(chars) or e > len(chars):
                            continue
                        x0 = cx[s]
                        x1 = cx[e - 1] + (chars[e - 1]["bbox"][2] - chars[e - 1]["bbox"][0])
                        y0 = min(cy[s], cy[e - 1])
                        y1 = max(chars[s]["bbox"][3], chars[e - 1]["bbox"][3])
                        url = m.group(0)
                        links.append({
                            "kind": pymupdf.LINK_URI,
                            "from": pymupdf.Rect(x0, y0, x1, y1),
                            "uri": url,
                        })
        for lk in links:
            try:
                page.insert_link(lk)
                total += 1
            except Exception:
                pass
    return total


def find_chapter_start_pages(doc):
    """Scan the PDF to find the physical page where each chapter actually starts.

    Chapters 1-30 use section-number headings (e.g. "1.1 ..."); chapters 31-57
    use "CHAPTER X" headings. Returns dict: chapter_num -> physical page (1-indexed).
    """
    starts = {}
    for n in range(1, doc.page_count + 1):
        page = doc[n - 1]
        text = page.get_text()
        # Chapters 1-30: section heading like "X.1 " at start of a line
        for ch in range(1, 31):
            if ch in starts:
                continue
            if re.search(r'(?:^|\n)\s*' + str(ch) + r'\.1\s', text):
                starts[ch] = n
        # Chapters 31-57: "CHAPTER X |" or "CHAPTER X\n" heading near start
        for ch in range(31, 58):
            if ch in starts:
                continue
            m = re.search(r'CHAPTER\s+' + str(ch) + r'\s*[|\n]', text)
            if m:
                prefix = text[:m.start()].strip()
                if len(prefix) < 200:
                    starts[ch] = n
    return starts


def link_contents(doc, fmap):
    """Add internal GoTo links for chapter titles and module headers.

    Uses find_chapter_start_pages() to locate the actual chapter content page
    (not the module divider page that merely carries the chapter's folio).
    """
    starts = find_chapter_start_pages(doc)
    total = 0
    for page_no, chap_nums in CONTENTS_PAGES.items():
        page = doc[page_no - 1]
        for num, title, folio in CHAPTERS:
            if num not in chap_nums:
                continue
            # Prefer the actual chapter start page found by content scanning.
            # Fall back to the folio map if scanning didn't find it.
            target = starts.get(num)
            if target is None:
                target = fmap.get(str(folio))
            if target is None:
                continue
            rects = page.search_for(title)
            if not rects:
                # try a leading fragment for wrapped titles
                rects = page.search_for(title.split(",")[0].strip())
            for r in rects:
                # expand slightly for a comfortable click target
                r = pymupdf.Rect(r.x0 - 1, r.y0 - 1, r.x1 + 1, r.y1 + 1)
                try:
                    page.insert_link({
                        "kind": pymupdf.LINK_GOTO,
                        "from": r,
                        "page": target - 1,
                    })
                    total += 1
                except Exception:
                    pass
        # module headers
        for mname, mfolio in MODULES:
            target = fmap.get(str(mfolio))
            if target is None:
                continue
            for r in page.search_for(mname):
                r = pymupdf.Rect(r.x0 - 1, r.y0 - 1, r.x1 + 1, r.y1 + 1)
                try:
                    page.insert_link({
                        "kind": pymupdf.LINK_GOTO,
                        "from": r,
                        "page": target - 1,
                    })
                    total += 1
                except Exception:
                    pass
    return total


def build_supplement_map():
    """Parse main.tex to build a map of supplement page sNN -> PDF page number.

    Supplement pages are interleaved between content pages. Each sNN belongs
    to Chapter N. Returns dict: chapter_num -> PDF page (1-indexed).
    """
    mapping = {}
    pdf_idx = 0
    with open('main.tex') as f:
        for line in f:
            if re.search(r'page-(\d+)\.tex', line) and 'page-s' not in line:
                pdf_idx += 1
                continue
            if re.search(r'page-s(\d+)\.tex', line):
                pdf_idx += 1
                m = re.search(r'page-s(\d+)\.tex', line)
                mapping[int(m.group(1))] = pdf_idx
    return mapping


def link_supplements(doc, fmap):
    """Add 'Back to Chapter X' GoTo links on each supplement page.

    Each supplement page sNN belongs to Chapter N. The chapter's content
    starts earlier in the book. We find the chapter start page and add a
    small clickable '← Back to Chapter N' link at the top-right of the page.
    """
    starts = find_chapter_start_pages(doc)
    supp_map = build_supplement_map()
    total = 0
    for ch, pdf_pno in sorted(supp_map.items()):
        if pdf_pno > len(doc):
            continue
        page = doc[pdf_pno - 1]
        # Find the chapter's content start page
        target = starts.get(ch)
        if target is None:
            target = fmap.get(str(ch))
        if target is None:
            continue
        # Place a small back-link at top-right of the page
        link_rect = pymupdf.Rect(420, 25, 555, 38)
        label = "<< Back to Chapter %d" % ch
        try:
            page.insert_link({
                "kind": pymupdf.LINK_GOTO,
                "from": link_rect,
                "page": target - 1,
                "to": pymupdf.Point(40, 60),
            })
            # Also draw the label text on the page
            page.insert_text((422, 35), label,
                             fontname='helv', fontsize=7,
                             color=(0.05, 0.15, 0.25))
            total += 1
        except Exception:
            pass
    return total


def link_cover_contents(doc):
    """Add a 'Contents' GoTo link on the cover page.

    The cover page has no navigation; a clickable 'Contents' link lets
    readers jump directly to the table of contents.
    """
    total = 0
    cover = doc[0]
    # Find the Contents page (page with 'CONTENTS' heading near start)
    contents_page = None
    for n in range(len(doc)):
        text = doc[n].get_text()
        if text.strip().startswith('CONTENTS'):
            contents_page = n + 1
            break
    if contents_page is None:
        return 0
    # Draw a 'Contents' label at bottom-center of the cover and link it
    label = "Contents"
    font = 'helv'
    fs = 9
    tw = pymupdf.get_text_length(label, fontname=font, fontsize=fs)
    tx = (cover.rect.width - tw) / 2
    ty = cover.rect.height - 45
    link_rect = pymupdf.Rect(tx - 10, ty - 3, tx + tw + 10, ty + 10)
    try:
        cover.insert_link({
            "kind": pymupdf.LINK_GOTO,
            "from": link_rect,
            "page": contents_page - 1,
            "to": pymupdf.Point(40, 60),
        })
        cover.insert_text((tx, ty), label, fontname=font, fontsize=fs,
                          color=(0.05, 0.15, 0.25))
        total += 1
    except Exception:
        pass
    return total


def link_next_chapters(doc):
    """Add 'Next Chapter' forward navigation on the last content page of each chapter.

    For each chapter N (1–56), the last content page (the page before
    chapter N+1 starts) gets a small 'Next: Chapter N+1 ->' GoTo link at
    the bottom-right, letting readers jump forward to the next chapter.
    Chapter 57's last page links to the Reference Material section.
    """
    starts = find_chapter_start_pages(doc)
    total = 0
    sorted_chs = sorted(starts.keys())
    for i, ch in enumerate(sorted_chs):
        if ch == sorted_chs[-1]:
            # Last chapter: link to the first reference page
            ref_page = None
            for n in range(len(doc)):
                if doc[n].get_text().strip().startswith('APPENDIX'):
                    ref_page = n + 1
                    break
            if ref_page is None:
                continue
            next_ch = 'Reference Material'
            target = ref_page
        else:
            next_ch = sorted_chs[i + 1]
            target = starts[next_ch]
        # Last content page = page before next chapter starts
        last_page = target - 1
        if last_page <= 0 or last_page > len(doc):
            continue
        page = doc[last_page - 1]
        # Don't add to supplement pages
        text = page.get_text()
        if 'Deep Analysis Supplement' in text:
            continue
        # Place link at bottom-right
        label = 'Next: Chapter %d ->' % next_ch if isinstance(next_ch, int) else 'Next: %s ->' % next_ch
        font = 'helv'
        fs = 7
        tw = pymupdf.get_text_length(label, fontname=font, fontsize=fs)
        tx = 400
        ty = 830
        link_rect = pymupdf.Rect(tx - 2, ty - 2, tx + tw + 2, ty + 6)
        try:
            page.insert_link({
                "kind": pymupdf.LINK_GOTO,
                "from": link_rect,
                "page": target - 1,
                "to": pymupdf.Point(40, 60),
            })
            page.insert_text((tx, ty), label, fontname=font, fontsize=fs,
                             color=(0.05, 0.15, 0.25))
            total += 1
        except Exception:
            pass
    return total


def main():
    doc = pymupdf.open(INPUT)
    fmap = build_folio_map(doc)
    print(f"folio map: {len(fmap)} pages mapped")
    n_uri = link_urls(doc)
    n_goto = link_contents(doc, fmap)
    n_supp = link_supplements(doc, fmap)
    n_cov = link_cover_contents(doc)
    n_next = link_next_chapters(doc)
    doc.save(TMP, garbage=4, deflate=True)
    doc.close()
    os.replace(TMP, INPUT)
    print(f"added {n_uri} external URI links, {n_goto} internal GoTo links, {n_supp} supplement back-links, {n_cov} cover link, {n_next} next-chapter links")


if __name__ == "__main__":
    main()
