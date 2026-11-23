#!/usr/bin/env python3
"""Enrich 4-block diagrams to 5 blocks by adding a meaningful intermediate step.

Modifies both gen_supplement_backgrounds.py (supplement DIAGRAMS) and
rebuild_diagrams.py (content DIAGRAMS). Each 4-block diagram gets a 5th
block at an appropriate grid position, chosen to maintain natural flow.

Supplement format: (label, row, col)  — 3-tuple, single line per entry
Content format:   (label, desc, row, col) — 4-tuple, multi-line entries
"""
import re

# ============ SUPPLEMENT DIAGRAMS (gen_supplement_backgrounds.py) ============
SUPPLEMENT_ENRICHMENTS = {
    2:  ("Clock", 0, 0),
    5:  ("Deploy", 1, 2),
    7:  ("Control", 1, 0),
    8:  ("Protocol", 1, 0),
    9:  ("Clock", 0, 1),
    16: ("Hold", 1, 1),
    18: ("Prescaler", 1, 0),
    21: ("Feedback", 0, 2),
    24: ("BRAM", 0, 2),
    26: ("Shift Reg", 1, 1),
    28: ("Solve", 1, 0),
    29: ("Answer", 1, 0),
    30: ("Evaluate", 1, 0),
    31: ("Priority", 1, 0),
    32: ("Stack", 1, 0),
    33: ("Priority", 1, 0),
    34: ("WCET", 1, 0),
    35: ("Wait", 1, 0),
    36: ("Sem/Event", 1, 0),
    37: ("Vector", 1, 0),
    38: ("Queue", 1, 0),
    39: ("WCET", 1, 0),
    40: ("Protocol", 1, 0),
    41: ("Address", 1, 0),
    42: ("CS", 1, 0),
    43: ("BUS", 1, 0),
    44: ("MAC", 1, 0),
    45: ("Hub", 1, 0),
    46: ("Protocol", 1, 0),
    47: ("Segment", 1, 0),
    48: ("Throughput", 1, 0),
    49: ("WCET", 1, 0),
    50: ("State", 1, 0),
    51: ("Constraints", 1, 0),
    52: ("Signalling", 1, 0),
    53: ("Demod", 1, 0),
    54: ("Ink", 1, 0),
    55: ("Paper", 1, 0),
    56: ("Memory", 1, 0),
}

def enrich_supplement_file():
    path = 'tools/gen_supplement_backgrounds.py'
    with open(path) as f:
        content = f.read()

    for ch, (label, row, col) in SUPPLEMENT_ENRICHMENTS.items():
        # Find:  N: [(...), (...), (...), (...)],
        pattern = r'(\b%d: \[\()' % ch
        m = re.search(pattern, content)
        if not m:
            print(f'  Ch{ch}: NOT FOUND')
            continue

        start = m.start()
        line_end = content.find('\n', start)
        entry_text = content[start:line_end]

        if entry_text.count('(') >= 5:
            print(f'  Ch{ch}: already has 5+ blocks, skipping')
            continue

        new_block = '("%s", %d, %d)' % (label, row, col)
        # Entry ends with '],' — insert new block before the closing ]
        new_entry = entry_text.replace('],', ', ' + new_block + '],')
        content = content[:start] + new_entry + content[line_end:]
        print(f'  Ch{ch}: added "{label}" at ({row},{col})')

    with open(path, 'w') as f:
        f.write(content)
    print('  Supplement file updated')


# ============ CONTENT DIAGRAMS (rebuild_diagrams.py) ============
# key -> (label, desc, row, col)
CONTENT_ENRICHMENTS = {
    'ch5_method':    ("Deploy", "ship and monitor", 1, 2),
    'ch8_bus':       ("Protocol", "defines access rules", 1, 0),
    'ch9_soc':       ("Clock", "synchronizes all blocks", 0, 1),
    'ch16_adc':      ("Hold", "freeze sample value", 1, 1),
    'ch18_timer':    ("Prescaler", "divides clock for range", 1, 0),
    'ch21_stepper':  ("Feedback", "confirms step position", 0, 2),
    'ch24_fpga':     ("BRAM", "on-chip block RAM", 0, 2),
    'ch26_diag':     ("Shift Reg", "moves test data", 1, 1),
    'ch28_formula':  ("Solve", "compute the result", 1, 0),
    'ch29_solved':   ("Answer", "state the final answer", 1, 0),
    'ch30_viva':     ("Evaluate", "judge the trade-offs", 1, 0),
    'sharc_pipeline': ("Mem", "memory access phase", 0, 3),
    'bus_arbitration': ("Protocol", "defines access rules", 1, 0),
    'soc_interconnect': ("Clock", "synchronizes all blocks", 0, 1),
    'adc_pipeline':   ("Hold", "freeze sample value", 1, 1),
    'sensor_chain':   ("Interface", "electrical adaptation", 1, 0),
    'dac_chain':      ("Latch", "capture digital input", 0, 0),
    'stepper_drive':  ("Feedback", "confirms step position", 0, 2),
    'fpga_flow':      ("BRAM", "on-chip block RAM", 0, 2),
    'asic_flow':      ("Verify", "sign-off and test", 1, 1),
    'viva_flow':      ("Evaluate", "judge the trade-offs", 1, 0),
    'ch1_formal':     ("Interface", "system boundary", 0, 1),
    'ch1_hw_sw':      ("Constraints", "trade-off drivers", 1, 0),
    'ch3_arm':        ("Memory", "load-store only", 1, 0),
    'ch10_amba':      ("Clock", "synchronizes all buses", 1, 0),
    'ch19_servo':     ("Driver", "amplifies control signal", 0, 1),
}

def enrich_content_file():
    path = 'tools/rebuild_diagrams.py'
    with open(path) as f:
        content = f.read()

    for key, (label, desc, row, col) in CONTENT_ENRICHMENTS.items():
        # Find the entry key
        pattern = r"('%s':\s*\()" % re.escape(key)
        m = re.search(pattern, content)
        if not m:
            print(f'  {key}: NOT FOUND')
            continue

        entry_start = m.start()

        # Find the '[' that starts the blocks list (first [ after the key)
        list_start = content.find('[', entry_start)
        if list_start < 0:
            print(f'  {key}: list start not found')
            continue

        # Count brackets to find the matching ]
        depth = 0
        i = list_start
        list_end = -1
        while i < len(content):
            c = content[i]
            if c == '[':
                depth += 1
            elif c == ']':
                depth -= 1
                if depth == 0:
                    list_end = i
                    break
            i += 1

        if list_end < 0:
            print(f'  {key}: list end not found')
            continue

        # Check if already has 5 blocks
        blocks_text = content[list_start:list_end]
        if blocks_text.count('(') >= 5:
            print(f'  {key}: already has 5+ blocks, skipping')
            continue

        # Insert new block before the closing ]
        # Determine indentation from the line before list_start
        line_start = content.rfind('\n', 0, list_start) + 1
        indent = content[line_start:list_start]
        # The blocks are indented one level deeper than the list bracket
        block_indent = indent + '    '

        new_block = '%s("%s", "%s", %d, %d),\n' % (block_indent, label, desc, row, col)
        content = content[:list_end] + new_block + content[list_end:]
        print(f'  {key}: added "{label}" ({desc}) at ({row},{col})')

    with open(path, 'w') as f:
        f.write(content)
    print('  Content file updated')


if __name__ == '__main__':
    print('=== Enriching supplement diagrams ===')
    enrich_supplement_file()
    print()
    print('=== Enriching content diagrams ===')
    enrich_content_file()
    print()
    print('Done.')
