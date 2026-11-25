#!/usr/bin/env python3
"""Build a deterministic ZIP from the current committed Books toolkit only.

No working-tree caches/private projects, Git internals, dependencies, providers,
installers or models are read. Run again after committing intentional changes.
"""
import argparse
import hashlib
import json
import pathlib
import subprocess
import zipfile

ROOT = pathlib.Path(__file__).resolve().parents[2]
PREFIX = 'Books-Animation-Agent'
POINTERS = frozenset(('AGENTS.md', 'CLAUDE.md', 'GEMINI.md', '.github/copilot-instructions.md'))
FORBIDDEN = frozenset(('.git', 'node_modules', '.venv', '.cache', '__pycache__',
                       'output', 'review', '.approvals.json', 'run.lock'))
MEDIA = frozenset(('.mp3', '.mp4', '.wav', '.flac', '.ogg', '.webm', '.png', '.jpg',
                   '.jpeg', '.ttf', '.woff', '.woff2', '.onnx', '.zip', '.pt', '.safetensors'))


def selected(name):
    # Published delivery artifacts must never recursively enter their own rebuild.
    return (name.startswith('Animations/') and not name.startswith('Animations/bundles/')) or name in POINTERS


def check_name(name):
    parts = pathlib.PurePosixPath(name).parts
    if (not parts or name.startswith('/') or '\\' in name or '\0' in name
            or ':' in name or any(p in ('', '.', '..') for p in name.split('/'))):
        raise ValueError('Unsafe archive source path: ' + name)
    if any(p in FORBIDDEN or p.startswith('.env') or p.lower().endswith(('.pem', '.key', '.p12', '.pfx')) for p in parts):
        raise ValueError('Private/runtime path cannot be packaged: ' + name)
    if name.startswith('Animations/projects/'):
        raise ValueError('Private project cannot be packaged: ' + name)
    if pathlib.PurePosixPath(name).suffix.lower() in MEDIA and not name.startswith('Animations/assets/fixtures/'):
        raise ValueError('Non-catalog media/model/archive cannot be packaged: ' + name)


def committed_payload(root=ROOT):
    commit = subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=root, text=True).strip()
    raw = subprocess.check_output(['git', 'ls-tree', '-rz', '--full-tree', commit], cwd=root)
    records = []
    for item in raw.split(b'\0'):
        if not item:
            continue
        info, path_bytes = item.split(b'\t', 1)
        mode, kind, oid = info.decode().split()
        name = path_bytes.decode('utf-8')
        if not selected(name):
            continue
        check_name(name)
        if mode not in ('100644', '100755') or kind != 'blob':
            raise ValueError('Bundle refuses symlinks/submodules/non-files: ' + name)
        records.append((name, mode, oid))
    records.sort()
    payload = {}
    # Single bounded-by-the-committed-toolkit batch, never a shell or working-tree read.
    batch = subprocess.run(['git', 'cat-file', '--batch'], cwd=root,
                           input=('\n'.join(r[2] for r in records) + '\n').encode(),
                           stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True).stdout
    cursor = 0
    for name, mode, oid in records:
        end = batch.index(b'\n', cursor)
        actual_oid, kind, length = batch[cursor:end].decode().split()
        if actual_oid != oid or kind != 'blob':
            raise ValueError('Unexpected Git object response')
        size = int(length)
        data = batch[end + 1:end + 1 + size]
        if len(data) != size or batch[end + 1 + size:end + 2 + size] != b'\n':
            raise ValueError('Truncated Git blob response')
        cursor = end + size + 2
        payload[name] = (data, mode, 'git:' + oid)
    if cursor != len(batch):
        raise ValueError('Unexpected trailing Git blob response')
    for required in ['Animations/package-lock.json', 'Animations/agent.json',
                     'Animations/tools/animations.mjs', 'Animations/skills/animation-automation/SKILL.md',
                     'Animations/docs/BUNDLE.md', 'Animations/docs/agent-bundle-starter.txt',
                     'Animations/tools/verify-bundle.py', 'AGENTS.md']:
        if required not in payload:
            raise ValueError('Required bundle source not committed: ' + required)
    # Curated media must match explicit metadata, not simply live under a directory.
    catalog = json.loads(payload['Animations/assets/catalog.json'][0])
    allowed = set()
    for asset in catalog['assets']:
        name = 'Animations/assets/' + asset['path']
        check_name(name)
        data = payload[name][0]
        if (asset['rights']['status'] != 'cleared' or len(data) != asset['bytes']
                or hashlib.sha256(data).hexdigest() != asset['sha256']):
            raise ValueError('Uncleared/changed catalog asset: ' + name)
        allowed.add(name)
    for name in payload:
        if name.startswith('Animations/assets/fixtures/') and name not in allowed:
            raise ValueError('Uncataloged fixture: ' + name)
    return commit, payload


def build(output, root=ROOT):
    commit, payload = committed_payload(root)
    for target, origin in [('START_HERE.md', 'Animations/docs/BUNDLE.md'),
                           ('AGENT_STARTER.txt', 'Animations/docs/agent-bundle-starter.txt'),
                           ('VERIFY_BUNDLE.py', 'Animations/tools/verify-bundle.py')]:
        payload[target] = (*payload[origin][:2], 'copy:' + origin)
    entries = [{'path': name, 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest(),
                'mode': mode, 'origin': origin}
               for name, (data, mode, origin) in sorted(payload.items())]
    manifest = {'schemaVersion': 1, 'kind': 'books-animation-agent-bundle',
                'sourceRepository': 'https://github.com/ShivAyushNITGoa/Books',
                'sourceCommit': commit, 'payloadFiles': len(entries),
                'payloadBytes': sum(r['bytes'] for r in entries),
                'scope': 'Committed Animations toolkit plus root agent pointers; not the entire Books media repository. Includes historical source snapshots and full local research/test metadata for verification, not 50,000 upstream source implementations.',
                'excludes': ['Git history/credentials', 'untracked/working-tree-only files',
                             'private projects/review/approvals/outputs', 'installed dependencies/browser/codecs/venvs',
                             'private/uncleared media and model weights', 'unrelated historical Books projects'],
                'rights': 'Personal/user-authorized use; no new redistribution license. Read Animations/LICENSE_STATUS.md and retain all notices. Required diagnostics are repository-local, not a blanket media grant.',
                'manifestSelfHash': False, 'files': entries}
    payload['BUNDLE_MANIFEST.json'] = ((json.dumps(manifest, indent=2) + '\n').encode(), '100644', 'generated')
    output = pathlib.Path(output)
    output.parent.mkdir(parents=True, exist_ok=True)
    # Exclusive output: the builder never replaces an existing file or follows its symlink.
    with output.open('xb') as stream:
        with zipfile.ZipFile(stream, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
            for name, (data, mode, _) in sorted(payload.items()):
                entry = zipfile.ZipInfo(PREFIX + '/' + name, date_time=(1980, 1, 1, 0, 0, 0))
                entry.create_system = 3
                entry.external_attr = (int(mode, 8) << 16)
                entry.compress_type = zipfile.ZIP_DEFLATED
                archive.writestr(entry, data, compresslevel=9)
    digest = hashlib.sha256(output.read_bytes()).hexdigest()
    return {'passed': True, 'zip': str(output), 'bytes': output.stat().st_size,
            'sha256': digest, 'sourceCommit': commit, 'payloadFiles': len(entries),
            'payloadBytes': manifest['payloadBytes'], 'archiveFiles': len(payload),
            'prefix': PREFIX, 'dependenciesBundled': False, 'credentialsBundledByDesign': False,
            'limits': 'Committed-path and catalog checks, not a comprehensive content secrets audit, license grant, provider integration test or runtime approval.'}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=pathlib.Path, required=True)
    args = parser.parse_args()
    try:
        print(json.dumps(build(args.output), indent=2))
    except (OSError, ValueError, KeyError, TypeError, subprocess.CalledProcessError) as error:
        parser.exit(1, 'FAIL: ' + str(error) + '\n')
