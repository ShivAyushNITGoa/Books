# Final-draft review and submission checklist

Status: **editorially revised design-and-methods draft, not submission-ready**.
Review date: 2 December 2026; updated with supplied screenshots and presentation. Main manuscript: `main.tex`.

## Scope and evidence audit

- The supplied `Drone_Project_Report (1).pdf` and `Drone_Project_Presentation
  (3) (3).pdf` are sources for the platform description and reported flight
  modes. The user also supplied Mission Planner screenshots. Its reported tests are not treated as
  independently verified results. The separately supplied component-list PDF
  was empty, so it cannot corroborate specifications.
- The paper's title now says *proposed evaluation*: no flight dataset,
  calibration records, independent position reference, measured thrust or
  measured battery performance were provided. No measurements have been
  invented. A proposed method is not a completed experiment.
- Mission Planner screenshot image-4.png has a DISCONNECT control and its
  title displays ArduCopter V4.7.1 (dbe79216) on Pixhawk1; this supports the
  displayed version for that captured session. It does not verify current
  firmware, physical board revision, calibration or build features. The
  screenshot shows disarmed, not ready, a safety-switch pre-arm warning and
  GPS: No Fix. Image-1.png includes historical QUAD/X and RC-not-found
  messages, but the current state and motor assignments require confirmation.
  Images 2 and 3 show a disconnected interface. Do not change firmware based
  only on these screenshots.
- The additional controller close-up (image-29.png) shows an enclosure labelled
  Pixhawk 2.4.8; this does not authenticate the physical board revision or
  verify any connection. The accelerometer setup page (image-8.png) shows
  options only, not a successful calibration. The compass screenshots (images
  9 and 10) display LSM303D / SPI as priority 1 and HMC5883 / I2C as priority
  2; the latter is marked external and both first and second use boxes are
  checked. They do not establish current configuration, calibration success,
  physical orientation, or sensor accuracy. Verify by current parameter
  export and the appropriate supervised checks.
- The user clarified that important transmitter images should be used. The
  failsafe figure is cropped from user-supplied image-8.jpeg, showing Ch3
  -100%, Ch4 0%, Ch5 -80%, and Ch6 off. Those are displayed transmitter-menu
  settings, not measured PWM or proof of receiver/flight-controller behavior.
  The image-14.jpeg output-mode menu shows PPM and i-BUS selected, but does not
  verify the actual receiver connection or live signal. Avoid treating any
  setting as universally safe; perform appropriate propeller-free checks.
- The new power-module figure is cropped and rotated from image-19.jpeg. The
  photo does not prove wiring polarity, ratings, calibration or power state;
  soldered conductive areas appear exposed. With the battery and other power
  sources disconnected, a competent person should inspect insulation and
  mechanical security before operation. The photo alone does not prove a fault.
- Image-24.jpeg shows a Motor Test interface with class Quad, type X, and
  motor A: 1 CCW, B: 4 CW, C: 2 CCW, D: 3 CW; the cropped figure omits the
  device identifier. The screenshot does not show a completed test or verify
  physical positions, output wiring or rotation. Conduct any motor checks
  with all propellers removed and appropriate supervision.
- Images 21 and 22 show initial-parameter inputs: 10-in airscrew, three cells,
  Li-ion, 4.1 V full and 2.8 V discharged per cell. One capture reports an
  update; it is not evidence of actual chemistry, safe thresholds, current
  parameters or a completed tune. The suggested battery failsafe and fence
  checkbox appears unchecked in the input view, which does not determine the
  features' actual status. Obtain pack specifications and current parameters.
- Image-25.jpeg shows power-distribution solder joints with visible conductive
  areas. With the battery and all other power sources disconnected, have a
  competent person assess insulation, clearance and mechanical integrity;
  the photograph does not establish electrical safety or prove a fault.
- Image-27.jpeg associates transmitter Channel 5 with SwB, but does not prove
  the receiver signal or any configured flight-controller mode. Image-23.jpeg
  is a map with an empty visible mission table; it is not evidence of a flown
  mission, and its location and device identifier are not reproduced here.
- Image-29.jpeg highlights the quadcopter frame icon and X/Y6A option; it
  supports only the displayed selection, not current configuration. Image-35
  shows flight-mode slots Stabilize, Stabilize, AltHold, Loiter, Stabilize and
  RTL. Simple is checked for slots 2 and 6, Super Simple for slot 2; the
  screen reports current mode Stabilize and channel 5 value 0. The cropped
  flight-mode figure omits the device identifier. These are indications, not
  proof of saved settings, link operation, flown modes or flight performance.
- Image-32.jpeg shows zero channel values on the radio-calibration screen;
  the screenshot cannot diagnose the cause or confirm calibration. Image-34
  shows ESC type Normal, output PWM fields 1000/2000, spin-armed and
  spin-minimum fields 0.050, and spin-maximum 0.950. It does not demonstrate
  ESC calibration or establish that these settings are appropriate. Check
  present settings and use the correct supervised, propeller-free procedures.
- Image-28.jpeg shows a parameter-comparison row with its name truncated as
  MOT_THST_HO..., displayed value 0.5026016 and proposed value 0.2. The image
  alone does not establish the full name, a write, current value or correct
  tuning; do not recommend applying either number based on the screenshot.
  Images 30, 31 and 33 repeat compass or accelerometer screens already noted.
- The presentation overview lists 35 A ESCs, but its slide 12 lists 30 A;
  verify the installed ESC labels and ratings.
- The 2.5 kg mass, 1–1.5 kg payload and battery data are report claims. The
  appendix also mentions a conflicting mass. No payload capacity is proven.
  The thrust-to-weight table uses a vendor value as a **hypothetical**, not as
  measured aircraft performance. Do not use it to approve flight.
- The new motor graphic is based on the official ArduPilot **standard Quad-X**
  layout, rather than the reported motor diagram. Other frame types and output
  assignments differ. Confirm frame setting, controller orientation, each motor
  output and rotation through a propeller-free test; verify propeller type and
  orientation separately before any authorized operation.
- The system block diagram is conceptual; the power-module connection
  combines supply and monitoring signals for visual clarity and is not a
  pinout. The top-view photo is taken from the newly supplied image-5.jpeg;
  a copy also appears on page 5 of the supplied report. The 1045 close-up is
  cropped and rotated from newly supplied image-4.jpeg, and verifies only the
  marking visible on one blade. Confirm aircraft identity, photo ownership,
  attribution and publication rights. The Mission Planner screenshot is
  cropped from user-supplied image-4.png; the map and device identifier were
  removed. Confirm interface/image rights.
- The methodology distinguishes onboard-estimated position dispersion from
  absolute accuracy, electrical energy from propulsive efficiency, and a
  propeller-free failsafe check from airborne recovery. GPS/RTL capability,
  obstacle avoidance and payload safety are not established by the report.
- Environmental sensing, imaging, education and coastal monitoring are
  future applications, not demonstrations. Cited results from other vehicles
  do not transfer automatically to this one.

## Required before submitting

1. Confirm authorship and author order, affiliations, funding and conference
   details; the presentation lists project members, but that alone does not
   establish the paper's authorship. Follow anonymous-review rules and limits.
2. Identify the intended venue and confirm that it accepts design/methods
   papers; if it requires experimental results, obtain genuine data and replace
   the results placeholders and missing-data tables. Do not submit placeholders.
3. Verify every component label, all-up mass, battery chemistry and ratings,
   propulsion margin, actual firmware/build and configuration. Resolve the
   conflicting source-report values; save evidence and parameter files.
4. Supply original flight logs, calibration records, test dates, all attempted
   flights including aborted tests, weather, measured uncertainty, and
   independent references where absolute accuracy is claimed. State how
   intervals and exclusions are selected and report independent flight counts.
5. Confirm ownership, identity, attribution and reproduction permission for
   `figures/aircraft_overview.jpg`, `figures/propeller_marking.jpg`,
   `figures/power_module_photo.jpg`, `figures/transmitter_failsafe.jpg` and
   `figures/mission_planner_status.png` and
   `figures/mission_planner_motor_test.jpg`, and
   `figures/mission_planner_flight_modes.jpg`, or remove/replace the images. Check
   sources and any publication rights for all figures and references.
6. Verify current site rules, airspace, registration, pilot and institutional
   authorization, and complete a documented safety assessment before any new
   flight. Do not treat a bench test or vendor estimate as airworthiness proof.
7. Confirm the conference permits AI-generated content. IEEE requires AI
   disclosure identifying the system, affected parts and level of use; the
   existing acknowledgment is an author-action placeholder that must be
   completed truthfully and adapted to the target conference's requirements.
8. Compile `main.tex` in Overleaf using pdfLaTeX, inspect page breaks, tables,
   figures, references, warnings and page count, and follow the venue's final
   PDF requirements. A local TeX compiler was not available in this workspace;
   only static LaTeX and archive checks were run.

## Verified source checks used in the revision

- ArduPilot, motor order and Mission Planner test labels:
  https://ardupilot.org/copter/docs/connect-escs-and-motors.html
- ArduPilot, firmware resource limitations:
  https://ardupilot.org/copter/docs/common-limited-firmware.html
- ArduPilot, radio failsafe state-dependent behavior:
  https://ardupilot.org/copter/docs/radio-failsafe.html
- ArduPilot, power-monitor configuration and calibration:
  https://ardupilot.org/copter/docs/common-power-module-configuration-in-mission-planner.html
- IEEE, author submission and AI disclosure policies:
  https://conferences.ieeeauthorcenter.ieee.org/author-ethics/guidelines-and-policies/submission-policies/
- Assmann et al., published multispectral vegetation-monitoring citation:
  https://doi.org/10.1139/juvs-2018-0018

The DOCX manuscript and research plan in the outer complete ZIP are earlier
working documents. The authoritative revised LaTeX is the `main.tex` in the
nested Overleaf ZIP; reconcile the older documents before using them elsewhere.
