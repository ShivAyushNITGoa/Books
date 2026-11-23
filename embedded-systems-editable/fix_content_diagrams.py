#!/usr/bin/env python3
"""Fix malformed content diagram entries in rebuild_diagrams.py.

The enrichment script inserted new blocks on the same line as the
previous block's closing paren, without a comma, and the closing
bracket ended up on a separate line. This repairs the syntax.
"""
import re

path = 'tools/rebuild_diagrams.py'
with open(path) as f:
    content = f.read()

# The pattern of damage:
#  ("label", "desc", r, c)            ("newlabel", "newdesc", nr, nc),\n],
# Should be:
#  ("label", "desc", r, c),\n         ("newlabel", "newdesc", nr, nc),\n        ],

# Fix 1: Insert comma after the closing paren of the previous block
# Pattern: (\d, \d+)\s+(\("[^"]+", "[^"]+", \d+, \d+\),)
content = re.sub(
    r'(\d, \d+)\)\s+(\("[^"]+", "[^"]+", \d+, \d+\),)',
    r'\1), \2',
    content
)

# Fix 2: The closing bracket '],' may have lost its indentation
# Pattern: line with just '],' should get proper indentation
lines = content.split('\n')
new_lines = []
for i, line in enumerate(lines):
    stripped = line.strip()
    if stripped == '],' or stripped == '],':
        # Get indentation from the previous non-empty line
        indent = ''
        for j in range(i - 1, max(i - 10, -1), -1):
            if lines[j].strip():
                indent = lines[j][:len(lines[j]) - len(lines[j].lstrip())]
                break
        line = indent + '],'
    new_lines.append(line)

content = '\n'.join(new_lines)

with open(path, 'w') as f:
    f.write(content)

# Verify
try:
    with open(path) as f:
        compile(f.read(), path, 'exec')
    print('File parses correctly')
except SyntaxError as e:
    print(f'SYNTAX ERROR: {e}')
    # Show context around the error
    f = open(path)
    lines = f.readlines()
    line_num = e.lineno
    if line_num:
        for i in range(max(0, line_num - 3), min(len(lines), line_num + 2)):
            print(f'  {i+1}: {lines[i]}', end='')
