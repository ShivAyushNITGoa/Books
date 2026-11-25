#!/usr/bin/env python3
"""Synthetic in-memory probes only; no source media, model, or ffmpeg execution."""
import ast
import contextlib
import importlib.util
import io
import json
import math
from pathlib import Path
import runpy
import subprocess
import sys
import tempfile
from unittest.mock import patch

sys.dont_write_bytecode = True
import numpy as np
from PIL import Image
HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent / 'external/3d-video-studio'
sys.path[:0] = [str(ROOT / 'engine/audio'), str(ROOT / 'tools')]
import dsp
import sfx_lib
import score
import mix
import vidmetrics as vm
import compare_video


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod

words = load('words', ROOT / 'kit/words.py')
results = {'environment': {'numpy': np.__version__}, 'sounds': [], 'profiles': [], 'observations': {}}
for name, (_, _, kind) in sfx_lib.SOUNDS.items():
    try:
        x = sfx_lib.render(name, seed=42, dur=3 if kind == 'bed' else None)
        assert x.ndim == 2 and x.shape[0] == 2 and x.shape[1] > 0
        assert np.isfinite(x).all()
        results['sounds'].append({'name': name, 'kind': kind, 'passed': True, 'samples': x.shape[1]})
    except Exception as e:
        results['sounds'].append({'name': name, 'kind': kind, 'passed': False, 'error': repr(e)})
for mood in ['day', 'night', 'rain']:
    x = score.score(4, [(0, 4, mood)], stops=[2], tag=3, seed=7)
    assert x.shape == (2, dsp.ns(4)) and np.isfinite(x).all()
results['scoreFinite'] = ['day', 'night', 'rain']
# Boundary words unmatched by ASR can be assigned beyond the source duration.
heard = [('hello', .1)]
aligned = words.align(heard, ['hello', 'extra', 'tail', 'words'])
total = .4
# Run the real main/output writer, replacing only decoding and ASR.
with tempfile.TemporaryDirectory() as td:
    voice = Path(td) / 'voice.wav'
    script = Path(td) / 'script.json'
    script.write_text(json.dumps(['hello extra tail words']))
    with patch.object(sys,'argv',['words.py',str(voice),str(script)]), patch.object(words,'read_audio',lambda p:np.zeros(int(total*words.RATE))), patch.object(words,'hear',lambda a:heard), contextlib.redirect_stdout(io.StringIO()):
        words.main()
    out = json.loads(voice.with_suffix('.words.json').read_text())
results['observations']['unmatchedTail'] = {'audioDuration': total, 'words': out, 'invalidIntervals': [x for x in out if x['e'] <= x['s'] or x['e'] > total]}
assert results['observations']['unmatchedTail']['invalidIntervals']
# Leading interpolation also can put consecutive words at exactly zero.
results['observations']['unmatchedHead'] = words.align([('last', .1)], ['first', 'middle', 'last'])
# Limiter actual sampled/oversampled peak after its gain smoothing.
peaks = []
for kind in ['impulse', 'sine', 'noise']:
    n = dsp.ns(.5)
    x = np.zeros((2,n))
    if kind == 'impulse': x[:,n//2] = 5
    elif kind == 'sine': x[:] = 2*np.sin(2*np.pi*1000*np.arange(n)/dsp.SR)
    else: x[:] = np.random.default_rng(1).standard_normal((2,n))*1.5
    y, g = mix.limiter(x)
    peaks.append({'kind':kind, 'outputTruePeakDb':float(dsp.true_peak(y)), 'requestedCeilingDb':mix.CEIL, 'finite': bool(np.isfinite(y).all())})
results['observations']['limiter'] = peaks
# Stored profiles: all arrays/setups structurally checked and summary recomputed.
for name in ['cashier','dashcam']:
    p, raw = vm.load_profile(str(ROOT / 'story/examples' / name))
    n = raw['n']; arrays = {k:len(v) for k,v in raw['perframe'].items()}
    assert all(v == n for v in arrays.values())
    assert raw['setups'][0]['a']==0 and raw['setups'][-1]['b']==n
    assert all(a['b']==b['a'] for a,b in zip(raw['setups'],raw['setups'][1:]))
    summary = vm.summarize(raw,p['acts'])
    delta = {k: {'stored':p['summary'].get(k),'recomputed':summary[k]} for k in ['duration','n_setups','dead_still_s','diff_median'] if p['summary'].get(k)!=summary[k]}
    assert not delta, delta
    results['profiles'].append({'name':name,'frames':n,'fps':raw['info']['fps'],'arrays':len(arrays),'setups':len(raw['setups']),'summaryDifferences':delta})
# Comparison omissions: removing dissolves produces no corresponding judgement row.
import copy
ref_profile, ref_raw = vm.load_profile(str(ROOT/'story/examples/dashcam'))
ref_summary = vm.summarize(ref_raw, ref_profile['acts'])
ours = copy.deepcopy(ref_summary)
ours['dissolves'] = []
ours['caption']['h'] = None
rows = compare_video.judge(ref_summary, ours, ref_profile['words'], ref_profile['words'], [x['frames'] for x in ref_summary['dissolves']], False)
results['observations']['comparisonOmissions'] = {'referenceDissolves':len(ref_summary['dissolves']), 'ourDissolves':0, 'dissolveRows':[list(r) for r in rows if 'dissolve' in r[0]], 'captionRows':[list(r) for r in rows if 'caption' in r[0]]}
assert not results['observations']['comparisonOmissions']['dissolveRows']
assert results['observations']['comparisonOmissions']['captionRows'][0][3]=='WARN'
# FPS convention: production summarize uses FPS=30 even if probe info reports 60.
n=60
pf={k:np.ones(n,dtype=np.float32) for k in ['diff','tx','ty','zoom','roll','resid','col','sat','lum','edge']}
raw={'n':n,'info':{'fps':60},'perframe':pf,'transitions':[],'setups':[{'a':0,'b':n,'n':1,'in':{'kind':'start'}}],'samples':[],'loudness':{}}
s=vm.summarize(raw)
results['observations']['fpsConvention']={'inputFrames':60,'inputFps':60,'expectedSeconds':1,'reportedSeconds':s['duration']}
assert s['duration']==2
# Known-blend + black/frozen synthetic QA input: does the CLI actually exit nonzero?
fake_video=np.zeros((20,320,180,3),np.uint8)
probe={'streams':[{'codec_type':'video','width':1080,'height':1920,'r_frame_rate':'30/1','nb_frames':'20'}], 'format':{'duration':'0.6666667'}}
def fake_run(args, **kwargs):
    if args[0]=='ffprobe': return subprocess.CompletedProcess(args,0,stdout=json.dumps(probe),stderr='')
    assert args[0]=='ffmpeg'
    return subprocess.CompletedProcess(args,0,stdout=fake_video.tobytes(),stderr=b'')
blend={'f':8,'t':8/30,'frames':1,'alpha':[.5]}
with tempfile.TemporaryDirectory() as td, patch.object(sys,'argv',['video_qa.py','synthetic.mp4',td]), patch.object(subprocess,'run',fake_run), patch.object(Image.Image,'save',lambda *a,**k:None), patch.object(np,'savez',lambda *a,**k:None), patch.object(vm,'detect_blends',lambda *a,**k:[blend]):
    log=io.StringIO(); status=0
    with contextlib.redirect_stdout(log):
        try:runpy.run_path(str(ROOT/'tools/video_qa.py'),run_name='__main__')
        except SystemExit as e:status=e.code
    output=log.getvalue()
    results['observations']['videoQaExit']={'exitCode':status,'failLinePrinted':'FAIL blended frame' in output,'blackReported':'black [0, 1' in output,'terminalFreezeDetected':'frozen spans >=12f []' not in output,'summary':output.splitlines()[:5]}
    assert status==0 and 'FAIL blended frame' in output
# Pure synthetic cut detection positive control, without codecs or actual media.
a=np.zeros((20,320,180,3),np.uint8);a[10:]=255
trans,_=vm.detect_transitions(a)
results['observations']['syntheticCut']=[{k:v for k,v in t.items() if k in ['kind','f','shot','t']} for t in trans]
assert any(t['kind']=='cut' and t['shot']==10 for t in trans)
(HERE/'python-probes.json').write_text(json.dumps(results,indent=2,default=lambda x:float(x))+'\n')
assert all(x['passed'] for x in results['sounds']), [x for x in results['sounds'] if not x['passed']]
assert all(x['finite'] for x in peaks)
print(json.dumps({'soundPasses':sum(x['passed'] for x in results['sounds']),'soundFailures':[x for x in results['sounds'] if not x['passed']],'profiles':results['profiles'],'observations':results['observations']},indent=2))
