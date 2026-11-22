# Worked study companion: physical pages 21–70

This companion supplements the reconstructed book. Page numbers are physical PDF pages. These are teaching models, not safety-certified designs; device and compiler specifics must be checked against the exact target.

## 1. Pipeline throughput and latency (p. 23)

An ideal five-stage single-issue pipeline has stages IF, ID, EX, MEM and WB. With one independent instruction admitted each cycle, the first completes after five cycles; each further instruction completes one cycle later. Thus four instructions take `5 + (4−1) = 8` cycles; in general `n + k − 1` cycles for n≥1. One instruction's latency is five cycles, whereas steady-state throughput is one instruction per cycle. Data dependencies, structural hazards, branches and memory stalls invalidate the ideal bound and need explicit treatment. A superscalar or multicycle machine requires a different model.

## 2. CPU execution and deadline margin (p. 24)

Given 20 million retired instructions, CPI=1.5 and f=200 MHz, the stated workload takes `20e6 × 1.5 / 200e6 = 0.15 s`. The CPI must correspond to the workload and include or exclude delays consistently. An interrupt handler requiring 4000 cycles at 100 MHz consumes `40 µs` of CPU time; with a 40 µs end-to-end deadline this leaves no time for arrival synchronization, exception entry, blocking, preemption or output propagation. A measured maximum is not automatically a formal worst-case bound. Specify what the deadline measures and use timing analysis plus representative measurements.

## 3. FIR output and numerical range (p. 28)

For taps `h=[0.25, 0.5, 0.25]` and most-recent-first input `[6,4,2]`, output = `0.25×6 + 0.5×4 + 0.25×2 = 4`. For a generic bounded input `|x| ≤ Xmax`, the output magnitude is bounded by `Xmax × Σ|h[k]|` in exact arithmetic. Choose product and accumulator widths from actual input/coefficient encodings and worst-case sums, including rounding and saturation. Test impulse, step, full-scale and alternating inputs against a higher-precision reference; explicitly state the sample delay and coefficient order.

## 4. Cache geometry (p. 38)

A 4 KiB cache with 32-byte lines has `4096/32 = 128` total lines. At four ways per set, `128/4 = 32` sets; byte-addressed line offset is 5 bits and set index is 5 bits. If the relevant address is 24 bits and no other address components intervene, the tag uses `24−5−5 = 14` bits. A 32 KiB byte-addressable SRAM has `2¹⁵` addressable bytes and needs 15 byte-location bits. This calculation does not say whether tags are physical or virtual, or whether a DMA buffer is coherent.

## 5. Safe 32-bit field masks and register writes (p. 41)

Width 3, starting at bit 3, gives `0b00111000 = 0x38`. The helper in `examples/field_mask.c` checks `1≤width≤32`, `shift<32` and `width≤32−shift`, handles the full-width mask separately, and uses unsigned operations. Run `cc -std=c11 -Wall -Wextra -Werror -fsanitize=undefined examples/field_mask.c -o /tmp/field-mask-test && /tmp/field-mask-test`. This tests mask construction, not any peripheral. Before using read-modify-write, verify the selected register's write-one-to-clear, read-side-effect and concurrency rules. `volatile` is not a lock or a hardware barrier.

## 6. Bandwidth, queue drain and sustained load (pp. 43–44)

A 32-bit interface completing one transfer per 50 MHz clock has an ideal peak `32 × 50e6 = 1.6e9 bit/s = 200 MB/s`; a two-transfer-per-cycle link has a different peak, and stalls/protocol overhead reduce useful rate. For a queue with initial backlog 100 bytes, constant arrival rate 5 B/s and constant available service 15 B/s, net drain is 10 B/s and emptying takes `100/(15−5)=10 s`, assuming work-conserving service and no capacity limit. If arrivals stop, time is `100/15 ≈ 6.67 s`. A nonpositive service margin does not clear an existing backlog in this constant-rate model. Burst and worst-case delay analysis needs arrival/service bounds, not just averages.

## 7. Ready/valid handshake (p. 52)

At three successive active clock edges, suppose VALID is `[1,1,1]` and READY is `[0,0,1]`. There is exactly one transfer at the third edge. The source holds the payload and VALID stable through the wait, until the handshake; the receiver is free to apply back-pressure. In AXI the source must not wait for READY before asserting VALID. The illustration does not solve asynchronous clock-domain crossings or specify transaction ordering across multiple channels; use the target's AMBA specification.

## 8. Debounce timing and atomic settings (pp. 54–56)

With a perfect 1 ms sampling period, 20 equal samples from first to last span 19 ms. A clean asynchronous input edge just before the first sample is detected after about 19 ms; one just after the previous sample takes almost 20 ms. Real bounce resets the sequence; sampling jitter and interrupt/task latency add uncertainty. If firmware instead waits 20 full ticks after observing a change, its semantics differ—define them and test boundary cases. For EEPROM settings, design two records with version/sequence, a CRC, validated selection and a power-fail-safe commit appropriate to the device; test power cuts at each write phase. A CRC does not protect against malicious modification.

## 9. Why utilisation alone is not a deadline proof (pp. 56, 65)

A periodic task with worst-case execution C=2 ms, period T=10 ms and relative deadline D=1 ms has utilisation 0.2, but its first job cannot finish in 1 ms on a single processor. Therefore U≤1 is not sufficient for arbitrary deadlines, blocking and fixed schedules. EDF's U≤1 sufficiency requires the ideal independent preemptive single-processor periodic model with deadlines equal to periods and no unaccounted overhead. Real systems also require release-jitter, interrupt, blocking, nonpreemptive-section and resource-sharing analysis.

## 10. Sampling and analogue front end (pp. 69–70)

If the highest signal frequency is 1 kHz and the signal is perfectly band-limited, a sample rate greater than 2 ksample/s satisfies the elementary Nyquist condition. A practical design needs transition-band margin and attenuation of unwanted energy before sampling. For example, at 10 ksample/s the Nyquist frequency is 5 kHz; determine the filter's attenuation near and above frequencies that fold into the measurement band, not just its −3 dB corner. Check sensor impedance, input common-mode and absolute maximum limits, ADC acquisition/settling, reference noise and sensor gain. Verify multiplexing and the converter's actual architecture before applying a particular filter rule.

## Sources and verification status

The companion's calculations were checked with `tools/test_preview.py` and the C helper test. See `REVIEW_021-070.md` for per-page changes and selected Arm/TI references. The exercises use idealised assumptions; they do not establish that any depicted board, code address, diagram, safety mechanism or device configuration is valid for a particular product.
