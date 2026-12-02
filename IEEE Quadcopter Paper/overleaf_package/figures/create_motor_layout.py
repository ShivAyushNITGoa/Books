"""Generate the ArduPilot standard Quad-X vector figure (requires matplotlib)."""
from pathlib import Path
import math
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Circle, FancyArrowPatch, FancyBboxPatch

plt.rcParams.update({'font.family': 'DejaVu Sans', 'pdf.fonttype': 42})
fig, ax = plt.subplots(figsize=(4.9, 5.1))
ax.set_xlim(-1.65, 1.65); ax.set_ylim(-2.05, 1.95); ax.set_aspect('equal'); ax.axis('off')
ax.text(0, 1.86, 'FRONT', ha='center', va='center', fontsize=11, weight='bold')
ax.add_patch(FancyArrowPatch((0,1.05),(0,1.65),arrowstyle='-|>',mutation_scale=15,linewidth=1.6,color='#18394d'))
rotors = [(-1,1,3,'CW','D'), (1,1,1,'CCW','A'), (-1,-1,2,'CCW','C'), (1,-1,4,'CW','B')]
for x,y,_,_,_ in rotors: ax.plot([0,x],[0,y],color='#71808b',linewidth=10,zorder=0)
ax.add_patch(FancyBboxPatch((-.30,-.20),.60,.40,boxstyle='round,pad=.05',edgecolor='#18394d',facecolor='#e7f2f0',linewidth=1.2))
ax.text(0,0,'Pixhawk',ha='center',va='center',fontsize=9)
for x,y,num,direction,letter in rotors:
    color = '#28714f' if direction == 'CW' else '#23638d'
    ax.add_patch(Circle((x,y), .40, facecolor='white',edgecolor='#203f54',linewidth=1.4,zorder=1))
    ax.text(x,y+.11,'Motor %s'%num,ha='center',va='center',fontsize=10,weight='bold',zorder=3)
    ax.text(x,y-.07,direction+'  |  Test '+letter,ha='center',va='center',fontsize=7.5,zorder=3)
    # Arrow is traced along the perimeter in the stated rotation direction.
    start,end = (145,-120) if direction=='CW' else (35,300)
    n=160
    angles=[math.radians(start+(end-start)*i/(n-1)) for i in range(n)]
    r=.48
    xs=[x+r*math.cos(a) for a in angles]; ys=[y+r*math.sin(a) for a in angles]
    ax.plot(xs,ys,color=color,linewidth=1.8,zorder=2)
    ax.add_patch(FancyArrowPatch((xs[-6],ys[-6]),(xs[-1],ys[-1]),arrowstyle='-|>',mutation_scale=12,color=color,linewidth=1.8,zorder=2))
ax.text(0,-1.77,'Top view  |  CW / CCW viewed from above',ha='center',fontsize=8.5)
ax.text(0,-1.91,'Letters indicate Mission Planner motor-test sequence',ha='center',fontsize=8)
fig.savefig(Path(__file__).with_name('quad_x_motor_layout.pdf'),bbox_inches='tight')
