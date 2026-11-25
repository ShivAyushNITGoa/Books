#!/usr/bin/env python3
"""Offline checkpoint identity verification. Never executes or fetches reviewed code.

Metadata-only verification cannot prove review prose or original byte retrieval.
Optional --source-root verifies cached bytes, not runtime or licensing acceptance.
"""
import argparse
import collections
import hashlib
import json
import pathlib
import re

HERE = pathlib.Path(__file__).resolve().parent
CLASSES = frozenset(('re-export-source', 'constant-source', 'implementation-source',
                     'type-declaration-source', 'test-source', 'test-support', 'fixture-source'))


def load(path):
    return json.loads(path.read_text())


def contained(root, name):
    if not isinstance(name, str) or not name or '\\' in name or '\0' in name:
        raise ValueError('Invalid batch path')
    parts = name.split('/')
    if any(p in ('', '.', '..') or p.startswith('.') for p in parts):
        raise ValueError('Unsafe batch path')
    path = root.joinpath(*parts)
    if root.is_symlink() or any(root.joinpath(*parts[:i]).is_symlink() for i in range(1, len(parts) + 1)):
        raise ValueError('Symlink batch path')
    if not path.resolve().is_relative_to(root.resolve()):
        raise ValueError('Escaping batch path')
    return path


def positive_int(value, label):
    if type(value) is not int or value <= 0:
        raise ValueError('Invalid ' + label)
    return value


def verify_batch(manifest='evidence/remotion-boundaries-500.json', *, base=HERE, source_root=None):
    base = pathlib.Path(base)
    batch = load(contained(base, manifest))
    if batch.get('schemaVersion') != 1:
        raise ValueError('Invalid batch schema')
    repo = batch.get('repository')
    if not isinstance(repo, str) or not re.fullmatch(r'[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+', repo):
        raise ValueError('Invalid batch repository')
    pin = batch.get('commit')
    if not isinstance(pin, str) or not re.fullmatch('[0-9a-f]{40}', pin):
        raise ValueError('Invalid batch pin')
    metas = [r for r in load(contained(base, 'repositories.json'))['repositories'] if r['repository'] == repo]
    if len(metas) != 1 or metas[0]['commit'] != pin or metas[0]['treeComplete'] is not True:
        raise ValueError('Unknown, stale or incomplete repository')
    meta = metas[0]
    inventory_bytes = contained(base, meta['inventory']).read_bytes()
    if hashlib.sha256(inventory_bytes).hexdigest() != meta['inventorySHA256']:
        raise ValueError('Changed source inventory')
    inventory = {}
    for line in inventory_bytes.decode().splitlines():
        row = json.loads(line)
        if row['path'] in inventory:
            raise ValueError('Duplicate inventory path')
        inventory[row['path']] = row
    notes = {}
    for note in load(contained(base, batch['reviewFile']))['files']:
        key = (note['repository'], note['path'])
        if key in notes:
            raise ValueError('Duplicate review identity')
        notes[key] = note
    entries = batch.get('paths')
    count = positive_int(batch.get('files'), 'file count')
    if not isinstance(entries, list) or len(entries) != count:
        raise ValueError('Batch file count drift')
    classes = collections.Counter()
    packages = collections.Counter()
    seen = set()
    objects = set()
    total = 0
    source_root = pathlib.Path(source_root) if source_root is not None else None
    for entry in entries:
        path = entry['path']
        contained(base, path)  # lexical/symlink safety, not a local source existence assertion
        if path in seen:
            raise ValueError('Duplicate batch path')
        seen.add(path)
        if not path.endswith(('.ts', '.tsx')) or not path.startswith('packages/') or '/src/' not in path:
            raise ValueError('Non-source batch path')
        row = inventory.get(path)
        if not row or row['type'] != 'blob' or row['mode'] != '100644' or row['scope'] != 'content-review-required':
            raise ValueError('Unknown or excluded batch source')
        size = positive_int(entry['bytes'], 'source byte length')
        if row['gitObject'] != entry['gitObject'] or row['bytes'] != size:
            raise ValueError('Stale batch source identity')
        sha256 = entry.get('sha256')
        if not isinstance(sha256, str) or not re.fullmatch('[0-9a-f]{64}', sha256):
            raise ValueError('Invalid batch SHA256')
        category = entry.get('sourceClass')
        if category not in CLASSES:
            raise ValueError('Invalid source classification')
        note = notes.get((repo, path))
        if not note or note['commit'] != pin or note['status'] != 'semantic-reviewed':
            raise ValueError('Missing or stale semantic note')
        for key in ('gitObject', 'bytes', 'sha256', 'sourceClass'):
            if note.get(key) != entry[key]:
                raise ValueError('Review/batch mismatch: ' + key)
        if note.get('evidenceURL') != f'https://github.com/{repo}/blob/{pin}/{path}':
            raise ValueError('Unpinned batch evidence')
        for field in ('role', 'contract', 'risks', 'reuse', 'verification'):
            text = note.get(field)
            if not isinstance(text, str) or len(text.strip()) < 20 or text.lower().startswith(('todo', 'pending', 'not reviewed')):
                raise ValueError('Missing substantive note: ' + field)
        if source_root is not None:
            data = contained(source_root, path).read_bytes()
            git_sha = hashlib.sha1(b'blob ' + str(len(data)).encode() + b'\0' + data).hexdigest()
            if len(data) != size or hashlib.sha256(data).hexdigest() != sha256 or git_sha != entry['gitObject']:
                raise ValueError('Cached source byte mismatch: ' + path)
        classes[category] += 1
        packages[path.split('/')[1]] += 1
        total += size
        objects.add(entry['gitObject'])
    if dict(classes) != batch['sourceClasses'] or dict(packages) != batch['packages']:
        raise ValueError('Batch composition drift')
    if total != batch['verifiedSourceBytes'] or len(objects) != batch['distinctBlobs']:
        raise ValueError('Batch byte/blob count drift')
    return {'passed': True, 'batch': batch['id'], 'files': count, 'distinctBlobs': len(objects),
            'sourceBytes': total, 'sourceClasses': dict(classes), 'cachedBytesVerified': source_root is not None,
            'limits': 'Metadata consistency is not proof of review prose, source classification semantics, rights, runtime or submodule completion. Optional cache hashing proves only supplied bytes match pinned objects. No upstream execution.'}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--manifest', default='evidence/remotion-boundaries-500.json')
    parser.add_argument('--source-root', type=pathlib.Path)
    args = parser.parse_args()
    try:
        print(json.dumps(verify_batch(args.manifest, source_root=args.source_root), indent=2))
    except (ValueError, KeyError, TypeError, OSError) as error:
        parser.exit(1, 'FAIL: ' + str(error) + '\n')
