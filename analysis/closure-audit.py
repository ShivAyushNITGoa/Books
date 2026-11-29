#!/usr/bin/env python3
"""Account for every Git-tracked file, without executing project side effects.

Reads text fully; hashes binary assets as opaque bytes (no media decode).
AST-parses Python, syntax-checks JS/MJS with Node, parses JSON/HTML, records
literal import/HTML/Markdown references. Reference scanning is heuristic and
reports candidates, not an authoritative runtime dependency graph.
Outputs are review artifacts under analysis/ only. No production writes.
"""
import ast
from collections import Counter, defaultdict
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import unquote, urlsplit

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'analysis'
BINARY = {'.mp3', '.mp4', '.wav', '.flac', '.ogg', '.jpg', '.jpeg', '.png', '.ttf', '.zip'}
CODE = {'.js', '.mjs', '.py', '.ts', '.tsx'}
files = subprocess.check_output(['git', 'ls-files', '-z'], cwd=ROOT).decode().rstrip('\0').split('\0')
refs = []
entries = []
errors = []
texts = {}


def area(p):
    parts = p.split('/')
    if p.startswith('Animation/projects/'):
        return 'film:' + parts[2]
    if p.startswith('Animation/references/'):
        return 'reference:' + parts[2]
    if p.startswith('Animation/locked/'):
        return 'protected-release'
    if p.startswith('Animation/'):
        return 'animation:' + parts[1]
    if p.startswith('psychology-of-human-attraction/'):
        return 'legacy-next:' + (parts[1] if len(parts) > 1 else 'root')
    return parts[0] if len(parts) > 1 else 'repository-root'


def ownership(p):
    if '/vendor/' in p:
        return 'third-party-vendored'
    if p.startswith('Animation/locked/'):
        return 'protected-release'
    return 'repository-authored-or-curated'


def link(source, target, kind):
    if not target or target.startswith(('#', 'data:', 'blob:', 'mailto:', 'javascript:')):
        return
    u = urlsplit(target)
    if u.scheme or u.netloc:
        return
    raw = unquote(u.path)
    if not raw:
        return
    # App/browser root differs between Animation bundle and old Next public.
    if raw.startswith('/'):
        base = ROOT / ('Animation' if source.startswith('Animation/') else 'psychology-of-human-attraction/public')
        dest = base / raw.lstrip('/')
    else:
        dest = (ROOT / source).parent / raw
    dest = dest.resolve()
    try:
        rel = dest.relative_to(ROOT).as_posix()
    except ValueError:
        rel = str(dest)
    refs.append({'source': source, 'literal': target, 'kind': kind,
                 'resolvedCandidate': rel, 'exists': dest.exists()})


class HTMLLinks(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.source = source
    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key in ('src', 'href', 'poster') and value:
                link(self.source, value, 'html-' + key)


for p in files:
    path = ROOT / p
    suffix = path.suffix.lower()
    h = hashlib.sha256()
    with path.open('rb') as f:
        while True:
            chunk = f.read(1024 * 1024)
            if not chunk:
                break
            h.update(chunk)
    e = {'path': p, 'area': area(p), 'ownership': ownership(p), 'bytes': path.stat().st_size,
         'sha256': h.hexdigest(), 'kind': 'binary-asset' if suffix in BINARY else 'text', 'checks': []}
    if suffix in BINARY:
        e['checks'] = ['inventory', 'sha256-opaque-bytes-only']
        e['notPerformed'] = 'No image/audio/video/font/archive decode, playback, extraction or visual review'
    else:
        text = path.read_text(encoding='utf-8-sig')
        texts[p] = text
        e['lines'] = len(text.splitlines())
        e['checks'] = ['inventory', 'sha256', 'full-text-structural-scan']
        if suffix == '.json':
            try:
                d = json.loads(text)
                e['checks'].append('json-parse')
                e['jsonType'] = type(d).__name__
                e['jsonItems'] = len(d) if isinstance(d, (dict, list)) else None
            except Exception as err:
                errors.append({'path': p, 'check': 'json-parse', 'error': str(err)})
        if suffix == '.py':
            try:
                tree = ast.parse(text, filename=p)
                e['checks'].append('python-ast-parse')
                e['definitions'] = [n.name for n in ast.walk(tree) if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef))]
                e['imports'] = sorted({n.module or '' for n in ast.walk(tree) if isinstance(n, ast.ImportFrom)} |
                                      {a.name for n in ast.walk(tree) if isinstance(n, ast.Import) for a in n.names})
                e['sideEffectIndicators'] = sorted({n.func.id for n in ast.walk(tree) if isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id in {'exec', 'eval', 'compile', 'open'}})
            except Exception as err:
                errors.append({'path': p, 'check': 'python-ast', 'error': str(err)})
        if suffix in ('.js', '.mjs'):
            r = subprocess.run(['node', '--check', p], cwd=ROOT, capture_output=True, text=True)
            if r.returncode:
                errors.append({'path': p, 'check': 'node-syntax', 'error': r.stderr[-2000:]})
            else:
                e['checks'].append('node-syntax')
            # Literal static/dynamic imports only; does not infer page.evaluate bases.
            imports = sorted(set(re.findall(r'''(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)['"]([^'"\n]+)['"]''', text)))
            e['literalImports'] = imports
            for target in imports:
                if target.startswith(('.', '/')):
                    link(p, target, 'js-import-candidate')
        if suffix in ('.ts', '.tsx'):
            e['checks'].append('text-structure-only-no-typescript-typecheck')
            e['literalImports'] = sorted(set(re.findall(r'''\bfrom\s*['"]([^'"]+)['"]''', text)))
        if suffix == '.html':
            parser = HTMLLinks(p)
            parser.feed(text)
            e['checks'].append('html-tokenize-and-literal-links')
        if suffix == '.md':
            for target in re.findall(r'\]\(([^\s)]+)(?:\s+[^)]*)?\)', text):
                link(p, target, 'markdown-link-candidate')
            e['headings'] = [s.lstrip('# ').strip() for s in text.splitlines() if s.startswith('#')]
        if suffix == '.srt':
            stamps = re.findall(r'(\d\d:\d\d:\d\d[,\.]\d{3})\s*-->\s*(\d\d:\d\d:\d\d[,\.]\d{3})', text)
            def seconds(s):
                h, m, rest = s.replace('.', ',').split(':')
                sec, ms = rest.split(',')
                return int(h)*3600+int(m)*60+int(sec)+int(ms)/1000
            intervals = [(seconds(a), seconds(b)) for a, b in stamps]
            e['srt'] = {'cues': len(intervals), 'nonpositive': sum(b <= a for a,b in intervals),
                        'adjacentOverlaps': sum(a < prev_b-.001 for (_,prev_b),(a,_) in zip(intervals, intervals[1:]))}
            e['checks'].append('srt-timestamp-scan')
    entries.append(e)

# Collect literal local fetch/load paths as separate candidates: relative URLs are
# document-relative in browsers, not module-relative. Never claim these resolve
# correctly from the source directory without a page context.
resource_literals = []
for p, text in texts.items():
    if Path(p).suffix not in {'.js', '.mjs', '.html'} or '/vendor/' in p:
        continue
    for m in re.finditer(r'''(?:fetch|loadAsync|\.load|new\s+Audio)\s*\(\s*['"]([^'"\n]+)['"]''', text):
        resource_literals.append({'source': p, 'line': text[:m.start()].count('\n')+1,
                                  'literal': m.group(1), 'resolution': 'requires-document-or-call-site-context'})

summary = {'trackedFiles': len(entries), 'textFiles': sum(e['kind']=='text' for e in entries),
           'opaqueBinaryFiles': sum(e['kind']=='binary-asset' for e in entries),
           'bySuffix': dict(sorted(Counter(Path(p).suffix.lower() or '[none]' for p in files).items())),
           'byArea': dict(sorted(Counter(e['area'] for e in entries).items())),
           'checks': dict(sorted(Counter(c for e in entries for c in e['checks']).items())),
           'syntaxOrParseErrors': errors, 'literalReferenceCandidates': len(refs),
           'missingReferenceCandidates': [r for r in refs if not r['exists']],
           'browserResourceLiteralsRequiringContext': resource_literals,
           'scope': 'All Git-tracked paths at the current checkout; review artifacts themselves are untracked and excluded',
           'limits': ['Full-text structural scan is not line-by-line manual semantic approval.',
                      'Syntax checks are not a TypeScript/Next build, browser execution, shader compilation or end-to-end test.',
                      'Binary hashes identify bytes; media/font/archive contents were not decoded or semantically reviewed.',
                      'Reference scanner is literal/heuristic; runtime outputs and page-relative imports need individual adjudication.']}
OUT.mkdir(exist_ok=True)
(OUT/'file-coverage.json').write_text(json.dumps({'summary':summary,'files':entries},indent=2)+'\n')
rows = ['# Tracked-file coverage ledger', '',
        'Generated by `python3 analysis/closure-audit.py`. See [FINAL_ANALYSIS.md](../FINAL_ANALYSIS.md) for semantic conclusions and limits.', '',
        '**A structural scan is not a claim of manual line-by-line approval or executed behavior.** Binary entries are identity-only, not media review.', '',
        '| File | Area | Bytes | Evidence |', '| --- | --- | ---: | --- |']
for e in entries:
    target = '../' + e['path'].replace(' ', '%20')
    rows.append(f"| [{e['path']}]({target}) | {e['area']} | {e['bytes']} | {', '.join(e['checks'])} |")
(OUT/'FILE_COVERAGE.md').write_text('\n'.join(rows)+'\n')
print(json.dumps({k:v for k,v in summary.items() if k not in {'missingReferenceCandidates','browserResourceLiteralsRequiringContext'}},indent=2))
print('Missing-reference candidates:',len(summary['missingReferenceCandidates']))
