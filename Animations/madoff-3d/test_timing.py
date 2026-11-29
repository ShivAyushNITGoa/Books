#!/usr/bin/env python3
"""Smoke tests for the gap-edited storyboard and source-clock mapping."""
import json
from pathlib import Path
import unittest

ROOT=Path(__file__).resolve().parent

def load(name): return json.loads((ROOT/name).read_text())

class TimingTests(unittest.TestCase):
 def setUp(self):
  self.project=load('project.json');self.pace=load('pace-map.json');self.story=load('storyboard.json');self.source=load('storyboard-source.json')
 def test_contiguous_shots(self):
  shots=self.project['shots'];self.assertEqual(shots[0]['startFrame'],0);self.assertEqual(shots[-1]['endFrame'],self.project['durationFrames'])
  self.assertEqual([s['id'] for s in shots],[s['id'] for s in self.source])
  for a,b in zip(shots,shots[1:]):self.assertEqual(a['endFrame'],b['startFrame'])
  for s in shots:self.assertGreater(s['endFrame'],s['startFrame'])
 def test_mapping(self):
  segments=self.pace['map'];self.assertEqual(self.pace['speed'],1.15);self.assertEqual(segments[0]['newStart'],0)
  for s in segments:
   self.assertGreater(s['newEnd'],s['newStart']);self.assertGreater(s['sourceEnd'],s['sourceStart'])
  for a,b in zip(segments,segments[1:]):
   self.assertAlmostEqual(a['newEnd'],b['newStart'],places=6);self.assertLessEqual(a['sourceEnd'],b['sourceStart'])
  duration=self.project['durationFrames']/self.project['fps'];self.assertAlmostEqual(duration,self.pace['duration'])
  self.assertLessEqual(abs(segments[-1]['newEnd']-duration),1/self.project['fps'])
  self.assertAlmostEqual(segments[-1]['sourceEnd'],self.pace['sourceEnd'])
 def test_storyboard_matches(self):
  for s,p in zip(self.story,self.project['shots']):
   self.assertEqual((s['id'],s['startFrame'],s['endFrame']),(p['id'],p['startFrame'],p['endFrame']))
  self.assertEqual(len(self.story),len(self.project['shots']))

if __name__=='__main__':unittest.main()
