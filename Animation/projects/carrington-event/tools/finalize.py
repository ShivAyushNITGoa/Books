#!/usr/bin/env python3
"""Publish only a completed, frozen-source, decoded landscape master.

Large evidence and mezzanines stay under ignored output/. The delivery copy
is atomically renamed after validation, never confused with a partial encode.
"""
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess

P=Path(__file__).resolve().parents[1]
A=P.parents[1]
OUT=A/'output/carrington-event'
D=P/'delivery'
FF=os.environ.get('FFMPEG_PATH',str(A/'node_modules/ffmpeg-static/ffmpeg'))

def run(args,check=True):
    p=subprocess.run([FF,'-hide_banner',*map(str,args)],capture_output=True)
    if check and p.returncode:raise RuntimeError(p.stderr.decode(errors='replace'))
    return p

def sha(p):
    h=hashlib.sha256()
    with Path(p).open('rb') as f:
        for b in iter(lambda:f.read(1024*1024),b''):h.update(b)
    return h.hexdigest()

def load(p):return json.loads(Path(p).read_text())

def main():
    n=load(P/'narration.json');stages=load(P/'direction/stages.json')
    source=load(OUT/'render-source.json')
    for name,digest in source.items():assert sha(P/name)==digest,f'Runtime changed during export: {name}'
    browser=load(OUT/'browser-check.json')
    assert not browser['errors'] and not browser['issues']
    assert len(browser['samples'])>=250 and len(browser['seekChecks'])==16
    tests=(OUT/'project-tests.log').read_text();kit=(OUT/'repository-tests.log').read_text();lock=(OUT/'lock.log').read_text()
    assert '# fail 0' in tests and '# pass 21' in tests
    assert '# fail 0' in kit and '# pass 52' in kit and 'LOCK OK' in lock
    telemetry=load(OUT/'carrington-picture.camera.json')
    assert len(telemetry)==n['frames']
    assert all(f['cameraSpeed']>.035 and f['native']==[1280,720] for f in telemetry)
    audit=load(OUT/'carrington-picture.audit.json')
    assert not audit['issues'] and 2<=audit['medianRatio']<=3
    picture=OUT/'carrington-picture.mp4';sound=OUT/'soundtrack.flac'
    assert picture.is_file() and sound.is_file()
    final=D/'carrington-event-narrated-landscape-720p.mp4';temp=OUT/'delivery-in-progress.mp4'
    # Preserve the CRF18 picture if it comfortably fits. Otherwise constrain
    # the published H.264 copy below GitHub's 100-MiB object limit. The native
    # resolution/fps and source-render quality do not change.
    video=['-c:v','copy'] if picture.stat().st_size<72_000_000 else [
        '-c:v','libx264','-preset','slow','-crf','20','-maxrate','2000k','-bufsize','4000k','-pix_fmt','yuv420p']
    run(['-y','-v','warning','-i',picture,'-i',sound,'-map','0:v:0','-map','1:a:0',*video,
         '-c:a','aac','-b:a','160k','-ar','48000','-ac','1','-t',n['duration'],'-movflags','+faststart',
         '-metadata',f"title={n['title']}",'-metadata','comment=Native landscape; historical reconstructions and conditional modern risks; conceptual scale',temp])
    assert temp.stat().st_size<100_000_000,'Published file exceeds GitHub delivery budget'
    probe=run(['-i',temp],False).stderr.decode(errors='replace');(OUT/'final-streams.txt').write_text(probe)
    for expected in ['1280x720','24 fps','Video: h264','Audio: aac','48000 Hz']:assert expected in probe,probe
    decoded=run(['-v','error','-xerror','-err_detect','explode','-i',temp,'-map','0:v:0','-map','0:a:0',
                 '-fps_mode','passthrough','-progress','pipe:1','-nostats','-f','null','-'])
    progress=decoded.stdout.decode();(OUT/'full-decode.log').write_text(progress)
    frames=int(re.findall(r'^frame=(\d+)$',progress,re.M)[-1]);assert frames==n['frames']
    dropped=int(re.findall(r'^drop_frames=(\d+)$',progress,re.M)[-1]);duplicated=int(re.findall(r'^dup_frames=(\d+)$',progress,re.M)[-1])
    assert dropped==duplicated==0
    md5=run(['-v','error','-i',temp,'-map','0:v:0','-an','-f','framemd5','-']).stdout.decode()
    (OUT/'decoded-frame-md5.txt').write_text(md5)
    hashes=[line.split(',')[-1].strip() for line in md5.splitlines() if not line.startswith('#') and ',' in line]
    exact_repeats=sum(a==b for a,b in zip(hashes,hashes[1:]));assert len(hashes)==n['frames']
    measured=run(['-i',temp,'-vn','-af','loudnorm=I=-16:TP=-1.5:LRA=7:print_format=json','-f','null','-']).stderr.decode()
    loudness=json.loads(measured[measured.rfind('{'):measured.rfind('}')+1]);assert -17.5<float(loudness['input_i'])<-14.5
    assert float(loudness['input_tp'])<-1
    for name,digest in source.items():assert sha(P/name)==digest,f'Source changed during delivery encode: {name}'
    temp.replace(final)
    review=OUT/'decoded-review';review.mkdir(exist_ok=True)
    times=sorted(set(round((s['start']+(s['end']-s['start'])*p)*24) for s in stages for p in [.12,.5,.88]))
    select='+'.join(f'eq(n,{i})' for i in times)
    run(['-y','-v','error','-i',final,'-vf',f"select='{select}'",'-fps_mode','passthrough','-frames:v',len(times),review/'%02d.png'])
    (review/'frames.json').write_text(json.dumps([{'frame':f,'seconds':f/24} for f in times],indent=2)+'\n')
    run(['-y','-v','error','-ss','18','-i',final,'-frames:v','1','-q:v','2',D/'poster.jpg'])
    report={
        'title':n['title'],'file':final.name,'bytes':final.stat().st_size,'sha256':sha(final),
        'video':{'codec':'H.264','output':[1280,720],'native3d':[1280,720],'nativeOverlay':[1280,720],
                 'aspect':'16:9','fps':24,'frames':frames,'duration':n['duration'],'pixelFormat':'yuv420p','colorspace':'BT.709',
                 'publishVideoOptions':video},
        'audio':{'codec':'AAC','sampleRate':48000,'channels':1,'integratedLUFS':float(loudness['input_i']),
                 'truePeakDBTP':float(loudness['input_tp']),'voice':'voice-04','selectedByUser':True,'takes':5,
                 'foleyEvents':len(load(P/'audio/foley.json')['events']),'music':False,'mixSha256':sha(sound)},
        'captions':{'cues':len(n['captions']),'burnedIn':True,'sidecar':'captions.srt','timing':n['captionTiming']},
        'checks':{'fullAudioVideoDecode':'PASS','decodedFrames':frames,'encoderDuplicated':duplicated,'encoderDropped':dropped,
                  'exactAdjacentDecodedRepeats':exact_repeats,'projectTests':21,'kitTests':52,'strictLock':lock.strip(),
                  'browserSamples':len(browser['samples']),'seekChecks':16,'browserErrors':browser['errors'],
                  'browserIssues':browser['issues'],'browserWarnings':browser['warnings'],'decodedReviewFrames':len(times)},
        'camera':audit,'sourceSha256':source,
        'limits':['Explanatory connected stages, not literal shared geographic/astronomical scale',
                  'Faster scene-unit median is not uniform screen-space velocity at all scene scales',
                  'Camera-point and actor/table envelopes are tested; not universal full-mesh collision certification',
                  'Caption alignment is pause-constrained and word-weighted, not phonetic forced alignment',
                  'No full manual audio listening or every-frame native-resolution visual-approval claim',
                  'Hypothetical modern effects remain conditional; this is not a solar/grid simulation',
                  'Technical validation does not establish user aesthetic approval']}
    (D/'QA.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report,indent=2))

if __name__=='__main__':main()
