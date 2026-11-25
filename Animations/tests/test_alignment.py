"""Test the actual alignment function without installing/downloading ASR or media."""
import ast
import difflib
import pathlib
import re
import unittest

SOURCE = pathlib.Path(__file__).resolve().parents[1] / 'studio/kit/words.py'
TREE = ast.parse(SOURCE.read_text())
NODES = [n for n in TREE.body if isinstance(n, ast.FunctionDef) and n.name in ('key', 'align')]
NS = {'difflib': difflib, 're': re, 'sys': __import__('sys')}
exec(compile(ast.Module(body=NODES, type_ignores=[]), str(SOURCE), 'exec'), NS)

class Alignment(unittest.TestCase):
    def test_exact(self):
        words = [('Hello', .1), ('world', .5)]
        self.assertEqual(NS['align'](words, ['Hello', 'world']), words)

    def test_wrong_script_fails(self):
        with self.assertRaises((ValueError, SystemExit)):
            NS['align']([('other', .1)], ['Hello', 'world'])

    def test_boundary_extrapolation_rejected(self):
        script = ['word' + str(i) for i in range(20)]
        with self.assertRaises(ValueError):
            NS['align']([(w, .1 + i*.1) for i, w in enumerate(script[1:])], script)

    def test_low_coverage_rejected(self):
        with self.assertRaises(ValueError):
            NS['align']([('a', .1), ('z', .3)], list('abcdefghijklmnopqrstuvwxyz'))

    def test_source_compiles(self):
        compile(SOURCE.read_text(), str(SOURCE), 'exec')

if __name__ == '__main__':
    unittest.main()
