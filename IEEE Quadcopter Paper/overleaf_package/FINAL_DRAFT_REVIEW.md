# Final-draft review and submission checklist

Status: **editorially revised design-and-methods draft, not submission-ready**.
Review date: 2 December 2026. Main manuscript: `main.tex`.

## Scope and evidence audit

- The supplied `Drone_Project_Report (1).pdf` is the source for the platform
  description and reported flight modes. Its reported tests are not treated as
  independently verified results. The separately supplied component-list PDF
  was empty, so it cannot corroborate specifications.
- The paper's title now says *proposed evaluation*: no flight dataset,
  calibration records, independent position reference, measured thrust or
  measured battery performance were provided. No measurements have been
  invented. A proposed method is not a completed experiment.
- The report claims a Pixhawk 2.4.8 and ArduCopter 4.7.1; actual board ID,
  flash size, installed firmware, build features, calibration and parameter
  export must be checked. Do not change firmware based only on this paper.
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
  pinout. The original photo is from report page 5, with publication rights,
  attribution and aircraft identity to be confirmed by the authors.
- The methodology distinguishes onboard-estimated position dispersion from
  absolute accuracy, electrical energy from propulsive efficiency, and a
  propeller-free failsafe check from airborne recovery. GPS/RTL capability,
  obstacle avoidance and payload safety are not established by the report.
- Environmental sensing, imaging, education and coastal monitoring are
  future applications, not demonstrations. Cited results from other vehicles
  do not transfer automatically to this one.

## Required before submitting

1. Insert authors, affiliations, funding and conference-specific information;
   follow any anonymous-review requirements and page limits.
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
   `figures/reported_aircraft.png`, or remove/replace the photograph. Check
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
