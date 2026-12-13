#!/usr/bin/env python3
"""Mux the actual rendered pictures with the selected voice; validate delivery."""
import argparse,hashlib,json,math,os,re,shutil,subprocess
from pathlib import Path
P=Path(__file__).resolve().parents[1]
R=P.parents[2]
# Voice at original speed; the picture is reached through the video->authored time map.
WARP=json.loads((P/'audio/timewarp.json').read_text())
_K=WARP['knots']
def _lerp(x,a,b):
    if x<=_K[0][a]:return _K[0][b]
    for k0,k1 in zip(_K,_K[1:]):
        if x<=k1[a]:return k0[b]+(x-k0[a])*(k1[b]-k0[b])/(k1[a]-k0[a])
    return _K[-1][b]
to_narration=lambda v:_lerp(v,0,1)
to_video=lambda a:_lerp(a,1,0)
FF=os.environ.get('FFMPEG_PATH') or shutil.which('ffmpeg') or str(R/'psychology-of-human-attraction/node_modules/ffmpeg-static/ffmpeg')
def run(*args):
    p=subprocess.run([FF,'-hide_banner',*map(str,args)],capture_output=True,text=True)
    if p.returncode:raise RuntimeError(p.stderr)
    return p

def digest(p):
    with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()

def picture_hash(p):
    return run('-v','error','-i',p,'-map','0:v:0','-c','copy','-f','hash','-hash','sha256','-').stdout.strip()

def main():
    ap=argparse.ArgumentParser(description='Mux a finished clean render with the VO + SFX mix and validate it.')
    ap.add_argument('--width',type=int,default=1080,help='1080 (delivery/ 1080p) or 1440 (2K, output/)')
    W=ap.parse_args().width;Hh=W*16//9;tag='2k' if W==1440 else f'{Hh}p'
    n=json.loads((P/'narration.json').read_text())
    output=R/'Animation/output/pigeon-missile'
    clean=output/f'pigeon-missile-clean-{tag}.mp4'
    trace=json.loads(clean.with_suffix('.camera.json').read_text())
    audit=json.loads(clean.with_suffix('.audit.json').read_text())
    if audit['issues'] or audit['settledBounds'] or audit['repeatedOrbits']:raise ValueError('Camera audit failed')
    expected_frames=WARP['videoFrames']
    if len(trace)!=expected_frames:raise ValueError('Incomplete rendered trace')
    for i,f in enumerate(trace):
        if abs(f['time']-to_narration(i/n['fps']))>1e-4:raise ValueError('Non-contiguous camera trace')
        if not f['continuousTake'] or f['orbitController']:raise ValueError('Wrong camera rig')
        if not all(math.isfinite(v) for v in f['camera']+f['rotation']):raise ValueError('Nonfinite pose')
    final=P/'delivery/pigeon-missile-narrated-1080p.mp4' if W==1080 else output/f'pigeon-missile-{tag}.mp4'
    part=final.with_name(f'.pigeon-missile-{tag}.part.mp4')
    # delivery/mix.flac = voice-28 + picture-locked SFX (tools/add_sfx.py); the bare VO is the fallback.
    mix=P/'delivery/mix.flac'
    audio=mix if mix.exists() else P/'delivery/voiceover-natural.flac'
    inputs=['-i',str(clean),'-i',str(audio)]
    maps=['-map','0:v:0','-map','1:a:0','-filter:a','loudnorm=I=-16:TP=-1.5:LRA=7,aresample=48000']
    run('-y','-v','error',*inputs,*maps,
        '-c:v','copy','-c:a','aac','-b:a','160k',
        '-t',str(WARP['videoDuration']),'-movflags','+faststart','-metadata','title='+n['title'],part)
    probe=run('-i',part,'-map','0:v:0','-map','0:a:0','-xerror',
              '-vf','blackdetect=d=0.1:pix_th=0.025','-progress','pipe:1','-f','null','-')
    if int(re.findall(r'^frame=(\d+)$',probe.stdout,re.M)[-1])!=expected_frames:raise ValueError('Incorrect frame count')
    if f'{W}x{Hh}' not in probe.stderr or '24 fps' not in probe.stderr:raise ValueError('Wrong picture dimensions/rate')
    if '48000 Hz, mono' not in probe.stderr or 'Audio: aac' not in probe.stderr:raise ValueError('Wrong audio stream')
    if 'black_start:' in probe.stderr:raise ValueError('Unexpected black interval')
    if picture_hash(part)!=picture_hash(clean):raise ValueError('Pictures changed in mux')
    browser_review=json.loads((output/'browser-test.json').read_text())
    if browser_review['errors'] or not browser_review.get('visibility'):raise ValueError('Browser visibility review missing or failed')
    feature_checks=[]
    # Rects are in the 360x640 probe space (frames are scaled before sampling).
    for t,x,y,w,h,pred,need,name in [
            # Rev 6 composition (authored s): the hook flight is at 8 s (6 s is now the messenger loft),
            # the pecked screen fills the right of frame at 58 s, the CANCELLED stamp sits on the desk at 99.5 s.
            (8,10,295,225,125,'olive',250,'pigeon missile on the hook flight'),
            (58,265,70,80,130,'sea',2000,'nose-cone target screen (lens image being pecked)'),
            (99.5,248,515,60,24,'redstamp',120,"CANCELLED stamp on the director's desk"),
            (110,140,215,85,110,'duskpigeon',500,'parking-lot pigeon')]:
        vt=to_video(t)
        image=subprocess.run([FF,'-v','error','-ss',str(vt),'-i',str(part),'-frames:v','1',
                              '-vf','scale=360:640','-pix_fmt','rgb24','-f','rawvideo','-'],
                             capture_output=True,check=True).stdout
        visible=0
        for yy in range(y,y+h):
            for xx in range(x,x+w):
                i=(yy*360+xx)*3;r,g,b=image[i:i+3]
                if pred=='teal':visible+=int(g>200 and b>185 and g-r>60)
                elif pred=='sea':visible+=int(b>90 and g>70 and b>r+50 and g>r+40)
                elif pred=='redstamp':visible+=int(r>110 and r>g*1.4 and r>b*1.4)
                elif pred=='olive':
                    gb,gr=g-b,g-r
                    visible+=int(r+g+b<500 and 15<gb<55 and 4<gr<48 and r>50)
                else:
                    rb,rg=r-b,r-g
                    visible+=int(28<rb<95 and 10<rg<55 and 95<r<205)
        if visible<=need:raise ValueError(f'Encoded feature occluded at {t}s: {visible} pixels ({name})')
        feature_checks.append({'time':t,'feature':name,'visibleFeaturePixels':visible,'passed':True})
    measured=run('-i',part,'-vn','-af','loudnorm=I=-16:TP=-1.5:LRA=7:print_format=json','-f','null','-')
    levels=json.loads(re.findall(r'\{[^{}]*"input_i"[^{}]*\}',measured.stderr,re.S)[-1])
    if abs(float(levels['input_i'])+16)>1 or float(levels['input_tp'])>-.5:raise ValueError('Voice levels out of bounds')
    os.replace(part,final)
    run('-y','-v','error','-ss',str(to_video(58)),'-i',final,'-frames:v','1',P/'delivery/poster.jpg')
    times=[to_video(t) for t in [0,4,8,12,16,19,24,27,31,36,41,45,49,53,58,62,67,71,75,78,83,87,91,96,99,99.5,100.3,105.4,107,110,113]]
    for i,t in enumerate(times):
        run('-y','-v','error','-ss',t,'-i',final,'-frames:v','1','-vf','scale=270:480',output/f'final-review-{i:02d}.jpg')
    run('-y','-v','error','-pattern_type','glob','-i',str(output/'final-review-*.jpg'),'-vf','tile=7x5','-frames:v','1',output/'final-contact-sheet.jpg')
    sources=[p for p in P.rglob('*') if p.is_file() and p.suffix in {'.js','.mjs','.py','.html','.txt','.json'} and 'delivery' not in p.parts]
    manifest={
        'file':final.name,'sha256':digest(final),'bytes':final.stat().st_size,
        'title':n['title'],'durationSeconds':round(WARP['videoDuration'],5),'frames':expected_frames,
        'speed':1.0,'speedNote':'Voice-28 at its original speed (no atempo). The picture is authored on the narration clock and sampled through audio/timewarp.json, so each word still lands on its beat.',
        'width':W,'height':Hh,'fps':24,'videoCodec':'H.264','audioCodec':'AAC mono 48kHz',
        'integratedLufs':float(levels['input_i']),'truePeakDbtp':float(levels['input_tp']),
        'fullFileDecode':'passed','unexpectedBlackIntervals':0,'pictureUnchangedDuringMux':True,
        'encodedFeatureChecks':feature_checks,
        'depthTestedVisibilityChecks':browser_review['visibility'],
        'scriptWords':309,'scriptPreserved':True,'voice':'voice-28 (user-selected male narration) at its original speed',
        'cameraAudit':audit,'cameraTraceSha256':digest(clean.with_suffix('.camera.json')),
        'renderAssembly':json.loads(clean.with_suffix('.assembly.json').read_text()) if clean.with_suffix('.assembly.json').exists() else 'Full deterministic export',
        'captions':{'count':len(n['captions']),'language':'English','method':n['captionTiming'],'activeWordHighlight':'Forced-aligned per-word times; the spoken word is tinted amber. 2-3 word cues, no background band'},
        'audio':str(audio.relative_to(P)),'sfx':json.loads((P/'audio/sfx.json').read_text()) if mix.exists() else None,
        'scientificScope':'Stylised retelling of the historical Project Pigeon (Skinner, 1944). The nose-cone cutaway and signal lines are explanatory illustrations, not blueprints or measured performance.',
        'environments':['airfield runway and hangars','bombing range','Skinner training lab and cages','exhibition hangar nose-cone cutaway','three pigeon compartments','engineer desk','launch-pad demonstration','cancellation corner','modern parking lot'],
        'world':'One continuous World War Two airfield plain: runway, range, lab, hangar, pad and the modern parking lot share a single heightfield; the camera travels one-way between them with no rolling or pendulum moves.',
        'reviewRevision':'Redesign rev 4: narration-following continuous world, rev-3 camera with the 42-45 s / 89-92 s / 97.5 s fixes, detailed three-bird guidance hook (lens image on each screen, peck-driven fins, gust corrections, booster jettison then pecked glide), picture-locked procedural SFX under voice-28.',
        'worldStatistics':json.loads((output/'browser-test.json').read_text())['stats'] if (output/'browser-test.json').exists() else None,
        'reviewLimits':{'manualAudioListening':False,'everyFramePerceptuallyReviewed':False,'referenceParityClaimed':False,'checks':f'All {n["frames"]} authored narration-time poses ({expected_frames} delivered frames via the time map), complete encoded-file decode and representative visual samples'},
        'sourceSha256':{str(p.relative_to(P)):digest(p) for p in sources},
        'voiceoverSha256':digest(P/'delivery/voiceover-natural.flac'),'timewarp':WARP['takes'],
    }
    (P/'delivery/production.json' if W==1080 else final.with_suffix('.json')).write_text(json.dumps(manifest,indent=2)+'\n')
    print(json.dumps(manifest,indent=2))
if __name__=='__main__':main()
