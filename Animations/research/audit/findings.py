#!/usr/bin/env python3
"""Read-only per-file usefulness projection and honest 50,000-file request status.

Path categories are heuristics, never semantic usefulness judgements. Review prose
is reproduced from authored notes without automatic good/bad classification.
No networking, source imports, upstream tests, downloads or approvals occur.
"""
import argparse
import collections
import hashlib
import importlib.util
import json
import pathlib
import re

HERE = pathlib.Path(__file__).resolve().parent
SPEC = importlib.util.spec_from_file_location('review_campaign', HERE / 'review_campaign.py')
CAMPAIGN = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(CAMPAIGN)
AUDIT = CAMPAIGN.AUDIT
load = CAMPAIGN.load
contained = CAMPAIGN.contained
DECISIONS = frozenset(('adapt', 'avoid-direct-reuse', 'reference-only', 'test-idea-only'))
UTILITY_FIELDS = ('useful', 'notUsefulAs', 'requiredChanges')
DOC_EXTENSIONS = frozenset(('.md', '.mdx', '.rst', '.adoc', '.texi'))
DATA_EXTENSIONS = frozenset(('.json', '.jsonl', '.jsonc', '.yaml', '.yml', '.toml', '.xml', '.ini', '.lock', '.csv'))


def text(value, label):
    if (not isinstance(value, str) or len(value.strip()) < 20 or
            value.strip().lower().startswith(('todo', 'pending', 'not reviewed'))):
        raise ValueError('Missing substantive ' + label)


def validate_utility(note):
    utility = note.get('utility')
    if utility is None:
        return
    if not isinstance(utility, dict) or utility.get('decision') not in DECISIONS:
        raise ValueError('Invalid authored utility decision')
    for field in UTILITY_FIELDS:
        text(utility.get(field), 'utility.' + field)


def candidate_category(row, extensions):
    if row['scope'] == 'symlink-target-review-required':
        return 'symlink-target'
    if row['mode'] not in ('100644', '100755') or row['type'] != 'blob':
        return 'other-entry'
    if type(row['bytes']) is not int or row['bytes'] <= 0:
        return 'empty-or-unknown-size'
    suffix = pathlib.PurePosixPath(row['path']).suffix
    if suffix in extensions:
        return 'code-extension-candidate'
    if suffix in DOC_EXTENSIONS:
        return 'documentation-extension-candidate'
    if suffix in DATA_EXTENSIONS:
        return 'manifest-or-data-extension-candidate'
    return 'other-or-ambiguous-format'


def state(base=HERE, request='requests/additional-50000.json'):
    base = pathlib.Path(base)
    ledger = AUDIT.verify(base)
    spec = load(contained(base, request))
    if type(spec.get('schemaVersion')) is not int or spec['schemaVersion'] != 1:
        raise ValueError('Invalid request schema')
    if not isinstance(spec.get('id'), str) or not re.fullmatch('[a-z0-9]+(?:-[a-z0-9]+)*', spec['id']):
        raise ValueError('Invalid request id')
    target = spec['requestedAdditionalSourceFiles']
    if type(target) is not int or target <= 0:
        raise ValueError('Invalid requested source count')
    if not isinstance(spec.get('baselineCommit'), str) or not re.fullmatch('[0-9a-f]{40}', spec['baselineCommit']):
        raise ValueError('Invalid request baseline commit')
    prior = CAMPAIGN.json_lines(CAMPAIGN.read_hashed(base, spec['baselineIdentities'],
                                                   spec['baselineIdentitiesSHA256']))
    if (any(not isinstance(r, list) or len(r) != 2 or any(not isinstance(v, str) for v in r) for r in prior)
            or prior != sorted(prior)):
        raise ValueError('Invalid baseline identities')
    baseline = {tuple(r) for r in prior}
    if (type(spec['baselineReviewed']) is not int or len(baseline) != spec['baselineReviewed']
            or len(baseline) != len(prior)):
        raise ValueError('Duplicate or changed request baseline')
    extensions = spec.get('codeCandidateExtensions')
    if (not isinstance(extensions, list) or not extensions or len(set(extensions)) != len(extensions)
            or any(not isinstance(e, str) or not re.fullmatch(r'\.[A-Za-z][A-Za-z0-9]*', e) for e in extensions)):
        raise ValueError('Invalid code-candidate extensions')
    notes = {}
    for file in sorted((base / 'reviews').glob('*.json')):
        for note in load(file)['files']:
            validate_utility(note)
            notes[(note['repository'], note['path'])] = (file.relative_to(base).as_posix(), note)
    if not baseline <= notes.keys():
        raise ValueError('Baseline reviews missing')
    index = {}
    metas = load(contained(base, 'repositories.json'))['repositories']
    metas += load(contained(base, 'submodules.json'))['expansions']
    for meta in metas:
        rows = CAMPAIGN.json_lines(CAMPAIGN.read_hashed(base, meta['inventory'], meta['inventorySHA256']))
        for row in rows:
            if row['scope'] in ('content-review-required', 'symlink-target-review-required'):
                index[(meta['repository'], row['path'])] = (meta, row)
    for key, (_, note) in notes.items():
        if key not in baseline:
            if note.get('requestId') != spec['id']:
                raise ValueError('New semantic review lacks request membership')
            if note.get('utility') is None:
                raise ValueError('New semantic review lacks authored utility')
            if note.get('sourceClass') not in CAMPAIGN.BATCH.CLASSES:
                raise ValueError('New semantic review lacks source classification')
            if not isinstance(note.get('sha256'), str) or not re.fullmatch('[0-9a-f]{64}', note['sha256']):
                raise ValueError('New semantic review lacks byte evidence')
            row = index[key][1]
            if note.get('bytes') != row['bytes']:
                raise ValueError('New semantic review byte length mismatch')
            # The present request's count is source-only under the explicit
            # conservative heuristic. Non-code reviews still remain in ledger.
        elif note.get('requestId') == spec['id']:
            raise ValueError('Baseline review cannot claim new-request credit')
    return spec, ledger, baseline, notes, index, set(extensions)


def project(key, note_record, row, extensions):
    category = candidate_category(row, extensions)
    result = {'repository': key[0], 'path': key[1], 'gitObject': row['gitObject'],
              'pathCategory': category,
              'status': 'semantic-reviewed' if note_record else 'pending',
              'utilityStatus': 'no-judgement-unread', 'utility': None}
    if note_record:
        file, note = note_record
        result.update(noteFile=file, commit=note['commit'], evidenceURL=note['evidenceURL'],
                      reuse=note['reuse'], risks=note['risks'], verification=note['verification'],
                      utility=note.get('utility'),
                      utilityStatus='authored-structured' if note.get('utility') else 'authored-prose-only')
    return result


def records(*, base=HERE, repository=None, path=None, include_pending=False):
    _, _, _, notes, index, extensions = state(base)
    for key in sorted(index):
        if repository is not None and key[0] != repository:
            continue
        if path is not None and key[1] != path:
            continue
        note = notes.get(key)
        if not include_pending and note is None:
            continue
        yield project(key, note, index[key][1], extensions)


def summary(base=HERE):
    spec, ledger, baseline, notes, index, extensions = state(base)
    pending_categories = collections.Counter()
    total_categories = collections.Counter()
    decisions = collections.Counter()
    structured = 0
    new_code = 0
    new_other = 0
    pending_code = 0
    review_hash = hashlib.sha256()
    for key in sorted(index):
        row = index[key][1]
        category = candidate_category(row, extensions)
        total_categories[category] += 1
        record = notes.get(key)
        if record is None:
            pending_categories[category] += 1
            pending_code += category == 'code-extension-candidate'
            continue
        note = record[1]
        review_hash.update((json.dumps(project(key, record, row, extensions), sort_keys=True, ensure_ascii=False,
                                       separators=(',', ':')) + '\n').encode())
        if note.get('utility'):
            structured += 1
            decisions[note['utility']['decision']] += 1
        if key not in baseline:
            if category == 'code-extension-candidate':
                new_code += 1
            else:
                new_other += 1
    available = new_code + pending_code
    target = spec['requestedAdditionalSourceFiles']
    return {'passed': True, 'requestId': spec['id'], 'requestedAdditionalSourceFiles': target,
            'baselineReviewed': len(baseline), 'newCodeCandidateSourceReviews': new_code,
            'newOtherTextReviewsNotCreditedAsSource': new_other,
            'requestedSourceReviewsRemaining': max(0, target - new_code),
            'requestSourceCountComplete': new_code >= target,
            'knownNewCodeCandidatesAtRequestBaseline': available,
            'extraCandidatesNeededToReachTargetUnderHeuristic': max(0, target - available),
            'codeCandidateHeuristic': 'Explicit nonempty regular code-extension blobs, including tests/types/generated/vendor paths. This is inventory triage, not content proof or complete language detection. Unknown formats may contain more code. No automatic usefulness judgement.',
            'overallReviewedSourceTextEntries': len(notes), 'overallPendingSourceTextEntries': ledger['sourceEntriesPending'],
            'requiredSourceTextEntries': len(index), 'totalPathCategories': dict(total_categories),
            'pendingPathCategories': dict(pending_categories), 'reviewedWithAuthoredStructuredUtility': structured,
            'reviewedWithExistingReuseRiskProseOnly': len(notes) - structured,
            'unreadWithNoUtilityJudgement': ledger['sourceEntriesPending'],
            'authoredUtilityDecisions': dict(decisions), 'reviewedUtilityProjectionSHA256': review_hash.hexdigest(),
            'expandedSubmodules': ledger['expandedSubmodules'], 'unexpandedSubmodules': ledger['unexpandedSubmodules'],
            'allSourceReviewed': ledger['allSourceReviewed'],
            'limits': 'No50,000-file review claimed. Reproduces existing authored reuse/risk/verification prose and new explicit utility decisions, not a fresh reread of prior sources. Unknown/unread entries have null utility, not useful/useless labels. Source-candidate counts are extension heuristics, not semantic review or corpus completeness. Hash/structure cannot prove prose/classification truth, rights, runtime or human acceptance; no upstream execution.'}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command', choices=('summary', 'records'), nargs='?', default='summary')
    parser.add_argument('--repository')
    parser.add_argument('--path')
    parser.add_argument('--include-pending', action='store_true')
    args = parser.parse_args()
    try:
        if args.command == 'summary':
            if args.repository or args.path or args.include_pending:
                parser.error('record filters require the records command')
            print(json.dumps(summary(), indent=2))
        else:
            for item in records(repository=args.repository, path=args.path, include_pending=args.include_pending):
                print(json.dumps(item, ensure_ascii=False))
    except (ValueError, KeyError, TypeError, OSError) as error:
        parser.exit(1, 'FAIL: ' + str(error) + '\n')
