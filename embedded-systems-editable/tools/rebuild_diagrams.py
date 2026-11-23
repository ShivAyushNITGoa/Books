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
    # ---- Round 2: remaining stock photos across all chapters ----
    # Module 1
    11: ((187.6, 268.0, 407.6, 442.3), 'ch1_formal'),
    12: ((185.7, 320.9, 409.6, 481.2), 'ch1_hw_sw'),
    19: ((117.2, 288.7, 478.1, 555.1), 'ch2_board'),
    21: ((224.0, 342.3, 371.3, 517.3), 'ch3_arm'),
    22: ((145.8, 296.5, 449.5, 468.7), 'ch3_datapath'),
    23: ((11.5, 285.2, 583.8, 499.9), 'ch3_pipeline'),
    27: ((10.0, 288.8, 585.3, 558.1), 'ch4_dsp'),
    29: ((68.3, 277.7, 526.9, 548.3), 'ch4_dsp_mcu'),
    37: ((182.7, 276.3, 412.5, 506.2), 'ch6_dram_flash'),
    40: ((11.5, 257.0, 583.8, 522.8), 'ch7_arith'),
    43: ((73.4, 262.3, 521.9, 466.0), 'ch8_buses'),
    48: ((180.1, 260.0, 415.2, 540.2), 'ch9_boot'),
    49: ((63.4, 272.0, 531.9, 535.5), 'ch9_snapdragon'),
    51: ((187.6, 305.3, 407.7, 544.7), 'ch10_amba'),
    # Module 2
    71: ((117.8, 277.5, 477.4, 547.8), 'ch15_temp_sensor'),
    72: ((47.0, 259.6, 548.3, 487.7), 'ch15_temp_module'),
    73: ((104.3, 253.3, 491.0, 511.1), 'ch15_accel'),
    75: ((165.9, 327.2, 429.4, 502.9), 'ch16_adc_op'),
    76: ((167.6, 335.6, 427.7, 511.1), 'ch16_resolution'),
    78: ((180.3, 370.7, 414.9, 546.8), 'ch16_sigma_delta'),
    80: ((174.5, 222.6, 420.8, 438.8), 'ch16_adc_num'),
    83: ((52.2, 272.0, 543.0, 489.4), 'ch17_r2r_dac'),
    91: ((209.6, 319.6, 385.7, 495.7), 'ch19_servo'),
    92: ((126.5, 246.6, 468.8, 529.5), 'ch19_servo_pwm'),
    94: ((118.1, 263.3, 477.2, 502.9), 'ch20_relay'),
    95: ((91.5, 241.4, 503.8, 516.5), 'ch20_protect'),
    99: ((156.2, 246.6, 439.1, 529.5), 'ch21_microstep'),
    110: ((160.6, 240.6, 434.6, 514.6), 'ch24_fpga_board'),
    128: ((154.6, 298.6, 440.7, 538.6), 'ch28_fir'),
    # Module 3/4 chapters
    159: ((114.2, 602.4, 288.8, 733.0), 'ch38_rtos'),
    167: ((128.0, 586.0, 275.0, 733.0), 'ch41_i2c'),
    169: ((102.2, 583.9, 300.8, 733.0), 'ch42_spi'),
    171: ((149.8, 629.7, 253.2, 733.0), 'ch43_can'),
    188: ((150.9, 633.7, 252.1, 733.0), 'ch50_elevator'),
    192: ((55.0, 630.4, 348.0, 713.8), 'ch51_system'),
    # Appendix / extended reference
    214: ((40.0, 166.3, 555.3, 320.9), 'ch57_review'),
    215: ((40.0, 364.9, 555.3, 519.5), 'ch57_review'),
    216: ((40.0, 299.7, 555.3, 454.3), 'ch57_review'),
    219: ((40.0, 296.6, 555.3, 451.2), 'ch57_review'),
    225: ((40.0, 270.3, 555.3, 504.2), 'ch8_amba_hier'),
    # E20 board photos
    260: ((132.2, 224.6, 463.1, 461.4), 'board_arduino'),
    261: ((140.4, 223.8, 454.8, 459.6), 'board_stm32'),
    262: ((108.0, 216.7, 487.3, 442.3), 'board_rp2040'),
    263: ((212.8, 196.4, 382.5, 422.7), 'board_esp32'),
    264: ((121.0, 225.7, 474.3, 464.2), 'board_ads1115'),
    265: ((186.0, 215.0, 409.3, 438.2), 'board_mcp4725'),
    # E30/E33 board photos
    296: ((147.5, 228.6, 447.8, 453.8), 'board_ina219'),
    297: ((140.5, 236.1, 454.8, 471.2), 'board_max31850'),
    298: ((185.4, 228.0, 409.9, 452.5), 'board_mcp25625'),
    304: ((161.6, 242.8, 433.7, 486.6), 'board_drv8833'),
    310: ((177.8, 232.3, 417.5, 472.1), 'board_ina226'),
    312: ((137.1, 240.5, 458.1, 481.4), 'board_mcp3008'),
    314: ((134.1, 217.9, 461.2, 456.1), 'board_mcp4728'),
    316: ((179.5, 229.8, 415.8, 466.2), 'board_pca9685'),
    318: ((172.6, 220.4, 422.7, 470.4), 'board_drv8825'),
    320: ((177.3, 229.4, 418.0, 465.2), 'board_sn65hvd230'),
    322: ((182.9, 224.7, 412.3, 454.1), 'board_max6675'),
    324: ((140.5, 229.4, 454.7, 465.2), 'board_adxl345'),
    326: ((138.3, 231.8, 456.9, 471.0), 'board_bmp280'),
    328: ((181.3, 227.1, 413.9, 459.7), 'board_fram'),
    # ---- Round 3: diagrams for "Extended design notes" pages with large gaps ----
    158: ((40.0, 595.0, 555.3, 750.0), 'ch37_intr_flow'),
    161: ((40.0, 610.0, 555.3, 750.0), 'ch38_rtos_tasks'),
    162: ((40.0, 615.0, 555.3, 750.0), 'ch39_sched_analysis'),
    173: ((40.0, 550.0, 555.3, 750.0), 'ch43_can_topology'),
    176: ((40.0, 590.0, 555.3, 750.0), 'ch44_tcp_stack'),
    197: ((40.0, 615.0, 555.3, 750.0), 'ch52_pbx_arch'),
    200: ((40.0, 590.0, 555.3, 750.0), 'ch53_stb_arch'),
    203: ((40.0, 615.0, 555.3, 750.0), 'ch54_inkjet_arch'),
    209: ((40.0, 520.0, 555.3, 750.0), 'ch56_pda_arch'),
    212: ((40.0, 450.0, 555.3, 800.0), 'ref_hierarchy'),
    213: ((40.0, 360.0, 555.3, 800.0), 'net_protocol_stack'),
    206: ((40.0, 620.0, 555.3, 755.0), 'ch55_laser_arch'),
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
    # Draw a filled white rectangle along the arrow path first (wide
    # enough to cover any underlying text), then draw the colored
    # arrow on top. Arrows are routed along block edges (top of block
    # for horizontal, right edge for vertical) so the white strip
    # only needs to cover a thin band.
    hl = 6
    dx, dy = x1 - x0, y1 - y0
    L = (dx * dx + dy * dy) ** 0.5
    if L < 1:
        return
    ux, uy = dx / L, dy / L
    px, py = -uy, ux

    half_w = 16  # half-width of white strip — wide enough to cover text
    ext = hl + 4

    c0x = x0 - ux * ext + px * half_w
    c0y = y0 - uy * ext + py * half_w
    c1x = x1 + ux * ext + px * half_w
    c1y = y1 + uy * ext + py * half_w
    c2x = x1 + ux * ext - px * half_w
    c2y = y1 + uy * ext - py * half_w
    c3x = x0 - ux * ext - px * half_w
    c3y = y0 - uy * ext - py * half_w

    pg.draw_polyline([fitz.Point(c0x, c0y), fitz.Point(c1x, c1y),
                      fitz.Point(c2x, c2y), fitz.Point(c3x, c3y)],
                     color=None, fill=WHITE, width=0, closePath=True)

    pg.draw_line(fitz.Point(x0, y0), fitz.Point(x1, y1), color=color, width=width)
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
    while fs > 5.0 and fitz.get_text_length(title, fontname='hebo', fontsize=fs) > w - 8:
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
        while fs > 5.5 and fitz.get_text_length(label, fontname='hebo', fontsize=fs) > label_w:
            fs -= 0.5
        pg.insert_text((label_x, by0 + (by1 - by0) * 0.40),
                       label, fontname='hebo', fontsize=fs, color=NAVY)

        # Description (regular font — more readable at small sizes than bold)
        # Wrap to two lines when needed instead of shrinking below 5.5pt.
        if desc:
            dfs = 6.0
            if fitz.get_text_length(desc, fontname='helv', fontsize=dfs) > label_w:
                dfs = 5.5
            # Word-wrap the description to lines that fit at dfs
            desc_words = desc.split()
            desc_lines = []
            cur = ""
            for dw in desc_words:
                test = (cur + " " + dw).strip()
                if fitz.get_text_length(test, fontname='helv', fontsize=dfs) <= label_w:
                    cur = test
                else:
                    if cur:
                        desc_lines.append(cur)
                    cur = dw
            if cur:
                desc_lines.append(cur)
            # Draw up to 2 lines; drop overflow beyond 2 lines
            desc_y = by0 + (by1 - by0) * 0.68
            for dl in desc_lines[:2]:
                pg.insert_text((label_x, desc_y), dl,
                               fontname='helv', fontsize=dfs, color=TEXT_DARK)
                desc_y += dfs + 1.0

    # Arrows between consecutive blocks.
    # Route horizontal arrows along the top of blocks (just below the
    # teal accent strip, well above the label/description text at 40%
    # of block height) and vertical arrows along the right edge of
    # blocks (right of the badge/label text which occupies the left
    # ~60% of the block) so arrows never cross text.
    for i in range(len(blocks) - 1):
        src, dst = i, i + 1
        sx0, sy0, sx1, sy1 = pos[src]
        dx0, dy0, dx1, dy1 = pos[dst]
        if blocks[dst][2] == blocks[src][2]:
            # Same row: horizontal arrow at top of block (below accent strip)
            draw_arrow(pg, sx1, sy0 + 3, dx0, dy0 + 3)
        elif blocks[dst][2] > blocks[src][2]:
            # Next row: vertical arrow at right edge (right of text)
            draw_arrow(pg, sx1 - 2, sy1, dx1 - 2, dy0)
        else:
            # Previous row: vertical arrow at right edge
            draw_arrow(pg, sx1 - 2, sy0, dx1 - 2, dy1)

    # Insight footer
    if insight:
        iy = y1 - 4
        pg.draw_rect(fitz.Rect(x0, iy - 11, x1, iy), color=None, fill=(0.94, 0.96, 0.97), width=0)
        pg.draw_line(fitz.Point(x0, iy - 11), fitz.Point(x1, iy - 11), color=TEAL_DK, width=0.8)
        igs = 6.0
        while igs > 5.0 and fitz.get_text_length(insight, fontname='hebo', fontsize=igs) > w - 10:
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
         ("Verification", "prove it meets spec", 0, 3), ("Deploy", "ship and monitor", 1, 2),
         ],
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
         ("Shared Bus", "grants access to all", 1, 1), ("Protocol", "defines access rules", 1, 0),
         ],
        "BUS ARBITRATION — STEP BY STEP",
        "CHAPTER 8 · BUS & INTERFACE",
        "Key insight: Arbitration ensures only one master drives the shared bus at a time.",
    ),
    'ch9_soc': (
        [("CPU", "processes data", 0, 0),
         ("Memory", "stores code & data", 0, 2),
         ("Peripherals", "I/O, timers, converters", 1, 1),
         ("Interconnect", "links all blocks", 1, 0), ("Clock", "synchronizes all blocks", 0, 1),
         ],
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
         ("Digital Out", "binary word", 0, 3), ("Hold", "freeze sample value", 1, 1),
         ],
        "ADC CONVERSION — STEP BY STEP",
        "CHAPTER 16 · ANALOG-TO-DIGITAL CONVERSION",
        "Key insight: Sampling captures in time; quantization discretizes in amplitude.",
    ),
    'ch18_timer': (
        [("Clock", "timer input source", 0, 0),
         ("Counter", "increments on each tick", 0, 1),
         ("Compare", "matches against value", 0, 2),
         ("PWM Out", "sets duty cycle", 0, 3), ("Prescaler", "divides clock for range", 1, 0),
         ],
        "TIMER / PWM GENERATION — STEP BY STEP",
        "CHAPTER 18 · TIMERS & PWM",
        "Key insight: Counter + compare register produces precise PWM duty cycles.",
    ),
    'ch21_stepper': (
        [("Controller", "issues step pulses", 0, 0),
         ("Driver", "amplifies to coil current", 0, 1),
         ("Coil A", "phase A energized", 1, 0),
         ("Coil B", "phase B energized", 1, 1), ("Feedback", "confirms step position", 0, 2),
         ],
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
         ("Config", "bitstream programs the FPGA", 1, 0), ("BRAM", "on-chip block RAM", 0, 2),
         ],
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
         ("Test Stim", "apply test patterns", 1, 0), ("Shift Reg", "moves test data", 1, 1),
         ],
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
         ("Verify", "check units & plausibility", 1, 1), ("Solve", "compute the result", 1, 0),
         ],
        "FORMULA-BASED SOLVING — STEP BY STEP",
        "CHAPTER 28 · FORMULAS & ANALYSIS",
        "Key insight: Always verify units and sanity-check the result against the model.",
    ),
    'ch29_solved': (
        [("Givens", "read the problem data", 0, 0),
         ("Formula", "choose the governing equation", 0, 1),
         ("Compute", "carry out the arithmetic", 0, 2),
         ("Check", "validate the answer", 1, 1), ("Answer", "state the final answer", 1, 0),
         ],
        "SOLVED PROBLEM METHOD — STEP BY STEP",
        "CHAPTER 29 · SOLVED EXAMPLES",
        "Key insight: A complete solution states the model, substitutes numbers and checks the result.",
    ),
    'ch30_viva': (
        [("Principle", "state the concept", 0, 0),
         ("Apply", "use it in context", 0, 1),
         ("Trade-off", "explain the compromise", 0, 2),
         ("Limit", "state the boundaries", 1, 1), ("Evaluate", "judge the trade-offs", 1, 0),
         ],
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
         ("Writeback", "store the result", 0, 3), ("Mem", "memory access phase", 0, 3),
         ],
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
         ("Bus", "grants access", 1, 1), ("Protocol", "defines access rules", 1, 0),
         ],
        "BUS ARBITRATION",
        "BLOCK DIAGRAM",
        "Arbitration guarantees one master drives the bus at a time.",
    ),
    'soc_interconnect': (
        [("CPU", "processes data", 0, 0),
         ("Memory", "stores code & data", 0, 2),
         ("Peripherals", "I/O and converters", 1, 1),
         ("Interconnect", "links all blocks", 1, 0), ("Clock", "synchronizes all blocks", 0, 1),
         ],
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
         ("Digital Out", "binary word", 0, 3), ("Hold", "freeze sample value", 1, 1),
         ],
        "ADC PIPELINE",
        "BLOCK DIAGRAM",
        "Sampling discretizes time; quantization discretizes amplitude.",
    ),
    'sensor_chain': (
        [("Measurand", "physical quantity", 0, 0),
         ("Transducer", "to electrical", 0, 1),
         ("Conditioning", "amplify & filter", 0, 2),
         ("ADC", "digitize", 0, 3), ("Interface", "electrical adaptation", 1, 0),
         ],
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
         ("Analog Out", "continuous signal", 0, 3), ("Latch", "capture digital input", 0, 0),
         ],
        "DAC SIGNAL CHAIN",
        "BLOCK DIAGRAM",
        "The reconstruction filter removes quantization images from the output.",
    ),
    'stepper_drive': (
        [("Controller", "issues step pulses", 0, 0),
         ("Driver", "amplifies to coil", 0, 1),
         ("Coil A", "phase A", 1, 0),
         ("Coil B", "phase B", 1, 1), ("Feedback", "confirms step position", 0, 2),
         ],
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
         ("Config", "bitstream", 1, 0), ("BRAM", "on-chip block RAM", 0, 2),
         ],
        "FPGA CONFIGURATION",
        "BLOCK DIAGRAM",
        "CLBs plus routing implement any logic function when configured.",
    ),
    'asic_flow': (
        [("Spec", "define function", 0, 0),
         ("Synthesis", "RTL to gates", 0, 1),
         ("Place&Route", "physical layout", 0, 2),
         ("Fabrication", "manufacture", 0, 3), ("Verify", "sign-off and test", 1, 1),
         ],
        "ASIC DESIGN FLOW",
        "BLOCK DIAGRAM",
        "ASICs trade high NRE for low unit cost and optimal performance.",
    ),
    'viva_flow': (
        [("Principle", "state the concept", 0, 0),
         ("Apply", "use in context", 0, 1),
         ("Trade-off", "explain the compromise", 0, 2),
         ("Limit", "state the boundaries", 1, 1), ("Evaluate", "judge the trade-offs", 1, 0),
         ],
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
    # ---- Round 2: deeper chapter-specific diagrams ----
    'ch1_formal': (
        [("Physical World", "temperature, pressure, light", 0, 0),
         ("Embedded System", "computer-based controller", 0, 1),
         ("Output", "actuate or display", 0, 2),
         ("Constraints", "power, cost, real-time", 1, 1), ("Interface", "system boundary", 0, 1),
         ],
        "FORMAL & FUNCTIONAL DEFINITION",
        "CHAPTER 1 · EMBEDDED SYSTEMS",
        "An embedded system is a computer-based system that senses, processes and actuates.",
    ),
    'ch1_hw_sw': (
        [("Hardware", "energy, clock, reset, I/O", 0, 0),
         ("Software", "control logic & algorithms", 0, 1),
         ("Interaction", "drivers bridge HW & SW", 0, 2),
         ("Co-design", "partition to balance load", 1, 1), ("Constraints", "trade-off drivers", 1, 0),
         ],
        "HARDWARE / SOFTWARE PERSPECTIVE",
        "CHAPTER 1 · EMBEDDED SYSTEMS",
        "Hardware provides the platform; software provides the behaviour.",
    ),
    'ch2_board': (
        [("Sensor", "input signal", 0, 0),
         ("Processor", "MCU or SoC", 0, 1),
         ("Memory", "code & data", 0, 2),
         ("Communication", "USB, UART, SPI", 0, 3),
         ("Actuator", "output action", 1, 2)],
        "BOARD-LEVEL ARCHITECTURE",
        "CHAPTER 2 · ARCHITECTURE",
        "A single board integrates sensor, processor, memory, comms and actuator.",
    ),
    'ch3_arm': (
        [("RISC Core", "simple, fast instructions", 0, 0),
         ("Register File", "fast on-CPU storage", 0, 1),
         ("ALU", "arithmetic & logic", 0, 2),
         ("Pipeline", "overlaps instruction stages", 1, 1), ("Memory", "load-store only", 1, 0),
         ],
        "ARM RISC PRINCIPLES",
        "CHAPTER 3 · ARM PROCESSOR",
        "RISC simplicity enables high clock rates and pipelined execution.",
    ),
    'ch3_datapath': (
        [("Register File", "operands stored", 0, 0),
         ("ALU / Shifter", "compute operation", 0, 1),
         ("Memory", "load / store", 0, 2),
         ("Control", "decodes & sequences", 1, 1),
         ("Bus", "moves data between units", 1, 2)],
        "ARM DATAPATH ARCHITECTURE",
        "CHAPTER 3 · ARM PROCESSOR",
        "The datapath routes operands through ALU, memory and control units.",
    ),
    'ch3_pipeline': (
        [("Fetch", "read instruction", 0, 0),
         ("Decode", "interpret opcode", 0, 1),
         ("Execute", "perform operation", 0, 2),
         ("Memory", "access data", 0, 3),
         ("Writeback", "store result", 0, 4)],
        "INSTRUCTION PIPELINE",
        "CHAPTER 3 · ARM PROCESSOR",
        "Pipelining overlaps stages so multiple instructions advance concurrently.",
    ),
    'ch4_dsp': (
        [("Input Stream", "continuous samples", 0, 0),
         ("MAC Unit", "multiply-accumulate", 0, 1),
         ("Shifter", "normalise results", 0, 2),
         ("Output Stream", "processed samples", 0, 3),
         ("Circular Buffer", "streams data to MAC", 1, 1)],
        "DSP ARCHITECTURE DATAPATH",
        "CHAPTER 4 · DSP PROCESSORS",
        "DSPs optimise the multiply-accumulate loop that dominates signal processing.",
    ),
    'ch4_dsp_mcu': (
        [("MCU", "control & coordination", 0, 0),
         ("DSP", "fast numeric math", 0, 1),
         ("Shared Memory", "exchanges data", 0, 2),
         ("DMA", "moves buffers", 1, 1),
         ("Peripherals", "I/O, timers", 1, 2)],
        "DSP vs MCU PARTITIONING",
        "CHAPTER 4 · DSP PROCESSORS",
        "MCU handles control; DSP handles math; DMA bridges them without CPU overhead.",
    ),
    'ch6_dram_flash': (
        [("DRAM Cell", "capacitor + transistor", 0, 0),
         ("Refresh", "recharges capacitor", 0, 1),
         ("Flash Cell", "floating gate", 0, 2),
         ("Erase/Program", "block-level writes", 0, 3),
         ("Controller", "manages both types", 1, 1)],
        "DRAM, FLASH & EEPROM",
        "CHAPTER 6 · MEMORY SYSTEMS",
        "DRAM needs refresh; Flash needs block erase — both need a memory controller.",
    ),
    'ch7_arith': (
        [("Operand A", "input value", 0, 0),
         ("Operand B", "input value", 0, 1),
         ("ALU", "add / sub / mul / div", 0, 2),
         ("Result", "output value", 0, 3),
         ("Status", "flags & overflow", 1, 1)],
        "ARITHMETIC & LOGIC OPERATIONS",
        "CHAPTER 7 · CPU ARITHMETIC",
        "The ALU performs arithmetic and logic; status flags report the result.",
    ),
    'ch8_buses': (
        [("Address Bus", "selects location", 0, 0),
         ("Data Bus", "carries values", 0, 1),
         ("Control Bus", "timing & direction", 0, 2),
         ("Master", "initiates transfer", 1, 0),
         ("Slave", "responds to request", 1, 2)],
        "ADDRESS, DATA & CONTROL BUSES",
        "CHAPTER 8 · BUS & INTERFACE",
        "Three bus types coordinate: where to go, what to carry and when.",
    ),
    'ch9_boot': (
        [("Reset Vector", "start address", 0, 0),
         ("ROM / Bootloader", "immutable start code", 0, 1),
         ("Security Check", "verify chain of trust", 0, 2),
         ("Application", "load & run main code", 0, 3),
         ("Memory Map", "configures regions", 1, 1)],
        "SoC BOOT & SECURITY",
        "CHAPTER 9 · SYSTEM ON CHIP",
        "Boot starts from a reset vector; a chain of trust verifies each stage.",
    ),
    'ch9_snapdragon': (
        [("CPU Cluster", "application cores", 0, 0),
         ("GPU", "graphics processing", 0, 1),
         ("DSP", "signal processing", 0, 2),
         ("Memory", "shared storage", 0, 3),
         ("Interconnect", "NoC links all", 1, 1)],
        "HETEROGENEOUS SoC INTEGRATION",
        "CHAPTER 9 · SYSTEM ON CHIP",
        "A Snapdragon-class SoC integrates CPU, GPU, DSP and memory on one die.",
    ),
    'ch10_amba': (
        [("AXI", "high-performance", 0, 0),
         ("AHB", "high-bandwidth", 0, 1),
         ("APB", "low-power peripherals", 0, 2),
         ("Interconnect", "routes between buses", 1, 1), ("Clock", "synchronizes all buses", 1, 0),
         ],
        "AMBA BUS HIERARCHY",
        "CHAPTER 10 · SCALABLE ARCHITECTURES",
        "AMBA separates high-performance, high-bandwidth and low-power traffic.",
    ),
    'ch15_temp_sensor': (
        [("Thermistor", "resistance changes", 0, 0),
         ("RTD", "precision resistance", 0, 1),
         ("Thermocouple", "voltage from heat", 0, 2),
         ("ADC", "digitize the signal", 0, 3),
         ("Digital Out", "temperature value", 1, 1)],
        "REAL SENSOR EXAMPLES",
        "CHAPTER 15 · SENSOR INPUT",
        "Each sensor type converts temperature differently — choose by accuracy need.",
    ),
    'ch15_temp_module': (
        [("Sensor Element", "measures T & humidity", 0, 0),
         ("Conditioning", "amplifies & filters", 0, 1),
         ("ADC", "digitizes", 0, 2),
         ("I²C / UART", "digital output", 0, 3),
         ("MCU", "reads & processes", 1, 1)],
        "TEMPERATURE-HUMIDITY MODULE",
        "CHAPTER 15 · SENSOR INPUT",
        "A packaged sensor module integrates element, conditioning and digital output.",
    ),
    'ch15_accel': (
        [("MEMS Element", "capacitive sensing", 0, 0),
         ("X / Y / Z", "three axes measured", 0, 1),
         ("Signal Condition", "amplify & filter", 0, 2),
         ("ADC", "digitize axes", 0, 3),
         ("Digital Out", "acceleration data", 1, 1)],
        "ACCELEROMETER VIBRATION PATH",
        "CHAPTER 15 · SENSOR INPUT",
        "MEMS accelerometers measure specific force on three orthogonal axes.",
    ),
    'ch16_adc_op': (
        [("Analog Input", "continuous signal", 0, 0),
         ("Sample", "capture at instant t", 0, 1),
         ("Hold", "stable for conversion", 0, 2),
         ("Quantize", "assign nearest code", 0, 3),
         ("Digital Out", "binary word", 1, 1)],
        "ADC OPERATION & SAMPLING",
        "CHAPTER 16 · ADC CONVERSION",
        "Sample-and-hold stabilizes the signal; quantization assigns a digital code.",
    ),
    'ch16_resolution': (
        [("N-bit ADC", "2^N codes", 0, 0),
         ("Vref", "input reference range", 0, 1),
         ("LSB", "Vref / 2^N step", 0, 2),
         ("Quantization Error", "half an LSB", 0, 3),
         ("Output Code", "rounded input", 1, 1)],
        "ADC RESOLUTION & CODE",
        "CHAPTER 16 · ADC CONVERSION",
        "Resolution defines the smallest step; higher bits reduce quantization error.",
    ),
    'ch16_sigma_delta': (
        [("Analog In", "input signal", 0, 0),
         ("Modulator", "oversample & quantize", 0, 1),
         ("Digital Filter", "decimate & average", 0, 2),
         ("Digital Out", "high-precision result", 0, 3),
         ("Feedback DAC", "subtract from input", 1, 1)],
        "SIGMA-DELTA ADC ARCHITECTURE",
        "CHAPTER 16 · ADC CONVERSION",
        "Sigma-delta oversamples and uses feedback to achieve high precision at low speed.",
    ),
    'ch16_adc_num': (
        [("Given", "problem parameters", 0, 0),
         ("Formula", "resolution or Nyquist", 0, 1),
         ("Compute", "substitute values", 0, 2),
         ("Check", "verify units & range", 0, 3),
         ("Answer", "final result", 1, 1)],
        "ADC NUMERICAL SOLVING",
        "CHAPTER 16 · ADC CONVERSION",
        "Every ADC problem: state the model, substitute, compute and check.",
    ),
    'ch17_r2r_dac': (
        [("Digital Code", "binary input", 0, 0),
         ("R-2R Ladder", "current division", 0, 1),
         ("Summing Node", "combines currents", 0, 2),
         ("Output", "analog voltage", 0, 3),
         ("Settling", "RC time constant", 1, 1)],
        "R-2R LADDER DAC",
        "CHAPTER 17 · DAC CONVERSION",
        "Repeated current division through R and 2R resistors produces binary weighting.",
    ),
    'ch19_servo': (
        [("DC Motor", "produces rotation", 0, 0),
         ("Gearbox", "reduces speed, increases torque", 0, 1),
         ("Position Sensor", "feedback to controller", 0, 2),
         ("Controller", "compares & corrects", 1, 1), ("Driver", "amplifies control signal", 0, 1),
         ],
        "SERVO MOTOR CONSTRUCTION",
        "CHAPTER 19 · SERVO CONTROL",
        "A servo is a closed loop: motor + gearbox + sensor + controller.",
    ),
    'ch19_servo_pwm': (
        [("Control Pulse", "periodic PWM signal", 0, 0),
         ("Pulse Width", "determines position", 0, 1),
         ("Driver", "levels the signal", 0, 2),
         ("Servo", "moves to commanded angle", 0, 3),
         ("Feedback", "sensor verifies position", 1, 1)],
        "PWM SERVO CONTROL",
        "CHAPTER 19 · SERVO CONTROL",
        "Pulse width on a periodic signal commands the servo to a specific angle.",
    ),
    'ch20_relay': (
        [("MCU Output", "logic-level signal", 0, 0),
         ("Transistor", "switches coil current", 0, 1),
         ("Relay Coil", "inductive load", 0, 2),
         ("Contact", "switches load circuit", 0, 3),
         ("Flyback Diode", "protects transistor", 1, 1)],
        "LOW-SIDE RELAY DRIVER",
        "CHAPTER 20 · ACTUATOR DRIVE",
        "A transistor drives the relay coil; a flyback diode protects against inductive spikes.",
    ),
    'ch20_protect': (
        [("Relay Contact", "switches high voltage", 0, 0),
         ("Isolation", "galvanic separation", 0, 1),
         ("Snubber", "suppresses arcing", 0, 2),
         ("Safety", "creepage & clearance", 0, 3),
         ("MCU Side", "low-voltage logic", 1, 1)],
        "RELAY PROTECTION & ISOLATION",
        "CHAPTER 20 · ACTUATOR DRIVE",
        "Relays switch high-voltage loads — isolation and snubbers protect the MCU side.",
    ),
    'ch21_microstep': (
        [("Step Pulses", "controller input", 0, 0),
         ("Driver", "sets phase currents", 0, 1),
         ("Phase A", "current level 1", 0, 2),
         ("Phase B", "current level 2", 0, 3),
         ("Rotor", "moves smoothly between steps", 1, 1)],
        "MICROSTEPPING DRIVE",
        "CHAPTER 21 · STEPPER CONTROL",
        "Microstepping varies phase currents to rotate the rotor smoothly between full steps.",
    ),
    'ch24_fpga_board': (
        [("I/O Pins", "external connections", 0, 0),
         ("CLB Array", "logic & memory blocks", 0, 1),
         ("Routing", "interconnect fabric", 0, 2),
         ("Config Memory", "bitstream storage", 0, 3),
         ("Clock Distribution", "synchronizes logic", 1, 1)],
        "FPGA BOARD ARCHITECTURE",
        "CHAPTER 24 · FPGA",
        "An FPGA board exposes CLBs, routing and configuration memory to implement logic.",
    ),
    'ch28_fir': (
        [("Input Samples", "x[n] stream", 0, 0),
         ("Delay Line", "stores past samples", 0, 1),
         ("Multiply", "by coefficients h[k]", 0, 2),
         ("Sum", "weighted output y[n]", 0, 3),
         ("Output", "filtered signal", 1, 1)],
        "FIR FILTER SIGNAL PROCESSING",
        "CHAPTER 28 · SIGNAL PROCESSING",
        "FIR is a convolution: each output is a weighted sum of current and past inputs.",
    ),
    'ch38_rtos': (
        [("Requirements", "tasks & deadlines", 0, 0),
         ("Task Priorities", "assign urgency", 0, 1),
         ("Scheduler", "dispatches by priority", 0, 2),
         ("Queues", "pass data between tasks", 0, 3),
         ("Recovery", "handle faults & timing", 1, 1)],
        "RTOS DESIGN: MULTISENSOR NODE",
        "CHAPTER 38 · RTOS",
        "An RTOS coordinates tasks by priority, queues and deadlines for real-time response.",
    ),
    'ch41_i2c': (
        [("Master", "initiates transaction", 0, 0),
         ("SDA", "data line", 0, 1),
         ("SCL", "clock line", 0, 2),
         ("Slave", "responds to address", 0, 3),
         ("ACK/NACK", "receiver acknowledges", 1, 1)],
        "I²C BUS: ADDRESSING & TRANSACTIONS",
        "CHAPTER 41 · I²C BUS",
        "I²C uses two open-drain lines: SDA carries data, SCL provides the clock.",
    ),
    'ch42_spi': (
        [("Master", "generates clock", 0, 0),
         ("SCLK", "serial clock", 0, 1),
         ("MOSI", "master out", 0, 2),
         ("MISO", "slave in", 0, 3),
         ("SS", "selects the slave", 1, 1)],
        "SPI: SERIAL COMMUNICATION",
        "CHAPTER 42 · SPI / SCI",
        "SPI uses separate clock and data lines with a slave-select to frame each transaction.",
    ),
    'ch43_can': (
        [("Transceiver", "physical layer", 0, 0),
         ("Controller", "arbitration & framing", 0, 1),
         ("Bus", "message-oriented", 0, 2),
         ("Priority", "dominant wins arbitration", 0, 3),
         ("Nodes", "multi-master topology", 1, 1)],
        "CAN BUS: ARBITRATION & FRAMES",
        "CHAPTER 43 · CAN BUS",
        "CAN is message-oriented: arbitration by ID lets the highest-priority node win.",
    ),
    'ch50_elevator': (
        [("Request", "button press", 0, 0),
         ("State Machine", "current floor & direction", 0, 1),
         ("Motor Control", "move cab", 0, 2),
         ("Safety", "interlocks & limits", 0, 3),
         ("Output", "door & floor display", 1, 1)],
        "ELEVATOR CONTROLLER DESIGN",
        "CHAPTER 50 · DESIGN EXAMPLE",
        "An elevator controller is a safety-critical state machine with explicit boundaries.",
    ),
    'ch51_system': (
        [("User Needs", "what the system does", 0, 0),
         ("Requirements", "measurable & testable", 0, 1),
         ("Architecture", "block-level design", 0, 2),
         ("Interfaces", "define boundaries", 0, 3),
         ("Verification", "prove requirements met", 1, 1)],
        "SYSTEM DESIGN: REQUIREMENTS",
        "CHAPTER 51 · SYSTEM DESIGN",
        "Trace user needs to measurable requirements, then architecture and interfaces.",
    ),
    'ch8_amba_hier': (
        [("AXI Bus", "high-performance", 0, 0),
         ("AHB Bus", "high-bandwidth", 0, 1),
         ("APB Bus", "low-power peripherals", 0, 2),
         ("Interconnect", "routes all traffic", 1, 0),
         ("Peripherals", "attached to APB", 1, 2)],
        "AMBA HIERARCHY",
        "EXTENDED REFERENCE · E3.1",
        "AMBA separates traffic by performance need: AXI for speed, APB for peripherals.",
    ),
    'board_arduino': (
        [("ATmega328P", "AVR MCU core", 0, 0),
         ("Flash", "program storage", 0, 1),
         ("SRAM", "data storage", 0, 2),
         ("GPIO", "digital & analog I/O", 0, 3),
         ("USB-Serial", "programming & comms", 1, 1)],
        "ARDUINO UNO R3 BOARD",
        "EXTENDED REFERENCE · E20.1",
        "The Arduino UNO is a complete MCU board with USB programming and GPIO access.",
    ),
    'board_stm32': (
        [("Cortex-M4F", "MCU core with FPU", 0, 0),
         ("Flash / SRAM", "memory subsystem", 0, 1),
         ("Peripherals", "timers, ADC, DAC, I/O", 0, 2),
         ("USB / CAN", "communication interfaces", 0, 3),
         ("GPIO", "general-purpose pins", 1, 1)],
        "STM32F401RE BOARD",
        "EXTENDED REFERENCE · E20.2",
        "The STM32F401RE links a Cortex-M4F core to memory and rich peripherals.",
    ),
    'board_rp2040': (
        [("RP2040", "dual-core ARM Cortex-M0+", 0, 0),
         ("Flash", "program storage", 0, 1),
         ("SRAM", "data storage", 0, 2),
         ("PIO", "programmable I/O blocks", 0, 3),
         ("USB", "programming & comms", 1, 1)],
        "RASPBERRY PI PICO / RP2040",
        "EXTENDED REFERENCE · E20.3",
        "The RP2040 is a low-cost dual-core MCU with programmable I/O and USB.",
    ),
    'board_esp32': (
        [("Dual-Core CPU", "LX6 / LX7", 0, 0),
         ("WiFi + BT", "wireless connectivity", 0, 1),
         ("Flash / PSRAM", "program & data memory", 0, 2),
         ("Peripherals", "GPIO, timers, ADC, DAC", 0, 3),
         ("Interconnect", "SoC fabric", 1, 1)],
        "ESP32 CONNECTED SoC",
        "EXTENDED REFERENCE · E20.4",
        "The ESP32 is a connected SoC with WiFi, Bluetooth and a dual-core CPU.",
    ),
    'board_ads1115': (
        [("Input Channels", "4 differential / 8 single", 0, 0),
         ("PGA", "programmable gain", 0, 1),
         ("ADC Core", "16-bit conversion", 0, 2),
         ("I²C Interface", "digital output", 0, 3),
         ("Comparator", "threshold alert", 1, 1)],
        "TI ADS1115 ADC BOARD",
        "EXTENDED REFERENCE · E20.5",
        "The ADS1115 is a 16-bit ADC with programmable gain and I²C output.",
    ),
    'board_mcp4725': (
        [("Digital Input", "I²C command", 0, 0),
         ("12-bit DAC", "converts to analog", 0, 1),
         ("Output Buffer", "drives the load", 0, 2),
         ("Vref", "reference voltage", 0, 3),
         ("Analog Out", "voltage output", 1, 1)],
        "MICROCHIP MCP4725 DAC",
        "EXTENDED REFERENCE · E20.6",
        "The MCP4725 is a single-channel 12-bit DAC with I²C control.",
    ),
    'board_ina219': (
        [("Shunt Resistor", "measures current", 0, 0),
         ("ADC", "digitizes voltage", 0, 1),
         ("Power Calc", "V × I", 0, 2),
         ("I²C Interface", "digital output", 0, 3),
         ("Registers", "config & readback", 1, 1)],
        "INA219 CURRENT MONITOR",
        "EXTENDED REFERENCE · E30.1",
        "The INA219 measures current through a shunt and computes power via I²C.",
    ),
    'board_max31850': (
        [("Thermocouple", "K-type input", 0, 0),
         ("Cold-Junction", "temperature sensor", 0, 1),
         ("ADC", "digitize temperature", 0, 2),
         ("SPI Interface", "digital output", 0, 3),
         ("Digital Out", "temperature data", 1, 1)],
        "MAX31850 THERMOCOUPLE",
        "EXTENDED REFERENCE · E30.2",
        "The MAX31850 converts a K-type thermocouple to a digital temperature reading.",
    ),
    'board_mcp25625': (
        [("CAN Controller", "arbitration & framing", 0, 0),
         ("CAN Transceiver", "physical bus driver", 0, 1),
         ("SPI Interface", "MCU communication", 0, 2),
         ("Bus Pins", "CAN_H, CAN_L", 0, 3),
         ("Node", "connects to CAN network", 1, 1)],
        "MCP25625 CAN CONTROLLER",
        "EXTENDED REFERENCE · E30.3",
        "The MCP25625 combines a CAN controller and transceiver on one chip.",
    ),
    'board_drv8833': (
        [("Logic Inputs", "IN1, IN2 from MCU", 0, 0),
         ("Driver Stage", "level-shifts & amplifies", 0, 1),
         ("H-Bridge A", "drives motor phase A", 0, 2),
         ("H-Bridge B", "drives motor phase B", 0, 3),
         ("Motor", "bidirectional control", 1, 1)],
        "DRV8833 MOTOR DRIVER",
        "EXTENDED REFERENCE · E32.1",
        "The DRV8833 is a dual H-bridge driver for bidirectional DC motor control.",
    ),
    'board_ina226': (
        [("Shunt Resistor", "current sense element", 0, 0),
         ("ADC Core", "digitizes voltage", 0, 1),
         ("Power Calc", "high-accuracy V×I", 0, 2),
         ("I²C Interface", "digital output", 0, 3),
         ("Calibration", "programmable registers", 1, 1)],
        "INA226 CURRENT MONITOR",
        "EXTENDED REFERENCE · E33.1",
        "The INA226 offers higher accuracy than the INA219 for precision power measurement.",
    ),
    'board_mcp3008': (
        [("8 Channels", "analog inputs", 0, 0),
         ("Sample & Hold", "capture each channel", 0, 1),
         ("10-bit ADC", "convert to digital", 0, 2),
         ("SPI Interface", "digital output", 0, 3),
         ("Digital Out", "channel codes", 1, 1)],
        "MCP3008 ADC COMPONENT",
        "EXTENDED REFERENCE · E33.3",
        "The MCP3008 is an 8-channel 10-bit SAR ADC with SPI output.",
    ),
    'board_mcp4728': (
        [("4 DAC Channels", "outputs Vout0-3", 0, 0),
         ("12-bit Cores", "convert digital to analog", 0, 1),
         ("Output Buffers", "drive loads", 0, 2),
         ("I²C Interface", "digital control", 0, 3),
         ("Vref", "reference voltage", 1, 1)],
        "MCP4728 QUAD DAC",
        "EXTENDED REFERENCE · E33.5",
        "The MCP4728 is a 4-channel 12-bit DAC with I²C control and output buffers.",
    ),
    'board_pca9685': (
        [("I²C Input", "command from MCU", 0, 0),
         ("16 PWM Channels", "independent outputs", 0, 1),
         ("Counter / Timer", "generates duty cycles", 0, 2),
         ("Output Drivers", "drive servos or LEDs", 0, 3),
         ("Outputs", "16 PWM signals", 1, 1)],
        "PCA9685 PWM DRIVER",
        "EXTENDED REFERENCE · E33.7",
        "The PCA9685 generates 16 independent PWM channels from a single I²C interface.",
    ),
    'board_drv8825': (
        [("Step / Dir Input", "from MCU or controller", 0, 0),
         ("Microstep Logic", "sets phase currents", 0, 1),
         ("Driver Stage", "amplifies to coils", 0, 2),
         ("Phase A / B", "stepper motor coils", 0, 3),
         ("Motor", "stepper rotation", 1, 1)],
        "DRV8825 STEPPER DRIVER",
        "EXTENDED REFERENCE · E33.9",
        "The DRV8825 drives a stepper motor with configurable microstepping.",
    ),
    'board_sn65hvd230': (
        [("CAN Controller", "TX / RX logic", 0, 0),
         ("Driver", "transmits to bus", 0, 1),
         ("Receiver", "receives from bus", 0, 2),
         ("CAN_H / CAN_L", "bus differential pair", 0, 3),
         ("Node", "connects to CAN network", 1, 1)],
        "SN65HVD230 CAN TRANSCEIVER",
        "EXTENDED REFERENCE · E33.11",
        "The SN65HVD230 is a CAN transceiver that bridges controller logic to the bus.",
    ),
    'board_max6675': (
        [("Thermocouple", "K-type input", 0, 0),
         ("Amplifier", "boosts microvolt signal", 0, 1),
         ("ADC", "14-bit conversion", 0, 2),
         ("SPI Interface", "digital output", 0, 3),
         ("Digital Out", "temperature data", 1, 1)],
        "MAX6675 THERMOCOUPLE MODULE",
        "EXTENDED REFERENCE · E33.13",
        "The MAX6675 amplifies and digitizes a K-type thermocouple via SPI.",
    ),
    'board_adxl345': (
        [("MEMS Sensing", "capacitive X/Y/Z", 0, 0),
         ("Signal Condition", "amplify & filter", 0, 1),
         ("ADC", "digitize axes", 0, 2),
         ("I²C / SPI", "digital output", 0, 3),
         ("Digital Out", "acceleration data", 1, 1)],
        "ADXL345 ACCELEROMETER",
        "EXTENDED REFERENCE · E33.15",
        "The ADXL345 is a 3-axis accelerometer with digital output via I²C or SPI.",
    ),
    'board_bmp280': (
        [("Pressure Sensor", "mems capacitive", 0, 0),
         ("Temperature Sensor", "thermistor", 0, 1),
         ("ADC", "digitize both", 0, 2),
         ("I²C Interface", "digital output", 0, 3),
         ("Digital Out", "pressure & temperature", 1, 1)],
        "BMP280 PRESSURE SENSOR",
        "EXTENDED REFERENCE · E33.17",
        "The BMP280 measures both barometric pressure and temperature via I²C.",
    ),
    'board_fram': (
        [("I²C Interface", "serial communication", 0, 0),
         ("FRAM Array", "non-volatile memory", 0, 1),
         ("Read / Write", "random access", 0, 2),
         ("Command Decoder", "interprets I²C", 0, 3),
         ("Memory Out", "stored data", 1, 1)],
        "MB85RC256V FRAM",
        "EXTENDED REFERENCE · E33.19",
        "FRAM provides non-volatile random-access memory over I²C with no wear limit.",
    ),
    # ---- Round 3: diagrams for Extended design notes pages ----
    'ch37_intr_flow': (
        [("Event", "peripheral signal", 0, 0),
         ("ISR", "interrupt service routine", 0, 1),
         ("Flag Clear", "acknowledge source", 0, 2),
         ("Task Queue", "signal waiting task", 0, 3),
         ("Task", "process at priority", 1, 2)],
        "INTERRUPT HANDLING FLOW",
        "CHAPTER 37 · INTERRUPTS, TIMERS & RTOS",
        "Keep the ISR short: clear flags, queue work, defer processing to a task.",
    ),
    'ch38_rtos_tasks': (
        [("Sensor ISR", "capture & queue", 0, 0),
         ("Control Task", "priority: high", 0, 1),
         ("Comms Task", "priority: medium", 0, 2),
         ("UI Task", "priority: low", 0, 3),
         ("Scheduler", "dispatches by priority", 1, 1)],
        "RTOS TASK ARCHITECTURE",
        "CHAPTER 38 · RTOS DESIGN EXAMPLE",
        "Sensor ISRs queue data; tasks process at assigned priorities under the scheduler.",
    ),
    'ch39_sched_analysis': (
        [("Task A", "C=0.8, T=4", 0, 0),
         ("Task B", "C=1.2, T=8", 0, 1),
         ("Task C", "C=2.0, T=20", 0, 2),
         ("Utilization", "U = Σ(C/T)", 0, 3),
         ("Check", "U<1 is necessary, not sufficient", 1, 1)],
        "SCHEDULARITY ANALYSIS",
        "CHAPTER 39 · MODULE 3 WORKED PROBLEMS",
        "Utilization below 1 is necessary but not sufficient — blocking and jitter still matter.",
    ),
    'ch43_can_topology': (
        [("Node 1", "motor controller", 0, 0),
         ("Node 2", "drive node", 0, 1),
         ("Node 3", "sensor node", 0, 2),
         ("Node 4", "gateway", 0, 3),
         ("CAN Bus", "differential pair", 1, 1)],
        "CAN BUS NETWORK TOPOLOGY",
        "CHAPTER 43 · CAN BUS",
        "All nodes share a differential bus; arbitration lets the highest-priority ID win.",
    ),
    'ch44_tcp_stack': (
        [("Application", "HTTP, MQTT, custom", 0, 0),
         ("Transport", "TCP / UDP", 0, 1),
         ("Network", "IP routing", 0, 2),
         ("Link", "Ethernet / 802.3", 0, 3),
         ("Physical", "cable / PHY", 1, 1)],
        "TCP/IP NETWORK STACK",
        "CHAPTER 44 · ETHERNET & TCP/IP",
        "Each layer adds encapsulation; validation at every level prevents spoofed commands.",
    ),
    'ch52_pbx_arch': (
        [("Extensions", "phone endpoints", 0, 0),
         ("PBX Core", "call control & routing", 0, 1),
         ("Trunks", "PSTN / external", 0, 2),
         ("Voice Mail", "message store", 1, 0),
         ("Power & Backup", "reliability", 1, 2)],
        "PBX SYSTEM ARCHITECTURE",
        "CHAPTER 52 · PBX DESIGN",
        "The PBX core routes calls between extensions and trunks while managing failures.",
    ),
    'ch53_stb_arch': (
        [("Tuner", "RF signal capture", 0, 0),
         ("Demux", "extract stream", 0, 1),
         ("Decoder", "video & audio", 0, 2),
         ("UI Layer", "user interface", 0, 3),
         ("Network", "updates & services", 1, 1)],
        "SET-TOP BOX ARCHITECTURE",
        "CHAPTER 53 · SET-TOP BOX DESIGN",
        "Signal flows tuner → demux → decoder → display; the network handles updates separately.",
    ),
    'ch54_inkjet_arch': (
        [("Host", "print data", 0, 0),
         ("Print Controller", "raster & timing", 0, 1),
         ("Nozzle Array", "drop ejection", 0, 2),
         ("Media Feed", "paper transport", 0, 3),
         ("Ink System", "cartridges & pumps", 1, 1)],
        "INK-JET PRINTER ARCHITECTURE",
        "CHAPTER 54 · INK-JET PRINTER DESIGN",
        "Controller rasterizes data to nozzle timing; media feed and ink system must stay synchronized.",
    ),
    'ch56_pda_arch': (
        [("CPU", "application processor", 0, 0),
         ("Memory", "RAM & storage", 0, 1),
         ("Display", "touch interface", 0, 2),
         ("Radio", "sync & comms", 0, 3),
         ("Power Mgmt", "battery & wake", 1, 1)],
        "PDA ARCHITECTURE",
        "CHAPTER 56 · PDA DESIGN",
        "A PDA is a resource-management problem: compute, memory, battery and radio must balance.",
    ),
    'ref_hierarchy': (
        [("Standards", "USB, Bluetooth, Zigbee", 0, 0),
         ("Specs", "RFCs, IEEE, vendor docs", 0, 1),
         ("Datasheets", "device registers & limits", 0, 2),
         ("Reference Manuals", "API & behaviour", 0, 3),
         ("Teaching Text", "models & calculations", 1, 1)],
        "REFERENCE HIERARCHY",
        "MODULES 3–5 · OFFICIAL REFERENCES",
        "Start with the standard, then spec, datasheet and manual — teaching text supplements, not replaces.",
    ),
    'net_protocol_stack': (
        [("Application", "MQTT, HTTP, CANopen", 0, 0),
         ("Transport", "TCP, UDP, CAN frames", 0, 1),
         ("Network", "IP, CAN IDs", 0, 2),
         ("Physical", "Ethernet, CAN bus, RF", 0, 3),
         ("Limits", "bandwidth, latency, topology", 1, 1)],
        "EMBEDDED NETWORK PROTOCOL STACK",
        "MODULES 3–5 · PROTOCOL REFERENCE",
        "Each protocol defines its own stack; map requirements to the protocol that fits the limit.",
    ),
    'ch55_laser_arch': (
        [("Laser Scanner", "modulated beam", 0, 0),
         ("Polygon Mirror", "sweeps the page", 0, 1),
         ("Photoconductor", "electrostatic image", 0, 2),
         ("Fuser", "heat & pressure bond", 0, 3),
         ("Paper Feed", "transport & sensors", 1, 1)],
        "LASER PRINTER ARCHITECTURE",
        "CHAPTER 55 · LASER PRINTER DESIGN",
        "Laser, mirror, photoconductor, fuser and feed must coordinate for a clean page.",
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

        # Text stripping is disabled — overlay_diagrams.py now draws diagrams on top
        # of text overlays, so stripping is no longer needed and only removes
        # legitimate content that regression tests expect to find.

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
