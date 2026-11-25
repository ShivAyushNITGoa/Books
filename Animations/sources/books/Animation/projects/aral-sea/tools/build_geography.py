#!/usr/bin/env python3
"""Acquire pinned Natural Earth inputs; build small local geographic assets.

Real late-1950s coastline, real river/country context; intermediate historical
water states are explicitly illustrative reconstructions, not measured imagery.
Large raw global GeoJSON stays in ignored output. Never edits Carrington.
Requires Python, NumPy, Pillow, Shapely; gh only if cache is missing.
"""
import base64,hashlib,json,subprocess
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from shapely.geometry import shape,box,Polygon,mapping
from shapely.ops import unary_union
P=Path(__file__).resolve().parents[1]
OUT=P.parents[1]/'output/aral-sea/geodata';OUT.mkdir(parents=True,exist_ok=True)
ASSET=P/'assets/maps';ASSET.mkdir(parents=True,exist_ok=True)
SOURCES={'historic':'778a7bc53d05a6fb17c013489ff71f4ca10d60b3','lakes':'e48ec603e0943b62f8c81960fb990bb6bab4a4a8','rivers':'6f9d88ea3498448c7f29f458ce42a771a36bd6be','countries':'9d99f26dc470fcdbd08b062c813005acbdf73ccb'}
raw={}
for name,sha in SOURCES.items():
    f=OUT/(name+'.geojson')
    if not f.exists():
        data=json.loads(subprocess.check_output(['gh','api',f'repos/nvkelso/natural-earth-vector/git/blobs/{sha}']))
        f.write_bytes(base64.b64decode(data['content']))
    raw[name]=json.loads(f.read_text())
region=box(49,35,77,53)
historic=next(f for f in raw['historic']['features'] if f['properties'].get('name')=='Aral Sea')
h=shape(historic['geometry']).buffer(0)
modern={f['properties']['name']:shape(f['geometry']).buffer(0) for f in raw['lakes']['features'] if f['properties'].get('name') in ['North Aral Sea','South Aral Sea']}
# Erosion and geographic clipping illustrate the retreat pattern. Do not derive
# area/volume statistics or claim per-year measured coastlines from this model.
north89=h.intersection(box(58,46.02,63,48)).buffer(-.045)
south89=h.buffer(-.105).intersection(box(57,42,64,46.00))
eastern=Polygon([(59.35,45.9),(60.15,46.0),(61.2,45.7),(61.15,44.9),(60.75,44.2),(60.3,43.9),(59.65,44.0),(59.4,44.7)])
states={1960:h,1975:h.buffer(-.05),1989:unary_union([north89,south89]),2000:unary_union([modern['North Aral Sea'].buffer(-.025),modern['South Aral Sea'].buffer(.065),eastern.intersection(h)]),2014:unary_union(list(modern.values()))}
def polygons(g):
    if g.is_empty:return []
    if g.geom_type=='Polygon':return [{'outer':[[round(x,6),round(y,6)] for x,y in g.exterior.coords], 'holes':[[[round(x,6),round(y,6)] for x,y in ring.coords] for ring in g.interiors]}]
    return [p for sub in g.geoms for p in polygons(sub)]
def lines(g):
    if g.is_empty:return []
    if g.geom_type in ['LineString','LinearRing']:return [[[round(x,6),round(y,6)] for x,y in g.coords]]
    if g.geom_type=='Polygon':return lines(g.boundary)
    return [p for sub in g.geoms for p in lines(sub)]
countries=[]
for f in raw['countries']['features']:
    g=shape(f['geometry'])
    if g.intersects(region):countries.append({'name':f['properties'].get('ADMIN'),'lines':lines(g.boundary.intersection(region))})
rivers=[]
for f in raw['rivers']['features']:
    g=shape(f['geometry'])
    if g.intersects(region):rivers.append({'name':f['properties'].get('name') or 'River','lines':lines(g.intersection(region))})
lakes=[]
for f in raw['lakes']['features']:
    if f['properties'].get('name') in modern:continue
    g=shape(f['geometry'])
    if g.intersects(region):lakes.extend(polygons(g.intersection(region)))
places=[{'name':'Aralsk','coordinates':[61.67,46.8],'kind':'port'},{'name':'Muynak','coordinates':[59.03,43.77],'kind':'port'},{'name':'Nukus','coordinates':[59.61,42.46],'kind':'city'},{'name':'Tashkent','coordinates':[69.24,41.30],'kind':'city'},{'name':'KAZAKHSTAN','coordinates':[65.8,48.3],'kind':'country'},{'name':'UZBEKISTAN','coordinates':[64.6,41.9],'kind':'country'},{'name':'TURKMENISTAN','coordinates':[57.4,38.4],'kind':'country'},{'name':'KYRGYZSTAN','coordinates':[74,41.4],'kind':'country'},{'name':'KYZYLKUM DESERT','coordinates':[64.3,44.4],'kind':'terrain'},{'name':'USTYURT PLATEAU','coordinates':[56.4,44.7],'kind':'terrain'}]
data={'projection':{'type':'local equirectangular','origin':[60,45.2],'unitsPerLatitudeDegree':6.4,'longitudeCosineLatitude':45.2},'bounds':[49,35,77,53],'historicSourceDate':historic['properties']['date'],'historic':polygons(h),'states':{str(y):polygons(g) for y,g in states.items()},'countries':countries,'rivers':rivers,'lakes':lakes,'places':places,'caveat':'Natural Earth late-1950s shoreline and regional geography; 1975/1989/2000 reconstructed, 2014 pattern uses undated Natural Earth remaining-water geometry as illustration. Not exact satellite-derived dated measurements. Modern boundaries are context only.'}
(ASSET/'geography.json').write_text(json.dumps(data,separators=(',',':'))+'\n')
# High-resolution physically coherent context atlas. Real borders/hydrography;
# hill shade is original procedural illustration, not a DEM or satellite image.
W,H=3072,2048
xx,yy=np.meshgrid(np.linspace(49,77,W,dtype=np.float32),np.linspace(53,35,H,dtype=np.float32))
relief=(np.sin(xx*3.4+yy*1.6)+.45*np.sin(xx*11.3-yy*3.7)+.18*np.sin(xx*23+yy*13))
mountains=np.clip((xx-65)/8,0,1)*np.clip((44-yy)/5,0,1)
shade=relief*(2+mountains*7)+np.sin(xx*.8+yy*1.8)*3
rgb=np.stack([197+shade-mountains*25,179+shade-mountains*13,141+shade-mountains*2],axis=-1)
image=Image.fromarray(np.clip(rgb,0,255).astype(np.uint8),'RGB');draw=ImageDraw.Draw(image)
def pixel(p):return ((p[0]-49)/28*W,(53-p[1])/18*H)
for poly in lakes:draw.polygon([pixel(p) for p in poly['outer']],fill=(66,111,126))
for feature in countries:
    for line in feature['lines']:
        if len(line)>1:draw.line([pixel(p) for p in line],fill=(145,130,102),width=2)
for river in rivers:
    for line in river['lines']:
        if len(line)>1:draw.line([pixel(p) for p in line],fill=(76,130,140),width=3 if 'Darya' in river['name'] else 1)
# geographic graticule, not invented hill contours
for lon in range(50,78,2):draw.line([pixel([lon,35]),pixel([lon,53])],fill=(183,167,135),width=1)
for lat in range(36,54,2):draw.line([pixel([49,lat]),pixel([77,lat])],fill=(183,167,135),width=1)
image.save(ASSET/'central-asia-atlas-3k.jpg',quality=94,subsampling=0)
report={'license':'Natural Earth public domain','sourceRepository':'https://github.com/nvkelso/natural-earth-vector','sourceGitBlobs':SOURCES,'historicSourceDate':historic['properties']['date'],'historicOuterVertices':sum(len(p['outer']) for p in data['historic']),'regionalRivers':len(rivers),'countryContextCount':len(countries),'atlas':[W,H],'historicalWaterExtentCaveat':data['caveat'],'relief':'Procedural shading, not measured elevation','outputs':{}}
for name in ['geography.json','central-asia-atlas-3k.jpg']:
    b=(ASSET/name).read_bytes();report['outputs'][name]={'bytes':len(b),'sha256':hashlib.sha256(b).hexdigest()}
(ASSET/'provenance.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))
