#!/usr/bin/env python3
"""Validate a proposed directing design, never render/align/approve it."""
import json
import hashlib
import math
import pathlib
import re

HERE = pathlib.Path(__file__).resolve().parent


def validate():
    data = json.loads((HERE / 'direction-plan.json').read_text())
    delivery = data['delivery']
    assert data['kind'] == 'tunguska-directorial-design'
    assert delivery['aspect'] == '9:16' and delivery['fps'] == 30
    assert delivery['voiceRate'] == 1.15 and delivery['voiceUnchanged'] is True
    assert delivery['alignmentModelDownloadAuthorized'] is False
    assert delivery['measuredWordTimesAvailable'] is False
    assert delivery['frameLocked'] is False and delivery['humanApproved'] is False
    script = data['sourceScript']
    original = HERE.parents[2] / 'projects' / 'tunguska-1908' / 'script.json'
    assert script == json.loads(original.read_text()), 'Original narration has diverged'
    assert hashlib.sha256(original.read_bytes()).hexdigest() == data['scriptSHA256']
    covered, ids = set(), set()
    total = 0
    assert len(data['sequences']) == 12
    for sequence in data['sequences']:
        assert sequence['subshots']
        for field in ['dramaticPurpose', 'composition', 'artDirection', 'lighting', 'continuity', 'scienceAndTasteGuardrails']:
            assert len(sequence[field]) > 40, (sequence['id'], field)
        for shot in sequence['subshots']:
            total += 1
            assert re.fullmatch(r'\d{2}[A-D]', shot['id']) and shot['id'] not in ids
            ids.add(shot['id'])
            assert shot['startFrame'] is None and shot['endFrame'] is None
            assert shot['measuredWordAligned'] is False and shot['rendererImplemented'] is False
            indices = shot['scriptIndices']
            assert indices and indices == sorted(set(indices))
            assert all(type(i) is int and 0 <= i < len(script) for i in indices)
            covered.update(indices)
            # Cue fragments must refer to the supplied script, not invented replacement VO.
            excerpt = ' '.join(script[i] for i in indices)
            for field in ['cueIn', 'cueOut']:
                assert shot[field].lower() in excerpt.lower(), (shot['id'], field, shot[field])
            keys = shot['camera']['keys']
            assert len(keys) >= 2 and keys[0]['u'] == 0 and keys[-1]['u'] == 1
            assert all(a['u'] < b['u'] for a, b in zip(keys, keys[1:]))
            for k in keys:
                assert all(type(v) in (float, int) and math.isfinite(v) for v in k.values())
                assert 0 <= k['u'] <= 1 and .9 <= k['zoom'] <= 1.4 and abs(k['rollDeg']) <= .2
                assert .3 <= k['cx'] <= .7 and .3 <= k['cy'] <= .7
                # Planned unrolled view fits the explicitly authored overscan rectangle.
                half = .5 / k['zoom']
                assert -.25 <= k['cx'] - half and k['cx'] + half <= 1.25
                assert -.25 <= k['cy'] - half and k['cy'] + half <= 1.25
            beats = shot['actionBeats']
            assert len(beats) >= 3 and beats[0]['u'] == 0 and 0 < beats[-1]['u'] <= 1
            # A final action before u=1 implies a deliberate hold to the shot boundary.
            assert all(a['u'] < b['u'] for a, b in zip(beats, beats[1:]))
            for field in ['visualAction', 'transitionOut', 'framing', 'optionalSoundDesign']:
                assert len(shot[field]) > 20, (shot['id'], field)
            assert len(shot['acceptance']) >= 2
    assert total == 28 and covered == set(range(len(script)))
    return {'passed': True, 'sequences': 12, 'subshots': total,
            'scriptParagraphsCovered': len(covered), 'scriptParagraphsTotal': len(script),
            'allCueFragmentsInSuppliedScript': True, 'cameraKeysBoundedAndOrdered': True,
            'legacyBlockingReplaced': False, 'rendererImplemented': False,
            'wordAligned': False, 'voiceChanged': False, 'humanApproved': False,
            'limits': 'Design/schema/coverage checks only; no camera rendering, visual acceptance, timing, asset/rights clearance or approval implied.'}


if __name__ == '__main__':
    print(json.dumps(validate(), indent=2))
