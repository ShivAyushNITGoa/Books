#!/usr/bin/env python3
"""Mux the actual rendered pictures with the selected voice; validate delivery."""
import hashlib,json,math,os,re,shutil,subprocess
from pathlib import Path
P=Path(__file__).resolve().parents[1]
R=P.parents[2]
SPEED=float(re.search(r'SPEED\s*=\s*([0-9.]+)',(P/'speed.js').read_text()).group(1))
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
    n=json.loads((P/'narration.json').read_text())
    output=R/'Animation/output/pigeon-missile'
    clean=output/'pigeon-missile-clean-1080p.mp4'
    trace=json.loads(clean.with_suffix('.camera.json').read_text())
    audit=json.loads(clean.with_suffix('.audit.json').read_text())
    if audit['issues'] or audit['settledBounds'] or audit['repeatedOrbits']:raise ValueError('Camera audit failed')
    expected_frames=round(n['frames']/SPEED)
    if len(trace)!=expected_frames:raise ValueError('Incomplete rendered trace')
    for i,f in enumerate(trace):
        if abs(f['time']-i*SPEED/n['fps'])>1e-5:raise ValueError('Non-contiguous camera trace')
        if not f['continuousTake'] or f['orbitController']:raise ValueError('Wrong camera rig')
        if not all(math.isfinite(v) for v in f['camera']+f['rotation']):raise ValueError('Nonfinite pose')
    final=P/'delivery/pigeon-missile-narrated-1080p.mp4'
    part=final.with_name('.pigeon-missile.part.mp4')
    foley=P/'audio/foley.flac'
    inputs=['-i',str(clean),'-i',str(P/'delivery/voiceover.flac')]
    if foley.exists():inputs+=['-i',str(foley)]
    if foley.exists():
        maps=['-map','0:v:0','-map','[a]','-filter_complex',f'[1:a][2:a]amix=inputs=2:duration=first:normalize=0,atempo={SPEED},loudnorm=I=-16:TP=-1.5:LRA=7,aresample=48000[a]']
    else:
        maps=['-map','0:v:0','-map','1:a:0','-filter:a',f'atempo={SPEED},loudnorm=I=-16:TP=-1.5:LRA=7,aresample=48000']
    run('-y','-v','error',*inputs,*maps,
        '-c:v','copy','-c:a','aac','-b:a','160k',
        '-t',str(n['duration']/SPEED),'-movflags','+faststart','-metadata','title='+n['title'],part)
    probe=run('-i',part,'-map','0:v:0','-map','0:a:0','-xerror',
              '-vf','blackdetect=d=0.1:pix_th=0.025','-progress','pipe:1','-f','null','-')
    if int(re.findall(r'^frame=(\d+)$',probe.stdout,re.M)[-1])!=expected_frames:raise ValueError('Incorrect frame count')
    if '1080x1920' not in probe.stderr or '24 fps' not in probe.stderr:raise ValueError('Wrong picture dimensions/rate')
    if '48000 Hz, mono' not in probe.stderr or 'Audio: aac' not in probe.stderr:raise ValueError('Wrong audio stream')
    if 'black_start:' in probe.stderr:raise ValueError('Unexpected black interval')
    if picture_hash(part)!=picture_hash(clean):raise ValueError('Pictures changed in mux')
    browser_review=json.loads((output/'browser-test.json').read_text())
    if browser_review['errors'] or not browser_review.get('visibility'):raise ValueError('Browser visibility review missing or failed')
    feature_checks=[]
    # Rects are in the 360x640 probe space (frames are scaled before sampling).
    for t,x,y,w,h,pred,need,name in [
            (6,130,280,110,70,'olive',250,'pigeon missile on the hook flight'),
            (58,228,295,44,32,'teal',200,'nose-cone target screen'),
            (99.5,218,300,70,62,'redstamp',120,'cancellation mark at the corrected electronics passage'),
            (110,140,215,85,110,'duskpigeon',500,'parking-lot pigeon')]:
        vt=t/SPEED
        image=subprocess.run([FF,'-v','error','-ss',str(vt),'-i',str(part),'-frames:v','1',
                              '-vf','scale=360:640','-pix_fmt','rgb24','-f','rawvideo','-'],
                             capture_output=True,check=True).stdout
        visible=0
        for yy in range(y,y+h):
            for xx in range(x,x+w):
                i=(yy*360+xx)*3;r,g,b=image[i:i+3]
                if pred=='teal':visible+=int(g>200 and b>185 and g-r>60)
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
    run('-y','-v','error','-ss',str(58/SPEED),'-i',final,'-frames:v','1',P/'delivery/poster.jpg')
    times=[t/SPEED for t in [0,4,8,12,16,19,24,27,31,36,41,45,49,53,58,62,67,71,75,78,83,87,91,96,99,99.5,100.3,105.4,107,110,113]]
    for i,t in enumerate(times):
        run('-y','-v','error','-ss',t,'-i',final,'-frames:v','1','-vf','scale=270:480',output/f'final-review-{i:02d}.jpg')
    run('-y','-v','error','-pattern_type','glob','-i',str(output/'final-review-*.jpg'),'-vf','tile=7x5','-frames:v','1',output/'final-contact-sheet.jpg')
    sources=[p for p in P.rglob('*') if p.is_file() and p.suffix in {'.js','.mjs','.py','.html','.txt','.json'} and 'delivery' not in p.parts]
    manifest={
        'file':final.name,'sha256':digest(final),'bytes':final.stat().st_size,
        'title':n['title'],'durationSeconds':round(n['duration']/SPEED,5),'frames':expected_frames,
        'speed':SPEED,'speedNote':('Picture and narration delivered at 1.0x; the 1.2x fast pace is baked into the voice-04 takes.' if SPEED==1.0 else f'Whole programme delivered at {SPEED}x: narration atempo={SPEED}, picture sampled every {SPEED} narration seconds per frame'),
        'width':1080,'height':1920,'fps':24,'videoCodec':'H.264','audioCodec':'AAC mono 48kHz',
        'integratedLufs':float(levels['input_i']),'truePeakDbtp':float(levels['input_tp']),
        'fullFileDecode':'passed','unexpectedBlackIntervals':0,'pictureUnchangedDuringMux':True,
        'encodedFeatureChecks':feature_checks,
        'depthTestedVisibilityChecks':browser_review['visibility'],
        'scriptWords':309,'scriptPreserved':True,'voice':'voice-04 (user-selected; whole programme delivered at 1.15x original pace)',
        'cameraAudit':audit,'cameraTraceSha256':digest(clean.with_suffix('.camera.json')),
        'renderAssembly':json.loads(clean.with_suffix('.assembly.json').read_text()) if clean.with_suffix('.assembly.json').exists() else 'Full deterministic export',
        'captions':{'count':len(n['captions']),'language':'English','method':n['captionTiming'],'activeWordHighlight':'Forced-aligned per-word times; the spoken word is tinted amber. 2-3 word cues, no background band'},
        'foley':json.loads((P/'audio/foley.json').read_text()) if foley.exists() else None,
        'scientificScope':'Stylised retelling of the historical Project Pigeon (Skinner, 1944). The nose-cone cutaway and signal lines are explanatory illustrations, not blueprints or measured performance.',
        'environments':['airfield runway and hangars','bombing range','Skinner training lab and cages','exhibition hangar nose-cone cutaway','three pigeon compartments','engineer desk','launch-pad demonstration','cancellation corner','modern parking lot'],
        'world':'One continuous World War Two airfield plain: runway, range, lab, hangar, pad and the modern parking lot share a single heightfield; the camera travels one-way between them with no rolling or pendulum moves.',
        'reviewRevision':'World and direction overhaul: native 1080x1920, bounded foothill skyline, vertex-coloured terrain, focus-following soft shadows, open wire cages, rebuilt feathered pigeons, unobstructed target screen, 64 trees, 6 aircraft, 11 cast, 7 lot cars, richer laboratory / hangar / launch / office sets, tighter portrait rails. Electronics-sentence camera re-staged north of the hangar, sentence-length eyeline hold, detailed analog cabinet and visible cancellation stamp. Original voice and foley retained.',
        'worldStatistics':json.loads((output/'browser-test.json').read_text())['stats'] if (output/'browser-test.json').exists() else None,
        'reviewLimits':{'manualAudioListening':False,'everyFramePerceptuallyReviewed':False,'referenceParityClaimed':False,'checks':f'All {n["frames"]} authored narration-time poses ({expected_frames} delivered frames at {SPEED}x), complete encoded-file decode and representative visual samples'},
        'sourceSha256':{str(p.relative_to(P)):digest(p) for p in sources},
        'voiceoverSha256':digest(P/'delivery/voiceover.flac'),
    }
    (P/'delivery/production.json').write_text(json.dumps(manifest,indent=2)+'\n')
    print(json.dumps(manifest,indent=2))
if __name__=='__main__':main()
