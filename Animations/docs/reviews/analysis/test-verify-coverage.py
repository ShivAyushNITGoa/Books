#!/usr/bin/env python3
"""Mutation tests prove the coverage verifier rejects incomplete/stale evidence."""
import copy
import hashlib
import importlib.util
from pathlib import Path
import sys
import tempfile
import unittest

sys.dont_write_bytecode = True
spec = importlib.util.spec_from_file_location('verify_coverage', Path(__file__).with_name('verify-coverage.py'))
verify = importlib.util.module_from_spec(spec)
spec.loader.exec_module(verify)


class CoverageVerificationTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.text = 'export const answer = 42;\n'
        (self.root / 'example.mjs').write_text(self.text)
        checks = ['inventory', 'sha256', 'full-text-structural-scan', 'node-syntax']
        self.ledger = {'files': [{
            'path': 'example.mjs', 'kind': 'text', 'bytes': len(self.text.encode()),
            'sha256': hashlib.sha256(self.text.encode()).hexdigest(),
            'lines': 1, 'checks': checks,
        }], 'summary': {
            'trackedFiles': 1, 'textFiles': 1, 'opaqueBinaryFiles': 0,
            'checks': dict.fromkeys(checks, 1), 'syntaxOrParseErrors': [],
        }}

    def assess(self):
        return verify.assess(self.ledger, {'example.mjs'}, self.root)

    def test_complete_current_evidence_passes(self):
        self.assertEqual(self.assess(), [])

    def test_missing_entry_fails(self):
        self.ledger['files'] = []
        self.assertTrue(any('Missing ledger entry' in e for e in self.assess()))

    def test_duplicate_entry_fails(self):
        self.ledger['files'].append(copy.deepcopy(self.ledger['files'][0]))
        self.assertTrue(any('Duplicate ledger entry' in e for e in self.assess()))

    def test_changed_file_fails(self):
        (self.root / 'example.mjs').write_text('export const answer = 43;\n')
        self.assertTrue(any('Stale content hash' in e for e in self.assess()))

    def test_missing_language_check_fails(self):
        self.ledger['files'][0]['checks'].remove('node-syntax')
        self.assertTrue(any('Missing check node-syntax' in e for e in self.assess()))

    def test_missing_file_fails(self):
        (self.root / 'example.mjs').unlink()
        self.assertTrue(any('Missing working-tree file' in e for e in self.assess()))

    def test_parse_failure_fails(self):
        self.ledger['summary']['syntaxOrParseErrors'] = [{'error': 'syntax failure'}]
        self.assertTrue(any('syntax/parse failures' in e for e in self.assess()))

    def test_misclassified_file_fails(self):
        self.ledger['files'][0]['kind'] = 'binary-asset'
        self.assertTrue(any('Incorrect content classification' in e for e in self.assess()))

    def test_untracked_entry_fails(self):
        entry = copy.deepcopy(self.ledger['files'][0])
        entry['path'] = 'not-tracked.mjs'
        self.ledger['files'].append(entry)
        self.assertTrue(any('Unexpected ledger entry' in e for e in self.assess()))


if __name__ == '__main__':
    unittest.main()
