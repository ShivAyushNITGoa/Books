#!/usr/bin/env python3
"""Repo-specific, offline inventory triage. Candidate relevance is NOT review credit."""
import argparse
import collections
import hashlib
import importlib.util
import json
import pathlib
import re

HERE = pathlib.Path(__file__).resolve().parent
SPEC = importlib.util.spec_from_file_location('bundle_findings', HERE / 'findings.py')
F = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(F)
TIERS = ('inspect-first', 'support', 'defer', 'hold')


def policy(base=HERE):
    result = F.load(pathlib.Path(base) / 'bundle/policy.json')
    if result.get('schemaVersion') != 1 or set(result['tiers']) != set(TIERS):
        raise ValueError('Invalid bundle policy')
    for route in result['routes']:
        if route['tier'] not in TIERS or not route['reason'] or not route['prefixes']:
            raise ValueError('Invalid relevance route')
        for prefix in route['prefixes']:
            if prefix.startswith('/') or '..' in pathlib.PurePosixPath(prefix).parts:
                raise ValueError('Route must be a contained inventory prefix')
    return result


def classify(key, row, extensions, rules):
    """Rules are scope decisions, never a content-derived usefulness verdict."""
    repo, path = key
    parts = pathlib.PurePosixPath(path).parts
    lower = tuple(p.lower() for p in parts)
    category = F.candidate_category(row, extensions)
    def result(tier, lane, reason):
        return {'tier': tier, 'lane': lane, 'triageReason': reason}
    if category == 'symlink-target':
        return result('hold', 'format-safety', 'Symlink target is not source content; do not follow automatically.')
    name = lower[-1]
    if re.match(r'^(licen[cs]e|copying|notice|authors)([.\-_]|$)', name):
        return result('support', 'rights-provenance', 'Retain legal/provenance evidence before any reuse; a notice path does not establish asset/model rights.')
    if category in ('empty-or-unknown-size', 'other-or-ambiguous-format', 'other-entry'):
        return result('hold', 'format-safety', 'Empty, unknown or ambiguous format; no source/asset assumption from this inventory entry.')
    if (any(p in ('node_modules', 'vendor', 'third_party', 'third-party', '3rd', '3rdparty', 'extern') for p in lower)
            or (repo == 'DanielSWolf/rhubarb-lip-sync' and path.startswith('rhubarb/lib/'))):
        return result('defer', 'vendored-dependencies', 'Third-party/dependency subtree by path; inspect only when a selected adapter actually requires it, preserving its own notices.')
    if any(p in ('.github', '.agents', '.claude', '.claude-plugin', 'releases', 'aws-lambda', 'cloudrun', 'lambda', 'terraform', 'kubernetes') for p in lower):
        return result('defer', 'infrastructure-agent-surfaces', 'Hosted deployment, release or assistant-specific surface is not the provider-neutral local execution core; path-based scope decision only.')
    route = next((r for r in rules['routes'] if r['repository'] == repo and any(path.startswith(p) for p in r['prefixes'])), None)
    if route:
        tier = route['tier']
        reason = route['reason']
        if any(p in ('test', 'tests', '__tests__', '__snapshots__', 'fixtures', 'examples') for p in lower) or re.search(r'\.(test|spec)\.', name) or name.endswith('.d.ts') or category != 'code-extension-candidate':
            tier = 'support'
            reason = 'Supporting test/type/example/document/manifest within a selected family; not an independent production implementation. ' + reason
        return result(tier, route['lane'], reason)
    return result(rules['defaultTier'], 'outside-current-focus', rules['defaultReason'])


def records(base=HERE):
    _, _, _, notes, index, extensions = F.state(base)
    rules = policy(base)
    groups = collections.defaultdict(list)
    for key, (_, row) in sorted(index.items()):
        groups[row['gitObject']].append(key)
    for key, (meta, row) in sorted(index.items()):
        record = F.project(key, notes.get(key), row, extensions)
        record.update(classify(key, row, extensions, rules))
        source_class = notes[key][1].get('sourceClass') if key in notes else None
        record['reviewedSourceClass'] = source_class
        if record['tier'] == 'inspect-first' and source_class in (
                'test-source', 'test-support', 'type-declaration-source',
                're-export-source', 'fixture-source', 'constant-source'):
            record['tier'] = 'support'
            record['triageReason'] = 'Existing authored source class is supporting material, not an independent implementation. ' + record['triageReason']
        record['pinnedCommit'] = meta['commit']
        peers = groups[row['gitObject']]
        record['identicalBlobPaths'] = len(peers)
        record['blobRepresentative'] = {'repository': peers[0][0], 'path': peers[0][1]}
        record['scopeOnlyNotUsefulness'] = True
        yield record


def shortlist(base=HERE):
    data = F.load(pathlib.Path(base) / 'bundle/shortlist.json')
    _, _, _, notes, index, _ = F.state(base)
    ids = set()
    for item in data['selections']:
        if item['id'] in ids:
            raise ValueError('Duplicate shortlist id')
        ids.add(item['id'])
        if not item['sources'] or not item['targets']:
            raise ValueError('Selection missing source or destination')
        for source in item['sources']:
            key = (source['repository'], source['path'])
            if key not in notes or key not in index:
                raise ValueError('Shortlist source must have an actual semantic review: ' + repr(key))
        for target in item['targets']:
            if not F.contained(HERE.parents[1], target).exists():
                raise ValueError('Shortlist destination missing: ' + target)
    return data


def summary(base=HERE):
    rows = list(records(base))
    selection = shortlist(base)
    tiers = collections.Counter(r['tier'] for r in rows)
    digest = hashlib.sha256()
    repositories = {}
    for r in rows:
        digest.update((json.dumps(r, sort_keys=True, ensure_ascii=False, separators=(',', ':')) + '\n').encode())
        counts = repositories.setdefault(r['repository'], {t: 0 for t in TIERS})
        counts[r['tier']] += 1
    return {'schemaVersion': 1, 'passed': True, 'policy': 'bundle/policy.json',
            'requiredSourceTextEntries': len(rows), 'semanticReviewed': sum(r['status'] == 'semantic-reviewed' for r in rows),
            'pendingNoUtilityJudgement': sum(r['status'] == 'pending' for r in rows),
            'tiers': {t: tiers[t] for t in TIERS},
            'inspectFirstReviewed': sum(r['tier'] == 'inspect-first' and r['status'] == 'semantic-reviewed' for r in rows),
            'inspectFirstPending': sum(r['tier'] == 'inspect-first' and r['status'] == 'pending' for r in rows),
            'lanes': dict(sorted(collections.Counter(r['lane'] for r in rows).items())),
            'uniqueBlobObjects': len({r['gitObject'] for r in rows}),
            'identicalBlobPathsBeyondFirst': sum(r['blobRepresentative'] != {'repository': r['repository'], 'path': r['path']} for r in rows),
            'repositories': dict(sorted(repositories.items())), 'shortlistSelections': len(selection['selections']),
            'projectionSHA256': digest.hexdigest(),
            'limits': 'Every inventory identity is routed, not read. Duplicate blob identity is not proof of interchangeable licenses/context. Inspect-first means relevance candidate, not safe/useful/ready. Existing authored utility stays intact and unread utility remains null. No new source reviews, source imports, execution, rights approvals or deletion.'}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command', choices=('summary', 'records', 'shortlist', 'verify'), nargs='?', default='summary')
    parser.add_argument('--tier', choices=TIERS)
    parser.add_argument('--lane')
    parser.add_argument('--repository')
    args = parser.parse_args()
    try:
        if args.command == 'records':
            for row in records():
                if ((args.tier is None or args.tier == row['tier']) and
                        (args.lane is None or args.lane == row['lane']) and
                        (args.repository is None or args.repository == row['repository'])):
                    print(json.dumps(row, ensure_ascii=False))
        else:
            if args.tier or args.lane or args.repository:
                parser.error('Filters require records command')
            result = shortlist() if args.command == 'shortlist' else summary()
            if args.command == 'verify' and result != F.load(HERE / 'bundle/summary.json'):
                raise ValueError('Saved bundle summary stale; regenerate after intentional policy/review changes')
            print(json.dumps(result, indent=2, ensure_ascii=False))
    except (ValueError, KeyError, TypeError, OSError) as error:
        parser.exit(1, 'FAIL: ' + str(error) + '\n')
