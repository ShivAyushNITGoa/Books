#!/usr/bin/env python3
"""Pinned, non-executing research inventory. Inventory is NOT semantic review.
Usage: audit.py build --cache ../../../.cache/video-research; audit.py verify
"""
import argparse
import collections
import hashlib
import json
import pathlib
import re

HERE = pathlib.Path(__file__).resolve().parent
MEDIA = set('.mp3 .mp4 .wav .flac .ogg .opus .aac .m4a .aiff .mov .webm .avi .mkv .m4v .gif .png .jpg .jpeg .webp .avif .bmp .tif .tiff .ico .svg .ttf .otf .woff .woff2 .glb .gltf .fbx .blend .obj .stl .vrm .bin .onnx .safetensors .pt .pth .npz .zip .gz .xz .7z .pdf .exe .dll .so .dylib .a .lib'.split())
REVIEW_FIELDS = ('role', 'contract', 'risks', 'reuse', 'verification')
def digest(data):
    return hashlib.sha256(data).hexdigest()
def load(p):
    return json.loads(pathlib.Path(p).read_text())
def slug(repo):
    if not re.fullmatch(r'[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+', repo):
        raise ValueError('Invalid repository name')
    return repo.replace('/', '--')
def scope(entry):
    if entry['type'] == 'commit':
        return 'submodule-unexpanded'
    if entry.get('mode') == '120000':
        return 'symlink-target-review-required'
    if pathlib.PurePosixPath(entry['path']).suffix.lower() in MEDIA:
        return 'asset-excluded-by-path-policy'
    return 'content-review-required'
def rows_for(tree):
    if tree.get('truncated') is not False:
        raise ValueError('Truncated or uncertified tree')
    rows = []
    for e in tree['tree']:
        if e['type'] not in ('blob', 'commit'):
            continue
        p = pathlib.PurePosixPath(e['path'])
        if p.is_absolute() or '..' in p.parts:
            raise ValueError('Unsafe tree path')
        rows.append({'path': e['path'], 'gitObject': e['sha'], 'bytes': e.get('size'),
                     'mode': e['mode'], 'type': e['type'], 'scope': scope(e)})
    return sorted(rows, key=lambda x: x['path'])
def build(cache, output=HERE):
    cache = pathlib.Path(cache)
    repos = load(cache / 'index.json')
    result = []
    target = output / 'inventories'
    target.mkdir(parents=True, exist_ok=True)
    for m in repos:
        repo = m['full_name']; folder = cache / slug(repo)
        if not folder.exists():
            matches = [p.parent for p in cache.glob('*/metadata.json') if load(p).get('full_name') == repo]
            if len(matches) != 1: raise ValueError('Ambiguous/missing cache: ' + repo)
            folder = matches[0]
        tree_bytes = (folder / 'tree.json').read_bytes(); tree = json.loads(tree_bytes)
        if tree['sha'] != m['commit']: raise ValueError('Tree/commit identity mismatch: ' + repo)
        rows = rows_for(tree)
        data = ''.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) + '\n' for r in rows).encode()
        name = slug(repo) + '.jsonl'; (target / name).write_bytes(data)
        result.append({'repository': repo, 'commit': m['commit'], 'inventory': 'inventories/' + name,
                       'inventorySHA256': digest(data), 'upstreamTreeSHA256': digest(tree_bytes),
                       'entries': len(rows), 'blobs': sum(r['type'] == 'blob' for r in rows),
                       'submodules': sum(r['type'] == 'commit' for r in rows),
                       'scopes': dict(collections.Counter(r['scope'] for r in rows)),
                       'licenseMetadata': (m.get('license') or {}).get('spdx_id'), 'treeComplete': True})
    manifest = {'schemaVersion': 1, 'date': '2026-11-25',
                'policy': 'Every pinned blob and submodule reference recorded. Asset exclusion is a path policy, not content verification. No file is semantically reviewed merely because it was inventoried. Submodule contents require their own pinned inventories.',
                'repositories': result}
    (output / 'repositories.json').write_text(json.dumps(manifest, indent=2) + '\n')
    return manifest

def verify(base=HERE):
    manifest = load(base / 'repositories.json')
    expected = set(); index = {}; counts = collections.Counter(); repo_counts = {}
    for repo in manifest['repositories']:
        if not repo['treeComplete'] or not re.fullmatch('[0-9a-f]{40}', repo['commit']):
            raise ValueError('Invalid or incomplete pin')
        name = 'inventories/' + slug(repo['repository']) + '.jsonl'
        if repo['inventory'] != name or name in expected: raise ValueError('Duplicate/unsafe inventory')
        expected.add(name); file = base / name
        if file.is_symlink(): raise ValueError('Symlink inventory')
        data = file.read_bytes()
        if digest(data) != repo['inventorySHA256']: raise ValueError('Changed inventory: ' + name)
        rows = [json.loads(x) for x in data.decode().splitlines()]
        scopes = collections.Counter(r['scope'] for r in rows)
        if len(rows) != repo['entries'] or dict(scopes) != repo['scopes']: raise ValueError('Count drift')
        if sum(r['type'] == 'blob' for r in rows) != repo['blobs'] or sum(r['type'] == 'commit' for r in rows) != repo['submodules']: raise ValueError('Type count drift')
        repo_counts[repo['repository']] = collections.Counter(scopes)
        for r in rows:
            key = (repo['repository'], r['path'])
            if key in index or scope({'path':r['path'],'type':r['type'],'mode':r['mode']}) != r['scope']: raise ValueError('Duplicate or wrong scope')
            if not re.fullmatch('[0-9a-f]{40}', r['gitObject']): raise ValueError('Invalid object hash')
            index[key] = (repo, r)
        counts.update(scopes)
    actual = {'inventories/' + p.name for p in (base / 'inventories').iterdir()}
    if actual != expected: raise ValueError('Unexpected/missing inventory')
    baseline_entries = len(index)
    expansions = load(base / 'submodules.json') if (base / 'submodules.json').exists() else {'schemaVersion': 1, 'expansions': []}
    if expansions.get('schemaVersion') != 1: raise ValueError('Invalid submodule schema')
    expanded = set(); child_names = set(); children = []
    for child in expansions['expansions']:
        parent_key = (child['parentRepository'], child['parentPath'])
        if parent_key not in index or parent_key in expanded: raise ValueError('Unknown/duplicate parent submodule')
        parent, ref = index[parent_key]
        if ref['type'] != 'commit' or child['parentCommit'] != parent['commit'] or child['commit'] != ref['gitObject']:
            raise ValueError('Submodule pin does not match parent')
        name = 'submodule-inventories/' + slug(child['repository']) + '.jsonl'
        if child['repository'] in repo_counts or name in child_names or child['inventory'] != name or not child['treeComplete']:
            raise ValueError('Duplicate/unsafe/incomplete child inventory')
        if child['url'] != 'https://github.com/' + child['repository']: raise ValueError('Invalid child origin')
        file = base / name
        if file.is_symlink(): raise ValueError('Symlink child inventory')
        data = file.read_bytes()
        if digest(data) != child['inventorySHA256']: raise ValueError('Changed child inventory')
        rows = [json.loads(x) for x in data.decode().splitlines()]
        scopes = collections.Counter(r['scope'] for r in rows)
        if len(rows) != child['entries'] or dict(scopes) != child['scopes']: raise ValueError('Child count drift')
        if sum(r['type'] == 'blob' for r in rows) != child['blobs'] or sum(r['type'] == 'commit' for r in rows) != child['submodules']:
            raise ValueError('Child type count drift')
        repo_counts[child['repository']] = collections.Counter(scopes)
        for r in rows:
            key = (child['repository'], r['path']); path = pathlib.PurePosixPath(r['path'])
            if path.is_absolute() or '..' in path.parts or r['type'] not in ('blob', 'commit') or not re.fullmatch('[0-9a-f]{40}', r['gitObject']):
                raise ValueError('Unsafe child entry')
            if key in index or scope(r) != r['scope']: raise ValueError('Duplicate or wrong child scope')
            index[key] = (child, r)
        counts.update(scopes); expanded.add(parent_key); child_names.add(name); children.append(child)
    actual_children = {'submodule-inventories/' + p.name for p in (base / 'submodule-inventories').iterdir()} if (base / 'submodule-inventories').exists() else set()
    if actual_children != child_names: raise ValueError('Unexpected/missing child inventory')
    reviewed = set()
    for f in sorted((base / 'reviews').glob('*.json')):
        if f.is_symlink(): raise ValueError('Symlink review')
        for note in load(f)['files']:
            key = (note['repository'], note['path'])
            if key in reviewed or key not in index: raise ValueError('Duplicate/unknown review')
            repo, r = index[key]
            if note['commit'] != repo['commit'] or note['gitObject'] != r['gitObject']: raise ValueError('Stale review identity')
            if r['scope'] not in ('content-review-required', 'symlink-target-review-required'): raise ValueError('Asset/submodule cannot count as semantic source review')
            if note.get('status') != 'semantic-reviewed': raise ValueError('Invalid review status')
            for field in REVIEW_FIELDS:
                value = note.get(field)
                if not isinstance(value, str) or len(value.strip()) < 20 or value.strip().lower().startswith(('todo', 'pending', 'not reviewed')):
                    raise ValueError('Missing substantive review: ' + field)
            evidence = note.get('evidenceURL', '')
            if evidence != f"https://github.com/{key[0]}/blob/{repo['commit']}/{key[1]}": raise ValueError('Unpinned/mismatched evidence')
            reviewed.add(key); repo_counts[key[0]]['semanticReviewed'] += 1
    pending = counts['content-review-required'] + counts['symlink-target-review-required'] - len(reviewed)
    child_progress = []
    for child in children:
        c = repo_counts[child['repository']]
        left = c['content-review-required'] + c['symlink-target-review-required'] - c['semanticReviewed']
        # Complete means pinned text scope only; excluded media/dependencies never become certified.
        child_progress.append({'repository': child['repository'], 'parentRepository': child['parentRepository'],
                               'parentPath': child['parentPath'], 'commit': child['commit'], 'sourceEntriesPending': left,
                               'semanticReviewed': c['semanticReviewed'], 'textScopeComplete': left == 0 and child['submodules'] == 0})
    unexpanded = counts['submodule-unexpanded'] - len(expanded)
    return {'passed': True, 'baselineEntries': baseline_entries, 'expandedSubmodules': len(expanded),
            'unexpandedSubmodules': unexpanded, 'submoduleProgress': child_progress,
            'repositoriesInventoried': len(manifest['repositories']), 'entries': len(index),
            'counts': dict(counts), 'semanticReviewed': len(reviewed), 'sourceEntriesPending': pending,
            'allSourceReviewed': pending == 0 and unexpanded == 0,
            'repositories': {k: dict(v) for k, v in repo_counts.items()},
            'limits': 'Structural/hash checks cannot prove the truth of review prose. Upstream media is excluded, not visually reviewed. Expanded submodule text coverage is computed from pinned child entries/reviews, not a declaration. Excluded media and external dependencies are not certified; remaining submodules stay open scope.'}

if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('command', choices=['build', 'verify']); p.add_argument('--cache', type=pathlib.Path)
    a = p.parse_args()
    if a.command == 'build':
        if not a.cache: p.error('--cache is required for build')
        build(a.cache)
    print(json.dumps(verify(), indent=2))
