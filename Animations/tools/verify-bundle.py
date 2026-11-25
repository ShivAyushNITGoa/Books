#!/usr/bin/env python3
"""Offline integrity check for an extracted Books animation agent bundle.

Hashes verify against its manifest, not publisher authenticity or license rights.
No installation, networking, rendering or embedded instructions are executed.
"""
import argparse
import hashlib
import json
import pathlib
import stat


def safe_path(value):
    if (not isinstance(value, str) or not value or '\\' in value or '\0' in value
            or value.startswith('/') or ':' in value
            or any(p in ('', '.', '..') for p in value.split('/'))):
        raise ValueError('Unsafe bundle path: ' + repr(value))
    return pathlib.PurePosixPath(value)


def regular_file(root, relative):
    parts = safe_path(relative).parts
    current = root
    for i, part in enumerate(parts):
        current = current / part
        mode = current.lstat().st_mode
        if stat.S_ISLNK(mode):
            raise ValueError('Bundle symlink: ' + relative)
        if i < len(parts) - 1 and not stat.S_ISDIR(mode):
            raise ValueError('Bundle parent is not a directory: ' + relative)
    if not stat.S_ISREG(mode):
        raise ValueError('Bundle entry is not a regular file: ' + relative)
    return current


def verify(root, strict=False):
    root = pathlib.Path(root).resolve()
    manifest_path = regular_file(root, 'BUNDLE_MANIFEST.json')
    manifest = json.loads(manifest_path.read_text(encoding='utf-8'))
    if manifest.get('schemaVersion') != 1 or manifest.get('kind') != 'books-animation-agent-bundle':
        raise ValueError('Unsupported bundle manifest')
    entries = manifest['files']
    seen = set()
    total = 0
    for row in entries:
        relative = row['path']
        safe_path(relative)
        if relative in seen or relative == 'BUNDLE_MANIFEST.json':
            raise ValueError('Duplicate/self-hashed manifest entry: ' + relative)
        seen.add(relative)
        data = regular_file(root, relative).read_bytes()
        if len(data) != row['bytes'] or hashlib.sha256(data).hexdigest() != row['sha256']:
            raise ValueError('Changed bundle file: ' + relative)
        total += len(data)
    if not entries or manifest['payloadFiles'] != len(entries) or manifest['payloadBytes'] != total:
        raise ValueError('Manifest totals mismatch')
    if strict:
        actual = set()
        for p in root.rglob('*'):
            if p.is_symlink():
                raise ValueError('Unexpected symlink: ' + str(p.relative_to(root)))
            if not p.is_dir():
                if not p.is_file():
                    raise ValueError('Unexpected non-regular entry')
                actual.add(p.relative_to(root).as_posix())
        if actual != seen | {'BUNDLE_MANIFEST.json'}:
            raise ValueError('Unexpected or missing extracted files')
    return {'passed': True, 'payloadFiles': len(entries), 'payloadBytes': total,
            'sourceCommit': manifest['sourceCommit'], 'strict': strict,
            'limits': 'Integrity against included manifest only, not authenticity, secrets audit, rights, runtime or approval. Extra files are not checked unless --strict is used.'}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=pathlib.Path, default=pathlib.Path(__file__).resolve().parent)
    parser.add_argument('--strict', action='store_true', help='Fresh extraction only: reject all extra files')
    args = parser.parse_args()
    try:
        print(json.dumps(verify(args.root, args.strict), indent=2))
    except (OSError, ValueError, KeyError, TypeError) as error:
        parser.exit(1, 'FAIL: ' + str(error) + '\n')
