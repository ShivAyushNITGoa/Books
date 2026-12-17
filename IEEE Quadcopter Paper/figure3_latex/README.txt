QUAD-X MOTOR LAYOUT — EDITABLE LATEX AND VISUAL PREVIEW

Figure_3_Quad_X_LaTeX_Preview.pdf is a visual preview independently generated
from the editable TikZ source, not a LaTeX compilation. It embeds Times New
Roman. In the user's current draft the motor layout is Fig. 4; numbering will
change if preceding figures are added or removed.

For the editable standalone project, upload your licensed Times New Roman
font files into a fonts/ folder in Overleaf, with these exact names:
  Times New Roman.ttf
  Times New Roman - Bold.ttf
  Times New Roman - Italic.ttf
  Times New Roman - Bold Italic.ttf
Then compile main.tex with XeLaTeX. The font files are not included in this
package. The LaTeX has not been compiled here. The standalone figure counter
sets Fig. 4 for preview only; omit that counter in the full paper.

To insert the source into the main paper: include fontspec and configure the
same font in the preamble, add \usepackage{tikz} and
\usetikzlibrary{arrows.meta}, then \input{figure3_diagram.tex} within a figure
environment. Compile the entire paper with XeLaTeX and check pagination.
This alternative does not change the existing manuscript or original figure.

Standard ArduPilot Quad-X viewed from above: front-left M3 CW/test D;
front-right M1 CCW/test A; rear-left M2 CCW/test C; rear-right M4 CW/test B.
CW and CCW denote clockwise and counterclockwise rotation viewed from above.
Source: https://ardupilot.org/copter/docs/connect-escs-and-motors.html
Confirm the aircraft's configured motor mapping and check motor order and
rotation with all propellers removed.
