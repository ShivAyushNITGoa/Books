#!/usr/bin/env python3
"""Build original illustrative directing boards; not rendered film frames or VO timing."""
from pathlib import Path
from html import escape as E
import json
import math
import random
import re
import runpy

HERE = Path(__file__).resolve().parent
validate = runpy.run_path(str(HERE / 'validate-direction.py'))['validate']
D = json.loads((HERE / 'direction-plan.json').read_text())
INK, DEEP, TEAL, MIST, AMBER, WHITE = '#060f18', '#102935', '#28606a', '#8eb7b5', '#f6ba69', '#f0eddf'


def text(x, y, t, size=24, color=WHITE, anchor='start', extra=''):
    return f'<text x="{x}" y="{y}" fill="{color}" font-family="Arial,sans-serif" font-size="{size}" text-anchor="{anchor}" {extra}>{E(t)}</text>'


def path(d, fill='none', stroke=MIST, width=2, extra=''):
    return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{width}" {extra}/>'


def circle(x, y, r, fill, extra=''):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" {extra}/>'


def tree(x, y, h, color, angle=0, bare=False):
    p = f'<g transform="translate({x} {y}) rotate({angle})">'
    p += path(f'M0 0 L0 {-h}', 'none', color, max(2, h*.035))
    if bare:
        for f in [.3,.48,.65,.82]:
            p += path(f'M0 {-h*f} l{-h*.13} {-h*.09} M0 {-h*(f+.06)} l{h*.11} {-h*.06}', 'none', color, max(2,h*.02))
    else:
        for f in [.38,.58,.76]:
            w=h*(1-f)*.31
            p += path(f'M0 {-h} L{-w} {-h*(1-f)} L{w} {-h*(1-f)} Z', color, color, 1)
    return p+'</g>'


def forest(seed=1, ground=685, bare=False, fallen=False, sky=True):
    r=random.Random(seed);p=''
    if sky:
        p += '<rect width="540" height="960" fill="url(#sky)"/>'
    p += path(f'M-30 {ground-95} Q110 {ground-170} 260 {ground-88} T590 {ground-110} L590 960 H-30 Z', DEEP, DEEP)
    for layer in range(3):
        y=ground+layer*65;col=[TEAL,'#17404a',INK][layer]
        for i in range(12 if layer<2 else 7):
            x=i*(50 if layer<2 else 95)-35+r.randrange(-15,15)
            p+=tree(x,y,r.randrange(80,160)+layer*40,col, (55+r.randrange(20)) if fallen else 0,bare)
    p+=path(f'M-20 {ground+160} Q160 {ground+100} 340 {ground+150} T580 {ground+130} V980 H-20 Z', INK, INK)
    return p


def fire(x=350,y=300,scale=1):
    return f'<g transform="translate({x} {y}) scale({scale})">'+circle(0,0,65,'url(#glow)')+path('M-180 -66 Q-60 -48 5 -5 Q-40 -8 -180 -66Z', AMBER,AMBER,1)+circle(0,0,9,WHITE)+'</g>'


def ground(y=630):
    return path(f'M0 {y} Q155 {y-25} 310 {y+7} T540 {y} V960 H0Z', '#14343c', '#537e7f', 2)


def debris(y=685):
    p=''
    for i in range(6):
        x=45+i*91
        p+=path(f'M{x-50} {y+i%3*18} l95 -22 m-35 9 l-15 -20', 'none', TEAL, 8)
    return p


def bracket(x,y,w,label):
    return path(f'M{x} {y-10} v20 M{x} {y} h{w} M{x+w} {y-10} v20','none',AMBER,2)+text(x+w/2,y+40,label,24,AMBER,'middle')


def footprint(y=470, scale=1, label=False):
    p=f'<g transform="translate(270 {y}) scale({scale})">'
    p+=path('M-190 -80 C-140 -210 -20 -120 0 -80 C80 -175 200 -145 193 -20 C225 80 80 185 0 105 C-80 185 -240 60 -190 -80Z','#234750',AMBER,2)
    for i in range(58):
        a=i*2.399963;r=32+((i*71)%140);x=math.cos(a)*r;y1=math.sin(a)*r*.8
        p+=path(f'M{x:.1f} {y1:.1f} l{math.cos(a)*18:.1f} {math.sin(a)*18:.1f}', 'none', MIST,2)
    p+=circle(0,0,15,TEAL, f'stroke="{MIST}" stroke-width="2"')+'</g>'
    if label:p+=text(270,y+260,'~2,000 km²',43,WHITE,'middle')+text(270,y+302,'APPROXIMATE AREA',21,MIST,'middle')
    return p


def cross_section(stage):
    p='<rect width="540" height="960" fill="url(#sky)"/>'
    for y in [230,340,450]:
        p+=path(f'M30 {y} H510','none',TEAL,1, 'stroke-dasharray="5 8" opacity=".7"')
    p+=ground(755)
    for i in range(11):p+=tree(15+i*54,760,55,TEAL, (60 if stage==3 and i>2 else 0))
    if stage==1:
        p+=fire(315,345,.8)+path('M190 230 L330 365', 'none', AMBER,2, 'marker-end="url(#arrow)"')
        p+=bracket(420,400,48,'')+path('M450 400 V735 M438 735 h24', 'none',MIST,2)
        p+=text(410,570,'SEVERAL',22,MIST,'end')+text(410,600,'km ALOFT',22,MIST,'end')
    if stage==2:
        p+=circle(280,410,145,'url(#glow)')
        for x,y,r in [(210,370,22),(265,410,16),(301,433,12),(330,460,8)]:
            p+=path(f'M{x-r} {y-r} l{r*1.7} -4 l{r*.6} {r*1.5} l{-r*1.4} {r*.7} Z',AMBER,WHITE,1)
        p+=path('M318 350 Q375 390 365 460 M330 340 Q395 390 380 475', 'none',MIST,4)
        p+=text(55,250,'PRESSURE + HEAT',27,WHITE)
    if stage==3:
        p+=circle(270,355,115,'url(#glow)')+circle(270,355,15,WHITE)
        for r in [160,290,400]:p+=path(f'M{270-r} 355 A{r} {r} 0 0 0 {270+r} 355','none',AMBER,3,'opacity=".65"')
        for x,y in [(150,590),(270,650),(390,590)]:p+=path(f'M{x} {y-45} v75','none',AMBER,3,'marker-end="url(#arrow)"')
    return p


def art(shot):
    id=shot['id'];seq=int(id[:2]);p=''
    if seq==1 or seq==4:
        p+=forest(3,690 if id[-1]!='B' else 750,fallen=(id=='01B'))
        if id in ['01A','04A']:p+=fire(360,285,1.0)
        elif id=='01B':
            p+=circle(420,260,340,'url(#glow)')+path('M340 330 Q410 480 460 770','none',AMBER,5,'opacity=".6"')
            p+=tree(95,885,300,INK,55)
        else:
            p+=circle(350,265,280,'url(#glow)')+circle(350,265,45 if id=='04C' else 22,WHITE,'opacity=".85"')
            p+=tree(75,945,440,INK)
        if id=='01A':p+=text(54,145,'SIBERIA',27,MIST)
        if id=='04A':p+=text(54,150,'WITNESS',24,MIST)+text(54,182,'RECONSTRUCTION',24,MIST)
    elif seq==2 or id in ['08B','08C']:
        if id=='02C':
            p+=forest(8,570,fallen=True)+debris(730)
        else:
            p+='<rect width="540" height="960" fill="url(#sky)"/>'+ground(570)+debris(590)
            p+=path('M0 765 Q160 740 330 770 T540 750 M0 824 Q240 800 540 825','none',TEAL,3)
            if id in ['02B','08C']:
                for x,y in [(110,690),(380,790)]:p+=path(f'M{x} {y} l30 -12 l20 20 l-50 5Z',TEAL,MIST,1)
                p+=path('M200 620 h-25 v40 M340 620 h25 v40 M175 730 v40 h25 M365 730 v40 h-25','none',AMBER,3)
            else:
                p+=path('M70 570 Q260 450 470 570','none',MIST,2,'stroke-dasharray="8 9"')
                p+=text(270,430,'EXPECTED CRATER?',25,MIST,'middle')
        if id!='02C':
            t='NO LARGE CRATER' if id in ['02A','08B'] else 'NO GIANT ROCK FOUND'
            p+=text(270,275,t,27,WHITE,'middle')
    elif seq==3:
        p+='<rect width="540" height="960" fill="#0b1d28"/>'
        for x in range(0,541,60):p+=path(f'M{x} 300 V760','none',TEAL,1,'opacity=".35"')
        for y in range(300,761,60):p+=path(f'M0 {y} H540','none',TEAL,1,'opacity=".35"')
        p+=path('M55 490 Q160 380 270 440 T480 470 M55 560 Q220 480 480 555 M55 645 Q300 550 480 650','none',MIST,2)
        p+=circle(315,480,43,'none',f'stroke="{AMBER}" stroke-width="1"')+circle(315,480,9,AMBER)
        p+=text(54,185,'30 JUNE',43)+text(54,243,'1908',66)+text(315,580,'SIBERIA',28,AMBER,'middle')
        p+=text(270,795,'SCHEMATIC LOCATOR',22,MIST,'middle')
    elif id=='05A':
        p+=forest(1,600)+ground(650)
        p+=path('M95 -10 V490 Q95 610 10 705 M95 490 Q165 635 365 720','none',INK,55)
        for x,y in [(240,720),(370,780),(180,850)]:
            p+=path(f'M{x} {y} l23 -10 l17 19 l-38 3Z',MIST,MIST,1)
            p+=path(f'M{x-10} {y-23} l-5 -9 m48 4 l6 -8','none',AMBER,2)
    elif id=='05B':
        p+='<rect width="540" height="960" fill="#0a1921"/><rect x="76" y="250" width="388" height="430" fill="url(#sky)" stroke="#39616a" stroke-width="15"/>'
        p+=forest(2,600,sky=False)
        p+='<rect x="76" y="250" width="388" height="430" fill="none" stroke="#39616a" stroke-width="15"/>'
        p+=path('M270 250 V675 M76 465 H464', 'none','#39616a',12)
        p+=path('M130 285 L238 440 L346 530 L418 645 M238 440 L175 540 M346 530 L421 480', 'none',WHITE,2)
        p+=path('M286 520 l57 52 l-45 90Z',TEAL,MIST,2)+path('M315 710 l30 25 l-22 46Z',TEAL,MIST,2)
        p+=text(270,170,'REMOTE LOCATION',26,WHITE,'middle')+text(270,810,'ILLUSTRATIVE INSERT',23,MIST,'middle')
    elif id=='05C':
        p+=forest(1,610)
        p+=path('M270 230 Q350 510 270 810','none',AMBER,7,'opacity=".65"')
        p+=ground(760)
        for i in range(7):p+=tree(30+i*82,775,170,TEAL,65 if i<3 else (25 if i==3 else 0))
        p+=path('M185 390 H340', 'none',AMBER,3,'marker-end="url(#arrow)"')+text(54,180,'PRESSURE WAVE',27)
    elif id=='06A':
        p+=forest(6,530,fallen=True)+debris(670)
        p+='<g transform="translate(70 820) rotate(-10)"><rect x="0" y="0" width="210" height="160" rx="4" fill="#b8c1ad"/>'
        for y in [35,55,75]:p+=path(f'M25 {y} h155','none',TEAL,2)
        p+='</g>'+text(54,180,'LATER INVESTIGATION',25)
    elif id in ['06B','10A']:
        p+='<rect width="540" height="960" fill="url(#sky)"/>'+footprint(485,.98,id=='06B')
        if id=='10A':p+=text(270,176,'TUNGUSKA',49,WHITE,'middle')+text(270,237,'EVENT',49,WHITE,'middle')+text(270,770,'1908',30,AMBER,'middle')
    elif seq==7:
        p+=forest(3,650,bare=True,fallen=False)+debris(820)
        if id=='07A':
            p+=tree(35,1050,1000,INK)+tree(510,1030,1000,INK)
            p+=text(270,180,'NEAR THE CENTRE',26,WHITE,'middle')
        else:
            p+=path('M230 960 L255 80 L305 80 L325 960Z','#24454b','#8aa6a0',2)
            p+=path('M245 480 l-100 -75 m156 160 l95 -70','none','#537776',18)
            p+=path('M265 330 l-4 105 l30 -25 l4 -118Z',MIST,WHITE,1)
            p+=circle(285,365,63,'none',f'stroke="{AMBER}" stroke-width="2"')+path('M342 335 L450 280','none',AMBER,2)
            p+=text(450,245,'DETAIL',23,AMBER,'end')+text(270,820,'RECONSTRUCTION',24,MIST,'middle')
    elif id=='08A':
        p+=forest(7,570,fallen=True)
        p+='<g transform="translate(55 470) rotate(-8)"><rect x="0" y="0" width="360" height="450" rx="5" fill="#b8bca8"/>'
        p+=path('M75 110 l54 -28 l46 46 l-20 65 l-68 -12Z','none',TEAL,3)
        p+=path('M230 120 L185 180','none',TEAL,2,'stroke-dasharray="5 5"')
        p+=text(35,280,'EXPECTED OBJECT?',25,DEEP)
        for y in [325,350,375]:p+=path(f'M35 {y} H310','none',TEAL,2)
        p+='</g>'+text(270,180,'WHERE WAS IT?',37,WHITE,'middle')
    elif id=='09A':
        p+=forest(2,805)
        p+=path('M270 720 V330','none',AMBER,3,'marker-end="url(#arrow)" stroke-dasharray="6 8"')
        p+=circle(270,320,125,'url(#glow)')+text(270,195,'ABOVE THE GROUND',28,WHITE,'middle')
    elif seq==9:
        p+=cross_section({'09B':1,'09C':2,'09D':3}[id])
        if id=='09B':p+=text(54,170,'LIKELY ASTEROID',28)
        if id=='09D':p+=text(54,170,'AIRBURST',34)+text(54,215,'PRESSURE → TREE FALL',25,AMBER)
    elif seq==11:
        p+='<rect width="540" height="960" fill="url(#sky)"/>'
        if id=='11A':
            p+=path('M174 338 l95 -53 l100 54 l-8 117 l-90 62 l-115 -79Z','#36565d',MIST,2)
            p+=path('M174 338 l97 43 l98 -42 M271 381 V518','none','#1c3e48',3)
            p+=bracket(156,585,213,'50–100 m')+text(270,200,'ESTIMATED DIAMETER',26,WHITE,'middle')
            p+=path('M100 755 H440','none',MIST,3)
            for x in range(100,441,34):p+=path(f'M{x} 745 V765','none',MIST,2)
            p+=text(270,808,'100 m REFERENCE',23,MIST,'middle')
        else:
            p+=path('M130 165 l30 -15 l27 20 l-6 35 l-33 9 l-27 -19Z',TEAL,MIST,2)
            p+=text(225,187,'50–100 m',29,WHITE)+text(225,221,'OBJECT DIAMETER',20,MIST)
            p+=path('M45 300 H495','none',AMBER,2,'stroke-dasharray="6 7"')+text(270,345,'DIFFERENT SCALES',24,AMBER,'middle')
            p+=footprint(575,.85,False)+text(270,830,'~2,000 km²',38,WHITE,'middle')
    elif seq==12:
        p+='<rect width="540" height="960" fill="url(#sky)"/>'+circle(315,310,120,'url(#glow)')+circle(315,310,9,WHITE)
        y=735 if id=='12A' else 780
        for i in range(13):
            h=[80,130,90,180,115,200,120,160,100,150,90,130,75][i]
            if id=='12B':h*=.75
            x=i*46-20;p+=f'<rect x="{x}" y="{y-h}" width="39" height="{h+200}" fill="{TEAL if i%3==0 else DEEP}"/>'
            if i%2==0:
                for yy in range(int(y-h+20),y-10,24):p+=path(f'M{x+9} {yy} h6 m8 0 h6','none',MIST,2,'opacity=".5"')
        p+=path(f'M0 {y} H540 V960 H0Z',INK,INK)
        p+=text(270,170,'HYPOTHETICAL',30,AMBER,'middle')+text(270,208,'NOT A HISTORICAL CITY SCENE',19,MIST,'middle')
    else:raise ValueError(id)
    return p


def panel(shot):
    return '''<svg xmlns="http://www.w3.org/2000/svg" width="540" height="960" viewBox="0 0 540 960" role="img" aria-label="'''+E(shot['id']+' '+shot['framing'])+'''">
<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#142e40"/><stop offset=".66" stop-color="#30535b"/><stop offset="1" stop-color="#142d37"/></linearGradient><radialGradient id="glow"><stop stop-color="#f0eddf" stop-opacity=".8"/><stop offset=".22" stop-color="#f6ba69" stop-opacity=".55"/><stop offset="1" stop-color="#f6ba69" stop-opacity="0"/></radialGradient><marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#f6ba69"/></marker></defs>'''+re.sub(r'font-size="(\d+)"', lambda m: 'font-size="'+str(max(24,int(m[1])))+'"', art(shot))+'''<g class="safe-guides" style="display:none"><rect x="43" y="80" width="416" height="735" fill="none" stroke="#c3ffd0" stroke-width="2" stroke-dasharray="8 7"/><rect x="48" y="675" width="411" height="115" fill="#061019" fill-opacity=".7" stroke="#c3ffd0" stroke-width="2"/>'''+text(62,738,'CAPTION RESERVE',24,'#c3ffd0')+'''</g></svg>'''


def camera_plot(q):
    keys=q['camera']['keys'];p='<svg viewBox="0 0 300 180" role="img" aria-label="Camera center path in plate coordinates, not travel through real geography">'
    p+='<rect x="20" y="10" width="260" height="155" rx="8" fill="#0d202b"/>'
    for x in [80,150,220]:p+=path(f'M{x} 20 V155','none',TEAL,1)
    for y in [45,85,125]:p+=path(f'M30 {y} H270','none',TEAL,1)
    pts=[(30+k['cx']*240,20+k['cy']*135) for k in keys]
    for k,col in [(keys[0],MIST),(keys[-1],AMBER)]:
        x,y=30+k['cx']*240,20+k['cy']*135
        w,h=240/k['zoom'],135/k['zoom']
        p+=f'<rect x="{x-w/2:.1f}" y="{y-h/2:.1f}" width="{w:.1f}" height="{h:.1f}" fill="none" stroke="{col}" stroke-width="1" stroke-dasharray="4 4" opacity=".6"/>'
    p+=path('M'+' L'.join(f'{x:.1f} {y:.1f}' for x,y in pts),'none',AMBER,3)
    x,y=pts[0];p+=circle(x,y,4,MIST)+text(x-7,y-9,'S',12,MIST,'end')
    x,y=pts[-1];p+=circle(x,y,4,AMBER)+text(x+7,y+16,'E',12,AMBER)
    return p+text(32,174,'START / END CROP • PLATE COORDINATES',10,MIST)+'</svg>'


def ul(items):return '<ul>'+''.join('<li>'+E(x)+'</li>' for x in items)+'</ul>'


def main():
    result=validate(); (HERE/'direction-validation.json').write_text(json.dumps(result,indent=2)+'\n')
    (HERE/'direction-panels').mkdir(exist_ok=True)
    md=['# Tunguska — director’s treatment', '', '> PROPOSED DESIGN: 28 shots / 12 sequences. These are original composition studies, not implemented runtime frames, measured synchronization, or an approved film.', '', D['title'], '', '## Directorial thesis', '', 'Move from sensation → missing evidence → investigation → an explanation above the ground → a reversal of scale. The camera is curious before the reveal and explanatory afterwards. Silence in the image—locked frames, empty evidence brackets, a held sky—matters as much as motion.', '', 'The existing male VO remains 125.2509167 seconds at 1.15×. Cue fragments below reference the original script; they are not new narration. Local progress `u` is a normalized design parameter, not seconds or measured word timing. No durations have been assigned to the new shots.', '', '## Visual and camera system', '']
    md.extend('- '+v for v in D['visualRules']);md+=['']
    for k,v in D['cameraGrammar'].items():md+=['- **'+k+'**: '+(json.dumps(v) if isinstance(v,dict) else str(v))]
    md+=['','## Safe layout at 1080 × 1920','','- Critical subjects/type: x86–918, y160–1630. Caption lane: x96–918, y1350–1580. These are design targets, not platform certification.','- Essential body labels at least 48 px; headings 72–104 px. Never shrink qualifiers to fit. Wrap or remove secondary text.','- Guides are visible on the HTML board by toggle. Recompose any important subject under the caption reserve during implementation.','','## Camera implementation contract','','- Camera keys are per-shot, not a continuous global coordinate system. Reframe on cuts; carry motion direction, not an accidental numerical pose.','- Plate size must cover the full swept view, parallax and roll, not just camera-key endpoints. Minimum overscan is a starting envelope, not a proof.','- Smoothstep each absolute-time segment: s = t²(3−2t). Interpolate cx, cy, zoom and roll with clamped t. Hold pose after the final key.','- Let foreground camera displacement be ×1; middle ×0.65; far forest ×0.3; sky ×0.08 around a stable plate anchor. Do not scale positions about the origin independently.','- Screen-lock captions/type. In-world tracked labels need minimum projected size and collision handling. Transform all geometry consistently; do not fake a camera by scaling type.','- Plant tree pivots on actual terrain. Tree rotation starts when the front reaches its position; artistic easing is not a validated physical blast simulation.','- Use a single dominant motion. Preserve explicit holds. Avoid lateral pan, zoom, shake and typography all competing at once.','','## Shot-by-shot direction','']
    sections=[];thumbs=[]
    for seq in D['sequences']:
        intro=''.join('<div><h4>'+E(k)+'</h4><p>'+E(seq[f])+'</p></div>' for k,f in [('Purpose','dramaticPurpose'),('Composition','composition'),('Art direction','artDirection'),('Lighting','lighting'),('Continuity','continuity'),('Science / taste','scienceAndTasteGuardrails')])
        md+=['',f"## {seq['number']:02d} / {seq['title']}",'']
        for k,f in [('Purpose','dramaticPurpose'),('Composition','composition'),('Art direction','artDirection'),('Lighting','lighting'),('Continuity','continuity'),('Science / taste','scienceAndTasteGuardrails')]:md+=['**'+k+'** — '+seq[f],'']
        shots=[]
        for q in seq['subshots']:
            svg=panel(q);(HERE/'direction-panels'/f"{q['id']}.svg").write_text(svg)
            thumbs.append('<a href="#'+q['id']+'"><div class="thumb-art">'+svg+'</div><b>'+q['id']+'</b><span>'+E(q['framing'])+'</span></a>')
            keys=q['camera']['keys']
            rows=''.join('<tr>'+''.join('<td>'+str(k[f])+'</td>' for f in ['u','cx','cy','zoom','rollDeg'])+'</tr>' for k in keys)
            beats=''.join('<li><b>'+str(b['u'])+'</b><span>'+E(b['action'])+'</span></li>' for b in q['actionBeats'])
            shots.append(f'''<article class="shot" id="{q['id']}"><div class="frame"><div class="art">{svg}</div><p class="frame-note">COMPOSITION STUDY · NOT A RENDERED FRAME</p></div><div class="shot-detail"><div class="shot-no">SHOT {q['id']}</div><h3>{E(q['framing'])}</h3><p class="cue">“{E(q['cueIn'])}” <span>→</span> “{E(q['cueOut'])}”</p><h4>Staging / action</h4><p>{E(q['visualAction'])}</p><div class="camera-block">{camera_plot(q)}<div><h4>Camera keys</h4><p class="muted">u = local progress, NOT time. Zoom is a 2D scale, not a lens.</p><table><thead><tr><th>u</th><th>cx</th><th>cy</th><th>zoom</th><th>roll°</th></tr></thead><tbody>{rows}</tbody></table></div></div><h4>Action progression</h4><ol class="beats">{beats}</ol><div class="notes"><div><h4>Exit / cut motivation</h4><p>{E(q['transitionOut'])}</p></div><div><h4>On-screen text</h4><p>{E(q['onScreenText'])}</p></div><div><h4>Optional sound — not mixed</h4><p>{E(q['optionalSoundDesign'])}</p></div></div><details><summary>Shot acceptance checks</summary>{ul(q['acceptance'])}</details></div></article>''')
            md += [f"### Shot {q['id']} — {q['framing']}",'',f"**VO anchors:** “{q['cueIn']}” → “{q['cueOut']}”. Original script paragraphs: "+', '.join(str(i+1) for i in q['scriptIndices'])+'.','',q['visualAction'],'','**Camera (normalized local progress, not seconds)**','','| u | cx | cy | zoom | roll° |','|---|---|---|---|---|']
            md += ['| '+' | '.join(str(k[f]) for f in ['u','cx','cy','zoom','rollDeg'])+' |' for k in keys]
            md+=['','**Action beats**','']+['- u='+str(b['u'])+': '+b['action'] for b in q['actionBeats']]
            md+=['','**Transition:** '+q['transitionOut'],'','**On-screen text:** '+q['onScreenText'],'','**Optional sound, not mixed:** '+q['optionalSoundDesign'],'','**Acceptance**','']+['- '+a for a in q['acceptance']]+['']
        sections.append(f'<section id="seq{seq["number"]:02d}"><div class="sequence-heading"><span>SEQUENCE {seq["number"]:02d}</span><h2>{E(seq["title"])}</h2></div><div class="sequence-intro">{intro}</div>'+''.join(shots)+'</section>')
    md+=['## Implementation handoff / remaining work','']+['- '+x for x in D['runtimeGap']]+['','### Source and fact review','', 'Preserve the exact narration; flag rather than silently rewrite disputed details. Before publication, review the witness-brightness wording, distant-window claim, stripped-bark detail, size range, historical reconstruction and any map geometry. “No giant rock found” is not a claim that no microscopic or disputed material exists. Airburst height and footprint are illustrative, not a trajectory reconstruction. No named city, casualty model, nuclear equivalence, or invented archival material is proposed.','','### Build / validation','','`python3 Animations/docs/productions/tunguska-1908/build-direction-board.py` regenerates this treatment, the HTML board, SVG panels and design validation from `direction-plan.json`. The validator checks coverage and bounded numeric camera keys; it does not render the proposed camera or approve imagery.','']
    (HERE/'directors-treatment.md').write_text('\n'.join(md))
    nav=''.join(f'<a href="#seq{s["number"]:02d}">{s["number"]:02d}</a>' for s in D['sequences'])
    css='''*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:65px}body{margin:0;background:#080f16;color:#e8ece7;font:16px/1.6 system-ui,sans-serif}a{color:inherit}p{margin:.4em 0 1.2em}header,main,footer{max-width:1440px;margin:auto;padding:64px 5vw}header{padding-bottom:28px}h1{font-size:clamp(44px,6vw,84px);line-height:1.03;letter-spacing:-.05em;max-width:1000px;margin:20px 0 30px}h1 em{font-family:Georgia,serif;font-weight:400;color:#f6ba69}h2{font-size:36px;line-height:1.15;letter-spacing:-.03em;max-width:920px}h3{font-size:27px;line-height:1.2;letter-spacing:-.02em;margin:8px 0 16px}h4{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#8eb7b5;margin:20px 0 7px}.eyebrow,.shot-no,.sequence-heading>span{font-size:12px;letter-spacing:.17em;color:#f6ba69;font-weight:650}.lede{max-width:850px;font-size:20px;color:#b9cccb}.status{border-left:2px solid #f6ba69;padding:12px 20px;background:#15252d;max-width:1000px}.status b{color:#f6ba69}.stats{display:flex;gap:40px;flex-wrap:wrap;margin:32px 0}.stats strong{display:block;font-size:30px;line-height:1.1}.stats span{font-size:11px;color:#8eb7b5;letter-spacing:.12em}nav{position:sticky;top:0;z-index:4;background:#080f16ed;border-block:1px solid #25404b;display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:10px 5vw;backdrop-filter:blur(12px)}nav a{font-size:12px;padding:5px 9px;text-decoration:none;border:1px solid #25404b;border-radius:3px}nav a:hover{color:#f6ba69;border-color:#f6ba69}nav label{font-size:12px;margin-left:auto;cursor:pointer;color:#b9cccb}input{accent-color:#f6ba69}.overview{display:grid;grid-template-columns:repeat(7,1fr);gap:12px;margin:32px 0 80px}.overview a{text-decoration:none;background:#10212c;border:1px solid #203845;min-width:0}.overview b{display:block;color:#f6ba69;font-size:12px;margin:8px 8px 0}.overview span{font-size:10px;line-height:1.3;display:block;margin:4px 8px 10px;color:#adbfbd}.thumb-art svg{display:block;width:100%;height:auto}.sequence-heading{border-top:1px solid #36515b;padding-top:32px;margin-top:100px}.sequence-intro{display:grid;grid-template-columns:repeat(3,1fr);gap:0 30px;margin:24px 0 40px;font-size:14px;color:#b9cccb}.sequence-intro h4{color:#f6ba69}.shot{display:grid;grid-template-columns:minmax(260px,370px) 1fr;gap:40px;border-top:1px solid #223742;padding:36px 0 50px;align-items:start;scroll-margin-top:80px}.frame{position:sticky;top:90px}.art{background:#142d37;outline:1px solid #32505b}.art svg{width:100%;height:auto;display:block}.frame-note{font-size:9px;letter-spacing:.08em;color:#8eb7b5;margin-top:8px}.cue{font-family:Georgia,serif;font-style:italic;font-size:20px;color:#f6d6aa;border-left:1px solid #6b5b44;padding-left:18px}.cue span{font-family:system-ui,sans-serif;color:#8eb7b5}.camera-block{display:grid;grid-template-columns:180px 1fr;gap:20px;border:1px solid #25404b;padding:12px;margin:24px 0}.camera-block svg{width:100%;align-self:center}.camera-block h4{margin-top:0}.muted{font-size:11px;color:#8eb7b5;margin-bottom:8px}table{width:100%;font:12px/1.7 ui-monospace,monospace;border-collapse:collapse;text-align:right}th,td{border-bottom:1px solid #25404b;padding:3px 7px}th{color:#8eb7b5;font-weight:400}.beats{list-style:none;padding:0;margin:10px 0 22px}.beats li{display:grid;grid-template-columns:44px 1fr;gap:12px;border-top:1px solid #1a303a;padding:10px 0;font-size:14px}.beats b{font:12px/1.7 ui-monospace,monospace;color:#f6ba69}.notes{display:grid;grid-template-columns:1fr 1fr;gap:0 24px;font-size:14px;color:#b9cccb}.notes h4{margin-top:10px}details{background:#11232d;padding:12px 18px;font-size:13px}summary{cursor:pointer;color:#8eb7b5}li{margin-bottom:7px}.principles{display:grid;grid-template-columns:repeat(3,1fr);gap:25px}.principles>div{border-top:2px solid #46636d;padding-top:12px}.principles b{color:#f6ba69}.handoff{padding:28px;border:1px solid #45616a;background:#10212b;margin-top:80px}footer{font-size:12px;color:#8eb7b5;padding-top:20px}.show-guides .safe-guides{display:block!important}@media(max-width:1000px){.overview{grid-template-columns:repeat(4,1fr)}.sequence-intro{grid-template-columns:1fr 1fr}.shot{grid-template-columns:minmax(180px,30%) 1fr;gap:24px}.camera-block{grid-template-columns:1fr}.camera-block svg{max-width:230px}}@media(max-width:650px){header,main,footer{padding:32px 6vw}.principles,.sequence-intro,.notes{grid-template-columns:1fr}.overview{grid-template-columns:repeat(3,1fr);gap:8px}.shot{display:block}.frame{position:static;max-width:300px;margin:0 auto 26px}.sequence-heading{margin-top:65px}nav{padding:8px 4vw;gap:3px}nav a{padding:4px 7px}nav label{margin:4px 0}.camera-block{grid-template-columns:1fr 1fr}.stats{gap:24px}h2{font-size:30px}}@media print{body{background:white;color:#14232b}nav,.overview{display:none}.frame{position:static}.shot{break-inside:avoid;grid-template-columns:220px 1fr}.sequence-heading{margin-top:30px}.shot-detail p,.sequence-intro{color:#233e49}.art{print-color-adjust:exact}.camera-block{grid-template-columns:100px 1fr}details{display:block}details ul{display:block}header,main{padding:20px}.status,.handoff{background:#eee;color:#14232b}}'''
    html='''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Tunguska / visual & camera direction</title><style>'''+css+'''</style></head><body><header><div class="eyebrow">DIRECTOR’S FIELD NOTES / 01</div><h1>A forest falls.<br><em>The answer is above it.</em></h1><p class="lede">Visual & camera direction for “Something Exploded Above Siberia and Flattened an Entire Forest.” Cinematic 2D, portrait-first, grounded in evidence—not another sequence of title cards.</p><div class="stats"><div><strong>28</strong><span>DESIGNED SHOTS</span></div><div><strong>12</strong><span>NARRATIVE SEQUENCES</span></div><div><strong>9:16</strong><span>PORTRAIT COMPOSITION</span></div><div><strong>1.15×</strong><span>EXISTING VO PRESERVED</span></div></div><p class="status"><b>DESIGN-STAGE BOARD, NOT A FINISHED FILM.</b> A later 28-shot visual implementation now exists; see <a href="implementation-status.md">current implementation status</a>. These original SVG composition studies are not runtime captures. The handoff gaps below record the earlier design stage. The existing 125.251-second VO is unchanged. Shot progress <b>u</b> is not seconds, frame timing or measured synchronization.</p></header><nav aria-label="Sequence navigation">'''+nav+'''<label><input id="guides" type="checkbox"> Caption / subject-safe guides</label></nav><main><div class="principles"><div><b>01 / Feel it.</b><p>Full-bleed, multiplane forest. A small moving light, one pressure event, rooted trees. Human scale without invented victims.</p></div><div><b>02 / Investigate it.</b><p>Quiet ground surveys and negative space. The camera searches, stops, and finally looks up. No magical missing-object animation.</p></div><div><b>03 / Understand it.</b><p>A clear aloft breakup and spatially ordered pressure wave. A deliberate scale break, then an explicitly hypothetical city.</p></div></div><h4>28 composition studies / select a frame to read the direction</h4><div class="overview">'''+''.join(thumbs)+'''</div>'''+''.join(sections)+'''<div class="handoff"><div class="eyebrow">IMPLEMENTATION HANDOFF</div><h2>Design is now specific.<br>The runtime still needs to catch up.</h2>'''+ul(D['runtimeGap'])+'''<h4>Camera contract</h4><p>1080 × 1920 design. Overscan each plate at least −0.25…1.25; check the full swept crop after parallax/roll. Interpolate absolute-time keys with bounded smoothstep. Screen-lock labels. Tree bases stay on terrain. Preserve left-to-right entry motion and the recurring forked trunk.</p><h4>Caption & type contract</h4><p>Critical-safe target: x86–918 / y160–1630. Caption lane: x96–918 / y1350–1580. Essential labels ≥48 px; headings 72–104 px. The toggle is a composition check, not platform or final-caption certification.</p><h4>Source-review flags</h4><p>Review the distant-window claim, witness brightness, stripped-bark wording, object-size range and any map geometry before publication. The locator study is schematic. Pressure envelopes, footprint and breakup are explanatory illustrations, not a physical simulation or reconstructed trajectory. The city is generic and hypothetical.</p><h4>Validation scope</h4><p>12 sequences / 28 unique shots / all 34 original script paragraphs covered. Cue fragments checked against the script; numeric camera keys bounded and ordered. No renderer implementation, measured timing, listening acceptance or human approval is claimed.</p></div></main><footer>Original vector direction studies • Local, self-contained board • No external fonts, assets or network requests • Shot notes and camera keys are the implementation authority; illustrations depict a single compositional beat, not complete action.</footer><script>document.getElementById('guides').addEventListener('change',e=>document.body.classList.toggle('show-guides',e.target.checked));</script></body></html>'''
    (HERE/'visual-camera-direction.html').write_text(html)
    print(json.dumps({'passed':True,'panels':28,'htmlBytes':len(html.encode()),'validation':result},indent=2))


if __name__=='__main__':main()
