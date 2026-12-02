"""Generate the publication-style vector block diagrams (matplotlib required)."""
from pathlib import Path
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, FancyArrowPatch

OUT = Path(__file__).resolve().parent
plt.rcParams.update({'font.family': 'DejaVu Sans', 'pdf.fonttype': 42,
                     'savefig.facecolor': 'white'})
INK = '#172d3c'
BLUE = '#315d79'
POWER = '#182e3b'
SIGNAL = '#416b87'
PALE = '#edf2f5'
BORDER = '#728491'

def canvas(height):
    fig = plt.figure(figsize=(7.35, height))
    ax = fig.add_axes([0, 0, 1, 1])
    ax.axis('off')
    return fig, ax

def node(ax, x, y, w, h, title, subtitle):
    ax.add_patch(Rectangle((x,y),w,h,facecolor='white',edgecolor=BORDER,linewidth=.9,zorder=2))
    ax.add_patch(Rectangle((x,y+h-.30),w,.30,facecolor=PALE,edgecolor='none',zorder=2))
    ax.text(x+.12,y+h-.15,title,ha='left',va='center',fontsize=7.5,fontweight='bold',color=INK,zorder=3)
    ax.text(x+.12,y+.31,subtitle,ha='left',va='center',fontsize=7.3,color=INK,zorder=3,linespacing=1.18)

def line(ax, points, dashed=False):
    color = SIGNAL if dashed else POWER
    style = (0,(3,2)) if dashed else 'solid'
    xs,ys=zip(*points)
    ax.plot(xs,ys,color=color,linewidth=1.15,linestyle=style,zorder=1)
    a,b=points[-2:]
    # The arrowhead is drawn separately to keep the polyline crisp.
    ax.add_patch(FancyArrowPatch(a,b,arrowstyle='-|>',mutation_scale=8,
                 linewidth=0,color=color,zorder=4))

def note(ax,x,y,text,**kw):
    ax.text(x,y,text,fontsize=6.7,color='#455966',ha='center',va='center',**kw)

# Conceptual architecture: power flows left-to-right; dashed lines carry data.
fig,ax=canvas(3.18); ax.set_xlim(0,13.3); ax.set_ylim(0,5.75)
node(ax,.15,3.90,1.55,1.04,'BATTERY','3S pack')
node(ax,2.40,3.90,1.95,1.04,'POWER MODULE','Supply / sensing')
node(ax,5.05,3.90,2.00,1.04,'DISTRIBUTION','Power board')
node(ax,7.80,3.90,1.90,1.04,'PROPULSION','4 ESCs')
node(ax,10.45,3.90,2.40,1.04,'MOTORS','4 brushless motors')
node(ax,.45,.85,2.15,1.04,'RC RECEIVER','FlySky / PPM')
node(ax,5.05,.85,2.00,1.04,'FLIGHT CONTROL','Pixhawk 2.4.8')
node(ax,10.20,.85,2.65,1.04,'NAVIGATION','GNSS / compass')
for a,b in [((1.70,4.42),(2.40,4.42)),((4.35,4.42),(5.05,4.42)),((7.05,4.42),(7.80,4.42)),((9.70,4.42),(10.45,4.42))]: line(ax,[a,b])
line(ax,[(2.60,1.37),(5.05,1.37)],True); note(ax,3.83,1.65,'pilot commands')
line(ax,[(10.20,1.37),(7.05,1.37)],True); note(ax,8.62,1.65,'navigation data')
# Power module to controller: one conceptual combined link, not pin-level wiring.
line(ax,[(3.38,3.90),(3.38,2.73),(5.52,2.73),(5.52,1.89)])
note(ax,4.40,3.04,'supply + V/I sensing (combined)')
line(ax,[(6.58,1.89),(6.58,2.34),(8.75,2.34),(8.75,3.90)],True)
note(ax,7.70,2.06,'ESC control signals')
# Embedded legend; captions carry assumptions and limitations.
ax.plot([.38,1.00],[.25,.25],color=POWER,lw=1.2); ax.text(1.10,.25,'Power / combined link',va='center',fontsize=7,color=INK)
ax.plot([3.15,3.77],[.25,.25],color=SIGNAL,lw=1.2,linestyle=(0,(3,2))); ax.text(3.87,.25,'Signal / control',va='center',fontsize=7,color=INK)
ax.text(12.85,.25,'Conceptual, not a wiring schematic',va='center',ha='right',fontsize=7,color='#455966')
fig.savefig(OUT/'system_architecture.pdf'); plt.close(fig)

# Six-step sequence. Flow runs left to right on row one, then right to left.
fig,ax=canvas(2.88); ax.set_xlim(0,13.3); ax.set_ylim(0,5.20)
def step(x,y,num,title,details):
    w,h=3.72,1.30
    ax.add_patch(Rectangle((x,y),w,h,facecolor='white',edgecolor=BORDER,linewidth=.9,zorder=2))
    ax.add_patch(Rectangle((x,y+h-.35),w,.35,facecolor=PALE,edgecolor='none',zorder=2))
    ax.text(x+.14,y+h-.175,num,ha='left',va='center',fontsize=7.5,fontweight='bold',color=BLUE,zorder=3)
    ax.text(x+.59,y+h-.175,title,ha='left',va='center',fontsize=8,fontweight='bold',color=INK,zorder=3)
    ax.text(x+.14,y+.40,details,ha='left',va='center',fontsize=7.2,color=INK,zorder=3,linespacing=1.35)
step(.25,3.45,'01','Document platform','Parts, mass, configuration\nand unresolved specifications')
step(4.80,3.45,'02','Review evidence','Preserve original logs and\nparameter exports, if available')
step(9.35,3.45,'03','Assess safety','Airworthiness, ratings, site\nauthorization and risk review')
step(9.35,1.23,'04','Bench verification','Propeller-free motor order,\ndirection and failsafe checks')
step(4.80,1.23,'05','Analyze valid data','Defined flight intervals; energy,\nposition dispersion and vibration')
step(.25,1.23,'06','Report findings','Per-flight results, uncertainty,\nexclusions and limitations')
line(ax,[(3.97,4.10),(4.80,4.10)]); line(ax,[(8.52,4.10),(9.35,4.10)])
line(ax,[(11.21,3.45),(11.21,2.53)])
line(ax,[(9.35,1.88),(8.52,1.88)]); line(ax,[(4.80,1.88),(3.97,1.88)])
ax.text(6.65,.44,'New flights only after safety and authorization checks; no induced in-flight failures.',ha='center',va='center',fontsize=7.25,color='#455966')
fig.savefig(OUT/'evaluation_workflow.pdf'); plt.close(fig)
