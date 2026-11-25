"""Offline integrity tests: no upstream downloads or execution."""
import importlib.util
import json
import pathlib
import tempfile
import unittest

SPEC = importlib.util.spec_from_file_location('research_audit', pathlib.Path(__file__).resolve().parents[1] / 'research/audit/audit.py')
audit = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(audit)

class ResearchAuditTests(unittest.TestCase):
    def fixture(self, root):
        root = pathlib.Path(root)
        cache = root / 'cache'; cache.mkdir()
        repo = cache / 'owner--repo'; repo.mkdir()
        (cache / 'index.json').write_text(json.dumps([{'full_name':'owner/repo','commit':'a'*40}]))
        tree = {'sha':'a'*40,'truncated':False,'tree':[
            {'path':'code.py','sha':'b'*40,'type':'blob','mode':'100644','size':42},
            {'path':'README.md','sha':'c'*40,'type':'blob','mode':'100644','size':120},
            {'path':'video.mp4','sha':'d'*40,'type':'blob','mode':'100644','size':20},
            {'path':'external/child','sha':'e'*40,'type':'commit','mode':'160000'},
            {'path':'link.js','sha':'f'*40,'type':'blob','mode':'120000','size':7}]}
        (repo / 'tree.json').write_text(json.dumps(tree))
        output = root / 'output'; output.mkdir()
        audit.build(cache, output)
        return cache, output

    def test_inventory_is_not_review_and_submodule_is_not_empty(self):
        with tempfile.TemporaryDirectory() as d:
            _, out = self.fixture(d); r = audit.verify(out)
            self.assertEqual(r['entries'],5)
            self.assertEqual(r['semanticReviewed'],0)
            self.assertEqual(r['sourceEntriesPending'],3)
            self.assertEqual(r['counts']['submodule-unexpanded'],1)
            self.assertFalse(r['allSourceReviewed'])

    def test_hash_and_file_set_tampering_fail(self):
        with tempfile.TemporaryDirectory() as d:
            _, out = self.fixture(d)
            f = out / 'inventories/owner--repo.jsonl'; original = f.read_bytes()
            f.write_bytes(original+b'\n')
            with self.assertRaises(ValueError): audit.verify(out)
            f.write_bytes(original); (out / 'inventories/extra.jsonl').write_text('')
            with self.assertRaises(ValueError): audit.verify(out)

    def test_truncation_and_pin_mismatch_fail(self):
        with tempfile.TemporaryDirectory() as d:
            cache, out = self.fixture(d)
            f = cache / 'owner--repo/tree.json'; tree = json.loads(f.read_text())
            tree['truncated'] = True; f.write_text(json.dumps(tree))
            with self.assertRaises(ValueError): audit.build(cache,out)
            tree['truncated'] = False; tree['sha'] = '9'*40; f.write_text(json.dumps(tree))
            with self.assertRaises(ValueError): audit.build(cache,out)

    def test_review_identity_and_required_notes(self):
        with tempfile.TemporaryDirectory() as d:
            _, out = self.fixture(d); folder = out / 'reviews'; folder.mkdir()
            note = dict(repository='owner/repo',commit='a'*40,path='code.py',gitObject='b'*40,status='semantic-reviewed',evidenceURL='https://github.com/owner/repo/blob/'+('a'*40)+'/code.py')
            for field in audit.REVIEW_FIELDS: note[field] = 'Substantive test note used only in this temporary fixture.'
            f = folder / 'batch.json'; f.write_text(json.dumps({'files':[note]}))
            self.assertEqual(audit.verify(out)['semanticReviewed'],1)
            self.assertEqual(audit.verify(out)['sourceEntriesPending'],2)
            note['commit'] = '9'*40; f.write_text(json.dumps({'files':[note]}))
            with self.assertRaises(ValueError): audit.verify(out)
            note['commit'] = 'a'*40; note['risks'] = 'TODO'; f.write_text(json.dumps({'files':[note]}))
            with self.assertRaises(ValueError): audit.verify(out)

    def test_media_cannot_be_counted_as_source_review(self):
        with tempfile.TemporaryDirectory() as d:
            _, out = self.fixture(d); folder = out / 'reviews'; folder.mkdir()
            note = dict(repository='owner/repo',commit='a'*40,path='video.mp4',gitObject='d'*40,status='semantic-reviewed')
            for field in audit.REVIEW_FIELDS: note[field] = 'Temporary substantive fixture note for negative testing.'
            (folder / 'bad.json').write_text(json.dumps({'files':[note]}))
            with self.assertRaises(ValueError): audit.verify(out)

    def test_real_inventory_is_consistent_but_not_complete(self):
        r = audit.verify()
        self.assertEqual(r['repositoriesInventoried'],30)
        self.assertGreaterEqual(r['semanticReviewed'],8)
        self.assertFalse(r['allSourceReviewed'])
        self.assertGreater(r['sourceEntriesPending'],50000)

if __name__ == '__main__':
    unittest.main()
