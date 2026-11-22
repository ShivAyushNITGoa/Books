# Worked study companion: physical pages 221–270

Page numbers are physical PDF pages. These are teaching models, not safety-certified designs. Device datasheets, RTOS API behaviour, processor reference manuals, clock/prescaler conventions, pin assignments and safety ratings must be checked against the exact target.

## 1. Interrupt first-action latency (p. 221)

Worst-case response = interrupt latency + context save + synchronisation + first useful action. Worked example: event synchronisation 0.8 µs + entry/context 1.2 µs + handler-to-output 2.5 µs = **4.5 µs** first-action latency, before any deferred processing. Use a scope-visible GPIO marker around the first useful action; a software timestamp can hide clock and instrumentation effects.

## 2. ARM and memory numericals (p. 222)

- 12 M instructions, CPI 1.25, 96 MHz: `Cycles = 12M × 1.25 = 15M`; `T = 15M/96M = 156.25 ms`.
- 64-byte cache line, 16-bit samples: `64/2 = 32` samples per line.
- ISR period 20 µs, worst ISR 3 µs: `utilisation = 3/20 = 15%`; remaining time is not all free because of nesting and jitter.
- 128 KiB SRAM: `log₂(131072) = 17` address lines.
- 400-cycle handler at 80 MHz: `400/80M = 5 µs`; compare against the event deadline, not average time.
- 32-bit word array of 4096 entries: `4 × 4096 = 16384 bytes = 16 KiB`.

## 3. Cache geometry and AMAT (p. 224)

- 8 KiB cache, 32-byte line, direct mapped: `8192/32 = 256` lines; index bits = 8; offset bits = 5.
- 32-bit address: `tag = 32 − 8 − 5 = 19` bits.
- DMA rate 2 MB/s, CPU consumes in 4 ms: `2×10⁶ × 0.004 = 8000` bytes before margin.
- Hit time 2 ns, miss rate 4%, miss penalty 60 ns: `AMAT = 2 + 0.04 × 60 = 4.4 ns`.

## 4. I²C wire-time and serial-interface numericals (pp. 226–227)

At 400 kHz, one 9-bit byte slot is `9 / 400,000 = 22.5 µs` ignoring START/STOP and stretching. A 32-byte payload needs at least `32 × 22.5 = 720 µs` plus address and overhead.

- UART 115200 baud, 8-N-1: 10 bits/frame → `115200/10 = 11520` frames/s; payload ≈ 11.52 kB/s.
- SPI 8 MHz, 16-bit samples, 4 channels: `8M/16 = 500 kS/s` total; 125 kS/s/channel if interleaved.
- CAN 8-byte payload, 500 kbit/s, 128-bit frame: `128/500k = 256 µs` before inter-frame details.
- UART queue 2 kB/s receive, 1.5 kB/s service: backlog grows 0.5 kB/s; a 4 kB queue fills in `4/0.5 = 8 s`.

## 5. DSP Q-format multiplication (p. 228)

In Q1.15, 0.5 ≈ 16384. Multiplying 0.5 × 0.5 gives a raw product with 30 fractional bits: `16384 × 16384 = 268,435,456`. Shifting right 15 returns `268,435,456 / 32768 = 8192 ≈ 0.25` in Q1.15. `Q(a,b) × Q(c,d)` produces a product with `(b+d)` fractional bits; rescale before the next stage.

## 6. FIR filter workload (p. 229)

- 64-tap FIR at 48 kS/s: `64 × 48000 = 3.072 MMAC/s`.
- 100 MHz CPU, 10 cycles/MAC, 64-tap at 10 kS/s: `64 × 10 × 10000 = 6.4M` cycles/s → `6.4/100 = 6.4%` CPU utilisation.
- Symmetric 31-tap FIR: unique multiplications = `(31−1)/2 + 1 = 16` if symmetry is exploited.
- Group delay ≈ `(M−1)/(2·fs)` for a linear-phase FIR.

## 7. Bridge gain and sensor calibration (pp. 230–231)

A 2 mV/V bridge at 5 V produces 10 mV full-scale. At gain 200, ideal output is `200 × 10 mV = 2.0 V` before offset and headroom checks.

Two-point calibration: raw codes 100 at 0 °C and 900 at 100 °C → slope `100/800 = 0.125 °C/count`; `T = (code − 100) × 0.125`. Independent rms errors combine by RSS: `√(1² + 2² + 3²) = √14 ≈ 3.74` units.

## 8. ADC acquisition, ENOB and numericals (pp. 232–235)

First-order RC settling: error fraction `e^(−t/RC)`; require `t ≥ −RC ln(error fraction)`. For R=1 kΩ, C=20 pF, 0.5 LSB target on 12-bit: `t ≥ −20 ns × ln(1/8192) ≈ 180 ns`.

ENOB: `ENOB = (SINAD − 1.76)/6.02`. For SINAD = 68 dB: `(68 − 1.76)/6.02 ≈ 11.0` bits even if marketed as 12-bit. Ideal SNR ≈ `6.02N + 1.76` dB; for 16-bit: `6.02×16 + 1.76 = 98.08` dB.

- 12-bit, 3.3 V, 0.8 V input: `0.8/3.3 × 4096 ≈ 993` counts.
- 14-bit, Vref 4.096 V: `LSB = 4.096/16384 = 250 µV`.
- 4-channel scan at 20 kS/s/channel: aggregate `80 kS/s`; raw data `80k × 16 × 4 = 5.12 Mbit/s = 640 kB/s`.

## 9. DAC settling and PWM as DAC (p. 237)

- 12-bit, 2.5 V, endpoint LSB: `2.5/4095 = 0.6105 mV`.
- 10-bit, 5 V, D=700: `Vout = 5 × 700/1023 = 3.421 V`.
- 20 kHz PWM, Vcc=12 V, 37.5% duty: ideal average `= 12 × 0.375 = 4.5 V`.
- Settling 2 µs at 200 k updates/s: period 5 µs; 2 µs settling leaves 3 µs for data/update margin.

## 10. Timer and PWM numericals (pp. 238–239)

`fPWM = f_timer / [P · (ARR+1)]` for a common edge-aligned convention (verify the peripheral manual).

- 72 MHz timer, P=72, ARR=999: `72M / [72 × 1000] = 1 kHz`.
- 20 kHz PWM, 1 MHz tick: `1M/20k = 50` period counts.
- Capture 1200 and 3700 at 2 MHz: period `2500/2M = 1.25 ms`; `f = 1/1.25ms = 800 Hz`.
- Desired 33.3% with 300 counts: nearest compare 100; duty `100/300 = 33.333%`, ideal error ≈ 0.033%.

## 11. Actuator power and energy (pp. 240–242)

- Servo: 0.8 kg load at 0.05 m → `F = 0.8 × 9.81 ≈ 7.85 N`; static torque `τ = F·r = 7.85 × 0.05 ≈ 0.392 N·m`.
- Stepper: 400 steps/rev at 2400 steps/s → `6 rev/s = 360 rpm`. Winding 4 Ω, 1.2 A, two phases: `Pcu = 2 × I²R = 2 × 1.44 × 4 = 11.52 W`.
- Relay coil 12 V, 120 mA: `P = 12 × 0.12 = 1.44 W`. Stored energy `E = ½LI² = 0.5 × 0.08 × 0.12² = 0.576 mJ`.
- H-bridge 24 V, 3 A, 90% efficient: `Pout = 0.9 × 72 = 64.8 W`; loss `7.2 W`.

## 12. CODEC payload and latency (p. 244)

At 96 kHz, 24-bit, 2-channel: `payload = 96000 × 24 × 2 = 4.608 Mbit/s`. A 256-frame buffer holds `256/96000 = 2.667 ms` before processing/output delay. Audio payload = `fs × bits × channels`; buffer latency = `samples_per_buffer / fs`.

## 13. FPGA timing closure (pp. 245–246)

`fmax ≈ 1 / [tCQ + tcomb + tsetup + skew]`.

- tCQ=1.2 ns, logic=5.8 ns, setup=0.8 ns, skew=0.4 ns: `Tclk = 8.2 ns`; `fmax ≈ 122 MHz`.
- Target 200 MHz: `Tclk = 5 ns`; available logic budget `= 5 − 1.2 − 0.8 − 0.4 = 2.6 ns`.
- 18-bit samples, 4 channels, 48 kS/s: `18 × 4 × 48000 = 3.456 Mbit/s`.
- 1024 × 32-bit BRAM: `32768 bits = 4 KiB`.

## 14. ASIC power and area (pp. 247–248)

`Pdynamic ≈ αCV²f`.

- α=0.15, C=20 pF, V=1.0 V, f=200 MHz: `P = 0.15 × 20p × 1² × 200M = 0.6 mW`.
- Same at V=0.8 V: `P = 0.6 × 0.8² = 0.384 mW` (ideal estimate).
- Reducing supply 1.0 V → 0.8 V reduces the dynamic-power factor to `(0.8/1.0)² = 0.64`, a 36% reduction if α, C, f stay constant. Voltage reduction can increase delay and reduce noise margin.
- Die core 4 mm × 3 mm: `12 mm²` before keep-outs/IO.
- 2 M scan bits at 20 MHz: `2M/20M = 0.1 s` per chain.

## 15. Diagnostic transfer times (p. 250)

- 1 MiB firmware over 921600 baud, 8-N-1: payload line rate ≈ 92.16 kB/s; ideal time ≈ 11.38 s before protocol overhead.
- SWD 4 MHz, 32-bit words: `32/4M = 8 µs` raw word time.
- CAN tester 20 frames/s, 128-bit frame at 500 kbit/s: `20 × 128/500k = 5.12 ms/s ≈ 0.512%` ideal load.
- UART log 80 bytes at 115200, 10 bits/byte: `800/115200 = 6.94 ms`.

## 16. Mixed university numericals (pp. 253, 268–269)

- CPU 120 MHz, 6000 cycles per 50 µs task: `6000/6000 = 100%` of the interval; no margin, redesign.
- 2.5 V, 14-bit ADC, 1.0 V input: `1/2.5 × 16384 = 6554` counts.
- 48 kHz stereo 24-bit, 10 ms buffer: `480` frames; `480 × 2 × 3 = 2880` bytes.
- 24 V motor at 4 A, 85% efficient: `0.85 × 96 = 81.6 W` mechanical output.
- STM32F401 ADC at 2.4 MSPS, 12-bit: `2.4M × 12 = 28.8 Mbit/s = 3.6 MB/s` before DMA/status overhead.
- ADS1115 860 SPS, 16-bit, 4 channels: `4 × 16 × 860 = 55.04 kbit/s`; complete scan ≈ 215/s.
- MCP4725 12-bit, VDD=3.3 V: ideal code step `3.3/4096 = 0.8057 mV`; code 3000 ≈ 2.417 V.
- ESP32 active 80 mA at 3.3 V for 2%, sleep 0.01 mA for 98%: `3.3 × [0.08 × 0.02 + 0.00001 × 0.98] = 5.31 mW` ideal device power.
- Arduino 2 KB SRAM, stack 256 B, globals 620 B, two 256-sample uint16 buffers: `256 + 620 + 2×512 = 1900 B`; remaining ≈ 148 B, unsafe without margin.

## Sources and verification status

The calculations were checked with `tools/test_preview.py`, which now covers 270 pages and includes regression anchors for 29 worked calculations across pages 221–270. The timer-wrap and field-mask C helpers in `examples/` were compiled and run with `cc -std=c11 -Wall -Wextra -Werror -fsanitize=undefined`. See `REVIEW_221-270.md` for per-page changes. These examples do not validate any particular device, board, processor, DSP, FPGA, ASIC or safety mechanism.
