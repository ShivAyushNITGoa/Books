PIXHAWK QUAD-X PAPER — EDITABLE SOURCE

CONTENTS
- main.tex: revised paper, with six figures and eight substantive tables.
- bib.bib: supplied research entries and the cited technical sources.
- figure_motor.tex, figure_system.tex, figure_control.tex: editable TikZ
  recreations of the three diagrams from the supplied manuscript source.
- figures/: the supplied photographs and screenshots used in the paper.

OVERLEAF
Upload the ZIP as a new project, select main.tex as the main document and use
pdfLaTeX. The figure inputs and image folder must remain alongside main.tex.
Overleaf normally runs BibTeX and reruns LaTeX automatically; for a local TeX
installation run pdflatex, bibtex, then pdflatex twice. IEEEtran.cls,
IEEEtran.bst, cite, TikZ and booktabs must be installed.

The locally generated PDF is a six-page preview, not a verified Overleaf
build. The local test used IEEEtran, the supplied IEEEtran BibTeX style and
multiple reference-resolution passes, but T1 fonts were unavailable locally,
so T1 font encoding was omitted in that preview. The source retains T1.
The preview uses Computer Modern rather than exact Times New Roman. The source
does not bundle or guarantee a Times New Roman font. Consequently font
appearance, float placement and page count can differ on Overleaf. The reference section is intentionally started on the sixth page;
if another environment changes pagination, review the final page and adjust
or remove the clearpage/IEEEtriggeratref commands near the end of main.tex.

WHAT CHANGED
- Rewrote and condensed the narrative across all seven sections, making each
  table and figure relevant in the surrounding text and avoiding unnecessary
  restatement. The supplied title is retained; the abstract was revised.
- Replaced manually typed reference numbers with BibTeX citations; the seven
  supplied research papers appear first, followed by five technical references.
  Navigation interference is cited only as related work; it was not tested here.
  Reference [11] cites the ArduPilot Copter documentation as one manual. The
  relevant individual manual pages are listed below for easier verification.
- Kept the six figures, image order, and eight tables. Diagrams were separated
  into editable TikZ files. The supplied radio screenshot crop is retained.
- Corrected the rough 3-kg payload claim to capacity not yet established, and
  made two small table clarifications: RTL behaviour depends on settings, and
  a low satellite count by itself is not diagnosed as a radio-link failure.
  No performance results or new tests were invented. The editable architecture
  diagram was subsequently corrected to Li-ion and 30 A; its power path and
  the photo annotation overlay follow the author's later directions. Reference
  [3] identifies PEMD 2020 and its 2021 publication year.

REFERENCE [11] — RELEVANT MANUAL PAGES
- Loiter: https://ardupilot.org/copter/docs/loiter-mode.html
- RTL: https://ardupilot.org/copter/docs/rtl-mode.html
- Radio failsafe: https://ardupilot.org/copter/docs/radio-failsafe.html
- Battery failsafe: https://ardupilot.org/copter/docs/failsafe-battery.html
- ESC calibration: https://ardupilot.org/copter/docs/esc-calibration.html
- Autopilot inputs/outputs: https://ardupilot.org/copter/docs/common-flight-controller-io.html
- Initial tuning: https://ardupilot.org/copter/docs/setting-up-for-tuning.html

AUTHOR CHECKS BEFORE SUBMISSION
1. The architecture diagram now states 30 A, as specified by the author.
2. The table, architecture diagram, and TeX overlay on the component photo now
   state Li-ion. The original photo remains unchanged. Confirm the exact cell
   charge limits and pack continuous/burst current ratings from documentation.
   The author-reported propulsion path is battery to power module to
   distribution board to ESCs to motors. The power module also connects to
   the Pixhawk power port. Verify current-sensing calibration and readings.
3. Confirm whether the approximately 2.5-kg value includes the flight battery;
   establish takeoff mass and payload only by appropriate measurements.
4. Confirm the reported test outcomes in the abstract and setup tables against
   flight records or firsthand observations. Screenshots alone cannot prove
   motor tests, all calibrations, mode performance or failsafe operation.
5. Confirm the frame image is representative of this build. Verify attribution
   and reuse rights for third-party images; a thumbnail or edited image alone
   does not establish permission.
6. Review all supplied bibliographic metadata against the original publications,
   check current aviation rules and venue requirements, and run the institution's
   approved similarity checker. Wording and attribution were reviewed, but no
   comprehensive plagiarism/similarity check has been performed.
