# Worked study companion: physical pages 71–120

Page numbers are physical PDF pages. These are teaching models, not safety-certified designs. Device datasheets, reference topologies, clocking modes, pin assignments and safety ratings must be checked against the exact target.

## 1. ADC resolution and code bins (pp. 75–76, 79)

For an ideal N-bit unipolar converter with a 0–Vref input range, a common bin-width model is `LSB = Vref / 2^N`. With `N=10` and `Vref=5 V`, `LSB = 5/1024 = 4.8828 mV`. At `Vin=2.5 V`, the ideal centred-bin code is approximately `(2.5/5) × 1024 = 512`.

The half-LSB quantization statement is a convention, not a universal physical bound. It assumes centred bins and no overload. Endpoint or bin-edge representations can give a different error range. For a saturated unipolar model, the code bin can be written as `D = min(2^N − 1, floor(Vin/Vref × 2^N))`, with `0 ≤ Vin ≤ Vref`. Real accuracy also includes reference noise, linearity, acquisition settling, jitter and front-end loading.

## 2. DAC scaling and R–2R full-scale output (pp. 83–85)

A common ideal unipolar DAC uses `Vout = Vref × D / 2^N`. For a 4-bit converter with `Vref=2 V` and `D=15`, this gives `2 × 15/16 = 1.875 V`, not 2 V. If a data sheet instead uses endpoint normalization over the span `Vref/(2^N−1)`, then `D=15` maps to 2 V. Both results can be correct under different conventions; the convention must be stated and matched to the device transfer function.

For a 16-bit endpoint-normalized example with `Vref=4.096 V` and `D=32768`, `Vout = 4.096 × 32768/65535 ≈ 2.04803 V`. This is ideal scaling only: settling, glitch, load and reference behavior affect real output.

## 3. Timer modulus and wrap arithmetic (pp. 88–89)

For an edge-aligned timer counting `0…ARR`, the hardware period modulus is `M = ARR + 1`. The period is `M / fclk` under the stated clocking assumptions; centre-aligned modes and special endpoint behavior can differ.

Raw 16-bit subtraction is modulo `2^16`. It is therefore correct only when `M = 2^16` (full-width counter). For a 1000-tick counter, if a sample moves from 990 to 5, the elapsed position is `5 + 1000 − 990 = 15` ticks. A naive unsigned subtraction of 5 and 990 gives 110 ticks, which is wrong for this modulus. `examples/timer_wrap.c` tests this boundary. It assumes at most one wrap; a production timer must count additional full wraps or use a wider timestamp.

## 4. H-bridge switch states (p. 101)

The table was verified against Figure 22.1 by OCR: Q1 is upper-left, Q2 lower-left, Q3 upper-right and Q4 lower-right. Q1/Q4 forward, Q2/Q3 reverse, Q2/Q4 low-side brake, all switches off coast, and Q1/Q2 together are shoot-through in the left leg. Dead time, current limiting, fault handling and decay mode are still required; the ideal table does not establish a safe driver implementation.

## 5. Stepper step angle and speed (pp. 97–98)

For a 200-step motor, `θstep = 360°/200 = 1.8°`. With 8× microstepping, the commanded increment is `360°/(200×8) = 0.225°`. This refines the command grid; it does not guarantee the same increase in absolute mechanical accuracy. At 1000 full steps/s, speed is `1000/200 = 5 rev/s = 300 rpm`. The A–D sequence is a four-phase unipolar winding example; actual phase names, polarity and sequencing depend on the motor and driver.

## 6. Audio data rate and buffering (p. 106)

For 48 kHz, 16-bit, two-channel PCM, the raw payload rate is `48,000 × 16 × 2 = 1,536,000 bit/s = 1.536 Mbit/s = 192 kB/s`. A 10 ms stereo buffer contains `48,000 × 0.010 = 480` samples per channel, or `480 × 2 × 2 = 1920` bytes. This is payload throughput only; bus framing, protocol overhead, clock drift, latency and DMA handshake reduce usable throughput.

## 7. FPGA timing slack and constraints (p. 109)

Setup slack is commonly `required arrival time − actual arrival time`; positive slack is the usual pass condition. Hold slack uses the opposite sign convention, so constraints and sign conventions must be stated explicitly. A functional simulation pass does not prove post-place-and-route timing; clocks, I/O delays, generated clocks, false paths and multicycle exceptions must be constrained and reviewed.

## 8. CAN arbitration (p. 120)

CAN uses dominant/recessive arbitration. Transmitting nodes monitor the bus, and arbitration proceeds bit-by-bit from the start of frame. In classic CAN, a lower identifier generally has higher priority. This depends on frame format, identifier length and bit timing; remote, extended or CAN FD variants must be treated according to their own rules. Error frames, acknowledgement and retransmission support robustness, but security, access policy and physical protection remain separate design requirements.

## Sources and verification status

The calculations were checked with `tools/test_preview.py`, and the timer-wrap helper was compiled and run with `cc -std=c11 -Wall -Wextra -Werror -fsanitize=undefined examples/timer_wrap.c -o /tmp/timer-wrap-test && /tmp/timer-wrap-test`. See `REVIEW_071-120.md` for per-page changes. These examples do not validate any particular device, board, schematic or safety mechanism.
