#!/usr/bin/env python3
"""Replace irrelevant stock development-board photos with topic-relevant
block diagrams.

The source PDF reuses a small set of stock board photos (Arduino UNO,
servo, DAC chip, H-bridge board, etc.) across many chapters where a
photographic board is irrelevant. This script paints a clean white
background over each stock-photo rectangle and draws a topic-relevant
block diagram (boxes, arrows, labels) matching the chapter.

Requires PyMuPDF. Idempotent: each run redraws the same diagrams over
the stock photos, so repeated runs are safe.
"""
from pathlib import Path
import pymupdf as fitz

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / 'artwork'

# Colour palette matching the book
NAVY = (0.04, 0.12, 0.20)       # 0A1F33
BLUE = (0.07, 0.22, 0.33)       # 123B59
TEAL = (0.0, 0.51, 0.55)        # 16B6B1
TEAL_DK = (0.082, 0.588, 0.627) # 15A0A0
LIGHT = (0.88, 0.92, 0.94)
WHITE = (1, 1, 1)
GRAY = (0.35, 0.42, 0.48)
BOX_FILL = (0.965, 0.972, 0.978)

# Each entry: page -> (rect_x0, rect_y0, rect_x1, rect_y1, diagram_key)
# diagram_key selects a topic-relevant block diagram defined in DIAGRAMS.
PAGES = {
    # ch1 Introduction to Embedded Systems
    14: (124, 259, 471, 507, 'embedded_system'),
    # ch2 Embedded System Architecture
    18: (109, 262, 487, 546, 'architecture'),
    # ch3 ARM Processor Architecture
    24: (124, 255, 471, 503, 'arm_pipeline'),
    # ch5 Architectural Design Methodology
    31: (205, 334, 390, 519, 'design_methodology'),
    # ch6 Memory Organization
    36: (137, 262, 458, 492, 'memory_hierarchy'),
    # ch7 Data Operations
    41: (169, 257, 427, 442, 'data_path'),
    # ch9 System-on-Chip (SoC)
    47: (196, 294, 400, 566, 'soc'),
    # ch11 Alarm Clock Design (two pages)
    54: (124, 262, 471, 511, 'alarm_clock'),
    55: (136, 306, 459, 537, 'alarm_clock'),
    # ch13 Embedded Design Life Cycle (EDLC)
    61: (168, 286, 427, 471, 'edlc'),
    # ch14 Program Modelling
    65: (124, 271, 471, 520, 'program_model'),
    # ch17 DAC (three pages)
    82: (189, 291, 406, 508, 'dac'),
    84: (189, 226, 406, 442, 'dac'),
    85: (189, 202, 406, 419, 'dac'),
    # ch21 Stepper Motors (two pages)
    97: (186, 253, 409, 476, 'stepper'),
    98: (186, 253, 409, 477, 'stepper'),
    # ch22 H-Bridge (three pages)
    101: (159, 289, 437, 538, 'hbridge'),
    102: (159, 271, 436, 520, 'hbridge'),
    103: (173, 302, 423, 526, 'hbridge'),
    # ch24 FPGA (three pages)
    108: (178, 276, 418, 516, 'fpga'),
    109: (205, 305, 390, 490, 'fpga'),
    111: (205, 296, 390, 481, 'fpga'),
    # ch26 Diagnostic Ports
    120: (124, 271, 471, 520, 'diagnostic'),
    # ch27 Comparison Tables
    123: (130, 308, 465, 548, 'comparison'),
    # ch28 Formula Handbook
    126: (167, 303, 428, 490, 'formula'),
    # ch29 Solved University Questions
    130: (168, 251, 427, 436, 'solved'),
    # ch30 Viva Questions
    135: (171, 133, 424, 315, 'viva'),
    # ch57 Comparative design review (many pages)
    237: (207, 292, 388, 472, 'review'),
    241: (204, 308, 391, 496, 'review'),
    242: (184, 284, 411, 488, 'review'),
    243: (146, 261, 450, 533, 'review'),
    245: (166, 255, 430, 519, 'review'),
    246: (196, 258, 399, 461, 'review'),
    247: (223, 308, 372, 457, 'review'),
    251: (194, 321, 401, 470, 'review'),
    254: (194, 264, 401, 413, 'review'),
    256: (194, 150, 401, 298, 'review'),
    261: (140, 224, 455, 460, 'review'),
    263: (213, 196, 382, 423, 'review'),
    267: (207, 278, 388, 459, 'review'),
    272: (194, 238, 401, 387, 'review'),
    273: (194, 261, 401, 409, 'review'),
}


def draw_block_diagram(page, rect, diagram):
    """Draw a step-by-step block diagram inside rect.

    Each block gets a numbered badge and arrows show the step sequence,
    giving a clear step-by-step reader experience.
    """
    x0, y0, x1, y1 = rect
    w, h = x1 - x0, y1 - y0

    # Paint clean background over the stock photo
    page.draw_rect(fitz.Rect(x0, y0, x1, y1), color=LIGHT, fill=WHITE, width=1)

    blocks = diagram['blocks']   # list of (label, row, col)
    rows = max(r for _, r, _ in blocks) + 1
    cols = max(c for _, _, c in blocks) + 1

    pad = 6
    grid_w = w - 2 * pad
    grid_h = h - 2 * pad - 14  # leave room for title
    cell_w = grid_w / cols
    cell_h = grid_h / rows

    box_pos = {}
    for idx, (label, r, c) in enumerate(blocks):
        bx0 = x0 + pad + c * cell_w + cell_w * 0.10
        bx1 = x0 + pad + (c + 1) * cell_w - cell_w * 0.10
        by0 = y0 + pad + 14 + r * cell_h + cell_h * 0.15
        by1 = y0 + pad + 14 + (r + 1) * cell_h - cell_h * 0.10
        box_pos[idx] = (bx0, by0, bx1, by1)
        # Box
        page.draw_rect(fitz.Rect(bx0, by0, bx1, by1),
                       color=BLUE, fill=BOX_FILL, width=1.0)
        # Step number badge
        page.draw_rect(fitz.Rect(bx0 + 2, by0 + 2, bx0 + 11, by0 + 11),
                       color=TEAL_DK, fill=TEAL_DK)
        page.insert_text((bx0 + 3.5, by0 + 10), str(idx + 1),
                         fontname='hebo', fontsize=5.5, color=WHITE)
        # Label
        fs = 7.5
        label_w = bx1 - bx0 - 14
        while fs > 4.5 and fitz.get_text_length(label, fontname='hebo', fontsize=fs) > label_w:
            fs -= 0.5
        tw = fitz.get_text_length(label, fontname='hebo', fontsize=fs)
        pg_tx = bx0 + 8 + (label_w - tw) / 2
        pg_ty = (by0 + by1) / 2 + fs * 0.35
        page.insert_text((pg_tx, pg_ty), label, fontname='hebo', fontsize=fs, color=NAVY)

    # Step-by-step arrows (consecutive blocks in row-major order)
    for i in range(len(blocks) - 1):
        src, dst = i, i + 1
        sx0, sy0, sx1, sy1 = box_pos[src]
        dx0, dy0, dx1, dy1 = box_pos[dst]
        if blocks[dst][1] == blocks[src][1]:
            _draw_arrow(page, sx1, (sy0 + sy1) / 2, dx0, (dy0 + dy1) / 2, color=TEAL_DK)
        elif blocks[dst][1] > blocks[src][1]:
            _draw_arrow(page, (sx0 + sx1) / 2, sy1, (dx0 + dx1) / 2, dy0, color=TEAL_DK)
        else:
            _draw_arrow(page, (sx0 + sx1) / 2, sy0, (dx0 + dx1) / 2, dy1, color=TEAL_DK)

    # Diagram title
    page.insert_text((x0 + pad, y0 + pad + 6), diagram['title'],
                     fontname='hebo', fontsize=6.5, color=TEAL_DK)


def _draw_arrow(page, x0, y0, x1, y1, color=TEAL):
    """Draw a line with arrowhead."""
    page.draw_line(fitz.Point(x0, y0), fitz.Point(x1, y1), color=color, width=1.2)
    import math
    dx, dy = x1 - x0, y1 - y0
    length = (dx * dx + dy * dy) ** 0.5
    if length < 1:
        return
    ux, uy = dx / length, dy / length
    perp_x, perp_y = -uy, ux
    hl = 5
    for sign in (-1, 1):
        ax = x1 - hl * ux + hl * 0.35 * sign * perp_x
        ay = y1 - hl * uy + hl * 0.35 * sign * perp_y
        page.draw_line(fitz.Point(x1, y1), fitz.Point(ax, ay), color=color, width=1.2)


# Block diagram definitions: blocks (label, row, col), links (src_idx, dst_idx)
DIAGRAMS = {
    'embedded_system': {
        'title': 'EMBEDDED SYSTEM BLOCK DIAGRAM',
        'blocks': [
            ('Sensor / Input', 0, 0),
            ('ADC', 0, 1),
            ('CPU', 0, 2),
            ('DAC', 0, 3),
            ('Actuator / Output', 0, 4),
            ('Memory', 1, 2),
            ('Clock & Power', 1, 1),
        ],
        'links': [(0, 1), (1, 2), (2, 3), (3, 4), (5, 2), (6, 2)],
    },
    'architecture': {
        'title': 'EMBEDDED ARCHITECTURE BLOCK DIAGRAM',
        'blocks': [
            ('CPU Core', 0, 1),
            ('Memory (RAM/ROM)', 1, 0),
            ('I/O Subsystem', 1, 2),
            ('Bus Interconnect', 1, 1),
        ],
        'links': [(0, 3), (1, 3), (2, 3)],
    },
    'arm_pipeline': {
        'title': 'ARM PIPELINE BLOCK DIAGRAM',
        'blocks': [
            ('Fetch', 0, 0),
            ('Decode', 0, 1),
            ('Execute', 0, 2),
            ('Memory', 0, 3),
            ('Writeback', 0, 4),
        ],
        'links': [(0, 1), (1, 2), (2, 3), (3, 4)],
    },
    'design_methodology': {
        'title': 'DESIGN METHODOLOGY FLOW',
        'blocks': [
            ('Requirements', 0, 0),
            ('Architecture', 0, 1),
            ('Implementation', 0, 2),
            ('Verification', 0, 3),
        ],
        'links': [(0, 1), (1, 2), (2, 3)],
    },
    'memory_hierarchy': {
        'title': 'MEMORY HIERARCHY (FAST -> SLOW)',
        'blocks': [
            ('Registers', 0, 0),
            ('Cache', 0, 1),
            ('SRAM', 0, 2),
            ('DRAM', 0, 3),
            ('Flash', 0, 4),
        ],
        'links': [(0, 1), (1, 2), (2, 3), (3, 4)],
    },
    'data_path': {
        'title': 'DATA PATH BLOCK DIAGRAM',
        'blocks': [
            ('Register File', 0, 0),
            ('ALU', 0, 1),
            ('Shifter', 0, 2),
            ('Memory', 1, 1),
        ],
        'links': [(0, 1), (1, 2), (1, 3), (3, 0)],
    },
    'soc': {
        'title': 'SYSTEM-ON-CHIP BLOCK DIAGRAM',
        'blocks': [
            ('CPU Core', 0, 0),
            ('Memory', 0, 2),
            ('Peripherals (UART/SPI/I2C)', 1, 1),
            ('Interconnect Bus', 1, 0),
        ],
        'links': [(0, 3), (1, 3), (2, 3)],
    },
    'alarm_clock': {
        'title': 'ALARM CLOCK BLOCK DIAGRAM',
        'blocks': [
            ('RTC', 0, 0),
            ('MCU', 0, 1),
            ('Display', 0, 2),
            ('Buzzer / Alarm', 0, 3),
            ('Buttons', 1, 0),
        ],
        'links': [(0, 1), (1, 2), (1, 3), (4, 1)],
    },
    'edlc': {
        'title': 'EMBEDDED DESIGN LIFE CYCLE',
        'blocks': [
            ('Requirements', 0, 0),
            ('Specification', 0, 1),
            ('Design', 0, 2),
            ('Implementation', 1, 2),
            ('Testing', 1, 1),
            ('Deployment', 1, 0),
        ],
        'links': [(0, 1), (1, 2), (2, 3), (3, 4), (4, 5)],
    },
    'program_model': {
        'title': 'PROGRAM MODEL (STATE MACHINE)',
        'blocks': [
            ('Current State', 0, 0),
            ('Input', 0, 1),
            ('Transition Function', 0, 2),
            ('Output', 1, 2),
            ('Next State', 1, 0),
        ],
        'links': [(0, 2), (1, 2), (2, 3), (2, 4)],
    },
    'dac': {
        'title': 'DAC BLOCK DIAGRAM',
        'blocks': [
            ('Digital Input', 0, 0),
            ('Latch', 0, 1),
            ('R-2R Network', 0, 2),
            ('Op-Amp', 0, 3),
            ('Analog Output', 0, 4),
        ],
        'links': [(0, 1), (1, 2), (2, 3), (3, 4)],
    },
    'stepper': {
        'title': 'STEPPER MOTOR DRIVER BLOCK DIAGRAM',
        'blocks': [
            ('Controller', 0, 0),
            ('Driver (H-bridge)', 0, 1),
            ('Coil A', 1, 0),
            ('Coil B', 1, 1),
        ],
        'links': [(0, 1), (1, 2), (1, 3)],
    },
    'hbridge': {
        'title': 'H-BRIDGE BLOCK DIAGRAM',
        'blocks': [
            ('S1 (high A)', 0, 0),
            ('S2 (low A)', 1, 0),
            ('S3 (high B)', 0, 2),
            ('S4 (low B)', 1, 2),
            ('Load', 0, 1),
        ],
        'links': [(0, 4), (1, 4), (2, 4), (3, 4)],
    },
    'fpga': {
        'title': 'FPGA ARCHITECTURE BLOCK DIAGRAM',
        'blocks': [
            ('I/O Blocks', 0, 0),
            ('CLB Array', 0, 1),
            ('Routing Matrix', 1, 1),
            ('Config Memory', 1, 0),
        ],
        'links': [(0, 1), (1, 2), (3, 1)],
    },
    'diagnostic': {
        'title': 'DIAGNOSTIC PORT BLOCK DIAGRAM',
        'blocks': [
            ('JTAG TAP', 0, 0),
            ('Boundary Scan', 0, 1),
            ('Debug Logic', 0, 2),
            ('Test Stimulus', 1, 0),
        ],
        'links': [(0, 1), (0, 2), (3, 1)],
    },
    'comparison': {
        'title': 'COMPARISON DECISION FLOW',
        'blocks': [
            ('Criteria', 0, 0),
            ('Alternative A', 1, 0),
            ('Alternative B', 1, 1),
            ('Weighted Score', 1, 2),
            ('Selection', 0, 2),
        ],
        'links': [(0, 1), (0, 2), (1, 3), (2, 3), (3, 4)],
    },
    'formula': {
        'title': 'FORMULA APPLICATION FLOW',
        'blocks': [
            ('Identify Variables', 0, 0),
            ('Select Formula', 0, 1),
            ('Substitute', 0, 2),
            ('Verify Units', 1, 2),
            ('Check Bounds', 1, 1),
        ],
        'links': [(0, 1), (1, 2), (2, 3), (3, 4)],
    },
    'solved': {
        'title': 'SOLVED QUESTION WORKFLOW',
        'blocks': [
            ('Givens', 0, 0),
            ('Governing Formula', 0, 1),
            ('Compute', 0, 2),
            ('Check', 1, 1),
        ],
        'links': [(0, 1), (1, 2), (2, 3)],
    },
    'viva': {
        'title': 'VIVA ANSWER STRUCTURE',
        'blocks': [
            ('Principle', 0, 0),
            ('Application', 0, 1),
            ('Trade-off', 0, 2),
            ('Limit', 1, 1),
        ],
        'links': [(0, 1), (1, 2), (2, 3)],
    },
    'review': {
        'title': 'COMPARATIVE DESIGN REVIEW FLOW',
        'blocks': [
            ('Requirements', 0, 0),
            ('Candidate Designs', 0, 1),
            ('Trade-off Analysis', 0, 2),
            ('Verification', 1, 2),
            ('Selection', 1, 1),
        ],
        'links': [(0, 1), (1, 2), (2, 3), (3, 4)],
    },
}


def main():
    doc = fitz.open()
    count = 0
    for page_no, (x0, y0, x1, y1, key) in PAGES.items():
        path = ART / f'page-{page_no:03d}.png'
        if not path.exists():
            print(f"skip p{page_no}: artwork missing")
            continue
        page = doc.new_page(width=595.276, height=841.89)
        page.insert_image(page.rect, filename=str(path))
        diagram = DIAGRAMS[key]
        draw_block_diagram(page, (x0, y0, x1, y1), diagram)
        # small caption
        page.insert_text((x0 + 2, y1 - 5),
                         'BLOCK DIAGRAM - CONCEPTUAL, NOT A SPECIFIC BOARD',
                         fontname='hebo', fontsize=5.5, color=TEAL)
        page.get_pixmap(matrix=fitz.Matrix(1.5, 1.5), alpha=False).save(str(path))
        count += 1
    doc.close()
    print(f'replace_board_photos.py: {count} stock board photos replaced with block diagrams')


if __name__ == '__main__':
    main()
