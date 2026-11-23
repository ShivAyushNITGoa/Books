#!/usr/bin/env python3
"""Enrich supplement 4-block diagrams to 5 blocks.

Each 4-block supplement diagram gets a 5th block at an appropriate
grid position, chosen to maintain natural flow.
"""
import re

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

path = 'tools/gen_supplement_backgrounds.py'
with open(path) as f:
    content = f.read()

for ch, (label, row, col) in SUPPLEMENT_ENRICHMENTS.items():
    # Match:  N: [(...), (...), (...), (...)],
    pattern = r'(\b%d: \[\()' % ch
    m = re.search(pattern, content)
    if not m:
        print(f'  Ch{ch}: NOT FOUND')
        continue

    start = m.start()
    line_end = content.find('\n', start)
    entry_text = content[start:line_end]

    # Count existing blocks
    block_count = entry_text.count('("')
    if block_count >= 5:
        print(f'  Ch{ch}: already has {block_count} blocks, skipping')
        continue

    # The entry ends with '],' — insert new block before the closing ]
    new_block = '("%s", %d, %d)' % (label, row, col)
    # Find the last '],' in the entry and insert before the ]
    last_close = entry_text.rfind('],')
    if last_close < 0:
        print(f'  Ch{ch}: could not find ], skipping')
        continue
    new_entry = entry_text[:last_close] + ', ' + new_block + entry_text[last_close:]
    content = content[:start] + new_entry + content[line_end:]
    print(f'  Ch{ch}: added "{label}" at ({row},{col})')

with open(path, 'w') as f:
    f.write(content)

# Verify
with open(path) as f:
    compile(f.read(), path, 'exec')
print('File parses correctly')
