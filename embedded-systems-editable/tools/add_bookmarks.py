#!/usr/bin/env python3
"""Post-build: add PDF bookmarks (outline) and metadata to preview.pdf.

A 407-page technical book needs navigable bookmarks for a good reader
experience. This script scans the built PDF, detects module boundaries,
chapter headings, and reference-section markers, then builds a hierarchical
outline:

  Cover
  Front Matter
  Module 1 · Architectures & Design
    Chapter 1 · Introduction to Embedded Systems
    ...
  Module 2 · Sensor and Actuator I/O
    ...
  Module 3 · RTOS
    ...
  Module 4 · Embedded Networks
    ...
  Module 5 · System Design
    ...
  Reference Material
    Appendices A–D
    Extended Technical Notes (E1–E33)
    Resources & Further Study
    ...

Also sets PDF document metadata (title, author, subject, keywords).

Runs after overlay_diagrams.py in the build pipeline.
"""
import re
import sys
from pathlib import Path
import pymupdf as fitz

# ---- Chapter titles for chapters 1-30 (from contents page) ----
# These chapters use section numbering (X.Y) instead of "CHAPTER X" headings.
# We map chapter number -> title.
CH1_30_TITLES = {
    1: "Introduction to Embedded Systems",
    2: "Embedded System Architecture",
    3: "ARM Processor Architecture",
    4: "SHARC DSP Architecture",
    5: "Architectural Design Methodology",
    6: "Memory Organization",
    7: "Data Operations",
    8: "Bus Configurations",
    9: "System-on-Chip (SoC)",
    10: "Scalable Bus Architectures",
    11: "Alarm Clock Design",
    12: "Hybrid Architectures",
    13: "Embedded Design Life Cycle (EDLC)",
    14: "Program Modelling",
    15: "Sensor Interface",
    16: "ADC",
    17: "DAC",
    18: "Timers and PWM",
    19: "Servo Motors",
    20: "Relay Interfacing",
    21: "Stepper Motors",
    22: "H-Bridge",
    23: "CODEC",
    24: "FPGA",
    25: "ASIC",
    26: "Diagnostic Ports",
    27: "Comparison Tables",
    28: "Formula Handbook",
    29: "Solved University Questions",
    30: "Viva Questions",
}

# Chapter titles for chapters 31-57 (use "CHAPTER X" headings)
CH31_57_TITLES = {
    31: "RTOS foundations and real-time concepts",
    32: "RTOS architecture and selection",
    33: "System architecture, thread creation and management",
    34: "Scheduling and timing analysis",
    35: "Synchronization: critical sections, mutexes and semaphores",
    36: "Message queues, pipes and event signalling",
    37: "Interrupts, timers and RTOS integration",
    38: "RTOS design example: multisensor control node",
    39: "Module 3 worked problems and review",
    40: "Distributed embedded architecture",
    41: "I2C bus: addressing, transactions and limits",
    42: "SPI and serial communication interfaces (SCI)",
    43: "CAN bus: arbitration, frames and fault handling",
    44: "Ethernet, TCP/IP and Internet-connected embedded systems",
    45: "USB 2.0: host, device and transfer types",
    46: "Bluetooth and Zigbee wireless networks",
    47: "Fieldbus: PROFIBUS DP and PA",
    48: "Communication analysis and network performance",
    49: "Hardware platform design, allocation and scheduling",
    50: "Design example: elevator controller",
    51: "System design: requirements and architectural design",
    52: "Architectural design of a PBX system",
    53: "Architectural design of a set-top box",
    54: "Architectural design of an ink-jet printer",
    55: "Architectural design of a laser printer",
    56: "Architectural design of personal digital assistants (PDAs)",
    57: "Comparative design review and system verification",
}

# Module titles
MODULE_TITLES = {
    1: "Architectures & Design",
    2: "Sensor and Actuator I/O",
    3: "RTOS",
    4: "Embedded Networks",
    5: "System Design",
}

# Module -> list of chapters
MODULE_CHAPTERS = {
    1: list(range(1, 15)),
    2: list(range(15, 31)),
    3: list(range(31, 40)),
    4: list(range(40, 51)),
    5: list(range(51, 58)),
}


def build_outline_entries():
    """Scan the PDF and build a list of (level, title, pdf_page) entries."""
    doc = fitz.open('preview.pdf')
    entries = []

    # ---- Front matter ----
    # Cover is page 1
    entries.append((1, "Cover", 1))
    # Title/preface/contents pages 2-8
    # p2: title, p3: preface, p4: engineering reference, p5: student guide
    # p6-8: contents
    for page, title in [(2, "Title Page"), (3, "Preface"),
                        (4, "Engineering Reference"), (5, "Student Guide"),
                        (6, "Contents")]:
        entries.append((1, title, page))

    # ---- Modules and chapters ----
    # Build content-page -> PDF-page map from main.tex
    mapping = {}
    supplement_map = {}  # 's01' -> PDF page
    pdf_idx = 0
    with open('main.tex') as f:
        for line in f:
            m1 = re.search(r'input\{pages/page-(\d+)\.tex\}', line)
            if m1:
                pdf_idx += 1
                mapping[int(m1.group(1))] = pdf_idx
                continue
            m2 = re.search(r'input\{pages/page-s(\d+)\.tex\}', line)
            if m2:
                pdf_idx += 1
                supplement_map[f's{int(m2.group(1)):02d}'] = pdf_idx

    # For chapters 1-30, find the content page where the chapter starts.
    # These pages have section headings like "1.1 ..." "2.1 ..." etc.
    # The chapter starts at the content page where "X.1" appears as the first section.
    # We also check for "CHAPTER X" pattern (chapters 31-57).

    # First, find all module start pages (first CONTENT page of each module).
    # "MODULE X" appears on the title/contents pages, so we skip pages that
    # only contain front-matter markers (title, preface, contents) and look
    # for the first content page where the module header is followed by
    # section content (e.g. "X.1" or "CHAPTER X").
    module_start_content = {}
    # Front-matter content pages (before chapter 1 content starts)
    # Chapter 1 starts at content p1, which is PDF p9 (after cover + title + contents)
    # We skip pages where the only "MODULE X" match is in the contents/title.
    # Strategy: find the first content page where the module's first chapter
    # section heading appears.
    for mod_num in range(1, 6):
        for content_pno in range(1, 351):
            if content_pno not in mapping:
                continue
            pdf_pno = mapping[content_pno]
            if pdf_pno > len(doc):
                continue
            text = doc[pdf_pno - 1].get_text()
            # Skip if this is a front-matter page (no section content)
            # Front matter pages have MODULE but no "X.1" or "CHAPTER X" section
            has_section = re.search(r'(?:^|\n)\s*\d+\.1\s', text) or re.search(r'CHAPTER\s+\d+\s*[|\n]', text)
            if not has_section:
                continue
            if re.search(r'MODULE\s+' + str(mod_num) + r'\b', text):
                module_start_content[mod_num] = content_pno
                break

    # Find chapter start content pages
    # For ch 1-30: look for "X.1" section heading near start of page
    chapter_start_content = {}
    for content_pno in range(1, 351):
        if content_pno not in mapping:
            continue
        pdf_pno = mapping[content_pno]
        if pdf_pno > len(doc):
            continue
        text = doc[pdf_pno - 1].get_text()

        # Chapters 1-30: look for "X.1" as first section
        for ch in range(1, 31):
            if ch in chapter_start_content:
                continue
            # Pattern: "X.1" at start of a section heading
            pattern = r'(?:^|\n)\s*' + str(ch) + r'\.1\s'
            if re.search(pattern, text):
                # Verify this is a heading, not a reference
                # Check that the line starts with the number
                chapter_start_content[ch] = content_pno
                break

        # Chapters 31-57: look for "CHAPTER X" heading near start
        for ch in range(31, 58):
            if ch in chapter_start_content:
                continue
            pattern = r'CHAPTER\s+' + str(ch) + r'\s*[|\n]'
            m = re.search(pattern, text)
            if m:
                prefix = text[:m.start()].strip()
                if len(prefix) < 200:
                    chapter_start_content[ch] = content_pno
                    break

    # Build module and chapter entries
    for mod_num in range(1, 6):
        if mod_num not in module_start_content:
            continue
        mod_pdf = mapping[module_start_content[mod_num]]
        entries.append((1, f"Module {mod_num} · {MODULE_TITLES[mod_num]}", mod_pdf))

        for ch in MODULE_CHAPTERS[mod_num]:
            if ch in chapter_start_content:
                ch_pdf = mapping[chapter_start_content[ch]]
                if ch <= 30:
                    title = CH1_30_TITLES[ch]
                else:
                    title = CH31_57_TITLES[ch]
                entries.append((2, f"Chapter {ch} · {title}", ch_pdf))

                # Add a sub-bookmark for the supplement page (if it exists)
                supp_key = f's{ch:02d}'
                if supp_key in supplement_map:
                    supp_pdf = supplement_map[supp_key]
                    if supp_pdf <= len(doc):
                        entries.append((3, f"Deep Analysis Supplement", supp_pdf))

    # ---- Reference material ----
    # Find appendix and reference section start pages
    # Appendices start around p270
    # EXTENDED TECHNICAL NOTES (E1-E33)
    # RESOURCES & FURTHER STUDY (p387)
    # CHAPTER SUMMARIES (p390)
    # REVIEW QUESTIONS (p392)
    # NUMERICAL PROBLEM SET (p396)
    # LABORATORY MANUAL (p398)
    # HARDWARE CASE STUDIES (p401)
    # GLOSSARY (p403)
    # SUBJECT INDEX (p404)
    # WEB VISUAL SOURCES (p407)

    ref_sections = [
        (270, "Appendices A–D"),
        (272, "Appendix A · Image Credits"),
        (273, "Appendix B · Supplied Course Material"),
        (274, "Appendix C · Laboratory Bring-up Checklist"),
    ]

    # Find EXTENDED TECHNICAL NOTES / EXTENDED REFERENCE start page.
    # These pages have "EXTENDED REFERENCE" as a header with E-section content.
    ext_notes_page = None
    for i, p in enumerate(doc):
        text = p.get_text()
        if 'EXTENDED REFERENCE' in text:
            # Check it has E-section content (e.g. "E1.1" or "E20.1")
            if re.search(r'\bE\d+\.\d+', text):
                prefix = text[:text.index('EXTENDED REFERENCE')].strip()
                if len(prefix) < 100:
                    ext_notes_page = i + 1
                    break
    if ext_notes_page:
        ref_sections.append((ext_notes_page, "Extended Technical Notes (E1–E33)"))

    # Reference section pages (detected from audit)
    ref_sections += [
        (387, "Resources & Further Study"),
        (390, "Chapter Summaries"),
        (392, "Review Questions"),
        (396, "Numerical Problem Set"),
        (398, "Laboratory Manual"),
        (401, "Hardware Case Studies"),
        (403, "Glossary"),
        (404, "Subject Index"),
        (407, "Web Visual Sources"),
    ]

    # Verify pages exist
    ref_sections = [(p, t) for p, t in ref_sections if p <= len(doc)]
    if ref_sections:
        # Add "Reference Material" parent
        first_ref = min(p for p, _ in ref_sections)
        entries.append((1, "Reference Material", first_ref))
        for page, title in ref_sections:
            entries.append((2, title, page))

    doc.close()
    return entries


def main():
    entries = build_outline_entries()

    doc = fitz.open('preview.pdf')

    # Build TOC (outline) from entries
    toc = []
    for level, title, page in entries:
        toc.append([level, title, page])

    # Set metadata
    doc.set_metadata({
        'title': 'Embedded Systems Design',
        'author': 'Ayush Kumar',
        'subject': 'Embedded systems architecture, processors, memory, interfaces, RTOS, networks and system design',
        'keywords': 'embedded systems, ARM, DSP, SoC, ADC, DAC, RTOS, I2C, SPI, CAN, FPGA, ASIC, microcontroller',
        'creator': 'Embedded Systems Design',
        'producer': 'Embedded Systems Design build pipeline',
    })

    # Set TOC
    if toc:
        doc.set_toc(toc)
        print(f'add_bookmarks.py: added {len(toc)} bookmarks to preview.pdf')
    else:
        print('add_bookmarks.py: WARNING — no bookmarks were created')

    # Set viewer preferences: open with bookmark panel visible, single-page layout
    cat = doc.pdf_catalog()
    doc.xref_set_key(cat, 'PageMode', '/UseOutlines')
    doc.xref_set_key(cat, 'PageLayout', '/SinglePage')
    print('add_bookmarks.py: set viewer preferences (UseOutlines, SinglePage)')

    doc.save('preview.pdf', incremental=True, encryption=fitz.PDF_ENCRYPT_KEEP)
    doc.close()


if __name__ == '__main__':
    main()
