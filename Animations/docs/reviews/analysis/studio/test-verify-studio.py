#!/usr/bin/env python3
"""Mutation tests prove verifier rejects missing/stale/extra/unreviewed data, not review semantics."""
import copy
import importlib.util
import json
from pathlib import Path
import shutil
import sys
import tempfile
import unittest
sys.dont_write_bytecode=True
HERE=Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location('studio_verifier',HERE/'verify-studio.py')
V=importlib.util.module_from_spec(spec);spec.loader.exec_module(V)

class CoverageTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory();self.addCleanup(self.temp.cleanup)
        self.root=Path(self.temp.name)/'source';shutil.copytree(V.ROOT,self.root)
        self.manifest=json.loads((HERE/'source-manifest.json').read_text())
        self.ledger=json.loads((HERE/'file-coverage.json').read_text())
    def result(self):return V.verify(self.root,self.manifest,self.ledger)
    def rejects(self):self.assertFalse(self.result()['passed'])
    def test_valid_snapshot(self):self.assertTrue(self.result()['passed'])
    def test_missing_file(self):(self.root/'README.md').unlink();self.rejects()
    def test_modified_file(self):(self.root/'README.md').write_text('changed');self.rejects()
    def test_extra_file(self):(self.root/'unexpected.txt').write_text('extra');self.rejects()
    def test_excluded_media_present(self):(self.root/'look/example_look_sheet.jpg').write_bytes(b'fake');self.rejects()
    def test_missing_ledger_row(self):self.ledger['files'].pop();self.rejects()
    def test_duplicate_ledger_row(self):self.ledger['files'].append(copy.deepcopy(self.ledger['files'][0]));self.rejects()
    def test_blank_semantic_note(self):self.ledger['files'][0]['review']=' ';self.rejects()
    def test_pending_review(self):self.ledger['files'][0]['status']='pending';self.rejects()
    def test_stale_ledger_hash(self):self.ledger['files'][0]['sha256']='stale';self.rejects()
    def test_stale_commit(self):self.ledger['commit']='wrong';self.rejects()
    def test_truncated_tree(self):self.manifest['treeTruncated']=True;self.rejects()
    def test_duplicate_manifest_row(self):self.manifest['files'].append(copy.deepcopy(self.manifest['files'][0]));self.rejects()
    def test_unknown_exclusion(self):self.manifest['files'][0]['status']='skipped';self.rejects()
    def test_symlink(self):
        f=self.root/'README.md';f.unlink();f.symlink_to(self.root/'SKILL.md');self.rejects()

if __name__=='__main__':
    suite=unittest.defaultTestLoader.loadTestsFromTestCase(CoverageTests)
    r=unittest.TextTestRunner(verbosity=2).run(suite)
    (HERE/'verifier-tests.json').write_text(json.dumps({'tests':r.testsRun,'failures':len(r.failures),'errors':len(r.errors),'passed':r.wasSuccessful()},indent=2)+'\n')
    sys.exit(0 if r.wasSuccessful() else 1)
