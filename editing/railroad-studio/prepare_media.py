"""Prepare ignored runtime audio/tool paths from the tracked reference video.
No narration generation, remixing, or audio re-encoding is performed.
"""
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import av
import imageio_ffmpeg

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parent.parent
OUT = REPO / 'output/railroad-remake'
SOURCE = REPO / "Why Perfect Railroads Don't Work.mp4"


def payload(path):
    sha, packets = hashlib.sha256(), 0
    with av.open(str(path)) as container:
        for packet in container.demux(audio=0):
            if packet.size:
                sha.update(bytes(packet))
                packets += 1
    return {'sha256': sha.hexdigest(), 'packets': packets}


def main():
    audit = json.loads((ROOT / 'source-audit.json').read_text())
    assert hashlib.sha256(SOURCE.read_bytes()).hexdigest() == audit['sourceSHA256']
    ffmpeg = os.environ.get('FFMPEG_PATH') or shutil.which('ffmpeg') or imageio_ffmpeg.get_ffmpeg_exe()
    local = REPO / '.cache/bin/ffmpeg'
    local.parent.mkdir(parents=True, exist_ok=True)
    if not local.exists():
        local.symlink_to(ffmpeg)
    audio = OUT / 'audio/railroad-original.m4a'
    audio.parent.mkdir(parents=True, exist_ok=True)
    if not audio.exists():
        subprocess.run([ffmpeg, '-hide_banner', '-loglevel', 'error', '-y', '-i', str(SOURCE),
                        '-map', '0:a:0', '-c:a', 'copy', str(audio)], check=True)
    copied = payload(audio)
    assert copied == audit['originalMixedAudio'], 'Original AAC payload changed'
    shutil.copyfile(ROOT / 'production/word-timings.json', audio.parent / 'reference-word-timings.json')
    print(json.dumps({'audio': str(audio.relative_to(REPO)), 'payloadIdentical': True,
                      'payload': copied, 'ffmpeg': str(local.relative_to(REPO))}, indent=2))


if __name__ == '__main__':
    main()
