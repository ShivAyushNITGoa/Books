"""Offline regression coverage. These tests do NOT establish linguistic sync."""
import hashlib
import importlib.util
import json
from pathlib import Path
import unittest
import wave

import numpy as np

P = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('nancy_captions', P / 'prepare-captions.py')
captions = importlib.util.module_from_spec(spec)
spec.loader.exec_module(captions)


class CaptionTimingTests(unittest.TestCase):
    def test_initials_are_not_clause_boundaries(self):
        clauses = captions.clauses_for(['Then, C. J. H. Snider found it.'], 58)
        self.assertEqual([c['tokens'] for c in clauses],
                         [['Then,'], ['C.', 'J.', 'H.', 'Snider', 'found', 'it.']])

    def test_years_are_spoken_numbers_not_one_syllable_tokens(self):
        self.assertEqual(captions.syllables('1789,'), 6)
        self.assertEqual(captions.syllables('1814,'), 4)
        self.assertEqual(captions.syllables('1928,'), 5)

    def test_quiet_spans_measured_not_assumed(self):
        energy = np.r_[np.ones(20), np.zeros(20), np.ones(15), np.zeros(5), np.ones(10)]
        self.assertEqual(captions.quiet_runs(energy), [(.2, .4)])

    def test_global_path_crosses_incidental_pause_without_drifting(self):
        clauses = [{'weight': 2}, {'weight': 4}, {'weight': 2}]
        bounds = [(0, 0), (2, 2), (3, 3), (6, 6), (8, 8)]
        self.assertEqual(captions.align_clauses(clauses, bounds, lambda t: t),
                         [(0, 2, 1), (2, 6, 2), (6, 8, 1)])

    def test_fail_closed_without_enough_acoustic_boundaries(self):
        with self.assertRaises(ValueError):
            captions.align_clauses([{'weight': 1}] * 3, [(0, 0), (1, 1)], lambda t: t)

    def test_real_anchor_endpoints_touch_measured_speech(self):
        track = json.loads((P / 'caption-cues.json').read_text())
        audio = json.loads((P / 'audio-settings.json').read_text())
        with wave.open(str(P.parents[1] / audio['master']), 'rb') as wav:
            x = np.frombuffer(wav.readframes(wav.getnframes()), '<i2')
            x = x.reshape(-1, wav.getnchannels()).astype(float).mean(1) / 32768
        hop = 480
        energy = np.sqrt(np.mean(x[:len(x) // hop * hop].reshape(-1, hop) ** 2, axis=1))
        for anchor in track['clauseAnchors']:
            start, end = round(anchor['startSeconds'] * 100), round(anchor['endSeconds'] * 100)
            self.assertGreaterEqual(energy[start], .008)
            self.assertGreaterEqual(energy[end - 1], .008)
            if start:
                self.assertLess(energy[start - 1], .008)
            if end < len(energy):
                self.assertLess(energy[end], .008)

    def test_rebuild_is_deterministic_and_preserves_visual_timing_and_audio(self):
        audio_path = P / 'audio-settings.json'
        audio_before = audio_path.read_bytes()
        before = json.loads((P / 'timeline.json').read_text())
        track_before = (P / 'caption-cues.json').read_bytes()
        captions.build()
        self.assertEqual(track_before, (P / 'caption-cues.json').read_bytes())
        self.assertEqual(audio_before, audio_path.read_bytes())
        after = json.loads((P / 'timeline.json').read_text())
        keys = ('paragraph', 'text', 'startFrame', 'endFrame')
        self.assertEqual([[s[k] for k in keys] for s in before],
                         [[s[k] for k in keys] for s in after])
        audio = json.loads(audio_before)
        self.assertEqual(hashlib.sha256((P.parents[1] / audio['master']).read_bytes()).hexdigest(),
                         audio['masterSHA256'])


if __name__ == '__main__':
    unittest.main()
