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


def draw_step_diagram(pg, rect, blocks, title):
    """Draw a high-quality step-by-step block diagram.

    blocks: list of (label, row, col)
    Layout: title bar at top, then numbered step boxes in a grid with
    arrows showing the step sequence.
    """
    x0, y0, x1, y1 = rect
    w, h = x1 - x0, y1 - y0

    # Opaque white background — fully covers any text overlay underneath
    pg.draw_rect(fitz.Rect(x0, y0, x1, y1), color=None, fill=WHITE, width=0)
    # Outer border
    pg.draw_rect(fitz.Rect(x0, y0, x1, y1), color=LIGHT, fill=None, width=1)

    # Title bar (navy strip at top)
    title_h = 16
    pg.draw_rect(fitz.Rect(x0, y0, x1, y0 + title_h), color=NAVY, fill=NAVY)
    # Title text
    fs = 7.0
    while fs > 5.0 and fitz.get_text_length(title, fontname='hebo', fontsize=fs) > w - 8:
        fs -= 0.5
    tw = fitz.get_text_length(title, fontname='hebo', fontsize=fs)
    pg.insert_text((x0 + (w - tw) / 2, y0 + title_h - 4.5), title,
                   fontname='hebo', fontsize=fs, color=WHITE)

    # Step area
    sa_y0 = y0 + title_h + 4
    sa_y1 = y1 - 4
    sa_x0 = x0 + 4
    sa_x1 = x1 - 4
    grid_w = sa_x1 - sa_x0
    grid_h = sa_y1 - sa_y0

    rows = max(r for _, r, _ in blocks) + 1
    cols = max(c for _, _, c in blocks) + 1
    cell_w = grid_w / cols
    cell_h = grid_h / rows

    pos = {}
    for idx, (label, r, c) in enumerate(blocks):
        bx0 = sa_x0 + c * cell_w + cell_w * 0.08
        bx1 = sa_x0 + (c + 1) * cell_w - cell_w * 0.08
        by0 = sa_y0 + r * cell_h + cell_h * 0.12
        by1 = sa_y0 + (r + 1) * cell_h - cell_h * 0.12
        pos[idx] = (bx0, by0, bx1, by1)

        # Box with rounded feel (draw rect + fill)
        pg.draw_rect(fitz.Rect(bx0, by0, bx1, by1), color=BLUE, fill=BOX_FILL, width=1.2)

        # Step number badge (teal circle-ish)
        badge_sz = min(10, (by1 - by0) * 0.35)
        bx = bx0 + 5
        by = by0 + (by1 - by0) / 2 - badge_sz / 2
        pg.draw_rect(fitz.Rect(bx, by, bx + badge_sz, by + badge_sz),
                     color=TEAL_DK, fill=TEAL_DK)
        nfs = 6.5
        ntw = fitz.get_text_length(str(idx + 1), fontname='hebo', fontsize=nfs)
        pg.insert_text((bx + (badge_sz - ntw) / 2, by + badge_sz - 2.5),
                       str(idx + 1), fontname='hebo', fontsize=nfs, color=WHITE)

        # Label
        label_x = bx + badge_sz + 5
        label_w = bx1 - label_x - 4
        fs = 7.5
        while fs > 5.0 and fitz.get_text_length(label, fontname='hebo', fontsize=fs) > label_w:
            fs -= 0.5
        pg.insert_text((label_x, (by0 + by1) / 2 + fs * 0.35),
                       label, fontname='hebo', fontsize=fs, color=TEXT_DARK)

    # Arrows between consecutive blocks
    for i in range(len(blocks) - 1):
        src, dst = i, i + 1
        sx0, sy0, sx1, sy1 = pos[src]
        dx0, dy0, dx1, dy1 = pos[dst]
        if blocks[dst][1] == blocks[src][1]:
            draw_arrow(pg, sx1, (sy0 + sy1) / 2, dx0, (dy0 + dy1) / 2)
        elif blocks[dst][1] > blocks[src][1]:
            draw_arrow(pg, (sx0 + sx1) / 2, sy1, (dx0 + dx1) / 2, dy0)
        else:
            draw_arrow(pg, (sx0 + sx1) / 2, sy0, (dx0 + dx1) / 2, dy1)


# High-quality step diagrams per chapter
DIAGRAMS = {
    'ch1_intro': (
        [("Sensor", 0, 0), ("ADC", 0, 1), ("CPU", 0, 2), ("DAC", 0, 3), ("Output", 0, 4),
         ("Memory", 1, 2), ("Clock", 1, 1)],
        "STEP-BY-STEP: SENSOR → ADC → CPU → DAC → OUTPUT",
    ),
    'ch2_arch': (
        [("CPU Core", 0, 0), ("Bus", 0, 1), ("Memory", 0, 2), ("I/O", 0, 3),
         ("Interrupt", 1, 0), ("Clock", 1, 2)],
        "STEP-BY-STEP: CPU, BUS, MEMORY, I/O INTERCONNECT",
    ),
    'ch4_sharc': (
        [("Input A", 0, 0), ("Input B", 0, 1), ("MAC A", 1, 0), ("MAC B", 1, 1),
         ("Add", 1, 2), ("Output", 1, 3)],
        "STEP-BY-STEP: DUAL-INPUT SIMD MAC DATAPATH",
    ),
    'ch5_method': (
        [("Requirements", 0, 0), ("Specification", 0, 1), ("Design", 0, 2), ("Verification", 0, 3)],
        "STEP-BY-STEP: REQUIREMENTS → SPEC → DESIGN → VERIFY",
    ),
    'ch6_memory': (
        [("Registers", 0, 0), ("Cache", 0, 1), ("SRAM", 0, 2), ("DRAM", 0, 3), ("Flash", 0, 4)],
        "STEP-BY-STEP: REGISTERS → CACHE → SRAM → DRAM → FLASH",
    ),
    'ch8_bus': (
        [("Master 1", 0, 0), ("Master 2", 0, 2), ("Arbitration", 0, 1), ("Shared Bus", 1, 1)],
        "STEP-BY-STEP: REQUEST → ARBITRATION → GRANT",
    ),
    'ch9_soc': (
        [("CPU", 0, 0), ("Memory", 0, 2), ("Peripherals", 1, 1), ("Interconnect", 1, 0)],
        "STEP-BY-STEP: CPU, MEMORY & PERIPHERALS ON ONE DIE",
    ),
    'ch10_scalable': (
        [("Node 1", 0, 0), ("Node 2", 0, 1), ("Node 3", 0, 2), ("Node 4", 0, 3), ("Interconnect", 1, 1)],
        "STEP-BY-STEP: SCALABLE NODE INTERCONNECT",
    ),
    'ch11_alarm': (
        [("RTC", 0, 0), ("MCU", 0, 1), ("Display", 0, 2), ("Alarm", 0, 3), ("Buttons", 1, 0)],
        "STEP-BY-STEP: RTC → MCU → DISPLAY → ALARM TRIGGER",
    ),
    'ch12_hybrid': (
        [("Sensor", 0, 0), ("DSP", 0, 1), ("FPGA", 0, 2), ("MCU", 1, 1), ("Output", 1, 2)],
        "STEP-BY-STEP: SENSOR → DSP/FPGA → MCU → OUTPUT",
    ),
    'ch13_edlc': (
        [("Requirements", 0, 0), ("Specification", 0, 1), ("Design", 0, 2),
         ("Implement", 1, 2), ("Test", 1, 1), ("Deploy", 1, 0)],
        "STEP-BY-STEP: REQ → SPEC → DESIGN → IMPL → TEST → DEPLOY",
    ),
    'ch14_model': (
        [("State", 0, 0), ("Input", 0, 1), ("F", 0, 2), ("Output", 1, 2), ("Next State", 1, 0)],
        "STEP-BY-STEP: STATE + INPUT → F → OUTPUT + NEXT STATE",
    ),
    'ch15_sensor': (
        [("Measurand", 0, 0), ("Transducer", 0, 1), ("Conditioning", 0, 2), ("ADC", 0, 3), ("Digital", 0, 4)],
        "STEP-BY-STEP: MEASURAND → TRANSDUCER → CONDITION → ADC",
    ),
    'ch16_adc': (
        [("Analog In", 0, 0), ("Sample", 0, 1), ("Quantize", 0, 2), ("Digital Out", 0, 3)],
        "STEP-BY-STEP: SAMPLE → QUANTIZE → DIGITAL OUTPUT",
    ),
    'ch18_timer': (
        [("Clock", 0, 0), ("Counter", 0, 1), ("Compare", 0, 2), ("PWM Out", 0, 3)],
        "STEP-BY-STEP: CLOCK → COUNTER → COMPARE → PWM OUTPUT",
    ),
    'ch21_stepper': (
        [("Controller", 0, 0), ("Driver", 0, 1), ("Coil A", 1, 0), ("Coil B", 1, 1)],
        "STEP-BY-STEP: CONTROLLER → DRIVER → COIL A/B PHASES",
    ),
    'ch22_hbridge': (
        [("S1", 0, 0), ("S2", 1, 0), ("S3", 0, 2), ("S4", 1, 2), ("Load", 0, 1)],
        "STEP-BY-STEP: SWITCH PAIRS DRIVE LOAD BIDIRECTIONALLY",
    ),
    'ch23_codec': (
        [("Input", 0, 0), ("Encoder", 0, 1), ("Bitstream", 0, 2), ("Decoder", 1, 2), ("Output", 1, 1)],
        "STEP-BY-STEP: INPUT → ENCODE → BITSTREAM → DECODE → OUTPUT",
    ),
    'ch24_fpga': (
        [("I/O", 0, 0), ("CLB Array", 0, 1), ("Routing", 1, 1), ("Config", 1, 0)],
        "STEP-BY-STEP: I/O → CLB ARRAY → ROUTING (CONFIGURED)",
    ),
    'ch25_asic': (
        [("Spec", 0, 0), ("Synthesis", 0, 1), ("Place&Route", 0, 2), ("Fabrication", 0, 3), ("ASIC", 1, 2)],
        "STEP-BY-STEP: SPEC → SYNTHESIS → P&R → FABRICATION",
    ),
    'ch26_diag': (
        [("JTAG TAP", 0, 0), ("Boundary Scan", 0, 1), ("Debug", 0, 2), ("Test Stim", 1, 0)],
        "STEP-BY-STEP: JTAG TAP → BOUNDARY SCAN → DEBUG",
    ),
    'ch27_compare': (
        [("Criteria", 0, 0), ("Alt A", 1, 0), ("Alt B", 1, 1), ("Score", 1, 2), ("Select", 0, 2)],
        "STEP-BY-STEP: CRITERIA → ALTERNATIVES → SCORE → SELECT",
    ),
    'ch28_formula': (
        [("Variables", 0, 0), ("Formula", 0, 1), ("Substitute", 0, 2), ("Verify", 1, 1)],
        "STEP-BY-STEP: VARIABLES → FORMULA → SUBSTITUTE → VERIFY",
    ),
    'ch29_solved': (
        [("Givens", 0, 0), ("Formula", 0, 1), ("Compute", 0, 2), ("Check", 1, 1)],
        "STEP-BY-STEP: GIVENS → FORMULA → COMPUTE → CHECK",
    ),
    'ch30_viva': (
        [("Principle", 0, 0), ("Apply", 0, 1), ("Trade-off", 0, 2), ("Limit", 1, 1)],
        "STEP-BY-STEP: PRINCIPLE → APPLY → TRADE-OFF → LIMIT",
    ),
    'ch57_review': (
        [("Requirements", 0, 0), ("Candidates", 0, 1), ("Trade-off", 0, 2), ("Verify", 1, 2), ("Select", 1, 1)],
        "STEP-BY-STEP: REQUIREMENTS → CANDIDATES → TRADE-OFF → VERIFY",
    ),
    # Board photo diagrams
    'embedded_system': (
        [("Sensor", 0, 0), ("ADC", 0, 1), ("MCU", 0, 2), ("DAC", 0, 3), ("Actuator", 0, 4)],
        "STEP-BY-STEP: EMBEDDED SYSTEM SIGNAL CHAIN",
    ),
    'memory_hierarchy': (
        [("Registers", 0, 0), ("Cache", 0, 1), ("SRAM", 0, 2), ("DRAM", 0, 3), ("Flash", 0, 4)],
        "STEP-BY-STEP: MEMORY HIERARCHY (FAST → SLOW)",
    ),
    'sharc_pipeline': (
        [("Fetch", 0, 0), ("Decode", 0, 1), ("Execute", 0, 2), ("Writeback", 0, 3)],
        "STEP-BY-STEP: SHARC PIPELINE FETCH → DECODE → EXECUTE",
    ),
    'stm32_block': (
        [("CPU", 0, 0), ("Flash", 0, 1), ("SRAM", 0, 2), ("Peripherals", 1, 1), ("I/O", 1, 2)],
        "STEP-BY-STEP: STM32 BLOCK DIAGRAM",
    ),
    'bus_arbitration': (
        [("Master A", 0, 0), ("Master B", 0, 2), ("Arbiter", 0, 1), ("Bus", 1, 1)],
        "STEP-BY-STEP: REQUEST → ARBITRATION → GRANT",
    ),
    'soc_interconnect': (
        [("CPU", 0, 0), ("Memory", 0, 2), ("Peripherals", 1, 1), ("Interconnect", 1, 0)],
        "STEP-BY-STEP: SoC INTERCONNECT ARCHITECTURE",
    ),
    'edlc_lifecycle': (
        [("Req", 0, 0), ("Spec", 0, 1), ("Design", 0, 2), ("Test", 1, 2), ("Deploy", 1, 1)],
        "STEP-BY-STEP: EDLC LIFECYCLE",
    ),
    'state_machine': (
        [("State", 0, 0), ("Input", 0, 1), ("F", 0, 2), ("Output", 1, 2), ("Next", 1, 0)],
        "STEP-BY-STEP: STATE MACHINE MODEL",
    ),
    'adc_pipeline': (
        [("Analog In", 0, 0), ("Sample", 0, 1), ("Quantize", 0, 2), ("Digital Out", 0, 3)],
        "STEP-BY-STEP: ADC SAMPLE → QUANTIZE → DIGITAL OUT",
    ),
    'sensor_chain': (
        [("Measurand", 0, 0), ("Transducer", 0, 1), ("Conditioning", 0, 2), ("ADC", 0, 3)],
        "STEP-BY-STEP: SENSOR SIGNAL CHAIN",
    ),
    'signal_chain': (
        [("Input", 0, 0), ("Amplify", 0, 1), ("Filter", 0, 2), ("ADC", 0, 3), ("Process", 1, 2)],
        "STEP-BY-STEP: ANALOG SIGNAL CHAIN",
    ),
    'motor_control': (
        [("Command", 0, 0), ("Controller", 0, 1), ("Driver", 0, 2), ("Motor", 0, 3), ("Feedback", 1, 2)],
        "STEP-BY-STEP: MOTOR CONTROL LOOP",
    ),
    'dac_chain': (
        [("Digital", 0, 0), ("DAC", 0, 1), ("Filter", 0, 2), ("Analog Out", 0, 3)],
        "STEP-BY-STEP: DAC SIGNAL CHAIN",
    ),
    'stepper_drive': (
        [("Controller", 0, 0), ("Driver", 0, 1), ("Coil A", 1, 0), ("Coil B", 1, 1)],
        "STEP-BY-STEP: STEPPER MOTOR DRIVE SEQUENCE",
    ),
    'hbridge_drive': (
        [("S1", 0, 0), ("S2", 1, 0), ("S3", 0, 2), ("S4", 1, 2), ("Load", 0, 1)],
        "STEP-BY-STEP: H-BRIDGE BIDIRECTIONAL DRIVE",
    ),
    'codec_chain': (
        [("Input", 0, 0), ("Encoder", 0, 1), ("Bitstream", 0, 2), ("Decoder", 1, 2), ("Output", 1, 1)],
        "STEP-BY-STEP: CODEC ENCODE → DECODE CHAIN",
    ),
    'fpga_flow': (
        [("I/O", 0, 0), ("CLB Array", 0, 1), ("Routing", 1, 1), ("Config", 1, 0)],
        "STEP-BY-STEP: FPGA CONFIGURATION FLOW",
    ),
    'asic_flow': (
        [("Spec", 0, 0), ("Synthesis", 0, 1), ("Place&Route", 0, 2), ("Fabrication", 0, 3)],
        "STEP-BY-STEP: ASIC DESIGN FLOW",
    ),
    'viva_flow': (
        [("Principle", 0, 0), ("Apply", 0, 1), ("Trade-off", 0, 2), ("Limit", 1, 1)],
        "STEP-BY-STEP: VIVA ANALYSIS FRAMEWORK",
    ),
    'memory_map': (
        [("Vector", 0, 0), ("Code", 0, 1), ("Data", 0, 2), ("Heap", 0, 3), ("Stack", 0, 4)],
        "STEP-BY-STEP: MEMORY MAP LAYOUT",
    ),
    'cache_dma': (
        [("CPU", 0, 0), ("Cache", 0, 1), ("DMA", 0, 2), ("Memory", 0, 3), ("Coherency", 1, 1)],
        "STEP-BY-STEP: CACHE, DMA & COHERENCY",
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
        blocks, title = DIAGRAMS[key]
        draw_step_diagram(page, rect, blocks, title)
        page.get_pixmap(matrix=fitz.Matrix(1.5, 1.5), alpha=False).save(str(png_path))
        total_painted += 1

    doc.close()
    print(f'rebuild_diagrams.py: painted {total_painted} diagrams, stripped {total_stripped} overlapping text overlays')


if __name__ == '__main__':
    main()
