#!/usr/bin/env python3
"""8K original atlas: public-domain Natural Earth 1:50m land/lake coastlines.
Relief, biome colour and cloud fields are illustrative procedural art, NOT DEM
or satellite observations. Inputs stay in ignored output; provenance is recorded.
"""
from pathlib import Path
import json,hashlib
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
P=Path(__file__).resolve().parents[1];O=P.parents[1]/'output/carrington-event';D=P/'assets/earth';D.mkdir(parents=True,exist_ok=True)
W,H=8192,4096
mask=Image.new('L',(W,H));draw=ImageDraw.Draw(mask)
def paint(file,fill):
 data=json.loads(file.read_text())
 for f in data['features']:
  g=f['geometry'];polys=[g['coordinates']] if g['type']=='Polygon' else g['coordinates']
  for poly in polys:
   for i,ring in enumerate(poly):
    pts=[((p[0]+180)/360*W,(90-p[1])/180*H) for p in ring]
    draw.polygon(pts,fill=fill if i==0 else 255-fill)
paint(O/'earth-land-50m.geojson',255);paint(O/'earth-lakes-50m.geojson',0)
mask.save(D/'land-mask.png',optimize=True)
rng=np.random.default_rng(1859)
def noise(w,h,blur=0):
 im=Image.fromarray(rng.integers(0,256,(h,w),dtype=np.uint8))
 if blur:im=im.filter(ImageFilter.GaussianBlur(blur))
 return np.asarray(im.resize((W,H),Image.Resampling.BICUBIC),dtype=np.float32)/255
n=noise(600,300,1);fine=noise(4096,2048)
lon=np.linspace(-180,180,W,dtype=np.float32)[None,:];lat=np.linspace(90,-90,H,dtype=np.float32)[:,None]
land=np.asarray(mask)>127;relief=np.zeros((H,W),dtype=np.float32)
for x,y,wx,wy,a in [(-111,44,9,19,.7),(-71,-26,3.5,25,.8),(-76,6,4,12,.5),(86,31,18,4,1),(10,46,10,3,.6),(38,9,4,16,.5),(28,-27,7,6,.4),(142,-25,4,13,.35),(95,45,17,9,.5),(17,66,5,8,.45)]:
 relief+=a*np.exp(-((lon-x)/wx)**2-((lat-y)/wy)**2)
relief=np.clip(relief*(.45+.8*n),0,1)
base=np.empty((H,W,3),dtype=np.float32)
for k,(ocean,tropic,temperate) in enumerate([(17,52,94),(64,101,122),(92,62,76)]):
 biome=np.clip((np.abs(lat)-15)/40,0,1)
 base[:,:,k]=np.where(land,tropic*(1-biome)+temperate*biome,ocean+(n-.5)*12)
# Broad arid belts with nonuniform inland climate, not coloured country tiles.
arid=np.exp(-((np.abs(lat)-24)/10)**2)*np.clip((n-.34)*2.4,0,1)
for x,y,wx,wy in [(17,23,27,10),(46,24,13,8),(133,-25,19,11),(-112,34,9,10)]:
 arid=np.maximum(arid,.9*np.exp(-((lon-x)/wx)**2-((lat-y)/wy)**2))
arid=np.clip(arid,0,.88)*land
for k,c in enumerate([176,154,102]):base[:,:,k]=base[:,:,k]*(1-arid)+c*arid
ice=np.clip((np.abs(lat)-65)/14,0,1)*land
snow=np.maximum(ice,np.clip((relief-.62)*2.8,0,1)*land)
shade=np.clip(1+np.gradient(relief,axis=1)*24-np.gradient(relief,axis=0)*12,.55,1.30)
for k,c in enumerate([218,226,219]):
 base[:,:,k]=np.where(land,base[:,:,k]*shade*(.90+.16*n+.08*fine),base[:,:,k]);base[:,:,k]=base[:,:,k]*(1-snow)+c*snow
Image.fromarray(np.uint8(np.clip(base,0,255))).save(D/'surface-8k.jpg',quality=94,subsampling=0,optimize=True)
Image.fromarray(np.uint8(np.clip((.20+.65*relief+.06*n)*land,0,1)*255)).save(D/'relief-8k.jpg',quality=94,optimize=True)
# High frequency curls and large cloud masses, premultiplied alpha PNG.
cloud_noise=noise(96,48,1);cloud_fine=noise(256,128,1)
# Sparse broad weather systems rather than a noisy white stipple across oceans.
field=.78*cloud_noise+.22*cloud_fine
field=(field-field.mean())/(field.std()+1e-5)
bands=.5+.5*np.sin(np.deg2rad(lat*5)+np.sin(np.deg2rad(lon*2))*1.8+np.deg2rad(lon)*3)
a=np.uint8(np.clip((field-.65)*.27,0,.72)*(0.45+.55*bands)*225)
cloud=Image.new('RGBA',(W,H),(239,246,244,0));cloud.putalpha(Image.fromarray(a));cloud.resize((4096,2048),Image.Resampling.LANCZOS).save(D/'clouds-4k.png',optimize=True)
manifest={'atlas':[W,H],'clouds':[4096,2048],'coastline':'Natural Earth 1:50m land and lakes; public domain','sourceRepository':'https://github.com/nvkelso/natural-earth-vector','sourceBlobs':{'land':'c412c52b5286ba727dcb7047ecd6080bcbeb8298','lakes':'5ddced58279ea13ae5023929f135bb7ecfd12d95'},'artNote':'Original procedural biome colour, illustrative relief and clouds; NOT satellite imagery or measured elevation','files':{p.name:{'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()} for p in D.iterdir() if p.suffix in ['.jpg','.png']}}
(D/'provenance.json').write_text(json.dumps(manifest,indent=2)+'\n');print(json.dumps(manifest,indent=2))
