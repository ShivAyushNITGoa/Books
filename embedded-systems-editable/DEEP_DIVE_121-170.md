# Worked study companion: physical pages 121–170

Page numbers are physical PDF pages. These are teaching models, not safety-certified designs. Device datasheets, RTOS API behaviour, clock/prescaler conventions, pin assignments and safety ratings must be checked against the exact target.

## 1. FPGA vs ASIC and converter-choice axes (pp. 122–123)

FPGA and ASIC are **implementation technologies** (reconfigurable silicon vs fixed silicon); ADC/DAC architectures (flash vs SAR, sigma-delta vs dual-slope, binary DAC vs R–2R) are **data-conversion choices**. They should not be plotted on one comparison axis. The selection checklist should start from the workload and deadline, then match implementation and conversion separately.

## 2. Formula-handbook conventions (pp. 126–128)

The handbook is a lookup aid, not a derivation. For each formula, state the convention first. For ADCs, `LSB = Vref / 2^N` is the common bin-width model, but the code-bin convention (centred vs endpoint-normalized) changes the full-scale result. For PWM, duty depends on the timer counting mode (`duty = CCR / (ARR+1)` for an inclusive edge-aligned counter); for motors, `Pin = VI` and `Pmech = τ·ω` are ideal relations before efficiency, drive and load terms.

## 3. Solved numerical practice set (p. 133)

- **Bus bandwidth**: at 70% efficiency over a 100 MB/s peak link, the sustained rate is `100 × 0.70 = 70 MB/s`. Peak rate excludes protocol overhead; sustained use needs a worst-case transfer model.
- **ADC resolution and rate**: for a band-limited input with `fmax = 4 kHz`, Nyquist requires `fs > 2·fmax = 8 kS/s`; 20 kS/s gives margin. `LSB` depends on the code convention; reference, filter and linearity set real accuracy, not just `2^N` bins.
- **Stepper speed**: a 200-full-step motor at 4× microstepping has a command increment of `360° / (200×4) = 0.45°`. Microstepping is command resolution, not a guarantee of equal absolute position accuracy.
- **PWM timing**: an ideal 1 ms period at 25% duty is 250 µs on / 750 µs off. Real edges depend on timer mode and driver delay; confirm polarity and counting mode against the target manual.

## 4. Hard/firm/soft real-time and the timing budget (pp. 141–143)

A real-time requirement states an event, a deadline and acceptable behaviour when the deadline is missed. The worked budget (capture/ISR 18 µs + dispatch 7 µs + execution 95 µs + output 22 µs = 142 µs) against a 200 µs deadline gives 58 µs nominal margin. This is **not** a proof: concurrent interrupts, cache/bus variation, blocking, clock tolerance and test coverage must be addressed. Average execution time is not a substitute for worst-case evidence.

## 5. Fixed-priority response-time analysis (pp. 148–150)

Utilisation `U = Σ(Cᵢ/Tᵢ)` is a screening metric. For the worked example (A: 0.5/5, B: 1/10, C: 2/50), `U = 0.24`. A 4 ms non-pre-emptible critical section can still break the 5 ms deadline, so analyse blocking and worst-case response.

Response-time iteration: `Rᵢ = Cᵢ + Bᵢ + Σ_{j higher-priority} ⌈Rᵢ/Tⱼ⌉·Cⱼ`. For task A with `C_A = 0.5 ms`, `B_A = 0.1 ms` and a higher-priority `C_H = 0.2 ms`, `T_H = 2 ms`:

- `R_A(0) = 0.5 + 0.1 = 0.6 ms`
- `R_A(1) = 0.6 + ⌈0.6/2⌉·0.2 = 0.8 ms`
- `R_A(2) = 0.6 + ⌈0.8/2⌉·0.2 = 0.8 ms` → converged at **0.8 ms**

If `D_A = 1.0 ms`, the model gives 0.2 ms margin before any omitted interference. A converged calculation is only as valid as its assumptions.

## 6. Synchronization primitives and priority inversion (pp. 151–153)

- **Mutex**: exclusive ownership of a shared resource; ownership rules apply. Do not hold across a slow device wait or unbounded operation.
- **Binary semaphore**: two states (available/unavailable); signals an event. No ownership.
- **Counting semaphore**: represents multiple interchangeable units; define a maximum count.
- **Critical section**: very short atomic access region; bound duration and interrupt impact. Disabling interrupts increases latency and is not a general substitute for a mutex.

Priority inversion: a low-priority task holding a lock can block a high-priority task. Priority inheritance temporarily boosts the holder's priority, but does not eliminate long critical sections or deadlocks. The worked scenario: Low locks SPI, High blocks, Medium pre-empts Low; inheritance boosts Low above Medium so Low releases SPI and High runs. The real fix also keeps the critical section short.

## 7. Queue sizing and back-pressure (pp. 154–155)

For arrival rate `r` messages/s and a consumer paused for `t` seconds, a first-order burst requirement is `⌈r·t⌉` slots plus margin. Worked example: `r = 200 records/s`, `t = 30 ms` → `200 × 0.030 = 6` records; capacity ≥ 8 is a starting point. If the consumer's average service rate ≤ the long-term arrival rate, the backlog grows without bound — no finite queue fixes sustained overload without changing policy or rates.

Overflow policies (block producer, drop newest, drop oldest, overwrite single slot, fault on overflow) each change system semantics; choose and document deliberately.

## 8. Interrupt top-half / deferred work (pp. 156–157)

An ISR acknowledges/captures the hardware event, saves essential data, clears the peripheral condition **according to the device manual**, and signals a task. Substantial parsing, filtering, logging and network communication are deferred to thread context. Worked timer check: 48 MHz clock with a divider count of 48 → 1 MHz timer clock; a period register of 999 counts (0…999) produces 1000 ticks = 1 ms. Confirm whether the register is defined as N or N-1 and include prescaler conventions.

## 9. Multisensor RTOS example response budget (pp. 159–160)

Task partition: current control (1 kHz, 600 µs deadline), sensor acquisition (10 ms), decision/estimator (10 ms), communication (event-driven), logger (low priority). Worked response check: `R ≈ 180 + 40 + 60 + 20 = 300 µs` against a 600 µs deadline, giving 300 µs modelled margin. This simple sum is a budget, not full fixed-priority response-time analysis; include repeated higher-priority arrivals and omitted bus/DMA/cache interference.

## 10. Worked problems (pp. 162)

- **Periodic utilisation**: `U = 0.8/4 + 1.2/8 + 2/20 = 0.20 + 0.15 + 0.10 = 0.45 (45%)`. This alone does not prove deadlines: blocking, interrupts, jitter and deadline/period relationships remain to be checked.
- **Queue depth**: `⌈120 × 0.025⌉ = 3` records. If the consumer's average service rate is 100 records/s during sustained 120 records/s input, the backlog grows by 20 records/s; no finite queue fixes it without changing policy or rates.
- **Critical-section impact**: 400 µs deadline; 250 µs lock hold + 100 µs interrupt work = 350 µs interference, leaving 50 µs before the task's own execution. The design needs a shorter lock hold, different ownership, or hardware decoupling; raising priority is not enough.

## 11. I²C wire-time estimate (pp. 167–168)

A transaction carrying an address byte plus two data bytes consumes at least 27 SCL pulses (8 data clocks + 1 ACK/NACK clock per byte × 3 bytes), excluding START/STOP setup, repeated starts and device stretching. At 400 kHz: `27 / 400,000 = 67.5 µs`. Software and bus waits increase the end-to-end time. A 7-bit I²C address and the full 8-bit address-plus-R/W byte are not interchangeable.

## 12. UART throughput (p. 170)

For 8-N-1 framing, each 8-bit payload byte uses 10 bit-times (1 start + 8 data + 1 stop). At 115,200 bit/s, the ideal byte rate is `115,200 / 10 = 11,520 bytes/s` before protocol gaps, escaping, retries or software overhead. UART is logic/protocol; RS-232 (single-ended point-to-point) and RS-485 (differential multidrop) describe physical electrical signalling and are not interchangeable voltage standards.

## Sources and verification status

The calculations were checked with `tools/test_preview.py`, which now covers 170 pages and includes regression anchors for the corrected text on pp. 122, 123, 133 and 167. The timer-wrap and field-mask C helpers in `examples/` were compiled and run with `cc -std=c11 -Wall -Wextra -Werror -fsanitize=undefined`. See `REVIEW_121-170.md` for per-page changes. These examples do not validate any particular device, board, RTOS port, schematic or safety mechanism.
