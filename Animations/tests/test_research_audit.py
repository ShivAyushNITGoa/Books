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

    def expand(self, out):
        folder = out / 'submodule-inventories'; folder.mkdir()
        row = {'path':'child.ts','gitObject':'1'*40,'bytes':12,'mode':'100644','type':'blob','scope':'content-review-required'}
        data = (json.dumps(row)+'\n').encode()
        (folder / 'child--repo.jsonl').write_bytes(data)
        record = {'parentRepository':'owner/repo','parentCommit':'a'*40,'parentPath':'external/child',
                  'repository':'child/repo','url':'https://github.com/child/repo','commit':'e'*40,
                  'inventory':'submodule-inventories/child--repo.jsonl','inventorySHA256':audit.digest(data),
                  'treeComplete':True,'entries':1,'blobs':1,'submodules':0,'scopes':{'content-review-required':1}}
        (out / 'submodules.json').write_text(json.dumps({'schemaVersion':1,'expansions':[record]}))
        return record

    def test_submodule_expansion_adds_scope_without_claiming_review(self):
        with tempfile.TemporaryDirectory() as d:
            _, out = self.fixture(d); self.expand(out); r = audit.verify(out)
            self.assertEqual(r['baselineEntries'],5); self.assertEqual(r['entries'],6)
            self.assertEqual(r['expandedSubmodules'],1); self.assertEqual(r['unexpandedSubmodules'],0)
            self.assertEqual(r['sourceEntriesPending'],4)
            self.assertFalse(r['submoduleProgress'][0]['textScopeComplete'])
            notes = out / 'reviews'; notes.mkdir()
            note = dict(repository='child/repo',commit='e'*40,path='child.ts',gitObject='1'*40,
                        status='semantic-reviewed',evidenceURL='https://github.com/child/repo/blob/'+('e'*40)+'/child.ts')
            for field in audit.REVIEW_FIELDS: note[field] = 'Temporary substantive fixture note; not an actual upstream finding.'
            (notes / 'child.json').write_text(json.dumps({'files':[note]}))
            r = audit.verify(out)
            self.assertTrue(r['submoduleProgress'][0]['textScopeComplete'])
            self.assertFalse(r['allSourceReviewed'])  # Parent source entries remain pending.

    def test_submodule_wrong_pin_origin_duplicate_and_traversal_rejected(self):
        with tempfile.TemporaryDirectory() as d:
            _, out = self.fixture(d); original = self.expand(out)
            for key, value in [('commit','2'*40),('parentCommit','3'*40),('parentPath','code.py'),
                               ('repository','../escape'),('url','https://evil.example/repo'),
                               ('treeComplete',False),('inventory','../escape')]:
                changed = {**original,key:value}
                (out / 'submodules.json').write_text(json.dumps({'schemaVersion':1,'expansions':[changed]}))
                with self.assertRaises(ValueError): audit.verify(out)
            (out / 'submodules.json').write_text(json.dumps({'schemaVersion':1,'expansions':[original,original]}))
            with self.assertRaises(ValueError): audit.verify(out)

    def test_submodule_inventory_integrity_and_unexpected_files(self):
        with tempfile.TemporaryDirectory() as d:
            _, out = self.fixture(d); self.expand(out)
            file = out / 'submodule-inventories/child--repo.jsonl'; data = file.read_bytes()
            file.write_bytes(data+b'\n')
            with self.assertRaises(ValueError): audit.verify(out)
            file.write_bytes(data); extra = file.parent / 'extra.jsonl'; extra.write_text('')
            with self.assertRaises(ValueError): audit.verify(out)
            extra.unlink(); file.unlink(); file.symlink_to(out / 'inventories/owner--repo.jsonl')
            with self.assertRaises(ValueError): audit.verify(out)

    def test_runtime_batch_is_100_distinct_pinned_source_paths(self):
        base = pathlib.Path(SPEC.origin).parent
        batch = audit.load(base / 'evidence/revideo-runtime-batch.json')
        reviews = audit.load(base / 'reviews/midrender--revideo.json')['files']
        notes = {n['path']: n for n in reviews}
        paths = batch['paths']
        self.assertEqual(batch['files'], 100)
        self.assertEqual(len(paths), 100)
        self.assertEqual(len({p['path'] for p in paths}), 100)
        self.assertEqual(len({p['gitObject'] for p in paths}), batch['distinctBlobs'])
        self.assertEqual(sum(p['bytes'] for p in paths), batch['bytes'])
        self.assertEqual(sum(batch['composition'].values()), 100)
        for item in paths:
            self.assertTrue(item['path'].endswith('.ts'))
            note = notes[item['path']]
            self.assertEqual(note['repository'], batch['repository'])
            self.assertEqual(note['commit'], batch['commit'])
            for key in ['gitObject', 'bytes', 'sha256']:
                self.assertEqual(note[key], item[key])
            self.assertRegex(note['sha256'], r'^[0-9a-f]{64}$')
        # Parent scaffold notes are intentionally outside the new runtime set.
        self.assertNotIn('.gitmodules', {p['path'] for p in paths})
        self.assertNotIn('packages/create/index.js', {p['path'] for p in paths})

    def test_submodule_access_blocker_does_not_claim_expansion(self):
        import hashlib
        base = pathlib.Path(SPEC.origin).parent
        evidence = audit.load(base / 'evidence/blender-submodule-access.json')
        declaration = evidence['originDeclaration']
        data = declaration['text'].encode()
        self.assertEqual(len(data), declaration['bytes'])
        self.assertEqual(audit.digest(data), declaration['sha256'])
        self.assertEqual(hashlib.sha1(b'blob ' + str(len(data)).encode() + b'\0' + data).hexdigest(), declaration['gitObject'])
        inventory = [json.loads(line) for line in (base / 'inventories/blender--blender.jsonl').read_text().splitlines()]
        self.assertEqual(evidence['gitlinks'], [r for r in inventory if r['type'] == 'commit'])
        self.assertEqual(len(evidence['gitlinks']), 5)
        self.assertEqual(evidence['completedThisCheckpoint'], 0)
        expanded = audit.load(base / 'submodules.json')['expansions']
        self.assertFalse(any(c['parentRepository'] == 'blender/blender' for c in expanded))

    def test_real_inventory_is_consistent_but_not_complete(self):
        r = audit.verify()
        self.assertEqual(r['repositoriesInventoried'],30)
        self.assertGreaterEqual(r['semanticReviewed'],8)
        self.assertFalse(r['allSourceReviewed'])
        self.assertGreater(r['sourceEntriesPending'],50000)

if __name__ == '__main__':
    unittest.main()
