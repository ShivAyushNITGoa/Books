"""All-frame source audit atlases; ignored stills only, never a video encode."""
from pathlib import Path
from PIL import Image,ImageDraw
import json,math
O=Path(__file__).resolve().parents[3]/'output/voc-shares/review04';report=json.loads((O/'frame-audit.json').read_text());(O/'atlases').mkdir(exist_ok=True)
for start in range(0,report['actualRasterFrames'],256):
 sheet=Image.new('RGB',(16*45,28+16*92),(10,26,34));draw=ImageDraw.Draw(sheet);end=min(start+256,report['actualRasterFrames']);draw.text((5,7),f'VOC R04: frames {start}-{end-1}, {start/24:.2f}-{(end-1)/24:.2f}s. All 24fps frames; thumbnail review.',fill=(242,213,163))
 for f in range(start,end):
  x=(f-start)%16*45;y=28+(f-start)//16*92;image=Image.open(O/f'frames/{f:04}.jpg').resize((45,80),Image.Resampling.LANCZOS);sheet.paste(image,(x,y));draw.text((x,y+80),f'{f/24:.2f}',fill=(200,214,210))
 sheet.save(O/f'atlases/{start//256:02}.jpg',quality=88)
# Shot-level entry/mid/exit sheets supplement all-frame thumbnails with readable
# before/after boundary compositions and caption examples.
files=sorted((O/'details').glob('*-mid.png'))
for start in range(0,len(files),20):
 sheet=Image.new('RGB',(5*144,4*280),(10,26,34));draw=ImageDraw.Draw(sheet)
 for i,p in enumerate(files[start:start+20]):
  x=i%5*144;y=i//5*280;sheet.paste(Image.open(p).resize((144,256),Image.Resampling.LANCZOS),(x,y));draw.text((x,y+259),p.stem[:22],fill=(235,217,180))
 sheet.save(O/f'atlases/shots-{start//20:02}.jpg',quality=91)
print('Saved',math.ceil(report['actualRasterFrames']/256),'all-frame sheets and',math.ceil(len(files)/20),'shot overview sheets')
