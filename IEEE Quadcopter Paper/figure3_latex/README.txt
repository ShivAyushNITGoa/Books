QUAD-X MOTOR LAYOUT — OVERLEAF PROJECT

Quick start:
1. Upload this ZIP as a new Overleaf project.
2. Set the compiler to pdfLaTeX (Menu > Settings > Compiler).
3. Set main.tex as the main document and click Recompile.
No additional font files or XeLaTeX are required for main.tex. It embeds the
supplied quad_x_diagram.pdf, whose diagram labels use Times New Roman. The
caption uses a Times-compatible LaTeX font, not exact Times New Roman.

The ZIP also contains editable.tex and figure3_diagram.tex. To edit the TikZ
layout, set editable.tex as the main document and use pdfLaTeX; it uses a
Times-compatible substitute rather than exact Times New Roman. To use exact
Times New Roman for editable LaTeX, configure fontspec with licensed font files
and XeLaTeX. Font files are not included. The main wrapper was test-compiled with JavaScript pdfTeX and substituted
fonts; the editable variant has not been compiled here. Neither has been
tested on Overleaf.

For the full paper, copy quad_x_diagram.pdf and insert it with graphicx and
an ordinary figure/caption. Omit the standalone figure-counter line. The
current draft numbers this motor figure 4, but numbering will change if
preceding figures change. The original manuscript remains unchanged.

Standard ArduPilot Quad-X viewed from above: front-left M3 CW/test D;
front-right M1 CCW/test A; rear-left M2 CCW/test C; rear-right M4 CW/test B.
Reference: https://ardupilot.org/copter/docs/connect-escs-and-motors.html
Confirm motor mapping and test rotation with propellers removed.
