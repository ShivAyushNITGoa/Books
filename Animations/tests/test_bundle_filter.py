"""Offline relevance filtering is deliberately distinct from semantic review."""
import importlib.util
import pathlib
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location('bundle_filter', ROOT / 'research/audit/bundle_filter.py')
B = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(B)


class BundleFilterTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.rows = list(B.records())
        cls.by_key = {(r['repository'], r['path']): r for r in cls.rows}

    def test_every_required_identity_once_and_unread_utility_null(self):
        _, _, _, notes, index, _ = B.F.state()
        self.assertEqual(set(self.by_key), set(index))
        self.assertEqual(len(self.rows), len(self.by_key))
        for key, r in self.by_key.items():
            self.assertIn(r['tier'], B.TIERS)
            self.assertTrue(r['scopeOnlyNotUsefulness'])
            self.assertEqual(r['gitObject'], index[key][1]['gitObject'])
            self.assertEqual(r['pinnedCommit'], index[key][0]['commit'])
            if key not in notes:
                self.assertEqual(r['status'], 'pending')
                self.assertEqual(r['utilityStatus'], 'no-judgement-unread')
                self.assertIsNone(r['utility'])
                self.assertNotIn('reuse', r)
            else:
                self.assertEqual(r['reuse'], notes[key][1]['reuse'])
                self.assertEqual(r['utility'], notes[key][1].get('utility'))

    def test_saved_summary_and_partitions(self):
        result = B.summary()
        self.assertEqual(result, B.F.load(B.HERE / 'bundle/summary.json'))
        self.assertEqual(sum(result['tiers'].values()), len(self.rows))
        self.assertEqual(sum(result['lanes'].values()), len(self.rows))
        self.assertEqual(result['semanticReviewed'] + result['pendingNoUtilityJudgement'], len(self.rows))
        self.assertEqual(result['uniqueBlobObjects'] + result['identicalBlobPathsBeyondFirst'], len(self.rows))
        self.assertEqual(sum(sum(v.values()) for v in result['repositories'].values()), len(self.rows))

    def test_shortlist_is_source_backed_and_targets_exist(self):
        data = B.shortlist()
        self.assertEqual(len(data['selections']), 12)
        for selection in data['selections']:
            for source in selection['sources']:
                row = self.by_key[(source['repository'], source['path'])]
                self.assertEqual(row['status'], 'semantic-reviewed')
                self.assertTrue(row['risks'])
            for field in ('usefulForThisBundle', 'doNotCopyAs', 'acceptance'):
                self.assertGreater(len(selection[field]), 60)

    def test_every_relevance_route_has_pinned_inventory_matches(self):
        for route in B.policy()['routes']:
            self.assertTrue(any(r['repository'] == route['repository'] and
                                any(r['path'].startswith(p) for p in route['prefixes']) for r in self.rows), route)

    def classify(self, path, repo='remotion-dev/remotion', mode='100644', scope='content-review-required'):
        return B.classify((repo, path), {'path': path, 'mode': mode, 'scope': scope,
                                       'type': 'blob', 'bytes': 30}, {'.ts', '.py', '.cpp'}, B.policy())

    def test_selected_implementation_vs_test_type_and_manifest(self):
        for path, expected in [('packages/renderer/src/render.ts', 'inspect-first'),
                               ('packages/renderer/src/test/render.ts', 'support'),
                               ('packages/renderer/src/render.test.ts', 'support'),
                               ('packages/renderer/src/render.d.ts', 'support'),
                               ('packages/renderer/src/package.json', 'support')]:
            self.assertEqual(self.classify(path)['tier'], expected)
        self.assertEqual(self.classify('packages/renderer/src/render.ts', mode='100755')['tier'], 'inspect-first')

    def test_vendor_symlink_legal_and_ambiguous_precedence(self):
        self.assertEqual(self.classify('rhubarb/lib/webrtc/a.cpp', 'DanielSWolf/rhubarb-lip-sync')['lane'], 'vendored-dependencies')
        self.assertEqual(self.classify('rhubarb/lib/webrtc/LICENSE', 'DanielSWolf/rhubarb-lip-sync')['lane'], 'rights-provenance')
        self.assertEqual(self.classify('packages/renderer/src/a.ts', mode='120000', scope='symlink-target-review-required')['tier'], 'hold')
        self.assertEqual(self.classify('packages/renderer/src/a.exr')['tier'], 'hold')
        self.assertEqual(self.classify('packages/aws-lambda/a.ts')['tier'], 'defer')
        self.assertEqual(self.classify('packages/studio/src/a.ts')['tier'], 'defer')

    def test_authored_support_classes_not_promoted_to_implementation(self):
        support_classes = {'test-source', 'test-support', 'type-declaration-source',
                           're-export-source', 'fixture-source', 'constant-source'}
        for r in self.rows:
            if r['reviewedSourceClass'] in support_classes:
                self.assertNotEqual(r['tier'], 'inspect-first')

    def test_blob_groups_preserve_paths_not_false_review_credit(self):
        seen = {}
        for r in self.rows:
            seen.setdefault(r['gitObject'], []).append(r)
        for peers in seen.values():
            first = peers[0]
            for row in peers:
                self.assertEqual(row['identicalBlobPaths'], len(peers))
                self.assertEqual(row['blobRepresentative'], {'repository': first['repository'], 'path': first['path']})


if __name__ == '__main__':
    unittest.main()
