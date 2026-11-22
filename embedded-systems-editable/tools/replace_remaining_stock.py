#!/usr/bin/env python3
"""Replace remaining stock images with chapter-specific step-by-step block diagrams.

Beyond the 42 board photos already replaced, the source PDF reuses additional
stock images (chip photos, glyph images, board photos with POWER labels, etc.)
across many chapters. This script paints a clean background over each
stock-image rectangle and draws a chapter-appropriate step-by-step block
diagram with numbered steps, arrows, and labels.

Requires PyMuPDF. Idempotent: each run redraws the same diagrams.
"""
from pathlib import Path
import pymupdf as fitz

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / 'artwork'

NAVY = (0.039, 0.122, 0.200)      # #0A1F33
BLUE = (0.07, 0.22, 0.33)         # #123B59
TEAL = (0.090, 0.709, 0.694)      # #17B5B1
TEAL_DK = (0.082, 0.588, 0.627)   # #15A0A0
LIGHT = (0.88, 0.92, 0.94)
WHITE = (1, 1, 1)
BOX_FILL = (0.965, 0.972, 0.978)
TEXT_DARK = (0.110, 0.165, 0.210)

# page -> (rect, chapter) where chapter selects the diagram type
# Rects are (x0, y0, x1, y1) from the original PDF.
PAGES = {
    # --- Module 1: Chapters 1-14 ---
    # x569 (glyph image) - ch1
    13: ((172.4, 325.0, 422.9, 509.8), 'ch1_intro'),
    # x596 - ch2
    16: ((174.3, 331.8, 421.0, 516.9), 'ch2_arch'),
    # x604 (wide strip) - ch2
    17: ((47.0, 324.6, 548.3, 467.1), 'ch2_arch'),
    # x697 - ch4
    28: ((86.9, 246.5, 508.3, 495.1), 'ch4_sharc'),
    # x596 - ch5
    32: ((174.6, 254.0, 420.6, 438.5), 'ch5_method'),
    # x733 - ch5
    33: ((204.1, 295.2, 391.2, 544.6), 'ch5_method'),
    # x569 - ch6
    35: ((142.4, 241.0, 452.8, 470.1), 'ch6_memory'),
    38: ((142.5, 262.5, 452.7, 491.4), 'ch6_memory'),
    # x814 (wide strip) - ch8
    44: ((20.0, 320.5, 575.3, 413.1), 'ch8_bus'),
    # x733 - ch9
    46: ((207.7, 283.1, 387.5, 522.9), 'ch9_soc'),
    # x814 (wide strip) - ch10
    52: ((20.0, 335.5, 575.3, 428.0), 'ch10_scalable'),
    # x569 - ch11
    56: ((129.3, 253.8, 466.0, 502.3), 'ch11_alarm'),
    # x733 - ch12
    58: ((228.0, 357.5, 367.3, 543.3), 'ch12_hybrid'),
    # x596 - ch12
    59: ((174.0, 307.4, 421.2, 492.8), 'ch12_hybrid'),
    # x596 - ch13
    62: ((174.1, 320.6, 421.1, 505.8), 'ch13_edlc'),
    # x733 - ch14
    64: ((203.9, 278.2, 391.3, 528.1), 'ch14_model'),
    # x596 - ch14
    66: ((131.5, 275.0, 463.8, 524.3), 'ch14_model'),

    # --- Module 2: Chapters 15-30 ---
    # x975 (ADC+PGA chip) - ch15
    70: ((160.5, 287.9, 434.8, 473.0), 'ch15_sensor'),
    # x975 - ch16
    77: ((129.4, 289.4, 465.8, 516.4), 'ch16_adc'),
    79: ((160.4, 220.6, 434.9, 405.9), 'ch16_adc'),
    # x1102 (board POWER) - ch18
    87: ((173.1, 259.6, 422.2, 508.7), 'ch18_timer'),
    88: ((185.7, 292.1, 409.6, 516.1), 'ch18_timer'),
    89: ((173.1, 269.6, 422.2, 518.7), 'ch18_timer'),
    # x569 - ch21
    105: ((171.6, 345.5, 423.7, 531.6), 'ch21_stepper'),
    106: ((172.0, 276.2, 423.2, 461.6), 'ch21_stepper'),
    # x596 - ch22
    113: ((171.8, 286.9, 423.5, 472.7), 'ch22_hbridge'),
    114: ((171.5, 337.3, 423.8, 523.5), 'ch22_hbridge'),
    115: ((172.4, 291.6, 422.9, 476.5), 'ch22_hbridge'),
    116: ((134.9, 307.3, 460.3, 547.4), 'ch22_hbridge'),
    # x596 - ch23
    118: ((131.7, 255.6, 463.6, 504.5), 'ch23_codec'),
    119: ((131.1, 294.1, 464.2, 543.9), 'ch23_codec'),
    # x733 - ch24
    122: ((228.1, 312.1, 367.2, 497.6), 'ch24_fpga'),
    # x596 - ch25
    124: ((173.7, 323.5, 421.6, 509.4), 'ch25_asic'),
    # x1102 - ch26
    127: ((185.8, 251.5, 409.5, 475.3), 'ch26_diag'),
    # x596 - ch27
    131: ((145.7, 327.4, 449.6, 555.4), 'ch27_compare'),
    # x733 - ch27
    132: ((211.1, 312.5, 384.1, 543.1), 'ch27_compare'),

    # --- ch30 Viva ---
    136: ((203.9, 278.2, 391.3, 528.1), 'ch30_viva'),
    137: ((176.5, 137.7, 418.7, 319.4), 'ch30_viva'),
    138: ((174.6, 137.7, 420.7, 319.4), 'ch30_viva'),
    139: ((206.9, 135.6, 388.4, 317.1), 'ch30_viva'),

    # --- Extended reference pages (E2.x - E29.x) ---
    # E2.x -> ch6 Memory
    223: ((166.4, 261.8, 428.8, 455.4), 'ch6_memory'),
    224: ((166.4, 271.6, 428.8, 465.2), 'ch6_memory'),
    # E3.x -> ch8 Bus
    227: ((43.0, 313.7, 552.3, 398.6), 'ch8_bus'),
    # E4.x -> ch4 DSP
    228: ((117.1, 274.5, 478.1, 487.5), 'ch4_sharc'),
    229: ((117.1, 232.1, 478.1, 445.1), 'ch4_sharc'),
    # E8.x -> ch18 Timers
    238: ((191.1, 279.1, 404.1, 492.1), 'ch18_timer'),
    239: ((204.0, 223.9, 391.3, 411.1), 'ch18_timer'),
    # E10.x -> ch23 CODEC
    244: ((197.0, 292.7, 398.3, 441.2), 'ch23_codec'),
    248: ((197.0, 289.8, 398.3, 438.4), 'ch25_asic'),
    # E13.x -> ch26 Diagnostic
    249: ((126.6, 235.0, 468.7, 491.5), 'ch26_diag'),
    250: ((155.6, 232.1, 439.6, 445.1), 'ch26_diag'),
    # E15.x -> ch27 Comparison
    252: ((241.9, 283.3, 353.4, 431.9), 'ch27_compare'),
    253: ((187.6, 275.5, 407.7, 424.1), 'ch16_adc'),
    255: ((241.9, 330.2, 353.4, 478.8), 'ch29_solved'),
    # E18.x -> ch30 Viva
    257: ((198.6, 150.6, 396.7, 299.2), 'ch30_viva'),
    # E19.x -> ch57 Review
    258: ((197.0, 249.0, 398.3, 397.5), 'ch57_review'),
    259: ((241.9, 239.4, 353.4, 388.0), 'ch57_review'),
    # E21.x -> ch16 ADC / ch21 Stepper
    266: ((187.6, 262.1, 407.7, 410.7), 'ch16_adc'),
    268: ((187.6, 264.3, 407.7, 412.8), 'ch21_stepper'),
    269: ((187.6, 286.5, 407.7, 435.1), 'ch22_hbridge'),
    270: ((187.6, 326.4, 407.7, 475.0), 'ch18_timer'),
    271: ((187.6, 273.9, 407.7, 422.5), 'ch27_compare'),
    # E27.x -> ch15 Sensor
    286: ((187.6, 238.7, 407.7, 387.3), 'ch15_sensor'),
    # E28.x -> ch18 Timers / ch28
    290: ((191.1, 236.3, 404.1, 449.3), 'ch18_timer'),
    291: ((198.6, 262.1, 396.7, 410.7), 'ch28_formula'),
    292: ((155.6, 263.9, 439.6, 476.8), 'ch28_formula'),
    # E29.x -> ch57 Review
    293: ((47.0, 282.6, 548.3, 425.2), 'ch57_review'),
    294: ((241.9, 236.1, 353.4, 384.7), 'ch57_review'),
}


def draw_arrow(pg, x0, y0, x1, y1, color=TEAL_DK):
    pg.draw_line(fitz.Point(x0, y0), fitz.Point(x1, y1), color=color, width=1.2)
    dx, dy = x1 - x0, y1 - y0
    L = (dx * dx + dy * dy) ** 0.5
    if L < 1:
        return
    ux, uy = dx / L, dy / L
    px, py = -uy, ux
    hl = 5
    for sign in (-1, 1):
        ax = x1 - hl * ux + hl * 0.35 * sign * px
        ay = y1 - hl * uy + hl * 0.35 * sign * py
        pg.draw_line(fitz.Point(x1, y1), fitz.Point(ax, ay), color=color, width=1.2)


def draw_step_diagram(pg, rect, blocks, title):
    """Draw a step-by-step block diagram with numbered steps inside rect.

    blocks: list of (label, row, col)
    """
    x0, y0, x1, y1 = rect
    w, h = x1 - x0, y1 - y0

    # Background
    pg.draw_rect(fitz.Rect(x0, y0, x1, y1), color=LIGHT, fill=WHITE, width=1)

    # Title
    pg.insert_text((x0 + 6, y0 + 10), title, fontname='hebo', fontsize=6.5, color=TEAL_DK)

    rows = max(r for _, r, _ in blocks) + 1
    cols = max(c for _, _, c in blocks) + 1
    pad = 6
    grid_w = w - 2 * pad
    grid_h = h - 2 * pad - 14  # leave room for title
    cell_w = grid_w / cols
    cell_h = grid_h / rows

    pos = {}
    for idx, (label, r, c) in enumerate(blocks):
        bx0 = x0 + pad + c * cell_w + cell_w * 0.10
        bx1 = x0 + pad + (c + 1) * cell_w - cell_w * 0.10
        by0 = y0 + pad + 14 + r * cell_h + cell_h * 0.15
        by1 = y0 + pad + 14 + (r + 1) * cell_h - cell_h * 0.10
        pos[idx] = (bx0, by0, bx1, by1)
        pg.draw_rect(fitz.Rect(bx0, by0, bx1, by1), color=BLUE, fill=BOX_FILL, width=1.0)
        # Step number badge
        pg.draw_rect(fitz.Rect(bx0 + 2, by0 + 2, bx0 + 11, by0 + 11), color=TEAL_DK, fill=TEAL_DK)
        pg.insert_text((bx0 + 3.5, by0 + 10), str(idx + 1), fontname='hebo', fontsize=5.5, color=WHITE)
        # Label
        fs = 7.0
        label_w = bx1 - bx0 - 14
        while fs > 4.5 and fitz.get_text_length(label, fontname='hebo', fontsize=fs) > label_w:
            fs -= 0.5
        tw = fitz.get_text_length(label, fontname='hebo', fontsize=fs)
        pg.insert_text((bx0 + 8 + (label_w - tw) / 2, (by0 + by1) / 2 + fs * 0.35),
                       label, fontname='hebo', fontsize=fs, color=TEXT_DARK)

    # Arrows between consecutive blocks (row-major)
    for i in range(len(blocks) - 1):
        src, dst = i, i + 1
        sx0, sy0, sx1, sy1 = pos[src]
        bx0_, by0_, bx1_, by1_ = pos[dst]
        if blocks[dst][1] == blocks[src][1]:
            draw_arrow(pg, sx1, (sy0 + sy1) / 2, bx0_, (by0_ + by1_) / 2)
        elif blocks[dst][1] > blocks[src][1]:
            draw_arrow(pg, (sx0 + sx1) / 2, sy1, (bx0_ + bx1_) / 2, by0_)
        else:
            draw_arrow(pg, (sx0 + sx1) / 2, sy0, (bx0_ + bx1_) / 2, by1_)


# Chapter-specific step-by-step diagrams
DIAGRAMS = {
    'ch1_intro': (
        [("Sensor", 0, 0), ("ADC", 0, 1), ("CPU", 0, 2), ("DAC", 0, 3), ("Output", 0, 4),
         ("Memory", 1, 2), ("Clock", 1, 1)],
        "STEP 1: SENSOR -> ADC -> CPU -> DAC -> OUTPUT",
    ),
    'ch2_arch': (
        [("CPU", 0, 1), ("Memory", 1, 0), ("Bus", 1, 1), ("I/O", 1, 2)],
        "STEP 1: CPU, MEMORY, BUS AND I/O INTERCONNECT",
    ),
    'ch4_sharc': (
        [("Input A", 0, 0), ("Input B", 0, 1), ("MAC A", 1, 0), ("MAC B", 1, 1), ("Add", 1, 2), ("Out", 1, 3)],
        "STEP 1: DUAL-INPUT SIMD MAC DATAPATH",
    ),
    'ch5_method': (
        [("Requirements", 0, 0), ("Specification", 0, 1), ("Design", 0, 2), ("Verification", 0, 3)],
        "STEP 1: REQUIREMENTS -> SPEC -> DESIGN -> VERIFY",
    ),
    'ch6_memory': (
        [("Registers", 0, 0), ("Cache", 0, 1), ("SRAM", 0, 2), ("DRAM", 0, 3), ("Flash", 0, 4)],
        "STEP 1: REGISTERS -> CACHE -> SRAM -> DRAM -> FLASH",
    ),
    'ch8_bus': (
        [("Master 1", 0, 0), ("Master 2", 0, 2), ("Arbitration", 0, 1), ("Shared Bus", 1, 1)],
        "STEP 1: MASTER REQUEST -> ARBITRATION -> BUS GRANT",
    ),
    'ch9_soc': (
        [("CPU", 0, 0), ("Memory", 0, 2), ("Peripherals", 1, 1), ("Interconnect", 1, 0)],
        "STEP 1: CPU, MEMORY AND PERIPHERALS ON ONE DIE",
    ),
    'ch10_scalable': (
        [("Node 1", 0, 0), ("Node 2", 0, 1), ("Node 3", 0, 2), ("Node 4", 0, 3), ("Interconnect", 1, 1)],
        "STEP 1: SCALABLE NODE-TO-NODE INTERCONNECT",
    ),
    'ch11_alarm': (
        [("RTC", 0, 0), ("MCU", 0, 1), ("Display", 0, 2), ("Alarm", 0, 3), ("Buttons", 1, 0)],
        "STEP 1: RTC -> MCU -> DISPLAY AND ALARM TRIGGER",
    ),
    'ch12_hybrid': (
        [("Sensor", 0, 0), ("DSP", 0, 1), ("FPGA", 0, 2), ("MCU", 1, 1), ("Output", 1, 2)],
        "STEP 1: SENSOR -> DSP/FPGA -> MCU -> OUTPUT",
    ),
    'ch13_edlc': (
        [("Requirements", 0, 0), ("Specification", 0, 1), ("Design", 0, 2),
         ("Implement", 1, 2), ("Test", 1, 1), ("Deploy", 1, 0)],
        "STEP 1: REQ -> SPEC -> DESIGN -> IMPL -> TEST -> DEPLOY",
    ),
    'ch14_model': (
        [("State", 0, 0), ("Input", 0, 1), ("F", 0, 2), ("Output", 1, 2), ("Next", 1, 0)],
        "STEP 1: STATE + INPUT -> F -> OUTPUT + NEXT STATE",
    ),
    'ch15_sensor': (
        [("Measurand", 0, 0), ("Transducer", 0, 1), ("Conditioning", 0, 2), ("ADC", 0, 3), ("Digital", 0, 4)],
        "STEP 1: MEASURAND -> TRANSDUCER -> CONDITION -> ADC",
    ),
    'ch16_adc': (
        [("Analog In", 0, 0), ("Sample", 0, 1), ("Quantize", 0, 2), ("Digital Out", 0, 3)],
        "STEP 1: SAMPLE -> QUANTIZE -> DIGITAL OUTPUT",
    ),
    'ch18_timer': (
        [("Clock", 0, 0), ("Counter", 0, 1), ("Compare", 0, 2), ("PWM Out", 0, 3)],
        "STEP 1: CLOCK -> COUNTER -> COMPARE -> PWM OUTPUT",
    ),
    'ch21_stepper': (
        [("Controller", 0, 0), ("Driver", 0, 1), ("Coil A", 1, 0), ("Coil B", 1, 1)],
        "STEP 1: CONTROLLER -> DRIVER -> COIL A/B PHASES",
    ),
    'ch22_hbridge': (
        [("S1", 0, 0), ("S2", 1, 0), ("S3", 0, 2), ("S4", 1, 2), ("Load", 0, 1)],
        "STEP 1: SWITCH PAIRS DRIVE LOAD BIDIRECTIONALLY",
    ),
    'ch23_codec': (
        [("Input", 0, 0), ("Encoder", 0, 1), ("Bitstream", 0, 2), ("Decoder", 1, 2), ("Output", 1, 1)],
        "STEP 1: INPUT -> ENCODE -> BITSTREAM -> DECODE -> OUTPUT",
    ),
    'ch24_fpga': (
        [("I/O", 0, 0), ("CLB Array", 0, 1), ("Routing", 1, 1), ("Config", 1, 0)],
        "STEP 1: I/O -> CLB ARRAY -> ROUTING (CONFIGURED)",
    ),
    'ch25_asic': (
        [("Spec", 0, 0), ("Synthesis", 0, 1), ("Place&Route", 0, 2), ("Fabrication", 0, 3), ("ASIC", 1, 2)],
        "STEP 1: SPEC -> SYNTHESIS -> P&R -> FABRICATION",
    ),
    'ch26_diag': (
        [("JTAG TAP", 0, 0), ("Boundary Scan", 0, 1), ("Debug", 0, 2), ("Test Stim", 1, 0)],
        "STEP 1: JTAG TAP -> BOUNDARY SCAN -> DEBUG",
    ),
    'ch27_compare': (
        [("Criteria", 0, 0), ("Alt A", 1, 0), ("Alt B", 1, 1), ("Score", 1, 2), ("Select", 0, 2)],
        "STEP 1: CRITERIA -> ALTERNATIVES -> SCORE -> SELECT",
    ),
    'ch28_formula': (
        [("Variables", 0, 0), ("Formula", 0, 1), ("Substitute", 0, 2), ("Verify", 1, 1)],
        "STEP 1: VARIABLES -> FORMULA -> SUBSTITUTE -> VERIFY",
    ),
    'ch29_solved': (
        [("Givens", 0, 0), ("Formula", 0, 1), ("Compute", 0, 2), ("Check", 1, 1)],
        "STEP 1: GIVENS -> FORMULA -> COMPUTE -> CHECK",
    ),
    'ch30_viva': (
        [("Principle", 0, 0), ("Apply", 0, 1), ("Trade-off", 0, 2), ("Limit", 1, 1)],
        "STEP 1: PRINCIPLE -> APPLY -> TRADE-OFF -> LIMIT",
    ),
    'ch57_review': (
        [("Requirements", 0, 0), ("Candidates", 0, 1), ("Trade-off", 0, 2), ("Verify", 1, 2), ("Select", 1, 1)],
        "STEP 1: REQUIREMENTS -> CANDIDATES -> TRADE-OFF -> VERIFY",
    ),
}


def main():
    doc = fitz.open()
    count = 0
    for page_no, (rect, key) in PAGES.items():
        path = ART / f'page-{page_no:03d}.png'
        if not path.exists():
            print(f"skip p{page_no}: artwork missing")
            continue
        page = doc.new_page(width=595.276, height=841.89)
        page.insert_image(page.rect, filename=str(path))
        blocks, title = DIAGRAMS[key]
        draw_step_diagram(page, rect, blocks, title)
        page.get_pixmap(matrix=fitz.Matrix(1.5, 1.5), alpha=False).save(str(path))
        count += 1
    doc.close()
    print(f'replace_remaining_stock.py: {count} remaining stock images replaced with step-by-step diagrams')


if __name__ == '__main__':
    main()
