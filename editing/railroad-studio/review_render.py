"""Build source-vs-export evidence at every one of the 64 review windows.
This records actual exported frames/PTS; it never copies source pictures into the movie.
Semantic/fidelity notes are maintained separately and are not inferred from image hashes.
"""
from pathlib import Path
import bisect
import hashlib
import json
import zipfile
import av
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parent.parent
OUT = REPO / 'output/railroad-remake'
MOVIE = OUT / 'railroad-reconstruction.mp4'
SOURCE = REPO / "Why Perfect Railroads Don't Work.mp4"
EVIDENCE = OUT / 'render-review'


def samples(path, requests):
    result = []
    previous = None
    target = 0
    with av.open(str(path)) as container:
        for frame in container.decode(video=0):
            pts = float(frame.pts * frame.time_base)
            while target < len(requests) and pts > requests[target] + 1e-8:
                chosen = previous if previous is not None else frame
                image = chosen.to_image().resize((180, 320), Image.Resampling.LANCZOS)
                result.append((float(chosen.pts * chosen.time_base), image))
                target += 1
            previous = frame
            if target == len(requests):
                break
        while target < len(requests):
            result.append((float(previous.pts * previous.time_base), previous.to_image().resize((180, 320))))
            target += 1
    return result


def main():
    EVIDENCE.mkdir(parents=True, exist_ok=True)
    plan = json.loads((ROOT / 'scene-plan.json').read_text())
    verification = json.loads(MOVIE.with_suffix('.verification.json').read_text())
    windows = [{**w, 'beat': s['id'], 'title': s['title'], 'sourceObservation': s['observedAction']}
               for s in plan['scenes'] for w in s['reviewWindows']]
    requests = [(w['start'] + w['end']) / 2 for w in windows]
    original, rendered = samples(SOURCE, requests), samples(MOVIE, requests)
    try:
        font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
    except OSError:
        font = ImageFont.load_default()
    for page in range(8):
        sheet = Image.new('RGB', (760, 1500), '#101a20')
        draw = ImageDraw.Draw(sheet)
        for slot in range(8):
            i = page * 8 + slot
            w = windows[i]
            x, y = (slot % 2) * 380, (slot // 2) * 375
            draw.text((x+7, y+5), f"{w['id']} | {w['beat']} | {requests[i]:.3f}s", fill='#e6c889', font=font)
            draw.text((x+7, y+25), 'ORIGINAL REFERENCE', fill='#b8c9d1', font=font)
            draw.text((x+197, y+25), 'NEW RENDERED DRAFT', fill='#e6c889', font=font)
            sheet.paste(original[i][1], (x+5, y+46))
            sheet.paste(rendered[i][1], (x+195, y+46))
            assert 0 <= requests[i]-original[i][0] < 1/30+.002
            assert 0 <= requests[i]-rendered[i][0] < 1/30+.002
            w.update({'requestedTime': requests[i], 'sourcePTS': original[i][0],
                      'renderPTS': rendered[i][0], 'sheet': f'review-{page+1:02}.jpg'})
        sheet.save(EVIDENCE / f'review-{page+1:02}.jpg', quality=94)
    with av.open(str(MOVIE)) as container:
        next(container.decode(video=0)).to_image().save(EVIDENCE / 'poster.jpg', quality=94)
    notes_path = ROOT / 'review-notes.json'
    notes = json.loads(notes_path.read_text()) if notes_path.exists() else {}
    report = {'scope': 'Actual full exported draft compared with original reference; no artistic approval',
              'movieSHA256': hashlib.sha256(MOVIE.read_bytes()).hexdigest(),
              'verification': verification, 'reviewWindows': windows,
              'notes': notes, 'visualApproval': False}
    (EVIDENCE / 'comparison.json').write_text(json.dumps(report, indent=2)+'\n')
    with zipfile.ZipFile(OUT / 'railroad-review-sheets.zip', 'w', zipfile.ZIP_DEFLATED) as archive:
        def add(file, name):
            entry = zipfile.ZipInfo(name, date_time=(1980, 1, 1, 0, 0, 0))
            entry.compress_type = zipfile.ZIP_DEFLATED
            archive.writestr(entry, file.read_bytes())
        for file in sorted(EVIDENCE.glob('review-*.jpg')):
            add(file, file.name)
        add(EVIDENCE / 'comparison.json', 'comparison.json')
        add(EVIDENCE / 'poster.jpg', 'poster.jpg')
    lines = ['# Full rendered railroad review', '',
             '**Delivery:** full exported review draft, not an exact or approved recreation.', '',
             '## Verified media facts', '',
             f"- Render: {verification['width']}×{verification['height']}, {verification['frames']} frames, 30 fps, {verification['duration']:.6f} seconds.",
             f"- Original mixed AAC: all {verification['audio']['packets']} packet payloads are byte-identical.",
             f"- AAC payload SHA-256: `{verification['audio']['sha256']}`.",
             f"- MP4 SHA-256: `{report['movieSHA256']}`.",
             '- Every video frame decoded successfully with increasing PTS; no blank one-second checkpoints.',
             '- Eight chronological sheets compare actual source/export frames at all 64 window midpoints.',
             '- Source is 720×1280/30 fps. The export is a 540×960 review copy, not source resolution.', '',
             '## Limits and visual findings', '',
             'Technical verification proves delivery integrity, not source likeness. The opening uses an articulated mesh repair; later characters still use graphic artwork rigs. Exact lens, action, staging, texture and dissolve matching remain incomplete. No proposed pixel-overlay tolerance has been certified.', '',
             'The full sequence was enabled for review at the user’s explicit request after the earlier opening-only repair. This does not change the rejected/unapproved artistic status.', '',
             'The user requested the full rendered movie in GitHub. Release-asset upload failed, so a single verified delivery bundle is tracked under `editing/railroad-studio/delivery/` as an explicit exception; all intermediate frames/caches remain ignored. See `publication.json` for the movie link and SHA-256 values.', '',
             'Live preview: `/` plays the finished MP4, `/render-review` displays comparison sheets, `/reference` retains the original sequential analysis, and `/reconstruction` is the deterministic 3D editor.', '',
             '## Per-beat source comparison', '']
    for scene in plan['scenes']:
        note = notes.get(scene['id'], 'Visual comparison pending; do not interpret technical coverage as a fidelity pass.')
        lines += [f"### {scene['number']:02}. {scene['title']} — {scene['start']:.2f}–{scene['end']:.2f}s", '',
                  f"**Source observation:** {scene['observedAction']}", '', f'**Rendered-draft review:** {note}', '']
    lines += ['## All 64 sampled review windows', '',
              'The timestamps below come from decoded source/export frames, not filenames or assumed frame indices. Each image is held from the latest picture at or before the requested midpoint. The source 60-Hz inspection manifest separately discloses sample-held 30-fps pictures.', '',
              '| Window | Beat | Interval (s) | Source PTS | Render PTS | Sheet |',
              '|---|---|---:|---:|---:|---|']
    for w in windows:
        lines.append(f"| {w['id']} | {w['beat']} | {w['start']:.3f}–{w['end']:.3f} | {w['sourcePTS']:.6f} | {w['renderPTS']:.6f} | {w['sheet']} |")
    (ROOT / 'RENDER_REVIEW.md').write_text('\n'.join(lines)+'\n')
    print(json.dumps({'windows': len(windows), 'sheets': 8, 'movieSHA256': report['movieSHA256'],
                      'notes': len(notes), 'visualApproval': False}, indent=2))


if __name__ == '__main__':
    main()
