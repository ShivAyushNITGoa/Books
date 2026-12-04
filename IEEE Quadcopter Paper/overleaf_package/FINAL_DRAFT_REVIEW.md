# Final editorial review and research notes

**Status: structured design-and-methods draft, not submission-ready.** Updated
2 December 2026. The authoritative paper is `main.tex`. A submission requiring
experimental results needs actual results first; no flight or bench results
were invented. Suitability and page limit depend on the chosen conference.

## Figure policy

The generated motor-layout, architecture and evaluation diagrams and their
generation scripts were removed from the manuscript and package. The motor
mapping is retained as a table citing ArduPilot. The four remaining figures
are supplied aircraft, receiver and transmitter photographs and a software screenshot; their
ownership and publication rights still require confirmation. Any external
figure added later must be appropriately credited and cleared for reuse.

## Current manuscript structure and modelling

The paper has been reorganized into the seven requested sections, with
references in IEEEtran's standard unnumbered bibliography heading. Section II
retains an expanded component table; Section III introduces a simplified
rigid-body model, body/inertial frame conventions, allocation and flight-mode
control. Model coefficients, inertia and thrust are not identified or
validated. Section IV is a proposed experimental method, and Section V
distinguishes captured interface observations from unavailable performance
results. Future applications are conditional on payload and safety validation.
The detailed manuscript may exceed the target conference page limit; adjust
only after a venue and actual compiled length are known.

## Presentation evidence integrated into the manuscript

The component table and text incorporate the two visible propeller markings,
the photographed FS-iA10B receiver label, and the documented battery figures,
with verification caveats. A cropped user-supplied receiver photograph is used;
its ownership and reproduction permission must be confirmed. Two FlySky model
specification pages differ on receiver input voltage and are cited as such.
A separate table gives the stated mass, payload, altitude context, range and
RTL altitude without presenting these values as measured test results. The
accompanying `PRESENTATION_EVIDENCE_AUDIT.md` traces each value to a slide and
identifies screenshots from other software contexts. No generated diagrams were
added. The PDF preview was rebuilt using the legacy compiler with font
substitutions; an Overleaf build is still required for final layout.

## User-supplied specification update

The user selected 30 A for the ESCs and clarified that 3 kg is the rated
payload, not the all-up takeoff weight. The paper uses these values and the
ArduCopter V4.7.1 software version shown in Mission Planner. Flight altitude
depends on the permitted zone and authorization. A load below the stated
payload rating alone does not establish airworthiness or a safe thrust margin.
Reducing payload can improve thrust-to-weight margin for comparable propulsion
conditions, but it is not a stand-alone guarantee of flight safety.
Earlier conflicting slide statements remain traceable in the source audit.

## Evidence and decisions

- The supplied source documentation describes the platform and claims flight
  tests. Original flight logs, test records, parameter export, verified mass,
  pack specifications and thrust data were not provided. The documented 2.5 kg
  mass is a presentation estimate; a separate source entry mentions 5 kg.
  The user now specifies a 3 kg payload rating and 30 A ESCs.
- The cited standard ArduPilot Quad-X table replaces the inconsistent
  layout in earlier material. Mission Planner Motor Test and frame-type screenshots
  support only the displayed Quad/X configuration and A–D mapping; they do not
  verify present mapping, physical motor positions, or rotation. Confirm all
  motors with **all propellers removed** and verify propeller orientation.
- A controller case says Pixhawk 2.4.8; an earlier connected screenshot names
  ArduCopter V4.7.1 on a Pixhawk1 target. Neither alone verifies board revision,
  current firmware or its enabled features. Accelerometer, compass and ESC
  screens do not prove a completed calibration. The radio-calibration capture
  showed zero channel values; it cannot diagnose the current link.
- The captured ESC setup screen shows spin-armed and spin-minimum both at
  0.050. ArduPilot's motor-range guide describes a separation and a
  propeller-free hardware-specific test. Treat this as a safety review item,
  not evidence of current parameters, a completed test or a recommendation to
  copy values. Use the documentation for the installed firmware and hardware.
- The Li-ion selection and 4.1/2.8 V per-cell inputs are screenshot values,
  not proof of pack chemistry or safe limits. Confirm the actual pack and
  battery-monitor calibration before configuring voltage-related parameters.
  Voltage compensation and battery failsafe parameters have different roles.
- The transmitter failsafe figure shows Ch3 -100%, Ch4 0%, Ch5 -80% and Ch6
  off. A separate auxiliary screen associates Ch5 with SwB. Menu settings do
  not establish receiver output, loss detection, controller response or
  successful in-flight recovery. Some receivers hold their last outputs,
  preventing detection; verify the actual receiver/firmware loss indication.
- Photographs show conductive joints on a power module and a distribution
  board. With the battery and all other sources disconnected, a competent
  person should inspect insulation, polarity, joints, support and clearances.
  Images alone neither establish an electrical fault nor prove safety.
- The status screenshot is a historical capture, not a current diagnosis or
  evidence of flight; its map and device identifier were removed. Other
  supplied map images are not reproduced. No present GPS readiness is assumed.
- The final batch of images duplicated or closely matched earlier captures.
  The manuscript uses relevant supplied photos and interface screenshots;
  additional supplied evidence crops remain in `figures/` for author review,
  even where not shown in the paper. The hypothetical vendor-based thrust
  scenario and redundant empty flight-data template were removed to focus on
  measurable results rather than speculative performance.

## Response to the supplied analysis report

The introduction now states two concrete, platform-specific questions and
identifies the proposed measurements. Related work in the introduction discusses control, energy measurement,
positioning and failsafe evidence, comparing methods and
limitations rather than merely listing papers. We added the Rodrigues dataset
and Czyża positioning study after checking the full papers and metadata. The
research gap is the uncharacterized *specific aircraft*, not a claim that no
similar study or applicable standard exists. The report audited only 3 of the
references; do not treat it as a complete bibliography or journal audit.

These writing improvements cannot supply evidence, establish methodological
novelty or guarantee acceptance. Original logged data and validated test
records are needed for an experimental contribution, and a methods-only paper
may not fit the chosen venue. The proposed pilot is descriptive and is not a
validated comparative study. Authors must assess the full literature, verify
all citations and confirm conference suitability themselves.

## Research checks

- ArduPilot, [Connect ESCs and motors](https://ardupilot.org/copter/docs/connect-escs-and-motors.html): standard Quad-X motor order, test letters, and propeller-free checks; variants differ.
- ArduPilot, [Setting motor range](https://ardupilot.org/copter/docs/set-motor-range.html): spin-armed/minimum guidance and motor dead-zone checks. The guide is not a substitute for validating this installation.
- ArduPilot, [Flight modes](https://ardupilot.org/copter/docs/flight-modes.html): mode descriptions and position/altitude requirements, subject to installed firmware and configuration.
- ArduPilot, [Radio failsafe](https://ardupilot.org/copter/docs/radio-failsafe.html): loss indication depends on the receiver; action depends on arming and vehicle state. A disarmed test cannot establish airborne recovery.
- ArduPilot, [Power monitor configuration](https://ardupilot.org/copter/docs/common-power-module-configuration-in-mission-planner.html): monitor configuration and calibration affect voltage/current measurements and battery failsafes.
- Rodrigues et al., [Scientific Data, 2021](https://doi.org/10.1038/s41597-021-00930-x): 209 recordings on another aircraft; synchronized positional and power data and repeated conditions demonstrate a stronger data foundation than is currently available here.
- Czyża et al., [Sensors, 2023](https://doi.org/10.3390/s23042092): compared RTK-equipped UAV pose estimates against independent tachometric measurements. This supports independent validation, not extrapolated accuracy claims.
- Greene et al., [Sensors, 2019](https://doi.org/10.3390/s19061470): sensor integration and aircraft/solar heating affect rotary-wing temperature measurements on a different platform; this does not validate a payload on this aircraft.
- Assmann et al., [Journal of Unmanned Vehicle Systems, 2019](https://doi.org/10.1139/juvs-2018-0018): multispectral vegetation monitoring requires sensor calibration and validation. RGB alone does not supply the near-infrared band needed for standard NDVI.
- Government of India, [drone ecosystem update](https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/feb/doc2026217793801.pdf): administrative and airspace systems evolve. Verify the current requirements for the actual operator, aircraft, location and mission with authorities.
- [IEEE conference submission policies](https://conferences.ieeeauthorcenter.ieee.org/author-ethics/guidelines-and-policies/submission-policies/): AI-generated content must be disclosed with system, sections, and extent; venue-specific rules may be stricter.

## Before submission or flight

1. Confirm authors, order, affiliations, rights and venue; complete or adapt
   the AI-use acknowledgment and any anonymous-review requirements.
2. Verify identity, ownership, attribution and permission for the aircraft,
   transmitter and Mission Planner images and rights for interface reproduction.
   Generated diagrams have been removed. Any external figure added later needs
   proper attribution and reproduction rights or permission.
3. Verify installed hardware, firmware/features and parameters; measure all-up
   mass; confirm pack chemistry, ratings, wiring and independent thrust data.
   Resolve conflicting source specifications and inspect electrical insulation.
4. Obtain calibration records, original logs and test records. Define windows,
   exclusions, independent flight counts and uncertainty before analysis. The
   proposed minimum of three flights is a descriptive pilot target, not a
   statistically powered reliability claim; report any deviation or abort.
5. No flight or payload test until qualified personnel establish airworthiness,
   sufficient propulsion margin, current legal/site authorization and an
   appropriate risk assessment. Do not bypass pre-arm checks or induce an
   airborne radio/battery failure for this study.
6. Compile `main.tex` in Overleaf with pdfLaTeX and inspect the PDF, figure
   legibility, references, warnings and conference page limits. A preliminary 7-page
   preview was built using an old JavaScript pdfTeX with substitute font
   shapes; it is not a substitute for the venue-compliant Overleaf build.

## PDF preview build

A preliminary PDF was compiled in two passes with a legacy JavaScript port of
pdfTeX, IEEEtran V1.8b, and locally supplied fonts. Some Times font shapes
were substituted because the legacy bundle did not include them; typography
and pagination may differ from a current Overleaf build. References resolved
in the preview. The author placeholders caused a LaTeX line-break optional
argument error and were wrapped in braces to correct compilation. The preview
is for reading, not a submission-ready or PDF eXpress-certified file.
