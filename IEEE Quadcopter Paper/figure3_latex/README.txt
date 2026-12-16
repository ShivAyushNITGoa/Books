FIGURE 3 — EDITABLE LATEX QUAD-X MOTOR LAYOUT

Upload Figure_3_LaTeX_Overleaf.zip to Overleaf as a new project and compile
main.tex with pdfLaTeX. figure3_diagram.tex contains the editable TikZ code.
The standalone wrapper numbers this as Fig. 3 using \setcounter{figure}{2};
this line is only for the standalone preview. The code has not been compiled
in this environment. The companion PDF is an independently generated visual
preview, not a LaTeX compilation.

For use in the IEEE paper, copy figure3_diagram.tex to the project, add
\usepackage{tikz} and \usetikzlibrary{arrows.meta} to the preamble, and insert
\input{figure3_diagram.tex} inside the desired figure environment. Use the
paper's normal figure numbering rather than the standalone counter. This is
an alternative; it does not alter or replace the original manuscript figure.
Check the paper's final page count, figure numbering and rendering in Overleaf.

The diagram shows the standard ArduPilot Quad-X layout (viewed from above):
front-left M3, CW, test D; front-right M1, CCW, test A; rear-left M2, CCW,
test C; rear-right M4, CW, test B. CW means clockwise; CCW means
counterclockwise. Letters correspond to the standard motor-test sequence.
Reference: https://ardupilot.org/copter/docs/connect-escs-and-motors.html
Confirm the actual aircraft's configured motor mapping and test motor order
and rotation with all propellers removed.
