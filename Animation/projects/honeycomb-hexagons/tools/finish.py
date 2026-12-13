#!/usr/bin/env python3
"""Mux the rendered pictures with delivery/mix.flac (voice-28 + SFX) and validate the delivery.

Voice clock == video clock (no atempo, no time map). From Animation/:
  FFMPEG_PATH=... .venv/bin/python projects/honeycomb-hexagons/tools/finish.py --width 1440
"""
import argparse, hashlib, json, math, os, re, shutil, subprocess
from pathlib import Path

P = Path(__file__).resolve().parents[1]
R = P.parents[2]
SLUG = 'honeycomb-hexagons'
FF = os.environ.get('FFMPEG_PATH') or shutil.which('ffmpeg')
if not FF:
    import imageio_ffmpeg; FF = imageio_ffmpeg.get_ffmpeg_exe()


def run(*args):
    p = subprocess.run([FF, '-hide_banner', *map(str, args)], capture_output=True, text=True)
    if p.returncode: raise RuntimeError(p.stderr)
    return p


def digest(p):
    with p.open('rb') as f: return hashlib.file_digest(f, 'sha256').hexdigest()


def picture_hash(p):
    return run('-v', 'error', '-i', p, '-map', '0:v:0', '-c', 'copy', '-f', 'hash', '-hash', 'sha256', '-').stdout.strip()


def main():
    ap = argparse.ArgumentParser(description='Mux a finished clean render with the VO + SFX mix and validate it.')
    ap.add_argument('--width', type=int, default=1080, help='1080 (1080p) or 1440 (2K)')
    W = ap.parse_args().width; Hh = W * 16 // 9; tag = '2k' if W == 1440 else f'{Hh}p'
    n = json.loads((P / 'narration.json').read_text())
    output = R / 'Animation/output' / SLUG
    clean = output / f'{SLUG}-clean-{tag}.mp4'
    trace = json.loads(clean.with_suffix('.camera.json').read_text())
    audit = json.loads(clean.with_suffix('.audit.json').read_text())
    if not audit['pass'] or audit['issues'] or audit['framing']: raise ValueError('Camera audit failed')
    expected_frames = n['frames']
    if len(trace) != expected_frames: raise ValueError(f'Incomplete rendered trace {len(trace)} != {expected_frames}')
    for i, f in enumerate(trace):
        if abs(f['time'] - min(i / n['fps'], n['duration'])) > 1e-4: raise ValueError('Non-contiguous camera trace')
        if not f['continuousTake'] or f['orbitController']: raise ValueError('Wrong camera rig')
        if not all(math.isfinite(v) for v in f['camera']): raise ValueError('Nonfinite pose')
    final = output / f'{SLUG}-{tag}.mp4'
    part = final.with_name(f'.{SLUG}-{tag}.part.mp4')
    mix = P / 'delivery/mix.flac'
    run('-y', '-v', 'error', '-i', clean, '-i', mix, '-map', '0:v:0', '-map', '1:a:0',
        '-filter:a', 'loudnorm=I=-16:TP=-1.5:LRA=9,aresample=48000', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k',
        '-t', str(expected_frames / n['fps']), '-movflags', '+faststart', '-metadata', 'title=' + n['title'], part)
    probe = run('-i', part, '-map', '0:v:0', '-map', '0:a:0', '-xerror', '-vf', 'blackdetect=d=0.1:pix_th=0.025', '-progress', 'pipe:1', '-f', 'null', '-')
    if int(re.findall(r'^frame=(\d+)$', probe.stdout, re.M)[-1]) != expected_frames: raise ValueError('Incorrect frame count')
    if f'{W}x{Hh}' not in probe.stderr or '24 fps' not in probe.stderr: raise ValueError('Wrong picture dimensions/rate')
    if '48000 Hz, mono' not in probe.stderr or 'Audio: aac' not in probe.stderr: raise ValueError('Wrong audio stream')
    if 'black_start:' in probe.stderr: raise ValueError('Unexpected black interval')
    if picture_hash(part) != picture_hash(clean): raise ValueError('Pictures changed in mux')
    measured = run('-i', part, '-vn', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=9:print_format=json', '-f', 'null', '-')
    levels = json.loads(re.findall(r'\{[^{}]*"input_i"[^{}]*\}', measured.stderr, re.S)[-1])
    if abs(float(levels['input_i']) + 16) > 1 or float(levels['input_tp']) > -.5: raise ValueError('Levels out of bounds')
    os.replace(part, final)
    times = [1, 3.5, 6.5, 9.5, 13, 16.8, 20, 23, 26, 30, 33.5, 38, 41.5, 46, 50, 53.6, 55.8, 59, 63.3, 65.5, 68.2, 71, 73.8, 77.5, 81, 84.4, 86.6, 87.2]
    for i, t in enumerate(times):
        run('-y', '-v', 'error', '-ss', t, '-i', final, '-frames:v', '1', '-vf', 'scale=270:480', output / f'final-review-{i:02d}.jpg')
    run('-y', '-v', 'error', '-pattern_type', 'glob', '-i', str(output / 'final-review-*.jpg'), '-vf', 'tile=7x4', '-frames:v', '1', output / 'final-contact-sheet.jpg')
    sources = [p for p in P.rglob('*') if p.is_file() and p.suffix in {'.js', '.mjs', '.py', '.html', '.txt', '.json'} and 'delivery' not in p.parts]
    manifest = {
        'file': final.name, 'sha256': digest(final), 'bytes': final.stat().st_size, 'title': n['title'],
        'durationSeconds': round(expected_frames / n['fps'], 5), 'frames': expected_frames, 'speed': 1.0,
        'speedNote': 'Voice-28 at its original speed (no atempo); the picture is authored on the voice clock.',
        'width': W, 'height': Hh, 'fps': 24, 'videoCodec': 'H.264', 'audioCodec': 'AAC mono 48kHz',
        'integratedLufs': float(levels['input_i']), 'truePeakDbtp': float(levels['input_tp']),
        'fullFileDecode': 'passed', 'unexpectedBlackIntervals': 0, 'pictureUnchangedDuringMux': True,
        'cameraAudit': audit, 'cameraTraceSha256': digest(clean.with_suffix('.camera.json')),
        'captions': {'count': len(n['captions']), 'style': '2-3 word cues, large Caption font, no background, spoken word tinted amber'},
        'sfx': json.loads((P / 'audio/sfx.json').read_text()),
        'reviewLimits': {'manualAudioListening': False, 'everyFramePerceptuallyReviewed': False},
        'sourceSha256': {str(p.relative_to(P)): digest(p) for p in sources},
        'voiceoverSha256': digest(P / 'delivery/voiceover.flac'),
    }
    final.with_suffix('.json').write_text(json.dumps(manifest, indent=2) + '\n')
    print('PASS', final.relative_to(R), f'{W}x{Hh}', expected_frames, 'frames', levels['input_i'], 'LUFS')


if __name__ == '__main__': main()
