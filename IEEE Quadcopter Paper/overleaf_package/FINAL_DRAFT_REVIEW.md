# Editorial notes — six-page conference version

The authoritative paper is `main.tex`. It adapts the user-supplied draft to a
concise IEEE conference style informed by the attached examples. It has seven
numbered sections, five component, motor, wiring, setup and troubleshooting
tables, five supplied photos or screenshots, and exactly 12 references. IEEE
references are numbered in citation order; the references heading is unnumbered.

The supplied specifications are four 30-A ESCs, ArduCopter V4.7.1, a 3-kg
payload rating and flight height according to the applicable zone. Lighter
payload can improve thrust margin; it alone does not guarantee safe flight.
The table uses the standard ArduPilot Quad-X motor positions and rotations.
Check all outputs and directions with propellers removed.

The presentation describes the flight sequence qualitatively; actual flight
logs and measurements are required for numerical performance claims. Menu
settings and screenshots are not by themselves evidence of failsafe operation.
Confirm author details and permission for the supplied images. Do not reuse
figures from the attached papers without appropriate permission.

The PDF preview is six pages with a legacy compiler and substituted fonts.
Compile the source with Overleaf pdfLaTeX and inspect the final page count,
column balance, figure readability and target conference requirements. Adjust
`\IEEEtriggeratref{3}` if the reference columns need rebalancing.
