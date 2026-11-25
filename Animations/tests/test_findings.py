"""Usefulness projection/accounting only: never upstream code execution."""
import copy
import hashlib
import importlib.util
import json
import pathlib
import unittest
from unittest.mock import patch

ROOT = pathlib.Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location('findings', ROOT / 'research/audit/findings.py')
F = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(F)


class FindingsTests(unittest.TestCase):
    def test_50000_target_is_incomplete_and_code_candidates_not_reviews(self):
        result = F.summary()
        self.assertEqual(result['requestedAdditionalSourceFiles'], 50000)
        self.assertEqual(result['newCodeCandidateSourceReviews'], 26)
        self.assertEqual(result['requestedSourceReviewsRemaining'], 49974)
        self.assertFalse(result['requestSourceCountComplete'])
        self.assertEqual(result['baselineReviewed'], 826)
        self.assertEqual(result['overallReviewedSourceTextEntries'], 852)
        self.assertEqual(result['overallPendingSourceTextEntries'], 53380)
        self.assertEqual(result['knownNewCodeCandidatesAtRequestBaseline'], 39592)
        self.assertEqual(result['extraCandidatesNeededToReachTargetUnderHeuristic'], 10408)
        self.assertEqual(sum(result['totalPathCategories'].values()), 54232)
        self.assertEqual(sum(result['pendingPathCategories'].values()), 53380)
        self.assertEqual(result['reviewedWithAuthoredStructuredUtility'], 26)
        self.assertEqual(result['reviewedWithExistingReuseRiskProseOnly'], 826)
        self.assertEqual(result['authoredUtilityDecisions'], {'test-idea-only': 14,
                         'avoid-direct-reuse': 3, 'adapt': 5, 'reference-only': 4})
        self.assertFalse(result['allSourceReviewed'])
        self.assertEqual(result, F.load(F.HERE / 'requests/additional-50000-progress.json'))

    def test_record_projection_reproduces_prose_not_inferred_binary_verdict(self):
        records = list(F.records())
        self.assertEqual(len(records), 852)
        index = {(r['repository'], r['path']): r for r in records}
        digest = hashlib.sha256()
        note_cache = {}
        for r in records:
            self.assertEqual(r['status'], 'semantic-reviewed')
            if r['noteFile'] not in note_cache:
                note_cache[r['noteFile']] = {(n['repository'], n['path']): n
                                             for n in F.load(F.HERE / r['noteFile'])['files']}
            note = note_cache[r['noteFile']][(r['repository'], r['path'])]
            self.assertEqual(r['reuse'], note['reuse'])
            self.assertEqual(r['risks'], note['risks'])
            self.assertEqual(r['verification'], note['verification'])
            self.assertEqual(r['utility'], note.get('utility'))
            self.assertNotIn('usefulAutomatically', r)
            digest.update((json.dumps(r, sort_keys=True, ensure_ascii=False, separators=(',', ':')) + '\n').encode())
        self.assertEqual(digest.hexdigest(), F.summary()['reviewedUtilityProjectionSHA256'])
        new = index[('remotion-dev/remotion', 'packages/fonts/src/load-font.ts')]
        self.assertEqual(new['utilityStatus'], 'authored-structured')
        self.assertEqual(new['utility']['decision'], 'adapt')
        legacy = index[('remotion-dev/remotion', 'packages/whisper-web/src/transcribe.ts')]
        self.assertEqual(legacy['utilityStatus'], 'authored-prose-only')
        self.assertIsNone(legacy['utility'])

    def test_unread_is_unknown_not_useless_or_implicitly_reviewed(self):
        rows = list(F.records(repository='remotion-dev/remotion',
                              path='packages/openai-whisper/src/test/output.ts', include_pending=True))
        self.assertEqual(len(rows), 1)
        self.assertEqual(rows[0]['status'], 'pending')
        self.assertEqual(rows[0]['utilityStatus'], 'no-judgement-unread')
        self.assertIsNone(rows[0]['utility'])
        self.assertNotIn('reuse', rows[0])
        self.assertEqual(list(F.records(repository='remotion-dev/remotion',
                                       path='packages/openai-whisper/src/test/output.ts')), [])
        self.assertEqual(list(F.records(repository='missing/repo', include_pending=True)), [])

    def test_all_required_paths_are_queryable_without_duplicate_reviews_or_asset_judgement(self):
        seen = set()
        counts = {'pending': 0, 'semantic-reviewed': 0}
        for record in F.records(include_pending=True):
            key = (record['repository'], record['path'])
            self.assertNotIn(key, seen)
            seen.add(key)
            counts[record['status']] += 1
            if record['status'] == 'pending':
                self.assertIsNone(record['utility'])
                self.assertNotIn('risks', record)
        self.assertEqual(len(seen), 54232)
        self.assertEqual(counts, {'pending': 53380, 'semantic-reviewed': 852})

    def test_category_is_explicit_heuristic_not_semantic_promotion(self):
        row = {'path': 'source.ts', 'mode': '100644', 'bytes': 10, 'type': 'blob',
               'scope': 'content-review-required'}
        for path, wanted in (('source.ts', 'code-extension-candidate'),
                             ('README.md', 'documentation-extension-candidate'),
                             ('package.json', 'manifest-or-data-extension-candidate'),
                             ('unknown.exr', 'other-or-ambiguous-format')):
            self.assertEqual(F.candidate_category({**row, 'path': path}, {'.ts'}), wanted)
        self.assertEqual(F.candidate_category({**row, 'mode': '100755'}, {'.ts'}), 'code-extension-candidate')
        self.assertEqual(F.candidate_category({**row, 'bytes': 0}, {'.ts'}), 'empty-or-unknown-size')
        self.assertEqual(F.candidate_category({**row, 'bytes': True}, {'.ts'}), 'empty-or-unknown-size')
        self.assertEqual(F.candidate_category({**row, 'scope': 'symlink-target-review-required'}, {'.ts'}),
                         'symlink-target')

    def test_missing_placeholder_or_automatic_usefulness_fails(self):
        note = F.load(F.HERE / 'reviews/remotion-utility-tranche-26.json')['files'][0]
        for field, value in (('decision', 'automatically-useful'), ('useful', 'TODO fill this out later please'),
                             ('notUsefulAs', ''), ('requiredChanges', None)):
            changed = copy.deepcopy(note)
            changed['utility'][field] = value
            with self.subTest(field=field), self.assertRaises(ValueError):
                F.validate_utility(changed)
        # Historical records retain their full reuse/risk prose without retroactive labels.
        F.validate_utility({'reuse': 'Legacy authored prose is projected exactly as recorded.'})

    def test_baseline_or_request_membership_cannot_be_inflated(self):
        original_load = F.load
        manifest = F.load(F.HERE / 'requests/additional-50000.json')
        for field, value in (('requestedAdditionalSourceFiles', True), ('baselineReviewed', 852),
                             ('baselineIdentitiesSHA256', '0' * 64), ('baselineCommit', 'main')):
            changed = copy.deepcopy(manifest)
            changed[field] = value

            def loader(path):
                return changed if path.name == 'additional-50000.json' else original_load(path)

            with self.subTest(field=field), patch.object(F, 'load', side_effect=loader), self.assertRaises(ValueError):
                F.summary()
        for field, value in (('requestId', 'another-request'), ('utility', None), ('sha256', 'bad'), ('bytes', 0)):
            changed = F.load(F.HERE / 'reviews/remotion-utility-tranche-26.json')
            changed['files'][0][field] = value

            def loader(path):
                return changed if path.name == 'remotion-utility-tranche-26.json' else original_load(path)

            with self.subTest(field=field), patch.object(F, 'load', side_effect=loader), self.assertRaises(ValueError):
                F.summary()

    def test_tranche_hashes_and_no_sensitive_source_copy(self):
        result = F.CAMPAIGN.BATCH.verify_batch('evidence/utility-tranche-26.json')
        self.assertEqual(result['files'], 26)
        self.assertEqual(result['distinctBlobs'], 26)
        self.assertEqual(result['sourceBytes'], 66563)
        self.assertEqual(result['sourceClasses'], {'test-source': 16,
                         'implementation-source': 8, 're-export-source': 2})
        note_data = (F.HERE / 'reviews/remotion-utility-tranche-26.json').read_text()
        # Upstream test credentials are not imported as code or reproduced as note values.
        self.assertNotIn('rm_sec_', note_data)
        self.assertNotIn('rm_pub_', note_data)
        evidence = F.load(F.HERE / 'evidence/utility-tranche-26.json')
        self.assertIs(evidence['upstreamExecuted'], False)
        self.assertEqual(evidence['additionalSubmodulesCompleted'], 0)


if __name__ == '__main__':
    unittest.main()
