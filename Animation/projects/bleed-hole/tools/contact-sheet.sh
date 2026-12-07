#!/bin/sh
# QA helper: render a frame per shot -> output/bleed-hole/review01/contact-{a,b}.jpg + /tmp/bhs/info.txt
cd /home/user/Books && mkdir -p Animation/output/bleed-hole/review01 && LD_LIBRARY_PATH=/tmp/lib node Animation/projects/bleed-hole/tools/shots.mjs && Animation/.venv/bin/python - <<'PY'
from PIL import Image,ImageDraw
import glob,os
fs=sorted(glob.glob('/tmp/bhs/*.jpg'));tw,th=180,320
for part in range(2):
  sub=fs[part*33:(part+1)*33];cols=11;rows=(len(sub)+cols-1)//cols
  W=Image.new('RGB',(cols*tw,rows*th),'black');d=ImageDraw.Draw(W)
  for i,f in enumerate(sub):
    im=Image.open(f).convert('RGB').resize((tw,th));W.paste(im,((i%cols)*tw,(i//cols)*th))
    d.text(((i%cols)*tw+4,(i//cols)*th+4),os.path.basename(f)[:-4],fill='yellow')
  W.save(f'Animation/output/bleed-hole/review01/contact-{"ab"[part]}.jpg')
PY
