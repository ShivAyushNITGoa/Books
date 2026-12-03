PIXHAWK QUADCOPTER PAPER — OVERLEAF PACKAGE
Revised 2 December 2026. FOCUSED DESIGN-AND-METHODS DRAFT, NOT SUBMISSION-READY.

1. Upload this ZIP as a new Overleaf project; set main.tex as the main file.
2. Compile using pdfLaTeX. Overleaf supplies the required IEEEtran class.
3. Keep figures/ alongside main.tex. Diagram-generator scripts are optional;
   matplotlib is not required to compile the paper. Other evidence crops are
   retained in figures/ for review but not all are included in the manuscript.
4. Read FINAL_DRAFT_REVIEW.md. Confirm authors, venue, image rights and AI-use
   disclosure; replace placeholders. Actual experimental evidence is needed if
   the conference does not accept a design-and-methods contribution.
5. The motor figure shows standard ArduPilot Quad-X, not the incorrect numbering in the earlier source material. Verify frame, motor outputs and rotations with propellers removed.
   The system architecture is conceptual, not a verified wiring diagram.
6. The transmitter screenshot documents displayed failsafe-menu settings, not
   receiver output or a successful failsafe. Flight-mode and battery screens
   similarly do not establish current configuration or flight performance.
7. No verified mass, pack rating, thrust curve, flight logs, calibrated energy
   data or completed failsafe test was supplied. Do not interpret the paper as
   proof of airworthiness, payload capacity, endurance or autonomous capability.
8. Inspect the compiled PDF, layout, figure legibility, citations and page
   limits. A preliminary 8-page PDF preview was generated with a legacy
   JavaScript pdfTeX and substitute font shapes. Recompile with Overleaf
   pdfLaTeX and inspect its output before submitting.
9. The documents in the outer complete package are earlier supporting drafts;
   this main.tex is the authoritative restructured manuscript.

The manuscript follows the requested seven numbered sections and includes a
component table. IEEEtran normally formats References as an unnumbered heading.
The dynamics model is illustrative; Section IV proposes tests and Section V
reports only available observations, not unmeasured flight results.
