#!/usr/bin/env python3
"""Aspect-correct diagnostics for EVERY decoded landscape frame.

Feature flow is an environment-screen proxy, not recovered camera geometry.
Outputs 180-frame sequential thumbnail pages, 2.5-second overviews, CSV and
compact summary. No downloaded video/model assets or recognition services.
"""
import argparse
import csv
import hashlib
import json
import math
from pathlib import Path
import cv2
import numpy as np
from PIL import Image,ImageDraw

p=argparse.ArgumentParser()
p.add_argument('video',type=Path);p.add_argument('output',type=Path)
a=p.parse_args();a.output.mkdir(parents=True,exist_ok=True)
cap=cv2.VideoCapture(str(a.video))
if not cap.isOpened():raise RuntimeError('Cannot decode delivered video')
fps=cap.get(cv2.CAP_PROP_FPS);width=int(cap.get(3));height=int(cap.get(4))
assert width*9==height*16 and fps>0
W,H=640,360
mask=np.full((H,W),255,np.uint8)
mask[:62,:]=0;mask[310:,:]=0;mask[180:310,220:420]=0
previous=None;prevhist=None;rows=[];sheet=None;sheetno=0;overviews=[];index=0

def fit(old,new):
    pts=cv2.goodFeaturesToTrack(old,maxCorners=240,qualityLevel=.015,minDistance=6,mask=mask)
    if pts is None or len(pts)<8:return {}
    nxt,status,_=cv2.calcOpticalFlowPyrLK(old,new,pts,None,winSize=(21,21),maxLevel=3)
    valid=status[:,0].astype(bool)
    x=pts[valid,0];y=nxt[valid,0]
    valid=np.isfinite(y).all(axis=1)&(y[:,0]>=0)&(y[:,0]<W)&(y[:,1]>=0)&(y[:,1]<H)
    x=x[valid];y=y[valid]
    if len(x)<8:return {}
    M,inliers=cv2.estimateAffinePartial2D(x,y,method=cv2.RANSAC,ransacReprojThreshold=2,maxIters=1000)
    if M is None:return {}
    pred=cv2.transform(x.reshape(-1,1,2),M)[:,0]
    return {'tracks':int(len(x)),'inlierRatio':float(inliers.mean()),'tx':float(M[0,2]),'ty':float(M[1,2]),
            'scale':float(np.hypot(M[0,0],M[1,0])),'rotationDegrees':float(math.degrees(math.atan2(M[1,0],M[0,0]))),
            'residual':float(np.median(np.linalg.norm(pred-y,axis=1)))}

while True:
    ok,bgr=cap.read()
    if not ok:break
    small=cv2.resize(bgr,(W,H));gray=cv2.cvtColor(small,cv2.COLOR_BGR2GRAY)
    hsv=cv2.cvtColor(cv2.resize(bgr,(320,180)),cv2.COLOR_BGR2HSV)
    hist=cv2.calcHist([hsv],[0,1],None,[32,32],[0,180,0,256]);cv2.normalize(hist,hist)
    record={'frame':index,'seconds':index/fps,'meanLuma':float(gray.mean()),'lumaStdDev':float(gray.std())}
    if previous is not None:
        record['MAD']=float(np.abs(gray.astype(np.int16)-previous.astype(np.int16)).mean())
        record['histogramDistance']=float(cv2.compareHist(prevhist,hist,cv2.HISTCMP_BHATTACHARYYA))
        record['flow']=fit(previous,gray)
        record['largeChangeCandidate']=record['MAD']>28 and record['histogramDistance']>.25
    rows.append(record)
    rgb=cv2.cvtColor(bgr,cv2.COLOR_BGR2RGB)
    if index%180==0:
        if sheet is not None:sheet.save(a.output/f'all-frames-{sheetno:02d}.jpg',quality=86)
        sheetno+=1;sheet=Image.new('RGB',(1440,804),'#111c29');d=ImageDraw.Draw(sheet)
        d.text((7,3),f'PAGE {sheetno:02} | EVERY FRAME, ROW MAJOR | 15 x 12 | from f{index}',fill='white')
    thumb=Image.fromarray(rgb).resize((96,54));tile=Image.new('RGB',(96,65),'#111c29');tile.paste(thumb,(0,11))
    ImageDraw.Draw(tile).text((2,0),str(index),fill='white');slot=index%180;sheet.paste(tile,(slot%15*96,24+slot//15*65))
    if index%60==0:
        thumb=Image.fromarray(rgb).resize((320,180));tile=Image.new('RGB',(320,202),'#111c29');tile.paste(thumb,(0,22))
        ImageDraw.Draw(tile).text((5,4),f'{index/fps:.2f}s / f{index}',fill='white');overviews.append(tile)
    previous=gray;prevhist=hist;index+=1
    if index%1200==0:print(f'Decoded {index} frames',flush=True)
cap.release()
if sheet is not None:sheet.save(a.output/f'all-frames-{sheetno:02d}.jpg',quality=86)
for start in range(0,len(overviews),12):
    page=Image.new('RGB',(1280,606),'#111c29')
    for j,tile in enumerate(overviews[start:start+12]):page.paste(tile,(j%4*320,j//4*202))
    page.save(a.output/f'overview-{start//12+1:02}.jpg',quality=93)

def distribution(values):
    v=np.asarray(values,dtype=float)
    return None if not len(v) else {'n':len(v),'min':float(v.min()),'median':float(np.median(v)),'p95':float(np.percentile(v,95)),'max':float(v.max())}
reliable=[r['flow'] for r in rows if r.get('flow',{}).get('inlierRatio',0)>=.55 and r['flow'].get('tracks',0)>=20]
summary={
 'file':a.video.name,'bytes':a.video.stat().st_size,'sha256':hashlib.sha256(a.video.read_bytes()).hexdigest(),
 'width':width,'height':height,'fps':fps,'decodedFrames':index,'adjacentFramePairs':max(0,index-1),
 'analysisResolution':[W,H],'allFrameAtlasPages':sheetno,'framesPerAtlas':180,'overviewFrames':len(overviews),'overviewStepFrames':60,
 'adjacentMAD':distribution([r['MAD'] for r in rows if 'MAD' in r]),
 'environmentProxyTranslationPixels':distribution([math.hypot(f['tx'],f['ty']) for f in reliable]),
 'reliableProxyPairs':len(reliable),'largeChangeCandidates':[{'frame':r['frame'],'seconds':r['seconds']} for r in rows if r.get('largeChangeCandidate')],
 'nearBlackFrames':[r['frame'] for r in rows if r['meanLuma']<2],
 'caveats':[f'Native {width}×{height} file analysed at aspect-correct 640×360.',
 'Feature flow includes parallax, moving objects and screen graphics; not a recovered 3D camera.',
 'No direct speed-ratio comparison to distorted portrait-reference diagnostic images is claimed.',
 'Thresholded image-change candidates are prompts for review, not cut detection certification.',
 'Every frame has a diagnostic and atlas thumbnail; not every-frame native-resolution human inspection.']}
(a.output/'per-frame.json').write_text(json.dumps(rows,separators=(',',':')))
with (a.output/'per-frame.csv').open('w') as f:
    w=csv.writer(f);w.writerow(['frame','seconds','meanLuma','MAD','histogramDistance','tracks','inlierRatio','tx','ty','largeChangeCandidate'])
    for r in rows:
        flow=r.get('flow',{});w.writerow([r['frame'],r['seconds'],r['meanLuma'],r.get('MAD',''),r.get('histogramDistance',''),flow.get('tracks',''),flow.get('inlierRatio',''),flow.get('tx',''),flow.get('ty',''),r.get('largeChangeCandidate',False)])
(a.output/'summary.json').write_text(json.dumps(summary,indent=2)+'\n')
print(json.dumps(summary,indent=2))
