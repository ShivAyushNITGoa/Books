FIGURE 3 — EDITABLE LATEX QUAD-X MOTOR LAYOUT

Upload Figure_3_LaTeX_Overleaf.zip to Overleaf as a new project and compile
main.tex with pdfLaTeX. figure3_diagram.tex contains the editable TikZ code.
The standalone wrapper numbers this as Fig. 3 using \setcounter{figure}{2};
this line is only for the standalone preview. The code has not been compiled
in this environment.

For use in the IEEE paper, copy figure3_diagram.tex to the project, add
\usepackage{tikz} and \usetikzlibrary{arrows.meta} to the preamble, and insert
\input{figure3_diagram.tex} inside the desired figure environment. Use the
paper's normal figure numbering rather than the standalone counter. This is
an alternative; it does not alter or replace the original manuscript figure.
Check the paper's final page count, figure numbering and rendering in Overleaf.

The layout follows standard ArduPilot Quad-X motor numbering: front-left M3
CW; front-right M1 CCW; rear-left M2 CCW; rear-right M4 CW, viewed from above.
Reference: https://ardupilot.org/copter/docs/connect-escs-and-motors.html
Confirm the actual aircraft's configured motor mapping and test motor order
and rotation with propellers removed.
