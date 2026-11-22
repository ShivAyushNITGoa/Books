#!/usr/bin/env python3
"""Rebuild all block diagrams: remove overlapping text, paint better diagrams.

Two problems to fix:
1. Text overlays (LaTeX \put commands) are drawn on top of the PNG background,
   covering the block diagrams painted into the PNG. This script removes the
   \put lines whose text falls inside each diagram rectangle from the .tex file.
2. The block diagrams themselves need to be higher quality — clear step-by-step
   flows with numbered steps, arrows, good visual hierarchy.

Reads exact stock-image rects from the original PDF, maps each to a chapter,
paints an improved step-by-step diagram into the PNG, and strips overlapping
text overlays from the .tex.
"""
from pathlib import Path
import re
import pymupdf as fitz

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / 'artwork'
PAGES_DIR = ROOT / 'pages'

NAVY = (0.039, 0.122, 0.200)
BLUE = (0.07, 0.22, 0.33)
TEAL = (0.090, 0.709, 0.694)
TEAL_DK = (0.082, 0.588, 0.627)
LIGHT = (0.88, 0.92, 0.94)
WHITE = (1, 1, 1)
BOX_FILL = (0.965, 0.972, 0.978)
TEXT_DARK = (0.110, 0.165, 0.210)
STEP_FILL = (0.92, 0.95, 0.97)

# ---- Exact stock-image rects from original PDF (smaller centered images only) ----
# Full-page background images (xref 601, 617, 664, etc.) are NOT stock photos —
# they are the flattened page backgrounds. Only replace the smaller centered images.
# Dict: content page -> (rect, diagram_key)
STOCK_RECTS = {
    # Module 1
    13: ((172.4, 325.0, 422.9, 509.8), 'ch1_intro'),
    16: ((174.3, 331.8, 421.0, 516.9), 'ch2_arch'),
    17: ((47.0, 324.6, 548.3, 467.1), 'ch2_arch'),
    28: ((86.9, 246.5, 508.3, 495.1), 'ch4_sharc'),
    32: ((174.6, 254.0, 420.6, 438.5), 'ch5_method'),
    33: ((204.1, 295.2, 391.2, 544.6), 'ch5_method'),
    35: ((142.4, 241.0, 452.8, 470.1), 'ch6_memory'),
    38: ((142.5, 262.5, 452.7, 491.4), 'ch6_memory'),
    44: ((20.0, 320.5, 575.3, 413.1), 'ch8_bus'),
    46: ((207.7, 283.1, 387.5, 522.9), 'ch9_soc'),
    52: ((20.0, 335.5, 575.3, 428.0), 'ch10_scalable'),
    56: ((129.3, 253.8, 466.0, 502.3), 'ch11_alarm'),
    58: ((228.0, 357.5, 367.3, 543.3), 'ch12_hybrid'),
    59: ((174.0, 307.4, 421.2, 492.8), 'ch12_hybrid'),
    62: ((174.1, 320.6, 421.1, 505.8), 'ch13_edlc'),
    64: ((203.9, 278.2, 391.3, 528.1), 'ch14_model'),
    66: ((131.5, 275.0, 463.8, 524.3), 'ch14_model'),
    # Module 2
    70: ((160.5, 287.9, 434.8, 473.0), 'ch15_sensor'),
    77: ((129.4, 289.4, 465.8, 516.4), 'ch16_adc'),
    79: ((160.4, 220.6, 434.9, 405.9), 'ch16_adc'),
    87: ((173.1, 259.6, 422.2, 508.7), 'ch18_timer'),
    88: ((185.7, 292.1, 409.6, 516.1), 'ch18_timer'),
    89: ((173.1, 269.6, 422.2, 518.7), 'ch18_timer'),
    105: ((171.6, 345.5, 423.7, 531.6), 'ch21_stepper'),
    106: ((172.0, 276.2, 423.2, 461.6), 'ch21_stepper'),
    113: ((171.8, 286.9, 423.5, 472.7), 'ch22_hbridge'),
    114: ((171.5, 337.3, 423.8, 523.5), 'ch22_hbridge'),
    115: ((172.4, 291.6, 422.9, 476.5), 'ch22_hbridge'),
    116: ((134.9, 307.3, 460.3, 547.4), 'ch22_hbridge'),
    118: ((131.7, 255.6, 463.6, 504.5), 'ch23_codec'),
    119: ((131.1, 294.1, 464.2, 543.9), 'ch23_codec'),
    122: ((228.1, 312.1, 367.2, 497.6), 'ch24_fpga'),
    124: ((173.7, 323.5, 421.6, 509.4), 'ch25_asic'),
    127: ((185.8, 251.5, 409.5, 475.3), 'ch26_diag'),
    131: ((145.7, 327.4, 449.6, 555.4), 'ch27_compare'),
    132: ((211.1, 312.5, 384.1, 543.1), 'ch27_compare'),
    # ch30 Viva
    136: ((227.3, 131.6, 368.0, 319.1), 'ch30_viva'),
    137: ((172.5, 133.7, 422.7, 321.4), 'ch30_viva'),
    138: ((170.5, 133.7, 424.8, 321.4), 'ch30_viva'),
    139: ((206.9, 135.6, 388.4, 317.1), 'ch30_viva'),
    # Extended reference
    223: ((166.4, 261.8, 428.8, 455.4), 'ch6_memory'),
    224: ((166.4, 271.6, 428.8, 465.2), 'ch6_memory'),
    227: ((43.0, 313.7, 552.3, 398.6), 'ch8_bus'),
    228: ((117.1, 274.5, 478.1, 487.5), 'ch4_sharc'),
    229: ((117.1, 232.1, 478.1, 445.1), 'ch4_sharc'),
    238: ((191.1, 279.1, 404.1, 492.1), 'ch18_timer'),
    239: ((204.0, 223.9, 391.3, 411.1), 'ch18_timer'),
    244: ((197.0, 292.7, 398.3, 441.2), 'ch23_codec'),
    248: ((197.0, 289.8, 398.3, 438.4), 'ch25_asic'),
    249: ((126.6, 235.0, 468.7, 491.5), 'ch26_diag'),
    250: ((155.6, 232.1, 439.6, 445.1), 'ch26_diag'),
    252: ((241.9, 283.3, 353.4, 431.9), 'ch27_compare'),
    253: ((187.6, 275.5, 407.7, 424.1), 'ch16_adc'),
    255: ((241.9, 330.2, 353.4, 478.8), 'ch29_solved'),
    257: ((198.6, 150.6, 396.7, 299.2), 'ch30_viva'),
    258: ((197.0, 249.0, 398.3, 397.5), 'ch57_review'),
    259: ((241.9, 239.4, 353.4, 388.0), 'ch57_review'),
    266: ((187.6, 262.1, 407.7, 410.7), 'ch16_adc'),
    268: ((187.6, 264.3, 407.7, 412.8), 'ch21_stepper'),
    269: ((187.6, 286.5, 407.7, 435.1), 'ch22_hbridge'),
    270: ((187.6, 326.4, 407.7, 475.0), 'ch18_timer'),
    271: ((187.6, 273.9, 407.7, 422.5), 'ch27_compare'),
    286: ((187.6, 238.7, 407.7, 387.3), 'ch15_sensor'),
    290: ((191.1, 236.3, 404.1, 449.3), 'ch18_timer'),
    291: ((198.6, 262.1, 396.7, 410.7), 'ch28_formula'),
    292: ((155.6, 263.9, 439.6, 476.8), 'ch28_formula'),
    293: ((47.0, 282.6, 548.3, 425.2), 'ch57_review'),
    294: ((241.9, 236.1, 353.4, 384.7), 'ch57_review'),
}

# Board-photo pages from replace_board_photos.py (42 pages)
# Each entry: (x0, y0, x1, y1, diagram_key)
BOARD_RECTS = {
    14: (124.3, 259.1, 471.0, 507.3, 'embedded_system'),
    18: (108.7, 262.2, 486.6, 545.6, 'memory_hierarchy'),
    24: (124.4, 254.9, 470.9, 502.9, 'memory_hierarchy'),
    31: (205.1, 333.9, 390.2, 519.0, 'sharc_pipeline'),
    36: (137.0, 262.2, 458.3, 492.1, 'stm32_block'),
    41: (168.7, 257.1, 426.6, 441.7, 'stm32_block'),
    47: (195.6, 293.6, 399.6, 565.6, 'bus_arbitration'),
    54: (124.2, 262.3, 471.1, 510.6, 'soc_interconnect'),
    55: (136.3, 306.1, 458.9, 537.0, 'soc_interconnect'),
    61: (168.3, 286.0, 426.9, 471.0, 'edlc_lifecycle'),
    65: (124.0, 271.4, 471.3, 519.9, 'state_machine'),
    77: (129.4, 289.4, 465.8, 516.4, 'adc_pipeline'),
    82: (189.4, 291.2, 405.9, 507.7, 'sensor_chain'),
    84: (189.2, 225.5, 406.1, 442.4, 'signal_chain'),
    85: (189.4, 202.0, 405.9, 418.6, 'signal_chain'),
    97: (186.1, 253.1, 409.2, 476.3, 'motor_control'),
    98: (186.1, 253.4, 409.2, 476.5, 'motor_control'),
    101: (158.6, 288.6, 436.6, 537.7, 'dac_chain'),
    102: (159.0, 271.5, 436.3, 520.0, 'dac_chain'),
    103: (172.8, 301.9, 422.5, 525.8, 'stepper_drive'),
    108: (177.6, 276.1, 417.7, 516.2, 'hbridge_drive'),
    109: (205.1, 304.8, 390.2, 489.9, 'hbridge_drive'),
    111: (205.1, 296.0, 390.1, 481.0, 'codec_chain'),
    113: (171.8, 286.9, 423.5, 472.7, 'codec_chain'),
    114: (171.5, 337.3, 423.8, 523.5, 'codec_chain'),
    115: (172.4, 291.6, 422.9, 476.5, 'codec_chain'),
    116: (134.9, 307.3, 460.3, 547.4, 'codec_chain'),
    118: (131.7, 255.6, 463.6, 504.5, 'hbridge_drive'),
    119: (131.1, 294.1, 464.2, 543.9, 'hbridge_drive'),
    120: (124.0, 271.5, 471.3, 520.0, 'stepper_drive'),
    123: (129.9, 307.9, 465.4, 548.1, 'stepper_drive'),
    126: (167.2, 303.4, 428.1, 490.1, 'fpga_flow'),
    130: (168.2, 250.7, 427.1, 436.0, 'asic_flow'),
    135: (170.9, 133.4, 424.4, 314.8, 'viva_flow'),
    136: (227.3, 131.6, 368.0, 319.1, 'viva_flow'),
    137: (172.5, 133.7, 422.7, 321.4, 'viva_flow'),
    138: (170.5, 133.7, 424.8, 321.4, 'viva_flow'),
    139: (18.0, 131.6, 577.3, 319.1, 'viva_flow'),
    223: (166.4, 261.8, 428.8, 455.4, 'memory_map'),
    224: (166.4, 271.6, 428.8, 465.2, 'cache_dma'),
}


def draw_arrow(pg, x0, y0, x1, y1, color=TEAL_DK, width=1.5):
    pg.draw_line(fitz.Point(x0, y0), fitz.Point(x1, y1), color=color, width=width)
    dx, dy = x1 - x0, y1 - y0
    L = (dx * dx + dy * dy) ** 0.5
    if L < 1:
        return
    ux, uy = dx / L, dy / L
    px, py = -uy, ux
    hl = 6
    for sign in (-1, 1):
        ax = x1 - hl * ux + hl * 0.35 * sign * px
        ay = y1 - hl * uy + hl * 0.35 * sign * py
        pg.draw_line(fitz.Point(x1, y1), fitz.Point(ax, ay), color=color, width=width)


def draw_step_diagram(pg, rect, blocks, title, subtitle=None, insight=None):
    """Draw a high-quality step-by-step block diagram.

    blocks: list of (label, row, col)
    subtitle: optional chapter context line (teal, above title)
    insight: optional key takeaway (dark, at bottom)
    Layout: subtitle → navy title bar → numbered step boxes with arrows → insight.
    """
    x0, y0, x1, y1 = rect
    w, h = x1 - x0, y1 - y0

    # Opaque white background — fully covers any text overlay underneath
    pg.draw_rect(fitz.Rect(x0, y0, x1, y1), color=None, fill=WHITE, width=0)
    # Outer border
    pg.draw_rect(fitz.Rect(x0, y0, x1, y1), color=LIGHT, fill=None, width=1)

    # Subtitle (chapter context)
    top_pad = 0
    sub_h = 0
    if subtitle:
        sub_h = 11
        pg.insert_text((x0 + 5, y0 + 8), subtitle, fontname='hebo',
                       fontsize=6.5, color=TEAL_DK)
        top_pad = sub_h + 2

    # Title bar (navy strip)
    title_h = 15
    title_y = y0 + top_pad
    pg.draw_rect(fitz.Rect(x0, title_y, x1, title_y + title_h), color=NAVY, fill=NAVY)
    fs = 6.5
    while fs > 4.5 and fitz.get_text_length(title, fontname='hebo', fontsize=fs) > w - 8:
        fs -= 0.5
    tw = fitz.get_text_length(title, fontname='hebo', fontsize=fs)
    pg.insert_text((x0 + (w - tw) / 2, title_y + title_h - 4), title,
                   fontname='hebo', fontsize=fs, color=WHITE)

    # Insight footer
    ins_h = 0
    if insight:
        ins_h = 12

    # Step area
    sa_y0 = title_y + title_h + 4
    sa_y1 = y1 - 4 - ins_h
    sa_x0 = x0 + 4
    sa_x1 = x1 - 4
    grid_w = sa_x1 - sa_x0
    grid_h = sa_y1 - sa_y0

    rows = max(blk[2] for blk in blocks) + 1
    cols = max(blk[3] for blk in blocks) + 1
    cell_w = grid_w / cols
    cell_h = grid_h / rows

    pos = {}
    for idx, (label, desc, r, c) in enumerate(blocks):
        bx0 = sa_x0 + c * cell_w + cell_w * 0.06
        bx1 = sa_x0 + (c + 1) * cell_w - cell_w * 0.06
        by0 = sa_y0 + r * cell_h + cell_h * 0.10
        by1 = sa_y0 + (r + 1) * cell_h - cell_h * 0.10
        pos[idx] = (bx0, by0, bx1, by1)

        # Box
        pg.draw_rect(fitz.Rect(bx0, by0, bx1, by1), color=BLUE, fill=BOX_FILL, width=1.2)
        # Top accent strip (teal)
        pg.draw_rect(fitz.Rect(bx0, by0, bx1, by0 + 2.5), color=TEAL_DK, fill=TEAL_DK, width=0)

        # Step number badge
        badge_sz = min(9, (by1 - by0) * 0.30)
        bx = bx0 + 4
        by = by0 + (by1 - by0) / 2 - badge_sz / 2
        pg.draw_rect(fitz.Rect(bx, by, bx + badge_sz, by + badge_sz),
                     color=TEAL_DK, fill=TEAL_DK)
        nfs = 6.0
        ntw = fitz.get_text_length(str(idx + 1), fontname='hebo', fontsize=nfs)
        pg.insert_text((bx + (badge_sz - ntw) / 2, by + badge_sz - 2),
                       str(idx + 1), fontname='hebo', fontsize=nfs, color=WHITE)

        # Label
        label_x = bx + badge_sz + 4
        label_w = bx1 - label_x - 3
        fs = 7.5
        while fs > 4.5 and fitz.get_text_length(label, fontname='hebo', fontsize=fs) > label_w:
            fs -= 0.5
        pg.insert_text((label_x, by0 + (by1 - by0) * 0.40),
                       label, fontname='hebo', fontsize=fs, color=NAVY)

        # Description
        if desc:
            dfs = 5.5
            while dfs > 4.0 and fitz.get_text_length(desc, fontname='hebo', fontsize=dfs) > label_w:
                dfs -= 0.5
            pg.insert_text((label_x, by0 + (by1 - by0) * 0.68),
                           desc, fontname='hebo', fontsize=dfs, color=TEXT_DARK)

    # Arrows between consecutive blocks
    for i in range(len(blocks) - 1):
        src, dst = i, i + 1
        sx0, sy0, sx1, sy1 = pos[src]
        dx0, dy0, dx1, dy1 = pos[dst]
        if blocks[dst][2] == blocks[src][2]:
            draw_arrow(pg, sx1, (sy0 + sy1) / 2, dx0, (dy0 + dy1) / 2)
        elif blocks[dst][2] > blocks[src][2]:
            draw_arrow(pg, (sx0 + sx1) / 2, sy1, (dx0 + dx1) / 2, dy0)
        else:
            draw_arrow(pg, (sx0 + sx1) / 2, sy0, (dx0 + dx1) / 2, dy1)

    # Insight footer
    if insight:
        iy = y1 - 4
        pg.draw_rect(fitz.Rect(x0, iy - 9, x1, iy), color=None, fill=(0.94, 0.96, 0.97), width=0)
        pg.draw_line(fitz.Point(x0, iy - 9), fitz.Point(x1, iy - 9), color=TEAL_DK, width=0.8)
        igs = 6.0
        while igs > 4.5 and fitz.get_text_length(insight, fontname='hebo', fontsize=igs) > w - 10:
            igs -= 0.5
        igw = fitz.get_text_length(insight, fontname='hebo', fontsize=igs)
        pg.insert_text((x0 + (w - igw) / 2, iy - 3), insight,
                       fontname='hebo', fontsize=igs, color=NAVY)


# High-quality step diagrams per chapter.
# Each entry: (blocks, title, subtitle, insight)
# blocks: list of (label, description, row, col)
DIAGRAMS = {
    'ch1_intro': (
        [("Sensor", "measure physical signal", 0, 0),
         ("ADC", "convert to digital word", 0, 1),
         ("CPU", "process & decide", 0, 2),
         ("DAC", "convert to analog", 0, 3),
         ("Output", "actuate / display", 0, 4),
         ("Memory", "store code & data", 1, 2),
         ("Clock", "synchronize all steps", 1, 1)],
        "EMBEDDED SIGNAL CHAIN — STEP BY STEP",
        "CHAPTER 1 · EMBEDDED SYSTEMS INTRODUCTION",
        "Key insight: Every embedded system is a sense → process → actuate loop.",
    ),
    'ch2_arch': (
        [("CPU Core", "executes instructions", 0, 0),
         ("Bus", "moves data between blocks", 0, 1),
         ("Memory", "holds code and data", 0, 2),
         ("I/O", "interfaces to the world", 0, 3),
         ("Interrupt", "event-driven response", 1, 0),
         ("Clock", "synchronizes operations", 1, 2)],
        "ARCHITECTURE INTERCONNECT — STEP BY STEP",
        "CHAPTER 2 · EMBEDDED SYSTEM ARCHITECTURE",
        "Key insight: CPU, memory and I/O are joined by a shared bus and clock.",
    ),
    'ch4_sharc': (
        [("Input A", "stream 1 samples", 0, 0),
         ("Input B", "stream 2 samples", 0, 1),
         ("MAC A", "multiply-accumulate A", 1, 0),
         ("MAC B", "multiply-accumulate B", 1, 1),
         ("Add", "combine results", 1, 2),
         ("Output", "processed sample", 1, 3)],
        "SIMD MAC DATAPATH — STEP BY STEP",
        "CHAPTER 4 · DSP ARCHITECTURE",
        "Key insight: Dual MACs process two streams in lockstep for throughput.",
    ),
    'ch5_method': (
        [("Requirements", "define what & why", 0, 0),
         ("Specification", "quantify the goal", 0, 1),
         ("Design", "choose architecture", 0, 2),
         ("Verification", "prove it meets spec", 0, 3)],
        "DESIGN METHODOLOGY — STEP BY STEP",
        "CHAPTER 5 · DESIGN METHODOLOGY",
        "Key insight: Each phase gates the next — skip verification and risk failure.",
    ),
    'ch6_memory': (
        [("Registers", "fastest, on-CPU", 0, 0),
         ("Cache", "fast, small, local", 0, 1),
         ("SRAM", "fast, moderate size", 0, 2),
         ("DRAM", "slower, large capacity", 0, 3),
         ("Flash", "slowest, non-volatile", 0, 4)],
        "MEMORY HIERARCHY — STEP BY STEP",
        "CHAPTER 6 · MEMORY SYSTEMS",
        "Key insight: Speed decreases and density increases as you move down the hierarchy.",
    ),
    'ch8_bus': (
        [("Master 1", "requests the bus", 0, 0),
         ("Master 2", "requests the bus", 0, 2),
         ("Arbitration", "picks one winner", 0, 1),
         ("Shared Bus", "grants access to all", 1, 1)],
        "BUS ARBITRATION — STEP BY STEP",
        "CHAPTER 8 · BUS & INTERFACE",
        "Key insight: Arbitration ensures only one master drives the shared bus at a time.",
    ),
    'ch9_soc': (
        [("CPU", "processes data", 0, 0),
         ("Memory", "stores code & data", 0, 2),
         ("Peripherals", "I/O, timers, converters", 1, 1),
         ("Interconnect", "links all blocks", 1, 0)],
        "SoC BLOCK DIAGRAM — STEP BY STEP",
        "CHAPTER 9 · SYSTEM ON CHIP",
        "Key insight: An SoC integrates CPU, memory and peripherals on one die via interconnect.",
    ),
    'ch10_scalable': (
        [("Node 1", "compute unit", 0, 0),
         ("Node 2", "compute unit", 0, 1),
         ("Node 3", "compute unit", 0, 2),
         ("Node 4", "compute unit", 0, 3),
         ("Interconnect", "scales node count", 1, 1)],
        "SCALABLE INTERCONNECT — STEP BY STEP",
        "CHAPTER 10 · SCALABLE ARCHITECTURES",
        "Key insight: Scalable designs add nodes through a shared interconnect fabric.",
    ),
    'ch11_alarm': (
        [("RTC", "tracks time", 0, 0),
         ("MCU", "runs the logic", 0, 1),
         ("Display", "shows the time", 0, 2),
         ("Alarm", "triggers at set time", 0, 3),
         ("Buttons", "set time & alarm", 1, 0)],
        "ALARM CLOCK FLOW — STEP BY STEP",
        "CHAPTER 11 · APPLICATION STUDY",
        "Key insight: RTC feeds the MCU, which drives display, alarm and user input.",
    ),
    'ch12_hybrid': (
        [("Sensor", "captures signal", 0, 0),
         ("DSP", "fast numeric processing", 0, 1),
         ("FPGA", "parallel / reconfigurable", 0, 2),
         ("MCU", "control & coordination", 1, 1),
         ("Output", "actuate or display", 1, 2)],
        "HYBRID PROCESSING — STEP BY STEP",
        "CHAPTER 12 · HYBRID & PARTITIONED DESIGN",
        "Key insight: DSP and FPGA handle the signal; MCU manages overall control.",
    ),
    'ch13_edlc': (
        [("Requirements", "define the goal", 0, 0),
         ("Specification", "quantify constraints", 0, 1),
         ("Design", "choose the architecture", 0, 2),
         ("Implement", "build the system", 1, 2),
         ("Test", "verify correctness", 1, 1),
         ("Deploy", "ship to field", 1, 0)],
        "EDLC LIFECYCLE — STEP BY STEP",
        "CHAPTER 13 · EDLC & LIFECYCLE",
        "Key insight: EDLC is a disciplined loop from requirement to deployment.",
    ),
    'ch14_model': (
        [("State", "current system condition", 0, 0),
         ("Input", "external stimulus", 0, 1),
         ("F", "transition function", 0, 2),
         ("Output", "observable result", 1, 2),
         ("Next State", "updated condition", 1, 0)],
        "STATE MACHINE MODEL — STEP BY STEP",
        "CHAPTER 14 · STATE MACHINES",
        "Key insight: Output and next state are both functions of current state and input.",
    ),
    'ch15_sensor': (
        [("Measurand", "physical quantity", 0, 0),
         ("Transducer", "converts to electrical", 0, 1),
         ("Conditioning", "amplifies & filters", 0, 2),
         ("ADC", "digitizes the signal", 0, 3),
         ("Digital", "processed data", 0, 4)],
        "SENSOR SIGNAL CHAIN — STEP BY STEP",
        "CHAPTER 15 · SENSOR INPUT PATH",
        "Key insight: Each stage must preserve signal fidelity for accurate measurement.",
    ),
    'ch16_adc': (
        [("Analog In", "continuous signal", 0, 0),
         ("Sample", "capture at instant t", 0, 1),
         ("Quantize", "assign to nearest code", 0, 2),
         ("Digital Out", "binary word", 0, 3)],
        "ADC CONVERSION — STEP BY STEP",
        "CHAPTER 16 · ANALOG-TO-DIGITAL CONVERSION",
        "Key insight: Sampling captures in time; quantization discretizes in amplitude.",
    ),
    'ch18_timer': (
        [("Clock", "timer input source", 0, 0),
         ("Counter", "increments on each tick", 0, 1),
         ("Compare", "matches against value", 0, 2),
         ("PWM Out", "sets duty cycle", 0, 3)],
        "TIMER / PWM GENERATION — STEP BY STEP",
        "CHAPTER 18 · TIMERS & PWM",
        "Key insight: Counter + compare register produces precise PWM duty cycles.",
    ),
    'ch21_stepper': (
        [("Controller", "issues step pulses", 0, 0),
         ("Driver", "amplifies to coil current", 0, 1),
         ("Coil A", "phase A energized", 1, 0),
         ("Coil B", "phase B energized", 1, 1)],
        "STEPPER DRIVE SEQUENCE — STEP BY STEP",
        "CHAPTER 21 · STEPPER MOTOR CONTROL",
        "Key insight: Alternating coil phases advance the rotor one step at a time.",
    ),
    'ch22_hbridge': (
        [("S1", "high-side switch A", 0, 0),
         ("S2", "low-side switch A", 1, 0),
         ("S3", "high-side switch B", 0, 2),
         ("S4", "low-side switch B", 1, 2),
         ("Load", "motor / actuator", 0, 1)],
        "H-BRIDGE DRIVE — STEP BY STEP",
        "CHAPTER 22 · H-BRIDGE ACTUATOR DRIVE",
        "Key insight: Diagonal switch pairs apply voltage in either direction across the load.",
    ),
    'ch23_codec': (
        [("Input", "analog or digital source", 0, 0),
         ("Encoder", "compresses the signal", 0, 1),
         ("Bitstream", "transmitted data", 0, 2),
         ("Decoder", "reconstructs the signal", 1, 2),
         ("Output", "recovered signal", 1, 1)],
        "CODEC ENCODE-DECODE — STEP BY STEP",
        "CHAPTER 23 · CODEC & COMMUNICATION",
        "Key insight: Encoding reduces bandwidth; decoding must reverse the process faithfully.",
    ),
    'ch24_fpga': (
        [("I/O", "pins connect externally", 0, 0),
         ("CLB Array", "logic & arithmetic", 0, 1),
         ("Routing", "interconnects the blocks", 1, 1),
         ("Config", "bitstream programs the FPGA", 1, 0)],
        "FPGA ARCHITECTURE — STEP BY STEP",
        "CHAPTER 24 · FPGA IMPLEMENTATION",
        "Key insight: CLBs plus configurable routing let the FPGA implement any logic function.",
    ),
    'ch25_asic': (
        [("Spec", "define the function", 0, 0),
         ("Synthesis", "RTL to gates", 0, 1),
         ("Place&Route", "physical layout", 0, 2),
         ("Fabrication", "manufacture the die", 0, 3),
         ("ASIC", "custom silicon", 1, 2)],
        "ASIC DESIGN FLOW — STEP BY STEP",
        "CHAPTER 25 · ASIC IMPLEMENTATION",
        "Key insight: ASICs trade high NRE for low unit cost and optimal performance.",
    ),
    'ch26_diag': (
        [("JTAG TAP", "access port controller", 0, 0),
         ("Boundary Scan", "test chip pins", 0, 1),
         ("Debug", "inspect internal state", 0, 2),
         ("Test Stim", "apply test patterns", 1, 0)],
        "JTAG DIAGNOSTIC FLOW — STEP BY STEP",
        "CHAPTER 26 · DIAGNOSTIC & DEBUG",
        "Key insight: JTAG TAP provides serial access to test and debug every chip pin.",
    ),
    'ch27_compare': (
        [("Criteria", "define the decision axes", 0, 0),
         ("Alt A", "candidate design A", 1, 0),
         ("Alt B", "candidate design B", 1, 1),
         ("Score", "evaluate each axis", 1, 2),
         ("Select", "choose the winner", 0, 2)],
        "COMPARISON MATRIX — STEP BY STEP",
        "CHAPTER 27 · COMPARISON & DECISION",
        "Key insight: Explicit criteria and scoring turn a vague choice into a defensible decision.",
    ),
    'ch28_formula': (
        [("Variables", "identify knowns", 0, 0),
         ("Formula", "select the right equation", 0, 1),
         ("Substitute", "plug in the numbers", 0, 2),
         ("Verify", "check units & plausibility", 1, 1)],
        "FORMULA-BASED SOLVING — STEP BY STEP",
        "CHAPTER 28 · FORMULAS & ANALYSIS",
        "Key insight: Always verify units and sanity-check the result against the model.",
    ),
    'ch29_solved': (
        [("Givens", "read the problem data", 0, 0),
         ("Formula", "choose the governing equation", 0, 1),
         ("Compute", "carry out the arithmetic", 0, 2),
         ("Check", "validate the answer", 1, 1)],
        "SOLVED PROBLEM METHOD — STEP BY STEP",
        "CHAPTER 29 · SOLVED EXAMPLES",
        "Key insight: A complete solution states the model, substitutes numbers and checks the result.",
    ),
    'ch30_viva': (
        [("Principle", "state the concept", 0, 0),
         ("Apply", "use it in context", 0, 1),
         ("Trade-off", "explain the compromise", 0, 2),
         ("Limit", "state the boundaries", 1, 1)],
        "VIVA ANALYSIS FRAMEWORK — STEP BY STEP",
        "CHAPTER 30 · VIVA & INTERVIEW",
        "Key insight: A strong answer moves from principle to application to trade-off and limit.",
    ),
    'ch57_review': (
        [("Requirements", "define what is needed", 0, 0),
         ("Candidates", "list possible solutions", 0, 1),
         ("Trade-off", "compare on key axes", 0, 2),
         ("Verify", "prove it works", 1, 2),
         ("Select", "commit to the choice", 1, 1)],
        "DESIGN REVIEW FRAMEWORK — STEP BY STEP",
        "CHAPTER 57 · FINAL REVIEW",
        "Key insight: A complete design review walks from requirement through verification to selection.",
    ),
    # Board photo diagrams
    'embedded_system': (
        [("Sensor", "measure physical input", 0, 0),
         ("ADC", "digitize the signal", 0, 1),
         ("MCU", "process & control", 0, 2),
         ("DAC", "convert to analog", 0, 3),
         ("Actuator", "produce physical output", 0, 4)],
        "EMBEDDED SYSTEM SIGNAL CHAIN",
        "BLOCK DIAGRAM",
        "Sense → process → actuate: the core embedded loop.",
    ),
    'memory_hierarchy': (
        [("Registers", "on-CPU, fastest", 0, 0),
         ("Cache", "fast, small", 0, 1),
         ("SRAM", "fast, moderate", 0, 2),
         ("DRAM", "large, slower", 0, 3),
         ("Flash", "non-volatile", 0, 4)],
        "MEMORY HIERARCHY",
        "BLOCK DIAGRAM",
        "Speed falls and density rises as you go down the hierarchy.",
    ),
    'sharc_pipeline': (
        [("Fetch", "read the instruction", 0, 0),
         ("Decode", "interpret the op", 0, 1),
         ("Execute", "perform the operation", 0, 2),
         ("Writeback", "store the result", 0, 3)],
        "SHARC PIPELINE",
        "BLOCK DIAGRAM",
        "Pipelined execution overlaps stages for throughput.",
    ),
    'stm32_block': (
        [("CPU", "Cortex-M core", 0, 0),
         ("Flash", "program storage", 0, 1),
         ("SRAM", "data storage", 0, 2),
         ("Peripherals", "timers, converters, I/O", 1, 1),
         ("I/O", "external interfaces", 1, 2)],
        "STM32 BLOCK DIAGRAM",
        "BLOCK DIAGRAM",
        "CPU, memory and peripherals share a system bus.",
    ),
    'bus_arbitration': (
        [("Master A", "requests bus", 0, 0),
         ("Master B", "requests bus", 0, 2),
         ("Arbiter", "selects winner", 0, 1),
         ("Bus", "grants access", 1, 1)],
        "BUS ARBITRATION",
        "BLOCK DIAGRAM",
        "Arbitration guarantees one master drives the bus at a time.",
    ),
    'soc_interconnect': (
        [("CPU", "processes data", 0, 0),
         ("Memory", "stores code & data", 0, 2),
         ("Peripherals", "I/O and converters", 1, 1),
         ("Interconnect", "links all blocks", 1, 0)],
        "SoC INTERCONNECT",
        "BLOCK DIAGRAM",
        "Interconnect is the backbone that joins every SoC block.",
    ),
    'edlc_lifecycle': (
        [("Req", "define the goal", 0, 0),
         ("Spec", "quantify constraints", 0, 1),
         ("Design", "choose architecture", 0, 2),
         ("Test", "verify correctness", 1, 2),
         ("Deploy", "ship to field", 1, 1)],
        "EDLC LIFECYCLE",
        "BLOCK DIAGRAM",
        "Each EDLC phase gates the next — discipline prevents skipped steps.",
    ),
    'state_machine': (
        [("State", "current condition", 0, 0),
         ("Input", "stimulus", 0, 1),
         ("F", "transition", 0, 2),
         ("Output", "observable result", 1, 2),
         ("Next", "updated state", 1, 0)],
        "STATE MACHINE MODEL",
        "BLOCK DIAGRAM",
        "Output and next state derive from current state and input.",
    ),
    'adc_pipeline': (
        [("Analog In", "continuous signal", 0, 0),
         ("Sample", "capture at t", 0, 1),
         ("Quantize", "assign code", 0, 2),
         ("Digital Out", "binary word", 0, 3)],
        "ADC PIPELINE",
        "BLOCK DIAGRAM",
        "Sampling discretizes time; quantization discretizes amplitude.",
    ),
    'sensor_chain': (
        [("Measurand", "physical quantity", 0, 0),
         ("Transducer", "to electrical", 0, 1),
         ("Conditioning", "amplify & filter", 0, 2),
         ("ADC", "digitize", 0, 3)],
        "SENSOR SIGNAL CHAIN",
        "BLOCK DIAGRAM",
        "Each stage must preserve signal fidelity.",
    ),
    'signal_chain': (
        [("Input", "raw signal", 0, 0),
         ("Amplify", "boost amplitude", 0, 1),
         ("Filter", "remove noise", 0, 2),
         ("ADC", "digitize", 0, 3),
         ("Process", "compute result", 1, 2)],
        "ANALOG SIGNAL CHAIN",
        "BLOCK DIAGRAM",
        "Conditioning before conversion protects the ADC and improves accuracy.",
    ),
    'motor_control': (
        [("Command", "desired speed / position", 0, 0),
         ("Controller", "computes the error", 0, 1),
         ("Driver", "drives the motor", 0, 2),
         ("Motor", "produces motion", 0, 3),
         ("Feedback", "sensor returns state", 1, 2)],
        "MOTOR CONTROL LOOP",
        "BLOCK DIAGRAM",
        "Closed-loop feedback corrects the error continuously.",
    ),
    'dac_chain': (
        [("Digital", "binary word", 0, 0),
         ("DAC", "convert to analog", 0, 1),
         ("Filter", "smooth the output", 0, 2),
         ("Analog Out", "continuous signal", 0, 3)],
        "DAC SIGNAL CHAIN",
        "BLOCK DIAGRAM",
        "The reconstruction filter removes quantization images from the output.",
    ),
    'stepper_drive': (
        [("Controller", "issues step pulses", 0, 0),
         ("Driver", "amplifies to coil", 0, 1),
         ("Coil A", "phase A", 1, 0),
         ("Coil B", "phase B", 1, 1)],
        "STEPPER DRIVE SEQUENCE",
        "BLOCK DIAGRAM",
        "Alternating phases advance the rotor one step at a time.",
    ),
    'hbridge_drive': (
        [("S1", "high-side A", 0, 0),
         ("S2", "low-side A", 1, 0),
         ("S3", "high-side B", 0, 2),
         ("S4", "low-side B", 1, 2),
         ("Load", "motor", 0, 1)],
        "H-BRIDGE DRIVE",
        "BLOCK DIAGRAM",
        "Diagonal switch pairs drive the load in either direction.",
    ),
    'codec_chain': (
        [("Input", "source signal", 0, 0),
         ("Encoder", "compress", 0, 1),
         ("Bitstream", "transmit", 0, 2),
         ("Decoder", "reconstruct", 1, 2),
         ("Output", "recovered signal", 1, 1)],
        "CODEC CHAIN",
        "BLOCK DIAGRAM",
        "Encoding trades fidelity for bandwidth; decoding must reverse it.",
    ),
    'fpga_flow': (
        [("I/O", "external pins", 0, 0),
         ("CLB Array", "logic blocks", 0, 1),
         ("Routing", "interconnect", 1, 1),
         ("Config", "bitstream", 1, 0)],
        "FPGA CONFIGURATION",
        "BLOCK DIAGRAM",
        "CLBs plus routing implement any logic function when configured.",
    ),
    'asic_flow': (
        [("Spec", "define function", 0, 0),
         ("Synthesis", "RTL to gates", 0, 1),
         ("Place&Route", "physical layout", 0, 2),
         ("Fabrication", "manufacture", 0, 3)],
        "ASIC DESIGN FLOW",
        "BLOCK DIAGRAM",
        "ASICs trade high NRE for low unit cost and optimal performance.",
    ),
    'viva_flow': (
        [("Principle", "state the concept", 0, 0),
         ("Apply", "use in context", 0, 1),
         ("Trade-off", "explain the compromise", 0, 2),
         ("Limit", "state the boundaries", 1, 1)],
        "VIVA ANALYSIS FRAMEWORK",
        "BLOCK DIAGRAM",
        "A strong answer moves from principle to application to trade-off and limit.",
    ),
    'memory_map': (
        [("Vector", "reset / entry", 0, 0),
         ("Code", "instructions", 0, 1),
         ("Data", "initialized data", 0, 2),
         ("Heap", "dynamic allocation", 0, 3),
         ("Stack", "function calls", 0, 4)],
        "MEMORY MAP LAYOUT",
        "BLOCK DIAGRAM",
        "Memory grows from code to stack; each section has a distinct role.",
    ),
    'cache_dma': (
        [("CPU", "reads / writes", 0, 0),
         ("Cache", "fast local copy", 0, 1),
         ("DMA", "direct memory access", 0, 2),
         ("Memory", "main storage", 0, 3),
         ("Coherency", "keep copies consistent", 1, 1)],
        "CACHE, DMA & COHERENCY",
        "BLOCK DIAGRAM",
        "DMA bypassing the cache needs coherency handling to avoid stale data.",
    ),
}


def strip_overlapping_text(tex_path, rect):
    """Remove \put lines whose text falls inside the diagram rect.

    Returns (new_text, removed_count).
    """
    with open(tex_path) as f:
        lines = f.readlines()

    x0, y0, x1, y1 = rect
    new_lines = []
    removed = 0
    for line in lines:
        stripped = line.strip()
        # Check if this is a \put line
        if stripped.startswith('\\put('):
            # Extract the text content inside the makebox/resizebox
            # The text is after \color[HTML]{HHHHHH}
            text_match = re.search(r'\\color\[HTML\]\{[0-9A-Fa-f]+\}(.+?)\\selectfont', stripped)
            text = text_match.group(1) if text_match else ''
            # Also try without \selectfont after
            if not text:
                text_match2 = re.search(r'\\color\[HTML\]\{[0-9A-Fa-f]+\}(.+?)\}\}', stripped)
                text = text_match2.group(1) if text_match2 else ''
            text = text.strip().rstrip('}')

            if text:
                # Estimate text width using fontsize
                fs_match = re.search(r'\\fontsize\{([\d.]+)bp\}', stripped)
                fs = float(fs_match.group(1)) if fs_match else 10.0
                # Estimate text width (rough: each char ~0.5 * fontsize)
                text_w = len(text) * fs * 0.5
                text_h = fs * 1.2

                # Extract x,y from \put(x,y)
                put_match = re.match(r'\\put\(([\d.]+),([\d.]+)\)', stripped)
                if put_match:
                    px = float(put_match.group(1))
                    py = float(put_match.group(2))
                    # In LaTeX picture, y is from bottom. Convert to top-down.
                    # Page height is 841.89 (A4).
                    py_top = 841.89 - py
                    # Text box: x to x+text_w, y to y+text_h
                    if (px < x1 and px + text_w > x0 and
                        py_top - text_h < y1 and py_top > y0):
                        removed += 1
                        continue  # skip this line
        new_lines.append(line)

    return ''.join(new_lines), removed


def main():
    doc = fitz.open()
    total_painted = 0
    total_stripped = 0

    all_pages = {}
    for pno, (x0, y0, x1, y1, key) in BOARD_RECTS.items():
        all_pages[pno] = ((x0, y0, x1, y1), key)
    for pno, (rect, key) in STOCK_RECTS.items():
        all_pages[pno] = (rect, key)

    for content_pno, (rect, key) in sorted(all_pages.items()):
        png_path = ART / f'page-{content_pno:03d}.png'
        if not png_path.exists():
            print(f"skip p{content_pno}: artwork missing")
            continue

        # Strip overlapping text from .tex
        tex_path = PAGES_DIR / f'page-{content_pno:03d}.tex'
        if tex_path.exists():
            new_text, removed = strip_overlapping_text(tex_path, rect)
            if removed > 0:
                with open(tex_path, 'w') as f:
                    f.write(new_text)
                total_stripped += removed

        # Paint diagram into PNG
        page = doc.new_page(width=595.276, height=841.89)
        page.insert_image(page.rect, filename=str(png_path))
        blocks, title, subtitle, insight = DIAGRAMS[key]
        draw_step_diagram(page, rect, blocks, title, subtitle, insight)
        page.get_pixmap(matrix=fitz.Matrix(1.5, 1.5), alpha=False).save(str(png_path))
        total_painted += 1

    doc.close()
    print(f'rebuild_diagrams.py: painted {total_painted} diagrams, stripped {total_stripped} overlapping text overlays')


if __name__ == '__main__':
    main()
