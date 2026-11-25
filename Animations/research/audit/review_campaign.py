#!/usr/bin/env python3
"""Offline resumable review queue: selection/download is never semantic completion.

No networking, upstream execution, note generation or automatic approval occurs.
A valid ledger proves accounting consistency, not correctness of review prose.
"""
import argparse
import collections
import hashlib
import importlib.util
import json
import pathlib
import re

HERE = pathlib.Path(__file__).resolve().parent


def local_module(name):
    spec = importlib.util.spec_from_file_location(name, HERE / (name + '.py'))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


AUDIT = local_module('audit')
BATCH = local_module('review_batch')
load = BATCH.load
contained = BATCH.contained
positive_int = BATCH.positive_int


def read_hashed(base, name, sha256):
    data = contained(base, name).read_bytes()
    if not isinstance(sha256, str) or not re.fullmatch('[0-9a-f]{64}', sha256):
        raise ValueError('Invalid campaign digest')
    if hashlib.sha256(data).hexdigest() != sha256:
        raise ValueError('Changed campaign input: ' + name)
    return data


def json_lines(data):
    return [json.loads(line) for line in data.decode('utf8').splitlines()]


def eligible(row, packages, baseline, repo):
    path = row['path']
    parts = path.split('/')
    return (len(parts) >= 4 and parts[0] == 'packages' and parts[1] in packages
            and parts[2] == 'src' and path.endswith(('.ts', '.tsx'))
            and row['type'] == 'blob' and row['mode'] == '100644'
            and row['scope'] == 'content-review-required'
            and type(row['bytes']) is int and row['bytes'] > 0
            and (repo, path) not in baseline)


def verify_campaign(manifest='campaigns/additional-5000.json', *, base=HERE,
                    source_root=None, next_limit=10):
    base = pathlib.Path(base)
    if type(next_limit) is not int or not 0 <= next_limit <= 100:
        raise ValueError('next_limit must be an integer between 0 and 100')
    campaign = load(contained(base, manifest))
    if type(campaign.get('schemaVersion')) is not int or campaign['schemaVersion'] != 1:
        raise ValueError('Unsupported campaign schema')
    if not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*', campaign.get('id', '')):
        raise ValueError('Invalid campaign ID')
    requested = positive_int(campaign['requestedSourceFiles'], 'source target')
    requested_children = positive_int(campaign['requestedAdditionalSubmodules'], 'child target')
    if requested > 100000:
        raise ValueError('Campaign too large')
    pin = campaign.get('commit')
    baseline_commit = campaign.get('baselineCommit')
    if any(not isinstance(p, str) or not re.fullmatch('[0-9a-f]{40}', p)
           for p in (pin, baseline_commit)):
        raise ValueError('Invalid campaign commit')
    # Validate all baseline inventories, semantic identities and child evidence first.
    ledger = AUDIT.verify(base)
    matches = [r for r in load(contained(base, 'repositories.json'))['repositories']
               if r['repository'] == campaign['repository']]
    if len(matches) != 1 or matches[0]['commit'] != pin:
        raise ValueError('Unknown or stale campaign repository')
    meta = matches[0]
    inventory = json_lines(read_hashed(base, meta['inventory'], meta['inventorySHA256']))
    baseline_rows = json_lines(read_hashed(base, campaign['baselineIdentities'],
                                         campaign['baselineIdentitiesSHA256']))
    if any(not isinstance(r, list) or len(r) != 2 or
           any(not isinstance(v, str) for v in r) for r in baseline_rows):
        raise ValueError('Invalid campaign baseline identities')
    baseline = {tuple(r) for r in baseline_rows}
    if len(baseline) != len(baseline_rows) or len(baseline) != campaign['baselineReviewed']:
        raise ValueError('Duplicate or drifted baseline')
    if baseline_rows != sorted(baseline_rows):
        raise ValueError('Unsorted campaign baseline')
    if hashlib.sha256(json.dumps(baseline_rows, separators=(',', ':')).encode()).hexdigest() != campaign['priorIdentitiesSHA256']:
        raise ValueError('Baseline identity digest drift')
    notes = {}
    for file in sorted((base / 'reviews').glob('*.json')):
        for note in load(file)['files']:
            notes[(note['repository'], note['path'])] = note
    if not baseline <= notes.keys():
        raise ValueError('Baseline review removed')
    packages = campaign['selection']['packagesInPriorityOrder']
    if (not isinstance(packages, list) or not packages or
            any(not isinstance(p, str) or not re.fullmatch('[a-z0-9-]+', p) for p in packages) or
            len(packages) != len(set(packages))):
        raise ValueError('Duplicate or invalid campaign package priority')
    if campaign['selection'].get('extensions') != ['.ts', '.tsx']:
        raise ValueError('Unexpected campaign extensions')
    priority = {name: i for i, name in enumerate(packages)}
    expected = sorted((r for r in inventory if eligible(r, packages, baseline, meta['repository'])),
                      key=lambda r: (priority[r['path'].split('/')[1]], r['path']))[:requested]
    entries = json_lines(read_hashed(base, campaign['entries'], campaign['entriesSHA256']))
    if len(entries) != requested or len(expected) != requested:
        raise ValueError('Campaign target/selection count drift')
    done = []
    pending = []
    classes = collections.Counter()
    total_bytes = 0
    reviewed_bytes = 0
    objects = set()
    for ordinal, (entry, source) in enumerate(zip(entries, expected), 1):
        wanted = {'ordinal': ordinal, **{k: source[k] for k in ('path', 'gitObject', 'bytes')}}
        if entry != wanted or type(entry['ordinal']) is not int or type(entry['bytes']) is not int:
            raise ValueError('Stale, duplicate, unsafe or reordered campaign entry')
        contained(base, entry['path'])
        total_bytes += entry['bytes']
        key = (meta['repository'], entry['path'])
        note = notes.get(key)
        if note is None:
            pending.append(entry)
            continue
        if (note.get('campaignId') != campaign['id'] or note.get('campaignOrdinal') != ordinal
                or type(note['campaignOrdinal']) is not int):
            raise ValueError('Review lacks correct campaign membership')
        for field in ('bytes', 'gitObject'):
            if note.get(field) != entry[field]:
                raise ValueError('Campaign review identity mismatch')
        category = note.get('sourceClass')
        sha256 = note.get('sha256')
        if category not in BATCH.CLASSES or not isinstance(sha256, str) or not re.fullmatch('[0-9a-f]{64}', sha256):
            raise ValueError('Missing reviewed source class/hash')
        if source_root is not None:
            data = contained(pathlib.Path(source_root), entry['path']).read_bytes()
            oid = hashlib.sha1(b'blob ' + str(len(data)).encode() + b'\0' + data).hexdigest()
            if len(data) != entry['bytes'] or oid != entry['gitObject'] or hashlib.sha256(data).hexdigest() != sha256:
                raise ValueError('Campaign cache byte mismatch: ' + entry['path'])
            data.decode('utf8')
        classes[category] += 1
        reviewed_bytes += entry['bytes']
        objects.add(entry['gitObject'])
        done.append(entry)
    queued_keys = {(meta['repository'], e['path']) for e in entries}
    if any(n.get('campaignId') == campaign['id'] and key not in queued_keys for key, n in notes.items()):
        raise ValueError('Review claims campaign membership outside queue')
    baseline_children = campaign['baselineExpandedChildren']
    if (not isinstance(baseline_children, list) or
            any(not isinstance(c, list) or len(c) != 3 or any(not isinstance(v, str) for v in c)
                for c in baseline_children) or len({tuple(c) for c in baseline_children}) != len(baseline_children)):
        raise ValueError('Invalid baseline child identities')
    child_keys = {(c['parentRepository'], c['parentPath'], c['commit']) for c in ledger['submoduleProgress']}
    if not {tuple(c) for c in baseline_children} <= child_keys:
        raise ValueError('Baseline expanded child removed')
    completed_children = sum(
        [c['parentRepository'], c['parentPath'], c['commit']] not in baseline_children and c['textScopeComplete']
        for c in ledger['submoduleProgress'])
    return {'passed': True, 'campaignId': campaign['id'], 'requestedSourceFiles': requested,
            'reviewedSourceFiles': len(done), 'sourceFilesRemaining': len(pending),
            'sourceClasses': dict(classes), 'reviewedDistinctBlobs': len(objects),
            'reviewedSourceBytes': reviewed_bytes, 'selectedSourceBytes': total_bytes,
            'cachedReviewedBytesVerified': source_root is not None,
            'requestedAdditionalSubmodules': requested_children,
            'additionalTextCompleteSubmodules': completed_children,
            'additionalSubmodulesRemaining': max(0, requested_children - completed_children),
            'requestComplete': not pending and completed_children >= requested_children,
            'nextPending': pending[:next_limit],
            'limits': 'Queue selection, fetched bytes and metadata verification are not semantic review. Prose/classification truth, rights, runtime, generated dependencies/models and human acceptance remain separate. New child counts require pinned expanded and text-complete child evidence, not parent references. No automatic downloads/execution or reviews.'}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--manifest', default='campaigns/additional-5000.json')
    parser.add_argument('--source-root', type=pathlib.Path)
    parser.add_argument('--next', type=int, default=10, dest='next_limit')
    args = parser.parse_args()
    try:
        print(json.dumps(verify_campaign(args.manifest, source_root=args.source_root,
                                         next_limit=args.next_limit), indent=2))
    except (ValueError, KeyError, TypeError, OSError) as error:
        parser.exit(1, 'FAIL: ' + str(error) + '\n')
