# Worked study companion: physical pages 271–320

Page numbers are physical PDF pages. These are teaching models, not safety-certified designs. Device datasheets, SDK versions, pin mux, clock trees, reference manuals and safety ratings must be checked against the exact target.

## 1. Mixed numerical set (p. 271)

- 4.096 V ADC span, 16 bits, 1.024 V input: `1.024/4.096 × 65536 = 16384` counts.
- UART 10.5 Mbit/s, 8-N-1, 1 kB log: `1024 × 10 = 10240` bits; `10240/10.5M ≈ 0.975 ms` ideal.
- I²C 400 kHz, 14 bytes (12-byte payload + address/ACK): `14 × 9 = 126` clock bits; `126/400k = 315 µs`.
- Timer 84 MHz, 25 kHz, prescaler 84: `84M/(84 × 25k) = 40` counts; choose ARR≈39 in a 0…ARR counter.
- FPGA 200 MHz, critical path 5.8 ns + 0.9 ns overhead: total 6.7 ns; `slack = 5.0 − 6.7 = −1.7 ns` → timing fails.

If multiple specifications conflict, the more restrictive limit controls the design.

## 2. Arduino UNO ADC-to-PWM (p. 274)

`analogRead` returns 0…1023 (10-bit); `analogWrite` accepts 0…255 (8-bit). The mapping divides the 10-bit reading by four: `pwm = raw >> 2`. Endpoint-scaled voltage reporting: `V ≈ raw × VREF / 1023`.

Worked example: raw=512, VREF=5.000 V → `512 × 5000 / 1023 ≈ 2502 mV ≈ 2.502 V`; PWM command `512 >> 2 = 128`.

## 3. STM32F401 ADC DMA block budget (p. 275)

64 samples at 16 kS/s → block period `64 / 16000 = 4 ms`. A 200 µs block processor uses `200/4000 = 5%` of the periodic budget before other work. The callback should perform bounded work only.

## 4. RP2040 ADC scaling (p. 276)

The pico-examples ADC read assumes 12-bit, 3.3 V: `volts = raw × (3.3 / 4096) = raw × 0.805664 mV/count`. A raw reading of 2048 maps to `2048 × 0.805664 ≈ 1650 mV ≈ 1.650 V`.

## 5. ADS1115 configuration and LSB (p. 278)

Config word 0xC5E3: OS=1 (single-shot), MUX=100 (AIN0-GND), PGA=010 (±2.048 V), MODE=1 (single-shot), DR=111 (860 SPS), comparator disabled.

For ±2.048 V FSR: `ideal LSB = (2.048 − (−2.048)) / 2¹⁶ = 4.096/65536 = 62.5 µV`. At 860 SPS, conversion interval `= 1/860 = 1.1628 ms`.

## 6. MCP4725 fast-write and EEPROM (p. 279)

Fast DAC-register write updates the output without EEPROM; EEPROM write is separate, slower and endurance-limited. Code 2048 at VDD=3.3 V: `Vout ≈ 3.3 × 2048/4096 = 1.650 V` under the ideal code-bin model. Ideal code step `≈ VDD/4096`; at 3.3 V, 1 LSB ≈ 0.8057 mV.

## 7. CMSIS-DSP FIR state buffer (p. 280)

State buffer length = `numTaps + blockSize − 1 = 5 + 32 − 1 = 36` samples. The FIR instance stores tap count, state and coefficient pointers; coefficients are in time-reversed order in the documented FIR form.

## 8. SystemVerilog PWM counter (p. 281)

A 12-bit free-running counter at 100 MHz: `fPWM = 100M/4096 ≈ 24.414 kHz`. Duty code 2048 → `2048/4096 ≈ 50%`. To obtain 20 kHz at 100 MHz: `100M/20k = 5000` slots; use a modulo-5000 counter or document the error.

## 9. Protocol framing throughput (p. 282)

- UART 8-N-1: 10 bits/byte; `115200/10 ≈ 11,520` payload bytes/s.
- I²C 14 bytes with ACK: `14 × 9 = 126` clock bits; at 400 kHz, `126/400k = 315 µs`.
- SPI at 8 MHz: 16 clock bits take `16/8M = 2 µs`.
- Payload efficiency = useful payload bits / total transferred bits.

## 10. Register access patterns (p. 284)

Field write: `reg = (reg & ~FIELD_MASK) | ((value << FIELD_SHIFT) & FIELD_MASK)`. Set/clear: `reg |= (1u << bit)` / `reg &= ~(1u << bit)`. Write-one-to-clear flags must not be handled with a read-modify-write that clears unintended flags.

## 11. Unit-testable ADC scaling (p. 285)

Endpoint-scaled 12-bit, 3.3 V ADC: `mV = (code × 3300 + 2047) / 4095`. Test vectors: 0→0 mV, 2048→≥1649 mV, 4095→3300 mV, 4096→clamped to 3300 mV. This is a desktop-testable convention; a VREF/4096 bin-width model would change the expected tests.

## 12. Web-data numerical bank (p. 286)

- UNO 2 KB SRAM, two 128-sample uint16 buffers, 300 B globals: `2×128×2 = 512 B` buffers; used `512+300 = 812 B`; nominal remainder 1236 B.
- STM32 ADC 2.4 MSPS, 12-bit: `2.4M × 12 = 28.8 Mbit/s = 3.6 MB/s`.
- RP2040 ADC 12-bit, 3.3 V, 1000 samples: `1000 × 2 = 2000 B`; ideal code step 0.8057 mV.
- ESP32 UART 4 Mbit/s, 8-N-1: `4,000,000/10 = 400,000` bytes/s upper estimate.
- ADS1115 250 SPS, 4 channels: one channel `4 ms`; complete scan ≈ 16 ms; ≈ 62.5 scans/s.
- MCP4725 I²C fast write, 3 data bytes + address/ACK: `4 × 9 = 36` clocks; at 400 kHz ≈ 90 µs.

## 13. Diagnostic logging capacity (p. 287)

A 16-byte record at 100 events/s: 4096 records fill `4096 × 16/100 = 655.36 s ≈ 10.9 minutes`. Store a compact event code, monotonic timestamp, source ID, value/status and sequence number; avoid printing human-readable text from a hard real-time interrupt.

## 14. End-to-end latency budget (p. 289)

`Ttotal = Tsensor + Tsettle + Tconvert + Ttransfer + Tschedule + Tcompute + Tactuate`.

| Stage | Example |
|---|---|
| Sensor response | 2.0 ms |
| ADC sample/settle | 0.10 ms |
| DMA/bus transfer | 0.02 ms |
| Scheduler/queue | 0.20 ms |
| Compute | 0.50 ms |
| Driver/actuator | 1.00 ms |
| **Total** | **3.82 ms** |

Margin `= 5 ms − 3.82 ms = 1.18 ms` before tolerance, jitter and fault handling. Measure from a physical stimulus to the physical response; two firmware timestamps do not capture sensor and actuator delay.

## 15. LDO power dissipation (p. 290)

A 5 V to 3.3 V LDO at 120 mA: `PLOSS = (5 − 3.3) × 0.12 = 0.204 W` before quiescent current. Check package thermal resistance and ambient temperature. Decoupling capacitors are local charge reservoirs, not a replacement for regulator stability and layout.

## 16. Boot/update storage (p. 291)

Usable update storage ≥ active image + candidate image + metadata + recovery reserve. Never erase the only recoverable image. Test power removal at every erase/write/commit boundary.

## 17. INA219 shunt measurement (pp. 296, 306)

With Rshunt = 0.1 Ω and Vshunt = 25 mV: `I ≈ 25mV/0.1Ω = 0.25 A`. Shunt dissipation `= I²R = 0.25² × 0.1 = 6.25 mW`. Power `P ≈ Vbus × I` is a computed register result; calibration, offset and gain affect the reported value.

## 18. MCP25625 CAN frame time (p. 298)

At 500 kbit/s, a nominal 100-bit frame occupies `100/500k = 200 µs` before bit stuffing and inter-frame details. Schedule messages by worst-case bus occupancy, not payload bytes alone.

## 19. RP2040 bus throughput (p. 300)

At the documented 125 MHz system clock, a 32-bit bus has an ideal one-word transfer rate of `125M × 4 = 500 MB/s`. Arbitration, wait states and workload reduce sustained throughput.

## 20. PCA9685 PWM frequency (p. 317)

`fPWM ≈ fosc / (4096 × (prescale + 1))`. Use the actual oscillator tolerance in timing budgets. Register values alone do not prove the servo sees a valid frame; verify pulse width at the output pin.

## 21. DRV8825 current limit (p. 318)

Approximate current-limit relation: `IFS ≈ VREF / (5 × RSENSE)` for the stated DRV8825 convention — verify the exact equation in the datasheet. Winding copper loss `≈ I_RMS² × Rcoil`.

## Sources and verification status

The calculations were checked with `tools/test_preview.py`, which now covers 320 pages and includes regression anchors for 19 worked calculations across pages 271–320. The timer-wrap and field-mask C helpers in `examples/` were compiled and run with `cc -std=c11 -Wall -Wextra -Werror -fsanitize=undefined`. See `REVIEW_271-320.md` for per-page changes. These examples do not validate any particular device, board, SDK, compiler or safety mechanism.
