"""Decode a finished review movie and verify its untouched original AAC payload.
Technical delivery checks only: these cannot establish visual fidelity.
"""
from pathlib import Path
import hashlib
import json
import av
import numpy as np

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parent.parent
MOVIE = REPO / 'output/railroad-remake/railroad-reconstruction.mp4'


def audio_payload(path):
    sha, count = hashlib.sha256(), 0
    with av.open(str(path)) as container:
        for packet in container.demux(audio=0):
            if packet.size:
                sha.update(bytes(packet))
                count += 1
    return {'sha256': sha.hexdigest(), 'packets': count}


def main():
    audit = json.loads((ROOT / 'source-audit.json').read_text())
    sound = audio_payload(MOVIE)
    assert sound == audit['originalMixedAudio'], (sound, audit['originalMixedAudio'])
    times, keyframes, previous = [], [], None
    with av.open(str(MOVIE)) as container:
        stream = container.streams.video[0]
        width, height = stream.width, stream.height
        rate = str(stream.average_rate)
        duration = container.duration / av.time_base
        for frame in container.decode(video=0):
            time = float(frame.pts * frame.time_base)
            assert previous is None or time > previous
            previous = time
            times.append(time)
            if len(times) % 30 == 1:
                small = frame.reformat(width=45, height=80, format='rgb24').to_ndarray()
                assert float(small.std()) > 5, f'Unexpectedly blank picture at {time}'
                keyframes.append(hashlib.sha256(small.tobytes()).hexdigest())
    assert len(times) == 1958, len(times)
    assert width == 540 and height == 960, (width, height)
    assert rate == '30', rate
    assert abs(duration - audit['sourceDuration']) <= 1/30 + .002, duration
    assert len(set(keyframes)) > 50, 'Insufficient distinct scene/motion checkpoints'
    report = {
        'status': 'technical delivery checks passed; artistic fidelity not approved',
        'file': str(MOVIE.relative_to(REPO)), 'width': width, 'height': height,
        'frames': len(times), 'frameRate': rate, 'duration': duration,
        'originalDuration': audit['sourceDuration'],
        'originalAACPayloadIdentical': True, 'audio': sound,
        'distinctOneSecondPictureChecks': len(set(keyframes)),
        'limitations': ['Review draft at 540×960, not source 720×1280.',
                       'Not a pixel-perfect recreation; camera/style/action matching remains a visual review task.',
                       '64 continuous review windows are not 64 original hard cuts.']
    }
    target = MOVIE.with_suffix('.verification.json')
    target.write_text(json.dumps(report, indent=2) + '\n')
    print(json.dumps(report, indent=2))


if __name__ == '__main__':
    main()
