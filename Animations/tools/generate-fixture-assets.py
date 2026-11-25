#!/usr/bin/env python3
"""Explicit deterministic diagnostic fixture generation; no external input/downloads.

Only writes the two owned assets and their catalog. Does not create narration,
production approval, reference footage or final delivery media.
"""
import binascii
import hashlib
import io
import json
from pathlib import Path
import struct
import wave
import zlib

ROOT = Path(__file__).resolve().parents[1]


def fixtures():
    # RGB blocks with a contrasting center: technical color/scale target, not art.
    size = 96
    palette = [(23, 63, 95), (47, 158, 154), (244, 201, 93), (235, 102, 85)]
    rows = bytearray()
    for y in range(size):
        rows.append(0)  # PNG filter: none
        for x in range(size):
            color = palette[(x // 48) + 2 * (y // 48)]
            if 40 <= x < 56 and 40 <= y < 56:
                color = (245, 245, 245)
            rows.extend(color)

    def chunk(kind, data):
        return struct.pack('>I', len(data)) + kind + data + struct.pack('>I', binascii.crc32(kind + data) & 0xffffffff)

    png = (b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 2, 0, 0, 0))
           + chunk(b'IDAT', zlib.compress(bytes(rows), level=9)) + chunk(b'IEND', b''))
    # One-second mono PCM sync marker. Integer triangle clicks at 0 and .5 sec;
    # remaining samples are digital silence. Explicitly NOT speech or music.
    rate = 48000
    samples = bytearray()
    for i in range(rate):
        phase = i % (rate // 2)
        v = ((24 - abs((phase % 96) - 48)) * 200 * (480 - phase) // 480) if phase < 480 else 0
        samples.extend(struct.pack('<h', v))
    stream = io.BytesIO()
    with wave.open(stream, 'wb') as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(rate)
        f.writeframes(bytes(samples))
    return [('color-target', 'fixtures/color-target.png', 'image', png,
             'Decode/color/layout diagnostic only; no visual acceptance or reference likeness implied.'),
            ('sync-marker', 'fixtures/sync-marker.wav', 'audio', stream.getvalue(),
             'One-second sync/decode diagnostic with two short clicks; never label as narration or music.')]


def main():
    base = ROOT / 'assets'
    (base / 'fixtures').mkdir(parents=True, exist_ok=True)
    entries = []
    for id_, name, kind, data, purpose in fixtures():
        (base / name).write_bytes(data)
        entries.append(dict(id=id_, path=name, kind=kind, bytes=len(data), sha256=hashlib.sha256(data).hexdigest(),
                            purpose=purpose, source='tools/generate-fixture-assets.py (original procedural bytes; no external samples)',
                            rights=dict(status='cleared', license='UNLICENSED',
                                        basis='Project-authored geometric blocks/integer waveform; no imported third-party media or personal recording.',
                                        allowedUse='Repository-local diagnostics. No blanket redistribution license or human creative approval is granted.')))
    (base / 'catalog.json').write_text(json.dumps(dict(schemaVersion=1, assets=entries), indent=2) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()
