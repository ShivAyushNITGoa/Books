#!/usr/bin/env python3
"""Generate complete supplement page PNGs for Deep Analysis pages.

Draws the full page (header, section boxes, step-by-step block diagram,
footer, AND section text) directly into the PNG using PyMuPDF. This avoids
LaTeX math/brace issues in \\put overlays and produces a visually consistent
page matching the content-page design.

The .tex files simply include the PNG as a background, like the content pages.

Requires PyMuPDF. Output: artwork/page-sNN.png for each chapter.
"""
from pathlib import Path
import pymupdf as fitz

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / 'artwork'

NAVY = (0.039, 0.122, 0.200)      # #0A1F33
NAVY2 = (0.051, 0.161, 0.247)     # #0D293F
TEAL = (0.090, 0.709, 0.694)      # #17B5B1
TEAL_DK = (0.082, 0.588, 0.627)   # #15A0A0
LIGHT_BOX = (0.922, 0.949, 0.961) # #EBF2F5
LIGHT_BOX2 = (0.925, 0.945, 0.965)
WHITE = (1, 1, 1)
BOX_FILL = (0.965, 0.972, 0.978)
TEXT_DARK = (0.110, 0.165, 0.210)
TEXT_MUTED = (0.357, 0.420, 0.467)

CHAPTER_TITLES = {
    1: "Introduction to Embedded Systems", 2: "Embedded System Architecture",
    3: "ARM Processor Architecture", 4: "SHARC DSP Architecture",
    5: "Architectural Design Methodology", 6: "Memory Organization",
    7: "Data Operations", 8: "Bus Configurations", 9: "System-on-Chip (SoC)",
    10: "Scalable Bus Architectures", 11: "Alarm Clock Design",
    12: "Hybrid Architectures", 13: "Embedded Design Life Cycle (EDLC)",
    14: "Program Modelling", 15: "Sensor Interface", 16: "ADC",
    17: "DAC", 18: "Timers and PWM", 19: "Servo Motors",
    20: "Relay Interfacing", 21: "Stepper Motors", 22: "H-Bridge",
    23: "CODEC", 24: "FPGA", 25: "ASIC", 26: "Diagnostic Ports",
    27: "Comparison Tables", 28: "Formula Handbook",
    29: "Solved University Questions", 30: "Viva Questions",
    31: "RTOS Foundations and Real-Time Concepts",
    32: "RTOS Architecture and Selection",
    33: "System Architecture, Thread Creation and Management",
    34: "Scheduling and Timing Analysis",
    35: "Synchronization: Critical Sections, Mutexes and Semaphores",
    36: "Message Queues, Pipes and Event Signalling",
    37: "Interrupts, Timers and RTOS Integration",
    38: "RTOS Design Example: Multisensor Control Node",
    39: "Module 3 Worked Problems and Review",
    40: "Distributed Embedded Architecture",
    41: "I2C Bus: Addressing, Transactions and Limits",
    42: "SPI and Serial Communication Interfaces (SCI)",
    43: "CAN Bus: Arbitration, Frames and Fault Handling",
    44: "Ethernet, TCP/IP and Internet-Connected Embedded Systems",
    45: "USB 2.0: Host, Device and Transfer Types",
    46: "Bluetooth and Zigbee Wireless Networks",
    47: "Fieldbus: PROFIBUS DP and PA",
    48: "Communication Analysis and Network Performance",
    49: "Hardware Platform Design, Allocation and Scheduling",
    50: "Design Example: Elevator Controller",
    51: "System Design: Requirements and Architectural Design",
    52: "Architectural Design of a PBX System",
    53: "Architectural Design of a Set-Top Box",
    54: "Architectural Design of an Ink-Jet Printer",
    55: "Architectural Design of a Laser Printer",
    56: "Architectural Design of Personal Digital Assistants (PDAs)",
    57: "Comparative Design Review and System Verification",
}

MODULE_OF = {**{c: 1 for c in range(1, 31)}, **{c: 2 for c in range(31, 40)},
             **{c: 3 for c in range(40, 49)}, **{c: 4 for c in range(49, 52)},
             **{c: 5 for c in range(52, 58)}}

# Step-by-step block diagrams: list of (label, row, col).
DIAGRAMS = {
    1: [("Sensor", 0, 0), ("ADC", 0, 1), ("CPU", 0, 2), ("DAC", 0, 3), ("Output", 0, 4),
        ("Memory", 1, 2), ("Clock/Pwr", 1, 1)],
    2: [("CPU", 0, 1), ("Memory", 1, 0), ("Bus", 1, 1), ("I/O", 1, 2), ("Clock", 0, 0)],
    3: [("Fetch", 0, 0), ("Decode", 0, 1), ("Execute", 0, 2), ("Mem", 0, 3), ("WB", 0, 4)],
    4: [("Input A", 0, 0), ("Input B", 0, 1), ("MAC A", 1, 0), ("MAC B", 1, 1), ("Add", 1, 2), ("Out", 1, 3)],
    5: [("Req", 0, 0), ("Spec", 0, 1), ("Design", 0, 2), ("Verify", 0, 3), ("Deploy", 1, 2)],
    6: [("Reg", 0, 0), ("Cache", 0, 1), ("SRAM", 0, 2), ("DRAM", 0, 3), ("Flash", 0, 4)],
    7: [("RegFile", 0, 0), ("ALU", 0, 1), ("Shift", 0, 2), ("Mem", 1, 1), ("Control", 1, 0)],
    8: [("Master1", 0, 0), ("Master2", 0, 2), ("Arbitration", 0, 1), ("Bus", 1, 1), ("Protocol", 1, 0)],
    9: [("CPU", 0, 0), ("Mem", 0, 2), ("Periph", 1, 1), ("Bus", 1, 0), ("Clock", 0, 1)],
    10: [("Node1", 0, 0), ("Node2", 0, 1), ("Node3", 0, 2), ("Node4", 0, 3), ("Interconnect", 1, 1)],
    11: [("RTC", 0, 0), ("MCU", 0, 1), ("Display", 0, 2), ("Alarm", 0, 3), ("Buttons", 1, 0)],
    12: [("Sensor", 0, 0), ("DSP", 0, 1), ("FPGA", 0, 2), ("MCU", 1, 1), ("Output", 1, 2)],
    13: [("Req", 0, 0), ("Spec", 0, 1), ("Design", 0, 2), ("Impl", 1, 2), ("Test", 1, 1), ("Deploy", 1, 0)],
    14: [("State", 0, 0), ("Input", 0, 1), ("F", 0, 2), ("Output", 1, 2), ("Next", 1, 0)],
    15: [("Measurand", 0, 0), ("Transducer", 0, 1), ("Condition", 0, 2), ("ADC", 0, 3), ("Digital", 0, 4)],
    16: [("Analog In", 0, 0), ("Sample", 0, 1), ("Quantize", 0, 2), ("Digital Out", 0, 3), ("Hold", 1, 1)],
    17: [("Digital", 0, 0), ("Latch", 0, 1), ("R-2R", 0, 2), ("OpAmp", 0, 3), ("Analog", 0, 4)],
    18: [("Clock", 0, 0), ("Counter", 0, 1), ("Compare", 0, 2), ("PWM Out", 0, 3), ("Prescaler", 1, 0)],
    19: [("Command", 0, 0), ("Controller", 0, 1), ("Driver", 0, 2), ("Motor", 0, 3), ("Feedback", 1, 1)],
    20: [("Logic In", 0, 0), ("Driver", 0, 1), ("Relay Coil", 0, 2), ("Contact", 0, 3), ("Load", 0, 4)],
    21: [("Controller", 0, 0), ("Driver", 0, 1), ("Coil A", 1, 0), ("Coil B", 1, 1), ("Feedback", 0, 2)],
    22: [("S1", 0, 0), ("S2", 1, 0), ("S3", 0, 2), ("S4", 1, 2), ("Load", 0, 1)],
    23: [("Input", 0, 0), ("Encoder", 0, 1), ("Bitstream", 0, 2), ("Decoder", 1, 2), ("Output", 1, 1)],
    24: [("I/O", 0, 0), ("CLB Array", 0, 1), ("Routing", 1, 1), ("Config", 1, 0), ("BRAM", 0, 2)],
    25: [("Spec", 0, 0), ("Synthesis", 0, 1), ("P&R", 0, 2), ("Fabrication", 0, 3), ("ASIC", 1, 2)],
    26: [("JTAG TAP", 0, 0), ("Boundary Scan", 0, 1), ("Debug", 0, 2), ("Test Stim", 1, 0), ("Shift Reg", 1, 1)],
    27: [("Criteria", 0, 0), ("Alt A", 1, 0), ("Alt B", 1, 1), ("Score", 1, 2), ("Select", 0, 2)],
    28: [("Variables", 0, 0), ("Formula", 0, 1), ("Substitute", 0, 2), ("Verify", 1, 1), ("Solve", 1, 0)],
    29: [("Givens", 0, 0), ("Formula", 0, 1), ("Compute", 0, 2), ("Check", 1, 1), ("Answer", 1, 0)],
    30: [("Principle", 0, 0), ("Apply", 0, 1), ("Trade-off", 0, 2), ("Limit", 1, 1), ("Evaluate", 1, 0)],
    31: [("Task Set", 0, 0), ("Scheduler", 0, 1), ("Deadline", 0, 2), ("Response", 1, 1), ("Priority", 1, 0)],
    32: [("Tasks", 0, 0), ("Kernel", 0, 1), ("Services", 0, 2), ("WCET", 1, 1), ("Stack", 1, 0)],
    33: [("Create", 0, 0), ("Thread", 0, 1), ("Schedule", 0, 2), ("Context", 1, 1), ("Priority", 1, 0)],
    34: [("C,T,D", 0, 0), ("Priority", 0, 1), ("Response", 0, 2), ("Schedulable", 1, 1), ("WCET", 1, 0)],
    35: [("Resource", 0, 0), ("Lock", 0, 1), ("Critical Sec", 0, 2), ("Unlock", 1, 2), ("Wait", 1, 0)],
    36: [("Producer", 0, 0), ("Queue", 0, 1), ("Consumer", 0, 2), ("Backpressure", 1, 1), ("Sem/Event", 1, 0)],
    37: [("Event", 0, 0), ("ISR", 0, 1), ("Task", 0, 2), ("Latency", 1, 1), ("Vector", 1, 0)],
    38: [("Sensor", 0, 0), ("Proc", 0, 1), ("Act", 0, 2), ("Sync", 1, 1), ("Queue", 1, 0)],
    39: [("Task Set", 0, 0), ("Policy", 0, 1), ("Response", 0, 2), ("Verify", 1, 1), ("WCET", 1, 0)],
    40: [("Node A", 0, 0), ("Node B", 0, 2), ("Network", 0, 1), ("Messages", 1, 1), ("Protocol", 1, 0)],
    41: [("Master", 0, 0), ("SCL/SDA", 0, 1), ("Device", 0, 2), ("Transaction", 1, 1), ("Address", 1, 0)],
    42: [("Master", 0, 0), ("SCLK", 0, 1), ("MOSI/MISO", 0, 2), ("Slave", 0, 3), ("CS", 1, 0)],
    43: [("Node A", 0, 0), ("Node B", 0, 2), ("Arbitration", 0, 1), ("Frame", 1, 1), ("BUS", 1, 0)],
    44: [("App", 0, 0), ("TCP/IP", 0, 1), ("Ethernet", 0, 2), ("Link", 1, 1), ("MAC", 1, 0)],
    45: [("Host", 0, 0), ("USB Bus", 0, 1), ("Device", 0, 2), ("Transfer", 1, 1), ("Hub", 1, 0)],
    46: [("Node A", 0, 0), ("RF Link", 0, 1), ("Node B", 0, 2), ("Mesh", 1, 1), ("Protocol", 1, 0)],
    47: [("Master", 0, 0), ("Fieldbus", 0, 1), ("Slave", 0, 2), ("Token", 1, 1), ("Segment", 1, 0)],
    48: [("Load", 0, 0), ("Service", 0, 1), ("Queue", 0, 2), ("Latency", 1, 1), ("Throughput", 1, 0)],
    49: [("Tasks", 0, 0), ("Allocation", 0, 1), ("PE", 0, 2), ("Schedule", 1, 1), ("WCET", 1, 0)],
    50: [("Sensors", 0, 0), ("Dispatch", 0, 1), ("Motion", 0, 2), ("Door", 1, 1), ("State", 1, 0)],
    51: [("Requirements", 0, 0), ("Architecture", 0, 1), ("Interfaces", 0, 2), ("Verify", 1, 1), ("Constraints", 1, 0)],
    52: [("Call Control", 0, 0), ("Switch", 0, 1), ("Trunk", 0, 2), ("Lines", 1, 1), ("Signalling", 1, 0)],
    53: [("Tuner", 0, 0), ("Decode", 0, 1), ("Display", 0, 2), ("App CPU", 1, 1), ("Demod", 1, 0)],
    54: [("Controller", 0, 0), ("Raster", 0, 1), ("Carriage", 0, 2), ("Nozzles", 1, 1), ("Ink", 1, 0)],
    55: [("Controller", 0, 0), ("Laser", 0, 1), ("Drum", 0, 2), ("Fusing", 1, 1), ("Paper", 1, 0)],
    56: [("CPU", 0, 0), ("Display", 0, 1), ("I/O", 0, 2), ("Power Mgr", 1, 1), ("Memory", 1, 0)],
    57: [("Requirements", 0, 0), ("Candidates", 0, 1), ("Trade-off", 0, 2), ("Verify", 1, 2), ("Select", 1, 1)],
}

# Layout coordinates (PyMuPDF y from top). Page height 841.89.
HDR_TOP, HDR_BOT = 700, 815
DIV_Y = 690
BOX1_TOP, BOX1_BOT = 595, 685   # FORMAL MODEL
BOX2_TOP, BOX2_BOT = 495, 585   # ANALYSIS
BOX3_TOP, BOX3_BOT = 395, 485   # WORKED EXAMPLE
BOX4_TOP, BOX4_BOT = 295, 385   # KEY TAKEAWAYS
DIAG_TOP, DIAG_BOT = 150, 285   # diagram panel
FOOTER_TOP, FOOTER_BOT = 0, 55

TEXT_FS = 7.0
TEXT_LH = 8.0


def draw_arrow(pg, x0, y0, x1, y1, color=TEAL_DK):
    # Draw a filled white rectangle along the arrow path first (wide
    # enough to cover any underlying text), then draw the colored
    # arrow on top. Arrows are routed along block edges so the white
    # strip only needs to cover a thin band.
    hl = 4.5
    dx, dy = x1 - x0, y1 - y0
    L = (dx * dx + dy * dy) ** 0.5
    if L < 1:
        return
    ux, uy = dx / L, dy / L
    px, py = -uy, ux

    half_w = 10  # half-width of white strip — wide enough to cover text
    ext = hl + 3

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

    pg.draw_line(fitz.Point(x0, y0), fitz.Point(x1, y1), color=color, width=1.1)
    for sign in (-1, 1):
        ax = x1 - hl * ux + hl * 0.3 * sign * px
        ay = y1 - hl * uy + hl * 0.3 * sign * py
        pg.draw_line(fitz.Point(x1, y1), fitz.Point(ax, ay), color=color, width=1.1)


def draw_step_diagram(pg, num, title=None, insight=None):
    dx0, dy0, dx1, dy1 = 40, DIAG_TOP, 555, DIAG_BOT
    w = dx1 - dx0
    h = dy1 - dy0
    blocks = DIAGRAMS.get(num, [("Block", 0, 0)])

    # Opaque white background — covers the PNG panel label
    pg.draw_rect(fitz.Rect(dx0, dy0, dx1, dy1), color=None, fill=WHITE, width=0)
    # Outer border
    pg.draw_rect(fitz.Rect(dx0, dy0, dx1, dy1), color=LIGHT_BOX2, fill=None, width=0.8)

    # Title bar (navy strip)
    title_h = 14
    title_y = dy0 + 2
    title_text = title or CHAPTER_TITLES.get(num, "")
    if title_text:
        pg.draw_rect(fitz.Rect(dx0, title_y, dx1, title_y + title_h), color=NAVY, fill=NAVY)
        tfs = 6.5
        while tfs > 5.0 and fitz.get_text_length(title_text, fontname='hebo', fontsize=tfs) > w - 8:
            tfs -= 0.5
        tw = fitz.get_text_length(title_text, fontname='hebo', fontsize=tfs)
        pg.insert_text((dx0 + (w - tw) / 2, title_y + title_h - 4), title_text,
                       fontname='hebo', fontsize=tfs, color=WHITE)
        top_pad = title_h + 4
    else:
        top_pad = 4

    # Insight footer
    ins_h = 0
    if insight:
        ins_h = 11

    # Step area
    sa_y0 = dy0 + top_pad
    sa_y1 = dy1 - 3 - ins_h
    sa_x0 = dx0 + 4
    sa_x1 = dx1 - 4
    grid_w = sa_x1 - sa_x0
    grid_h = sa_y1 - sa_y0

    rows = max(r for _, r, _ in blocks) + 1
    cols = max(c for _, _, c in blocks) + 1
    cell_w = grid_w / cols
    cell_h = grid_h / rows

    pos = {}
    for i, (label, r, c) in enumerate(blocks):
        bx0 = sa_x0 + c * cell_w + cell_w * 0.06
        bx1 = sa_x0 + (c + 1) * cell_w - cell_w * 0.06
        by0 = sa_y0 + r * cell_h + cell_h * 0.12
        by1 = sa_y0 + (r + 1) * cell_h - cell_h * 0.12
        pos[i] = (bx0, by0, bx1, by1)
        pg.draw_rect(fitz.Rect(bx0, by0, bx1, by1), color=NAVY, fill=BOX_FILL, width=0.9)
        # Top accent strip (teal)
        pg.draw_rect(fitz.Rect(bx0, by0, bx1, by0 + 2), color=TEAL_DK, fill=TEAL_DK, width=0)
        # Step number badge
        badge_sz = min(9, (by1 - by0) * 0.28)
        bx = bx0 + 3
        by = by0 + (by1 - by0) / 2 - badge_sz / 2
        pg.draw_rect(fitz.Rect(bx, by, bx + badge_sz, by + badge_sz),
                     color=TEAL_DK, fill=TEAL_DK)
        nfs = 6.0
        ntw = fitz.get_text_length(str(i + 1), fontname='hebo', fontsize=nfs)
        pg.insert_text((bx + (badge_sz - ntw) / 2, by + badge_sz - 2),
                       str(i + 1), fontname='hebo', fontsize=nfs, color=WHITE)
        # Label
        label_x = bx + badge_sz + 4
        label_w = bx1 - label_x - 3
        fs = 7.0
        while fs > 5.5 and fitz.get_text_length(label, fontname='hebo', fontsize=fs) > label_w:
            fs -= 0.5
        pg.insert_text((label_x, by0 + (by1 - by0) * 0.42),
                       label, fontname='hebo', fontsize=fs, color=NAVY)

    # Arrows between consecutive blocks.
    # Route horizontal arrows along the top of blocks (just below the
    # teal accent strip, well above the label text) and vertical arrows
    # along the right edge of blocks (right of the badge/label text)
    # so arrows never cross text.
    for i in range(len(blocks) - 1):
        src, dst = i, i + 1
        sx0, sy0, sx1, sy1 = pos[src]
        bx0_, by0_, bx1_, by1_ = pos[dst]
        if blocks[dst][1] == blocks[src][1]:
            # Same row: horizontal arrow at top of block (below accent strip)
            draw_arrow(pg, sx1, sy0 + 3, bx0_, by0_ + 3)
        elif blocks[dst][1] > blocks[src][1]:
            # Next row: vertical arrow at right edge (right of text)
            draw_arrow(pg, sx1 - 2, sy1, bx1_ - 2, by0_)
        else:
            # Previous row: vertical arrow at right edge
            draw_arrow(pg, sx1 - 2, sy0, bx1_ - 2, by1_)

    # Insight footer
    if insight:
        ins_y = dy1 - ins_h + 7
        pg.draw_rect(fitz.Rect(dx0, ins_y - 3, dx1, ins_y + ins_h - 3),
                     color=LIGHT_BOX2, fill=LIGHT_BOX2, width=0.5)
        ifs = 6.0
        while ifs > 5.0 and fitz.get_text_length("Insight: " + insight, fontname='helv', fontsize=ifs) > w - 8:
            ifs -= 0.5
        pg.insert_text((dx0 + 5, ins_y + 2), "Insight: " + insight,
                       fontname='helv', fontsize=ifs, color=TEXT_DARK)


def draw_label_bar(pg, top, bot, text, bar_color, text_color):
    pg.draw_rect(fitz.Rect(40, top, 555, bot), color=LIGHT_BOX, fill=LIGHT_BOX, width=0.8)
    pg.draw_rect(fitz.Rect(40, top, 555, top + 18), color=bar_color, fill=bar_color)
    pg.insert_text((50, top + 13), text, fontname='hebo', fontsize=8, color=text_color)


def draw_wrapped_text(pg, text, x, y, max_width, fontsize, line_height, color, fontname='helv'):
    """Draw text with word-wrapping. Returns the y-position after the last line."""
    words = text.split()
    cur = ""
    cur_y = y
    for w in words:
        test = (cur + " " + w).strip()
        if fitz.get_text_length(test, fontname=fontname, fontsize=fontsize) <= max_width:
            cur = test
        else:
            if cur:
                pg.insert_text((x, cur_y), cur, fontname=fontname, fontsize=fontsize, color=color)
                cur_y += line_height
            cur = w
    if cur:
        pg.insert_text((x, cur_y), cur, fontname=fontname, fontsize=fontsize, color=color)
        cur_y += line_height
    return cur_y


def draw_supplement_bg(num, formal, analysis, example, takeaways):
    doc = fitz.open()
    pg = doc.new_page(width=595.276, height=841.89)

    # Header: white background with thin teal accent strip (matches content pages)
    pg.draw_rect(fitz.Rect(0, 0, 595.276, 50), color=None, fill=WHITE, width=0)
    pg.draw_rect(fitz.Rect(0, 48, 595.276, 52), color=TEAL, fill=TEAL, width=0)

    pg.insert_text((40, 20), "MODULE %d" % MODULE_OF[num],
                   fontname='hebo', fontsize=8, color=TEAL_DK)

    pg.draw_rect(fitz.Rect(40, 58, 215, 78), color=TEAL_DK, fill=TEAL)
    pg.insert_text((48, 73), "CHAPTER %d  DEEP ANALYSIS" % num,
                   fontname='hebo', fontsize=9, color=WHITE)

    title = CHAPTER_TITLES.get(num, "")
    fs = 15
    while fitz.get_text_length(title, fontname='hebo', fontsize=fs) > 355 and fs > 10:
        fs -= 0.5
    pg.insert_text((230, 73), title, fontname='hebo', fontsize=fs, color=NAVY)

    pg.draw_rect(fitz.Rect(40, DIV_Y, 555, DIV_Y + 3), color=TEAL, fill=TEAL)

    # Section boxes
    draw_label_bar(pg, BOX1_TOP, BOX1_BOT, "FORMAL MODEL", NAVY, TEAL)
    draw_label_bar(pg, BOX2_TOP, BOX2_BOT, "ANALYSIS", NAVY, TEAL)
    draw_label_bar(pg, BOX3_TOP, BOX3_BOT, "WORKED EXAMPLE", TEAL_DK, WHITE)
    draw_label_bar(pg, BOX4_TOP, BOX4_BOT, "KEY TAKEAWAYS", NAVY, TEAL)

    # Diagram panel — background only; the diagram itself is drawn as a
    # vector overlay post-build (overlay_supplement_diagrams.py) for
    # crisp zoom quality.
    pg.draw_rect(fitz.Rect(40, DIAG_TOP, 555, DIAG_BOT), color=LIGHT_BOX2,
                 fill=(0.975, 0.982, 0.988), width=0.8)
    pg.insert_text((48, DIAG_TOP + 12), "STEP-BY-STEP BLOCK DIAGRAM",
                   fontname='hebo', fontsize=7, color=NAVY)

    # Section text — drawn as vector overlays post-build
    # (overlay_supplement_text.py) for crisp, selectable text at any zoom.
    # The PNG provides only the section box backgrounds and labels.

    # Footer: white background with thin teal accent strip (matches content pages)
    pg.draw_rect(fitz.Rect(0, 810, 595.276, 842), color=None, fill=WHITE, width=0)
    pg.draw_rect(fitz.Rect(0, 808, 595.276, 812), color=TEAL, fill=TEAL, width=0)
    pg.insert_text((40, 830), "AYUSH KUMAR  |  EMBEDDED SYSTEMS DESIGN",
                   fontname='helv', fontsize=7, color=TEXT_MUTED)
    pg.insert_text((470, 830), "DEEP ANALYSIS", fontname='hebo', fontsize=7, color=TEAL_DK)

    pg.get_pixmap(matrix=fitz.Matrix(1.5, 1.5), alpha=False).save(str(ART / f'page-s{num:02d}.png'))
    doc.close()


def wrap_text_simple(text, max_width, fontsize, fontname='helv'):
    """Word-wrap text to max_width. Returns list of lines."""
    words = text.split()
    lines = []
    cur = ""
    for w in words:
        test = (cur + " " + w).strip()
        if fitz.get_text_length(test, fontname=fontname, fontsize=fontsize) <= max_width:
            cur = test
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


# Supplement content imported from gen_deep_analysis.py's CHAPTERS list.
SUPPLEMENT_CONTENT = {}


from latex_to_plain import latex_to_plain as strip_math


def load_supplement_content():
    """Load supplement text from gen_deep_analysis.py's CHAPTERS list."""
    import importlib.util
    spec = importlib.util.spec_from_file_location(
        "gen_deep_analysis", ROOT / 'tools' / 'gen_deep_analysis.py')
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    for entry in mod.CHAPTERS:
        num = entry[0]
        SUPPLEMENT_CONTENT[num] = {
            'formal': strip_math(entry[2]),
            'analysis': strip_math(entry[3]),
            'example': strip_math(entry[4]),
            'takeaways': [strip_math(t) for t in entry[5]],
        }


def main():
    ART.mkdir(parents=True, exist_ok=True)
    load_supplement_content()
    for n in range(1, 58):
        sc = SUPPLEMENT_CONTENT.get(n, {})
        draw_supplement_bg(
            n,
            sc.get('formal', ''),
            sc.get('analysis', ''),
            sc.get('example', ''),
            sc.get('takeaways', []),
        )
    print("generated 57 supplement background PNGs with step-by-step block diagrams and text")


if __name__ == '__main__':
    main()
