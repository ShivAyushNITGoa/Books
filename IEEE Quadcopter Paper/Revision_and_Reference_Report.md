# Manuscript revision and reference report

## Scope and baseline

This report compares the current manuscript with the uploaded six-page file `Design__Assembly_and_Flight_Testing_of_a_Pixhawk_Based_Quadcopter_Using_ArduPilot_and_Mission_Planner (5)-2.pdf`, supplemented by the author's subsequent instructions and supplied images and papers. Other uploaded PDFs are earlier or alternative versions, so their individual layouts and wording can differ. The list below describes substantive changes, not every punctuation or line-break change.

The authoritative deliverables are `Updated_Manuscript_Overleaf.zip` and `Updated_Manuscript_Preview.pdf`. Earlier manuscript and figure packages were not all rebuilt after the latest corrections and should not be mixed with the current project without checking their contents.

## 1. Changes made since the uploaded manuscript

### Paper structure, language and evidence

1. Retained the title, authors, seven numbered sections and overall implementation-case-study focus. The abstract was rewritten in a more direct IEEE style while retaining the reported build and qualitative flight account. The unsupported claim of demonstrated reproducibility was changed to “practical reference”; “low-cost” was retained at the author's direction.
2. Condensed repeated setup, observations, limitations and future-work passages. The introduction now describes the cited studies as related work rather than claiming that their objectives are entirely distinct. No new controller, numerical performance advantage or successful test result was invented.
3. Retained a six-page local preview, the eight substantive tables and six numbered figures. The uploaded version had an additional workflow table: its image sequence is presented as Fig. 6 in the current manuscript, so the outcome and troubleshooting tables are now Tables VII and VIII.
4. Distinguished reported observations from what screenshots independently show. The flight account and future applications remain qualitative; the aircraft photograph alone is not presented as proof of a particular flight mode. Endurance, positioning and electrical performance are not reported as measurements.
5. Preserved the reported Stabilize, Loiter and RTL flight sequence. Clarified that position-based modes and RTL depend on an appropriate position estimate, configuration and return destination; applicable airspace rules must be followed.

### Hardware, wiring and figures

6. Changed the architecture's 35-A ESC label to the author's specified four SimonK 30-A ESCs; the control signal is described as PWM. An ESC rating is not a measured current or a battery-current rating.
7. Standardized the displayed battery description as 3S Li-ion, 11.1 V nominal. The original component photo remains unchanged; a LaTeX overlay changes the displayed battery annotation. Removed the unsupported universal 12.6-V full-charge statement and deferred charge limits to the actual cell specification.
8. Retained the 57.72-Wh calculation as nominal energy for 5200 mAh at 11.1 V, not measured usable energy or endurance. Removed the former unsupported battery-current claim.
9. Removed the claim of a rated 3-kg payload. The author described approximately 3 kg only as a rough total-aircraft-plus-payload estimate, not a measured maximum. The reported approximately 2.5 kg without payload remains; whether it includes the battery is pending.
10. Updated Table II and Fig. 4 to the author's corrected power path: battery → power module → distribution board → ESCs → motors, with the power module also connected to the Pixhawk. DC power, ESC-to-motor three-phase output and Pixhawk-to-ESC PWM are listed separately. The former uncertain dashed power-module connection was replaced by the reported arrangement.
11. Changed the Table II heading from “Signal” to “Connection/type,” and the Fig. 4 motor-output label from “3-Phase AC” to “Three-phase output.” Clarified that the Mission Planner link is wired USB, not a separate wireless telemetry radio.
12. Kept the confirmed Quad-X motor positions, rotation directions and test sequence; did not renumber the motors. The motor-layout, architecture and control diagrams are editable TikZ source files.
13. Added an explicit collective-thrust path to Fig. 5, called the diagram simplified and mode-dependent, and changed its output label from “PWM / DShot Signals” to “PWM Signals.”
14. Preserved the 16-image workflow order and single-column presentation. The radio-calibration screenshot uses a crop that removes its original top version bar; the image was not relabelled. The caption describes the workflow as an illustration. Image attribution and reuse rights still require checking.

### Model, modes and commissioning

15. Defined vertical position in the inertial frame and the centre-to-motor arm length; identified equal arm lengths, idealized 45° arm angles and body-axis conventions. The vertical-force equation is marked approximate for near-level flight. The torque signs were checked against the stated Quad-X layout and spin directions under these assumptions. The approximately 6.1 N per motor remains an ideal hover-demand calculation, not measured thrust.
16. Changed Table IV's climb outcome to conditional on vertical thrust exceeding weight. Changed yaw from “turns on the spot” to “rotates about the vertical axis,” without guaranteeing zero drift.
17. Recorded the author's physical switch assignments: up = Stabilize, middle = Loiter, down = RTL. The setup screen is not treated as proof of an in-flight switch test. Loiter now says it attempts position and height holding under a suitable position estimate; the GPS column is identified as applying to this aircraft.
18. Clarified firmware flashing: USB remains connected while the Mission Planner MAVLink connection is disconnected. ArduCopter V4.7.1 remains the author's reported aircraft firmware.
19. Recorded the author's account that the four SimonK ESCs were calibrated together using the transmitter and receiver, without the flight controller or software. The earlier Mission Planner attempt was reported inaccurate, but its cause and the signal-distribution wiring were not established. The text directs readers to compatible ESC/ArduPilot instructions and requires propellers removed for calibration and motor tests.
20. Added a precaution to disconnect power before swapping any two motor wires to reverse rotation. The motor-test direction check is identified as an author-observed test.

### Setup outcomes and troubleshooting

21. Attributed accelerometer completion, radio-bar movement and motor rotation checks to the author's firsthand observations, rather than implying that still screenshots alone prove those dynamic events.
22. Replaced the AUX-output diagnosis with the author's explanation: the AUX outputs were not mapped to the motor functions; the build used MAIN OUT 1–4. The text notes that compatible AUX outputs can drive motors when correctly configured.
23. Changed the calibration-data-loss row to the author's report that it occurred after some crashes, with no established cause; inspection and recalibration as needed are recommended instead of claiming every crash erased calibration.
24. The author requested that the compass-evidence row and GPS-connection troubleshooting row remain unchanged. The radio/arming troubleshooting row was restored to its earlier wording at the author's request and may be reconsidered later.

### References and deliverables

25. Converted citations to BibTeX-managed IEEE-style numbered citations, checked that the seven supplied primary papers appear first, and resolved the uploaded preview's unresolved citation markers. The current paper has 12 numbered references.
26. Corrected reference [1] to pages 396–401; corrected reference [3] to the 2021 IET publication of the PEMD 2020 conference paper and retained A. K. Josaph; corrected reference [7] to A. N. Abhishek. DOI metadata and DOI links were added for the seven primary papers and the modelling article.
27. Reference [11] now cites the ArduPilot Copter manual as one documentation source rather than treating several unrelated page links as a single chapter. Direct links to the pertinent Loiter, RTL, failsafe, ESC, I/O and tuning pages are in the project README.
28. Supplied an editable, self-contained LaTeX/figure ZIP and a matching locally built PDF. The preview uses Computer Modern and omits T1 encoding because the local test environment lacks those fonts; the source retains T1. A build on Overleaf and exact Times New Roman appearance have not been independently verified.

## 2. Bibliography and citation audit

All 12 citation keys are referenced in the source, resolve in the local PDF, and are numbered in first-citation order. The seven primary papers appear as [1]–[7]. Titles, authors, years and page ranges were checked against the supplied papers and, where applicable, publisher or institutional records. Author formatting follows the available publication records; it is not a claim that every personal naming preference has been independently confirmed.

| No. | Source and role | DOI or official source |
|---|---|---|
| [1] | Matosse et al., Pixhawk quadcopter; ICMIMT 2026, pp. 396–401 | https://doi.org/10.1109/ICMIMT69639.2026.11642871 |
| [2] | Velagić et al., autonomous quadcopter; ELMAR 2025, pp. 321–326 | https://doi.org/10.1109/ELMAR66948.2025.11194006 |
| [3] | Fareha et al., controller implementation; PEMD 2020, published 2021, pp. 485–490 | https://doi.org/10.1049/icp.2021.1078 |
| [4] | Natayu et al., multi-drone formation; ICEVT 2025, pp. 42–48 | https://doi.org/10.1109/ICEVT67191.2025.11184056 |
| [5] | Muliady and Utama, precision agriculture; ICE-SMARTec 2023, pp. 26–31 | https://doi.org/10.1109/ICE-SMARTECH59237.2023.10461948 |
| [6] | Sri et al., gesture-controlled drone; WAMS 2025, pp. 1–7 | https://doi.org/10.1109/WAMS64402.2025.11158324 |
| [7] | Abhishek et al., navigation-interference related work; CSNT 2025, pp. 540–546 | https://doi.org/10.1109/CSNT64827.2025.10968037 |
| [8] | Mission Planner overview | https://ardupilot.org/planner/docs/mission-planner-overview.html |
| [9] | Motor connections and motor-test guidance | https://ardupilot.org/copter/docs/connect-escs-and-motors.html |
| [10] | Mahony, Kumar and Corke, multirotor modelling; 2012, pp. 20–32 | https://doi.org/10.1109/MRA.2012.2206474 |
| [11] | ArduPilot Copter documentation, including modes, ESC calibration, I/O and failsafe guidance | https://ardupilot.org/copter/index.html |
| [12] | Government of India 2021 Drone Rules announcement | https://www.pib.gov.in/PressReleasePage.aspx?PRID=1749154 |

The [7] DOI follows the IEEE Xplore publication record and the PDF's IEEE Xplore footer; a different DOI string also appears in the article's printed header. Reference [12] is a 2021 announcement, not a substitute for checking current rules. Reference [11] is a manual-level citation; check whether the chosen venue requires separate citations for individual manual pages.

## 3. Items the author said would be supplied or decided later

1. **Battery details:** exact pack/cell model, manufacturer charge-voltage limits, and continuous/burst current ratings. Do not infer them from a similar-looking product or from initial-parameter calculator inputs.
2. **Mass and payload:** whether the approximately 2.5-kg figure includes the battery, how it was obtained, and any measured ready-to-fly mass or payload capacity. The approximate 3 kg is a rough total mass, not a tested payload or maximum.
3. **Flight and failsafe details:** flight dates, conditions, mode-switch evidence, logs or notes, receiver loss-of-link behaviour, configured battery/radio failsafe thresholds and actions, and any safe test results. Additional mode evidence may be provided later.
4. **“Low-cost” wording:** retained at the author's request; the author said they would later decide what to do with it. A costed component list and comparison could support it.
5. **Radio connectivity and arming row:** the author requested restoration of the older wording and may change it later. It still groups radio, satellite-count and safety-switch checks, which should not be interpreted as a proven single causal chain.

### Other checks still outstanding

- Verify permissions, licences and any required attribution for third-party images, and confirm that the frame image represents the actual build.
- Record how the four ESC signal leads were distributed during the reported simultaneous receiver-based calibration, if that information becomes available.
- Confirm flight firmware and setup outcomes against records when available. The author chose to leave the compass-evidence and GPS-troubleshooting rows as they stand; the existing compass image alone does not show full calibration bars.
- Check the target venue's citation and figure requirements and current aviation rules before submission. A limited exact-text overlap check is not an institutional plagiarism or similarity assessment.
