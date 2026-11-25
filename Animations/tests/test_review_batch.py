"""Checkpoint accounting tests; these do not run upstream Remotion code."""
import copy
import importlib.util
import json
import pathlib
import tempfile
import unittest
from unittest.mock import patch

ROOT = pathlib.Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location('review_batch', ROOT / 'research/audit/review_batch.py')
BATCH = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(BATCH)


class ReviewBatchTests(unittest.TestCase):
    def setUp(self):
        self.manifest = BATCH.load(BATCH.HERE / 'evidence/remotion-boundaries-500.json')
        self.reviews = BATCH.load(BATCH.HERE / self.manifest['reviewFile'])
        self.real_load = BATCH.load

    def verify_mutation(self, manifest=None, reviews=None):
        def loader(path):
            if path.name == 'remotion-boundaries-500.json':
                return manifest if manifest is not None else self.manifest
            if path.name == 'remotion-dev--remotion.json':
                return reviews if reviews is not None else self.reviews
            return self.real_load(path)
        with patch.object(BATCH, 'load', side_effect=loader):
            return BATCH.verify_batch()

    def test_published_500_identity_and_honest_classes(self):
        result = BATCH.verify_batch()
        self.assertTrue(result['passed'])
        self.assertFalse(result['cachedBytesVerified'])
        self.assertEqual(result['files'], 500)
        self.assertEqual(result['distinctBlobs'], 493)
        self.assertEqual(result['sourceBytes'], 189017)
        self.assertEqual(result['sourceClasses'], {
            're-export-source': 45, 'constant-source': 20, 'implementation-source': 265,
            'type-declaration-source': 29, 'test-source': 104, 'test-support': 4, 'fixture-source': 33})
        self.assertIs(self.manifest['upstreamExecuted'], False)
        self.assertEqual(self.manifest['submodulesCompletedThisBatch'], 0)

    def test_duplicate_unknown_stale_and_empty_source_rejected(self):
        for mutate in (
            lambda m: m['paths'].__setitem__(1, copy.deepcopy(m['paths'][0])),
            lambda m: m['paths'][0].__setitem__('path', 'packages/unknown/src/not-real.ts'),
            lambda m: m['paths'][0].__setitem__('gitObject', '0' * 40),
            lambda m: m['paths'][0].__setitem__('bytes', 0),
            lambda m: m['paths'][0].__setitem__('bytes', True),
            lambda m: m.__setitem__('commit', '0' * 40),
            lambda m: m['paths'][0].__setitem__('sha256', 'invalid'),
            lambda m: m['paths'][0].__setitem__('sourceClass', 'executed-and-certified'),
        ):
            with self.subTest(mutation=mutate):
                m = copy.deepcopy(self.manifest)
                mutate(m)
                with self.assertRaises(ValueError):
                    self.verify_mutation(manifest=m)

    def test_missing_duplicate_stale_or_boilerplate_review_rejected(self):
        for mutate in (
            lambda r: r['files'].pop(0),
            lambda r: r['files'].append(copy.deepcopy(r['files'][0])),
            lambda r: r['files'][0].__setitem__('commit', '0' * 40),
            lambda r: r['files'][0].__setitem__('contract', 'TODO replace this with a meaningful note later'),
            lambda r: r['files'][0].__setitem__('evidenceURL', 'https://github.com/remotion-dev/remotion'),
            lambda r: r['files'][0].__setitem__('sha256', '0' * 64),
        ):
            with self.subTest(mutation=mutate):
                reviews = copy.deepcopy(self.reviews)
                mutate(reviews)
                with self.assertRaises(ValueError):
                    self.verify_mutation(reviews=reviews)

    def test_bad_totals_and_metadata_only_invented_bytes_rejected(self):
        for field in ('files', 'distinctBlobs', 'verifiedSourceBytes'):
            m = copy.deepcopy(self.manifest)
            m[field] += 1
            with self.assertRaises(ValueError):
                self.verify_mutation(manifest=m)
        with tempfile.TemporaryDirectory() as directory:
            root = pathlib.Path(directory)
            entry = self.manifest['paths'][0]
            target = root / entry['path']
            target.parent.mkdir(parents=True)
            target.write_text('not the pinned bytes')
            with self.assertRaisesRegex(ValueError, 'byte mismatch'):
                BATCH.verify_batch(source_root=root)

    def test_manifest_and_source_path_containment(self):
        with tempfile.TemporaryDirectory() as directory:
            root = pathlib.Path(directory)
            for path in ('../secret', '/etc/passwd', 'a/../../b', 'a//b', 'a/./b', '.git/config', 'a\\b', 'a\0b'):
                with self.subTest(path=path), self.assertRaises(ValueError):
                    BATCH.contained(root, path)
            (root / 'link').symlink_to(root / 'elsewhere')
            with self.assertRaises(ValueError):
                BATCH.contained(root, 'link/a')

    def test_submodule_recheck_does_not_claim_child_completion(self):
        evidence = BATCH.load(BATCH.HERE / 'evidence/submodule-recheck-500.json')
        self.assertEqual(evidence['submodulesCompletedThisCheckpoint'], 0)
        self.assertIs(evidence['originalOriginAccessAttempted'], False)
        self.assertEqual(len(evidence['queries']), 5)
        self.assertTrue(all(q['searchStatus'] == 'completed' and q['totalCount'] == 0
                            for q in evidence['queries']))
        progress = BATCH.load(BATCH.HERE / 'progress.json')
        # The historical checkpoint remains valid as later source reviews land.
        self.assertGreaterEqual(progress['semanticReviewed'], 742)
        self.assertLessEqual(progress['sourceEntriesPending'], 53490)
        self.assertEqual(progress['semanticReviewed'] + progress['sourceEntriesPending'],
                         progress['counts']['content-review-required'] +
                         progress['counts']['symlink-target-review-required'])
        self.assertEqual(progress['expandedSubmodules'], 1)
        self.assertEqual(progress['unexpandedSubmodules'], 5)
        self.assertIs(progress['allSourceReviewed'], False)


if __name__ == '__main__':
    unittest.main()
