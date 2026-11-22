# Worked study companion: physical pages 321–350

Page numbers are physical PDF pages. These are teaching models, not safety-certified designs. Device datasheets, SDK versions, pin mux, clock trees, reference manuals and safety ratings must be checked against the exact target.

## 1. Final device reference (pp. 321–329)

These pages complete the Extended reference gallery. Each figure is either a sourced manufacturer block diagram or a real product photograph of the section's subject device; all were verified as topically relevant and correctly attributed, so none were replaced or redrawn.

- **SN65HVD230 (p. 321):** 3.3 V CAN transceiver; the diagram shows the CAN controller interface, the transceiver core, and the bus-terminal/protection block. Boundary: it is a physical-layer device — the CAN protocol controller (e.g. MCP25625 or a microcontroller peripheral) sits on its other side.
- **MAX6675 (pp. 322–323):** K-type thermocouple-to-SPI converter with on-chip cold-junction compensation and an internal 12-bit ADC. Contrast with the MAX31850K (which also integrates cold-junction sensing but exposes a different output/register set).
- **ADXL345 (pp. 324–325):** three-axis digital accelerometer, I²C/SPI. Range selectable to ±2/4/8/16 g. Nyquist rule for sampling: `fS > 2·fMAX` plus a real anti-alias/filter margin.
- **BMP280 (pp. 326–327):** barometric pressure + temperature sensor, I²C/SPI. Altitude from pressure uses the standard hydrostatic relation: `Δh ≈ −(RT/Mg)·ln(p2/p1)`.
- **MB85RC256V (pp. 328–329):** 256-Kbit I²C FRAM. Capacity check: `256 Kbit = 256×1024 = 262144 bits`; for an 8-bit organisation `262144/8 = 32768 bytes = 32 Kbyte`. The block diagram's `32,768 × 8` array matches this.

## 2. Numerical problem set P1–P9 (p. 339)

These are blank worksheets; the following worked solutions are the study companion. All assumptions are stated so results are checkable.

- **P1 — Execution time.** `t = instructions × CPI / clock`. `12e6 × 1.4 / 120e6 = 16.8e6 / 120e6 = 0.14 s`. Check: 12 M instructions at 1.4 CPI = 16.8 M cycles; at 120 MHz (120 M cycles/s) → 0.14 s.
- **P2 — Task utilization.** `U = execution / period = 250 µs / 2 ms = 0.125 = 12.5%`.
- **P3 — Bus bit rate.** 32-bit, once per cycle, 40 MHz: `32 × 40e6 = 1.28e9 bit/s = 1.28 Gbit/s`. Bytes: `1.28e9/8 = 160 MB/s` (160e6 byte/s, using 1 MB = 1e6 B).
- **P4 — Cache-line offset bits.** 64-byte line → `log2(64) = 6` offset bits.
- **P5 — Drain time.** `12 kB = 12×1024 = 12288 B`; at 3 MB/s (`3e6 B/s`): `12288/3e6 = 4.096e-3 s ≈ 4.1 ms`.
- **P6 — Payload efficiency.** `128/160 = 0.80 = 80%`.
- **P7 — 10-bit unipolar ADC, 5 V.** Number of code bins `2^10 = 1024`. `LSB = VREF/2^N = 5/1024 = 4.8828 mV`. Half-LSB quantization error bound `= LSB/2 ≈ 2.441 mV`.
- **P8 — 12-bit endpoint-scaled DAC.** `Vout = D/2^N × VREF = 2048/4096 × 3.3 = 0.5 × 3.3 = 1.65 V`.
- **P9 — Four-channel aggregate.** Each channel 10 kS/s → aggregate `4 × 10k = 40 kS/s`. 16-bit samples → `40e3 × 16 = 640e3 bit/s = 640 kbit/s = 80 KB/s`.

## 3. Numerical problem set P10–P18 (p. 340)

- **P10 — Timer tick.** `tick = clock / (prescaler+1) = 80 MHz / 80 = 1 MHz` (prescaler 79 → divisor 80).
- **P11 — PWM frequency.** Edge-aligned: `fPWM = ftick / (ARR+1) = 1 MHz / 1000 = 1 kHz`.
- **P12 — Stepper rpm.** 200 full steps/rev at 600 steps/s: `600/200 = 3 rev/s`; `3 × 60 = 180 rpm`.
- **P13 — Minimum clock period.** Teaching model: `Tmin = tCQ + tcomb + tsetup + skew = 3 + 8 + 2 + 1 = 14 ns`. (A negative-slack reading would mean the period is too short.)
- **P14 — Scan-chain time.** 1 kB = `1024 × 8 = 8192` scan bits; at 2 MHz → `8192/2e6 = 4.096e-3 s ≈ 4.1 ms` ideal.
- **P15 — Coverage.** `48/60 = 0.80 = 80%`.
- **P16 — Sensor-to-actuator chain (temperature).** Signal path: sensor → signal conditioning → ADC → processor/FSM → DAC/PWM → driver → actuator. Two failure states to name: sensor open/short (read plausible-but-wrong) and actuator driver saturation/thermal fault. The safe state is a defined actuator-off/hold, not an undriven output.
- **P17 — Converter architecture for high sample rate.** Choose a flash or pipelined ADC for high speed: trade-off is area/power/resolution (flash: fastest, low resolution, high power; pipelined: good speed/resolution balance; SAR: lower speed but low power and high resolution).
- **P18 — MCU + external driver vs direct GPIO.** A motor cannot be driven directly from an MCU GPIO because the GPIO cannot source the required current/voltage and the inductive load would damage the pin. The external driver (e.g. DRV8833 H-bridge) exists to switch the higher load current, provide current regulation, and add fault protection while keeping the MCU pin at logic-level signals.

## 4. Answer-quality and laboratory guidance (pp. 338, 341–343)

- The **engineering answer pattern** (requirement → design choice → quantitative check → fault response → test evidence) is the organizing principle for the review questions and the numerical answers above.
- The **lab checklist** emphasizes retaining units, comparing expected vs measured, and testing at least one fault or boundary condition. The shared safety rule — never drive a motor/relay coil directly from an MCU GPIO — is the physical counterpart to P18.

## 5. Verification method

- Text layer diffed across pp. 321–350 against the original: only cosmetic line-wrap rejoining, no clipped/missing/truncated text.
- All quantitative claims above were recomputed from the stated assumptions; each result is dimensionally consistent and physically plausible.
- Figure inventory confirmed topically relevant; no irrelevant stock photographs and no figure redraws required for this batch.
