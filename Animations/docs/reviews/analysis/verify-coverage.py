#!/usr/bin/env python3
"""Fail-closed check of the tracked-file review ledger, not semantic approval.

Does not regenerate the ledger: detects stale hashes, omissions, duplicates,
incorrect check assignments, missing diagnostics, and previously failed checks.
Binary contents are streamed for identity only, never decoded or extracted.
"""
import ast
from collections import Counter
import hashlib
import json
from pathlib import Path
import subprocess
import sys

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parents[1]
BINARY = {'.mp3', '.mp4', '.wav', '.flac', '.ogg', '.jpg', '.jpeg', '.png', '.ttf', '.zip'}
EXPECTED = {
    '.js': 'node-syntax', '.mjs': 'node-syntax', '.py': 'python-ast-parse',
    '.json': 'json-parse', '.html': 'html-tokenize-and-literal-links',
    '.srt': 'srt-timestamp-scan',
    '.ts': 'text-structure-only-no-typescript-typecheck',
    '.tsx': 'text-structure-only-no-typescript-typecheck',
}


def assess(ledger, tracked, root):
    """Return findings, allowing mutation tests without rewriting review evidence."""
    issues = []
    entries = ledger['files']
    counts = Counter(e['path'] for e in entries)
    for p in sorted(set(tracked) - set(counts)):
        issues.append(f'Missing ledger entry: {p}')
    for p in sorted(set(counts) - set(tracked)):
        issues.append(f'Unexpected ledger entry: {p}')
    for p, count in counts.items():
        if count != 1:
            issues.append(f'Duplicate ledger entry ({count}): {p}')
    for entry in entries:
        p = entry['path']
        if p not in tracked:
            continue
        f = root / p
        if not f.is_file():
            issues.append(f'Missing working-tree file: {p}')
            continue
        digest = hashlib.sha256()
        with f.open('rb') as stream:
            for chunk in iter(lambda: stream.read(1024 * 1024), b''):
                digest.update(chunk)
        if digest.hexdigest() != entry.get('sha256'):
            issues.append(f'Stale content hash: {p}')
        if f.stat().st_size != entry.get('bytes'):
            issues.append(f'Stale file size: {p}')
        suffix = f.suffix.lower()
        binary = suffix in BINARY
        if entry.get('kind') != ('binary-asset' if binary else 'text'):
            issues.append(f'Incorrect content classification: {p}')
        required = {'inventory', 'sha256-opaque-bytes-only'} if binary else {
            'inventory', 'sha256', 'full-text-structural-scan'}
        if not binary and suffix in EXPECTED:
            required.add(EXPECTED[suffix])
        for check in sorted(required - set(entry.get('checks', []))):
            issues.append(f'Missing check {check}: {p}')
        if not binary:
            text = f.read_text(encoding='utf-8-sig')
            if len(text.splitlines()) != entry.get('lines'):
                issues.append(f'Stale text line count: {p}')
        if suffix == '.srt':
            timing = entry.get('srt', {})
            if not timing.get('cues') or timing.get('nonpositive') or timing.get('adjacentOverlaps'):
                issues.append(f'Unresolved subtitle timing scan: {p}')
    summary = ledger['summary']
    if summary.get('trackedFiles') != len(tracked):
        issues.append('Incorrect summary tracked-file count')
    for key, kind in [('textFiles', 'text'), ('opaqueBinaryFiles', 'binary-asset')]:
        if summary.get(key) != sum(e.get('kind') == kind for e in entries):
            issues.append(f'Incorrect summary {key}')
    if summary.get('checks') != dict(Counter(c for e in entries for c in e['checks'])):
        issues.append('Incorrect summary check counts')
    if summary.get('syntaxOrParseErrors'):
        issues.append('Ledger contains syntax/parse failures')
    return issues


def main():
    tracked = set(subprocess.check_output(['git', 'ls-files', '-z'], cwd=ROOT).decode().rstrip('\0').split('\0'))
    ledger = json.loads((ROOT / 'analysis/file-coverage.json').read_text())
    issues = assess(ledger, tracked, ROOT)
    # Fresh checks on review programs, which are untracked and outside product inventory.
    reviewed_scripts = []
    for f in sorted((ROOT / 'analysis').iterdir()):
        if f.suffix == '.py':
            try:
                ast.parse(f.read_text(), filename=str(f))
            except SyntaxError as err:
                issues.append(f'Review script syntax: {f.name}: {err}')
            reviewed_scripts.append(f.relative_to(ROOT).as_posix())
        elif f.suffix == '.mjs':
            result = subprocess.run(['node', '--check', str(f)], capture_output=True, text=True)
            if result.returncode:
                issues.append(f'Review script syntax: {f.name}: {result.stderr}')
            reviewed_scripts.append(f.relative_to(ROOT).as_posix())
    data = json.loads((ROOT / 'analysis/data-checks.json').read_text())
    if len(data.get('projects', [])) != 4 or not all(e.get('valid') for e in data['projects']):
        issues.append('Incomplete/failed four-example validation evidence')
    srt_count = sum(p.endswith('.srt') for p in tracked)
    if len(data.get('subtitles', [])) != srt_count or not all(e.get('valid') for e in data['subtitles']):
        issues.append('Incomplete/failed subtitle-parser evidence')
    report = {
        'status': 'FAIL' if issues else 'PASS',
        'trackedFiles': len(tracked), 'uniqueLedgerPaths': len({e['path'] for e in ledger['files']}),
        'currentHashesAndSizesChecked': len(ledger['files']),
        'textFiles': ledger['summary']['textFiles'],
        'identityOnlyBinaryFiles': ledger['summary']['opaqueBinaryFiles'],
        'reviewScriptsSyntaxChecked': reviewed_scripts,
        'issues': issues,
        'limits': [
            'Verifies inventory/evidence consistency, not manual semantic review of each line.',
            'Binary media, fonts and archive contents remain identity-only.',
            'TS/TSX structural coverage is not a typecheck or Next build.',
            'Known runtime and reference defects remain open in the five review reports.'
        ],
    }
    (ROOT / 'analysis/coverage-verification.json').write_text(json.dumps(report, indent=2) + '\n')
    print(json.dumps(report, indent=2))
    return bool(issues)


if __name__ == '__main__':
    sys.exit(main())
