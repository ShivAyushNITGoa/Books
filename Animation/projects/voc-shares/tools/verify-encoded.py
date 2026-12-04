"""Decode the complete native MP4, audit PTS/pixels/audio, retain review stills.
Run only after tools/render.mjs succeeds. Never mistakes source checks for file QA.
"""
from pathlib import Path
import argparse,bisect,hashlib,json,math,subprocess
import av,numpy as np,imageio_ffmpeg
from PIL import Image,ImageDraw
P=Path(__file__).resolve().parents[1];A=P.parents[1];O=A/'output/voc-shares/review05';O.mkdir(parents=True,exist_ok=True)
parser=argparse.ArgumentParser();parser.add_argument('file',type=Path);args=parser.parse_args();file=args.file.resolve();meta=json.loads(file.with_suffix('.json').read_text());n=json.loads((P/'narration.json').read_text());story=json.loads((P/'storyboard.json').read_text());fps=24;expected=math.ceil(n['duration']*fps);assert meta['fullFilm'] and meta['revision']==5 and meta['frames']==expected
assert hashlib.sha256(file.read_bytes()).hexdigest()==meta['sha256']
for folder in ['encoded-frames','encoded-details','encoded-atlases']:(O/folder).mkdir(exist_ok=True)
starts=[s['start'] for s in story['shots']];targets={}
for s in story['shots']:
 for tag,t in [('in',s['start']+.04),('mid',(s['start']+s['end'])/2),('out',s['end']-.04)]:targets.setdefault(min(expected-1,max(0,round(t*fps))),[]).append(f"{s['id']}-{s['scene']}-{tag}.png")
with av.open(str(file)) as container:
 video=container.streams.video[0];audio=container.streams.audio[0]
 streams={'video':{'codec':video.codec_context.name,'width':video.width,'height':video.height,'fps':str(video.average_rate),'declaredFrames':video.frames,'duration':float(video.duration*video.time_base)},'audio':{'codec':audio.codec_context.name,'sampleRate':audio.codec_context.sample_rate,'channels':audio.codec_context.channels,'duration':float(audio.duration*audio.time_base)}}
 assert (video.width,video.height)==(1440,2560) and video.average_rate==24 and audio.codec_context.sample_rate==48000
 probes=[];prior=None;priorRun=None;repeat=0;maxRepeat=0;maxPtsError=0;issues=[];runByShot={s['id']:s['run'] for s in story['shots']}
 for i,frame in enumerate(container.decode(video=0)):
  t=float(frame.time);maxPtsError=max(maxPtsError,abs(t-i/fps));shot=story['shots'][max(0,bisect.bisect_right(starts,t)-1)];run=shot['run'];im=frame.to_image();thumb=im.resize((90,160),Image.Resampling.BILINEAR);arr=np.asarray(thumb,dtype=np.float32);mean=float(arr.mean());std=float(arr.mean(axis=2).std());delta=float(np.abs(arr[:125]-prior[:125]).mean()) if prior is not None else 0;same=priorRun==run;repeat=repeat+1 if same and delta<.001 else 0;maxRepeat=max(maxRepeat,repeat)
  if mean<8 or std<4:issues.append({'frame':i,'issue':'blank/flat decoded picture'})
  if i and same and delta>40 and not(shot['transition']=='chapter-dissolve' and t<shot['start']+.22):issues.append({'frame':i,'issue':'unexpected large within-run decoded jump','delta':delta})
  probes.append({'frame':i,'time':t,'scene':shot['scene'],'run':run,'mean':mean,'std':std,'pixelDelta':delta,'sameRun':same});thumb.save(O/f'encoded-frames/{i:04}.jpg',quality=85)
  for name in targets.get(i,[]):im.save(O/'encoded-details'/name)
  if i==14:im.save(O/'encoded-poster.jpg',quality=94)
  prior=arr;priorRun=run
 assert len(probes)==expected,(len(probes),expected)
 assert maxPtsError<.0001,maxPtsError
 assert maxRepeat<48,maxRepeat
 assert not issues,issues
ff=imageio_ffmpeg.get_ffmpeg_exe()
def samples(path):
 raw=subprocess.check_output([ff,'-v','error','-i',str(path),'-vn','-ac','1','-ar','4000','-f','f32le','pipe:1']);return np.frombuffer(raw,dtype='<f4')
src=samples(P/n['losslessMix']);dst=samples(file);sync=[]
for second in [5,40,75,112]:
 a=int(second*4000);x=src[a:a+20000].astype(np.float64);best=None
 for lag in range(-100,101):
  y=dst[a+lag:a+lag+len(x)].astype(np.float64)
  score=float(np.dot(x,y)/(math.sqrt(float(np.dot(x,x)*np.dot(y,y)))+1e-15))
  if best is None or score>best['correlation']:best={'nearSecond':second,'offsetSeconds':lag/4000,'correlation':score}
 assert abs(best['offsetSeconds'])<.012 and best['correlation']>.95,best
 sync.append(best)
for start in range(0,expected,256):
 sheet=Image.new('RGB',(720,28+16*92),(10,26,34));draw=ImageDraw.Draw(sheet);end=min(expected,start+256);draw.text((5,6),f'VOC R05 ENCODED: frames {start}-{end-1} / 24 fps',fill=(243,215,167))
 for i in range(start,end):
  x=(i-start)%16*45;y=28+(i-start)//16*92;sheet.paste(Image.open(O/f'encoded-frames/{i:04}.jpg').resize((45,80)),(x,y));draw.text((x,y+80),f'{i/24:.2f}',fill=(215,218,208))
 sheet.save(O/f'encoded-atlases/{start//256:02}.jpg',quality=89)
# Selected larger contact sheets, one decoded midpoint per visual beat.
midpoints=[]
for s in story['shots']:
 paths=list((O/'encoded-details').glob(f"{s['id']}-{s['scene']}-mid.png"));assert len(paths)==1;midpoints.append(paths[0])
for start in range(0,len(midpoints),20):
 sheet=Image.new('RGB',(720,4*280),(10,26,34));draw=ImageDraw.Draw(sheet)
 for i,path in enumerate(midpoints[start:start+20]):
  x=i%5*144;y=i//5*280;sheet.paste(Image.open(path).resize((144,256),Image.Resampling.LANCZOS),(x,y));draw.text((x,y+260),path.stem[:22],fill=(243,215,167))
 sheet.save(O/f'encoded-atlases/shots-{start//20:02}.jpg',quality=92)
report={'passed':True,'revision':5,'file':str(file),'sha256':meta['sha256'],'bytes':file.stat().st_size,'streams':streams,'decodedFrames':len(probes),'nativeDimensionsEveryFrame':[1440,2560],'maxPtsDeviationSeconds':maxPtsError,'maxConsecutiveIdenticalThumbnailFrames':maxRepeat,'blankFrames':0,'unexpectedWithinRunJumps':issues,'audioSyncToOriginalNativeMaster':sync,'decodedAudioPeakDbFS':float(20*np.log10(np.max(np.abs(dst))+1e-12)),'audioPaddedVsMasterSeconds':(len(dst)-len(src))/4000,'limits':'All frames fully decoded at native resolution and measured through thumbnails; saved decoded details and contact sheets require separate visual inspection. Not full-resolution manual inspection of every frame, full manual audio listen or user artistic approval.'}
(O/'encoded-report.json').write_text(json.dumps(report,indent=2)+'\n');(O/'decoded-frame-probes.json').write_text(json.dumps(probes)+'\n');print(json.dumps(report,indent=2))
