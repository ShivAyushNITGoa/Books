#!/usr/bin/env python3
"""Fresh source-only audit: exact AAC, every decoded picture, true PTS and 60 Hz mapping."""
import bisect,hashlib,json,math,subprocess
from pathlib import Path
import av
from PIL import Image,ImageDraw
ROOT=Path(__file__).resolve().parent
REPO=ROOT.parent.parent
SOURCE=REPO/"Why Perfect Railroads Don't Work.mp4"
OUT=REPO/'output/railroad-remake'
EXPECTED='0720647c6e632b51f155c91c2c90f2baf68ab0f04f53e944427d6d8d14768866'
def write(path,value):
 path.parent.mkdir(parents=True,exist_ok=True);path.write_text(json.dumps(value,indent=2)+'\n')
def audio_payload(path):
 h=hashlib.sha256();count=0
 with av.open(str(path)) as c:
  for packet in c.demux(c.streams.audio[0]):
   if packet.size:h.update(bytes(packet));count+=1
 return {'sha256':h.hexdigest(),'packets':count}
def main():
 digest=hashlib.sha256(SOURCE.read_bytes()).hexdigest()
 if digest!=EXPECTED:raise RuntimeError('Reference video has changed; do not use old samples')
 extracted=OUT/'audio/railroad-original.m4a';extracted.parent.mkdir(parents=True,exist_ok=True)
 if not extracted.exists():
  subprocess.run([str(REPO/'.cache/bin/ffmpeg'),'-hide_banner','-loglevel','error','-y','-i',str(SOURCE),'-map','0:a:0','-c:a','copy',str(extracted)],check=True)
 source_audio=audio_payload(SOURCE);copied_audio=audio_payload(extracted)
 if source_audio!=copied_audio:raise RuntimeError('Extracted AAC payload differs from original')
 evidence=OUT/'reference/exhaustive';evidence.mkdir(parents=True,exist_ok=True)
 old_path=evidence/'source-frames.json';old=json.loads(old_path.read_text()) if old_path.exists() else []
 rows=[];verified=0
 with av.open(str(SOURCE)) as c:
  stream=c.streams.video[0];duration=c.duration/av.time_base;fps=str(stream.average_rate);width=stream.width;height=stream.height
  for i,frame in enumerate(c.decode(stream)):
   rgb=frame.to_ndarray(format='rgb24');sha=hashlib.sha256(rgb.tobytes()).hexdigest();pts=float(frame.time)
   if old:
    if i>=len(old) or old[i]['frame_sha256']!=sha or abs(old[i]['time']-pts)>1e-9:raise RuntimeError(f'Preserved sample manifest mismatch at picture {i}')
    verified+=1
   rel=f'frames/{i:04}.jpg';path=evidence/rel
   if not path.exists():path.parent.mkdir(parents=True,exist_ok=True);Image.fromarray(rgb).save(path,quality=94)
   rows.append({'index':i,'pts':frame.pts,'time':pts,'frame_sha256':sha,'file':rel})
 if old and len(rows)!=len(old):raise RuntimeError('Decoded frame count changed')
 write(evidence/'source-frames.json',rows)
 pts=[r['time'] for r in rows];samples=[]
 for k in range(math.ceil(duration*60)):
  time=k/60;index=max(0,bisect.bisect_right(pts,time+1e-8)-1)
  samples.append({'sample':k,'time':round(time,8),'source_frame':index,'source_time':pts[index],'held_frame':bool(k and samples[-1]['source_frame']==index)})
 write(evidence/'inspection-60hz.json',samples)
 # Rebuild sequential sheets with ACTUAL picture timestamps (not index/30).
 for page in range(math.ceil(len(rows)/120)):
  sheet=Image.new('RGB',(1200,1200),'#101720');draw=ImageDraw.Draw(sheet)
  for slot,row in enumerate(rows[page*120:(page+1)*120]):
   x=slot%12*100;y=slot//12*120
   with Image.open(evidence/row['file']) as im:sheet.paste(im.resize((58,103)),(x+21,y))
   draw.text((x+3,y+105),f'{row["index"]} {row["time"]:.3f}',fill='white')
  sheet.save(evidence/f'sequence-{page+1:02}.jpg',quality=92)
 plan=json.loads((ROOT/'scene-plan.json').read_text());analysis=OUT/'reference/analysis';analysis.mkdir(parents=True,exist_ok=True)
 for scene in plan['scenes']:
  points=[scene['start']+.06,scene['start']+(scene['end']-scene['start'])/3,scene['start']+2*(scene['end']-scene['start'])/3,scene['end']-.06]
  scene['samples']=[];sheet=Image.new('RGB',(720,354),'#101720');draw=ImageDraw.Draw(sheet)
  for j,t in enumerate(points):
   i=max(0,bisect.bisect_right(pts,t+1e-8)-1);row=rows[i]
   scene['samples'].append({'label':['entry','action-a','action-b','exit'][j],'requestedTime':round(t,6),'sourceIndex':i,'actualPTS':row['time'],'frameUrl':f'/frames/{i:04}.jpg'})
   with Image.open(evidence/row['file']) as im:sheet.paste(im.resize((180,320)),(j*180,0))
   draw.text((j*180+4,324),f'#{i} | {row["time"]:.3f}s',fill='white')
  sheet.save(analysis/f'{scene["id"]}.jpg',quality=94)
  scene['contactSheetUrl']=f'/analysis/{scene["id"]}.jpg'
  scene['sourceNarration']=' '.join(w['w'] for w in json.loads((OUT/'audio/reference-word-timings.json').read_text()) if w['s']<scene['end'] and w['e']>scene['start']) if (OUT/'audio/reference-word-timings.json').exists() else ''
 write(ROOT/'scene-plan.json',plan)
 for page in range(4):
  sheet=Image.new('RGB',(720,720),'#101720');draw=ImageDraw.Draw(sheet)
  for slot,scene in enumerate(plan['scenes'][page*8:(page+1)*8]):
   sample=scene['samples'][1];x=slot%4*180;y=slot//4*360
   with Image.open(evidence/rows[sample['sourceIndex']]['file']) as im:sheet.paste(im.resize((180,320)),(x,y))
   draw.text((x+4,y+324),f'{scene["number"]:02} {scene["id"]}',fill='white');draw.text((x+4,y+340),f'{scene["start"]:.2f} - {scene["end"]:.2f}s',fill='#e2b17b')
  sheet.save(analysis/f'overview-{page+1}.jpg',quality=94)
 for group in range(8):
  sheet=Image.new('RGB',(720,1512),'#101720');draw=ImageDraw.Draw(sheet)
  for j,scene in enumerate(plan['scenes'][group*4:(group+1)*4]):
   draw.text((7,j*378+3),f'{scene["number"]:02} | {scene["title"]} | {scene["start"]:.2f}-{scene["end"]:.2f}s',fill='#e6b585')
   with Image.open(analysis/f'{scene["id"]}.jpg') as im:sheet.paste(im,(0,j*378+24))
  sheet.save(analysis/f'sequential-review-{group+1}.jpg',quality=94)
 report={'state':'fresh source audit; no remake frames','source':SOURCE.name,'sourceSHA256':digest,'sourceDuration':duration,'width':width,'height':height,'sourceFPS':fps,'decodedPictures':len(rows),'firstPicturePTS':pts[0],'lastPicturePTS':pts[-1],'preservedPixelHashesReverified':verified,'samplingHz':60,'inspectionSamples':len(samples),'heldSamples':sum(s['held_frame'] for s in samples),'distinctSourcePictures':len(set(s['source_frame'] for s in samples)),'sequentialSheets':math.ceil(len(rows)/120),'observationalBeats':len(plan['scenes']),'reviewWindows':sum(len(s['reviewWindows']) for s in plan['scenes']),'detailedSourceSamples':sum(len(s['samples']) for s in plan['scenes']),'originalMixedAudio':source_audio,'extractedMixedAudio':copied_audio,'audioPayloadIdentical':True,'limitations':['30 fps cannot supply 60 different source pictures each second. 60 Hz holds are explicit.','Boundary annotations and camera descriptions are human visual estimates; exact lenses/3D transforms are not recoverable from these measurements.','Source samples are reference evidence, never claimed as newly recreated imagery.']}
 write(ROOT/'source-audit.json',report);write(OUT/'audio/baseline-verification.json',{'source':source_audio,'extraction':copied_audio,'identical':True})
 print(json.dumps(report,indent=2))
if __name__=='__main__':main()
