# Deep consistency and language review

**Reviewed version:** manuscript and six-page preview at commit `badff7b`. This is an analysis, not a manuscript revision or a flight-safety certification. The author's latest choices—Li-ion, 30-A ESCs, ArduCopter V4.7.1, PEMD 2020 published in 2021, and the specified propulsion wiring—are treated as authoritative descriptions, with remaining hardware details unverified. References to figures and tables use their compiled numbers. `main.tex` line numbers below refer to this reviewed version.

## Update: reference [1] supplied

The author subsequently supplied the six-page Matosse et al. paper. Its printed conference pages are **396–401**, and its DOI is **10.1109/ICMIMT69639.2026.11642871**; these were corrected in the current bibliography. A separate normalized exact-token comparison of the current manuscript text against this paper, excluding references where detected, found three shared six-token sequences and no shared eight-token sequences. Two six-token matches arise from the common model name “Pixhawk 2.4.8 flight controller”; the other is a generic power-path phrase. A check against the other six supplied papers found no shared six- or eight-token sequences. These narrow extraction-based checks are not a plagiarism assessment or clearance.

## Revision status

The original findings below are historical. Subsequent changes clarified climb and yaw, mode assignment and Loiter, ESC calibration, AUX mapping, post-crash calibration loss, power wiring, control-model assumptions and the collective-thrust path. The author confirmed firsthand radio, accelerometer and motor observations. Reference [1] pages and references [3] and [7] author initials were corrected. Related-work wording, signal terminology, firmware-installation wording and safety notes were also revised.

The author chose to retain the existing compass-evidence row, GPS-troubleshooting row and single-column workflow figure, and deferred decisions on the radio/arming row, aircraft mass and “low-cost” wording. Still needed before submission: battery and mass documentation, flight and failsafe records, signal-distribution details, image permissions, and confirmation of venue reference requirements. Do not treat missing records as proof that reported events did not occur. A later bibliography audit added DOI links and changed reference [11] to cite the Copter documentation as a manual; direct page links are provided in the manuscript README. See `Revision_and_Reference_Report.md` for the current change list and citation audit.

## 1. Direct conflicts and potentially misleading statements

### 1.1 Throttle versus climb — Table IV and Section III (lines 163 and 174)
- **Finding:** Table IV says that increasing throttle makes the aircraft climb. The surrounding text correctly says a climb requires upward thrust greater than weight. Increasing throttle alone cannot guarantee enough thrust, especially if the aircraft is overloaded or already near its limits.
- **Suggested wording:** “All motors generally increase thrust; a climb results if the vertical thrust exceeds weight.” This is an idealized explanation, not a flight-performance result.

### 1.2 Stated evidence for compass calibration — Tables VI–VII and Fig. 6 (lines 203, 248)
- **Finding:** Table VII says both compasses were calibrated, supported by “both bars full.” The supplied compass screenshot shows two detected/enabled compass entries but empty calibration bars, and the screenshot does not show a success message. The image cannot substantiate the specific “bars full” evidence statement. It might have been taken before calibration; it does not prove calibration failed.
- **Action:** Locate a completion message, parameter record, or firsthand test record; otherwise describe the screenshot as showing detected/configured compasses, not proof of completion.

### 1.3 Flight-mode proof — Tables V–VII and Fig. 6 (lines 183–190, 206, 251)
- **Finding:** The mode screenshot lists Stabilize, AltHold, Loiter and RTL across six PWM slots and displays “Current PWM: 5: 0.” It shows configuration choices but does not, by itself, show a live three-position switch test or that every selected mode was entered in flight. Table VII’s “three modes switch correctly” supported by “Current Mode display” therefore needs a recorded test. The AltHold entry in another PWM slot is **not automatically a contradiction**: a three-position switch might use only a subset of slots.
- **Action:** Confirm actual three switch positions and PWM values with a video, dated bench notes or log; confirm whether Simple/Super Simple options shown for some slots were active during the actual flights.

### 1.4 ESC calibration instructions versus “see below” — Table VI and text (lines 205 and 236)
- **Finding:** “Calibrate from the transmitter (see below)” points to later text that only states the method is equipment-dependent; it does not give a complete method. “Propellers removed; full throttle” omits entry/exit conditions and could be mistaken for a complete standalone procedure. Table VIII similarly says only to calibrate with throttle at maximum.
- **Action:** Identify the exact ESC and method, then refer clearly to the [ArduPilot Copter ESC-calibration documentation](https://ardupilot.org/copter/docs/esc-calibration.html) and the ESC manufacturer's instructions. Keep propellers removed and do not present the short table as a safe complete procedure.

### 1.5 Calibration-data loss — Table VIII (line 269)
- **Finding:** The row lists “aircraft movement during power-up or a crash” as the cause of *calibration data loss*. Movement may affect initialization and a crash may warrant inspection or recalibration, but these facts do not by themselves establish that saved calibration data was erased. The paper provides no record proving this cause.
- **Action:** Describe the observed initialization or calibration symptom separately from the suspected cause. Follow applicable checks and inspect after a crash; do not claim data loss without evidence.

### 1.6 AUX outputs — Table VIII versus immediately preceding paragraph (lines 258–265)
- **Finding:** The prose correctly says compatible AUX outputs can drive motors if configured, while the table's cause “ESC signal leads connected to AUX OUT ports” reads as though AUX is inherently incorrect. It could be true for this build's actual mapping but should say so.
- **Suggested wording:** “ESCs were connected to AUX outputs without matching output configuration, if confirmed.” The [ArduPilot I/O documentation](https://ardupilot.org/copter/docs/common-flight-controller-io.html) explains that capabilities depend on controller and configuration.

### 1.7 GPS and arming — Table VIII (line 267)
- **Finding:** The row combines radio connectivity, arming, satellite count and safety switch, which can imply they are a single causal chain. A poor position estimate can prevent entry to position-dependent modes or arming depending on settings; it is not generally proof of a radio fault. Stabilize does not inherently require GPS.
- **Action:** Treat radio, safety-switch state and position/pre-arm messages as separate diagnostics and record the actual error.

### 1.8 Power-module diagram — Fig. 4 and Table II (lines 128–135, 140; `figure_system.tex` lines 38–43)
- **Finding:** The author-specified battery → distribution board → ESC → motor path is represented. A dashed link between the power module and distribution board is explicitly marked unverified. However, Table II lists a “Current” signal without confirming how or whether the module senses the *whole propulsion current*. A module connected to a branch downstream of the PDB would not necessarily sense all propulsion current; the dashed line is not a verified physical schematic.
- **Action:** Obtain a close wiring photo or wiring sketch identifying the module's input/output and current-sense location before claiming complete current measurement. Do not rewire hardware from the conceptual figure alone.

### 1.9 Control diagram — Fig. 5 and Section III (line 177; `figure_control.tex`)
- **Finding:** Fig. 5 shows “Desired Attitude & Thrust” entering the attitude controller but only “Desired Angular Rates” passing onward, followed by “Torque Commands” into the mixer. It does not explicitly show collective thrust reaching the mixer. A real mixer needs a collective/thrust demand as well as attitude/rate-related commands; the missing branch makes the drawing incomplete if read literally. The paper already calls the cascade simplified, and its active paths depend on mode.
- **Action:** With figure-edit permission, add a conceptual collective-thrust path to the mixer and label the figure conceptual/mode-dependent; verify the details against the applicable ArduPilot version. Do not describe the diagram as an exact firmware block schematic.

### 1.10 Radio screenshot firmware provenance — Fig. 6 (line 226)
- **Finding:** The original radio-calibration screenshot displays V4.8.0-dev; the paper and several other screenshots state V4.7.1. The visible version title was cropped, not changed. Different sessions, controllers or dates could explain this; the screenshot alone does not prove the flight firmware was 4.8.0-dev.
- **Action:** Confirm actual flight firmware from flight logs and preserve the unedited screenshot. Document provenance or replace the screenshot with one from the verified setup.

## 2. Specific claims that need supporting information

These are **evidence gaps**, not findings that the events did not occur.

1. **Title and abstract—flight tests:** The photograph shows an aircraft airborne, but not the active mode, duration, route, return behavior or test outcome. The abstract states successful Stabilize, Loiter and RTL tests. Ask for dates, flight records, pilot notes or logs for each mode and what counted as success.
2. **Abstract—“reproducible”:** The build description can be useful without establishing independent reproducibility. Firmware parameters, wiring pinouts, motor/ESC models, calibration outcomes and test conditions are incomplete. A more cautious proposed phrase is “a practical reference for similar builds,” subject to author approval.
3. **Abstract—“low-cost”:** No costed bill of materials, currency, purchase date or comparator appears. Provide one or treat “low-cost” as an unsupported comparative description.
4. **Table VII—accelerometer:** The supplied screenshot shows the calibration page/buttons, not all six orientations or a completion message. The stated outcome may be based on observations not included here; identify the source.
5. **Table VII—radio:** A static screen showing bars at particular values does not show all channels moving through their range or successful saved calibration. The source screenshot is also from a different displayed firmware build.
6. **Table VII—motor direction and ESC method:** A 5%/2-second motor-test screen shows configured test inputs and expected order, not actual rotation, simultaneous start or superiority/inaccuracy of a particular calibration method. Observations/video and the exact test procedure are needed.
7. **Tables VI/VIII—failsafe:** The method says to set radio and battery failsafes, and the troubleshooting table reports a failsafe malfunction/correction. Actual thresholds, receiver loss behavior, configured response and controlled test result are not supplied. Do not treat RTL selection alone as a failsafe test.
8. **Mass and payload:** “About 2.5 kg (no payload)” has no documented weighing method and may or may not include the flight battery. The author's 3 kg was a rough total-mass estimate, not a payload rating or a demonstrated maximum. Label the 2.5-kg value clearly as estimated if that is its provenance. In Table I “all-up weight” should more precisely be “ready-to-fly mass without payload,” in kg, after confirming the battery is included.
9. **Battery:** 11.1 V is described as nominal, not a fixed operating voltage. The 5200 mAh × 11.1 V calculation is nominal energy, not measured usable energy. Exact charge limits, pack continuous/burst current, voltage sag, cells, charger settings and monitoring remain unknown. The screenshot's 4.1/2.8 V per cell are initial-calculator inputs, not verified manufacturer limits or proof of actual pack voltage.
10. **Electrical/propulsion safety:** Four 30-A ESC ratings do not establish a safe battery current, safe motor current or aircraft thrust margin. The similar seller listing discussed in the earlier audit is not positive identification of the installed pack.
11. **Experimental setup:** The paper does not supply test date, location conditions, actual flight mass, flight count, duration, takeoff/landing sequence, success criteria, controller tuning, logs, failed attempts, or test boundaries. Future applications and numerical performance are appropriately identified as unproven.
12. **Troubleshooting causation:** Table VIII reports causes and remedies for GPS, soldering, orientation, vibration and calibration. Without event records these are reported case-specific diagnoses, not demonstrated universal cause-and-effect. Inspection and corrections should follow the actual hardware and official instructions.
13. **Firmware and hardware:** The author specifies V4.7.1 and several screenshots show it. Record the flight log/version and actual Pixhawk board target; the presence of a 4.7.x target for a Pixhawk family does not independently verify this particular aircraft's installation or feature set.

## 3. Diagram, equation, table and image review

- **Fig. 2 photo annotation:** A TeX overlay displays “3S Li-ion” in the PDF; the underlying original photo still contains “3S lipo.” This is deliberate preservation, not a new mismatch in the displayed PDF. Anyone reusing the raw image must know that it has the older annotation.
- **Fig. 3 / Table III:** Motor positions and clockwise/counterclockwise directions agree with each other. The supplied Mission Planner motor-test screenshot also lists A=1 CCW, B=4 CW, C=2 CCW, D=3 CW. This supports agreement of the *displayed configuration*, not that each physical motor rotated correctly.
- **Equations (1)–(4):** Under the stated right-handed axes, equal arm length and vertical-thrust assumptions, the shown roll/pitch/yaw torque signs agree with Table III. The estimated 6.1 N per motor follows from 2.5 kg × 9.81 / 4 ≈ 6.13 N and is ideal hover demand, not tested thrust. Clarify that `l` is the center-to-motor arm length and that z is the vertical inertial coordinate for (1); yaw reaction torque signs assume the stated viewing/rotation convention.
- **Table IV:** The motor-speed changes are idealizations; real controllers and conditions determine individual outputs. Yaw “turns on the spot” describes an idealized rotation and does not guarantee zero translation.
- **Table V:** “GPS: Yes” is a practical description of this GPS-equipped setup, not a universal rule: ArduPilot can use other valid position sources. Loiter attempts to hold position and altitude under suitable conditions, not an unconditional guarantee; RTL can use configured rally points and behavior.
- **Fig. 4:** The ESC-to-motor connection is represented as three-phase output; it is not a direct DC supply to motors. “USB Telemetry” denotes a wired configuration/telemetry connection, not a separate wireless telemetry radio. The 2.4 GHz transmitter-to-receiver control link is still wireless.
- **Fig. 5:** In addition to the omitted collective-thrust path noted above, labels such as EKF-estimated rates and PWM/DShot are generalized. They should not be read as proof that this build used DShot; its system diagram and wiring table specify PWM.
- **Fig. 6:** Sixteen images are compressed into one column, making labels and screenshots difficult to verify in the PDF. A configuration image documents a screen, not necessarily completion. The frame thumbnail's reuse rights and representativeness are unverified. The flight photo supports an airborne aircraft but not the claimed flight-mode details.
- **Table II:** Its “Signal” heading also contains DC power; “Connection/type” would be clearer. “Three-phase output” correctly applies to ESC-to-motor, not PDB-to-ESC.
- **Table VI:** The paper says USB configuration, but each procedure may require a different power state. The firmware row says disconnected during installation: specify the MAVLink session disconnection and when USB is reconnected, according to the actual installer, rather than implying the board must remain physically unplugged during flashing.
- **Table VII:** “Evidence” mixes screenshots, observations and conclusions. Add an evidence type/source and separate “reported” from independently verified outcomes.
- **Table VIII:** Use cases/suspected causes rather than universal diagnoses; “recalibrate after every crash” is an overbroad instruction unless supported by a specific procedure. Inspect, address damage and follow the relevant manufacturer/ArduPilot guidance.

## 4. Similar, repeated and imprecise language

### Repetition within this paper

1. Abstract, Introduction, Section IV and Conclusion all list assembly/configuration/flight testing. Some repetition between abstract and conclusion is normal. The Introduction can state the contribution once and let the Methods table carry the step list.
2. The absence of quantitative endurance, positioning and electrical performance appears in the Abstract, Results, Applications and Conclusion. Retain it once in the Abstract and once in Results; combine the last two into a concise future-work sentence if a later revision is authorized.
3. The phrase “configuration and calibration” and the same procedures appear in Table VI, Fig. 6 and Table VII. Give each a different job: Table VI = steps, Fig. 6 = visual context, Table VII = observed outcomes/evidence; refer rather than repeat.
4. “Position estimate, home location and configuration” recurs near flight modes and testing. The first passage can explain the requirement; the second can point to the actual preflight check and reference the first.
5. “Payload capacity not established” appears in Table I, Results and Conclusion; this is justified as a safety limitation but can be stated more economically.

### Terminology to standardize

- Use **mass (kg)**, not weight (kg); reserve weight for force (N). Explicitly distinguish *ready-to-fly*, *without payload*, *all-up*, *payload* and *maximum takeoff mass*.
- Use **3S Li-ion, 11.1 V nominal**, distinguishing nominal voltage, manufacturer charge limit, actual measured voltage and failsafe thresholds.
- Use **30-A ESC rating** versus measured ESC/motor current and total pack current; these are not interchangeable.
- Distinguish a **flight mode**, a **flight-mode switch**, an RC channel's PWM value, the RC link, and a separate wireless telemetry link.
- Distinguish **calibration initiated**, **calibration completed**, **saved parameters**, **bench-tested**, and **flight-tested**.
- Use **Return-to-Launch (RTL)** consistently; a return destination can depend on configuration.
- Use **GPS/GNSS**, **position estimate**, **home**, and **rally point** accurately; a satellite count alone does not establish position quality.
- “Designed,” “assembled,” and “configured” have different implications. A purchased F450-style frame and standard firmware can still be an implementation study; distinguish original design work from integration.
- Replace ambiguous “3-phase AC” with “three-phase ESC output” if desired; specify whether “PWM” means flight-controller ESC command or RC mode-channel pulse width.

## 5. Similarity to supplied research and references

A limited exact-phrase check compared extracted text from the current paper's six pages, excluding its References section, against the six available supplied PDFs numbered 2–7. Normalized case, punctuation and line breaks; no contiguous exact six-word (and hence no eight-word) sequences were found in those extracted texts. This is **not a plagiarism or similarity clearance**: PDF extraction can miss text, figures and equations; the check did not cover all publications, web pages, the full first reference, paraphrasing, translations, ideas, or non-text images. It was not an institutional similarity scan. Technical terms and generic descriptions can naturally recur.

The Introduction names all seven sources in a single sentence, but it does not explain clearly what each contribution adds or how this case differs. References [2] and [3], for example, also concern implementation; “objectives distinct” should not be read as claiming all underlying assembly or controller concepts are novel. A concise comparison would improve attribution without claiming originality for standard tools. Verify that no figures or wording from external work require additional permission or attribution.

Bibliography details to check:
- **[1]** The first source PDF was not among the six numbered research PDFs available in this workspace; independent publisher verification of the full authors, spelling, conference and pages remains incomplete. Do not infer it is incorrect solely from missing evidence. Please supply the first paper or publisher record.
- **[3]** PEMD 2020 / 2021 publication is now consistent with the IET record. The compiled entry prints “A. Josaph,” while the supplied paper/publisher record names “A. K. Josaph”; review BibTeX initials.
- **[7]** The supplied paper names “Abhishek A N,” while the compiled entry renders “A. Abhishek”; verify the author's preferred surname/initials and preserve both A and N if applicable.
- **[11]** Loiter and radio-failsafe pages are grouped into one numbered entry to meet the 12-reference requirement. Verify that the target conference allows this and cite the specific official ESC calibration page for the ESC procedure if revising citations.
- Confirm author names, pages, venue and publication details for all references against authoritative records. Availability of a paper or mention in related work does not itself establish its applicability to this specific build.

## 6. Priorities and author questions

**First:** resolve the power-module wiring/current-sense arrangement, pack model/current and flight/failsafe records. **Next:** correct Table IV, ESC instruction cross-reference, compass/mode evidence descriptions, AUX and calibration-loss wording, and conceptual thrust path in Fig. 5. **Then:** verify citation initials, reference [1], image rights, terminology and repetitions. Protected text, figures and tables should only be revised with the author's permission.

Questions: (1) Where is the power module installed relative to battery and PDB? (2) What is the exact battery/cell model and continuous/burst current? (3) Was 2.5 kg measured with the battery installed? (4) Are there logs or dated notes for mode and failsafe tests? (5) Can you supply the first cited paper and the original calibration completion evidence?

## Source checks

- ArduPilot Copter ESC calibration: https://ardupilot.org/copter/docs/esc-calibration.html
- ArduPilot motor connections: https://ardupilot.org/copter/docs/connect-escs-and-motors.html
- ArduPilot autopilot I/O: https://ardupilot.org/copter/docs/common-flight-controller-io.html
- ArduPilot flight modes: https://ardupilot.org/copter/docs/flight-modes.html
- ArduPilot Stabilize and RTL: https://ardupilot.org/copter/docs/stabilize-mode.html and https://ardupilot.org/copter/docs/rtl-mode.html
- ArduPilot flight-mode PWM configuration: https://ardupilot.org/planner/docs/common-rc-transmitter-flight-mode-configuration.html
- IET record for [3]: https://digital-library.theiet.org/doi/10.1049/icp.2021.1078
