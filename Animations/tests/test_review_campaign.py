"""Resumable research accounting, not upstream behavior or review-prose proof."""
import copy
import hashlib
import importlib.util
import json
import pathlib
import tempfile
import unittest
from unittest.mock import patch

ROOT = pathlib.Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location('review_campaign', ROOT / 'research/audit/review_campaign.py')
CAMPAIGN = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(CAMPAIGN)


class ReviewCampaignTests(unittest.TestCase):
    def setUp(self):
        self.manifest = CAMPAIGN.load(CAMPAIGN.HERE / 'campaigns/additional-5000.json')
        self.real_load = CAMPAIGN.load
        self.real_hashed = CAMPAIGN.read_hashed
        self.real_ledger = CAMPAIGN.AUDIT.verify(CAMPAIGN.HERE)
        self.entries = CAMPAIGN.json_lines(self.real_hashed(
            CAMPAIGN.HERE, self.manifest['entries'], self.manifest['entriesSHA256']))
        self.reviews = CAMPAIGN.load(CAMPAIGN.HERE / 'reviews/remotion-voice-imports.json')

    def check(self, manifest=None, entries=None, reviews=None, ledger=None):
        m = copy.deepcopy(self.manifest if manifest is None else manifest)
        encoded = None
        if entries is not None:
            encoded = ''.join(json.dumps(e, separators=(',', ':')) + '\n' for e in entries).encode()
            m['entriesSHA256'] = hashlib.sha256(encoded).hexdigest()

        def loader(path):
            if path.name == 'additional-5000.json':
                return m
            if path.name == 'remotion-voice-imports.json' and reviews is not None:
                return reviews
            return self.real_load(path)

        def hashed(base, name, sha):
            if encoded is not None and name == m['entries']:
                self.assertEqual(hashlib.sha256(encoded).hexdigest(), sha)
                return encoded
            return self.real_hashed(base, name, sha)

        # The real ledger validation is tested independently. Mock only to isolate
        # campaign-specific invalid inputs without corrupting pinned files.
        with patch.object(CAMPAIGN, 'load', side_effect=loader), \
                patch.object(CAMPAIGN, 'read_hashed', side_effect=hashed), \
                patch.object(CAMPAIGN.AUDIT, 'verify', return_value=ledger or self.real_ledger):
            return CAMPAIGN.verify_campaign(next_limit=3)

    def test_real_status_is_partial_and_separate_from_fetched_bytes(self):
        r = CAMPAIGN.verify_campaign(next_limit=3)
        self.assertTrue(r['passed'])
        # The immutable 84-file tranche remains evidence, not a cap on the live queue.
        self.assertGreaterEqual(r['reviewedSourceFiles'], 84)
        self.assertEqual(r['sourceFilesRemaining'], 5000 - r['reviewedSourceFiles'])
        self.assertEqual(r['requestedSourceFiles'], 5000)
        self.assertGreaterEqual(r['reviewedDistinctBlobs'], 84)
        self.assertLessEqual(r['reviewedDistinctBlobs'], r['reviewedSourceFiles'])
        self.assertGreaterEqual(r['reviewedSourceBytes'], 168093)
        self.assertEqual(r['selectedSourceBytes'], 20621287)
        self.assertFalse(r['requestComplete'])
        self.assertFalse(r['cachedReviewedBytesVerified'])
        self.assertEqual(r['additionalTextCompleteSubmodules'], 0)
        self.assertEqual(r['additionalSubmodulesRemaining'], 1)
        self.assertTrue(r['nextPending'])
        self.assertEqual(sum(r['sourceClasses'].values()), r['reviewedSourceFiles'])
        recorded = CAMPAIGN.load(CAMPAIGN.HERE / 'campaigns/additional-5000-progress.json')
        self.assertEqual({k: v for k, v in recorded.items() if k != 'nextPending'},
                         {k: v for k, v in r.items() if k != 'nextPending'})
        blocker = CAMPAIGN.load(CAMPAIGN.HERE / 'evidence/submodule-recheck-5000.json')
        self.assertEqual(blocker['additionalSubmodulesCompleted'], 0)
        self.assertFalse(blocker['originalOriginAccessAttempted'])
        self.assertFalse(blocker['newGitHubSearchPerformedThisRequest'])
        self.assertEqual(len(blocker['remainingGitlinks']), 5)

    def test_selection_duplicates_unknown_stale_reordered_and_prior_paths_fail(self):
        for mutate in (
            lambda e: e.__setitem__(1, copy.deepcopy(e[0])),
            lambda e: e[0].__setitem__('path', '../outside.ts'),
            lambda e: e[0].__setitem__('path', 'packages/unknown/src/a.ts'),
            lambda e: e[0].__setitem__('path', 'packages/captions/src/caption.ts'),
            lambda e: e[0].__setitem__('gitObject', '0' * 40),
            lambda e: e[0].__setitem__('bytes', 0),
            lambda e: e[0].__setitem__('ordinal', True),
            lambda e: e.reverse(),
            lambda e: e.pop(),
        ):
            with self.subTest(mutation=mutate):
                entries = copy.deepcopy(self.entries)
                mutate(entries)
                with self.assertRaises(ValueError):
                    self.check(entries=entries)

    def test_review_deletion_returns_to_pending_not_auto_complete(self):
        reviews = copy.deepcopy(self.reviews)
        reviews['files'].pop(0)
        before = self.check()
        result = self.check(reviews=reviews)
        self.assertEqual(result['reviewedSourceFiles'], before['reviewedSourceFiles'] - 1)
        self.assertEqual(result['sourceFilesRemaining'], before['sourceFilesRemaining'] + 1)
        self.assertFalse(result['requestComplete'])

    def test_review_membership_hash_and_category_required(self):
        for field, value in (('campaignId', 'different-campaign'), ('campaignOrdinal', 5000),
                             ('campaignOrdinal', True), ('sha256', 'bad'),
                             ('bytes', 0), ('sourceClass', 'runtime-certified')):
            with self.subTest(field=field):
                reviews = copy.deepcopy(self.reviews)
                reviews['files'][0][field] = value
                with self.assertRaises(ValueError):
                    self.check(reviews=reviews)

    def test_changed_manifest_baseline_selection_or_target_rejected(self):
        for field, value in (('entriesSHA256', '0' * 64), ('priorIdentitiesSHA256', '0' * 64),
                             ('baselineIdentitiesSHA256', '0' * 64), ('baselineReviewed', 741),
                             ('commit', '0' * 40), ('baselineCommit', 'main'),
                             ('requestedSourceFiles', True), ('requestedSourceFiles', 5001),
                             ('requestedAdditionalSubmodules', 0),
                             ('entries', '../outside.jsonl'), ('schemaVersion', True)):
            with self.subTest(field=field):
                m = copy.deepcopy(self.manifest)
                m[field] = value
                with self.assertRaises(ValueError):
                    self.check(manifest=m)
        m = copy.deepcopy(self.manifest)
        m['selection']['packagesInPriorityOrder'].append('elevenlabs')
        with self.assertRaises(ValueError):
            self.check(manifest=m)

    def test_child_expansion_is_not_text_completion_and_neither_completes_files(self):
        ledger = copy.deepcopy(self.real_ledger)
        child = {'parentRepository': 'blender/blender', 'parentPath': 'lib/linux_x64',
                 'commit': 'bd0e2baa6748315282b8b95749d421c4b2ed8b4c', 'textScopeComplete': False}
        ledger['submoduleProgress'].append(child)
        self.assertEqual(self.check(ledger=ledger)['additionalTextCompleteSubmodules'], 0)
        child['textScopeComplete'] = True
        result = self.check(ledger=ledger)
        self.assertEqual(result['additionalTextCompleteSubmodules'], 1)
        self.assertFalse(result['requestComplete'])
        ledger['submoduleProgress'] = []
        with self.assertRaises(ValueError):
            self.check(ledger=ledger)

    def test_optional_cache_is_checked_and_never_silently_skipped(self):
        with tempfile.TemporaryDirectory() as directory:
            root = pathlib.Path(directory)
            first = self.entries[0]
            path = root / first['path']
            path.parent.mkdir(parents=True)
            path.write_text('incorrect cached bytes')
            with self.assertRaisesRegex(ValueError, 'cache byte mismatch'):
                CAMPAIGN.verify_campaign(source_root=root)
            path.unlink()
            path.symlink_to(root / 'missing')
            with self.assertRaisesRegex(ValueError, 'Symlink'):
                CAMPAIGN.verify_campaign(source_root=root)
        for limit in (-1, 101, True):
            with self.assertRaises(ValueError):
                CAMPAIGN.verify_campaign(next_limit=limit)

    def test_evidence_matches_notes_without_upstream_execution(self):
        evidence = CAMPAIGN.load(CAMPAIGN.HERE / 'evidence/voice-import-tranche-84.json')
        verified = CAMPAIGN.BATCH.verify_batch('evidence/voice-import-tranche-84.json')
        self.assertEqual(verified['files'], 84)
        self.assertEqual(evidence['campaignId'], self.manifest['id'])
        self.assertIs(evidence['upstreamExecuted'], False)
        self.assertEqual(evidence['additionalSubmodulesCompleted'], 0)
        # A full package src/ subset is not whole-package or generated-model closure.
        self.assertEqual(evidence['packages']['whisper-web'], 24)
        self.assertEqual(verified['sourceClasses'], {'implementation-source': 69,
                         'type-declaration-source': 5, 're-export-source': 7, 'constant-source': 3})


if __name__ == '__main__':
    unittest.main()
